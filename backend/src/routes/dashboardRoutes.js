const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { verifyToken, isAdmin, isFaculty, isStudent } = require('../middleware/auth');

router.get('/admin', verifyToken, isAdmin, dashboardController.getAdminDashboard);
router.get('/faculty', verifyToken, isFaculty, dashboardController.getFacultyDashboard);
router.get('/student', verifyToken, isStudent, dashboardController.getStudentDashboard);

module.exports = router;
