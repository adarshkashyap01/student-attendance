const db = require('../config/db');

exports.getSubjects = async (req, res, next) => {
  try {
    const { courseId, semester } = req.query;

    let sql = `
      SELECT s.*, c.course_code, c.course_name 
      FROM subjects s 
      JOIN courses c ON s.course_id = c.id 
      WHERE 1=1
    `;
    const params = [];

    if (courseId) {
      sql += ' AND s.course_id = ?';
      params.push(courseId);
    }
    if (semester) {
      sql += ' AND s.semester = ?';
      params.push(semester);
    }

    sql += ' ORDER BY s.semester ASC, s.subject_code ASC';

    const subjects = await db.query(sql, params);
    return res.status(200).json({ success: true, count: subjects.length, subjects });
  } catch (error) {
    next(error);
  }
};

exports.getSubjectById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const subjects = await db.query('SELECT s.*, c.course_code FROM subjects s JOIN courses c ON s.course_id = c.id WHERE s.id = ?', [id]);
    if (subjects.length === 0) {
      return res.status(404).json({ success: false, message: 'Subject not found.' });
    }
    return res.status(200).json({ success: true, subject: subjects[0] });
  } catch (error) {
    next(error);
  }
};

exports.createSubject = async (req, res, next) => {
  try {
    const { subject_code, subject_name, course_id, semester, credits } = req.body;

    if (!subject_code || !subject_name || !course_id || !semester) {
      return res.status(400).json({ success: false, message: 'Subject code, Name, Course, and Semester are required.' });
    }

    const existing = await db.query('SELECT id FROM subjects WHERE subject_code = ?', [subject_code]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'A subject with this code already exists.' });
    }

    const result = await db.execute(
      'INSERT INTO subjects (subject_code, subject_name, course_id, semester, credits, status) VALUES (?, ?, ?, ?, ?, ?)',
      [subject_code, subject_name, course_id, semester, credits || 4, 'Active']
    );

    return res.status(201).json({ success: true, message: 'Subject created successfully!', subjectId: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.updateSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { subject_name, course_id, semester, credits, status } = req.body;

    await db.execute(
      'UPDATE subjects SET subject_name = ?, course_id = ?, semester = ?, credits = ?, status = ? WHERE id = ?',
      [subject_name, course_id, semester, credits, status, id]
    );

    return res.status(200).json({ success: true, message: 'Subject details updated successfully!' });
  } catch (error) {
    next(error);
  }
};

exports.deleteSubject = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM faculty_subjects WHERE subject_id = ?', [id]);
    await db.execute('DELETE FROM attendance WHERE subject_id = ?', [id]);
    await db.execute('DELETE FROM subjects WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Subject deleted successfully.' });
  } catch (error) {
    next(error);
  }
};

// ASSIGN FACULTY TO SUBJECT
exports.assignFacultyToSubject = async (req, res, next) => {
  try {
    const { faculty_id, subject_id, section_id, academic_session_id } = req.body;

    if (!faculty_id || !subject_id || !section_id) {
      return res.status(400).json({ success: false, message: 'Faculty, Subject, and Section are required.' });
    }

    const sessionId = academic_session_id || 1;

    // Check duplicate assignment
    const existing = await db.query(
      'SELECT id FROM faculty_subjects WHERE faculty_id = ? AND subject_id = ? AND section_id = ? AND academic_session_id = ?',
      [faculty_id, subject_id, section_id, sessionId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'This faculty member is already assigned to this subject and section.' });
    }

    const result = await db.execute(
      'INSERT INTO faculty_subjects (faculty_id, subject_id, section_id, academic_session_id) VALUES (?, ?, ?, ?)',
      [faculty_id, subject_id, section_id, sessionId]
    );

    return res.status(201).json({ success: true, message: 'Faculty assigned to subject successfully!', assignmentId: result.insertId });
  } catch (error) {
    next(error);
  }
};

// GET ASSIGNED FACULTIES LIST
exports.getFacultyAssignments = async (req, res, next) => {
  try {
    const assignments = await db.query(`
      SELECT 
        fs.id as assignment_id,
        f.name as faculty_name, f.employee_id,
        sub.subject_name, sub.subject_code, sub.semester,
        c.course_code, sec.section_name
      FROM faculty_subjects fs
      JOIN faculty f ON fs.faculty_id = f.id
      JOIN subjects sub ON fs.subject_id = sub.id
      JOIN courses c ON sub.course_id = c.id
      JOIN sections sec ON fs.section_id = sec.id
      ORDER BY fs.id DESC
    `);

    return res.status(200).json({ success: true, count: assignments.length, assignments });
  } catch (error) {
    next(error);
  }
};
