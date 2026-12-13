const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { verifyToken } = require('../middleware/auth');

router.get('/low-attendance', verifyToken, reportController.getLowAttendanceReport);
router.get('/student/:studentId', verifyToken, reportController.getStudentWiseReport);
router.get('/subject', verifyToken, reportController.getSubjectWiseReport);
router.get('/daily', verifyToken, reportController.getDailyReport);

module.exports = router;
