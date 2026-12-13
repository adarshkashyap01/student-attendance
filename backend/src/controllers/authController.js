const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const db = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_bca_jwt_key_2026_student_attendance';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// LOGIN
exports.login = async (req, res, next) => {
  try {
    const { loginId, password } = req.body;

    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email/username and password.' });
    }

    // Find user by email or username
    const users = await db.query(
      'SELECT * FROM users WHERE email = ? OR username = ?',
      [loginId, loginId]
    );

    if (!users || users.length === 0) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. User not found.' });
    }

    const user = users[0];

    if (user.status === 'Inactive') {
      return res.status(403).json({ success: false, message: 'Your account is deactivated. Contact Administrator.' });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials. Incorrect password.' });
    }

    // Additional profile info based on role
    let profileData = {};
    if (user.role === 'STUDENT') {
      const student = await db.query('SELECT * FROM students WHERE user_id = ?', [user.id]);
      if (student.length > 0) profileData = student[0];
    } else if (user.role === 'FACULTY') {
      const faculty = await db.query('SELECT * FROM faculty WHERE user_id = ?', [user.id]);
      if (faculty.length > 0) profileData = faculty[0];
    }

    // Payload for JWT
    const tokenPayload = {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      profileId: profileData.id || null,
      name: profileData.name || user.username
    };

    const token = jwt.sign(tokenPayload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

    return res.status(200).json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        profile: profileData
      }
    });
  } catch (error) {
    next(error);
  }
};

// GET CURRENT USER (/me)
exports.getMe = async (req, res, next) => {
  try {
    const userId = req.user.id;

    const users = await db.query(
      'SELECT id, username, email, role, status, created_at FROM users WHERE id = ?',
      [userId]
    );

    if (!users || users.length === 0) {
      return res.status(444).json({ success: false, message: 'User profile not found.' });
    }

    const user = users[0];
    let profile = null;

    if (user.role === 'STUDENT') {
      const sRes = await db.query(
        `SELECT s.*, c.course_name, c.course_code, sec.section_name 
         FROM students s 
         LEFT JOIN courses c ON s.course_id = c.id 
         LEFT JOIN sections sec ON s.section_id = sec.id 
         WHERE s.user_id = ?`,
        [userId]
      );
      if (sRes.length > 0) profile = sRes[0];
    } else if (user.role === 'FACULTY') {
      const fRes = await db.query('SELECT * FROM faculty WHERE user_id = ?', [userId]);
      if (fRes.length > 0) profile = fRes[0];
    }

    return res.status(200).json({
      success: true,
      user: {
        ...user,
        profile
      }
    });
  } catch (error) {
    next(error);
  }
};

// CHANGE PASSWORD
exports.changePassword = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ success: false, message: 'Please provide current and new passwords.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ success: false, message: 'New password must be at least 6 characters long.' });
    }

    const users = await db.query('SELECT password FROM users WHERE id = ?', [userId]);
    if (!users || users.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' });
    }

    const isMatch = await bcrypt.compare(currentPassword, users[0].password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password does not match.' });
    }

    const newHashed = await bcrypt.hash(newPassword, 10);
    await db.execute('UPDATE users SET password = ? WHERE id = ?', [newHashed, userId]);

    return res.status(200).json({ success: true, message: 'Password updated successfully!' });
  } catch (error) {
    next(error);
  }
};

// FORGOT PASSWORD DEMO
exports.forgotPassword = async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email address is required.' });
    }

    const users = await db.query('SELECT id FROM users WHERE email = ?', [email]);
    if (users.length === 0) {
      return res.status(404).json({ success: false, message: 'No account registered with this email.' });
    }

    const resetToken = 'RESET-' + Math.random().toString(36).substr(2, 9).toUpperCase();
    const expiresAt = new Date(Date.now() + 3600000).toISOString();

    await db.execute(
      'INSERT INTO password_resets (email, token, expires_at) VALUES (?, ?, ?)',
      [email, resetToken, expiresAt]
    );

    return res.status(200).json({
      success: true,
      message: 'Password reset instructions have been generated.',
      resetToken // Returned for easy demo testing
    });
  } catch (error) {
    next(error);
  }
};

// RESET PASSWORD
exports.resetPassword = async (req, res, next) => {
  try {
    const { email, token, newPassword } = req.body;

    if (!email || !token || !newPassword) {
      return res.status(400).json({ success: false, message: 'All fields are required.' });
    }

    const resets = await db.query(
      'SELECT * FROM password_resets WHERE email = ? AND token = ? ORDER BY id DESC LIMIT 1',
      [email, token]
    );

    if (resets.length === 0) {
      return res.status(400).json({ success: false, message: 'Invalid or expired password reset token.' });
    }

    const newHashed = await bcrypt.hash(newPassword, 10);
    await db.execute('UPDATE users SET password = ? WHERE email = ?', [newHashed, email]);
    await db.execute('DELETE FROM password_resets WHERE email = ?', [email]);

    return res.status(200).json({ success: true, message: 'Password reset successfully. You can now login.' });
  } catch (error) {
    next(error);
  }
};
