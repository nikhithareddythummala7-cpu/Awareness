const express = require('express');
const {
  getQuizByModule,
  submitQuiz,
  getUserResults,
  getAllResults,
} = require('../controllers/quizController');
const { protect, adminOnly, studentOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/results/me', protect, studentOnly, getUserResults);
router.get('/results/all', protect, adminOnly, getAllResults);
router.get('/:slug', protect, studentOnly, getQuizByModule);
router.post('/submit', protect, studentOnly, submitQuiz);

module.exports = router;
