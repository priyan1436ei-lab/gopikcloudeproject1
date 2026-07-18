// Admin Dashboard displaying system analytics, user growth vectors, and course categories charts
import React, { useState, useEffect } from "react";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { 
  Users, BookOpen, Clock, AlertTriangle, ShieldCheck, 
  ArrowRight, UserCheck, BarChart3, LineChart, CheckSquare 
} from "lucide-react";

export const AdminDashboard = () => {
  const [stats, setStats] = useState({
    students: 0,
    teachers: 0,
    courses: 0,
    pendingCourses: 0
  });
  const [pendingList, setPendingList] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    const users = await dbService.getAllUsers();
    const courses = await dbService.getCourses();
    
    const students = users.filter(u => u.role === "student").length;
    const teachers = users.filter(u => u.role === "teacher").length;
    const pendingCourses = courses.filter(c => !c.approved).length;

    setStats({
      students,
      teachers,
      courses: courses.length,
      pendingCourses
    });

    setPendingList(courses.filter(c => !c.approved).slice(0, 3));
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (id) => {
    await dbService.updateCourse(id, { approved: true });
    loadData();
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  // Pure SVG Line Chart Data (User Signups over 5 Months)
  // Coordinates for: Feb (20), Mar (45), Apr (35), May (70), Jun (95)
  // SVG box size: 300x120
  const linePoints = "10,95 80,65 150,75 220,35 290,10";

  // Pure SVG Bar Chart Data (Courses count by category)
  // Dev: 4, Cloud: 3, AI: 2, Design: 1
  const categoriesData = [
    { label: "Dev", val: 4, height: 80, fill: "from-violet-500 to-indigo-650" },
    { label: "Cloud", val: 3, height: 60, fill: "from-blue-500 to-teal-500" },
    { label: "AI", val: 2, height: 40, fill: "from-amber-400 to-orange-500" },
    { label: "Design", val: 1, height: 20, fill: "from-rose-500 to-pink-500" }
  ];

  return (
    <div className="space-y-8 animate-fade-in-up">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold font-sans tracking-tight">Platform Analytics Hub</h1>
        <p className="text-xs text-slate-400 dark:text-gray-500 mt-0.5 font-medium">Monitor user metrics, approve pending curricula, and track growth curves.</p>
      </div>

      {/* Analytics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        
        {/* Total Students */}
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-650 dark:bg-indigo-950/40 dark:text-indigo-400">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.students}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Students Registered</p>
          </div>
        </div>

        {/* Teachers */}
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-teal-50 text-teal-650 dark:bg-teal-950/40 dark:text-teal-400">
            <UserCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.teachers}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Active Instructors</p>
          </div>
        </div>

        {/* Courses */}
        <div className="glass-card p-6 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.courses}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Total Courses</p>
          </div>
        </div>

        {/* Pending Approvals */}
        <Link
          to="/admin/approvals"
          className={`glass-card p-6 flex items-center gap-4 border transition-all duration-200 ${
            stats.pendingCourses > 0 
              ? "border-amber-500/20 bg-amber-500/5 hover:bg-amber-500/10" 
              : "border-transparent"
          }`}
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-450">
            <CheckSquare className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold text-amber-600 dark:text-amber-450">{stats.pendingCourses}</p>
            <p className="text-xs text-slate-550 dark:text-gray-450 font-medium">Reviews Pending</p>
          </div>
        </Link>

      </div>

      {/* Interactive Charts Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* User Signups Growth vector (Line) */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              <LineChart className="h-4.5 w-4.5 text-indigo-500" />
              <span>Student Growth Trend</span>
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-gray-500 font-bold">Past 5 Months</span>
          </div>

          <div className="w-full flex items-center justify-center h-48 bg-slate-50/50 dark:bg-gray-900/40 rounded-2xl border border-slate-100 dark:border-gray-805/40 p-4">
            <svg viewBox="0 0 300 120" className="w-full h-full">
              {/* Grid Lines */}
              <line x1="0" y1="30" x2="300" y2="30" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-gray-800" />
              <line x1="0" y1="60" x2="300" y2="60" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-gray-800" />
              <line x1="0" y1="90" x2="300" y2="90" stroke="#f1f5f9" strokeWidth="0.5" className="dark:stroke-gray-800" />
              
              {/* Gradient beneath chart */}
              <defs>
                <linearGradient id="lineGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={`M10,110 L${linePoints} L290,110 Z`} fill="url(#lineGrad)" />

              {/* Connecting Vector Line */}
              <polyline
                fill="none"
                stroke="#6366f1"
                strokeWidth="2.5"
                points={linePoints}
                className="stroke-indigo-500 animate-pulse-slow"
              />

              {/* Data dots */}
              <circle cx="10" cy="95" r="4.5" fill="#6366f1" className="cursor-pointer" />
              <circle cx="80" cy="65" r="4.5" fill="#6366f1" />
              <circle cx="150" cy="75" r="4.5" fill="#6366f1" />
              <circle cx="220" cy="35" r="4.5" fill="#6366f1" />
              <circle cx="290" cy="10" r="4.5" fill="#6366f1" />

              {/* Labels */}
              <text x="10" y="115" fontSize="8" fill="#94a3b8" textAnchor="middle">Feb</text>
              <text x="80" y="115" fontSize="8" fill="#94a3b8" textAnchor="middle">Mar</text>
              <text x="150" y="115" fontSize="8" fill="#94a3b8" textAnchor="middle">Apr</text>
              <text x="220" y="115" fontSize="8" fill="#94a3b8" textAnchor="middle">May</text>
              <text x="290" y="115" fontSize="8" fill="#94a3b8" textAnchor="middle">Jun</text>
            </svg>
          </div>
        </div>

        {/* Category distribution (Bars) */}
        <div className="glass-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 dark:text-white flex items-center gap-1.5">
              <BarChart3 className="h-4.5 w-4.5 text-indigo-500" />
              <span>Syllabus Category Share</span>
            </h3>
            <span className="text-[10px] text-slate-400 dark:text-gray-550 font-bold">Approved Courses</span>
          </div>

          <div className="w-full flex items-end justify-around h-48 bg-slate-50/50 dark:bg-gray-900/40 rounded-2xl border border-slate-100 dark:border-gray-805/40 p-5">
            {categoriesData.map(cat => (
              <div key={cat.label} className="flex flex-col items-center gap-2 w-12">
                <span className="text-[10px] font-bold text-slate-700 dark:text-gray-300">{cat.val}</span>
                <div 
                  className={`w-5 rounded-t-lg bg-gradient-to-t ${cat.fill} transition-all duration-500 shadow-md`}
                  style={{ height: `${cat.height}px` }}
                />
                <span className="text-[9px] font-bold text-slate-400 dark:text-gray-500">{cat.label}</span>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Pending Reviews Queue Shortcuts */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold font-sans tracking-tight">Pending Course Submissions Queue</h2>
          {stats.pendingCourses > 3 && (
            <Link 
              to="/admin/approvals" 
              className="text-xs font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
            >
              <span>View All Approvals</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {pendingList.length === 0 ? (
          <div className="glass-card text-center p-8 bg-slate-50/20 dark:bg-gray-900/20">
            <ShieldCheck className="h-10 w-10 text-emerald-500 mx-auto" />
            <h4 className="mt-3 text-sm font-semibold text-slate-700 dark:text-gray-300">All queues cleared</h4>
            <p className="text-xs text-slate-400 dark:text-gray-500 mt-1">No courses are currently waiting for administrative review.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {pendingList.map((course) => (
              <div key={course.id} className="glass-card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <span className="text-[9px] font-bold text-amber-600 bg-amber-500/10 px-2 py-0.5 rounded uppercase tracking-wider">{course.category}</span>
                  <h4 className="font-bold text-sm text-slate-805 dark:text-white mt-1.5">{course.title}</h4>
                  <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-0.5">Author: {course.teacherName} | Skill: {course.level}</p>
                </div>

                <div className="flex gap-2">
                  <Link
                    to={`/student/courses/${course.id}`}
                    className="btn-secondary text-[10px] font-bold py-2 px-3 rounded-lg"
                  >
                    Review Details
                  </Link>
                  <button
                    onClick={() => handleApprove(course.id)}
                    className="btn-primary text-[10px] font-bold py-2 px-4 rounded-lg bg-emerald-600 hover:from-emerald-500 hover:to-emerald-600 shadow-emerald-500/10"
                  >
                    Approve Course
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
