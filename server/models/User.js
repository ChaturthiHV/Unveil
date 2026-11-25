const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[a-z0-9_]{3,24}$/, 'Username must be 3-24 lowercase letters, numbers, or underscores'],
    },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 8, select: false },
    role: {
      type: String,
      enum: ['visitor', 'creator', 'judge', 'organizer', 'admin'],
      default: 'creator',
    },
    bio: { type: String, maxlength: 500, default: '' },
    skills: [{ type: String, trim: true }],
    interests: [{ type: String, trim: true }],
    portfolioLinks: {
      github: { type: String, default: '' },
      linkedin: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    avatarUrl: { type: String, default: '' },
    coverUrl: { type: String, default: '' },
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    savedEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Entry' }],
    pinnedEntries: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Entry' }],
    badges: [
      {
        code: String,
        label: String,
        awardedAt: { type: Date, default: Date.now },
      },
    ],
    isFeatured: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
    isEmailVerified: { type: Boolean, default: false },
    resetPasswordTokenHash: String,
    resetPasswordExpiresAt: Date,
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
