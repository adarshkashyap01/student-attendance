const db = require('../config/db');
const bcrypt = require('bcryptjs');

// GET ALL STUDENTS
exports.getStudents = async (req, res, next) => {
  try {
    const { courseId, semester, sectionId, search } = req.query;

    let sql = `
      SELECT 
        s.*, 
        c.course_name, c.course_code, 
        sec.section_name,
        u.username, u.status as user_status
      FROM students s
      JOIN courses c ON s.course_id = c.id
      JOIN sections sec ON s.section_id = sec.id
      JOIN users u ON s.user_id = u.id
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
    if (sectionId) {
      sql += ' AND s.section_id = ?';
      params.push(sectionId);
    }
    if (search) {
      sql += ' AND (s.name LIKE ? OR s.roll_number LIKE ? OR s.email LIKE ? OR s.phone LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY s.roll_number ASC';

    const students = await db.query(sql, params);

    return res.status(200).json({
      success: true,
      count: students.length,
      students
    });
  } catch (error) {
    next(error);
  }
};

// GET SINGLE STUDENT BY ID
exports.getStudentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const students = await db.query(
      `SELECT s.*, c.course_name, c.course_code, sec.section_name, u.username
       FROM students s
       JOIN courses c ON s.course_id = c.id
       JOIN sections sec ON s.section_id = sec.id
       JOIN users u ON s.user_id = u.id
       WHERE s.id = ?`,
      [id]
    );

    if (students.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    return res.status(200).json({ success: true, student: students[0] });
  } catch (error) {
    next(error);
  }
};

// CREATE STUDENT
exports.createStudent = async (req, res, next) => {
  try {
    const {
      roll_number, name, father_name, mother_name, gender, dob,
      email, phone, address, course_id, semester, section_id, admission_year, password
    } = req.body;

    if (!roll_number || !name || !email || !course_id || !section_id) {
      return res.status(400).json({ success: false, message: 'Roll number, Name, Email, Course, and Section are required.' });
    }

    // Check duplicate roll number or email
    const existing = await db.query(
      'SELECT id FROM students WHERE roll_number = ? OR email = ?',
      [roll_number, email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'A student with this roll number or email already exists.' });
    }

    // Create user login account first
    const defaultPassword = password || 'Password@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    const username = roll_number.toLowerCase();

    const userRes = await db.execute(
      'INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, 'STUDENT', 'Active']
    );

    const userId = userRes.insertId;

    // Create student record
    const studentRes = await db.execute(
      `INSERT INTO students (
        user_id, roll_number, name, father_name, mother_name, gender, dob, email, 
        phone, address, course_id, semester, section_id, admission_year, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId, roll_number, name, father_name || '', mother_name || '', gender || 'Male',
        dob || null, email, phone || '', address || '', course_id, semester || 1,
        section_id, admission_year || new Date().getFullYear(), 'Active'
      ]
    );

    return res.status(201).json({
      success: true,
      message: 'Student registered successfully!',
      studentId: studentRes.insertId
    });
  } catch (error) {
    next(error);
  }
};

// UPDATE STUDENT
exports.updateStudent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      name, father_name, mother_name, gender, dob, phone, address,
      course_id, semester, section_id, status
    } = req.body;

    const existing = await db.query('SELECT user_id FROM students WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    await db.execute(
      `UPDATE students SET 
        name = ?, father_name = ?, mother_name = ?, gender = ?, dob = ?, phone = ?, 
        address = ?, course_id = ?, semester = ?, section_id = ?, status = ?
       WHERE id = ?`,
      [name, father_name, mother_name, gender, dob, phone, address, course_id, semester, section_id, status, id]
    );

    // Update user status if needed
    if (status) {
      await db.execute('UPDATE users SET status = ? WHERE id = ?', [status, existing[0].user_id]);
    }

    return res.status(200).json({ success: true, message: 'Student updated successfully!' });
  } catch (error) {
    next(error);
  }
};

// DELETE STUDENT
exports.deleteStudent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await db.query('SELECT user_id FROM students WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Student not found.' });
    }

    const userId = existing[0].user_id;

    // Delete attendance records, student record, and user record
    await db.execute('DELETE FROM attendance WHERE student_id = ?', [id]);
    await db.execute('DELETE FROM students WHERE id = ?', [id]);
    await db.execute('DELETE FROM users WHERE id = ?', [userId]);

    return res.status(200).json({ success: true, message: 'Student deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
