// Login view with standard credentials validation and quick demo log-in options
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { LogIn, Sparkles, AlertCircle, ArrowRight, UserCheck, ShieldAlert } from "lucide-react";

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) {
      setError("Please complete all fields.");
      return;
    }
    setError("");
    setLoading(true);
    
    try {
      const user = await login(email, password);
      // Route to correct dashboard based on role
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "teacher") navigate("/teacher");
      else navigate("/student");
    } catch (err) {
      console.error(err);
      setError(err.message || "Failed to log in. Check credentials.");
    } finally {
      setLoading(false);
    }
  };

  // Demo accounts helper
  const handleQuickLogin = async (demoEmail) => {
    setEmail(demoEmail);
    setPassword("password123");
    setLoading(true);
    setError("");
    try {
      const user = await login(demoEmail, "password123");
      if (user.role === "admin") navigate("/admin");
      else if (user.role === "teacher") navigate("/teacher");
      else navigate("/student");
    } catch (err) {
      console.error(err);
      setError("Demo login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-6 py-12 dark:bg-gray-950 transition-colors duration-300 relative overflow-hidden">
      
      {/* Decorative Blur Spheres */}
      <div className="absolute top-1/4 left-1/4 h-72 w-72 rounded-full bg-violet-600/10 blur-3xl animate-blob" />
      <div className="absolute bottom-1/4 right-1/4 h-72 w-72 rounded-full bg-indigo-600/10 blur-3xl animate-blob animation-delay-2000" />
      
      <div className="w-full max-w-md space-y-6 relative z-10">
        
        {/* Brand Header */}
        <div className="text-center">
          <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-tr from-violet-600 to-indigo-650 shadow-xl shadow-indigo-500/20 mb-4 animate-pulse-slow">
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-2xl font-extrabold font-sans tracking-tight text-slate-800 dark:text-white">
            Welcome to Aetheria Learn
          </h2>
          <p className="text-xs text-slate-400 dark:text-gray-500 mt-1.5">Sign in to resume study courses or manage lessons.</p>
        </div>

        {/* Card Frame */}
        <div className="glass-panel rounded-3xl p-6 md:p-8 space-y-6">
          {error && (
            <div className="flex items-center gap-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/20 p-4 text-xs font-semibold text-rose-500">
              <AlertCircle className="h-4.5 w-4.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. Jane@gmail.com"
                className="input-field text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-650 dark:text-gray-400 block mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="••••••••"
                className="input-field text-xs"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full text-xs font-bold py-3 flex items-center justify-center gap-2 mt-2"
            >
              {loading ? (
                <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <>
                  <LogIn className="h-4.5 w-4.5" />
                  <span>Sign In</span>
                </>
              )}
            </button>
          </form>

          {/* Prompt Sign up */}
          <p className="text-[11px] text-center text-slate-500 dark:text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-650 dark:text-indigo-400 font-bold hover:underline">
              Create free account
            </Link>
          </p>
        </div>

        {/* Demo Fast Logins Grid */}
        <div className="glass-card p-5 space-y-3.5 border-dashed">
          <p className="text-[10px] font-extrabold text-slate-450 dark:text-gray-500 uppercase tracking-widest text-center">
            Instant Demo Logins
          </p>
          <div className="grid grid-cols-3 gap-2 text-[10px] font-bold">
            <button
              onClick={() => handleQuickLogin("student@aetheria.edu")}
              className="py-2.5 px-1 bg-slate-50 hover:bg-slate-100 dark:bg-gray-900 dark:hover:bg-gray-850 rounded-xl text-slate-700 dark:text-gray-300 text-center truncate border border-slate-100 dark:border-gray-805"
            >
              Jane (Student)
            </button>
            <button
              onClick={() => handleQuickLogin("teacher@aetheria.edu")}
              className="py-2.5 px-1 bg-slate-50 hover:bg-slate-100 dark:bg-gray-900 dark:hover:bg-gray-850 rounded-xl text-slate-700 dark:text-gray-300 text-center truncate border border-slate-100 dark:border-gray-805"
            >
              Dr. Marcus (Teacher)
            </button>
            <button
              onClick={() => handleQuickLogin("admin@aetheria.edu")}
              className="py-2.5 px-1 bg-slate-50 hover:bg-slate-100 dark:bg-gray-900 dark:hover:bg-gray-850 rounded-xl text-slate-700 dark:text-gray-300 text-center truncate border border-slate-100 dark:border-gray-805"
            >
              Alex (Admin)
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
