import React, { useState, useEffect } from 'react';
import API from '../services/api';
import { BarChart3, Download, Printer, Calendar, FileText } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

const ReportsPage = () => {
  const [reportType, setReportType] = useState('daily');
  const [dailyData, setDailyData] = useState([]);
  const [subjectData, setSubjectData] = useState([]);
  const [lowData, setLowData] = useState([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchReport();
  }, [reportType, selectedDate]);

  const fetchReport = async () => {
    setLoading(true);
    try {
      if (reportType === 'daily') {
        const res = await API.get('/reports/daily', { params: { date: selectedDate } });
        if (res.data.success) setDailyData(res.data.report);
      } else if (reportType === 'subject') {
        const res = await API.get('/reports/subject');
        if (res.data.success) setSubjectData(res.data.report);
      } else if (reportType === 'low') {
        const res = await API.get('/reports/low-attendance');
        if (res.data.success) setLowData(res.data.report);
      }
    } catch (err) {
      console.error('Failed to load report:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('INSTITUTE OF TECHNOLOGY & MANAGEMENT', 14, 20);
    doc.setFontSize(12);
    doc.text(`ATTENDANCE REPORT: ${reportType.toUpperCase()} SUMMARY`, 14, 28);
    doc.setFontSize(9);
    doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 34);
    doc.line(14, 38, 196, 38);

    let head = [];
    let body = [];

    if (reportType === 'daily') {
      head = [['Subject Code', 'Subject Title', 'Course / Sec', 'Faculty', 'Present', 'Absent', 'Total']];
      body = dailyData.map(d => [d.subject_code, d.subject_name, `${d.course_code} (${d.section_name})`, d.faculty_name, d.present_count, d.absent_count, d.total_students]);
    } else if (reportType === 'subject') {
      head = [['Subject Code', 'Subject Title', 'Sem', 'Lectures Conducted', 'Total Records', 'Avg Attendance %']];
      body = subjectData.map(s => [s.subject_code, s.subject_name, s.semester, s.total_lectures_conducted, s.total_attendance_records, `${s.avgAttendancePct}%`]);
    } else {
      head = [['Roll No', 'Student Name', 'Course', 'Subject', 'Total', 'Present', 'Percentage']];
      body = lowData.map(l => [l.roll_number, l.student_name, `${l.course_code} (Sem ${l.semester})`, l.subject_code, l.total_classes, l.present_classes, `${l.percentage}%`]);
    }

    autoTable(doc, {
      startY: 42,
      head,
      body,
      headStyles: { fillColor: [2, 132, 199] },
      theme: 'grid'
    });

    doc.save(`Attendance_${reportType}_Report_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight">Institutional Attendance Reports</h2>
          <p className="text-xs text-slate-500">Generate, print, and export attendance analytical summaries</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            onClick={handlePrint}
            className="inline-flex items-center space-x-1.5 px-3.5 py-2 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-xl shadow-sm transition"
          >
            <Printer className="h-4 w-4" />
            <span>Print Report</span>
          </button>
          <button
            onClick={handleExportPDF}
            className="inline-flex items-center space-x-1.5 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold text-xs rounded-xl shadow-sm transition"
          >
            <Download className="h-4 w-4" />
            <span>Export Official PDF</span>
          </button>
        </div>
      </div>

      {/* Report Tabs Bar */}
      <div className="bg-white p-2 rounded-xl border border-slate-200 shadow-sm flex flex-wrap gap-2 text-xs font-bold">
        <button
          onClick={() => setReportType('daily')}
          className={`px-4 py-2 rounded-lg transition ${
            reportType === 'daily' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Daily Attendance Summary
        </button>
        <button
          onClick={() => setReportType('subject')}
          className={`px-4 py-2 rounded-lg transition ${
            reportType === 'subject' ? 'bg-sky-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Subject-Wise Average
        </button>
        <button
          onClick={() => setReportType('low')}
          className={`px-4 py-2 rounded-lg transition ${
            reportType === 'low' ? 'bg-rose-600 text-white shadow-sm' : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Low Attendance Defaulters (&lt; 75%)
        </button>
      </div>

      {/* Sub Filter for Daily */}
      {reportType === 'daily' && (
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center space-x-3 text-xs">
          <span className="font-bold text-slate-700">Select Date:</span>
          <input
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="px-3 py-1.5 rounded-lg border border-slate-300 outline-none font-mono"
          />
        </div>
      )}

      {/* Report Content Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="table-container">
          {reportType === 'daily' && (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Subject Code</th>
                  <th className="px-4 py-3">Subject Title</th>
                  <th className="px-4 py-3">Batch / Sec</th>
                  <th className="px-4 py-3">Faculty</th>
                  <th className="px-4 py-3">Present</th>
                  <th className="px-4 py-3">Absent</th>
                  <th className="px-4 py-3">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {dailyData.length === 0 ? (
                  <tr><td colSpan="7" className="text-center py-6 text-slate-400">No attendance sheets submitted for selected date ({selectedDate}).</td></tr>
                ) : (
                  dailyData.map((d, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">{d.subject_code}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{d.subject_name}</td>
                      <td className="px-4 py-3">{d.course_code} - Sec {d.section_name}</td>
                      <td className="px-4 py-3">{d.faculty_name}</td>
                      <td className="px-4 py-3 font-bold text-emerald-700">{d.present_count}</td>
                      <td className="px-4 py-3 font-bold text-rose-600">{d.absent_count}</td>
                      <td className="px-4 py-3">{d.total_students}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}

          {reportType === 'subject' && (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Subject Code</th>
                  <th className="px-4 py-3">Subject Name</th>
                  <th className="px-4 py-3">Semester</th>
                  <th className="px-4 py-3">Total Lectures</th>
                  <th className="px-4 py-3">Recorded Entries</th>
                  <th className="px-4 py-3">Avg Attendance %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {subjectData.map((s, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-bold text-slate-900">{s.subject_code}</td>
                    <td className="px-4 py-3 font-semibold text-slate-900">{s.subject_name}</td>
                    <td className="px-4 py-3">Sem {s.semester}</td>
                    <td className="px-4 py-3">{s.total_lectures_conducted}</td>
                    <td className="px-4 py-3">{s.total_attendance_records}</td>
                    <td className="px-4 py-3 font-bold text-sky-700">{s.avgAttendancePct}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          {reportType === 'low' && (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-slate-600 font-semibold border-b text-xs uppercase">
                <tr>
                  <th className="px-4 py-3">Roll Number</th>
                  <th className="px-4 py-3">Student Name</th>
                  <th className="px-4 py-3">Course / Sem</th>
                  <th className="px-4 py-3">Subject</th>
                  <th className="px-4 py-3">Total</th>
                  <th className="px-4 py-3">Present</th>
                  <th className="px-4 py-3">Percentage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 text-xs">
                {lowData.length === 0 ? (
                  <tr><td colSpan="7" className="text-center py-6 text-emerald-600 font-bold">🎉 All students have satisfactory attendance (&gt; 75%)!</td></tr>
                ) : (
                  lowData.map((l, idx) => (
                    <tr key={idx} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono font-bold text-slate-900">{l.roll_number}</td>
                      <td className="px-4 py-3 font-semibold text-slate-900">{l.student_name}</td>
                      <td className="px-4 py-3">{l.course_code} - Sem {l.semester}</td>
                      <td className="px-4 py-3">{l.subject_name} ({l.subject_code})</td>
                      <td className="px-4 py-3">{l.total_classes}</td>
                      <td className="px-4 py-3 font-semibold text-emerald-700">{l.present_classes}</td>
                      <td className="px-4 py-3">
                        <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-100 text-rose-800">
                          {l.percentage}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      </div>

    </div>
  );
};

export default ReportsPage;
