const db = require('../config/db');

exports.getAdminDashboard = async (req, res, next) => {
  try {
    const totalStudentsRes = await db.query("SELECT COUNT(*) as count FROM students WHERE status = 'Active'");
    const totalFacultyRes = await db.query("SELECT COUNT(*) as count FROM faculty WHERE status = 'Active'");
    const totalCoursesRes = await db.query("SELECT COUNT(*) as count FROM courses WHERE status = 'Active'");
    const totalSubjectsRes = await db.query("SELECT COUNT(*) as count FROM subjects WHERE status = 'Active'");

    const todayStr = new Date().toISOString().split('T')[0];
    
    // Today's Attendance Counts
    const todayPresentRes = await db.query("SELECT COUNT(*) as count FROM attendance WHERE date = ? AND status = 'Present'", [todayStr]);
    const todayAbsentRes = await db.query("SELECT COUNT(*) as count FROM attendance WHERE date = ? AND status = 'Absent'", [todayStr]);

    // Overall Attendance Statistics
    const allAttendance = await db.query("SELECT status FROM attendance");
    const totalRecords = allAttendance.length;
    const totalPresent = allAttendance.filter(a => a.status === 'Present' || a.status === 'Late').length;
    const avgAttendancePercentage = totalRecords > 0 ? ((totalPresent / totalRecords) * 100).toFixed(1) : 0;

    // Low Attendance Students Count (< 75%)
    const studentStats = await db.query(`
      SELECT 
        student_id,
        COUNT(*) as total_classes,
        SUM(CASE WHEN status IN ('Present', 'Late') THEN 1 ELSE 0 END) as present_classes
      FROM attendance 
      GROUP BY student_id
    `);

    let lowAttendanceCount = 0;
    studentStats.forEach(st => {
      const pct = (st.present_classes / st.total_classes) * 100;
      if (pct < 75) lowAttendanceCount++;
    });

    // Chart 1: Subject-wise Average Attendance
    const subjectStats = await db.query(`
      SELECT 
        sub.subject_name,
        sub.subject_code,
        COUNT(a.id) as total_conducted,
        SUM(CASE WHEN a.status IN ('Present', 'Late') THEN 1 ELSE 0 END) as total_present
      FROM subjects sub
      LEFT JOIN attendance a ON sub.id = a.subject_id
      GROUP BY sub.id, sub.subject_name, sub.subject_code
      LIMIT 6
    `);

    const subjectChart = subjectStats.map(s => ({
      subject: s.subject_code,
      name: s.subject_name,
      percentage: s.total_conducted > 0 ? parseFloat(((s.total_present / s.total_conducted) * 100).toFixed(1)) : 0
    }));

    // Chart 2: Present vs Absent Overall Breakdown
    const presentVsAbsentChart = [
      { name: 'Present', value: totalPresent },
      { name: 'Absent', value: totalRecords - totalPresent }
    ];

    // Recent Attendance Activity
    const recentActivity = await db.query(`
      SELECT 
        a.id, a.date, a.status, 
        st.name as student_name, st.roll_number,
        sub.subject_name, sub.subject_code,
        f.name as faculty_name
      FROM attendance a
      JOIN students st ON a.student_id = st.id
      JOIN subjects sub ON a.subject_id = sub.id
      JOIN faculty f ON a.faculty_id = f.id
      ORDER BY a.id DESC
      LIMIT 8
    `);

    return res.status(200).json({
      success: true,
      stats: {
        totalStudents: totalStudentsRes[0]?.count || 0,
        totalFaculty: totalFacultyRes[0]?.count || 0,
        totalCourses: totalCoursesRes[0]?.count || 0,
        totalSubjects: totalSubjectsRes[0]?.count || 0,
        todayPresent: todayPresentRes[0]?.count || 0,
        todayAbsent: todayAbsentRes[0]?.count || 0,
        avgAttendancePercentage: parseFloat(avgAttendancePercentage),
        lowAttendanceCount
      },
      charts: {
        subjectChart,
        presentVsAbsentChart
      },
      recentActivity
    });
  } catch (error) {
    next(error);
  }
};

exports.getFacultyDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const facultyRes = await db.query('SELECT id, name, department FROM faculty WHERE user_id = ?', [userId]);
    
    if (facultyRes.length === 0) {
      return res.status(404).json({ success: false, message: 'Faculty profile not found.' });
    }

    const facultyId = facultyRes[0].id;

    // Assigned Subjects
    const assignedSubjects = await db.query(`
      SELECT fs.*, sub.subject_name, sub.subject_code, sub.semester, c.course_code, sec.section_name
      FROM faculty_subjects fs
      JOIN subjects sub ON fs.subject_id = sub.id
      JOIN courses c ON sub.course_id = c.id
      JOIN sections sec ON fs.section_id = sec.id
      WHERE fs.faculty_id = ?
    `, [facultyId]);

    // My Total Classes Taken
    const totalClassesRes = await db.query(
      'SELECT COUNT(DISTINCT date) as count FROM attendance WHERE faculty_id = ?',
      [facultyId]
    );

    // Recent Attendance Marked
    const recentMarked = await db.query(`
      SELECT 
        a.date, sub.subject_name, sub.subject_code, sec.section_name, c.course_code,
        COUNT(a.id) as total_students,
        SUM(CASE WHEN a.status = 'Present' THEN 1 ELSE 0 END) as present_count
      FROM attendance a
      JOIN subjects sub ON a.subject_id = sub.id
      JOIN sections sec ON a.section_id = sec.id
      JOIN courses c ON sub.course_id = c.id
      WHERE a.faculty_id = ?
      GROUP BY a.date, a.subject_id, a.section_id
      ORDER BY a.date DESC
      LIMIT 5
    `, [facultyId]);

    return res.status(200).json({
      success: true,
      facultyInfo: facultyRes[0],
      assignedSubjects,
      totalClassesTaken: totalClassesRes[0]?.count || 0,
      recentMarked
    });
  } catch (error) {
    next(error);
  }
};

exports.getStudentDashboard = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const studentRes = await db.query(`
      SELECT s.*, c.course_name, c.course_code, sec.section_name 
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      WHERE s.user_id = ?
    `, [userId]);

    if (studentRes.length === 0) {
      return res.status(404).json({ success: false, message: 'Student profile not found.' });
    }

    const student = studentRes[0];

    // Subject-wise Breakdown
    const subjectBreakdown = await db.query(`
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
      GROUP BY sub.id, sub.subject_code, sub.subject_name
    `, [student.id, student.course_id, student.semester]);

    let overallTotal = 0;
    let overallPresent = 0;

    const formattedSubjects = subjectBreakdown.map(s => {
      const total = s.total_classes || 0;
      const present = s.present_classes || 0;
      const absent = s.absent_classes || 0;
      const percentage = total > 0 ? parseFloat(((present / total) * 100).toFixed(1)) : 0;

      overallTotal += total;
      overallPresent += present;

      return {
        subjectId: s.subject_id,
        subjectCode: s.subject_code,
        subjectName: s.subject_name,
        totalClasses: total,
        presentClasses: present,
        absentClasses: absent,
        percentage,
        isLowAttendance: percentage < 75 && total > 0
      };
    });

    const overallPercentage = overallTotal > 0 ? parseFloat(((overallPresent / overallTotal) * 100).toFixed(1)) : 0;

    // Recent Attendance Records
    const recentHistory = await db.query(`
      SELECT a.date, a.status, sub.subject_code, sub.subject_name, f.name as faculty_name
      FROM attendance a
      JOIN subjects sub ON a.subject_id = sub.id
      JOIN faculty f ON a.faculty_id = f.id
      WHERE a.student_id = ?
      ORDER BY a.date DESC
      LIMIT 10
    `, [student.id]);

    return res.status(200).json({
      success: true,
      student,
      overallStats: {
        totalClasses: overallTotal,
        presentClasses: overallPresent,
        absentClasses: overallTotal - overallPresent,
        percentage: overallPercentage,
        isLowAttendance: overallPercentage < 75 && overallTotal > 0
      },
      subjects: formattedSubjects,
      recentHistory
    });
  } catch (error) {
    next(error);
  }
};
