const db = require('../config/db');

exports.getCourses = async (req, res, next) => {
  try {
    const courses = await db.query('SELECT * FROM courses ORDER BY course_code ASC');
    return res.status(200).json({ success: true, count: courses.length, courses });
  } catch (error) {
    next(error);
  }
};

exports.getCourseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const courses = await db.query('SELECT * FROM courses WHERE id = ?', [id]);
    if (courses.length === 0) {
      return res.status(404).json({ success: false, message: 'Course not found.' });
    }
    return res.status(200).json({ success: true, course: courses[0] });
  } catch (error) {
    next(error);
  }
};

exports.createCourse = async (req, res, next) => {
  try {
    const { course_code, course_name, department, duration_years, description } = req.body;

    if (!course_code || !course_name || !department) {
      return res.status(400).json({ success: false, message: 'Course code, Course name, and Department are required.' });
    }

    const existing = await db.query('SELECT id FROM courses WHERE course_code = ?', [course_code]);
    if (existing.length > 0) {
      return res.status(400).json({ success: false, message: 'A course with this code already exists.' });
    }

    const result = await db.execute(
      'INSERT INTO courses (course_code, course_name, department, duration_years, description, status) VALUES (?, ?, ?, ?, ?, ?)',
      [course_code, course_name, department, duration_years || 3, description || '', 'Active']
    );

    return res.status(201).json({ success: true, message: 'Course created successfully!', courseId: result.insertId });
  } catch (error) {
    next(error);
  }
};

exports.updateCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { course_name, department, duration_years, description, status } = req.body;

    await db.execute(
      'UPDATE courses SET course_name = ?, department = ?, duration_years = ?, description = ?, status = ? WHERE id = ?',
      [course_name, department, duration_years, description, status, id]
    );

    return res.status(200).json({ success: true, message: 'Course updated successfully!' });
  } catch (error) {
    next(error);
  }
};

exports.deleteCourse = async (req, res, next) => {
  try {
    const { id } = req.params;
    await db.execute('DELETE FROM courses WHERE id = ?', [id]);
    return res.status(200).json({ success: true, message: 'Course deleted successfully.' });
  } catch (error) {
    next(error);
  }
};
