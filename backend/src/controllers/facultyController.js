const db = require('../config/db');
const bcrypt = require('bcryptjs');

exports.getFaculty = async (req, res, next) => {
  try {
    const { department, search } = req.query;

    let sql = `
      SELECT f.*, u.username, u.status as user_status
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (department) {
      sql += ' AND f.department = ?';
      params.push(department);
    }
    if (search) {
      sql += ' AND (f.name LIKE ? OR f.employee_id LIKE ? OR f.email LIKE ? OR f.phone LIKE ?)';
      const term = `%${search}%`;
      params.push(term, term, term, term);
    }

    sql += ' ORDER BY f.name ASC';

    const facultyList = await db.query(sql, params);

    return res.status(200).json({
      success: true,
      count: facultyList.length,
      faculty: facultyList
    });
  } catch (error) {
    next(error);
  }
};

exports.getFacultyById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const facultyList = await db.query(
      'SELECT f.*, u.username FROM faculty f JOIN users u ON f.user_id = u.id WHERE f.id = ?',
      [id]
    );

    if (facultyList.length === 0) {
      return res.status(404).json({ success: false, message: 'Faculty member not found.' });
    }

    // Also get assigned subjects
    const assignedSubjects = await db.query(`
      SELECT fs.id as assignment_id, sub.subject_name, sub.subject_code, c.course_code, sec.section_name
      FROM faculty_subjects fs
      JOIN subjects sub ON fs.subject_id = sub.id
      JOIN courses c ON sub.course_id = c.id
      JOIN sections sec ON fs.section_id = sec.id
      WHERE fs.faculty_id = ?
    `, [id]);

    return res.status(200).json({
      success: true,
      faculty: facultyList[0],
      assignedSubjects
    });
  } catch (error) {
    next(error);
  }
};

exports.createFaculty = async (req, res, next) => {
  try {
    const { employee_id, name, email, phone, department, designation, password } = req.body;

    if (!employee_id || !name || !email || !department) {
      return res.status(400).json({ success: false, message: 'Employee ID, Name, Email, and Department are required.' });
    }

    const existing = await db.query(
      'SELECT id FROM faculty WHERE employee_id = ? OR email = ?',
      [employee_id, email]
    );

    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'Faculty with this Employee ID or Email already exists.' });
    }

    const defaultPassword = password || 'Password@123';
    const hashedPassword = await bcrypt.hash(defaultPassword, 10);
    const username = email.split('@')[0].toLowerCase().replace('.', '_');

    const userRes = await db.execute(
      'INSERT INTO users (username, email, password, role, status) VALUES (?, ?, ?, ?, ?)',
      [username, email, hashedPassword, 'FACULTY', 'Active']
    );

    const facultyRes = await db.execute(
      'INSERT INTO faculty (user_id, employee_id, name, email, phone, department, designation, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [userRes.insertId, employee_id, name, email, phone || '', department, designation || 'Assistant Professor', 'Active']
    );

    return res.status(201).json({
      success: true,
      message: 'Faculty added successfully!',
      facultyId: facultyRes.insertId
    });
  } catch (error) {
    next(error);
  }
};

exports.updateFaculty = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, phone, department, designation, status } = req.body;

    const existing = await db.query('SELECT user_id FROM faculty WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Faculty not found.' });
    }

    await db.execute(
      'UPDATE faculty SET name = ?, phone = ?, department = ?, designation = ?, status = ? WHERE id = ?',
      [name, phone, department, designation, status, id]
    );

    if (status) {
      await db.execute('UPDATE users SET status = ? WHERE id = ?', [status, existing[0].user_id]);
    }

    return res.status(200).json({ success: true, message: 'Faculty details updated successfully!' });
  } catch (error) {
    next(error);
  }
};

exports.deleteFaculty = async (req, res, next) => {
  try {
    const { id } = req.params;

    const existing = await db.query('SELECT user_id FROM faculty WHERE id = ?', [id]);
    if (existing.length === 0) {
      return res.status(404).json({ success: false, message: 'Faculty not found.' });
    }

    const userId = existing[0].user_id;

    await db.execute('DELETE FROM faculty_subjects WHERE faculty_id = ?', [id]);
    await db.execute('DELETE FROM faculty WHERE id = ?', [id]);
    await db.execute('DELETE FROM users WHERE id = ?', [userId]);

    return res.status(200).json({ success: true, message: 'Faculty removed successfully.' });
  } catch (error) {
    next(error);
  }
};
