const mongoose = require('mongoose');

const entrySchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true, trim: true, maxlength: 140 },
    description: { type: String, required: true, maxlength: 2500 },
    category: {
      type: String,
      required: true,
      enum: ['Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'],
      index: true,
    },
    tags: [{ type: String, lowercase: true, trim: true }],
    mediaType: {
      type: String,
      enum: ['image', 'audio', 'video', 'embed', 'link'],
      default: 'link',
    },
    mediaUrl: { type: String, default: '' },
    cloudinaryPublicId: { type: String, default: '' },
    thumbnailUrl: { type: String, default: '' },
    externalProjectUrl: { type: String, default: '' },
    openToCollaborators: { type: Boolean, default: false },
    collaborationNote: { type: String, maxlength: 300, default: '' },
    status: {
      type: String,
      enum: ['draft', 'published', 'hidden'],
      default: 'published',
      index: true,
    },
    voteCount: { type: Number, default: 0, min: 0 },
    applauseCount: { type: Number, default: 0, min: 0 },
    trendingScore: { type: Number, default: 0, index: true },
    commentCount: { type: Number, default: 0, min: 0 },
    viewCount: { type: Number, default: 0, min: 0 },
    isTalentOfTheDay: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

entrySchema.index({ title: 'text', description: 'text', tags: 'text' });
entrySchema.index({ status: 'published', createdAt: -1 });
entrySchema.index({ status: 'published', voteCount: -1 });

module.exports = mongoose.model('Entry', entrySchema);
