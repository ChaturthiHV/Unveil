const mongoose = require('mongoose');

const ALLOWED_CHIPS = [
  'Great creativity',
  'Excellent presentation',
  'Clear audio',
  'Amazing performance',
  'Innovative idea',
  'Great composition',
  'Well explained',
  'Needs improvement',
];

const feedbackChipSchema = new mongoose.Schema(
  {
    entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    label: { type: String, enum: ALLOWED_CHIPS, required: true },
  },
  { timestamps: true }
);

feedbackChipSchema.index({ entryId: 1, userId: 1, label: 1 }, { unique: true });

module.exports = { FeedbackChip: mongoose.model('FeedbackChip', feedbackChipSchema), ALLOWED_CHIPS };
