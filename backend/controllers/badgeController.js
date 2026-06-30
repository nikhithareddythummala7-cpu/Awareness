const Badge = require('../models/Badge');
const User = require('../models/User');

const createBadge = async (req, res) => {
  try {
    const badge = await Badge.create(req.body);
    res.status(201).json(badge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const updateBadge = async (req, res) => {
  try {
    const badge = await Badge.findOneAndUpdate({ slug: req.params.slug }, req.body, { new: true });
    if (!badge) return res.status(404).json({ message: 'Badge not found.' });
    res.json(badge);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const deleteBadge = async (req, res) => {
  try {
    await Badge.findOneAndDelete({ slug: req.params.slug });
    await User.updateMany({ badges: req.params.slug }, { $pull: { badges: req.params.slug } });
    res.json({ message: 'Badge deleted.' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getAllBadges = async (req, res) => {
  try {
    const badges = await Badge.find().sort('name');
    res.json(badges);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getUserBadges = async (req, res) => {
  try {
    const badges = await Badge.find().sort('name');
    const user = await User.findById(req.user._id).lean();
    const earned = user.badges || [];
    const enriched = badges.map((badge) => ({
      ...badge.toObject(),
      earned: earned.includes(badge.slug),
    }));
    res.json({ badges: enriched, earnedCount: earned.length, challengePoints: user.challengePoints || 0, challengeStreak: user.challengeStreak || 0 });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

const getBadgeStats = async (req, res) => {
  try {
    const badges = await Badge.find().sort('name');
    const badgeStats = await Promise.all(
      badges.map(async (badge) => {
        const count = await User.countDocuments({ badges: badge.slug });
        return { slug: badge.slug, name: badge.name, count };
      })
    );
    res.json({ badgeStats, totalBadges: badges.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { createBadge, updateBadge, deleteBadge, getAllBadges, getUserBadges, getBadgeStats };
