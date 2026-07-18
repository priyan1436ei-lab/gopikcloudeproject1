// Teacher Dashboard displaying stats, course lists, and quick grading access
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { 
  BookOpen, Users, Star, PlusCircle, CheckCircle, 
  Clock, FileSpreadsheet, Trash2, ShieldCheck, GraduationCap 
} from "lucide-react";

export const TeacherDashboard = () => {
  const { currentUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    if (!currentUser) return;
    const allCourses = await dbService.getCourses();
    const teacherCourses = allCourses.filter(c => c.teacherId === currentUser.uid);
    setCourses(teacherCourses);

    // Fetch submissions waiting grading for courses of this teacher
    const pendingSubs = [];
    for (const c of teacherCourses) {
      const subs = await dbService.getSubmissions(c.id);
      pendingSubs.push(...subs.filter(s => s.status === "pending"));
    }
    setSubmissions(pendingSubs);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, [currentUser]);

  const handleDelete = async (courseId, e) => {
    e.preventDefault();
    if (window.confirm("Are you sure you want to delete this course? This action cannot be undone.")) {
      await dbService.deleteCourse(courseId);
      loadData();
    }
  };

  // Math variables
  const totalEnrollments = courses.reduce((acc, curr) => acc + (curr.enrolledCount || 0), 0);
  const avgRating = courses.length > 0 
    ? (courses.reduce((acc, curr) => acc + (curr.averageRating || 0), 0) / courses.length).toFixed(1) 
    : "N/A";

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Top Welcome Panel */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold font-sans tracking-tight">Instructor Dashboard</h1>
          <p className="text-xs text-slate-450 dark:text-gray-500 mt-0.5 font-medium">Create courses, manage lessons, write evaluations, and grade student submissions.</p>
        </div>
        <Link
          to="/teacher/create-course"
          className="btn-primary text-xs font-semibold flex items-center gap-2"
        >
          <PlusCircle className="h-4.5 w-4.5" />
          <span>Build New Course</span>
        </Link>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Total Courses */}
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{courses.length}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Created Courses</p>
          </div>
        </div>

        {/* Student Enrollment Reach */}
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{totalEnrollments}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Enrolled Students</p>
          </div>
        </div>

        {/* Average Course rating */}
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
            <Star className="h-6 w-6 fill-amber-450" />
          </div>
          <div>
            <p className="text-2xl font-bold">{avgRating}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Average Rating</p>
          </div>
        </div>

        {/* Action item: Grader Alert */}
        <Link
          to="/teacher/gradebook"
          className={`glass-card p-6 flex items-center gap-4 border transition-all duration-300 ${
            submissions.length > 0
              ? "border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10"
              : "border-transparent"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 text-rose-500 dark:bg-rose-950/40 dark:text-rose-450">
            <FileSpreadsheet className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-rose-600 dark:text-rose-400">{submissions.length}</p>
            <p className="text-xs text-slate-550 dark:text-gray-450 font-medium">Ungraded Solutions</p>
          </div>
        </Link>
      </div>

      {/* Courses List Section */}
      <div className="space-y-4">
        <h2 className="text-xl font-bold font-sans tracking-tight">Author Curriculums</h2>
        
        {courses.length === 0 ? (
          <div className="glass-card text-center p-14 max-w-xl mx-auto">
            <GraduationCap className="h-12 w-12 text-slate-350 dark:text-gray-650 mx-auto" />
            <h3 className="mt-4 text-sm font-semibold text-slate-705 dark:text-gray-300">No courses designed yet</h3>
            <p className="mt-2 text-xs text-slate-500 dark:text-gray-500">Design your syllabus and list lessons to display them here.</p>
            <Link to="/teacher/create-course" className="btn-primary mt-6 inline-block text-xs font-semibold">Build Your First Course</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {courses.map((course) => (
              <div key={course.id} className="glass-card flex flex-col justify-between overflow-hidden group">
                <div className="relative">
                  <img src={course.thumbnailUrl} alt={course.title} className="h-36 w-full object-cover" />
                  <span className={`absolute bottom-3 left-3 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider text-white ${
                    course.approved 
                      ? "bg-green-550/80 backdrop-blur-md" 
                      : "bg-amber-500/80 backdrop-blur-md animate-pulse"
                  }`}>
                    {course.approved ? "Approved" : "Pending Review"}
                  </span>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <span className="text-[9px] font-bold text-slate-450 dark:text-gray-550 tracking-wider uppercase">{course.category}</span>
                    <h3 className="font-bold text-sm text-slate-805 dark:text-white leading-snug line-clamp-2 mt-1.5">{course.title}</h3>
                  </div>

                  <div className="mt-6 border-t border-slate-100 dark:border-gray-855 pt-4 flex items-center justify-between">
                    <div className="text-left">
                      <span className="text-[10px] text-slate-400 dark:text-gray-550 block">Enrollments</span>
                      <strong className="text-xs text-slate-700 dark:text-gray-300">{course.enrolledCount || 0} Students</strong>
                    </div>

                    <div className="flex gap-2.5">
                      <button
                        onClick={(e) => handleDelete(course.id, e)}
                        className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-50 border border-slate-100 hover:bg-rose-50 text-slate-400 hover:text-rose-500 dark:bg-gray-900 dark:border-gray-800 dark:hover:bg-rose-950/20 active:scale-95 transition-all"
                        title="Delete Course"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                      <Link
                        to={`/teacher/edit-course/${course.id}`}
                        className="btn-secondary text-[11px] font-bold py-2 px-4 rounded-xl"
                      >
                        Edit Syllabus
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
