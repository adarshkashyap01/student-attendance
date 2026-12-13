const express = require('express');
const router = express.Router();
const studentController = require('../controllers/studentController');
const { verifyToken, isAdmin, isFacultyOrAdmin } = require('../middleware/auth');

router.get('/', verifyToken, isFacultyOrAdmin, studentController.getStudents);
router.get('/:id', verifyToken, isFacultyOrAdmin, studentController.getStudentById);
router.post('/', verifyToken, isAdmin, studentController.createStudent);
router.put('/:id', verifyToken, isAdmin, studentController.updateStudent);
router.delete('/:id', verifyToken, isAdmin, studentController.deleteStudent);

module.exports = router;
