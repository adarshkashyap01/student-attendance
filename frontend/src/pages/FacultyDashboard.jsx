import React, { useState, useEffect } from 'react';
import API from '../services/api';
import StatsCard from '../components/StatsCard';
import { BookOpen, CheckSquare, Layers, History, ArrowRight, Calendar, UserCheck } from 'lucide-react';
import { Link } from 'react-router-dom';

const FacultyDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFacultyData();
  }, []);

  const fetchFacultyData = async () => {
    try {
      const res = await API.get('/dashboard/faculty');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load faculty dashboard:', err);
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

  const { facultyInfo, assignedSubjects, totalClassesTaken, recentMarked } = data || {};

  return (
    <div className="space-y-6">
      
      {/* Welcome Header */}
      <div className="bg-gradient-to-r from-sky-800 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-sky-300 text-xs font-semibold uppercase tracking-wider mb-1">
            <UserCheck className="h-4 w-4" />
            <span>Faculty Portal</span>
          </div>
          <h2 className="text-2xl font-extrabold">{facultyInfo?.name}</h2>
          <p className="text-sky-200 text-xs mt-1">{facultyInfo?.department} &bull; {facultyInfo?.designation || 'Professor'}</p>
        </div>

        <Link
          to="/mark-attendance"
          className="inline-flex items-center space-x-2 px-5 py-2.5 bg-white text-sky-900 font-bold text-sm rounded-xl shadow hover:bg-sky-50 transition shrink-0"
        >
          <CheckSquare className="h-5 w-5 text-sky-600" />
          <span>Mark Class Attendance</span>
        </Link>
      </div>

      {/* Quick Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatsCard title="Assigned Subjects" value={assignedSubjects?.length || 0} icon={BookOpen} color="sky" subtitle="Teaching Modules" />
        <StatsCard title="Lectures Conducted" value={totalClassesTaken || 0} icon={Calendar} color="emerald" subtitle="Total Recorded Sessions" />
        <StatsCard title="Recent Marked Batches" value={recentMarked?.length || 0} icon={History} color="purple" subtitle="Logged Batches" />
      </div>

      {/* Assigned Subjects Grid */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-bold text-slate-900 text-lg">My Assigned Teaching Load</h3>
          <span className="text-xs text-slate-500 font-medium">Academic Session 2025-2026</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {(assignedSubjects || []).length === 0 ? (
            <div className="col-span-full bg-white p-6 rounded-xl border border-slate-200 text-center text-slate-500 text-sm">
              No subjects currently assigned to your faculty profile.
            </div>
          ) : (
            assignedSubjects.map((item) => (
              <div key={item.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="px-2.5 py-0.5 bg-sky-100 text-sky-800 font-mono font-bold text-xs rounded-full">
                      {item.subject_code}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      Sem {item.semester} - Sec {item.section_name}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{item.subject_name}</h4>
                  <p className="text-xs text-slate-500 mt-1">Course: {item.course_code}</p>
                </div>

                <Link
                  to={`/mark-attendance?subjectId=${item.subject_id}&sectionId=${item.section_id}&courseId=${item.course_id}&semester=${item.semester}`}
                  className="w-full py-2 bg-slate-50 hover:bg-sky-50 text-sky-700 font-semibold text-xs rounded-lg border border-slate-200 flex items-center justify-center space-x-1.5 transition"
                >
                  <span>Mark Attendance</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Marked Log */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">My Recent Marked Sessions</h3>
            <p className="text-xs text-slate-500">Log of attendance sheets marked recently</p>
          </div>
          <Link to="/attendance-history" className="text-xs text-sky-600 font-semibold hover:underline">
            View Complete History &rarr;
          </Link>
        </div>

        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Course / Sec</th>
                <th className="px-4 py-3">Total Students</th>
                <th className="px-4 py-3">Present Count</th>
                <th className="px-4 py-3">Attendance Ratio</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {(recentMarked || []).length === 0 ? (
                <tr>
                  <td colSpan="6" className="text-center py-6 text-slate-400">No attendance sheets marked yet.</td>
                </tr>
              ) : (
                recentMarked.map((log, idx) => {
                  const pct = log.total_students > 0 ? ((log.present_count / log.total_students) * 100).toFixed(1) : 0;
                  return (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-medium">{log.date}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{log.subject_name} ({log.subject_code})</td>
                      <td className="px-4 py-3">{log.course_code} - Sec {log.section_name}</td>
                      <td className="px-4 py-3">{log.total_students}</td>
                      <td className="px-4 py-3 font-medium text-emerald-700">{log.present_count}</td>
                      <td className="px-4 py-3">
                        <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                          pct >= 75 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                        }`}>
                          {pct}%
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default FacultyDashboard;
