import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { AlertTriangle, Download, Filter, Mail, Phone } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const LowAttendancePage = () => {
  const [report, setReport] = useState([]);
  const [courses, setCourses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [threshold, setThreshold] = useState(75);
  const [selectedCourse, setSelectedCourse] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMetadata();
  }, []);

  useEffect(() => {
    fetchLowAttendance();
  }, [threshold, selectedCourse, selectedSubject]);

  const fetchMetadata = async () => {
    try {
      const [cRes, subRes] = await Promise.all([
        API.get('/courses'),
        API.get('/subjects')
      ]);
      if (cRes.data.success) setCourses(cRes.data.courses);
      if (subRes.data.success) setSubjects(subRes.data.subjects);
    } catch (err) {
      console.error('Failed to load metadata:', err);
    }
  };

  const fetchLowAttendance = async () => {
    setLoading(true);
    try {
      const res = await API.get('/reports/low-attendance', {
        params: {
          threshold,
          courseId: selectedCourse,
          subjectId: selectedSubject
        }
      });
      if (res.data.success) {
        setReport(res.data.report);
      }
    } catch (err) {
      console.error('Failed to fetch low attendance list:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('INSTITUTE OF TECHNOLOGY & MANAGEMENT', 14, 20);
    doc.setFontSize(12);
    doc.text(`OFFICIAL LOW ATTENDANCE DEFAULTERS REPORT (< ${threshold}%)`, 14, 28);
    doc.line(14, 32, 196, 32);

    const rows = report.map(r => [
      r.roll_number,
      r.student_name,
      `${r.course_code} (Sem ${r.semester})`,
      r.subject_code,
      r.total_classes,
      r.present_classes,
      `${r.percentage}%`,
      r.email
    ]);

    autoTable(doc, {
      startY: 38,
      head: [['Roll No', 'Student Name', 'Course', 'Subject', 'Total', 'Present', 'Pct', 'Email']],
      body: rows,
      headStyles: { fillColor: [225, 29, 72] },
      theme: 'grid'
    });

    doc.save(`Low_Attendance_Defaulters_${threshold}pct_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-gradient-to-r from-rose-700 to-amber-800 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-rose-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <AlertTriangle className="h-4 w-4 text-rose-300" />
            <span>Attendance Monitoring Module</span>
          </div>
          <h2 className="text-2xl font-extrabold">Low Attendance Defaulters List</h2>
          <p className="text-rose-100 text-xs mt-1">Students below mandatory minimum attendance cutoff</p>
        </div>

        <button
          onClick={handleExportPDF}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white text-rose-900 font-bold text-xs rounded-xl shadow hover:bg-rose-50 transition shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Export Warning List PDF</span>
        </button>
      </div>

      {/* Threshold & Filters Control Panel */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div>
          <label className="block font-bold text-slate-700 mb-1">
            Minimum Attendance Threshold: <span className="text-rose-600 font-extrabold">{threshold}%</span>
          </label>
          <input
            type="range"
            min={50}
            max={90}
            step={5}
            value={threshold}
            onChange={(e) => setThreshold(parseInt(e.target.value))}
            className="w-full h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-rose-600"
          />
          <div className="flex justify-between text-[10px] text-slate-400 mt-1">
            <span>50%</span>
            <span>60%</span>
            <span>75% (Default)</span>
            <span>90%</span>
          </div>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Filter Course</label>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white outline-none"
          >
            <option value="">All Courses</option>
            {courses.map(c => <option key={c.id} value={c.id}>{c.course_code}</option>)}
          </select>
        </div>

        <div>
          <label className="block font-bold text-slate-700 mb-1">Filter Subject</label>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white outline-none"
          >
            <option value="">All Subjects</option>
            {subjects.map(sub => <option key={sub.id} value={sub.id}>{sub.subject_code} - {sub.subject_name}</option>)}
          </select>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-4 border-b border-slate-200 flex items-center justify-between">
          <h3 className="font-bold text-slate-900 text-sm">
            Students Below {threshold}% Threshold ({report.length} Defaulters Identified)
          </h3>
        </div>

        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Roll Number</th>
                <th className="px-4 py-3">Student Name</th>
                <th className="px-4 py-3">Course / Sem</th>
                <th className="px-4 py-3">Subject Module</th>
                <th className="px-4 py-3">Lectures Attended</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Contact Email</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {loading ? (
                <tr><td colSpan="7" className="text-center py-8">Checking attendance percentages...</td></tr>
              ) : report.length === 0 ? (
                <tr><td colSpan="7" className="text-center py-6 text-emerald-600 font-bold">🎉 No student attendance shortage below {threshold}%.</td></tr>
              ) : (
                report.map((r, idx) => (
                  <tr key={idx} className="hover:bg-rose-50/50">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{r.roll_number}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.student_name}</td>
                    <td className="px-4 py-3">{r.course_code} - Sem {r.semester} (Sec {r.section_name})</td>
                    <td className="px-4 py-3 font-medium text-slate-800">{r.subject_name} ({r.subject_code})</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{r.present_classes} / {r.total_classes}</td>
                    <td className="px-4 py-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-extrabold bg-rose-100 text-rose-800">
                        {r.percentage}%
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500 font-mono">{r.email}</td>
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

export default LowAttendancePage;
