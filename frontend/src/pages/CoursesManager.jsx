import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { BookOpen, Plus, Edit, Trash2 } from 'lucide-react';

const CoursesManager = () => {
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const [formData, setFormData] = useState({
    course_code: '',
    course_name: '',
    department: 'Computer Science & IT',
    duration_years: 3,
    description: ''
  });

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    setLoading(true);
    try {
      const res = await API.get('/courses');
      if (res.data.success) {
        setCourses(res.data.courses);
      }
    } catch (err) {
      console.error('Failed to load courses:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAddModal = () => {
    setEditingCourse(null);
    setFormData({
      course_code: '',
      course_name: '',
      department: 'Computer Science & IT',
      duration_years: 3,
      description: ''
    });
    setShowModal(true);
  };

  const handleOpenEditModal = (c) => {
    setEditingCourse(c);
    setFormData({
      course_code: c.course_code,
      course_name: c.course_name,
      department: c.department,
      duration_years: c.duration_years,
      description: c.description || '',
      status: c.status || 'Active'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    try {
      if (editingCourse) {
        const res = await API.put(`/courses/${editingCourse.id}`, formData);
        if (res.data.success) setMessage('Course updated successfully!');
      } else {
        const res = await API.post('/courses', formData);
        if (res.data.success) setMessage('Course created successfully!');
      }
      setShowModal(false);
      fetchCourses();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete course program?')) return;
    try {
      const res = await API.delete(`/courses/${id}`);
      if (res.data.success) {
        setMessage('Course deleted.');
        fetchCourses();
      }
    } catch (err) {
      setError('Failed to delete course.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Course Program Management</h2>
          <p className="text-xs text-slate-500">Configure academic degrees, course codes, and durations</p>
        </div>

        <button
          onClick={handleOpenAddModal}
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
        >
          <Plus className="h-4 w-4" />
          <span>Add New Course</span>
        </button>
      </div>

      {message && <div className="p-3 bg-emerald-50 text-emerald-800 text-xs rounded-xl border border-emerald-200">✅ {message}</div>}
      {error && <div className="p-3 bg-rose-50 text-rose-800 text-xs rounded-xl border border-rose-200">⚠️ {error}</div>}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-8 text-center text-slate-500">Loading courses...</div>
        ) : courses.length === 0 ? (
          <div className="col-span-full py-8 text-center text-slate-400">No course programs configured yet.</div>
        ) : (
          courses.map((c) => (
            <div key={c.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between space-y-3">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="px-2.5 py-0.5 bg-sky-100 text-sky-800 font-mono font-bold text-xs rounded-full">
                    {c.course_code}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">{c.duration_years} Years</span>
                </div>
                <h4 className="font-bold text-slate-900 text-base">{c.course_name}</h4>
                <p className="text-xs text-slate-500 mt-1 line-clamp-2">{c.description || 'Department of Computer Science & IT'}</p>
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t">
                <button onClick={() => handleOpenEditModal(c)} className="p-1.5 text-sky-600 hover:bg-sky-50 rounded text-xs font-bold flex items-center space-x-1">
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button onClick={() => handleDelete(c.id)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded text-xs font-bold flex items-center space-x-1">
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-3">
              <h3 className="font-bold text-slate-900 text-base">{editingCourse ? 'Edit Course' : 'Create New Course'}</h3>
              <button onClick={() => setShowModal(false)} className="text-slate-400 font-bold">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Course Code (e.g., BCA) *</label>
                <input
                  type="text"
                  required
                  value={formData.course_code}
                  onChange={(e) => setFormData({ ...formData, course_code: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Full Course Name *</label>
                <input
                  type="text"
                  required
                  value={formData.course_name}
                  onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-600 mb-1">Duration (Years)</label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={formData.duration_years}
                  onChange={(e) => setFormData({ ...formData, duration_years: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300"
                />
              </div>

              <div className="pt-4 flex justify-end space-x-2 border-t">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-5 py-2 bg-sky-600 text-white rounded-xl font-bold shadow-md">Save Course</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default CoursesManager;
