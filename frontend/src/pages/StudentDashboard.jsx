import React, { useState, useEffect } from 'react';
import API from '../services/api';
import StatsCard from '../components/StatsCard';
import { GraduationCap, CheckCircle2, XCircle, AlertTriangle, BookOpen, Download, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const StudentDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudentData();
  }, []);

  const fetchStudentData = async () => {
    try {
      const res = await API.get('/dashboard/student');
      if (res.data.success) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Failed to load student dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    if (!data) return;
    const { student, overallStats, subjects } = data;

    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(18);
    doc.text('INSTITUTE OF TECHNOLOGY & MANAGEMENT', 14, 20);
    doc.setFontSize(12);
    doc.text('OFFICIAL STUDENT ATTENDANCE REPORT', 14, 28);
    doc.setLineWidth(0.5);
    doc.line(14, 32, 196, 32);

    // Student Info
    doc.setFontSize(10);
    doc.text(`Student Name: ${student.name}`, 14, 40);
    doc.text(`Roll Number: ${student.roll_number}`, 14, 46);
    doc.text(`Course: ${student.course_name} (${student.course_code})`, 14, 52);
    doc.text(`Semester / Section: Semester ${student.semester} - Sec ${student.section_name}`, 140, 40);
    doc.text(`Overall Attendance: ${overallStats.percentage}%`, 140, 46);
    doc.text(`Report Date: ${new Date().toLocaleDateString()}`, 140, 52);

    // Table Data
    const tableRows = subjects.map(s => [
      s.subjectCode,
      s.subjectName,
      s.totalClasses,
      s.presentClasses,
      s.absentClasses,
      `${s.percentage}%`,
      s.isLowAttendance ? 'SHORTAGE (<75%)' : 'ELIGIBLE'
    ]);

    autoTable(doc, {
      startY: 60,
      head: [['Subject Code', 'Subject Name', 'Total', 'Present', 'Absent', 'Percentage', 'Status']],
      body: tableRows,
      headStyles: { fillColor: [2, 132, 199] },
      theme: 'grid'
    });

    doc.save(`${student.roll_number}_Attendance_Report.pdf`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-4 border-sky-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { student, overallStats, subjects, recentHistory } = data || {};
  const isLowOverall = overallStats?.percentage < 75 && overallStats?.totalClasses > 0;

  return (
    <div className="space-y-6">
      
      {/* Student Banner */}
      <div className="bg-gradient-to-r from-sky-700 via-sky-800 to-indigo-900 rounded-2xl p-6 text-white shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-sky-200 text-xs font-semibold uppercase tracking-wider mb-1">
            <GraduationCap className="h-4 w-4 text-sky-300" />
            <span>Student Attendance Dashboard</span>
          </div>
          <h2 className="text-2xl font-extrabold">{student?.name}</h2>
          <p className="text-sky-200 text-xs mt-1">
            Roll No: <span className="font-mono font-bold text-white">{student?.roll_number}</span> &bull; {student?.course_name} (Sem {student?.semester} - Sec {student?.section_name})
          </p>
        </div>

        <button
          onClick={handleExportPDF}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 text-white font-bold text-xs rounded-xl shadow backdrop-blur-md transition shrink-0"
        >
          <Download className="h-4 w-4" />
          <span>Download Attendance PDF</span>
        </button>
      </div>

      {/* Low Attendance Warning Alert (If applicable) */}
      {isLowOverall && (
        <div className="bg-rose-50 border-2 border-rose-300 rounded-2xl p-5 text-rose-900 flex items-start space-x-4 shadow-sm animate-pulse">
          <div className="p-2 bg-rose-100 rounded-xl text-rose-600 shrink-0">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-base text-rose-800">LOW ATTENDANCE WARNING (&lt; 75%)</h4>
            <p className="text-xs text-rose-700 mt-1 leading-relaxed">
              Your overall attendance is currently <strong className="underline">{overallStats.percentage}%</strong>, which is below the mandatory university threshold of 75%. You are at risk of being detained from semester examinations. Please meet your HOD immediately.
            </p>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Overall Attendance"
          value={`${overallStats?.percentage || 0}%`}
          icon={GraduationCap}
          color={isLowOverall ? 'rose' : 'emerald'}
          subtitle={isLowOverall ? 'Critical Shortage' : 'Good Standing'}
        />
        <StatsCard title="Total Lectures" value={overallStats?.totalClasses || 0} icon={BookOpen} color="sky" subtitle="Conducted to date" />
        <StatsCard title="Attended Classes" value={overallStats?.presentClasses || 0} icon={CheckCircle2} color="emerald" subtitle="Present & Late" />
        <StatsCard title="Missed Classes" value={overallStats?.absentClasses || 0} icon={XCircle} color="rose" subtitle="Unexcused Absences" />
      </div>

      {/* Subject-Wise Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-900 text-base">Subject-Wise Attendance Breakdown</h3>
            <p className="text-xs text-slate-500">Detailed course percentage distribution</p>
          </div>
          <span className="text-xs font-bold text-slate-600 bg-slate-100 px-3 py-1 rounded-full">
            Required Threshold: 75%
          </span>
        </div>

        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Subject Code</th>
                <th className="px-4 py-3">Subject Name</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Present</th>
                <th className="px-4 py-3">Absent</th>
                <th className="px-4 py-3">Percentage</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {(subjects || []).length === 0 ? (
                <tr>
                  <td colSpan="7" className="text-center py-6 text-slate-400">No subjects registered for this semester.</td>
                </tr>
              ) : (
                subjects.map((sub) => (
                  <tr key={sub.subjectId} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{sub.subjectCode}</td>
                    <td className="px-4 py-3 font-medium">{sub.subjectName}</td>
                    <td className="px-4 py-3">{sub.totalClasses}</td>
                    <td className="px-4 py-3 font-semibold text-emerald-700">{sub.presentClasses}</td>
                    <td className="px-4 py-3 font-semibold text-rose-600">{sub.absentClasses}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center space-x-2">
                        <div className="w-24 bg-slate-200 h-2.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              sub.percentage >= 75 ? 'bg-emerald-500' : 'bg-rose-500'
                            }`}
                            style={{ width: `${Math.min(sub.percentage, 100)}%` }}
                          />
                        </div>
                        <span className="font-bold">{sub.percentage}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        sub.isLowAttendance ? 'bg-rose-100 text-rose-800' : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {sub.isLowAttendance ? 'Low Attendance' : 'Satisfactory'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Attendance Log */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h3 className="font-bold text-slate-900 text-base">My Recent Attendance History</h3>
          <p className="text-xs text-slate-500">Log of recent classes recorded by faculty</p>
        </div>

        <div className="table-container">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Subject</th>
                <th className="px-4 py-3">Faculty</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
              {(recentHistory || []).length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center py-6 text-slate-400">No attendance history records found.</td>
                </tr>
              ) : (
                recentHistory.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono">{item.date}</td>
                    <td className="px-4 py-3 font-medium">{item.subject_name} ({item.subject_code})</td>
                    <td className="px-4 py-3">{item.faculty_name}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        item.status === 'Present' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {item.status}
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

export default StudentDashboard;
