// Interactive Lesson Viewer and resource downloads with quiz triggers and assignment portals
import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { 
  Play, Download, FileText, CheckCircle, ChevronRight, 
  HelpCircle, Upload, Award, FileSpreadsheet, ArrowLeft 
} from "lucide-react";

export const LessonViewer = () => {
  const { courseId } = useParams();
  const { currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [activeLesson, setActiveLesson] = useState(null);
  const [quizzes, setQuizzes] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [results, setResults] = useState([]);
  const [certificates, setCertificates] = useState([]);

  // Assignment upload state
  const [submittingFile, setSubmittingFile] = useState(false);
  const [subFileUrl, setSubFileUrl] = useState("");
  const [subFileName, setSubFileName] = useState("");

  const loadData = async () => {
    if (!currentUser) return;
    
    const c = await dbService.getCourse(courseId);
    setCourse(c);

    const l = await dbService.getLessons(courseId);
    setLessons(l);
    if (l.length > 0 && !activeLesson) {
      setActiveLesson(l[0]);
    }

    const q = await dbService.getQuizzes(courseId);
    setQuizzes(q);

    const a = await dbService.getAssignments(courseId);
    setAssignments(a);

    const s = await dbService.getSubmissions(courseId);
    setSubmissions(s.filter(sub => sub.studentId === currentUser.uid));

    const res = await dbService.getResults(currentUser.uid);
    setResults(res.filter(r => r.courseId === courseId));

    const certs = await dbService.getCertificates(currentUser.uid);
    setCertificates(certs.filter(ct => ct.courseId === courseId));
  };

  useEffect(() => {
    loadData();
  }, [courseId, currentUser]);

  // Update study progress as student navigates lessons
  const handleSelectLesson = async (lesson) => {
    setActiveLesson(lesson);
    if (!currentUser || lessons.length === 0) return;

    const currentIdx = lessons.findIndex(l => l.id === lesson.id);
    const progress = Math.round(((currentIdx + 1) / lessons.length) * 100);

    const currentProgress = currentUser.enrolledCourses[courseId] || 0;
    if (progress > currentProgress) {
      const updated = { ...(currentUser.enrolledCourses || {}) };
      updated[courseId] = progress;
      await dbService.updateUser(currentUser.uid, { enrolledCourses: updated });
      await refreshUser();
    }
  };

  // Submit assignment mock handler
  const handleSubmitAssignment = async (assignId) => {
    if (!subFileName.trim() && !subFileUrl.trim()) return;
    setSubmittingFile(true);

    try {
      await dbService.createSubmission({
        assignmentId: assignId,
        courseId,
        studentId: currentUser.uid,
        studentName: currentUser.displayName,
        fileUrl: subFileUrl || "#",
        fileName: subFileName || "Attachment_Submission.zip"
      });

      // Send student notification
      await dbService.createNotification({
        userId: currentUser.uid,
        title: "Assignment Submitted",
        message: `Your work for '${course?.title}' has been received and is waiting to be graded.`,
        type: "grade"
      });

      // Clear states
      setSubFileName("");
      setSubFileUrl("");
      
      // Reload submissions
      loadData();
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingFile(false);
    }
  };

  // Trigger certificate generation
  const handleGenerateCertificate = async () => {
    if (certificates.length > 0 || !currentUser || !course) return;

    const certCode = `CERT-AETH-${Math.floor(100000 + Math.random() * 900000)}-${courseId.toUpperCase().slice(0, 5)}`;
    
    const newCert = await dbService.createCertificate({
      userId: currentUser.uid,
      userName: currentUser.displayName,
      courseId: courseId,
      courseTitle: course.title,
      certificateCode: certCode
    });

    // Notify student
    await dbService.createNotification({
      userId: currentUser.uid,
      title: "Certificate Generated",
      message: `Congratulations! You earned a verified certificate for completing ${course.title}.`,
      type: "enrollment"
    });

    loadData();
  };

  if (!course || !activeLesson) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  // Completeness criteria checks
  const isSyllabusCompleted = (currentUser.enrolledCourses[courseId] || 0) === 100;
  const isQuizCompleted = results.length >= quizzes.length && quizzes.length > 0;
  const isAssignmentCompleted = submissions.length >= assignments.length && assignments.length > 0;
  const canEarnCertificate = isSyllabusCompleted && isQuizCompleted && isAssignmentCompleted;

  return (
    <div className="flex flex-col lg:flex-row gap-6 animate-fade-in-up min-h-[calc(100vh-10rem)]">
      
      {/* Left Column: Video frame & Details (Sized 3/4) */}
      <div className="flex-1 space-y-6">
        
        {/* Title bar */}
        <div className="flex items-center gap-3">
          <Link 
            to={`/student/courses/${courseId}`} 
            className="flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-slate-50 dark:bg-gray-900 dark:hover:bg-gray-850 text-slate-500 border border-slate-100 dark:border-gray-800"
          >
            <ArrowLeft className="h-4.5 w-4.5" />
          </Link>
          <div>
            <h1 className="font-extrabold text-lg text-slate-800 dark:text-white leading-tight">{course.title}</h1>
            <p className="text-[10px] text-slate-400 dark:text-gray-500 font-semibold mt-0.5">Lesson {lessons.findIndex(l => l.id === activeLesson.id) + 1} of {lessons.length}</p>
          </div>
        </div>

        {/* Video Player */}
        <div className="overflow-hidden rounded-3xl border border-slate-100 bg-black dark:border-gray-800/40">
          <video
            src={activeLesson.videoUrl}
            controls
            className="w-full aspect-video outline-none shadow-inner"
            poster={course.thumbnailUrl}
          />
        </div>

        {/* Lesson Metadata */}
        <div className="glass-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-slate-805 dark:text-white leading-tight">{activeLesson.title}</h2>
          <p className="text-xs text-slate-500 dark:text-gray-300 leading-relaxed">{activeLesson.description}</p>
          
          {/* Attachments Section */}
          {activeLesson.attachments?.length > 0 && (
            <div className="border-t border-slate-100 dark:border-gray-805 pt-4 space-y-3">
              <p className="text-xs font-bold text-slate-700 dark:text-gray-200">Study Materials & Notes</p>
              <div className="flex flex-wrap gap-3">
                {activeLesson.attachments.map((file, fIdx) => (
                  <a
                    key={fIdx}
                    href={file.url}
                    className="inline-flex items-center gap-2.5 rounded-xl border border-slate-150 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-850 transition-colors"
                  >
                    <Download className="h-4 w-4 text-indigo-500" />
                    <span>{file.name}</span>
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Course Completion Panel: Confetti & Certificates */}
        {canEarnCertificate && (
          <div className="glass-card p-6 bg-gradient-to-r from-amber-500/10 to-violet-500/10 border-indigo-500/20 space-y-4">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/20 text-amber-600">
                <Award className="h-6 w-6 animate-bounce" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-800 dark:text-white leading-tight">Course Completed!</h3>
                <p className="text-[10px] text-slate-500 dark:text-gray-400">All lectures, quizzes, and tasks are completed.</p>
              </div>
            </div>

            {certificates.length > 0 ? (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                <p className="text-xs font-medium text-slate-650 dark:text-gray-300">
                  Your verification code: <code className="bg-slate-100 dark:bg-gray-800 px-2 py-0.5 rounded text-[11px] font-bold text-indigo-600 dark:text-indigo-400">{certificates[0].certificateCode}</code>
                </p>
                <Link
                  to={`/student/certificate/${certificates[0].id}`}
                  className="btn-primary text-xs py-2 px-4 shadow-md bg-gradient-to-r from-amber-500 to-indigo-600 font-bold block text-center"
                >
                  Download Certificate
                </Link>
              </div>
            ) : (
              <button
                onClick={handleGenerateCertificate}
                className="btn-primary text-xs py-2.5 px-5 bg-gradient-to-r from-amber-500 to-indigo-600 font-bold"
              >
                Claim Certificate
              </button>
            )}
          </div>
        )}

        {/* Quizzes & Assignments Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-t border-slate-100 dark:border-gray-800/40 pt-6">
          
          {/* Quiz Sub-panel */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <HelpCircle className="h-4.5 w-4.5 text-violet-500" />
              <span>Quizzes & Test Status</span>
            </h3>

            {quizzes.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-500">No quizzes are registered for this course.</p>
            ) : (
              quizzes.map((q) => {
                const quizResult = results.find(r => r.quizId === q.id);
                return (
                  <div key={q.id} className="glass-card p-4 flex flex-col justify-between h-36">
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white leading-normal truncate">{q.title}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-1">{q.questions.length} Multiple Choice Questions</p>
                    </div>

                    {quizResult ? (
                      <div className="flex items-center justify-between border-t border-slate-50 dark:border-gray-850/40 pt-3">
                        <span className="text-[10px] text-green-500 font-bold flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          <span>Passed</span>
                        </span>
                        <span className="text-xs font-bold text-slate-700 dark:text-gray-300">
                          {quizResult.score} / {quizResult.totalQuestions} Correct
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-end border-t border-slate-50 dark:border-gray-850/40 pt-3">
                        <Link
                          to={`/student/quiz/${q.id}`}
                          className="btn-primary text-[10px] font-bold py-1.5 px-3 rounded-lg"
                        >
                          Take Test
                        </Link>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Assignment Submission Sub-panel */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-2">
              <FileSpreadsheet className="h-4.5 w-4.5 text-indigo-500" />
              <span>Assignment Task Upload</span>
            </h3>

            {assignments.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-550">No assignments are uploaded for this course.</p>
            ) : (
              assignments.map((a) => {
                const sub = submissions.find(s => s.assignmentId === a.id);
                return (
                  <div key={a.id} className="glass-card p-4 space-y-4">
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 dark:text-white leading-normal">{a.title}</h4>
                      <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-1 leading-relaxed">{a.description}</p>
                      <p className="text-[9px] text-slate-400 dark:text-gray-550 font-bold mt-1">Due Date: {a.dueDate}</p>
                    </div>

                    {sub ? (
                      <div className="border-t border-slate-50 dark:border-gray-855 pt-3 space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="text-[9px] font-bold text-slate-450 dark:text-gray-550 truncate max-w-[150px]">{sub.fileName}</span>
                          <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full capitalize ${
                            sub.status === "graded" 
                              ? "bg-green-50 text-green-600 dark:bg-green-950/20 dark:text-green-400" 
                              : "bg-amber-50 text-amber-600 dark:bg-amber-950/20 dark:text-amber-400"
                          }`}>
                            {sub.status}
                          </span>
                        </div>
                        {sub.status === "graded" && (
                          <div className="bg-slate-50 dark:bg-gray-850 p-2.5 rounded-xl space-y-1">
                            <p className="text-[10px] font-bold text-slate-700 dark:text-gray-300">Grade: <span className="text-emerald-600">{sub.grade}</span></p>
                            <p className="text-[9px] text-slate-400 dark:text-gray-500 leading-normal italic">Feedback: "{sub.feedback}"</p>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="border-t border-slate-50 dark:border-gray-855 pt-3 space-y-3">
                        <div className="grid grid-cols-1 gap-2">
                          <input
                            type="text"
                            value={subFileName}
                            onChange={(e) => setSubFileName(e.target.value)}
                            placeholder="File name (e.g. My_React_Card.zip)"
                            className="bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850 rounded-lg px-2.5 py-1.5 text-[10px] outline-none text-slate-800 dark:text-gray-350 focus:border-indigo-500"
                          />
                          <input
                            type="text"
                            value={subFileUrl}
                            onChange={(e) => setSubFileUrl(e.target.value)}
                            placeholder="Attachment URL path (or type '#')"
                            className="bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850 rounded-lg px-2.5 py-1.5 text-[10px] outline-none text-slate-800 dark:text-gray-350 focus:border-indigo-500"
                          />
                        </div>
                        <button
                          onClick={() => handleSubmitAssignment(a.id)}
                          disabled={submittingFile || !subFileName.trim()}
                          className="btn-primary w-full text-[10px] font-bold py-2 rounded-lg flex items-center justify-center gap-1.5"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          <span>Submit Solution</span>
                        </button>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>

        </div>

      </div>

      {/* Right Column: Syllabus Sidebar (Sized 1/4) */}
      <div className="w-full lg:w-80 shrink-0 space-y-4">
        <h3 className="font-bold text-sm text-slate-800 dark:text-white">Lectures & Course Content</h3>
        <div className="space-y-2">
          {lessons.map((lesson, index) => {
            const isActive = activeLesson.id === lesson.id;
            return (
              <button
                key={lesson.id}
                onClick={() => handleSelectLesson(lesson)}
                className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 ${
                  isActive
                    ? "bg-indigo-50/50 border-indigo-200 text-indigo-600 dark:bg-indigo-950/20 dark:border-indigo-950 dark:text-indigo-400"
                    : "bg-white border-slate-100 hover:bg-slate-50 dark:bg-gray-900 dark:border-gray-805/40 dark:hover:bg-gray-850 text-slate-700 dark:text-gray-300"
                }`}
              >
                <div className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-bold text-xs ${
                  isActive
                    ? "bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400"
                    : "bg-slate-50 text-slate-400 dark:bg-gray-850 dark:text-gray-500"
                }`}>
                  {index + 1}
                </div>
                <div className="overflow-hidden">
                  <p className="text-xs font-semibold leading-snug truncate">{lesson.title}</p>
                  <span className="text-[9px] text-slate-400 dark:text-gray-550 block mt-0.5">{lesson.duration} duration</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

    </div>
  );
};
