const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema(
  {
    entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', required: true, index: true },
    authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    parentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Comment', default: null },
    content: { type: String, required: true, trim: true, maxlength: 1000 },
    timestampSec: { type: Number, default: null, min: 0 },
    feedbackCategory: {
      type: String,
      enum: ['praise', 'critique', 'question', 'collab'],
      default: 'praise',
    },
    isAnonymousFeedback: { type: Boolean, default: false },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true }
);

commentSchema.index({ entryId: 1, createdAt: 1 });

module.exports = mongoose.model('Comment', commentSchema);
