import React, { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { GraduationCap, Lock, Mail, ArrowRight, CheckCircle2, ShieldCheck } from 'lucide-react';

const Login = () => {
  const [loginId, setLoginId] = useState('admin@college.edu');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleQuickFill = (role) => {
    if (role === 'ADMIN') {
      setLoginId('admin@college.edu');
      setPassword('Password@123');
    } else if (role === 'FACULTY') {
      setLoginId('dr.sharma@college.edu');
      setPassword('Password@123');
    } else if (role === 'STUDENT') {
      setLoginId('bca001@student.edu');
      setPassword('Password@123');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const user = await login(loginId, password);
      if (user.role === 'ADMIN') navigate('/admin-dashboard');
      else if (user.role === 'FACULTY') navigate('/faculty-dashboard');
      else navigate('/student-dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Login failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="max-w-4xl w-full bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        
        {/* Left Branding Side */}
        <div className="bg-gradient-to-br from-sky-700 via-sky-800 to-indigo-900 p-8 text-white flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-3 mb-6">
              <div className="bg-white/10 p-2.5 rounded-xl backdrop-blur-md">
                <GraduationCap className="h-8 w-8 text-sky-300" />
              </div>
              <span className="font-bold text-xl tracking-wide">ATTENDANCE PORTAL</span>
            </div>

            <h2 className="text-3xl font-extrabold leading-tight">Student Attendance Management System</h2>
            <p className="text-sky-200 mt-3 text-sm leading-relaxed">
              Digitized, real-time attendance management solution for BCA Major Project. Features multi-role RBAC, PDF report generation, and low attendance analytics.
            </p>
          </div>

          {/* Quick Demo Credentials Switcher */}
          <div className="mt-8 bg-white/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <p className="text-xs font-bold uppercase tracking-wider text-sky-200 mb-2 flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" /> Demo Quick Login:
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => handleQuickFill('ADMIN')}
                className="px-2.5 py-1 text-xs bg-purple-500/30 hover:bg-purple-500/50 rounded text-purple-100 font-medium transition"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('FACULTY')}
                className="px-2.5 py-1 text-xs bg-blue-500/30 hover:bg-blue-500/50 rounded text-blue-100 font-medium transition"
              >
                Faculty
              </button>
              <button
                type="button"
                onClick={() => handleQuickFill('STUDENT')}
                className="px-2.5 py-1 text-xs bg-emerald-500/30 hover:bg-emerald-500/50 rounded text-emerald-100 font-medium transition"
              >
                Student
              </button>
            </div>
          </div>
        </div>

        {/* Right Form Side */}
        <div className="p-8 flex flex-col justify-center">
          <div className="mb-6">
            <h3 className="text-2xl font-bold text-slate-900">Sign In to Account</h3>
            <p className="text-sm text-slate-500 mt-1">Enter your registered institutional credentials</p>
          </div>

          {error && (
            <div className="mb-4 p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-sm flex items-center space-x-2">
              <span className="font-bold">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-600 mb-1">Email / Username</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="text"
                  required
                  value={loginId}
                  onChange={(e) => setLoginId(e.target.value)}
                  placeholder="admin@college.edu"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm outline-none"
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-xs font-bold uppercase text-slate-600">Password</label>
                <Link to="/forgot-password" className="text-xs text-sky-600 hover:underline font-medium">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-5 w-5 text-slate-400" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-sky-500 focus:border-sky-500 text-sm outline-none"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow-md flex items-center justify-center space-x-2 transition disabled:opacity-50 mt-2"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Sign In</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-xs text-slate-400">
            Student Attendance System &copy; 2026 BCA Major Project
          </div>
        </div>

      </div>
    </div>
  );
};

export default Login;
