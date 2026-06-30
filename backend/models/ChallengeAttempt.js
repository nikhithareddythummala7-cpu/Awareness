const mongoose = require('mongoose');

const challengeAttemptSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    challenge: { type: mongoose.Schema.Types.ObjectId, ref: 'Challenge', required: true },
    selectedOption: { type: Number, required: true },
    correct: { type: Boolean, required: true },
    pointsEarned: { type: Number, default: 0 },
    attemptedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ChallengeAttempt', challengeAttemptSchema);
