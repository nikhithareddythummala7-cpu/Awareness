const mongoose = require('mongoose');

const challengeSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    type: {
      type: String,
      enum: ['Phishing Detection', 'Password Security', 'Malware Identification', 'Social Engineering', 'Safe Browsing'],
      required: true,
    },
    prompt: { type: String, required: true },
    question: { type: String, required: true },
    options: [{ type: String, required: true }],
    correctOption: { type: Number, required: true },
    points: { type: Number, default: 10 },
    publishedAt: { type: Date, default: Date.now },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Challenge', challengeSchema);
