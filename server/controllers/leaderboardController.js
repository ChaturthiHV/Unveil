const Entry = require('../models/Entry');
const Vote = require('../models/Vote');
const LeaderboardSnapshot = require('../models/LeaderboardSnapshot');
const { calculateVoteTrendingWeight } = require('../utils/scoring');

function getPeriodStartDate(period) {
  const now = new Date();
  if (period === 'weekly') return new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  if (period === 'monthly') return new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  return null;
}

async function computeLiveLeaderboard({ mode = 'trending', category = 'All', period = 'all-time', limit = 20 }) {
  const filter = { status: 'published' };
  if (category && category !== 'All') filter.category = category;

  const since = getPeriodStartDate(period);
  const entries = await Entry.find(filter)
    .limit(100)
    .populate('author', 'fullName username avatarUrl badges');

  const entryIds = entries.map((e) => e._id);
  const votes = await Vote.find({
    entryId: { $in: entryIds },
    ...(since ? { createdAt: { $gte: since } } : {}),
  });

  const votesByEntry = new Map();
  for (const v of votes) {
    const key = String(v.entryId);
    if (!votesByEntry.has(key)) votesByEntry.set(key, []);
    votesByEntry.get(key).push(v);
  }

  const now = new Date();
  const scored = entries.map((e) => {
    const eVotes = votesByEntry.get(String(e._id)) || [];
    const periodVoteCount = since ? eVotes.length : e.voteCount;
    const trending = eVotes.reduce((sum, v) => sum + calculateVoteTrendingWeight(v.createdAt, now), 0);

    return {
      entry: e,
      score: mode === 'trending' ? Number(trending.toFixed(3)) : periodVoteCount,
      voteCount: periodVoteCount,
    };
  });

  scored.sort((a, b) => b.score - a.score || b.voteCount - a.voteCount);
  return scored.slice(0, limit).map((item, idx) => ({
    rank: idx + 1,
    entry: item.entry,
    score: item.score,
    voteCount: item.voteCount,
  }));
}

const getLeaderboard = async (req, res, next) => {
  try {
    const { mode = 'trending', category = 'All', period = 'all-time' } = req.query;
    const rankings = await computeLiveLeaderboard({ mode, category, period, limit: 25 });
    const latestSnapshot = await LeaderboardSnapshot.findOne({ mode, category, period }).sort({ computedAt: -1 });

    res.json({
      mode,
      category,
      period,
      rankings,
      snapshotComputedAt: latestSnapshot?.computedAt || null,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { getLeaderboard, computeLiveLeaderboard };
