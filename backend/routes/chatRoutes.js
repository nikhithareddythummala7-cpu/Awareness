const express = require('express');
const { sendMessage } = require('../controllers/chatController');
const { protect, studentOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/message', protect, studentOnly, sendMessage);

module.exports = router;
