const db = require('../config/db');

// LOW ATTENDANCE REPORT (< Configurable Threshold, Default: 75%)
exports.getLowAttendanceReport = async (req, res, next) => {
  try {
    const threshold = parseFloat(req.query.threshold || '75');
    const { courseId, semester, sectionId, subjectId } = req.query;

    let filterClause = '';
    const params = [];

    // Students can only see their own low-attendance entries
    if (req.user && req.user.role === 'STUDENT') {
      filterClause += ' AND s.id = ?';
      params.push(req.user.profileId || -1);
    }
    if (courseId) {
      filterClause += ' AND s.course_id = ?';
      params.push(courseId);
    }
    if (semester) {
      filterClause += ' AND s.semester = ?';
      params.push(semester);
    }
    if (sectionId) {
      filterClause += ' AND s.section_id = ?';
      params.push(sectionId);
    }
    if (subjectId) {
      filterClause += ' AND sub.id = ?';
      params.push(subjectId);
    }

    const report = await db.query(`
      SELECT 
        s.id as student_id,
        s.roll_number,
        s.name as student_name,
        s.email,
        s.phone,
        c.course_code,
        s.semester,
        sec.section_name,
        sub.subject_code,
        sub.subject_name,
        COUNT(a.id) as total_classes,
        SUM(CASE WHEN a.status IN ('Present', 'Late') THEN 1 ELSE 0 END) as present_classes,
        SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_classes
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      JOIN attendance a ON s.id = a.student_id
      JOIN subjects sub ON a.subject_id = sub.id
      WHERE 1=1 ${filterClause}
      GROUP BY s.id, sub.id
      HAVING total_classes > 0 AND ((present_classes * 100.0) / total_classes) < ${threshold}
      ORDER BY ((present_classes * 100.0) / total_classes) ASC
    `, params);

    const formattedReport = report.map(r => ({
      ...r,
      percentage: parseFloat(((r.present_classes / r.total_classes) * 100).toFixed(1)),
      threshold
    }));

    return res.status(200).json({
      success: true,
      count: formattedReport.length,
      threshold,
      report: formattedReport
    });
  } catch (error) {
    next(error);
  }
};

// STUDENT-WISE ATTENDANCE REPORT
exports.getStudentWiseReport = async (req, res, next) => {
  try {
    const { studentId } = req.params;

    if (req.user && req.user.role === 'STUDENT' && String(req.user.profileId) !== String(studentId)) {
      return res.status(403).json({ success: false, message: 'Forbidden. You can only view your own report.' });
    }

    const student = await db.query(`
      SELECT s.*, c.course_name, c.course_code, sec.section_name
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      WHERE s.id = ?
    `, [studentId]);

    if (student.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const subjectsReport = await db.query(`
      SELECT 
        sub.id as subject_id,
        sub.subject_code,
        sub.subject_name,
        COUNT(a.id) as total_classes,
        SUM(CASE WHEN a.status IN ('Present', 'Late') THEN 1 ELSE 0 END) as present_classes,
        SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_classes
      FROM subjects sub
      LEFT JOIN attendance a ON sub.id = a.subject_id AND a.student_id = ?
      WHERE sub.course_id = ? AND sub.semester = ?
      GROUP BY sub.id
    `, [studentId, student[0].course_id, student[0].semester]);

    let overallTotal = 0;
    let overallPresent = 0;

    const subjects = subjectsReport.map(s => {
      const total = s.total_classes || 0;
      const present = s.present_classes || 0;
      const pct = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0;

      overallTotal += total;
      overallPresent += present;

      return {
        subjectCode: s.subject_code,
        subjectName: s.subject_name,
        totalClasses: total,
        presentClasses: present,
        absentClasses: s.absent_classes || 0,
        percentage: pct,
        isLow: pct < 75 && total > 0
      };
    });

    const overallPercentage = overallTotal > 0 ? parseFloat(((overallPresent / overallTotal) * 100).toFixed(1)) : 0;

    return res.status(200).json({
      success: true,
      student: student[0],
      overallStats: {
        totalClasses: overallTotal,
        presentClasses: overallPresent,
        absentClasses: overallTotal - overallPresent,
        percentage: overallPercentage
      },
      subjects
    });
  } catch (error) {
    next(error);
  }
};

// SUBJECT-WISE SUMMARY REPORT
exports.getSubjectWiseReport = async (req, res, next) => {
  try {
    const { courseId, semester, sectionId } = req.query;

    let filterClause = '';
    const params = [];

    if (courseId) {
      filterClause += ' AND sub.course_id = ?';
      params.push(courseId);
    }
    if (semester) {
      filterClause += ' AND sub.semester = ?';
      params.push(semester);
    }

    const report = await db.query(`
      SELECT 
        sub.id as subject_id,
        sub.subject_code,
        sub.subject_name,
        sub.semester,
        c.course_code,
        COUNT(a.id) as total_attendance_records,
        COUNT(DISTINCT a.date) as total_lectures_conducted,
        SUM(CASE WHEN a.status IN ('Present', 'Late') THEN 1 ELSE 0 END) as total_presents
      FROM subjects sub
      JOIN courses c ON sub.course_id = c.id
      LEFT JOIN attendance a ON sub.id = a.subject_id
      WHERE 1=1 ${filterClause}
      GROUP BY sub.id
    `, params);

    const formattedReport = report.map(r => ({
      ...r,
      avgAttendancePct: r.total_attendance_records > 0 ? parseFloat(((r.total_presents / r.total_attendance_records) * 100).toFixed(1)) : 0
    }));

    return res.status(200).json({
      success: true,
      report: formattedReport
    });
  } catch (error) {
    next(error);
  }
};

// DAILY ATTENDANCE SUMMARY REPORT
exports.getDailyReport = async (req, res, next) => {
  try {
    const date = req.query.date || new Date().toISOString().split('T')[0];

    const report = await db.query(`
      SELECT 
        a.date,
        sub.subject_code,
        sub.subject_name,
        c.course_code,
        sec.section_name,
        f.name as faculty_name,
        COUNT(a.id) as total_students,
        SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN a.status = 'Absent' THEN 1 ELSE 0 END) as absent_count
      FROM attendance a
      JOIN subjects sub ON a.subject_id = sub.id
      JOIN courses c ON sub.course_id = c.id
      JOIN sections sec ON a.section_id = sec.id
      JOIN faculty f ON a.faculty_id = f.id
      WHERE a.date = ?
      GROUP BY a.subject_id, a.section_id
    `, [date]);

    return res.status(200).json({
      success: true,
      date,
      count: report.length,
      report
    });
  } catch (error) {
    next(error);
  }
};
