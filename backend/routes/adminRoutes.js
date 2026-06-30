const express = require('express');
const {
  getStudents,
  getPerformance,
  assignQuiz,
  getAssignments,
  deleteAssignment,
  getMyAssignments,
  getAdminModules,
  getAdminCertifications,
  getAdminAnalytics,
} = require('../controllers/adminController');
const { protect, adminOnly, studentOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Student-accessible (own assignments)
router.get('/assignments/mine', protect, studentOnly, getMyAssignments);

// Admin-only
router.get('/students', protect, adminOnly, getStudents);
router.get('/performance', protect, adminOnly, getPerformance);
router.post('/assign', protect, adminOnly, assignQuiz);
router.get('/assignments', protect, adminOnly, getAssignments);
router.delete('/assignments/:id', protect, adminOnly, deleteAssignment);
router.get('/modules', protect, adminOnly, getAdminModules);
router.get('/certifications', protect, adminOnly, getAdminCertifications);
router.get('/analytics', protect, adminOnly, getAdminAnalytics);

module.exports = router;
