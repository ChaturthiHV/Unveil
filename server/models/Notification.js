const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema(
  {
    recipient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: {
      type: String,
      enum: ['vote', 'comment', 'reply', 'follow', 'achievement', 'competition_deadline', 'competition_result'],
      required: true,
    },
    message: { type: String, required: true, maxlength: 300 },
    link: { type: String, default: '/' },
    isRead: { type: Boolean, default: false, index: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notification', notificationSchema);
