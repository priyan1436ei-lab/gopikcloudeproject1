// Course approvals queue management view
import React, { useState, useEffect } from "react";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { CheckSquare, ArrowLeft, Check, Trash2, Eye, XOctagon } from "lucide-react";

export const CourseApprovals = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadCourses = async () => {
    const data = await dbService.getCourses();
    setCourses(data);
    setLoading(false);
  };

  useEffect(() => {
    loadCourses();
  }, []);

  const handleApprove = async (id, title, teacherId) => {
    await dbService.updateCourse(id, { approved: true });
    
    // Notify the teacher
    await dbService.createNotification({
      userId: teacherId,
      title: "Course Approved!",
      message: `Your course '${title}' has been approved by the administration and is now live!`,
      type: "announcement"
    });

    loadCourses();
  };

  const handleReject = async (id) => {
    if (window.confirm("Are you sure you want to reject and delete this course?")) {
      await dbService.deleteCourse(id);
      loadCourses();
    }
  };

  const pending = courses.filter((c) => !c.approved);
  const approved = courses.filter((c) => c.approved);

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
          to="/admin" 
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-slate-50 dark:bg-gray-900 dark:hover:bg-gray-850 text-slate-500 border border-slate-100 dark:border-gray-800"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold font-sans tracking-tight">Course Approvals</h1>
          <p className="text-[10px] text-slate-450 dark:text-gray-500 mt-0.5 font-medium">Verify teacher curriculum files and approve them for public listing.</p>
        </div>
      </div>

      {/* Main Grid: Pending vs Live */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Pending Review column */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-amber-500 flex items-center gap-2 uppercase tracking-wider">
            <CheckSquare className="h-4 w-4 animate-pulse" />
            <span>Pending Review ({pending.length})</span>
          </h2>
          
          {pending.length === 0 ? (
            <div className="glass-card text-center p-8 bg-slate-50/20 dark:bg-gray-900/10">
              <p className="text-xs text-slate-400 dark:text-gray-500">No courses pending review.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {pending.map((c) => (
                <div key={c.id} className="glass-card p-5 space-y-4 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded uppercase tracking-wider">{c.category}</span>
                    <h3 className="font-bold text-sm text-slate-805 dark:text-white mt-2 leading-snug">{c.title}</h3>
                    <p className="text-[10px] text-slate-450 dark:text-gray-500 mt-1">Instructor: {c.teacherName} | Level: {c.level}</p>
                    <p className="text-[11px] text-slate-400 dark:text-gray-500 mt-2 line-clamp-2 leading-relaxed">{c.shortDescription}</p>
                  </div>

                  <div className="flex gap-2 border-t border-slate-50 dark:border-gray-855 pt-3 mt-2 justify-end">
                    <Link
                      to={`/student/courses/${c.id}`}
                      className="btn-secondary flex items-center gap-1 text-[10px] font-bold py-2 px-3 rounded-lg"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>Review</span>
                    </Link>
                    <button
                      onClick={() => handleReject(c.id)}
                      className="btn-secondary text-[10px] font-bold py-2 px-3 rounded-lg hover:bg-rose-50 hover:text-rose-500 hover:border-rose-500/20"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => handleApprove(c.id, c.title, c.teacherId)}
                      className="btn-primary flex items-center gap-1 text-[10px] font-bold py-2 px-4 rounded-lg bg-emerald-600 hover:from-emerald-500 hover:to-emerald-600 shadow-emerald-500/10"
                    >
                      <Check className="h-3.5 w-3.5" />
                      <span>Approve</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Live Catalog column */}
        <div className="space-y-4">
          <h2 className="text-sm font-bold text-emerald-600 flex items-center gap-2 uppercase tracking-wider">
            <CheckSquare className="h-4 w-4" />
            <span>Live Course Catalog ({approved.length})</span>
          </h2>

          {approved.length === 0 ? (
            <div className="glass-card text-center p-8 bg-slate-50/20 dark:bg-gray-900/10">
              <p className="text-xs text-slate-400 dark:text-gray-550">No courses published yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {approved.map((c) => (
                <div key={c.id} className="glass-card p-4 flex items-center justify-between gap-4">
                  <div className="overflow-hidden">
                    <span className="text-[8px] font-bold text-indigo-500 uppercase tracking-wider">{c.category}</span>
                    <h4 className="font-bold text-xs text-slate-805 dark:text-white truncate mt-1 leading-normal">{c.title}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-gray-500 truncate mt-0.5">Author: {c.teacherName} • Price: ${c.price}</p>
                  </div>
                  
                  <button
                    onClick={() => handleReject(c.id)}
                    className="h-8 w-8 flex shrink-0 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-500 dark:bg-gray-900 dark:border-gray-805 dark:hover:bg-rose-950/20 active:scale-95 transition-all"
                    title="Remove/Unpublish Course"
                  >
                    <Trash2 className="h-4.5 w-4.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>

    </div>
  );
};
