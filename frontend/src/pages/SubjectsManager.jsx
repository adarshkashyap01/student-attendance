import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { FileSpreadsheet, Plus, UserPlus, Edit, Trash2 } from 'lucide-react';

const SubjectsManager = () => {
  const [subjects, setSubjects] = useState([]);
  const [courses, setCourses] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [sections, setSections] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [showSubjectModal, setShowSubjectModal] = useState(false);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);

  const [subjectForm, setSubjectForm] = useState({
    subject_code: '',
    subject_name: '',
    course_id: '',
    semester: 6,
    credits: 4
  });

  const [assignForm, setAssignForm] = useState({
    faculty_id: '',
    subject_id: '',
    section_id: '',
    academic_session_id: 1
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [sRes, cRes, fRes, secRes, aRes] = await Promise.all([
        API.get('/subjects'),
        API.get('/courses'),
        API.get('/faculty'),
        API.get('/sections'),
        API.get('/subjects/assignments')
      ]);

      if (sRes.data.success) setSubjects(sRes.data.subjects);
      if (cRes.data.success) setCourses(cRes.data.courses);
      if (fRes.data.success) setFaculty(fRes.data.faculty);
      if (secRes.data.success) setSections(secRes.data.sections);
      if (aRes.data.success) setAssignments(aRes.data.assignments);
    } catch (err) {
      console.error('Failed to load subject metadata:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddSubject = () => {
    setEditingSubject(null);
    setSubjectForm({
      subject_code: `BCA-60${subjects.length + 1}`,
      subject_name: '',
      course_id: courses[0]?.id || 1,
      semester: 6,
      credits: 4
    });
    setShowSubjectModal(true);
  };

  const handleOpenAssignModal = (sub) => {
    setAssignForm({
      faculty_id: faculty[0]?.id || 1,
      subject_id: sub.id,
      section_id: sections[0]?.id || 1,
      academic_session_id: 1
    });
    setShowAssignModal(true);
  };

  const handleSaveSubject = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingSubject) {
        const res = await API.put(`/subjects/${editingSubject.id}`, subjectForm);
        if (res.data.success) setMessage('Subject updated!');
      } else {
        const res = await API.post('/subjects', subjectForm);
        if (res.data.success) setMessage('Subject created!');
      }
      setShowSubjectModal(false);
      fetchInitialData();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleSaveAssign = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      const res = await API.post('/subjects/assign', assignForm);
      if (res.data.success) setMessage('Faculty assigned to subject successfully!');
      setShowAssignModal(false);
      fetchInitialData();
    } catch (err) {
      setError(err.response?.data?.message || 'Assignment failed.');
    }
  };

  const handleDeleteSubject = async (id) => {
    if (!window.confirm('Delete this subject module?')) return;
    try {
      await API.delete(`/subjects/${id}`);
      setMessage('Subject deleted.');
      fetchInitialData();
    } catch (err) {
      setError('Failed to delete subject.');
    }
  };

  return (
    <div className="space-y-6">
      
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Subject Management & Faculty Mapping</h2>
          <p className="text-xs text-slate-500">Manage curriculum modules, credit hours, and teacher allocations</p>
        </div>

        <button
          onClick={handleOpenAddSubject}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Subject</span>
        </button>
      </div>

      {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200">✅ {message}</div>}
      {error && <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200">⚠️ {error}</div>}

      {/* Subjects Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 font-bold text-slate-800 text-sm">
          Curriculum Subject Modules
        </div>

        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Subject Code</th>
                <th className="px-4 py-3">Subject Name</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Semester</th>
                <th className="px-4 py-3">Credits</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {loading ? (
                <tr><td colSpan="6" className="text-center py-8">Loading subjects...</td></tr>
              ) : subjects.length === 0 ? (
                <tr><td colSpan="6" className="text-center py-6 text-slate-400">No subjects found.</td></tr>
              ) : (
                subjects.map((sub) => (
                  <tr key={sub.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{sub.subject_code}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{sub.subject_name}</td>
                    <td className="px-4 py-3">{sub.course_code}</td>
                    <td className="px-4 py-3 font-medium">Sem {sub.semester}</td>
                    <td className="px-4 py-3 font-mono">{sub.credits} HP</td>
                    <td className="px-4 py-3 text-right space-x-2">
                      <button
                        onClick={() => handleOpenAssignModal(sub)}
                        className="px-2.5 py-1 bg-purple-50 hover:bg-purple-100 text-purple-700 font-bold rounded text-[11px] inline-flex items-center space-x-1"
                      >
                        <UserPlus className="h-3 w-3" />
                        <span>Assign Faculty</span>
                      </button>
                      <button onClick={() => handleDeleteSubject(sub.id)} className="p-1 text-rose-600 hover:bg-rose-50 rounded">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Faculty Mapping Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 font-bold text-slate-800 text-sm">
          Active Faculty Subject Assignments
        </div>
        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Faculty Member</th>
                <th className="px-4 py-3">Assigned Subject</th>
                <th className="px-4 py-3">Course / Sem</th>
                <th className="px-4 py-3">Section</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {assignments.length === 0 ? (
                <tr><td colSpan="4" className="text-center py-6 text-slate-400">No active faculty allocations.</td></tr>
              ) : (
                assignments.map((item) => (
                  <tr key={item.assignment_id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-900">{item.faculty_name} ({item.employee_id})</td>
                    <td className="px-4 py-3 font-medium text-sky-700">{item.subject_name} ({item.subject_code})</td>
                    <td className="px-4 py-3">{item.course_code} (Sem {item.semester})</td>
                    <td className="px-4 py-3 font-bold">Sec {item.section_name}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Subject Modal */}
      {showSubjectModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">Add New Curriculum Subject</h3>
              <button onClick={() => setShowSubjectModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleSaveSubject} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Subject Code *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.subject_code}
                  onChange={(e) => setSubjectForm({ ...subjectForm, subject_code: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Subject Title *</label>
                <input
                  type="text"
                  required
                  value={subjectForm.subject_name}
                  onChange={(e) => setSubjectForm({ ...subjectForm, subject_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">Course *</label>
                  <select
                    value={subjectForm.course_id}
                    onChange={(e) => setSubjectForm({ ...subjectForm, course_id: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    {courses.map(c => <option key={c.id} value={c.id}>{c.course_code}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Semester *</label>
                  <select
                    value={subjectForm.semester}
                    onChange={(e) => setSubjectForm({ ...subjectForm, semester: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                  >
                    {[1, 2, 3, 4, 5, 6].map(s => <option key={s} value={s}>Sem {s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1">Credits</label>
                  <input
                    type="number"
                    value={subjectForm.credits}
                    onChange={(e) => setSubjectForm({ ...subjectForm, credits: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div className="pt-4 flex justify-end space-x-2 border-t">
                <button type="button" onClick={() => setShowSubjectModal(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-sky-600 text-white rounded-xl font-bold shadow-md">Save Subject</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Assign Faculty Modal */}
      {showAssignModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">Assign Faculty to Subject</h3>
              <button onClick={() => setShowAssignModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleSaveAssign} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Faculty Member *</label>
                <select
                  value={assignForm.faculty_id}
                  onChange={(e) => setAssignForm({ ...assignForm, faculty_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {faculty.map(f => <option key={f.id} value={f.id}>{f.name} ({f.department})</option>)}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Target Section *</label>
                <select
                  value={assignForm.section_id}
                  onChange={(e) => setAssignForm({ ...assignForm, section_id: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white"
                >
                  {sections.map(sec => <option key={sec.id} value={sec.id}>Sec {sec.section_name} (Sem {sec.semester})</option>)}
                </select>
              </div>

              <div className="pt-4 flex justify-end space-x-2 border-t">
                <button type="button" onClick={() => setShowAssignModal(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-xl font-bold shadow-md">Confirm Assignment</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default SubjectsManager;
