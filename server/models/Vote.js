const mongoose = require('mongoose');

const voteSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', required: true },
    weightSnapshot: { type: Number, default: 1 },
  },
  { timestamps: true }
);

voteSchema.index({ userId: 1, entryId: 1 }, { unique: true });
voteSchema.index({ entryId: 1, createdAt: -1 });

module.exports = mongoose.model('Vote', voteSchema);
