// Dynamic AI Tutor Chatbot assistant
import React, { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../firebase/db";
import { MessageSquare, X, Send, Sparkles, BookOpen, BrainCircuit } from "lucide-react";

export const Chatbot = () => {
  const { currentUser } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "welcome",
      text: `Hello ${currentUser?.displayName || "Scholar"}! I'm your AI Study Assistant. Ask me anything about our courses, coding, or cloud architecture.`,
      sender: "ai",
      timestamp: new Date()
    }
  ]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isTyping]);

  const handleSendMessage = async (textToSend) => {
    const text = textToSend || inputText;
    if (!text.trim()) return;

    if (!textToSend) setInputText("");

    // Add user message
    const userMsg = {
      id: `user-${Date.now()}`,
      text: text,
      sender: "user",
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    // Simulate AI response logic
    setTimeout(async () => {
      let replyText = "";
      const lower = text.toLowerCase();

      // Load courses from DB to make dynamic recommendation
      const courses = await dbService.getCourses();
      const approvedCourses = courses.filter(c => c.approved);

      if (lower.includes("recommend") || lower.includes("course") || lower.includes("study") || lower.includes("learn")) {
        const recommendations = approvedCourses.map(c => `- **${c.title}** by ${c.teacherName} (${c.level})`).join("\n");
        replyText = `Based on your profile, here are the courses I recommend starting with:\n\n${recommendations || "No courses available yet."}\n\nWould you like me to tell you more about any of these?`;
      } else if (lower.includes("react") || lower.includes("hooks") || lower.includes("state")) {
        replyText = "React.js uses Hooks (like `useState` and `useEffect`) to manage component state and side-effects. In our *Mastering React.js* course, you'll learn how to structure this context globally to handle themes, auth sessions, and real-time state listeners.";
      } else if (lower.includes("firebase") || lower.includes("firestore") || lower.includes("cloud")) {
        replyText = "Firebase is a backend-as-a-service (BaaS) providing Google-grade security. Under the hood, we use **Cloud Firestore** for real-time document synchronization and **Firebase Auth** for role-based route protection.";
      } else if (lower.includes("certificate") || lower.includes("earn")) {
        replyText = "You can earn an official PDF certificate with a custom QR code verify stamp by fully completing all course lessons, passing the lesson quiz, and submitting your assignments for grading. Head to 'My Certificates' once done!";
      } else if (lower.includes("hello") || lower.includes("hi") || lower.includes("hey")) {
        replyText = `Hi there! I'm here to help you study. Try asking me "Recommend a course", "How to get a certificate", or ask a question about React state management!`;
      } else {
        replyText = "That's an interesting topic! To get the most out of your study, I suggest reviewing the video lessons in the corresponding module, practicing in a local development environment, or posting a query on the lesson discussion board.";
      }

      setMessages(prev => [
        ...prev,
        {
          id: `ai-${Date.now()}`,
          text: replyText,
          sender: "ai",
          timestamp: new Date()
        }
      ]);
      setIsTyping(false);
    }, 1200);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") handleSendMessage();
  };

  const preSets = [
    { label: "Recommend courses", query: "Recommend a course for me" },
    { label: "How to earn certificates?", query: "How do I earn a certificate?" },
    { label: "Tell me about React hooks", query: "Explain React state hooks" }
  ];

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Floating Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-tr from-violet-600 to-indigo-600 text-white shadow-xl shadow-indigo-500/20 hover:scale-105 active:scale-95 transition-all duration-200"
          title="Open AI Tutor"
        >
          <BrainCircuit className="h-6 w-6" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div className="flex h-[480px] w-[360px] flex-col rounded-3xl border border-slate-100 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900 animate-fade-in-up">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-slate-100 bg-gradient-to-r from-violet-600 to-indigo-600 p-4 rounded-t-3xl text-white">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-white/20">
                <Sparkles className="h-4 w-4" />
              </div>
              <div>
                <p className="text-sm font-semibold">AI Study Assistant</p>
                <span className="text-[10px] opacity-75">Powered by Aetheria AI</span>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1 hover:bg-white/10"
            >
              <X className="h-4.5 w-4.5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.sender === "user" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-xs leading-relaxed ${
                    m.sender === "user"
                      ? "bg-indigo-600 text-white rounded-tr-none"
                      : "bg-slate-100 text-slate-800 dark:bg-gray-850 dark:text-gray-200 rounded-tl-none"
                  }`}
                >
                  <p className="whitespace-pre-line">{m.text}</p>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="rounded-2xl rounded-tl-none bg-slate-100 px-4 py-2 text-xs text-slate-400 dark:bg-gray-850 dark:text-gray-500">
                  <div className="flex items-center gap-1">
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 dark:bg-gray-500" style={{ animationDelay: '0ms' }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 dark:bg-gray-500" style={{ animationDelay: '150ms' }} />
                    <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-400 dark:bg-gray-500" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Preset Queries */}
          {messages.length === 1 && (
            <div className="px-4 py-2 flex flex-wrap gap-1.5 border-t border-slate-100 dark:border-gray-850">
              {preSets.map((p) => (
                <button
                  key={p.label}
                  onClick={() => handleSendMessage(p.query)}
                  className="rounded-full border border-slate-200 px-3 py-1.5 text-[10px] font-medium text-slate-500 hover:bg-slate-50 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-850"
                >
                  {p.label}
                </button>
              ))}
            </div>
          )}

          {/* Inputs */}
          <div className="flex border-t border-slate-100 p-3 dark:border-gray-800/40">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyPress}
              placeholder="Ask a question..."
              className="flex-1 bg-slate-50 border-none rounded-xl px-3 py-2 text-xs outline-none text-slate-800 dark:bg-gray-950 dark:text-gray-200"
            />
            <button
              onClick={() => handleSendMessage()}
              disabled={!inputText.trim()}
              className="ml-2 flex h-8 w-8 items-center justify-center rounded-xl bg-indigo-600 text-white hover:bg-indigo-500 active:scale-95 transition-all disabled:opacity-50 disabled:pointer-events-none"
            >
              <Send className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
