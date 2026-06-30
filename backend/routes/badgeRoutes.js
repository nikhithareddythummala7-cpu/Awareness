const express = require('express');
const { protect, adminOnly, studentOnly } = require('../middleware/authMiddleware');
const {
  createBadge,
  getUserBadges,
  getAllBadges,
  updateBadge,
  deleteBadge,
  getBadgeStats,
} = require('../controllers/badgeController');

const router = express.Router();

router.get('/', protect, studentOnly, getUserBadges);
router.get('/all', protect, adminOnly, getAllBadges);
router.post('/', protect, adminOnly, createBadge);
router.put('/:slug', protect, adminOnly, updateBadge);
router.delete('/:slug', protect, adminOnly, deleteBadge);
router.get('/analytics', protect, adminOnly, getBadgeStats);

module.exports = router;
