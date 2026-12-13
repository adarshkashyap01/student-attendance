import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { Layers, Plus, Calendar } from 'lucide-react';

const SectionsManager = () => {
  const [sections, setSections] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  const [sectionForm, setSectionForm] = useState({
    course_id: '',
    semester: 6,
    section_name: 'A',
    academic_session_id: 1
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [secRes, sessRes, cRes] = await Promise.all([
        API.get('/sections'),
        API.get('/sessions'),
        API.get('/courses')
      ]);

      if (secRes.data.success) setSections(secRes.data.sections);
      if (sessRes.data.success) setSessions(sessRes.data.sessions);
      if (cRes.data.success) {
        setCourses(cRes.data.courses);
        if (cRes.data.courses.length > 0) {
          setSectionForm(prev => ({ ...prev, course_id: cRes.data.courses[0].id }));
        }
      }
    } catch (err) {
      console.error('Failed to load sections:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateSection = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await API.post('/sections', sectionForm);
      if (res.data.success) {
        setMessage('Section created successfully!');
        fetchData();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create section.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Class Sections & Academic Sessions</h2>
        <p className="text-xs text-slate-500">Configure class sections and active university academic calendars</p>
      </div>

      {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200">✅ {message}</div>}
      {error && <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200">⚠️ {error}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Create Section Form */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-900 text-base">Create Class Section</h3>
          
          <form onSubmit={handleCreateSection} className="space-y-3 text-xs">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Course Program *</label>
              <select
                value={sectionForm.course_id}
                onChange={(e) => setSectionForm({ ...sectionForm, course_id: e.target.value })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {courses.map(c => <option key={c.id} value={c.id}>{c.course_code} - {c.course_name}</option>)}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Semester *</label>
              <select
                value={sectionForm.semester}
                onChange={(e) => setSectionForm({ ...sectionForm, semester: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
              >
                {[1, 2, 3, 4, 5, 6].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-600 mb-1">Section Identifier (e.g. A, B) *</label>
              <input
                type="text"
                required
                value={sectionForm.section_name}
                onChange={(e) => setSectionForm({ ...sectionForm, section_name: e.target.value.toUpperCase() })}
                className="w-full px-3 py-2 rounded-lg border border-slate-300 uppercase font-mono font-bold"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-xl shadow transition"
            >
              Add Class Section
            </button>
          </form>
        </div>

        {/* Existing Sections List */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4 border-b border-slate-200 font-bold text-slate-800 text-sm">
            Active Class Sections
          </div>
          <div className="table-container">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Course</th>
                  <th className="px-4 py-3">Semester</th>
                  <th className="px-4 py-3">Section</th>
                  <th className="px-4 py-3">Session</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {sections.length === 0 ? (
                  <tr><td colSpan="4" className="text-center py-6 text-slate-400">No sections defined yet.</td></tr>
                ) : (
                  sections.map((sec) => (
                    <tr key={sec.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-900">{sec.course_code}</td>
                      <td className="px-4 py-3 font-medium">Semester {sec.semester}</td>
                      <td className="px-4 py-3 font-bold text-sky-700 font-mono">Sec {sec.section_name}</td>
                      <td className="px-4 py-3">{sec.session_name}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
};

export default SectionsManager;
