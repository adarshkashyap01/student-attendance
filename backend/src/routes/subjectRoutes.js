const express = require('express');
const router = express.Router();
const subjectController = require('../controllers/subjectController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/', verifyToken, subjectController.getSubjects);
router.get('/assignments', verifyToken, subjectController.getFacultyAssignments);
router.get('/:id', verifyToken, subjectController.getSubjectById);
router.post('/', verifyToken, isAdmin, subjectController.createSubject);
router.post('/assign', verifyToken, isAdmin, subjectController.assignFacultyToSubject);
router.put('/:id', verifyToken, isAdmin, subjectController.updateSubject);
router.delete('/:id', verifyToken, isAdmin, subjectController.deleteSubject);

module.exports = router;
