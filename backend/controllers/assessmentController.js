const Assessment = require('../models/Assessment');
const User = require('../models/User');

const QUESTIONS = [
  {
    questionText: 'Do you use Two-Factor Authentication (2FA) on your important accounts?',
    options: ['Always', 'Sometimes', 'Rarely', 'Never'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you reuse passwords across multiple websites?',
    options: ['Never', 'Sometimes', 'Often', 'Always'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you verify the sender and link destination before clicking in emails?',
    options: ['Always', 'Often', 'Sometimes', 'Never'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you keep your operating system and apps updated regularly?',
    options: ['Yes, always', 'Only when prompted', 'Rarely', 'Never'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you use public Wi-Fi for sensitive transactions like banking or email?',
    options: ['Never', 'Only with VPN', 'Sometimes', 'Often'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you use a password manager to store unique credentials?',
    options: ['Yes, for most accounts', 'Only for critical accounts', 'No, but I should', 'No, never'],
    correctAnswer: 0,
  },
  {
    questionText: 'Can you recognize a phishing email by checking the sender and content carefully?',
    options: ['Yes, usually', 'Sometimes', 'Rarely', 'No'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you avoid downloading attachments from unknown emails?',
    options: ['Always', 'Most of the time', 'Sometimes', 'Never'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you verify website URLs before entering login details?',
    options: ['Always', 'Sometimes', 'Only if it looks suspicious', 'Never'],
    correctAnswer: 0,
  },
  {
    questionText: 'Do you use strong passwords with at least 12 characters or a password manager?',
    options: ['Yes, consistently', 'Often', 'Rarely', 'No'],
    correctAnswer: 0,
  },
];

const getRiskLevel = (percentage) => {
  if (percentage <= 40) return 'High';
  if (percentage <= 70) return 'Medium';
  return 'Low';
};

const getRecommendations = (answers) => {
  const recommendations = new Set();
  const suggestedModules = new Set();

  answers.forEach((answer, index) => {
    if (answer.selectedAnswer !== QUESTIONS[index].correctAnswer) {
      switch (index) {
        case 0:
          recommendations.add('Enable 2FA on all critical accounts.');
          suggestedModules.add('Phishing Awareness');
          break;
        case 1:
          recommendations.add('Use unique passwords for every website.');
          suggestedModules.add('Password Hygiene');
          break;
        case 2:
          recommendations.add('Inspect sender email addresses and hover over links.');
          suggestedModules.add('Phishing Awareness');
          break;
        case 3:
          recommendations.add('Update software regularly to patch security vulnerabilities.');
          suggestedModules.add('Malware Defense');
          break;
        case 4:
          recommendations.add('Avoid performing sensitive tasks on public Wi-Fi without a VPN.');
          suggestedModules.add('Safe Browsing');
          break;
        case 5:
          recommendations.add('Use a password manager to generate and store strong credentials.');
          suggestedModules.add('Password Hygiene');
          break;
        case 6:
          recommendations.add('Learn how to spot phishing red flags in emails and messages.');
          suggestedModules.add('Phishing Awareness');
          break;
        case 7:
          recommendations.add('Never open attachments from untrusted senders.');
          suggestedModules.add('Malware Defense');
          break;
        case 8:
          recommendations.add('Verify website domains before entering login details.');
          suggestedModules.add('Phishing Awareness');
          break;
        case 9:
          recommendations.add('Use long passphrases or a password manager for strong passwords.');
          suggestedModules.add('Password Hygiene');
          break;
        default:
          break;
      }
    }
  });

  return {
    recommendations: Array.from(recommendations),
    suggestedModules: Array.from(suggestedModules),
  };
};

const submitAssessment = async (req, res) => {
  try {
    const { answers } = req.body;
    if (!Array.isArray(answers) || answers.length !== QUESTIONS.length) {
      return res.status(400).json({ message: 'Invalid assessment submission.' });
    }

    let score = 0;
    const evaluatedAnswers = answers.map((answer, index) => {
      const isCorrect = QUESTIONS[index].correctAnswer === answer.selectedAnswer;
      if (isCorrect) score += 10;
      return {
        questionText: QUESTIONS[index].questionText,
        selectedAnswer: QUESTIONS[index].options[answer.selectedAnswer] ?? 'Unknown',
        isCorrect,
      };
    });

    const riskScore = Math.round((score / (QUESTIONS.length * 10)) * 100);
    const riskLevel = getRiskLevel(riskScore);
    const { recommendations, suggestedModules } = getRecommendations(answers);

    const assessment = await Assessment.create({
      user: req.user._id,
      score: riskScore,
      riskLevel,
      answers: evaluatedAnswers,
      recommendations,
      suggestedModules,
    });

    await User.findByIdAndUpdate(req.user._id, {
      assessmentScore: riskScore,
      assessmentRiskLevel: riskLevel,
    });

    res.status(201).json({ assessment, questions: QUESTIONS.map(({ questionText, options }) => ({ questionText, options })), riskScore, riskLevel, recommendations, suggestedModules });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getMyAssessment = async (req, res) => {
  try {
    const assessment = await Assessment.findOne({ user: req.user._id }).sort('-createdAt');
    if (!assessment) return res.json(null);
    res.json(assessment);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAssessmentAnalytics = async (req, res) => {
  try {
    const assessmentCounts = await Assessment.aggregate([
      {
        $group: {
          _id: '$riskLevel',
          count: { $sum: 1 },
        },
      },
    ]);

    const totals = { High: 0, Medium: 0, Low: 0 };
    assessmentCounts.forEach((item) => {
      totals[item._id] = item.count;
    });

    res.json({ totalHighRiskUsers: totals.High, totalMediumRiskUsers: totals.Medium, totalLowRiskUsers: totals.Low });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { submitAssessment, getMyAssessment, getAssessmentAnalytics, QUESTIONS };
