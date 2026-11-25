const cron = require('node-cron');
const LeaderboardSnapshot = require('../models/LeaderboardSnapshot');
const { computeLiveLeaderboard } = require('../controllers/leaderboardController');

const CATEGORIES = ['All', 'Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'];
const PERIODS = ['weekly', 'monthly', 'all-time'];
const MODES = ['trending', 'top'];

async function runRankingSnapshotJob() {
  for (const mode of MODES) {
    for (const period of PERIODS) {
      for (const category of CATEGORIES) {
        const rankings = await computeLiveLeaderboard({ mode, category, period, limit: 25 });
        await LeaderboardSnapshot.create({
          mode,
          category,
          period,
          computedAt: new Date(),
          entries: rankings.map((r) => ({
            rank: r.rank,
            entryId: r.entry._id,
            authorId: r.entry.author?._id || r.entry.author,
            score: r.score,
            voteCount: r.voteCount,
          })),
        });
      }
    }
  }
}

function startRankingCron() {
  // Run every 30 minutes
  cron.schedule('*/30 * * * *', async () => {
    try {
      await runRankingSnapshotJob();
    } catch (err) {
      console.error('Ranking snapshot job error:', err.message);
    }
  });
}

module.exports = { startRankingCron, runRankingSnapshotJob };
