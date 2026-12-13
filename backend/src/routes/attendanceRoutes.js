const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { verifyToken, isFacultyOrAdmin } = require('../middleware/auth');

router.get('/roster', verifyToken, isFacultyOrAdmin, attendanceController.getRosterForMarking);
router.post('/mark', verifyToken, isFacultyOrAdmin, attendanceController.saveAttendance);
router.get('/history', verifyToken, attendanceController.getAttendanceHistory);
router.put('/:id', verifyToken, isFacultyOrAdmin, attendanceController.updateAttendanceRecord);

module.exports = router;
