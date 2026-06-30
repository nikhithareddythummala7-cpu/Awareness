const Challenge = require('../models/Challenge');
const ChallengeAttempt = require('../models/ChallengeAttempt');
const User = require('../models/User');
const { awardBadgeToUser } = require('../utils/badgeUtils');

const getStartOfDay = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

const createChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.create(req.body);
    res.status(201).json(challenge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateChallenge = async (req, res) => {
  try {
    const challenge = await Challenge.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!challenge) return res.status(404).json({ message: 'Challenge not found.' });
    res.json(challenge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteChallenge = async (req, res) => {
  try {
    await Challenge.findByIdAndDelete(req.params.id);
    res.json({ message: 'Challenge deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAdminChallenges = async (req, res) => {
  try {
    const challenges = await Challenge.find().sort('-publishedAt');
    res.json(challenges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getTodayChallenge = async (req, res) => {
  try {
    const today = getStartOfDay(new Date());
    let challenge = await Challenge.findOne({ active: true, publishedAt: { $gte: today } }).sort('publishedAt');
    if (!challenge) {
      challenge = await Challenge.findOne({ active: true }).sort('-publishedAt');
    }
    if (!challenge) return res.status(404).json({ message: 'No daily challenge available.' });
    res.json(challenge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const submitChallenge = async (req, res) => {
  try {
    const { challengeId, selectedOption } = req.body;
    const challenge = await Challenge.findById(challengeId);
    if (!challenge || !challenge.active) return res.status(404).json({ message: 'Challenge not found.' });

    const startOfToday = getStartOfDay(new Date());
    const existingAttempt = await ChallengeAttempt.findOne({
      user: req.user._id,
      challenge: challenge._id,
      attemptedAt: { $gte: startOfToday },
    });
    if (existingAttempt) {
      return res.status(400).json({ message: 'You have already attempted today\'s challenge.' });
    }

    const correct = challenge.correctOption === selectedOption;
    const pointsEarned = correct ? challenge.points : 0;

    const attempt = await ChallengeAttempt.create({
      user: req.user._id,
      challenge: challenge._id,
      selectedOption,
      correct,
      pointsEarned,
    });

    const user = await User.findById(req.user._id);
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const lastChallengeDate = user.lastChallengeDate ? getStartOfDay(user.lastChallengeDate) : null;
    const willContinueStreak = correct && lastChallengeDate && lastChallengeDate.getTime() === getStartOfDay(yesterday).getTime();

    if (correct) {
      user.challengePoints += pointsEarned;
      user.challengeStreak = willContinueStreak ? user.challengeStreak + 1 : 1;
      user.lastChallengeDate = new Date();
    } else {
      user.challengeStreak = 0;
      user.lastChallengeDate = new Date();
    }

    if (user.challengeStreak >= 30) {
      await awardBadgeToUser(user._id, 'cyber-guardian');
    }

    await user.save();

    res.status(201).json({ attempt, streak: user.challengeStreak, challengePoints: user.challengePoints });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getLeaderboard = async (req, res) => {
  try {
    const now = new Date();
    const dailySince = new Date(now);
    dailySince.setDate(now.getDate() - 1);
    const weeklySince = new Date(now);
    weeklySince.setDate(now.getDate() - 7);
    const monthlySince = new Date(now);
    monthlySince.setDate(now.getDate() - 30);

    const aggregateLeaderboard = async (since) => {
      const results = await ChallengeAttempt.aggregate([
        { $match: { correct: true, attemptedAt: { $gte: since } } },
        {
          $group: {
            _id: '$user',
            points: { $sum: '$pointsEarned' },
          },
        },
        { $sort: { points: -1 } },
        { $limit: 10 },
        {
          $lookup: {
            from: 'users',
            localField: '_id',
            foreignField: '_id',
            as: 'user',
          },
        },
        { $unwind: '$user' },
        {
          $project: {
            _id: '$user._id',
            name: '$user.name',
            email: '$user.email',
            points: 1,
          },
        },
      ]);
      return results;
    };

    const daily = await aggregateLeaderboard(dailySince);
    const weekly = await aggregateLeaderboard(weeklySince);
    const monthly = await aggregateLeaderboard(monthlySince);

    res.json({ daily, weekly, monthly });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getChallengeStats = async (req, res) => {
  try {
    const totalChallenges = await Challenge.countDocuments();
    const totalAttempts = await ChallengeAttempt.countDocuments();
    const totalCorrect = await ChallengeAttempt.countDocuments({ correct: true });
    const activeChallenges = await Challenge.countDocuments({ active: true });

    res.json({ totalChallenges, totalAttempts, totalCorrect, activeChallenges });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUserChallengeHistory = async (req, res) => {
  try {
    const attempts = await ChallengeAttempt.find({ user: req.user._id })
      .populate('challenge', 'title type')
      .sort('-attemptedAt');
    res.json(attempts);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = {
  createChallenge,
  updateChallenge,
  deleteChallenge,
  getAdminChallenges,
  getTodayChallenge,
  submitChallenge,
  getLeaderboard,
  getChallengeStats,
  getUserChallengeHistory,
};
