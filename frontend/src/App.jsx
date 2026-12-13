import React, { useState, useContext } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import AdminDashboard from './pages/AdminDashboard';
import FacultyDashboard from './pages/FacultyDashboard';
import StudentDashboard from './pages/StudentDashboard';
import StudentsManager from './pages/StudentsManager';
import FacultyManager from './pages/FacultyManager';
import CoursesManager from './pages/CoursesManager';
import SubjectsManager from './pages/SubjectsManager';
import SectionsManager from './pages/SectionsManager';
import MarkAttendance from './pages/MarkAttendance';
import AttendanceHistory from './pages/AttendanceHistory';
import ReportsPage from './pages/ReportsPage';
import LowAttendancePage from './pages/LowAttendancePage';
import ProfilePage from './pages/ProfilePage';

function AppLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar toggleSidebar={() => setSidebarOpen(!sidebarOpen)} />
      
      <div className="flex-1 flex overflow-hidden">
        <Sidebar isOpen={sidebarOpen} closeSidebar={() => setSidebarOpen(false)} />

        <main className="flex-1 overflow-y-auto p-4 sm:p-6 md:p-8">
          <Routes>
            {/* Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
              <Route path="/admin-dashboard" element={<AdminDashboard />} />
              <Route path="/students" element={<StudentsManager />} />
              <Route path="/faculty" element={<FacultyManager />} />
              <Route path="/courses" element={<CoursesManager />} />
              <Route path="/subjects" element={<SubjectsManager />} />
              <Route path="/sections" element={<SectionsManager />} />
            </Route>

            {/* Faculty & Admin Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'FACULTY']} />}>
              <Route path="/faculty-dashboard" element={<FacultyDashboard />} />
              <Route path="/mark-attendance" element={<MarkAttendance />} />
            </Route>

            {/* Student Routes */}
            <Route element={<ProtectedRoute allowedRoles={['STUDENT']} />}>
              <Route path="/student-dashboard" element={<StudentDashboard />} />
            </Route>

            {/* Shared Authenticated Routes */}
            <Route element={<ProtectedRoute allowedRoles={['ADMIN', 'FACULTY', 'STUDENT']} />}>
              <Route path="/attendance-history" element={<AttendanceHistory />} />
              <Route path="/reports" element={<ReportsPage />} />
              <Route path="/low-attendance" element={<LowAttendancePage />} />
              <Route path="/profile" element={<ProfilePage />} />
            </Route>

            {/* Fallback Redirect */}
            <Route path="*" element={<HomeRedirect />} />
          </Routes>
        </main>
      </div>
    </div>
  );
}

function HomeRedirect() {
  const { user } = useContext(AuthContext);
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/admin-dashboard" replace />;
  if (user.role === 'FACULTY') return <Navigate to="/faculty-dashboard" replace />;
  return <Navigate to="/student-dashboard" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/*" element={<AppLayout />} />
    </Routes>
  );
}
