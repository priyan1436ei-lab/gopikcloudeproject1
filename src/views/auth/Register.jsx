// Register view for setting up custom Student or Teacher credentials
import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { Sparkles, AlertCircle, UserPlus, ArrowLeft } from "lucide-react";

export const Register = () => {
  const { signup } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !password.trim()) {
      setError("Please complete all input fields.");
      return;
    }
    setError("");
    setLoading(true);

    try {
      const user = await signup(email, password, name, role);
      if (user.role === "teacher") navigate("/teacher");
      else navigate("/student");
    } catch (err) {
      console.error(err);
      setError(err.message || "Registration failed. Try again.");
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
            Create Aetheria Account
          </h2>
          <p className="text-xs text-slate-400 dark:text-gray-550 mt-1.5">Sign up today and get access to interactive cloud learning.</p>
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
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="e.g. Jane Doe"
                className="input-field text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-600 dark:text-gray-400 block mb-2">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="e.g. jane.doe@example.com"
                className="input-field text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-650 dark:text-gray-450 block mb-2">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                placeholder="Min 6 characters"
                className="input-field text-xs"
                required
              />
            </div>

            <div>
              <label className="text-xs font-bold text-slate-650 dark:text-gray-450 block mb-2">Account Role</label>
              <select
                value={role}
                onChange={e => setRole(e.target.value)}
                className="input-field text-xs capitalize"
              >
                <option value="student">Student Profile</option>
                <option value="teacher">Instructor Profile</option>
              </select>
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
                  <UserPlus className="h-4.5 w-4.5" />
                  <span>Create Account</span>
                </>
              )}
            </button>
          </form>

          {/* Prompt Sign in */}
          <div className="flex items-center justify-center gap-1 mt-1 border-t border-slate-100 dark:border-gray-805 pt-4">
            <Link to="/login" className="inline-flex items-center gap-1.5 text-xs text-indigo-650 dark:text-indigo-400 font-bold hover:underline">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Login</span>
            </Link>
          </div>
        </div>

      </div>

    </div>
  );
};
