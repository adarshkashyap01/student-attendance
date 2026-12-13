import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { CheckSquare, CheckCircle, XCircle, Clock, FileSpreadsheet, Search, Save, AlertCircle } from 'lucide-react';
import { useSearchParams } from 'react-router-dom';

const MarkAttendance = () => {
  const [searchParams] = useSearchParams();

  const [courses, setCourses] = useState([]);
  const [sections, setSections] = useState([]);
  const [subjects, setSubjects] = useState([]);

  // Selection Filters
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSemester, setSelectedSemester] = useState(6);
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split('T')[0]);

  // Roster & Marking State
  const [roster, setRoster] = useState([]);
  const [isAlreadyMarked, setIsAlreadyMarked] = useState(false);
  const [loadingRoster, setLoadingRoster] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMetadata();
  }, []);

  const fetchMetadata = async () => {
    try {
      const [cRes, secRes, subRes] = await Promise.all([
        API.get('/courses'),
        API.get('/sections'),
        API.get('/subjects')
      ]);

      if (cRes.data.success) {
        setCourses(cRes.data.courses);
        const urlCourse = searchParams.get('courseId') || cRes.data.courses[0]?.id;
        setSelectedCourse(urlCourse);
      }
      if (secRes.data.success) {
        setSections(secRes.data.sections);
        const urlSec = searchParams.get('sectionId') || secRes.data.sections[0]?.id;
        setSelectedSection(urlSec);
      }
      if (subRes.data.success) {
        setSubjects(subRes.data.subjects);
        const urlSub = searchParams.get('subjectId') || subRes.data.subjects[0]?.id;
        setSelectedSubject(urlSub);
      }

      if (searchParams.get('semester')) {
        setSelectedSemester(parseInt(searchParams.get('semester')));
      }
    } catch (err) {
      console.error('Failed to load attendance criteria:', err);
    }
  };

  const handleLoadRoster = async (e) => {
    if (e) e.preventDefault();
    setError('');
    setMessage('');
    setLoadingRoster(true);

    try {
      const res = await API.get('/attendance/roster', {
        params: {
          courseId: selectedCourse,
          semester: selectedSemester,
          sectionId: selectedSection,
          subjectId: selectedSubject,
          date: attendanceDate
        }
      });

      if (res.data.success) {
        setRoster(res.data.roster);
        setIsAlreadyMarked(res.data.isAlreadyMarked);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student roster.');
    } finally {
      setLoadingRoster(false);
    }
  };

  const handleMarkAll = (status) => {
    setRoster(prev => prev.map(st => ({ ...st, status })));
  };

  const handleIndividualStatus = (studentId, status) => {
    setRoster(prev => prev.map(st => st.studentId === studentId ? { ...st, status } : st));
  };

  const handleSaveAttendance = async () => {
    setShowConfirmModal(false);
    setSaving(true);
    setError('');
    setMessage('');

    try {
      const records = roster.map(r => ({
        studentId: r.studentId,
        status: r.status,
        remarks: r.remarks || ''
      }));

      const res = await API.post('/attendance/mark', {
        courseId: selectedCourse,
        semester: selectedSemester,
        sectionId: selectedSection,
        subjectId: selectedSubject,
        date: attendanceDate,
        attendanceRecords: records
      });

      if (res.data.success) {
        setMessage(res.data.message);
        setIsAlreadyMarked(true);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit attendance.');
    } finally {
      setSaving(false);
    }
  };

  // Filter subjects matching current course & semester
  const filteredSubjects = subjects.filter(
    s => String(s.course_id) === String(selectedCourse) && parseInt(s.semester) === parseInt(selectedSemester)
  );

  const presentCount = roster.filter(r => r.status === 'Present').length;
  const absentCount = roster.filter(r => r.status === 'Absent').length;

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Mark Attendance Module</h2>
        <p className="text-xs text-slate-500">Record and submit daily class attendance sheets</p>
      </div>

      {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200 font-medium">✅ {message}</div>}
      {error && <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200 font-medium">⚠️ {error}</div>}

      {/* Selection Control Panel */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <h3 className="font-bold text-slate-800 text-sm border-b pb-2">Select Class Batch Criteria</h3>
        
        <form onSubmit={handleLoadRoster} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-3 text-xs">
          <div>
            <label className="block font-bold text-slate-600 mb-1">Course *</label>
            <select
              value={selectedCourse}
              onChange={(e) => setSelectedCourse(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-sky-500 outline-none"
            >
              {courses.map(c => <option key={c.id} value={c.id}>{c.course_code}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">Semester *</label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(parseInt(e.target.value))}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-sky-500 outline-none"
            >
              {[1, 2, 3, 4, 5, 6].map(s => <option key={s} value={s}>Semester {s}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">Section *</label>
            <select
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-sky-500 outline-none"
            >
              {sections.map(sec => <option key={sec.id} value={sec.id}>Section {sec.section_name}</option>)}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">Subject Module *</label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white focus:ring-2 focus:ring-sky-500 outline-none"
            >
              {filteredSubjects.length === 0 ? (
                <option value="">No subjects found</option>
              ) : (
                filteredSubjects.map(sub => <option key={sub.id} value={sub.id}>{sub.subject_code} - {sub.subject_name}</option>)
              )}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-600 mb-1">Attendance Date *</label>
            <input
              type="date"
              required
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 focus:ring-2 focus:ring-sky-500 outline-none font-mono"
            />
          </div>

          <div className="md:col-span-5 flex justify-end pt-2">
            <button
              type="submit"
              disabled={loadingRoster}
              className="px-6 py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow transition text-xs flex items-center space-x-1.5"
            >
              {loadingRoster ? (
                <span>Loading Roster...</span>
              ) : (
                <>
                  <FileSpreadsheet className="h-4 w-4" />
                  <span>Load Student Roster</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Roster & Marking Table Panel */}
      {roster.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden space-y-4">
          
          {/* Action Header */}
          <div className="p-4 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50">
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-bold text-slate-900 text-base">Class Roster ({roster.length} Students)</h3>
                {isAlreadyMarked && (
                  <span className="bg-amber-100 text-amber-800 text-xs px-2.5 py-0.5 rounded-full font-bold">
                    Previously Marked (Updating Mode)
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">Present: {presentCount} &bull; Absent: {absentCount}</p>
            </div>

            {/* Quick Toggle Controls */}
            <div className="flex items-center space-x-2">
              <button
                type="button"
                onClick={() => handleMarkAll('Present')}
                className="px-3 py-1.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-800 font-bold text-xs rounded-lg transition"
              >
                Mark All Present
              </button>
              <button
                type="button"
                onClick={() => handleMarkAll('Absent')}
                className="px-3 py-1.5 bg-rose-100 hover:bg-rose-200 text-rose-800 font-bold text-xs rounded-lg transition"
              >
                Mark All Absent
              </button>
            </div>
          </div>

          {/* Table */}
          <div className="table-container">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Roll Number</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Status Toggle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {roster.map((st) => (
                  <tr key={st.studentId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{st.rollNumber}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{st.name}</td>
                    <td className="px-4 py-3">
                      <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100">
                        <button
                          type="button"
                          onClick={() => handleIndividualStatus(st.studentId, 'Present')}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            st.status === 'Present'
                              ? 'bg-emerald-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Present
                        </button>
                        <button
                          type="button"
                          onClick={() => handleIndividualStatus(st.studentId, 'Absent')}
                          className={`px-3 py-1 text-xs font-bold rounded-md transition ${
                            st.status === 'Absent'
                              ? 'bg-rose-600 text-white shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          Absent
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Submit Action Bar */}
          <div className="p-4 border-t border-slate-200 flex justify-between items-center bg-slate-50">
            <div className="text-xs text-slate-500">
              Double-check entries before saving to database.
            </div>
            <button
              type="button"
              onClick={() => setShowConfirmModal(true)}
              className="px-6 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center space-x-1.5"
            >
              <Save className="h-4 w-4" />
              <span>Save Attendance Sheet</span>
            </button>
          </div>

        </div>
      )}

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center space-x-3 text-sky-600">
              <AlertCircle className="h-6 w-6" />
              <h3 className="font-bold text-slate-900 text-base">Confirm Attendance Submission</h3>
            </div>

            <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl">
              <p><strong>Date:</strong> {attendanceDate}</p>
              <p><strong>Total Roster:</strong> {roster.length} Students</p>
              <p className="text-emerald-700"><strong>Present:</strong> {presentCount}</p>
              <p className="text-rose-700"><strong>Absent:</strong> {absentCount}</p>
            </div>

            <div className="pt-2 flex justify-end space-x-2 border-t">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 bg-slate-100 rounded-xl font-bold text-xs text-slate-700"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveAttendance}
                disabled={saving}
                className="px-5 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow"
              >
                {saving ? 'Saving Records...' : 'Confirm & Save'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default MarkAttendance;
