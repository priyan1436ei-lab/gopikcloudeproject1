// Detailed course syllabus view with enrollment gates and integrated discussion forum
import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { 
  BookOpen, Star, Clock, GraduationCap, ArrowLeft, Send, 
  MessageSquare, User, Lock, CheckCircle 
} from "lucide-react";

export const CourseDetail = () => {
  const { id } = useParams();
  const { currentUser, refreshUser } = useAuth();
  const navigate = useNavigate();
  
  const [course, setCourse] = useState(null);
  const [lessons, setLessons] = useState([]);
  const [discussions, setDiscussions] = useState([]);
  const [newComment, setNewComment] = useState("");
  const [enrolling, setEnrolling] = useState(false);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const c = await dbService.getCourse(id);
      if (c) {
        setCourse(c);
        const l = await dbService.getLessons(c.id);
        setLessons(l);
        const disc = await dbService.getDiscussions(c.id);
        setDiscussions(disc);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [id]);

  const handleEnroll = async () => {
    if (!currentUser) {
      navigate("/login");
      return;
    }
    setEnrolling(true);
    try {
      const currentEnrollments = { ...(currentUser.enrolledCourses || {}) };
      currentEnrollments[id] = 0; // Initialize with 0% progress

      // Update user document
      await dbService.updateUser(currentUser.uid, { enrolledCourses: currentEnrollments });
      
      // Update course count
      await dbService.updateCourse(id, { enrolledCount: (course.enrolledCount || 0) + 1 });
      
      // Send notification
      await dbService.createNotification({
        userId: currentUser.uid,
        title: "Successfully Enrolled!",
        message: `Welcome to '${course.title}'. Head to your dashboard to start the first lesson.`,
        type: "enrollment"
      });

      await refreshUser();
      loadData();
    } catch (e) {
      console.error("Enrollment failed:", e);
    } finally {
      setEnrolling(false);
    }
  };

  const handlePostComment = async () => {
    if (!newComment.trim() || !currentUser) return;

    const newPost = {
      courseId: id,
      userId: currentUser.uid,
      userName: currentUser.displayName,
      userRole: currentUser.role,
      userAvatar: currentUser.avatarUrl || "",
      message: newComment
    };

    const added = await dbService.addDiscussionPost(newPost);
    setDiscussions(prev => [...prev, added]);
    setNewComment("");
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="glass-card p-10 text-center space-y-4">
        <h3 className="font-bold text-lg">Course Not Found</h3>
        <Link to="/student/courses" className="btn-primary py-2 text-xs">Back to Courses</Link>
      </div>
    );
  }

  const isEnrolled = currentUser?.enrolledCourses && currentUser.enrolledCourses[id] !== undefined;

  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* Back button */}
      <div>
        <Link 
          to="/student/courses" 
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to Course Browser</span>
        </Link>
      </div>

      {/* Main Grid: Info Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Syllabus & Description */}
        <div className="lg:col-span-2 space-y-8">
          <div className="glass-card p-6 md:p-8 space-y-6">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[10px] font-bold text-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 dark:text-indigo-400 px-2.5 py-1 rounded-full uppercase tracking-wider">{course.category}</span>
              <span className="text-xs text-slate-400 dark:text-gray-550 font-semibold">{course.level}</span>
            </div>
            
            <h1 className="text-2xl md:text-3xl font-extrabold font-sans tracking-tight text-slate-800 dark:text-white leading-tight">
              {course.title}
            </h1>

            <p className="text-sm text-slate-500 dark:text-gray-300 leading-relaxed whitespace-pre-line">
              {course.description}
            </p>

            <div className="flex flex-wrap gap-6 items-center border-t border-slate-100 dark:border-gray-805 pt-6 text-xs text-slate-500 dark:text-gray-400 font-semibold">
              <div className="flex items-center gap-1.5">
                <Star className="h-4.5 w-4.5 fill-amber-400 text-amber-400" />
                <span>{course.averageRating} Stars ({course.ratingsCount} reviews)</span>
              </div>
              <div className="flex items-center gap-1.5">
                <User className="h-4.5 w-4.5 text-indigo-500" />
                <span>{course.enrolledCount} enrolled students</span>
              </div>
            </div>
          </div>

          {/* Syllabus Section */}
          <div className="space-y-4">
            <h2 className="text-xl font-bold font-sans tracking-tight">Course Curriculum</h2>
            
            {lessons.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-550 p-4 bg-slate-50 dark:bg-gray-900 rounded-2xl">Lessons are being uploaded by the instructor.</p>
            ) : (
              <div className="space-y-3">
                {lessons.map((lesson, idx) => (
                  <div 
                    key={lesson.id} 
                    className="glass-card p-4 flex items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-50 font-bold text-xs text-slate-500 dark:bg-gray-850 dark:text-gray-400">
                        {idx + 1}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-850 dark:text-gray-250 leading-snug">{lesson.title}</h4>
                        <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-0.5">{lesson.description}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <span className="text-[10px] font-medium text-slate-400 dark:text-gray-500 flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{lesson.duration}</span>
                      </span>
                      {!isEnrolled && (
                        <Lock className="h-3.5 w-3.5 text-slate-350 dark:text-gray-650" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Enrollment Gate Sidebar */}
        <div className="space-y-6">
          <div className="glass-card p-6 text-center space-y-6">
            <img 
              src={course.thumbnailUrl} 
              alt={course.title} 
              className="h-44 w-full object-cover rounded-2xl"
            />
            
            <div className="space-y-2">
              <span className="text-xs text-slate-400 dark:text-gray-500 font-semibold block">Full Course Access</span>
              <p className="text-3xl font-extrabold text-emerald-600 dark:text-emerald-400">${course.price}</p>
            </div>

            {isEnrolled ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center gap-2 rounded-2xl bg-indigo-50/50 p-3 text-xs font-semibold text-indigo-600 dark:bg-indigo-950/20 dark:text-indigo-400">
                  <CheckCircle className="h-4.5 w-4.5" />
                  <span>Enrolled & Ready</span>
                </div>
                <Link
                  to={`/student/lessons/${course.id}`}
                  className="btn-primary w-full text-center block text-xs font-bold"
                >
                  Go to Lesson Viewer
                </Link>
              </div>
            ) : (
              <button
                onClick={handleEnroll}
                disabled={enrolling}
                className="btn-primary w-full text-xs font-bold py-3 flex items-center justify-center gap-2"
              >
                {enrolling ? (
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                ) : (
                  <>
                    <GraduationCap className="h-4.5 w-4.5" />
                    <span>Enroll in Course</span>
                  </>
                )}
              </button>
            )}

            <div className="border-t border-slate-100 dark:border-gray-805 pt-4 text-[10px] text-slate-450 dark:text-gray-550 leading-relaxed font-semibold">
              Includes: Real-time discussion forum, downloadable PDF notes, video syllabus, auto-graded quizzes, and validated certification with validation QR code.
            </div>
          </div>
        </div>

      </div>

      {/* Discussion Forum Section */}
      <div className="border-t border-slate-100 dark:border-gray-800/40 pt-8 space-y-6">
        <h2 className="text-xl font-bold font-sans tracking-tight flex items-center gap-2">
          <MessageSquare className="h-5 w-5 text-indigo-650 dark:text-indigo-400" />
          <span>Course Discussion Board</span>
        </h2>

        {/* Input box */}
        <div className="glass-card p-4 flex gap-4">
          <img 
            src={currentUser?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser?.displayName || "User")}`} 
            alt="Avatar" 
            className="h-9 w-9 rounded-xl object-cover shrink-0"
          />
          <div className="flex-1 flex gap-2">
            <input
              type="text"
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Ask a question or share ideas with other students..."
              className="flex-1 bg-slate-50 dark:bg-gray-950 border border-slate-100 dark:border-gray-850 rounded-xl px-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/10 text-slate-800 dark:text-gray-200"
              onKeyDown={(e) => e.key === "Enter" && handlePostComment()}
            />
            <button
              onClick={handlePostComment}
              className="btn-primary h-10 w-10 flex items-center justify-center rounded-xl p-0 shrink-0"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Discussion posts list */}
        <div className="space-y-4">
          {discussions.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-gray-500 text-center py-6">No discussion topics posted yet. Be the first to start the thread!</p>
          ) : (
            discussions.map((d) => (
              <div key={d.id} className="glass-card p-5 flex gap-4">
                <img 
                  src={d.userAvatar || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(d.userName)}`} 
                  alt="Avatar" 
                  className="h-10 w-10 rounded-xl object-cover shrink-0 ring-2 ring-indigo-500/5"
                />
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="font-semibold text-xs text-slate-800 dark:text-gray-200">{d.userName}</span>
                    <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                      d.userRole === "teacher" 
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400" 
                        : "bg-slate-100 text-slate-500 dark:bg-gray-850 dark:text-gray-400"
                    }`}>
                      {d.userRole}
                    </span>
                    <span className="text-[9px] text-slate-400 dark:text-gray-500">
                      {new Date(d.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-650 dark:text-gray-300 leading-relaxed mt-2">{d.message}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
};
