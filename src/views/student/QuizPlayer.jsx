// Interactive quiz engine with question sliders, confetti, and results loggers
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { dbService } from "../../firebase/db";
import { HelpCircle, ChevronRight, CheckCircle2, AlertTriangle, ArrowLeft } from "lucide-react";
import confetti from "canvas-confetti";

export const QuizPlayer = () => {
  const { quizId } = useParams();
  const { currentUser } = useAuth();
  const navigate = useNavigate();

  const [quiz, setQuiz] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [score, setScore] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // We search across all quizzes in the mockDB or Firestore
    const loadQuiz = async () => {
      if (!currentUser) return;
      try {
        const courses = await dbService.getCourses();
        let foundQuiz = null;
        for (const c of courses) {
          const qList = await dbService.getQuizzes(c.id);
          const match = qList.find(q => q.id === quizId);
          if (match) {
            foundQuiz = match;
            break;
          }
        }
        if (foundQuiz) {
          setQuiz(foundQuiz);
          setQuestions(foundQuiz.questions || []);
        }
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadQuiz();
  }, [quizId, currentUser]);

  const handleSelectOption = (idx) => {
    if (selectedOption !== null) return; // Answer locked
    setSelectedOption(idx);
    if (idx === questions[currentIndex].correctIndex) {
      setScore(prev => prev + 1);
    }
  };

  const handleNext = async () => {
    if (selectedOption === null) return;

    if (currentIndex + 1 < questions.length) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
    } else {
      // Quiz finished
      setQuizFinished(true);
      
      // Save Result to DB
      await dbService.createResult({
        userId: currentUser.uid,
        quizId: quizId,
        courseId: quiz.courseId,
        score: score + (selectedOption === questions[currentIndex].correctIndex ? 1 : 0),
        totalQuestions: questions.length
      });

      // Send student notification
      await dbService.createNotification({
        userId: currentUser.uid,
        title: "Quiz Completed!",
        message: `You scored ${score + (selectedOption === questions[currentIndex].correctIndex ? 1 : 0)} out of ${questions.length} on '${quiz.title}'.`,
        type: "quiz"
      });

      // Celebration confetti
      confetti({
        particleCount: 120,
        spread: 70,
        origin: { y: 0.6 }
      });
    }
  };

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!quiz || questions.length === 0) {
    return (
      <div className="glass-card p-10 text-center space-y-4">
        <h3 className="font-bold text-lg">Quiz Not Found</h3>
        <button onClick={() => navigate(-1)} className="btn-primary py-2 text-xs">Go Back</button>
      </div>
    );
  }

  const currentQuestion = questions[currentIndex];

  return (
    <div className="max-w-2xl mx-auto py-8 space-y-6 animate-fade-in-up">
      {/* Quiz Progress Indicator */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-700 dark:text-gray-400 dark:hover:text-gray-200 font-semibold"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Exit quiz</span>
        </button>
        <span className="text-xs font-semibold text-slate-400 dark:text-gray-500">
          Question {currentIndex + 1} of {questions.length}
        </span>
      </div>

      <div className="w-full bg-slate-100 dark:bg-gray-800 rounded-full h-1.5 overflow-hidden">
        <div 
          className="bg-indigo-650 bg-gradient-to-r from-violet-600 to-indigo-650 h-1.5 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + (quizFinished ? 1 : 0)) / questions.length) * 100}%` }}
        />
      </div>

      {!quizFinished ? (
        <div className="glass-card p-6 md:p-8 space-y-6">
          <div className="flex items-start gap-3">
            <HelpCircle className="h-6 w-6 text-indigo-500 shrink-0 mt-0.5" />
            <h2 className="text-base md:text-lg font-bold text-slate-805 dark:text-white leading-snug">
              {currentQuestion.questionText}
            </h2>
          </div>

          {/* Options List */}
          <div className="grid grid-cols-1 gap-3 pt-4">
            {currentQuestion.options.map((opt, oIdx) => {
              const isSelected = selectedOption === oIdx;
              const isCorrect = currentQuestion.correctIndex === oIdx;
              
              // Styling after selection
              let optionStyle = "border-slate-100 hover:bg-slate-50 dark:border-gray-850 dark:hover:bg-gray-850 text-slate-700 dark:text-gray-300";
              if (selectedOption !== null) {
                if (isCorrect) {
                  optionStyle = "bg-green-500/10 border-green-500 text-green-700 dark:text-green-400";
                } else if (isSelected) {
                  optionStyle = "bg-rose-500/10 border-rose-500 text-rose-700 dark:text-rose-450";
                } else {
                  optionStyle = "opacity-50 border-slate-100 dark:border-gray-850";
                }
              }

              return (
                <button
                  key={oIdx}
                  onClick={() => handleSelectOption(oIdx)}
                  disabled={selectedOption !== null}
                  className={`w-full text-left p-4 rounded-2xl border text-xs font-medium transition-all flex items-center justify-between ${optionStyle}`}
                >
                  <span>{opt}</span>
                  {selectedOption !== null && isCorrect && (
                    <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2.5 py-1 rounded-full uppercase">Correct</span>
                  )}
                  {selectedOption !== null && isSelected && !isCorrect && (
                    <span className="text-[10px] font-bold text-rose-500 bg-rose-500/10 px-2.5 py-1 rounded-full uppercase">Incorrect</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Nav Controls */}
          {selectedOption !== null && (
            <div className="flex justify-end pt-4">
              <button
                onClick={handleNext}
                className="btn-primary text-xs font-bold py-2.5 px-5 flex items-center gap-1"
              >
                <span>{currentIndex + 1 === questions.length ? "Finish Quiz" : "Next Question"}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="glass-card p-8 text-center space-y-6 animate-fade-in-up">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-green-500/10 text-green-500 mx-auto">
            <CheckCircle2 className="h-10 w-10" />
          </div>

          <div className="space-y-2">
            <h2 className="text-xl font-bold text-slate-800 dark:text-white">Congratulations!</h2>
            <p className="text-xs text-slate-400 dark:text-gray-500">You have completed the test evaluation module.</p>
          </div>

          <div className="max-w-xs bg-slate-50 dark:bg-gray-900 rounded-3xl p-6 mx-auto border border-slate-100 dark:border-gray-805/40">
            <p className="text-[10px] font-bold text-slate-400 dark:text-gray-550 uppercase tracking-wider">Evaluation Score</p>
            <p className="text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-2">
              {score} / {questions.length}
            </p>
            <p className="text-[10px] text-slate-400 dark:text-gray-500 mt-1.5 font-semibold">
              Percentage Correct: {Math.round((score / questions.length) * 100)}%
            </p>
          </div>

          <button
            onClick={() => navigate(`/student/lessons/${quiz.courseId}`)}
            className="btn-primary text-xs font-bold py-2.5 px-6"
          >
            Return to Lesson Workspace
          </button>
        </div>
      )}
    </div>
  );
};
