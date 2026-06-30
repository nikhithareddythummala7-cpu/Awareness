const express = require('express');
const { protect, adminOnly, studentOnly } = require('../middleware/authMiddleware');
const { submitAssessment, getMyAssessment, getAssessmentAnalytics } = require('../controllers/assessmentController');

const router = express.Router();

router.post('/', protect, studentOnly, submitAssessment);
router.get('/me', protect, studentOnly, getMyAssessment);
router.get('/analytics', protect, adminOnly, getAssessmentAnalytics);

module.exports = router;
