import { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

// --- Pages ---
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Home from "./pages/Home";
import Jobs from "./pages/Jobs";
import JobDetail from "./pages/JobDetail";
import CompanyProfile from "./pages/CompanyProfile";
import PostJob from "./pages/PostJob";
import MyJobs from "./pages/MyJobs";
import MyApplications from "./pages/MyApplications";
import JobApplicants from "./pages/JobApplicants";

// --- Components ---
import MainLayout from "./components/MainLayout";
import ProtectedRoute from "./components/ProtectedRoute";
import Preloader from "./components/Preloader";

export default function App() {
  // Check sessionStorage so the intro only plays once per session
  const [isLoading, setIsLoading] = useState(
    () => !sessionStorage.getItem("introSeen")
  );

  const handleIntroComplete = () => {
    sessionStorage.setItem("introSeen", "true");
    setIsLoading(false);
  };

  return (
    <>
      <AnimatePresence mode="wait">
        {isLoading && (
          <Preloader key="preloader" onComplete={handleIntroComplete} />
        )}
      </AnimatePresence>

      {!isLoading && (
        <Routes>
          {/* --- Public Routes --- */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* --- Routes with Main Layout (Navbar/Footer) --- */}
          <Route element={<MainLayout />}>
            {/* Publicly accessible pages */}
            <Route path="/" element={<Home />} />
            <Route path="/jobs" element={<Jobs />} />
            <Route path="/jobs/:id" element={<JobDetail />} />

            {/* Protected Routes - Any logged-in user */}
            <Route 
              path="/dashboard" 
              element={
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              } 
            />

            {/* Protected Routes - Seekers Only */}
            <Route 
              path="/my-applications" 
              element={
                <ProtectedRoute roles={["SEEKER"]}>
                  <MyApplications />
                </ProtectedRoute>
              } 
            />

            {/* Protected Routes - Employers Only */}
            <Route 
              path="/company" 
              element={
                <ProtectedRoute roles={["EMPLOYER"]}>
                  <CompanyProfile />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/post-job" 
              element={
                <ProtectedRoute roles={["EMPLOYER"]}>
                  <PostJob />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/my-jobs" 
              element={
                <ProtectedRoute roles={["EMPLOYER"]}>
                  <MyJobs />
                </ProtectedRoute>
              } 
            />
            <Route 
              path="/my-jobs/:jobId/applicants" 
              element={
                <ProtectedRoute roles={["EMPLOYER"]}>
                  <JobApplicants />
                </ProtectedRoute>
              } 
            />
          </Route>

          {/* --- Wildcard Fallback --- */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      )}
    </>
  );
}