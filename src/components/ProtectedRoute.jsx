// Route Guard for Protected views based on authentication status and user roles
import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children, allowedRoles }) => {
  const { currentUser, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50 dark:bg-gray-950">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!currentUser) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(currentUser.role)) {
    // Redirect role-specific dashboards
    const defaultRoute = 
      currentUser.role === "admin" ? "/admin" : 
      currentUser.role === "teacher" ? "/teacher" : 
      "/student";
    return <Navigate to={defaultRoute} replace />;
  }

  return children;
};
