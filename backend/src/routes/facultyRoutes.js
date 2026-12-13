const express = require('express');
const router = express.Router();
const facultyController = require('../controllers/facultyController');
const { verifyToken, isAdmin, isFacultyOrAdmin } = require('../middleware/auth');

router.get('/', verifyToken, isFacultyOrAdmin, facultyController.getFaculty);
router.get('/:id', verifyToken, isFacultyOrAdmin, facultyController.getFacultyById);
router.post('/', verifyToken, isAdmin, facultyController.createFaculty);
router.put('/:id', verifyToken, isAdmin, facultyController.updateFaculty);
router.delete('/:id', verifyToken, isAdmin, facultyController.deleteFaculty);

module.exports = router;
