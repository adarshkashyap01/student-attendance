const db = require('../config/db');

// LOAD STUDENT ROSTER FOR MARKING ATTENDANCE
exports.getRosterForMarking = async (req, res, next) => {
  try {
    const { courseId, semester, sectionId, subjectId, date } = req.query;

    if (!courseId || !semester || !sectionId || !subjectId || !date) {
      return res.status(400).json({ success: false, message: 'Course, Semester, Section, Subject, and Date are required.' });
    }

    // 1. Fetch all active students in this course + semester + section
    const students = await db.query(
      `SELECT id, roll_number, name, email, gender 
       FROM students 
       WHERE course_id = ? AND semester = ? AND section_id = ? AND status = 'Active' 
       ORDER BY roll_number ASC`,
      [courseId, semester, sectionId]
    );

    // 2. Fetch existing attendance records if already marked for this date + subject
    const existingAttendance = await db.query(
      `SELECT student_id, status, remarks 
       FROM attendance 
       WHERE subject_id = ? AND date = ? AND section_id = ?`,
      [subjectId, date, sectionId]
    );

    const attendanceMap = {};
    existingAttendance.forEach(att => {
      attendanceMap[att.student_id] = { status: att.status, remarks: att.remarks };
    });

    const roster = students.map(st => ({
      studentId: st.id,
      rollNumber: st.roll_number,
      name: st.name,
      email: st.email,
      gender: st.gender,
      status: attendanceMap[st.id] ? attendanceMap[st.id].status : 'Present', // Default to Present
      remarks: attendanceMap[st.id] ? attendanceMap[st.id].remarks : '',
      alreadyMarked: !!attendanceMap[st.id]
    }));

    return res.status(200).json({
      success: true,
      count: roster.length,
      isAlreadyMarked: existingAttendance.length > 0,
      roster
    });
  } catch (error) {
    next(error);
  }
};

// SAVE BULK ATTENDANCE
exports.saveAttendance = async (req, res, next) => {
  try {
    const { courseId, semester, sectionId, subjectId, date, attendanceRecords } = req.body;
    const userId = req.user.id;

    if (!subjectId || !sectionId || !date || !Array.isArray(attendanceRecords) || attendanceRecords.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid payload. Subject, Section, Date, and Student records required.' });
    }

    // Find faculty ID from user token or default to admin
    let facultyId = 1;
    const faculty = await db.query('SELECT id FROM faculty WHERE user_id = ?', [userId]);
    if (faculty.length > 0) facultyId = faculty[0].id;

    const academicSessionId = 1;

    let savedCount = 0;

    for (const record of attendanceRecords) {
      const { studentId, status, remarks } = record;

      // Remove existing record if present to avoid duplicate violation
      await db.execute(
        'DELETE FROM attendance WHERE student_id = ? AND subject_id = ? AND date = ?',
        [studentId, subjectId, date]
      );

      // Insert new attendance record
      await db.execute(
        `INSERT INTO attendance (
          student_id, subject_id, faculty_id, section_id, academic_session_id, date, status, remarks
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [studentId, subjectId, facultyId, sectionId, academicSessionId, date, status || 'Present', remarks || '']
      );
      savedCount++;
    }

    return res.status(200).json({
      success: true,
      message: `Attendance marked successfully for ${savedCount} students!`,
      savedCount
    });
  } catch (error) {
    next(error);
  }
};

// ATTENDANCE HISTORY WITH ADVANCED FILTERS
exports.getAttendanceHistory = async (req, res, next) => {
  try {
    const { startDate, endDate, subjectId, courseId, semester, sectionId, facultyId, status } = req.query;
    // Students can only ever see their own attendance records
    let studentId = req.query.studentId;
    if (req.user && req.user.role === 'STUDENT') {
      studentId = req.user.profileId || -1;
    }

    let sql = `
      SELECT 
        a.id, a.date, a.status, a.remarks, a.created_at,
        st.id as student_id, st.roll_number, st.name as student_name,
        sub.id as subject_id, sub.subject_code, sub.subject_name,
        c.course_code, sec.section_name,
        f.name as faculty_name
      FROM attendance a
      JOIN students st ON a.student_id = st.id
      JOIN subjects sub ON a.subject_id = sub.id
      JOIN courses c ON sub.course_id = c.id
      JOIN sections sec ON a.section_id = sec.id
      JOIN faculty f ON a.faculty_id = f.id
      WHERE 1=1
    `;
    const params = [];

    if (startDate) {
      sql += ' AND a.date >= ?';
      params.push(startDate);
    }
    if (endDate) {
      sql += ' AND a.date <= ?';
      params.push(endDate);
    }
    if (studentId) {
      sql += ' AND a.student_id = ?';
      params.push(studentId);
    }
    if (subjectId) {
      sql += ' AND a.subject_id = ?';
      params.push(subjectId);
    }
    if (courseId) {
      sql += ' AND c.id = ?';
      params.push(courseId);
    }
    if (semester) {
      sql += ' AND sub.semester = ?';
      params.push(semester);
    }
    if (sectionId) {
      sql += ' AND a.section_id = ?';
      params.push(sectionId);
    }
    if (facultyId) {
      sql += ' AND a.faculty_id = ?';
      params.push(facultyId);
    }
    if (status) {
      sql += ' AND a.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY a.date DESC, st.roll_number ASC';

    const history = await db.query(sql, params);

    return res.status(200).json({
      success: true,
      count: history.length,
      history
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE INDIVIDUAL ATTENDANCE RECORD
exports.updateAttendanceRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, remarks } = req.body;

    if (!status) {
      return res.status(400).json({ success: false, message: 'Status is required.' });
    }

    await db.execute(
      'UPDATE attendance SET status = ?, remarks = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
      [status, remarks || '', id]
    );

    return res.status(200).json({ success: true, message: 'Attendance status updated successfully.' });
  } catch (error) {
    next(error);
  }
};
