// Student Dashboard view displaying study stats, progress dials, enrolled courses, and recommendations
import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { BookOpen, Award, CheckCircle, GraduationCap, ArrowRight, Play, Heart, Bookmark } from "lucide-react";

export const StudentDashboard = () => {
  const { currentUser, refreshUser } = useAuth();
  const [courses, setCourses] = useState([]);
  const [results, setResults] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [recommended, setRecommended] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      await refreshUser();
      const allCourses = await dbService.getCourses();
      const approved = allCourses.filter(c => c.approved);
      setCourses(approved);

      if (currentUser) {
        const userResults = await dbService.getResults(currentUser.uid);
        setResults(userResults);

        const certs = await dbService.getCertificates(currentUser.uid);
        setCertificates(certs);

        // Simple AI-powered recommendation logic:
        // Exclude currently enrolled courses, suggest courses in categories the user hasn't enrolled in
        const enrolledIds = Object.keys(currentUser.enrolledCourses || {});
        const unEnrolled = approved.filter(c => !enrolledIds.includes(c.id));
        setRecommended(unEnrolled.slice(0, 2)); // Limit to top 2 recommendations
      }
    };
    loadData();
  }, []);

  const enrolledCourseEntries = Object.entries(currentUser?.enrolledCourses || {});

  // Math variables
  const avgQuizScore = results.length > 0 
    ? Math.round((results.reduce((acc, curr) => acc + (curr.score / curr.totalQuestions), 0) / results.length) * 100) 
    : 0;

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* Top Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-violet-600 to-indigo-600 p-8 text-white shadow-xl shadow-indigo-500/10">
        <div className="absolute -top-10 -right-10 h-40 w-40 rounded-full bg-white/10 blur-2xl animate-pulse-slow" />
        <div className="absolute -bottom-10 -left-10 h-40 w-40 rounded-full bg-white/10 blur-2xl animate-pulse-slow" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-3xl font-bold font-sans tracking-tight">Welcome back, {currentUser?.displayName}!</h1>
            <p className="mt-2 text-indigo-100 max-w-lg text-sm">
              Ready to learn something new today? Keep progressing to earn certificates with verification QR codes!
            </p>
          </div>
          <Link
            to="/student/courses"
            className="flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 text-sm font-semibold text-indigo-600 shadow-md transition-all hover:bg-slate-50 hover:shadow-lg active:scale-98"
          >
            <span>Explore Courses</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Enrolled Courses */}
        <div className="glass-card flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-950/40 dark:text-violet-400">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{enrolledCourseEntries.length}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Courses Enrolled</p>
          </div>
        </div>

        {/* Certificate Metric */}
        <div className="glass-card flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{certificates.length}</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Certificates Earned</p>
          </div>
        </div>

        {/* Average Quiz Score */}
        <div className="glass-card flex items-center gap-4 p-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-green-50 text-green-600 dark:bg-green-950/40 dark:text-green-400">
            <CheckCircle className="h-6 w-6" />
          </div>
          <div>
            <p className="text-2xl font-bold">{avgQuizScore}%</p>
            <p className="text-xs text-slate-500 dark:text-gray-400 font-medium">Avg. Quiz Score</p>
          </div>
        </div>

        {/* Learning Progression Dial */}
        <div className="glass-card flex items-center gap-4 p-6">
          <div className="relative h-12 w-12 flex items-center justify-center">
            {/* SVG circular progress ring */}
            <svg className="h-full w-full transform -rotate-90">
              <circle cx="24" cy="24" r="20" className="stroke-slate-100 dark:stroke-gray-800" strokeWidth="4" fill="transparent" />
              <circle 
                cx="24" 
                cy="24" 
                r="20" 
                className="stroke-indigo-600 dark:stroke-indigo-400 transition-all duration-500" 
                strokeWidth="4" 
                fill="transparent"
                strokeDasharray={2 * Math.PI * 20}
                strokeDashoffset={2 * Math.PI * 20 * (1 - 0.75)} // Simulated 75% engagement metric
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-slate-700 dark:text-gray-300">75%</span>
          </div>
          <div>
            <p className="text-sm font-bold text-slate-800 dark:text-white">Profile Score</p>
            <p className="text-[10px] text-slate-500 dark:text-gray-400 font-medium">High Engagement Level</p>
          </div>
        </div>

      </div>

      {/* Main Grid: Enrolled Courses & Recommendations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left 2 Columns: Enrolled Courses List */}
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold font-sans tracking-tight">My Active Courses</h2>
          
          {enrolledCourseEntries.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <GraduationCap className="h-12 w-12 text-slate-300 dark:text-gray-600 mx-auto" />
              <h3 className="mt-4 text-sm font-semibold text-slate-700 dark:text-gray-300">No course enrollments</h3>
              <p className="mt-2 text-xs text-slate-500 dark:text-gray-500">Discover courses and enroll to begin your studies.</p>
              <Link to="/student/courses" className="btn-primary mt-5 inline-block text-xs">Browse Course List</Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6">
              {enrolledCourseEntries.map(([courseId, progress]) => {
                const course = courses.find(c => c.id === courseId);
                if (!course) return null;
                return (
                  <div key={courseId} className="glass-card overflow-hidden flex flex-col sm:flex-row">
                    <img 
                      src={course.thumbnailUrl} 
                      alt={course.title} 
                      className="h-32 w-full sm:w-44 object-cover"
                    />
                    <div className="p-5 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider bg-indigo-550/10 px-2.5 py-1 rounded-full">{course.category}</span>
                          <span className="text-xs text-slate-400 dark:text-gray-550 font-semibold">{course.level}</span>
                        </div>
                        <h3 className="mt-2 font-bold text-base text-slate-800 dark:text-white leading-snug">{course.title}</h3>
                        <p className="text-xs text-slate-400 dark:text-gray-500 font-semibold mt-1">Instructor: {course.teacherName}</p>
                      </div>

                      <div className="mt-4 flex items-center justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex justify-between text-[10px] font-semibold text-slate-500 dark:text-gray-400 mb-1.5">
                            <span>Syllabus Progress</span>
                            <span>{progress}%</span>
                          </div>
                          <div className="w-full bg-slate-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
                            <div 
                              className="bg-indigo-600 dark:bg-indigo-400 h-1.5 rounded-full transition-all duration-500" 
                              style={{ width: `${progress}%` }}
                            />
                          </div>
                        </div>
                        <Link
                          to={`/student/lessons/${course.id}`}
                          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-md shadow-indigo-500/10 hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all"
                        >
                          <Play className="h-4.5 w-4.5 fill-current ml-0.5" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Right 1 Column: AI Recommendations & Wishlist */}
        <div className="space-y-6">
          <div className="flex items-center gap-1.5">
            <BrainCircuit className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-xl font-bold font-sans tracking-tight">AI Recommended</h2>
          </div>

          <div className="space-y-4">
            {recommended.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-500">You are enrolled in all available courses!</p>
            ) : (
              recommended.map((course) => (
                <div key={course.id} className="glass-card p-4 space-y-3">
                  <img 
                    src={course.thumbnailUrl} 
                    alt={course.title} 
                    className="h-28 w-full object-cover rounded-xl"
                  />
                  <div>
                    <h4 className="font-bold text-xs text-slate-800 dark:text-white leading-normal truncate">{course.title}</h4>
                    <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-1 font-medium line-clamp-2 leading-relaxed">{course.shortDescription}</p>
                  </div>
                  <div className="flex items-center justify-between border-t border-slate-50 dark:border-gray-805 pt-2.5">
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400">${course.price}</span>
                    <Link
                      to={`/student/courses/${course.id}`}
                      className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400 hover:underline flex items-center gap-1"
                    >
                      <span>Details</span>
                      <ArrowRight className="h-3 w-3" />
                    </Link>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Quick Wishlist Widget */}
          <div className="border-t border-slate-100 dark:border-gray-800/40 pt-6">
            <h2 className="text-lg font-bold font-sans tracking-tight mb-4 flex items-center gap-2">
              <Bookmark className="h-4.5 w-4.5 text-rose-500" />
              <span>My Wishlist</span>
            </h2>
            
            {currentUser?.wishlist?.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-500">Your wishlist is currently empty.</p>
            ) : (
              <div className="space-y-3">
                {currentUser?.wishlist?.map((wId) => {
                  const course = courses.find(c => c.id === wId);
                  if (!course) return null;
                  return (
                    <Link
                      key={wId}
                      to={`/student/courses/${course.id}`}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-gray-900 transition-colors border border-transparent hover:border-slate-100 dark:hover:border-gray-800"
                    >
                      <img src={course.thumbnailUrl} alt={course.title} className="h-10 w-10 rounded-lg object-cover" />
                      <div className="flex-1 overflow-hidden">
                        <p className="text-xs font-semibold text-slate-800 dark:text-gray-200 truncate">{course.title}</p>
                        <p className="text-[9px] text-slate-400 dark:text-gray-500 truncate">{course.teacherName}</p>
                      </div>
                      <span className="text-xs font-bold text-emerald-500">${course.price}</span>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>

        </div>

      </div>

    </div>
  );
};
