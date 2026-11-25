const mongoose = require('mongoose');

const leaderboardSnapshotSchema = new mongoose.Schema(
  {
    mode: { type: String, enum: ['trending', 'top'], required: true },
    category: { type: String, required: true },
    period: { type: String, enum: ['weekly', 'monthly', 'all-time'], required: true },
    computedAt: { type: Date, default: Date.now, index: true },
    entries: [
      {
        rank: Number,
        entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry' },
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        score: Number,
        voteCount: Number,
      },
    ],
  },
  { timestamps: true }
);

leaderboardSnapshotSchema.index({ mode: 1, category: 1, period: 1, computedAt: -1 });

module.exports = mongoose.model('LeaderboardSnapshot', leaderboardSnapshotSchema);
