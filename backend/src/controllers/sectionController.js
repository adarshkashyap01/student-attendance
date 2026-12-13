const db = require('../config/db');

exports.getSections = async (req, res, next) => {
  try {
    const { courseId, semester } = req.query;

    let sql = `
      SELECT sec.*, c.course_code, c.course_name, sess.session_name
      FROM sections sec
      JOIN courses c ON sec.course_id = c.id
      JOIN academic_sessions sess ON sec.academic_session_id = sess.id
      WHERE 1=1
    `;
    const params = [];

    if (courseId) {
      sql += ' AND sec.course_id = ?';
      params.push(courseId);
    }
    if (semester) {
      sql += ' AND sec.semester = ?';
      params.push(semester);
    }

    sql += ' ORDER BY sec.semester ASC, sec.section_name ASC';

    const sections = await db.query(sql, params);
    return res.status(200).json({ success: true, count: sections.length, sections });
  } catch (error) {
    next(error);
  }
};

exports.createSection = async (req, res, next) => {
  try {
    const { course_id, semester, section_name, academic_session_id } = req.body;

    if (!course_id || !semester || !section_name) {
      return res.status(400).json({ success: false, message: 'Course, Semester, and Section Name are required.' });
    }

    const sessionId = academic_session_id || 1;

    const existing = await db.query(
      'SELECT id FROM sections WHERE course_id = ? AND semester = ? AND section_name = ? AND academic_session_id = ?',
      [course_id, semester, section_name, sessionId]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'This section already exists.' });
    }

    const result = await db.execute(
      'INSERT INTO sections (course_id, semester, section_name, academic_session_id) VALUES (?, ?, ?, ?)',
      [course_id, semester, section_name, sessionId]
    );

    return res.status(201).json({ success: true, message: 'Section created successfully!', sectionId: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.getAcademicSessions = async (req, res, next) => {
  try {
    const sessions = await db.query('SELECT * FROM academic_sessions ORDER BY id DESC');
    return res.status(200).json({ success: true, count: sessions.length, sessions });
  } catch (error) {
    next(error);
  }
};

exports.createAcademicSession = async (req, res, next) => {
  try {
    const { session_name, start_date, end_date, is_current } = req.body;

    if (!session_name || !start_date || !end_date) {
      return res.status(400).json({ success: false, message: 'Session name, start date, and end date are required.' });
    }

    if (is_current) {
      await db.execute('UPDATE academic_sessions SET is_current = 0');
    }

    const result = await db.execute(
      'INSERT INTO academic_sessions (session_name, start_date, end_date, is_current) VALUES (?, ?, ?, ?)',
      [session_name, start_date, end_date, is_current ? 1 : 0]
    );

    return res.status(201).json({ success: true, message: 'Academic session created successfully!', sessionId: result.insertId });
  } catch (error) {
    next(error);
  }
};
