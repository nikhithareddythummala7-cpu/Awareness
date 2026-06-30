const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionText: String,
  selectedAnswer: String,
  isCorrect: Boolean,
});

const assessmentSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    score: { type: Number, required: true },
    riskLevel: { type: String, enum: ['High', 'Medium', 'Low'], required: true },
    answers: [answerSchema],
    recommendations: [String],
    suggestedModules: [String],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Assessment', assessmentSchema);
