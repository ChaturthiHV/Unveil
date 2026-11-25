const User = require('../models/User');

async function awardBadgeIfMissing(userId, code, label, notifyFn) {
  const user = await User.findById(userId);
  if (!user) return false;
  const alreadyHas = (user.badges || []).some((b) => b.code === code);
  if (alreadyHas) return false;

  user.badges.push({ code, label, awardedAt: new Date() });
  await user.save();

  if (notifyFn) {
    await notifyFn({
      recipient: userId,
      type: 'achievement',
      message: `Achievement unlocked: "${label}"!`,
      link: `/creator/${user.username}`,
    });
  }
  return true;
}

module.exports = { awardBadgeIfMissing };
