import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import API from '../services/api';
import { User, KeyRound, CheckCircle } from 'lucide-react';

const ProfilePage = () => {
  const { user } = useContext(AuthContext);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (newPassword !== confirmPassword) {
      return setError('New password and confirm password do not match.');
    }

    if (newPassword.length < 6) {
      return setError('Password must be at least 6 characters long.');
    }

    setLoading(true);
    try {
      const res = await API.put('/auth/change-password', { currentPassword, newPassword });
      if (res.data.success) {
        setMessage('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update password.');
    } finally {
      setLoading(false);
    }
  };

  const profile = user?.profile;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">User Account & Profile</h2>
        <p className="text-xs text-slate-500">Manage account credentials and security settings</p>
      </div>

      {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200">✅ {message}</div>}
      {error && <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200">⚠️ {error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* User Info Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-3 border-b pb-4">
            <div className="h-12 w-12 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-lg">
              <User className="h-6 w-6" />
            </div>
            <div>
              <h3 className="font-bold text-slate-900 text-base">{profile?.name || user?.username}</h3>
              <span className="px-2.5 py-0.5 bg-sky-100 text-sky-800 text-xs font-bold rounded-full">
                Role: {user?.role}
              </span>
            </div>
          </div>

          <div className="space-y-2 text-xs text-slate-600">
            <p><strong>Username:</strong> <span className="font-mono">{user?.username}</span></p>
            <p><strong>Email Address:</strong> {user?.email}</p>
            {profile?.roll_number && <p><strong>Roll Number:</strong> <span className="font-mono font-bold">{profile.roll_number}</span></p>}
            {profile?.employee_id && <p><strong>Employee ID:</strong> <span className="font-mono font-bold">{profile.employee_id}</span></p>}
            {profile?.department && <p><strong>Department:</strong> {profile.department}</p>}
            {profile?.course_name && <p><strong>Course:</strong> {profile.course_name} (Sem {profile.semester})</p>}
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center space-x-2 border-b pb-3 text-slate-900">
            <KeyRound className="h-5 w-5 text-sky-600" />
            <h3 className="font-bold text-base">Change Password</h3>
          </div>

          <form onSubmit={handleChangePassword} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Current Password *</label>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 outline-none"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Confirm New Password *</label>
              <input
                type="password"
                required
                minLength={6}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow transition"
            >
              {loading ? 'Updating Password...' : 'Update Password'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};

export default ProfilePage;
