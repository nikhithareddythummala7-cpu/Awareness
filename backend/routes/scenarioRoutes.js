const express = require('express');
const {
  getScenarios,
  getScenarioById,
  evaluateDecision,
} = require('../controllers/scenarioController');
const { protect, studentOnly } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', protect, studentOnly, getScenarios);
router.get('/:id', protect, studentOnly, getScenarioById);
router.post('/evaluate', protect, studentOnly, evaluateDecision);

module.exports = router;
