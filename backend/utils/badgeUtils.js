const Badge = require('../models/Badge');
const User = require('../models/User');

const DEFAULT_BADGES = [
  {
    slug: 'password-master',
    name: 'Password Master',
    description: 'Complete the Password Security module successfully.',
    category: 'Password Security',
    ruleKey: 'password-master',
  },
  {
    slug: 'phishing-detector',
    name: 'Phishing Detector',
    description: 'Score 80% or higher on the Phishing quiz.',
    category: 'Phishing Awareness',
    ruleKey: 'phishing-detector',
  },
  {
    slug: 'malware-hunter',
    name: 'Malware Hunter',
    description: 'Pass the Malware module assessment with a strong score.',
    category: 'Malware Identification',
    ruleKey: 'malware-hunter',
  },
  {
    slug: 'security-champion',
    name: 'Security Champion',
    description: 'Complete all core CyberShield training modules.',
    category: 'Achievement',
    ruleKey: 'security-champion',
  },
  {
    slug: 'cyber-guardian',
    name: 'Cyber Guardian',
    description: 'Maintain a 30-day learning streak through daily challenges.',
    category: 'Gamification',
    ruleKey: 'cyber-guardian',
  },
];

const ensureDefaultBadge = async (slug) => {
  const existing = await Badge.findOne({ slug });
  if (existing) return existing;
  const data = DEFAULT_BADGES.find((badge) => badge.slug === slug);
  if (!data) return null;
  return await Badge.create(data);
};

const awardBadgeToUser = async (userId, badgeSlug) => {
  try {
    await ensureDefaultBadge(badgeSlug);
    const user = await User.findById(userId);
    if (!user) return false;
    if (!user.badges.includes(badgeSlug)) {
      user.badges.push(badgeSlug);
      await user.save();
      return true;
    }
    return false;
  } catch {
    return false;
  }
};

const syncModuleBadges = async (userId, moduleSlug, percentage) => {
  if (moduleSlug === 'password' && percentage >= 70) {
    await awardBadgeToUser(userId, 'password-master');
  }
  if (moduleSlug === 'phishing' && percentage >= 80) {
    await awardBadgeToUser(userId, 'phishing-detector');
  }
  if (moduleSlug === 'malware' && percentage >= 70) {
    await awardBadgeToUser(userId, 'malware-hunter');
  }
  const user = await User.findById(userId);
  if (user) {
    const completed = new Set(user.completedModules);
    if (['phishing', 'malware', 'password'].every((slug) => completed.has(slug))) {
      await awardBadgeToUser(userId, 'security-champion');
    }
  }
};

module.exports = { awardBadgeToUser, syncModuleBadges, DEFAULT_BADGES, ensureDefaultBadge };
