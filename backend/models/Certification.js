const mongoose = require('mongoose');

const certSchema = new mongoose.Schema({
  certificateId: { type: String, required: true, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  course: { type: String, default: 'CyberShield Awareness Program' },
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  percentage: { type: Number, required: true },
  status: { type: String, enum: ['active', 'revoked'], default: 'active' },
  issuedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Certification', certSchema);
