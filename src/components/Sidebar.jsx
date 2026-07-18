// Role-based Sidebar Navigation component
import React from "react";
import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { 
  BookOpen, LayoutDashboard, Bookmark, Award, FileSpreadsheet, 
  PlusCircle, Users, CheckSquare, Cloud, Database, X, Settings 
} from "lucide-react";

export const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { currentUser, isLocalMode } = useAuth();
  
  // Define nav links based on role
  const getNavLinks = () => {
    switch (currentUser?.role) {
      case "admin":
        return [
          { label: "Dashboard", path: "/admin", icon: LayoutDashboard },
          { label: "Course Approvals", path: "/admin/approvals", icon: CheckSquare },
          { label: "Manage Users", path: "/admin/users", icon: Users },
        ];
      case "teacher":
        return [
          { label: "Dashboard", path: "/teacher", icon: LayoutDashboard },
          { label: "Create Course", path: "/teacher/create-course", icon: PlusCircle },
          { label: "Student Submissions", path: "/teacher/gradebook", icon: FileSpreadsheet },
        ];
      case "student":
      default:
        return [
          { label: "Dashboard", path: "/student", icon: LayoutDashboard },
          { label: "Browse Courses", path: "/student/courses", icon: BookOpen },
          { label: "My Wishlist", path: "/student/wishlist", icon: Bookmark },
          { label: "My Certificates", path: "/student/certificates", icon: Award },
        ];
    }
  };

  const navLinks = getNavLinks();

  return (
    <>
      {/* Mobile Backdrop overlay */}
      {isOpen && (
        <div 
          onClick={toggleSidebar}
          className="fixed inset-0 z-45 bg-black/40 backdrop-blur-sm md:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-slate-100 bg-white dark:border-gray-800/40 dark:bg-gray-950 transition-all duration-300 md:sticky md:top-16 md:h-[calc(100vh-4rem)] md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Mobile Header close button */}
        <div className="flex h-16 items-center justify-between px-6 md:hidden">
          <span className="text-lg font-bold text-slate-800 dark:text-white">Navigation</span>
          <button 
            onClick={toggleSidebar} 
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 dark:text-gray-400 dark:hover:bg-gray-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Navigation list */}
        <nav className="flex-1 space-y-1.5 px-4 py-6">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.path}
                to={link.path}
                end={link.path === "/student" || link.path === "/teacher" || link.path === "/admin"}
                onClick={() => {
                  if (window.innerWidth < 768) toggleSidebar();
                }}
                className={({ isActive }) =>
                  `flex items-center gap-3.5 rounded-xl px-4 py-3 text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-700 dark:text-gray-400 dark:hover:bg-gray-900/60 dark:hover:text-gray-200"
                  }`
                }
              >
                <Icon className="h-5 w-5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer: Database Status */}
        <div className="border-t border-slate-100 p-4 dark:border-gray-800/40">
          <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3 dark:bg-gray-900/50">
            {isLocalMode ? (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-500">
                <Database className="h-4.5 w-4.5" />
              </div>
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-green-500/10 text-green-500">
                <Cloud className="h-4.5 w-4.5" />
              </div>
            )}
            <div className="overflow-hidden">
              <p className="text-[11px] font-semibold text-slate-700 dark:text-gray-300">
                {isLocalMode ? "Simulation Mode" : "Firebase Active"}
              </p>
              <p className="truncate text-[9px] text-slate-400 dark:text-gray-500">
                {isLocalMode ? "Storing in LocalStorage" : "Connected to Firestore"}
              </p>
            </div>
          </div>
        </div>

      </aside>
    </>
  );
};
