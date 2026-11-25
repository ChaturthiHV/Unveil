const crypto = require('crypto');
const Competition = require('../models/Competition');
const Entry = require('../models/Entry');
const Notification = require('../models/Notification');
const { calculateCompetitionScore } = require('../utils/scoring');
const { awardBadgeIfMissing } = require('../utils/badges');

const listCompetitions = async (req, res, next) => {
  try {
    const { stage } = req.query;
    const filter = stage && stage !== 'All' ? { stage } : {};
    const competitions = await Competition.find(filter)
      .sort({ createdAt: -1 })
      .populate('createdBy', 'fullName username')
      .populate('submissions.entryId', 'title category voteCount mediaUrl')
      .populate('submissions.creatorId', 'fullName username avatarUrl')
      .populate('winners.creatorId', 'fullName username avatarUrl')
      .populate('winners.entryId', 'title category');

    res.json({ competitions });
  } catch (err) {
    next(err);
  }
};

const createCompetition = async (req, res, next) => {
  try {
    const voteWeight = req.body.voteWeight !== undefined ? Number(req.body.voteWeight) : 0.4;
    const judgeWeight = req.body.judgeWeight !== undefined ? Number(req.body.judgeWeight) : 0.6;

    if (Math.abs(voteWeight + judgeWeight - 1) > 0.001) {
      return res.status(400).json({ message: 'Vote weight and judge weight must sum to 1.0.' });
    }

    const competition = await Competition.create({
      ...req.body,
      voteWeight,
      judgeWeight,
      createdBy: req.user._id,
      judges: req.body.judges || [req.user._id],
    });

    res.status(201).json({ competition });
  } catch (err) {
    next(err);
  }
};

const updateCompetition = async (req, res, next) => {
  try {
    const comp = await Competition.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!comp) return res.status(404).json({ message: 'Competition not found.' });
    res.json({ competition: comp });
  } catch (err) {
    next(err);
  }
};

const registerForCompetition = async (req, res, next) => {
  try {
    const comp = await Competition.findById(req.params.id);
    if (!comp) return res.status(404).json({ message: 'Competition not found.' });
    if (comp.stage === 'Completed') {
      return res.status(400).json({ message: 'Registration is closed for completed competitions.' });
    }

    const already = comp.registeredUsers.some((id) => String(id) === String(req.user._id));
    if (!already) {
      comp.registeredUsers.push(req.user._id);
      await comp.save();
    }

    res.json({ registered: true, registeredCount: comp.registeredUsers.length });
  } catch (err) {
    next(err);
  }
};

const submitEntryToCompetition = async (req, res, next) => {
  try {
    const { entryId } = req.body;
    const comp = await Competition.findById(req.params.id);
    if (!comp) return res.status(404).json({ message: 'Competition not found.' });
    if (!['Upcoming', 'Open'].includes(comp.stage)) {
      return res.status(400).json({ message: 'Submissions are no longer open for this competition.' });
    }

    const entry = await Entry.findById(entryId);
    if (!entry || entry.status !== 'published') {
      return res.status(404).json({ message: 'Published entry not found.' });
    }
    if (String(entry.author) !== String(req.user._id)) {
      return res.status(403).json({ message: 'You can only submit your own entry.' });
    }
    if (comp.category !== 'All' && entry.category !== comp.category) {
      return res.status(400).json({ message: `This competition only accepts ${comp.category} entries.` });
    }

    const exists = comp.submissions.some((s) => String(s.entryId) === String(entryId));
    if (exists) {
      return res.status(409).json({ message: 'This entry is already submitted to the competition.' });
    }

    if (!comp.registeredUsers.some((id) => String(id) === String(req.user._id))) {
      comp.registeredUsers.push(req.user._id);
    }

    comp.submissions.push({
      entryId: entry._id,
      creatorId: req.user._id,
    });
    await comp.save();

    res.status(201).json({ competition: comp });
  } catch (err) {
    next(err);
  }
};

const scoreSubmission = async (req, res, next) => {
  try {
    const { entryId, rubricScore, notes = '' } = req.body;
    const comp = await Competition.findById(req.params.id);
    if (!comp) return res.status(404).json({ message: 'Competition not found.' });

    const sub = comp.submissions.find((s) => String(s.entryId) === String(entryId));
    if (!sub) return res.status(404).json({ message: 'Submission not found in competition.' });

    const numericScore = Number(rubricScore);
    if (Number.isNaN(numericScore) || numericScore < 0 || numericScore > comp.judgeMaxScore) {
      return res.status(400).json({ message: `Score must be between 0 and ${comp.judgeMaxScore}.` });
    }

    const existingIdx = sub.judgeScores.findIndex((js) => String(js.judgeId) === String(req.user._id));
    if (existingIdx >= 0) {
      sub.judgeScores[existingIdx].rubricScore = numericScore;
      sub.judgeScores[existingIdx].notes = notes;
      sub.judgeScores[existingIdx].scoredAt = new Date();
    } else {
      sub.judgeScores.push({
        judgeId: req.user._id,
        rubricScore: numericScore,
        notes,
      });
    }

    const avg =
      sub.judgeScores.reduce((acc, js) => acc + js.rubricScore, 0) / sub.judgeScores.length;
    sub.judgeAverage = Number(avg.toFixed(2));

    await comp.save();
    res.json({ competition: comp });
  } catch (err) {
    next(err);
  }
};

const finalizeCompetition = async (req, res, next) => {
  try {
    const comp = await Competition.findById(req.params.id);
    if (!comp) return res.status(404).json({ message: 'Competition not found.' });

    const entryIds = comp.submissions.map((s) => s.entryId);
    const entries = await Entry.find({ _id: { $in: entryIds } });
    const entryMap = new Map(entries.map((e) => [String(e._id), e]));

    const totalVotes = comp.submissions.reduce(
      (sum, s) => sum + (entryMap.get(String(s.entryId))?.voteCount || 0),
      0
    );

    for (const sub of comp.submissions) {
      const e = entryMap.get(String(sub.entryId));
      const voteCount = e?.voteCount || 0;
      sub.voteCountAtScoring = voteCount;
      const calc = calculateCompetitionScore({
        entryVotes: voteCount,
        totalCompetitionVotes: totalVotes,
        judgeAverageRaw: sub.judgeAverage,
        judgeMaxScore: comp.judgeMaxScore,
        voteWeight: comp.voteWeight,
        judgeWeight: comp.judgeWeight,
      });
      sub.finalScore = calc.finalScore;
    }

    comp.submissions.sort((a, b) => b.finalScore - a.finalScore);
    comp.submissions.forEach((sub, idx) => {
      sub.rank = idx + 1;
    });

    comp.winners = comp.submissions.slice(0, 3).map((sub, idx) => ({
      rank: idx + 1,
      creatorId: sub.creatorId,
      entryId: sub.entryId,
      finalScore: sub.finalScore,
      certificateCode: `UNVEIL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`,
    }));

    comp.stage = 'Completed';
    await comp.save();

    for (const w of comp.winners) {
      await awardBadgeIfMissing(w.creatorId, 'COMPETITION_WINNER', 'Competition Winner');
      const notif = await Notification.create({
        recipient: w.creatorId,
        type: 'competition_result',
        message: `Rank #${w.rank} in "${comp.title}"! Certificate: ${w.certificateCode}`,
        link: '/competitions',
      });
      const io = req.app.get('io');
      if (io) io.to(`user:${w.creatorId}`).emit('notification:new', notif);
    }

    res.json({ competition: comp });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  listCompetitions,
  createCompetition,
  updateCompetition,
  registerForCompetition,
  submitEntryToCompetition,
  scoreSubmission,
  finalizeCompetition,
};
