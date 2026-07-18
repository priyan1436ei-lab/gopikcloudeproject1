// Global Navbar component with theme toggler, notification tray, and profile actions
import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { dbService } from "../firebase/db";
import { Sun, Moon, Bell, LogOut, User, ShieldAlert, Sparkles, Menu } from "lucide-react";

export const Navbar = ({ toggleMobileSidebar }) => {
  const { currentUser, logout } = useAuth();
  const [dark, setDark] = useState(true);
  const [notifications, setNotifications] = useState([]);
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [showProfileDropdown, setShowProfileDropdown] = useState(false);

  // Initialize theme from HTML class list
  useEffect(() => {
    const isDark = document.documentElement.classList.contains("dark");
    setDark(isDark);
  }, []);

  const toggleTheme = () => {
    if (dark) {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("theme", "light");
      setDark(false);
    } else {
      document.documentElement.classList.add("dark");
      localStorage.setItem("theme", "dark");
      setDark(true);
    }
  };

  // Load notifications
  useEffect(() => {
    if (currentUser) {
      dbService.getNotifications(currentUser.uid).then(data => {
        setNotifications(data);
      });
    }
  }, [currentUser, showNotifDropdown]);

  const handleMarkRead = async (id, e) => {
    e.stopPropagation();
    await dbService.markNotificationRead(id);
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-100 bg-white/80 backdrop-blur-md dark:border-gray-800/40 dark:bg-gray-950/80 transition-colors duration-300">
      <div className="flex h-16 items-center justify-between px-6">
        
        {/* Left Section: Brand & Mobile Toggle */}
        <div className="flex items-center gap-3">
          <button 
            onClick={toggleMobileSidebar}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800 md:hidden"
            aria-label="Toggle Menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          
          <div className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5 text-white animate-pulse-slow" />
            </div>
            <span className="hidden font-sans text-xl font-bold tracking-tight text-slate-800 dark:text-white sm:block">
              Aetheria<span className="bg-gradient-to-r from-violet-500 to-indigo-500 bg-clip-text text-transparent">Learn</span>
            </span>
          </div>
        </div>

        {/* Right Section: Toolbar */}
        <div className="flex items-center gap-4">
          
          {/* Light/Dark Toggle */}
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-100 text-slate-500 shadow-sm transition-all duration-200 hover:bg-slate-100 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-900"
            title={dark ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {dark ? <Sun className="h-4.5 w-4.5 text-amber-400" /> : <Moon className="h-4.5 w-4.5 text-violet-600" />}
          </button>

          {/* Notifications Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowNotifDropdown(!showNotifDropdown);
                setShowProfileDropdown(false);
              }}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-slate-100 text-slate-500 shadow-sm transition-all duration-200 hover:bg-slate-100 dark:border-gray-800 dark:text-gray-400 dark:hover:bg-gray-900"
            >
              <Bell className="h-4.5 w-4.5" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white ring-2 ring-white dark:ring-gray-950">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifDropdown && (
              <div className="absolute right-0 mt-2.5 w-80 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl ring-1 ring-black/5 dark:border-gray-800 dark:bg-gray-900">
                <div className="flex items-center justify-between border-b border-slate-100 px-3 py-2 pb-2 dark:border-gray-800">
                  <h4 className="font-semibold text-sm text-slate-700 dark:text-gray-200">Notifications</h4>
                  {unreadCount > 0 && (
                    <span className="text-[10px] text-indigo-500 font-medium bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto py-1">
                  {notifications.length === 0 ? (
                    <p className="py-4 text-center text-xs text-slate-400 dark:text-gray-500">No notifications yet</p>
                  ) : (
                    notifications.map((n) => (
                      <div
                        key={n.id}
                        className={`flex gap-3 rounded-xl p-2.5 hover:bg-slate-50 dark:hover:bg-gray-800/40 transition-colors ${!n.read ? 'bg-indigo-50/30 dark:bg-indigo-950/10' : ''}`}
                      >
                        <div className="flex-1">
                          <p className="text-xs font-semibold text-slate-800 dark:text-gray-200">{n.title}</p>
                          <p className="mt-0.5 text-[11px] text-slate-500 dark:text-gray-400 leading-normal">{n.message}</p>
                          <span className="text-[9px] text-slate-400 dark:text-gray-500 mt-1 block">
                            {new Date(n.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                        {!n.read && (
                          <button
                            onClick={(e) => handleMarkRead(n.id, e)}
                            className="h-2 w-2 self-center rounded-full bg-indigo-600 hover:scale-125 transition-transform"
                            title="Mark as read"
                          />
                        )}
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* User Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => {
                setShowProfileDropdown(!showProfileDropdown);
                setShowNotifDropdown(false);
              }}
              className="flex items-center gap-2 rounded-xl p-1 transition-all duration-200 hover:bg-slate-100 dark:hover:bg-gray-900"
            >
              <img
                src={currentUser?.avatarUrl || `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(currentUser?.displayName || "User")}`}
                alt="Profile"
                className="h-8 w-8 rounded-xl object-cover ring-2 ring-indigo-500/10"
              />
              <div className="hidden text-left sm:block">
                <p className="text-xs font-semibold text-slate-700 dark:text-gray-200">{currentUser?.displayName}</p>
                <span className="text-[10px] font-medium text-indigo-600 dark:text-indigo-400 capitalize">{currentUser?.role}</span>
              </div>
            </button>

            {showProfileDropdown && (
              <div className="absolute right-0 mt-2.5 w-56 rounded-2xl border border-slate-100 bg-white p-2 shadow-xl ring-1 ring-black/5 dark:border-gray-800 dark:bg-gray-900 animate-fade-in-up">
                <div className="border-b border-slate-100 px-3 py-2 pb-2 dark:border-gray-800">
                  <p className="text-xs font-semibold text-slate-800 dark:text-gray-200">{currentUser?.displayName}</p>
                  <p className="text-[10px] text-slate-400 dark:text-gray-500 truncate">{currentUser?.email}</p>
                </div>
                <div className="py-1">
                  <div className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs text-slate-600 hover:bg-slate-50 dark:text-gray-300 dark:hover:bg-gray-850">
                    <User className="h-4 w-4" />
                    <span>Role: <strong className="capitalize text-indigo-600 dark:text-indigo-400">{currentUser?.role}</strong></span>
                  </div>
                  
                  <button
                    onClick={logout}
                    className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-medium text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Log Out</span>
                  </button>
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
