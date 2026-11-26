const Entry = require('../models/Entry');
const User = require('../models/User');
const { awardBadgeIfMissing } = require('../utils/badges');

const inferMediaType = (mimetype, externalUrl) => {
  if (mimetype) {
    if (mimetype.startsWith('image/')) return 'image';
    if (mimetype.startsWith('audio/')) return 'audio';
    if (mimetype.startsWith('video/')) return 'video';
  }
  if (
    externalUrl &&
    (externalUrl.includes('youtube.com') ||
      externalUrl.includes('youtu.be') ||
      externalUrl.includes('vimeo.com'))
  ) {
    return 'embed';
  }
  return 'link';
};

const resolveUploadedUrl = (req, uploadedFile) => {
  if (!uploadedFile) return '';
  if (uploadedFile.path && /^https?:\/\//i.test(uploadedFile.path)) {
    return uploadedFile.path;
  }
  if (uploadedFile.filename) {
    const base = `${req.protocol}://${req.get('host')}`;
    return `${base}/uploads/${uploadedFile.filename}`;
  }
  return '';
};

const createEntry = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      tags,
      externalProjectUrl,
      status = 'published',
      openToCollaborators = false,
      collaborationNote = '',
    } = req.body;
    const uploadedFile = req.file;

    const mediaUrl = resolveUploadedUrl(req, uploadedFile) || req.body.mediaUrl || '';
    const cloudinaryPublicId = uploadedFile?.filename || '';
    const mediaType = inferMediaType(uploadedFile?.mimetype, externalProjectUrl || mediaUrl);

    const parsedTags = Array.isArray(tags)
      ? tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean)
      : String(tags || '')
          .split(',')
          .map((t) => t.toLowerCase().trim())
          .filter(Boolean);

    const entry = await Entry.create({
      author: req.user._id,
      title,
      description,
      category,
      tags: parsedTags,
      mediaType,
      mediaUrl,
      cloudinaryPublicId,
      thumbnailUrl: mediaType === 'image' ? mediaUrl : req.body.thumbnailUrl || '',
      externalProjectUrl: externalProjectUrl || '',
      openToCollaborators: openToCollaborators === true || openToCollaborators === 'true',
      collaborationNote: String(collaborationNote || '').trim(),
      status: ['draft', 'published'].includes(status) ? status : 'published',
    });

    if (entry.status === 'published') {
      await awardBadgeIfMissing(req.user._id, 'FIRST_ENTRY', 'First Spotlight Entry');
    }

    const populated = await Entry.findById(entry._id).populate('author', 'fullName username avatarUrl role');
    res.status(201).json({ entry: populated });
  } catch (err) {
    next(err);
  }
};

const listEntries = async (req, res, next) => {
  try {
    const {
      type = 'all',
      category,
      search,
      sort = 'newest',
      followingOnly = 'false',
      collaboratorsOnly = 'false',
      page = 1,
      limit = 12,
    } = req.query;

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
    const filter = { status: 'published' };

    if (category && category !== 'All') {
      filter.category = category;
    }

    if (collaboratorsOnly === 'true') {
      filter.openToCollaborators = true;
    }

    if (followingOnly === 'true' && req.user) {
      filter.author = { $in: req.user.following || [] };
    }

    if (type === 'new') {
      const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);
      filter.createdAt = { $gte: fourteenDaysAgo };
      filter.voteCount = { $lte: 10 };
    } else if (type === 'hidden') {
      filter.voteCount = { $lte: 5 };
    } else if (type === 'totd') {
      filter.isTalentOfTheDay = true;
    }

    if (search && String(search).trim()) {
      const term = String(search).trim();
      const matchingUsers = await User.find({
        $or: [
          { username: new RegExp(term, 'i') },
          { fullName: new RegExp(term, 'i') },
        ],
      }).select('_id');
      const authorIds = matchingUsers.map((u) => u._id);

      filter.$or = [
        { title: new RegExp(term, 'i') },
        { description: new RegExp(term, 'i') },
        { tags: new RegExp(term, 'i') },
        { author: { $in: authorIds } },
      ];
    }

    let sortSpec = { createdAt: -1 };
    if (type === 'trending' || sort === 'trending') {
      sortSpec = { trendingScore: -1, createdAt: -1 };
    } else if (type === 'top' || sort === 'top') {
      sortSpec = { voteCount: -1, createdAt: -1 };
    } else if (sort === 'newest') {
      sortSpec = { createdAt: -1 };
    }

    const total = await Entry.countDocuments(filter);
    let entries = await Entry.find(filter)
      .sort(sortSpec)
      .skip((pageNum - 1) * limitNum)
      .limit(limitNum)
      .populate('author', 'fullName username avatarUrl badges isFeatured');

    if (type === 'hidden' && entries.length > 1) {
      const spaced = [];
      const remaining = [...entries];
      while (remaining.length) {
        const idx = remaining.findIndex(
          (item) => !spaced.length || String(item.author?._id) !== String(spaced[spaced.length - 1].author?._id)
        );
        const pickIdx = idx >= 0 ? idx : 0;
        spaced.push(remaining.splice(pickIdx, 1)[0]);
      }
      entries = spaced;
    }

    res.json({
      entries,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.ceil(total / limitNum) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
};

const getEntryById = async (req, res, next) => {
  try {
    const entry = await Entry.findById(req.params.id).populate(
      'author',
      'fullName username avatarUrl bio skills badges'
    );
    if (!entry || (entry.status === 'hidden' && req.user?.role !== 'admin')) {
      return res.status(404).json({ message: 'Entry not found.' });
    }

    entry.viewCount = (entry.viewCount || 0) + 1;
    await entry.save();

    res.json({ entry });
  } catch (err) {
    next(err);
  }
};

const updateEntry = async (req, res, next) => {
  try {
    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });
    if (String(entry.author) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this entry.' });
    }

    const updatable = [
      'title',
      'description',
      'category',
      'tags',
      'externalProjectUrl',
      'status',
      'openToCollaborators',
      'collaborationNote',
    ];
    for (const key of updatable) {
      if (req.body[key] !== undefined) {
        if (key === 'tags') {
          entry.tags = Array.isArray(req.body.tags)
            ? req.body.tags.map((t) => String(t).toLowerCase().trim()).filter(Boolean)
            : String(req.body.tags).split(',').map((t) => t.toLowerCase().trim()).filter(Boolean);
        } else {
          entry[key] = req.body[key];
        }
      }
    }

    await entry.save();
    res.json({ entry });
  } catch (err) {
    next(err);
  }
};

const deleteEntry = async (req, res, next) => {
  try {
    const entry = await Entry.findById(req.params.id);
    if (!entry) return res.status(404).json({ message: 'Entry not found.' });
    if (String(entry.author) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this entry.' });
    }

    await entry.deleteOne();
    res.json({ message: 'Entry deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

module.exports = { createEntry, listEntries, getEntryById, updateEntry, deleteEntry };
