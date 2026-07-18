// Main App Component with Route mappings and Shared Layout panels
import React, { useState } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ProtectedRoute } from "./components/ProtectedRoute";

// Common Shared Layout Components
import { Navbar } from "./components/Navbar";
import { Sidebar } from "./components/Sidebar";
import { Chatbot } from "./components/Chatbot";

// Auth Views
import { Login } from "./views/auth/Login";
import { Register } from "./views/auth/Register";

// Student Views
import { StudentDashboard } from "./views/student/StudentDashboard";
import { CourseBrowser } from "./views/student/CourseBrowser";
import { CourseDetail } from "./views/student/CourseDetail";
import { LessonViewer } from "./views/student/LessonViewer";
import { QuizPlayer } from "./views/student/QuizPlayer";
import { CertificatesList } from "./views/student/CertificatesList";
import { CertificateViewer } from "./views/student/CertificateViewer";
import { WishlistList } from "./views/student/WishlistList";
import { CertificateValidator } from "./views/student/CertificateValidator";

// Teacher Views
import { TeacherDashboard } from "./views/teacher/TeacherDashboard";
import { CourseBuilder } from "./views/teacher/CourseBuilder";
import { Gradebook } from "./views/teacher/Gradebook";

// Admin Views
import { AdminDashboard } from "./views/admin/AdminDashboard";
import { CourseApprovals } from "./views/admin/CourseApprovals";
import { ManageUsers } from "./views/admin/ManageUsers";

// Root redirection controller
const RootRedirect = () => {
  const { currentUser } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (currentUser.role === "admin") return <Navigate to="/admin" replace />;
  if (currentUser.role === "teacher") return <Navigate to="/teacher" replace />;
  return <Navigate to="/student" replace />;
};

// Shared Layout Wrapper for authenticated view portals
const AuthenticatedLayout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen flex-col overflow-hidden bg-slate-50 dark:bg-gray-950 transition-colors duration-300">
      <Navbar toggleMobileSidebar={() => setSidebarOpen(!sidebarOpen)} />
      <div className="flex flex-1 overflow-hidden relative">
        <Sidebar isOpen={sidebarOpen} toggleSidebar={() => setSidebarOpen(false)} />
        <main className="flex-1 overflow-y-auto px-6 py-8">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
        {/* Floating AI tutor assistant */}
        <Chatbot />
      </div>
    </div>
  );
};

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          
          {/* Public Views */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/verify/:certId" element={<CertificateValidator />} />

          {/* Root Redirect path */}
          <Route path="/" element={<RootRedirect />} />

          {/* Student Protected Portal */}
          <Route
            path="/student/*"
            element={
              <ProtectedRoute allowedRoles={["student"]}>
                <AuthenticatedLayout>
                  <Routes>
                    <Route path="/" element={<StudentDashboard />} />
                    <Route path="/courses" element={<CourseBrowser />} />
                    <Route path="/courses/:id" element={<CourseDetail />} />
                    <Route path="/lessons/:courseId" element={<LessonViewer />} />
                    <Route path="/quiz/:quizId" element={<QuizPlayer />} />
                    <Route path="/certificates" element={<CertificatesList />} />
                    <Route path="/certificate/:certId" element={<CertificateViewer />} />
                    <Route path="/wishlist" element={<WishlistList />} />
                  </Routes>
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Teacher Protected Portal */}
          <Route
            path="/teacher/*"
            element={
              <ProtectedRoute allowedRoles={["teacher"]}>
                <AuthenticatedLayout>
                  <Routes>
                    <Route path="/" element={<TeacherDashboard />} />
                    <Route path="/create-course" element={<CourseBuilder />} />
                    <Route path="/edit-course/:courseId" element={<CourseBuilder />} />
                    <Route path="/gradebook" element={<Gradebook />} />
                  </Routes>
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Admin Protected Portal */}
          <Route
            path="/admin/*"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AuthenticatedLayout>
                  <Routes>
                    <Route path="/" element={<AdminDashboard />} />
                    <Route path="/approvals" element={<CourseApprovals />} />
                    <Route path="/users" element={<ManageUsers />} />
                  </Routes>
                </AuthenticatedLayout>
              </ProtectedRoute>
            }
          />

          {/* Fallback to root */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
