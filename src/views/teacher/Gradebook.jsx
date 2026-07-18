// Gradebook Submission view allowing teachers to inspect, grade and comment on student submissions
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { FileText, CheckCircle, Clock, Send, Award, AlertCircle, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";

export const Gradebook = () => {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [activeSubmission, setActiveSubmission] = useState(null);
  
  // Grade Form State
  const [gradeScore, setGradeScore] = useState("");
  const [gradeFeedback, setGradeFeedback] = useState("");
  const [grading, setGrading] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!currentUser) return;
    const allCourses = await dbService.getCourses();
    const teacherCourses = allCourses.filter(c => c.teacherId === currentUser.uid);
    setCourses(teacherCourses);

    const subsList = [];
    for (const c of teacherCourses) {
      const subs = await dbService.getSubmissions(c.id);
      subsList.push(...subs);
    }
    // Sort submissions: pending first, then by date desc
    subsList.sort((a, b) => {
      if (a.status === "pending" && b.status !== "pending") return -1;
      if (a.status !== "pending" && b.status === "pending") return 1;
      return new Date(b.submittedAt) - new Date(a.submittedAt);
    });
    setSubmissions(subsList);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const handleGradeSubmit = async (e) => {
    e.preventDefault();
    if (!activeSubmission || !gradeScore.trim()) return;
    setGrading(true);

    try {
      const formattedGrade = `${gradeScore.replace("/100", "")}/100`;
      
      // Update submission status in database
      await dbService.gradeSubmission(activeSubmission.id, formattedGrade, gradeFeedback);

      // Fetch course info
      const course = courses.find(c => c.id === activeSubmission.courseId);

      // Create notification for student
      await dbService.createNotification({
        userId: activeSubmission.studentId,
        title: "Assignment Graded!",
        message: `Your work for '${course?.title || "Course"}' has been graded. Score: ${formattedGrade}.`,
        type: "grade"
      });

      // Clear states
      setActiveSubmission(null);
      setGradeScore("");
      setGradeFeedback("");

      // Reload
      loadData();
    } catch (err) {
      console.error(err);
    } finally {
      setGrading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link 
          to="/teacher" 
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-slate-50 dark:bg-gray-900 dark:hover:bg-gray-850 text-slate-500 border border-slate-100 dark:border-gray-800"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold font-sans tracking-tight">Student Submissions</h1>
          <p className="text-[10px] text-slate-400 dark:text-gray-550 mt-0.5 font-medium">Evaluate student assignment submissions and record grading results.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Submissions List Grid Column */}
        <div className="lg:col-span-2 space-y-4">
          {submissions.length === 0 ? (
            <div className="glass-card text-center p-14">
              <FileText className="h-12 w-12 text-slate-300 dark:text-gray-650 mx-auto" />
              <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-gray-300">No submissions uploaded</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-gray-500">Student submissions will appear here once they upload coursework.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {submissions.map((sub) => {
                const course = courses.find(c => c.id === sub.courseId);
                const isSelected = activeSubmission?.id === sub.id;

                return (
                  <div 
                    key={sub.id} 
                    onClick={() => {
                      if (sub.status === "pending") {
                        setActiveSubmission(sub);
                        setGradeScore("");
                        setGradeFeedback("");
                      }
                    }}
                    className={`glass-card p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 cursor-pointer transition-all ${
                      isSelected 
                        ? "border-indigo-500 ring-2 ring-indigo-500/10" 
                        : "border-transparent"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-slate-800 dark:text-white">{sub.studentName}</span>
                        <span className="text-[9px] text-slate-400 dark:text-gray-500">• {new Date(sub.submittedAt).toLocaleDateString()}</span>
                      </div>
                      <p className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400">{course?.title}</p>
                      <p className="text-[11px] text-slate-500 dark:text-gray-400 font-mono flex items-center gap-1.5 pt-1">
                        <FileText className="h-3.5 w-3.5 text-slate-400" />
                        <span className="underline">{sub.fileName}</span>
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      {sub.status === "graded" ? (
                        <div className="text-right">
                          <span className="text-[10px] text-green-505 font-bold flex items-center gap-0.5 justify-end">
                            <CheckCircle className="h-3.5 w-3.5 text-green-500" />
                            <span>Graded</span>
                          </span>
                          <span className="text-xs font-extrabold text-slate-800 dark:text-white mt-0.5 block">{sub.grade}</span>
                        </div>
                      ) : (
                        <span className="text-[9px] font-bold text-amber-600 bg-amber-500/15 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                          <Clock className="h-3.5 w-3.5 animate-pulse" />
                          <span>Grade Required</span>
                        </span>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Grade Submission panel (Right Column) */}
        <div>
          {activeSubmission ? (
            <div className="glass-card p-6 space-y-6">
              <div>
                <span className="text-[9px] font-bold text-indigo-500 uppercase tracking-wide">Grading Evaluation</span>
                <h3 className="font-bold text-sm text-slate-805 dark:text-white mt-1 leading-snug">{activeSubmission.studentName}</h3>
                <p className="text-[10px] text-slate-405 dark:text-gray-500 font-mono mt-1 truncate">{activeSubmission.fileName}</p>
              </div>

              <form onSubmit={handleGradeSubmit} className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-650 dark:text-gray-400 block mb-2">Score (out of 100)</label>
                  <div className="relative flex items-center">
                    <input
                      type="number"
                      max="100"
                      min="0"
                      value={gradeScore}
                      onChange={e => setGradeScore(e.target.value)}
                      placeholder="e.g. 95"
                      className="input-field text-xs pr-12 font-bold"
                      required
                    />
                    <span className="absolute right-4 text-xs font-bold text-slate-400">/ 100</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-650 dark:text-gray-400 block mb-2">Teacher Feedback</label>
                  <textarea
                    rows="4"
                    value={gradeFeedback}
                    onChange={e => setGradeFeedback(e.target.value)}
                    placeholder="Provide constructive feedback for code style, structure, or formatting..."
                    className="input-field text-xs resize-none"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveSubmission(null)}
                    className="btn-secondary text-[11px] font-bold py-2.5 px-4 rounded-xl flex-1 text-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={grading}
                    className="btn-primary text-[11px] font-bold py-2.5 px-4 rounded-xl flex-1 flex items-center justify-center gap-1.5"
                  >
                    {grading ? (
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    ) : (
                      <>
                        <Send className="h-3.5 w-3.5" />
                        <span>Record Grade</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          ) : (
            <div className="glass-card p-6 text-center text-slate-400 dark:text-gray-500 py-12 border border-dashed border-slate-200 dark:border-gray-800 rounded-3xl flex flex-col items-center justify-center">
              <Award className="h-10 w-10 text-slate-300 dark:text-gray-700 mb-3" />
              <p className="text-xs font-semibold">Select an ungraded submission</p>
              <p className="text-[10px] text-slate-400 dark:text-gray-550 mt-1 max-w-[180px] mx-auto">Click on any pending assignment card on the left to activate the grader pane.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
