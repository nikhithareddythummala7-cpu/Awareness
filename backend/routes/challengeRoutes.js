const express = require('express');
const { protect, adminOnly, studentOnly } = require('../middleware/authMiddleware');
const {
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getAdminChallenges,
  getTodayChallenge,
  submitChallenge,
  getLeaderboard,
  getChallengeStats,
  getUserChallengeHistory,
} = require('../controllers/challengeController');

const router = express.Router();

router.get('/today', protect, studentOnly, getTodayChallenge);
router.post('/submit', protect, studentOnly, submitChallenge);
router.get('/history', protect, studentOnly, getUserChallengeHistory);
router.get('/leaderboard', protect, studentOnly, getLeaderboard);

router.get('/', protect, adminOnly, getAdminChallenges);
router.post('/', protect, adminOnly, createChallenge);
router.get('/stats', protect, adminOnly, getChallengeStats);
router.put('/:id', protect, adminOnly, updateChallenge);
router.delete('/:id', protect, adminOnly, deleteChallenge);

module.exports = router;
