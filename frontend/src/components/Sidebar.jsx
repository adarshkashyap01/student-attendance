import React, { useContext } from 'react';
import { NavLink } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  BookOpen,
  FileSpreadsheet,
  CheckSquare,
  History,
  BarChart3,
  AlertTriangle,
  User,
  KeyRound,
  Layers,
  Calendar
} from 'lucide-react';

const Sidebar = ({ isOpen, closeSidebar }) => {
  const { user } = useContext(AuthContext);
  const role = user?.role;

  const adminLinks = [
    { to: '/admin-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/students', label: 'Students', icon: Users },
    { to: '/faculty', label: 'Faculty', icon: UserCheck },
    { to: '/courses', label: 'Courses', icon: BookOpen },
    { to: '/subjects', label: 'Subjects', icon: FileSpreadsheet },
    { to: '/sections', label: 'Sections & Sessions', icon: Layers },
    { to: '/mark-attendance', label: 'Mark Attendance', icon: CheckSquare },
    { to: '/attendance-history', label: 'Attendance Records', icon: History },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
    { to: '/low-attendance', label: 'Low Attendance', icon: AlertTriangle },
    { to: '/profile', label: 'My Profile', icon: User }
  ];

  const facultyLinks = [
    { to: '/faculty-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/mark-attendance', label: 'Mark Attendance', icon: CheckSquare },
    { to: '/attendance-history', label: 'Attendance History', icon: History },
    { to: '/reports', label: 'Reports', icon: BarChart3 },
    { to: '/low-attendance', label: 'Low Attendance', icon: AlertTriangle },
    { to: '/profile', label: 'My Profile', icon: User }
  ];

  const studentLinks = [
    { to: '/student-dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/attendance-history', label: 'My Attendance History', icon: History },
    { to: '/reports', label: 'My Attendance Report', icon: BarChart3 },
    { to: '/profile', label: 'My Profile', icon: User }
  ];

  const links = role === 'ADMIN' ? adminLinks : role === 'FACULTY' ? facultyLinks : studentLinks;

  return (
    <>
      {/* Mobile overlay */}
      {isOpen && (
        <div
          onClick={closeSidebar}
          className="fixed inset-0 z-40 bg-slate-900/50 md:hidden backdrop-blur-sm transition-opacity"
        />
      )}

      <aside
        className={`fixed top-0 left-0 bottom-0 z-50 w-64 bg-slate-900 text-slate-300 flex flex-col transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Header Branding for Sidebar */}
        <div className="p-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="h-8 w-8 rounded-lg bg-sky-500 flex items-center justify-center text-white font-bold">
              SA
            </div>
            <span className="font-bold text-white tracking-wide text-base">Portal Navigation</span>
          </div>
          <button onClick={closeSidebar} className="md:hidden text-slate-400 hover:text-white">
            ✕
          </button>
        </div>

        {/* Navigation Menu */}
        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center space-x-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-md'
                      : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
                  }`
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Session info */}
        <div className="p-4 border-t border-slate-800 text-xs text-slate-500">
          <p className="font-medium text-slate-400">Session: 2025-2026</p>
          <p className="mt-0.5">BCA Major Project v1.0</p>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
