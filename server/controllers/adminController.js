const User = require('../models/User');
const Entry = require('../models/Entry');
const Vote = require('../models/Vote');
const Competition = require('../models/Competition');
const Report = require('../models/Report');
const AuditLog = require('../models/AuditLog');
const Category = require('../models/Category');
const { recordAuditLog } = require('../utils/audit');

const getPlatformStats = async (_req, res, next) => {
  try {
    const [totalCreators, publishedEntries, totalVotes, totalCompetitions] = await Promise.all([
      User.countDocuments({ role: { $ne: 'visitor' } }),
      Entry.countDocuments({ status: 'published' }),
      Vote.countDocuments(),
      Competition.countDocuments(),
    ]);

    res.json({
      totalCreators,
      publishedEntries,
      totalVotes,
      totalCompetitions,
    });
  } catch (err) {
    next(err);
  }
};

const getUsers = async (req, res, next) => {
  try {
    const search = String(req.query.search || '').trim();
    const query = search
      ? {
          $or: [
            { fullName: new RegExp(search, 'i') },
            { username: new RegExp(search, 'i') },
            { email: new RegExp(search, 'i') },
          ],
        }
      : {};

    const users = await User.find(query).select('-password').sort({ createdAt: -1 }).limit(100);
    res.json({ users });
  } catch (err) {
    next(err);
  }
};

const updateUserStatusOrRole = async (req, res, next) => {
  try {
    const { role, isSuspended, isFeatured } = req.body;
    const user = await User.findById(req.params.id).select('-password');
    if (!user) return res.status(404).json({ message: 'User not found.' });

    if (role !== undefined) user.role = role;
    if (isSuspended !== undefined) user.isSuspended = Boolean(isSuspended);
    if (isFeatured !== undefined) user.isFeatured = Boolean(isFeatured);
    await user.save();

    await recordAuditLog({
      actorId: req.user._id,
      action: 'UPDATE_USER_MODERATION',
      targetType: 'user',
      targetId: user._id,
      details: JSON.stringify({ role, isSuspended, isFeatured }),
    });

    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const createReport = async (req, res, next) => {
  try {
    const { targetType, targetId, reason } = req.body;
    const report = await Report.create({
      reporterId: req.user._id,
      targetType,
      targetId,
      reason,
    });
    res.status(201).json({ report });
  } catch (err) {
    next(err);
  }
};

const listReports = async (_req, res, next) => {
  try {
    const reports = await Report.find()
      .sort({ createdAt: -1 })
      .populate('reporterId', 'fullName username')
      .limit(100);
    res.json({ reports });
  } catch (err) {
    next(err);
  }
};

const resolveReport = async (req, res, next) => {
  try {
    const { status = 'resolved', resolutionNote = '', hideTarget = false } = req.body;
    const report = await Report.findById(req.params.id);
    if (!report) return res.status(404).json({ message: 'Report not found.' });

    report.status = status;
    report.resolutionNote = resolutionNote;
    report.reviewedBy = req.user._id;
    await report.save();

    if (hideTarget && report.targetType === 'entry') {
      await Entry.findByIdAndUpdate(report.targetId, { status: 'hidden' });
    }

    await recordAuditLog({
      actorId: req.user._id,
      action: 'RESOLVE_REPORT',
      targetType: report.targetType,
      targetId: report.targetId,
      details: `Report ${report._id} -> ${status}; hidden=${hideTarget}`,
    });

    res.json({ report });
  } catch (err) {
    next(err);
  }
};

const toggleEntrySpotlight = async (req, res, next) => {
  try {
    const { isTalentOfTheDay, isFeatured, status } = req.body;
    if (isTalentOfTheDay) {
      await Entry.updateMany({}, { isTalentOfTheDay: false });
    }
    const updates = {};
    if (isTalentOfTheDay !== undefined) updates.isTalentOfTheDay = Boolean(isTalentOfTheDay);
    if (isFeatured !== undefined) updates.isFeatured = Boolean(isFeatured);
    if (status !== undefined) updates.status = status;

    const entry = await Entry.findByIdAndUpdate(req.params.id, updates, { new: true });
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });

    await recordAuditLog({
      actorId: req.user._id,
      action: 'UPDATE_ENTRY_SPOTLIGHT',
      targetType: 'entry',
      targetId: entry._id,
      details: JSON.stringify(updates),
    });

    res.json({ entry });
  } catch (err) {
    next(err);
  }
};

const getAuditLogs = async (_req, res, next) => {
  try {
    const logs = await AuditLog.find()
      .sort({ createdAt: -1 })
      .populate('actorId', 'fullName username role')
      .limit(100);
    res.json({ logs });
  } catch (err) {
    next(err);
  }
};

const listCategories = async (_req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ name: 1 });
    res.json({ categories });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getPlatformStats,
  getUsers,
  updateUserStatusOrRole,
  createReport,
  listReports,
  resolveReport,
  toggleEntrySpotlight,
  getAuditLogs,
  listCategories,
};
