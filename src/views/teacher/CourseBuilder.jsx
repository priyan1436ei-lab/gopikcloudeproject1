// Multi-step Course Builder Wizard for course info, lessons syllabus, and quiz creators
import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { 
  Plus, Check, ChevronRight, ChevronLeft, Save, 
  Trash, Eye, AlertCircle, ArrowLeft, Play, FileText, ArrowRight 
} from "lucide-react";

export const CourseBuilder = () => {
  const { courseId } = useParams(); // present if in edit mode
  const { currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [activeStep, setActiveStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Step 1: Course Details
  const [courseForm, setCourseForm] = useState({
    title: "",
    shortDescription: "",
    description: "",
    category: "Development",
    level: "Beginner",
    price: 0,
    thumbnailUrl: "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800"
  });

  // Step 2: Lessons
  const [lessons, setLessons] = useState([]);
  const [lessonForm, setLessonForm] = useState({
    title: "",
    description: "",
    duration: "10:00",
    videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
    attachmentName: "",
    attachmentUrl: ""
  });

  // Step 3: Quizzes
  const [quizTitle, setQuizTitle] = useState("Course Knowledge Check");
  const [quizQuestions, setQuizQuestions] = useState([]);
  const [questionForm, setQuestionForm] = useState({
    questionText: "",
    options: ["", "", "", ""],
    correctIndex: 0
  });

  // Load course details if in Edit Mode
  useEffect(() => {
    if (courseId) {
      setLoading(true);
      dbService.getCourse(courseId).then(async (c) => {
        if (c) {
          setCourseForm({
            title: c.title,
            shortDescription: c.shortDescription,
            description: c.description,
            category: c.category,
            level: c.level,
            price: c.price,
            thumbnailUrl: c.thumbnailUrl
          });

          const l = await dbService.getLessons(courseId);
          setLessons(l);

          const qList = await dbService.getQuizzes(courseId);
          if (qList.length > 0) {
            setQuizTitle(qList[0].title);
            setQuizQuestions(qList[0].questions || []);
          }
        }
        setLoading(false);
      });
    }
  }, [courseId]);

  // --- ACTIONS ---

  const handleAddLesson = (e) => {
    e.preventDefault();
    if (!lessonForm.title.trim()) return;

    const attachments = [];
    if (lessonForm.attachmentName.trim() && lessonForm.attachmentUrl.trim()) {
      attachments.push({
        name: lessonForm.attachmentName,
        url: lessonForm.attachmentUrl
      });
    }

    const newLesson = {
      id: `lesson-temp-${Date.now()}`,
      title: lessonForm.title,
      description: lessonForm.description,
      duration: lessonForm.duration,
      videoUrl: lessonForm.videoUrl,
      order: lessons.length + 1,
      attachments
    };

    setLessons(prev => [...prev, newLesson]);
    // Clear lesson form
    setLessonForm({
      title: "",
      description: "",
      duration: "10:00",
      videoUrl: "https://www.w3schools.com/html/mov_bbb.mp4",
      attachmentName: "",
      attachmentUrl: ""
    });
  };

  const handleRemoveLesson = (tempId) => {
    setLessons(prev => prev.filter(l => l.id !== tempId).map((l, i) => ({ ...l, order: i + 1 })));
  };

  const handleAddQuestion = (e) => {
    e.preventDefault();
    if (!questionForm.questionText.trim()) return;
    if (questionForm.options.some(opt => !opt.trim())) {
      setError("Please complete all four choices for the quiz question.");
      return;
    }
    setError("");

    const newQ = {
      id: `q-temp-${Date.now()}`,
      questionText: questionForm.questionText,
      options: [...questionForm.options],
      correctIndex: parseInt(questionForm.correctIndex)
    };

    setQuizQuestions(prev => [...prev, newQ]);
    // Clear question form
    setQuestionForm({
      questionText: "",
      options: ["", "", "", ""],
      correctIndex: 0
    });
  };

  const handleRemoveQuestion = (tempId) => {
    setQuizQuestions(prev => prev.filter(q => q.id !== tempId));
  };

  const handleSaveCourse = async () => {
    if (!courseForm.title.trim()) {
      setError("Course title is required.");
      setActiveStep(1);
      return;
    }

    setLoading(true);
    try {
      let activeCourseId = courseId;
      if (courseId) {
        // Edit Mode: update course details
        await dbService.updateCourse(courseId, {
          title: courseForm.title,
          shortDescription: courseForm.shortDescription,
          description: courseForm.description,
          category: courseForm.category,
          level: courseForm.level,
          price: parseFloat(courseForm.price),
          thumbnailUrl: courseForm.thumbnailUrl
        });
      } else {
        // Create Mode: add new course
        const newCourse = await dbService.createCourse({
          title: courseForm.title,
          shortDescription: courseForm.shortDescription,
          description: courseForm.description,
          category: courseForm.category,
          level: courseForm.level,
          price: parseFloat(courseForm.price),
          thumbnailUrl: courseForm.thumbnailUrl,
          teacherId: currentUser.uid,
          teacherName: currentUser.displayName
        });
        activeCourseId = newCourse.id;
      }

      // Save/overwrite lessons
      // Since it's easier in mock database, delete existing course lessons and re-add them
      if (courseId) {
        // In local mode or standard design, we override the lessons list
        // Filter out original lessons and add the new array
        const localLessons = JSON.parse(localStorage.getItem("aetheria_lessons") || "[]");
        const cleanLessons = localLessons.filter(l => l.courseId !== activeCourseId);
        
        const prepared = lessons.map((l, idx) => ({
          id: l.id.startsWith("lesson-temp") ? `lesson-${activeCourseId}-${idx + 1}-${Date.now()}` : l.id,
          courseId: activeCourseId,
          title: l.title,
          description: l.description,
          duration: l.duration,
          videoUrl: l.videoUrl,
          order: idx + 1,
          attachments: l.attachments || []
        }));

        localStorage.setItem("aetheria_lessons", JSON.stringify([...cleanLessons, ...prepared]));
      } else {
        // Write new lessons directly
        for (const l of lessons) {
          await dbService.createLesson({
            courseId: activeCourseId,
            title: l.title,
            description: l.description,
            duration: l.duration,
            videoUrl: l.videoUrl,
            order: l.order,
            attachments: l.attachments || []
          });
        }
      }

      // Save/overwrite Quiz
      if (quizQuestions.length > 0) {
        const cleanQuizzes = JSON.parse(localStorage.getItem("aetheria_quizzes") || "[]").filter(q => q.courseId !== activeCourseId);
        
        const quizObj = {
          id: `quiz-${activeCourseId}`,
          courseId: activeCourseId,
          title: quizTitle,
          questions: quizQuestions.map((q) => ({
            id: q.id.startsWith("q-temp") ? `q-${Date.now()}-${Math.random().toString(36).substr(2, 4)}` : q.id,
            questionText: q.questionText,
            options: q.options,
            correctIndex: q.correctIndex
          }))
        };
        localStorage.setItem("aetheria_quizzes", JSON.stringify([...cleanQuizzes, quizObj]));
      }

      // Redirect back to dashboard
      navigate("/teacher");
    } catch (e) {
      console.error(e);
      setError("An error occurred while saving the course.");
    } finally {
      setLoading(false);
    }
  };

  const stepsList = [
    { label: "1. Course Details", num: 1 },
    { label: "2. Lectures & Syllabus", num: 2 },
    { label: "3. Quiz evaluations", num: 3 }
  ];

  return (
    <div className="max-w-4xl mx-auto py-6 space-y-6 animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Link 
          to="/teacher" 
          className="flex h-8 w-8 items-center justify-center rounded-xl bg-white hover:bg-slate-50 dark:bg-gray-900 dark:hover:bg-gray-850 text-slate-500 border border-slate-100 dark:border-gray-800"
        >
          <ArrowLeft className="h-4.5 w-4.5" />
        </Link>
        <div>
          <h1 className="text-xl font-bold font-sans tracking-tight">
            {courseId ? "Edit Course Syllabus" : "Design New Course"}
          </h1>
          <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-0.5 font-medium">Use the multi-step configuration to setup lessons and assessments.</p>
        </div>
      </div>

      {/* Steps indicators */}
      <div className="flex justify-between items-center bg-white dark:bg-gray-900 border border-slate-100 dark:border-gray-805/40 p-4 rounded-2xl">
        {stepsList.map(step => (
          <button
            key={step.num}
            onClick={() => setActiveStep(step.num)}
            className={`text-xs font-bold px-4 py-2 rounded-xl transition-all ${
              activeStep === step.num
                ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"
                : "text-slate-400 hover:text-slate-600 dark:text-gray-500 dark:hover:text-gray-300"
            }`}
          >
            {step.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="flex items-center gap-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 p-4 text-xs font-semibold text-rose-500">
          <AlertCircle className="h-4.5 w-4.5" />
          <span>{error}</span>
        </div>
      )}

      {/* STEP 1: COURSE INFO */}
      {activeStep === 1 && (
        <div className="glass-card p-6 md:p-8 space-y-6">
          <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-500">Course Metadata</h2>
          
          <div className="grid grid-cols-1 gap-5">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Course Title</label>
              <input
                type="text"
                value={courseForm.title}
                onChange={e => setCourseForm({ ...courseForm, title: e.target.value })}
                placeholder="e.g. Build scaled APIs with React and Node"
                className="input-field text-xs"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Category</label>
                <select
                  value={courseForm.category}
                  onChange={e => setCourseForm({ ...courseForm, category: e.target.value })}
                  className="input-field text-xs"
                >
                  <option value="Development">Development</option>
                  <option value="Cloud Services">Cloud Services</option>
                  <option value="Artificial Intelligence">Artificial Intelligence</option>
                  <option value="Design">Design</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Difficulty Level</label>
                <select
                  value={courseForm.level}
                  onChange={e => setCourseForm({ ...courseForm, level: e.target.value })}
                  className="input-field text-xs"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Enrollment Price ($)</label>
                <input
                  type="number"
                  value={courseForm.price}
                  onChange={e => setCourseForm({ ...courseForm, price: e.target.value })}
                  className="input-field text-xs"
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Short Subtitle</label>
              <input
                type="text"
                value={courseForm.shortDescription}
                onChange={e => setCourseForm({ ...courseForm, shortDescription: e.target.value })}
                placeholder="e.g. Architect fast systems with secure Firebase credentials."
                className="input-field text-xs"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Long Syllabus Description</label>
              <textarea
                rows="4"
                value={courseForm.description}
                onChange={e => setCourseForm({ ...courseForm, description: e.target.value })}
                placeholder="Write a thorough summary detailing lessons, code assignments and quiz checks..."
                className="input-field text-xs resize-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Thumbnail Image URL</label>
              <input
                type="text"
                value={courseForm.thumbnailUrl}
                onChange={e => setCourseForm({ ...courseForm, thumbnailUrl: e.target.value })}
                className="input-field text-xs"
              />
            </div>
          </div>

          <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-gray-805">
            <button
              onClick={() => setActiveStep(2)}
              className="btn-primary text-xs py-2.5 px-6 flex items-center gap-1"
            >
              <span>Next: Syllabus Lectures</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 2: SYLLABUS LESSONS */}
      {activeStep === 2 && (
        <div className="space-y-6">
          
          {/* Add lesson panel */}
          <div className="glass-card p-6 md:p-8 space-y-6">
            <h2 className="text-sm font-bold uppercase tracking-wider text-indigo-500">Add New Lecture</h2>
            
            <form onSubmit={handleAddLesson} className="grid grid-cols-1 gap-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Lecture Title</label>
                  <input
                    type="text"
                    value={lessonForm.title}
                    onChange={e => setLessonForm({ ...lessonForm, title: e.target.value })}
                    placeholder="e.g. React hooks under the hood"
                    className="input-field text-xs"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Duration (e.g. 10:15)</label>
                  <input
                    type="text"
                    value={lessonForm.duration}
                    onChange={e => setLessonForm({ ...lessonForm, duration: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Lecture Description</label>
                <input
                  type="text"
                  value={lessonForm.description}
                  onChange={e => setLessonForm({ ...lessonForm, description: e.target.value })}
                  placeholder="Summary of what the student will learn in this lecture."
                  className="input-field text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Video MP4 URL</label>
                  <input
                    type="text"
                    value={lessonForm.videoUrl}
                    onChange={e => setLessonForm({ ...lessonForm, videoUrl: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Notes Name (e.g. PDF)</label>
                    <input
                      type="text"
                      value={lessonForm.attachmentName}
                      onChange={e => setLessonForm({ ...lessonForm, attachmentName: e.target.value })}
                      placeholder="React_Notes.pdf"
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Notes URL</label>
                    <input
                      type="text"
                      value={lessonForm.attachmentUrl}
                      onChange={e => setLessonForm({ ...lessonForm, attachmentUrl: e.target.value })}
                      placeholder="#"
                      className="input-field text-xs"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                className="btn-secondary self-start text-xs font-bold flex items-center gap-1 py-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Lecture to Curriculum</span>
              </button>
            </form>
          </div>

          {/* Current lessons preview */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Curriculum Curriculum Checklist ({lessons.length} Lectures)</h2>
            
            {lessons.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-500 italic py-6 text-center">Add lectures above to populate the syllabus.</p>
            ) : (
              <div className="space-y-3">
                {lessons.map((l, index) => (
                  <div key={l.id} className="flex items-center justify-between p-3.5 bg-slate-50 dark:bg-gray-900 rounded-2xl">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-extrabold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-1 rounded">{index + 1}</span>
                      <div>
                        <h4 className="text-xs font-bold text-slate-850 dark:text-gray-250 leading-tight">{l.title}</h4>
                        <p className="text-[10px] text-slate-450 dark:text-gray-500 mt-0.5">{l.duration} duration</p>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveLesson(l.id)}
                      className="text-rose-500 hover:text-rose-600 p-2 rounded-xl hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-colors"
                      title="Delete Lecture"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Nav Footer */}
          <div className="flex justify-between items-center pt-4">
            <button
              onClick={() => setActiveStep(1)}
              className="btn-secondary text-xs font-semibold py-2.5 px-5 flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back: Details</span>
            </button>
            <button
              onClick={() => setActiveStep(3)}
              className="btn-primary text-xs py-2.5 px-6 flex items-center gap-1"
            >
              <span>Next: Quizzes</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

        </div>
      )}

      {/* STEP 3: QUIZ CREATOR */}
      {activeStep === 3 && (
        <div className="space-y-6">
          
          {/* Question Creator Form */}
          <div className="glass-card p-6 md:p-8 space-y-6">
            <div className="border-b border-slate-100 dark:border-gray-805 pb-4">
              <label className="text-xs font-bold text-indigo-500 block mb-2 uppercase">Quiz title</label>
              <input
                type="text"
                value={quizTitle}
                onChange={e => setQuizTitle(e.target.value)}
                className="input-field text-xs font-bold"
              />
            </div>

            <h3 className="text-sm font-bold text-slate-800 dark:text-white">Add Quiz Question</h3>

            <form onSubmit={handleAddQuestion} className="space-y-5">
              <div>
                <label className="text-xs font-bold text-slate-650 dark:text-gray-400 block mb-2">Question Text</label>
                <input
                  type="text"
                  value={questionForm.questionText}
                  onChange={e => setQuestionForm({ ...questionForm, questionText: e.target.value })}
                  placeholder="e.g. What is React Hook state representation?"
                  className="input-field text-xs"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {questionForm.options.map((opt, oIdx) => (
                  <div key={oIdx}>
                    <label className="text-xs font-bold text-slate-600 dark:text-gray-450 block mb-2">Option {oIdx + 1}</label>
                    <input
                      type="text"
                      value={opt}
                      onChange={e => {
                        const newOpts = [...questionForm.options];
                        newOpts[oIdx] = e.target.value;
                        setQuestionForm({ ...questionForm, options: newOpts });
                      }}
                      placeholder={`Option Choice ${oIdx + 1}`}
                      className="input-field text-xs"
                    />
                  </div>
                ))}
              </div>

              <div className="max-w-xs">
                <label className="text-xs font-bold text-slate-650 dark:text-gray-405 block mb-2">Select Correct Option Index</label>
                <select
                  value={questionForm.correctIndex}
                  onChange={e => setQuestionForm({ ...questionForm, correctIndex: parseInt(e.target.value) })}
                  className="input-field text-xs"
                >
                  <option value="0">Option 1</option>
                  <option value="1">Option 2</option>
                  <option value="2">Option 3</option>
                  <option value="3">Option 4</option>
                </select>
              </div>

              <button
                type="submit"
                className="btn-secondary text-xs font-bold flex items-center gap-1.5 py-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Question to List</span>
              </button>
            </form>
          </div>

          {/* Created Questions Preview */}
          <div className="glass-card p-6 space-y-4">
            <h2 className="text-sm font-bold text-slate-800 dark:text-white">Active Quiz Evaluation ({quizQuestions.length} Questions)</h2>
            
            {quizQuestions.length === 0 ? (
              <p className="text-xs text-slate-400 dark:text-gray-500 italic py-6 text-center">Add quiz questions above to design evaluation parameters.</p>
            ) : (
              <div className="space-y-4">
                {quizQuestions.map((q, idx) => (
                  <div key={q.id} className="p-4 bg-slate-50 dark:bg-gray-900 rounded-2xl space-y-3.5 relative">
                    <button
                      onClick={() => handleRemoveQuestion(q.id)}
                      className="absolute top-4 right-4 text-rose-500 hover:text-rose-600"
                      title="Remove Question"
                    >
                      <Trash className="h-4 w-4" />
                    </button>
                    <div>
                      <span className="text-[10px] font-bold text-indigo-500">Question {idx + 1}</span>
                      <h4 className="text-xs font-bold text-slate-800 dark:text-gray-250 mt-1">{q.questionText}</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-[11px]">
                      {q.options.map((opt, oIdx) => (
                        <div 
                          key={oIdx} 
                          className={`p-2 rounded-xl border ${
                            q.correctIndex === oIdx 
                              ? "bg-green-500/10 border-green-500/30 text-green-700 dark:text-green-400 font-bold" 
                              : "bg-white dark:bg-gray-950 border-slate-100 dark:border-gray-805"
                          }`}
                        >
                          {opt}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Footer */}
          <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-gray-800/40">
            <button
              onClick={() => setActiveStep(2)}
              className="btn-secondary text-xs font-semibold py-2.5 px-5 flex items-center gap-1"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Back: Lectures</span>
            </button>
            <button
              onClick={handleSaveCourse}
              disabled={loading}
              className="btn-primary text-xs py-2.5 px-6 flex items-center gap-2"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>Publish Course Syllabus</span>
                </>
              )}
            </button>
          </div>

        </div>
      )}

    </div>
  );
};
