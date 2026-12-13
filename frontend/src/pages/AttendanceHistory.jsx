import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { History, Search, Filter, Edit, Calendar } from 'lucide-react';

const AttendanceHistory = () => {
  const [history, setHistory] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');

  // Edit Single Record Modal
  const [editingRecord, setEditingRecord] = useState(null);
  const [editStatus, setEditStatus] = useState('Present');

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [startDate, endDate, selectedCourse, selectedSubject, selectedStatus]);

  const fetchMetadata = async () => {
    try {
      const [cRes, subRes] = await Promise.all([
        API.get('/courses'),
        API.get('/subjects')
      ]);
      if (cRes.data.success) setCourses(cRes.data.courses);
      if (subRes.data.success) setSubjects(subRes.data.subjects);
    } catch (err) {
      console.error('Failed to load filter options:', err);
    }
  };

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await API.get('/attendance/history', {
        params: {
          startDate,
          endDate,
          courseId: selectedCourse,
          subjectId: selectedSubject,
          status: selectedStatus
        }
      });

      if (res.data.success) {
        setHistory(res.data.history);
      }
    } catch (err) {
      console.error('Failed to load history:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateRecord = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await API.put(`/attendance/${editingRecord.id}`, { status: editStatus });
      if (res.data.success) {
        setMessage('Attendance status updated successfully!');
        setEditingRecord(null);
        fetchHistory();
      }
    } catch (err) {
      setError('Failed to update record.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Attendance Logs & Record History</h2>
        <p className="text-xs text-slate-500">Inspect, search, and audit past class attendance records</p>
      </div>

      {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200">✅ {message}</div>}
      {error && <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200">⚠️ {error}</div>}

      {/* Filter Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
        <div>
          <label className="block font-bold text-slate-600 mb-1">From Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 outline-none"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">To Date</label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 outline-none"
          />
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white outline-none"
          >
            <option value="">All Courses</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.course_code}</option>)}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white outline-none"
          >
            <option value="">All Subjects</option>
            {subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.subject_code}</option>)}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-600 mb-1">Status</label>
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 bg-white outline-none"
          >
            <option value="">All Statuses</option>
            <option value="Present">Present Only</option>
            <option value="Absent">Absent Only</option>
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Faculty</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Edit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {loading ? (
                <tr><td colSpan="7" className="text-center py-8">Loading attendance logs...</td></tr>
              ) : history.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-6 text-slate-400">No attendance history matching filters.</td></tr>
              ) : (
                history.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-medium">{log.date}</td>
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{log.roll_number}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{log.student_name}</td>
                    <td className="px-4 py-3">{log.subject_name} ({log.subject_code})</td>
                    <td className="px-4 py-3">{log.faculty_name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        log.status === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => { setEditingRecord(log); setEditStatus(log.status); }}
                        className="p-1 text-sky-600 hover:bg-sky-50 rounded"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Record Modal */}
      {editingRecord && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-sm w-full p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-slate-900 text-base">Edit Attendance Record</h3>

            <div className="text-xs space-y-1 text-slate-600 bg-slate-50 p-3 rounded-xl">
              <p><strong>Student:</strong> {editingRecord.student_name} ({editingRecord.roll_number})</p>
              <p><strong>Subject:</strong> {editingRecord.subject_name}</p>
              <p><strong>Date:</strong> {editingRecord.date}</p>
            </div>

            <form onSubmit={handleUpdateRecord} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">New Attendance Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Late">Late</option>
                  <option value="Leave">Leave</option>
                </select>
              </div>

              <div className="pt-3 flex justify-end space-x-2 border-t">
                <button type="button" onClick={() => setEditingRecord(null)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-sky-600 text-white font-bold rounded-xl shadow">Update Record</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AttendanceHistory;
