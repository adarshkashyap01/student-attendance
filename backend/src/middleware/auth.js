const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_bca_jwt_key_2026_student_attendance';

const verifyToken = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'Access denied. No authentication token provided.' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Invalid or expired session token.' });
  }
};

const isAdmin = (req, res, next) => {
  if (req.user && req.user.role === 'ADMIN') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Forbidden. Admin privileges required.' });
  }
};

const isFaculty = (req, res, next) => {
  if (req.user && req.user.role === 'FACULTY') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Forbidden. Faculty privileges required.' });
  }
};

const isFacultyOrAdmin = (req, res, next) => {
  if (req.user && (req.user.role === 'FACULTY' || req.user.role === 'ADMIN')) {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Forbidden. Faculty or Admin privileges required.' });
  }
};

const isStudent = (req, res, next) => {
  if (req.user && req.user.role === 'STUDENT') {
    next();
  } else {
    return res.status(403).json({ success: false, message: 'Forbidden. Student privileges required.' });
  }
};

module.exports = {
  verifyToken,
  isAdmin,
  isFaculty,
  isFacultyOrAdmin,
  isStudent
};
