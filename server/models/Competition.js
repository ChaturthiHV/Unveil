const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema(
  {
    entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry', required: true },
    creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    submittedAt: { type: Date, default: Date.now },
    judgeScores: [
      {
        judgeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        rubricScore: { type: Number, required: true, min: 0, max: 10 },
        notes: { type: String, maxlength: 500, default: '' },
        scoredAt: { type: Date, default: Date.now },
      },
    ],
    judgeAverage: { type: Number, default: 0 },
    voteCountAtScoring: { type: Number, default: 0 },
    finalScore: { type: Number, default: 0 },
    rank: { type: Number, default: null },
  },
  { _id: false }
);

const competitionSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 150 },
    theme: { type: String, required: true, trim: true, maxlength: 150 },
    isWeeklyChallenge: { type: Boolean, default: false },
    category: {
      type: String,
      enum: ['All', 'Music', 'Art', 'Coding', 'Dance', 'Photography', 'Writing', 'Design', 'Other'],
      default: 'All',
    },
    description: { type: String, required: true, maxlength: 2500 },
    rules: { type: String, required: true, maxlength: 2500 },
    eligibility: { type: String, default: 'Open to all UNVEIL creators and student hobbyists.' },
    stage: {
      type: String,
      enum: ['Upcoming', 'Open', 'Judging', 'Completed'],
      default: 'Upcoming',
      index: true,
    },
    registrationDeadline: { type: Date, required: true },
    submissionDeadline: { type: Date, required: true },
    voteWeight: { type: Number, default: 0.4, min: 0, max: 1 },
    judgeWeight: { type: Number, default: 0.6, min: 0, max: 1 },
    judgeMaxScore: { type: Number, default: 10 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    judges: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    registeredUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    submissions: [submissionSchema],
    winners: [
      {
        rank: Number,
        creatorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        entryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Entry' },
        finalScore: Number,
        certificateCode: String,
      },
    ],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Competition', competitionSchema);
