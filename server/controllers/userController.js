const User = require('../models/User');
const Entry = require('../models/Entry');
const Notification = require('../models/Notification');

const updateMe = async (req, res, next) => {
  try {
    const allowed = ['fullName', 'bio', 'skills', 'interests', 'portfolioLinks', 'avatarUrl', 'coverUrl', 'pinnedEntries'];
    const updates = {};
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    if (req.files?.avatar?.[0]?.path) {
      updates.avatarUrl = req.files.avatar[0].path;
    }
    if (req.files?.cover?.[0]?.path) {
      updates.coverUrl = req.files.cover[0].path;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true,
      runValidators: true,
    }).select('-password');

    res.json({ user });
  } catch (err) {
    next(err);
  }
};

const getPublicCreatorProfile = async (req, res, next) => {
  try {
    const username = String(req.params.username).toLowerCase().trim();
    const creator = await User.findOne({ username })
      .select('-password -email -resetPasswordTokenHash -resetPasswordExpiresAt')
      .populate('pinnedEntries');

    if (!creator) {
      return res.status(404).json({ message: 'Creator profile not found.' });
    }

    const entries = await Entry.find({ author: creator._id, status: 'published' }).sort({ createdAt: -1 });
    const totalVotes = entries.reduce((sum, e) => sum + (e.voteCount || 0), 0);

    res.json({
      creator,
      entries,
      stats: {
        publishedCount: entries.length,
        totalVotes,
        followersCount: (creator.followers || []).length,
        followingCount: (creator.following || []).length,
      },
    });
  } catch (err) {
    next(err);
  }
};

const toggleFollow = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    if (String(targetId) === String(req.user._id)) {
      return res.status(400).json({ message: 'You cannot follow yourself.' });
    }

    const targetUser = await User.findById(targetId);
    if (!targetUser) {
      return res.status(404).json({ message: 'Creator not found.' });
    }

    const currentUser = await User.findById(req.user._id);
    const alreadyFollowing = currentUser.following.some((id) => String(id) === String(targetId));

    if (alreadyFollowing) {
      currentUser.following = currentUser.following.filter((id) => String(id) !== String(targetId));
      targetUser.followers = targetUser.followers.filter((id) => String(id) !== String(req.user._id));
    } else {
      currentUser.following.push(targetId);
      targetUser.followers.push(req.user._id);

      const notif = await Notification.create({
        recipient: targetUser._id,
        actor: req.user._id,
        type: 'follow',
        message: `${req.user.fullName} (@${req.user.username}) started following you.`,
        link: `/creator/${req.user.username}`,
      });

      const io = req.app.get('io');
      if (io) {
        io.to(`user:${targetUser._id}`).emit('notification:new', notif);
      }
    }

    await currentUser.save();
    await targetUser.save();

    res.json({
      following: !alreadyFollowing,
      followersCount: targetUser.followers.length,
    });
  } catch (err) {
    next(err);
  }
};

const toggleSaveEntry = async (req, res, next) => {
  try {
    const entryId = req.params.entryId;
    const user = await User.findById(req.user._id);
    const exists = user.savedEntries.some((id) => String(id) === String(entryId));
    if (exists) {
      user.savedEntries = user.savedEntries.filter((id) => String(id) !== String(entryId));
    } else {
      user.savedEntries.push(entryId);
    }
    await user.save();
    res.json({ saved: !exists, savedEntries: user.savedEntries });
  } catch (err) {
    next(err);
  }
};

const getDashboardStats = async (req, res, next) => {
  try {
    const entries = await Entry.find({ author: req.user._id });
    const published = entries.filter((e) => e.status === 'published');
    const drafts = entries.filter((e) => e.status === 'draft');
    const totalVotes = entries.reduce((acc, e) => acc + (e.voteCount || 0), 0);
    const totalComments = entries.reduce((acc, e) => acc + (e.commentCount || 0), 0);
    const totalViews = entries.reduce((acc, e) => acc + (e.viewCount || 0), 0);

    const profileFields = [
      req.user.fullName,
      req.user.bio,
      req.user.skills?.length,
      req.user.interests?.length,
      req.user.avatarUrl,
    ];
    const completed = profileFields.filter(Boolean).length;
    const profileCompletion = Math.round((completed / profileFields.length) * 100);

    res.json({
      profileCompletion,
      totalEntries: entries.length,
      publishedCount: published.length,
      draftsCount: drafts.length,
      totalVotes,
      totalComments,
      totalViews,
      followersCount: (req.user.followers || []).length,
      badgesCount: (req.user.badges || []).length,
      entries,
    });
  } catch (err) {
    next(err);
  }
};

module.exports = { updateMe, getPublicCreatorProfile, toggleFollow, toggleSaveEntry, getDashboardStats };
