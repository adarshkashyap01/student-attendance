import React, { useState, useEffect } from 'react';
import API from '../services/api';
import StatsCard from '../components/StatsCard';
import { Users, UserCheck, BookOpen, FileSpreadsheet, CheckCircle2, XCircle, AlertTriangle, TrendingUp, Plus, BarChart2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const res = await API.get('/dashboard/admin');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { stats, charts, recentActivity } = data || {};

  const COLORS = ['#10b981', '#ef4444'];

  return (
    <div className="space-y-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Admin Overview Dashboard</h2>
          <p className="text-sm text-slate-500">Real-time attendance metrics & institutional statistics</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link
            to="/mark-attendance"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-sky-600 hover:bg-sky-700 text-white font-semibold text-xs rounded-xl shadow-sm transition"
          >
            <Plus className="h-4 w-4" />
            <span>Mark Attendance</span>
          </Link>
          <Link
            to="/students"
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl shadow-sm transition"
          >
            <Users className="h-4 w-4" />
            <span>Manage Students</span>
          </Link>
        </div>
      </div>

      {/* Metrics Row 1 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Students" value={stats?.totalStudents || 0} icon={Users} color="sky" subtitle="Active Enrolled" />
        <StatsCard title="Total Faculty" value={stats?.totalFaculty || 0} icon={UserCheck} color="purple" subtitle="Teaching Staff" />
        <StatsCard title="Total Courses" value={stats?.totalCourses || 0} icon={BookOpen} color="indigo" subtitle="Degree Programs" />
        <StatsCard title="Total Subjects" value={stats?.totalSubjects || 0} icon={FileSpreadsheet} color="amber" subtitle="Active Modules" />
      </div>

      {/* Metrics Row 2 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Average Attendance" value={`${stats?.avgAttendancePercentage || 0}%`} icon={TrendingUp} color="emerald" subtitle="Institute-wide" />
        <StatsCard title="Present Today" value={stats?.todayPresent || 0} icon={CheckCircle2} color="emerald" subtitle="Attended Lectures" />
        <StatsCard title="Absent Today" value={stats?.todayAbsent || 0} icon={XCircle} color="rose" subtitle="Unexcused Absences" />
        <StatsCard title="Low Attendance Alert" value={stats?.lowAttendanceCount || 0} icon={AlertTriangle} color="amber" subtitle="Students < 75%" />
      </div>

      {/* Analytics Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Subject Average Attendance Bar Chart */}
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-slate-900 text-base">Subject Attendance Overview</h3>
              <p className="text-xs text-slate-500">Average attendance percentage by subject module</p>
            </div>
            <BarChart2 className="h-5 w-5 text-slate-400" />
          </div>

          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={charts?.subjectChart || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="subject" tick={{ fontSize: 12 }} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip formatter={(value) => [`${value}%`, 'Average Attendance']} />
                <Bar dataKey="percentage" fill="#0284c7" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Present vs Absent Pie Chart */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base mb-1">Attendance Ratio</h3>
            <p className="text-xs text-slate-500">Present vs Absent proportion across all sessions</p>
          </div>

          <div className="h-56 my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.presentVsAbsentChart || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(charts?.presentVsAbsentChart || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex justify-center space-x-6 text-xs font-medium border-t pt-3">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block"></span>
              <span>Present ({charts?.presentVsAbsentChart?.[0]?.value || 0})</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded-full bg-rose-500 inline-block"></span>
              <span>Absent ({charts?.presentVsAbsentChart?.[1]?.value || 0})</span>
            </div>
          </div>
        </div>

      </div>

      {/* Recent Attendance Activity Log */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Recent Attendance Activity</h3>
            <p className="text-xs text-slate-500">Latest recorded attendance entries across classes</p>
          </div>
          <Link to="/attendance-history" className="text-xs text-sky-600 font-semibold hover:underline">
            View All Log Records &rarr;
          </Link>
        </div>

        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Roll No</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Faculty</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {(recentActivity || []).length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-slate-400">No attendance activity recorded yet.</td>
                </tr>
              ) : (
                recentActivity.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono">{log.date}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{log.roll_number}</td>
                    <td className="px-4 py-3 font-medium">{log.student_name}</td>
                    <td className="px-4 py-3">{log.subject_name} ({log.subject_code})</td>
                    <td className="px-4 py-3">{log.faculty_name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        log.status === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
