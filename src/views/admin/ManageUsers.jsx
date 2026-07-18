// Admin User Management view to filter profiles, toggle roles, and edit privileges
import React, { useState, useEffect } from "react";
import { dbService } from "../../firebase/db";
import { Link } from "react-router-dom";
import { Users, ArrowLeft, ShieldAlert, Award, UserPlus, UserMinus, Search, Ban } from "lucide-react";

export const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = async () => {
    const data = await dbService.getAllUsers();
    setUsers(data);
    setLoading(false);
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleChangeRole = async (uid, currentRole) => {
    const nextRole = currentRole === "student" ? "teacher" : "student";
    if (window.confirm(`Are you sure you want to change this user's role to ${nextRole}?`)) {
      await dbService.updateUser(uid, { role: nextRole });
      loadUsers();
    }
  };

  const handleToggleSuspend = async (uid, isCurrentlySuspended) => {
    const updates = { suspended: !isCurrentlySuspended };
    await dbService.updateUser(uid, updates);
    loadUsers();
  };

  const filteredUsers = users.filter((u) => {
    return (
      u.displayName?.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase())
    );
  });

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
          <h1 className="text-xl font-bold font-sans tracking-tight">Manage Users</h1>
          <p className="text-[10px] text-slate-455 dark:text-gray-500 mt-0.5 font-medium">Verify credentials, switch platform roles, or update account settings.</p>
        </div>
      </div>

      {/* Search Input */}
      <div className="relative max-w-md flex items-center">
        <Search className="absolute left-3.5 h-4.5 w-4.5 text-slate-400 dark:text-gray-500" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search users by name or email..."
          className="w-full bg-white dark:bg-gray-900 border border-slate-150 dark:border-gray-800 rounded-xl pl-11 pr-4 py-2.5 text-xs outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 text-slate-800 dark:text-gray-200"
        />
      </div>

      {/* Users Table Grid */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 dark:bg-gray-900/50 text-[10px] uppercase font-bold text-slate-450 dark:text-gray-550 border-b border-slate-100 dark:border-gray-805/40">
                <th className="p-4 pl-6">Profile User</th>
                <th className="p-4">Email Address</th>
                <th className="p-4">Platform Role</th>
                <th className="p-4">Status</th>
                <th className="p-4 pr-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-gray-805/40 text-xs">
              {filteredUsers.map((u) => (
                <tr 
                  key={u.uid} 
                  className={`hover:bg-slate-50/50 dark:hover:bg-gray-900/10 transition-colors ${
                    u.suspended ? "bg-rose-500/5" : ""
                  }`}
                >
                  <td className="p-4 pl-6 flex items-center gap-3">
                    <img 
                      src={u.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(u.displayName || "User")}`} 
                      alt="Avatar" 
                      className="h-8 w-8 rounded-xl object-cover shrink-0 ring-2 ring-indigo-500/5"
                    />
                    <span className="font-semibold text-slate-800 dark:text-gray-205">{u.displayName || "N/A"}</span>
                  </td>
                  <td className="p-4 text-slate-500 dark:text-gray-400 font-mono text-[11px]">{u.email}</td>
                  <td className="p-4">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                      u.role === "admin" 
                        ? "bg-rose-100 text-rose-700 dark:bg-rose-950/40 dark:text-rose-400" 
                        : u.role === "teacher" 
                        ? "bg-amber-100 text-amber-700 dark:bg-amber-950/40 dark:text-amber-400" 
                        : "bg-slate-100 text-slate-600 dark:bg-gray-850 dark:text-gray-400"
                    }`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="p-4">
                    {u.suspended ? (
                      <span className="text-[10px] font-bold text-rose-500 flex items-center gap-1">
                        <Ban className="h-3.5 w-3.5" />
                        <span>Suspended</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-bold text-emerald-500">Active</span>
                    )}
                  </td>
                  <td className="p-4 pr-6 text-right space-x-2">
                    {u.role !== "admin" && (
                      <>
                        {/* Suspension Toggle */}
                        <button
                          onClick={() => handleToggleSuspend(u.uid, u.suspended)}
                          className={`text-[10px] font-bold py-1.5 px-3 rounded-lg border transition-all ${
                            u.suspended 
                              ? "bg-emerald-50 border-emerald-100 text-emerald-600 dark:bg-emerald-950/20 dark:border-emerald-900" 
                              : "bg-rose-50 border-rose-100 text-rose-600 dark:bg-rose-950/20 dark:border-rose-900"
                          }`}
                        >
                          {u.suspended ? "Unsuspend" : "Suspend"}
                        </button>

                        {/* Promote/Demote Toggle */}
                        <button
                          onClick={() => handleChangeRole(u.uid, u.role)}
                          className="btn-secondary text-[10px] font-bold py-1.5 px-3 rounded-lg inline-flex items-center gap-1"
                        >
                          {u.role === "student" ? (
                            <>
                              <UserPlus className="h-3 w-3 text-indigo-500" />
                              <span>Make Teacher</span>
                            </>
                          ) : (
                            <>
                              <UserMinus className="h-3 w-3 text-slate-500" />
                              <span>Make Student</span>
                            </>
                          )}
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
