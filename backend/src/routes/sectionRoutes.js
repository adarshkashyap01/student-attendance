const express = require('express');
const router = express.Router();
const sectionController = require('../controllers/sectionController');
const { verifyToken, isAdmin } = require('../middleware/auth');

router.get('/sections', verifyToken, sectionController.getSections);
router.post('/sections', verifyToken, isAdmin, sectionController.createSection);
router.get('/sessions', verifyToken, sectionController.getAcademicSessions);
router.post('/sessions', verifyToken, isAdmin, sectionController.createAcademicSession);

module.exports = router;
