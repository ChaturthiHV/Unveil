const Entry = require('../models/Entry');
const Vote = require('../models/Vote');
const Comment = require('../models/Comment');
const { FeedbackChip, ALLOWED_CHIPS } = require('../models/FeedbackChip');
const Notification = require('../models/Notification');
const { calculateVoteTrendingWeight } = require('../utils/scoring');
const { awardBadgeIfMissing } = require('../utils/badges');
const { recordAuditLog } = require('../utils/audit');

async function recomputeEntryTrending(entryId) {
  const votes = await Vote.find({ entryId });
  const now = new Date();
  const score = votes.reduce((sum, v) => sum + calculateVoteTrendingWeight(v.createdAt, now), 0);
  const entry = await Entry.findByIdAndUpdate(
    entryId,
    { voteCount: votes.length, trendingScore: Number(score.toFixed(4)) },
    { new: true }
  );
  return entry;
}

const toggleVote = async (req, res, next) => {
  try {
    const entryId = req.params.id;
    const entry = await Entry.findById(entryId);
    if (!entry || entry.status !== 'published') {
      return res.status(404).json({ message: 'Published entry not found.' });
    }

    if (String(entry.author) === String(req.user._id)) {
      return res.status(400).json({ message: 'Self-voting is not allowed on UNVEIL.' });
    }

    const recentVotesCount = await Vote.countDocuments({
      userId: req.user._id,
      createdAt: { $gte: new Date(Date.now() - 60 * 1000) },
    });
    if (recentVotesCount >= 12) {
      await recordAuditLog({
        actorId: req.user._id,
        action: 'SUSPICIOUS_VOTING_BURST',
        targetType: 'user',
        targetId: req.user._id,
        details: `${recentVotesCount} votes within 60 seconds`,
      });
    }

    const existingVote = await Vote.findOne({ userId: req.user._id, entryId });
    let voted = false;

    if (existingVote) {
      await existingVote.deleteOne();
      voted = false;
    } else {
      await Vote.create({
        userId: req.user._id,
        entryId,
        weightSnapshot: calculateVoteTrendingWeight(new Date()),
      });
      voted = true;

      if (String(entry.author) !== String(req.user._id)) {
        const notif = await Notification.create({
          recipient: entry.author,
          actor: req.user._id,
          type: 'vote',
          message: `${req.user.fullName} voted for "${entry.title}".`,
          link: `/entries/${entry._id}`,
        });
        const io = req.app.get('io');
        if (io) io.to(`user:${entry.author}`).emit('notification:new', notif);
      }
    }

    const updatedEntry = await recomputeEntryTrending(entryId);
    if (voted && updatedEntry.voteCount >= 10) {
      await awardBadgeIfMissing(updatedEntry.author, 'COMMUNITY_FAVOURITE', 'Community Favourite');
    }

    const io = req.app.get('io');
    if (io) {
      io.emit('vote:updated', {
        entryId: String(entryId),
        voteCount: updatedEntry.voteCount,
        trendingScore: updatedEntry.trendingScore,
      });
    }

    res.json({
      voted,
      voteCount: updatedEntry.voteCount,
      trendingScore: updatedEntry.trendingScore,
    });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate vote request blocked.' });
    }
    next(err);
  }
};

const sendApplause = async (req, res, next) => {
  try {
    const entryId = req.params.id;
    const count = Math.min(10, Math.max(1, Number(req.body.count) || 1));
    const entry = await Entry.findByIdAndUpdate(
      entryId,
      { $inc: { applauseCount: count } },
      { new: true }
    );
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });

    const io = req.app.get('io');
    if (io) {
      io.emit('applause:burst', {
        entryId: String(entryId),
        applauseCount: entry.applauseCount,
        burst: count,
      });
    }

    res.json({ applauseCount: entry.applauseCount });
  } catch (err) {
    next(err);
  }
};

const getComments = async (req, res, next) => {
  try {
    const comments = await Comment.find({ entryId: req.params.id, isHidden: false })
      .sort({ createdAt: 1 })
      .populate('authorId', 'fullName username avatarUrl role');

    const formatted = comments.map((c) => {
      const obj = c.toObject();
      if (obj.isAnonymousFeedback) {
        obj.authorId = { fullName: 'Anonymous Peer', username: 'anonymous', avatarUrl: '' };
      }
      return obj;
    });

    res.json({ comments: formatted });
  } catch (err) {
    next(err);
  }
};

const createComment = async (req, res, next) => {
  try {
    const {
      content,
      parentId = null,
      isAnonymousFeedback = false,
      timestampSec = null,
      feedbackCategory = 'praise',
    } = req.body;
    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });

    const parsedTime =
      timestampSec !== null && timestampSec !== '' && !Number.isNaN(Number(timestampSec))
        ? Math.max(0, Math.round(Number(timestampSec)))
        : null;

    const validCategory = ['praise', 'critique', 'question', 'collab'].includes(feedbackCategory)
      ? feedbackCategory
      : 'praise';

    const comment = await Comment.create({
      entryId: entry._id,
      authorId: req.user._id,
      parentId: parentId || null,
      content,
      timestampSec: parsedTime,
      feedbackCategory: validCategory,
      isAnonymousFeedback: Boolean(isAnonymousFeedback),
    });

    entry.commentCount = await Comment.countDocuments({ entryId: entry._id, isHidden: false });
    await entry.save();

    if (String(entry.author) !== String(req.user._id)) {
      const notif = await Notification.create({
        recipient: entry.author,
        actor: isAnonymousFeedback ? null : req.user._id,
        type: parentId ? 'reply' : 'comment',
        message: isAnonymousFeedback
          ? `Someone left anonymous constructive feedback on "${entry.title}".`
          : `${req.user.fullName} left ${validCategory} feedback on "${entry.title}".`,
        link: `/entries/${entry._id}`,
      });
      const io = req.app.get('io');
      if (io) io.to(`user:${entry.author}`).emit('notification:new', notif);
    }

    const populated = await Comment.findById(comment._id).populate('authorId', 'fullName username avatarUrl role');
    const result = populated.toObject();
    if (result.isAnonymousFeedback) {
      result.authorId = { fullName: 'Anonymous Peer', username: 'anonymous', avatarUrl: '' };
    }

    res.status(201).json({ comment: result, commentCount: entry.commentCount });
  } catch (err) {
    next(err);
  }
};

const updateComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    if (String(comment.authorId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this comment.' });
    }
    comment.content = req.body.content;
    await comment.save();
    res.json({ comment });
  } catch (err) {
    next(err);
  }
};

const deleteComment = async (req, res, next) => {
  try {
    const comment = await Comment.findById(req.params.commentId);
    if (!comment) return res.status(404).json({ message: 'Comment not found.' });
    if (String(comment.authorId) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this comment.' });
    }
    const entryId = comment.entryId;
    await Comment.deleteMany({ $or: [{ _id: comment._id }, { parentId: comment._id }] });
    const count = await Comment.countDocuments({ entryId, isHidden: false });
    await Entry.findByIdAndUpdate(entryId, { commentCount: count });
    res.json({ message: 'Comment removed.', commentCount: count });
  } catch (err) {
    next(err);
  }
};

const submitFeedbackChip = async (req, res, next) => {
  try {
    const { label } = req.body;
    if (!ALLOWED_CHIPS.includes(label)) {
      return res.status(400).json({ message: 'Invalid feedback chip label.', allowedChips: ALLOWED_CHIPS });
    }

    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });

    const existing = await FeedbackChip.findOne({ entryId: entry._id, userId: req.user._id, label });
    if (existing) {
      return res.status(409).json({ message: `You already gave "${label}" feedback on this entry.` });
    }

    await FeedbackChip.create({ entryId: entry._id, userId: req.user._id, label });
    const summary = await getChipSummary(entry._id);
    res.status(201).json({ summary });
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Duplicate feedback chip not allowed.' });
    }
    next(err);
  }
};

async function getChipSummary(entryId) {
  const chips = await FeedbackChip.find({ entryId });
  const counts = {};
  for (const label of ALLOWED_CHIPS) counts[label] = 0;
  for (const c of chips) {
    counts[c.label] = (counts[c.label] || 0) + 1;
  }
  const topChip = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  const assistantNote =
    topChip && topChip[1] > 0
      ? `Community highlights "${topChip[0]}" (${topChip[1]}). Keep building on what resonates while welcoming constructive notes.`
      : 'No quick feedback chips yet — be the first to share constructive encouragement.';

  return { counts, assistantNote, allowedChips: ALLOWED_CHIPS };
}

const getFeedbackSummary = async (req, res, next) => {
  try {
    const summary = await getChipSummary(req.params.id);
    res.json(summary);
  } catch (err) {
    next(err);
  }
};

module.exports = {
  toggleVote,
  sendApplause,
  getComments,
  createComment,
  updateComment,
  deleteComment,
  submitFeedbackChip,
  getFeedbackSummary,
  recomputeEntryTrending,
};
