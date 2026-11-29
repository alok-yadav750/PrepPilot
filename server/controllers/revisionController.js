const Revision = require('../models/Revision');
const Subject = require('../models/Subject');
const asyncHandler = require('../utils/asyncHandler');
const { checkAchievements } = require('../utils/achievements');
const { addDays } = require('../utils/dateUtils');

const POP = ['subject', 'name color'];

const findOwned = async (req, res) => {
  const r = await Revision.findOne({ _id: req.params.id, user: req.user._id }).populate(...POP);
  if (!r) {
    res.status(404);
    throw new Error('Revision not found');
  }
  return r;
};

// GET /api/revisions?filter=due|upcoming|mastered|all
exports.getRevisions = asyncHandler(async (req, res) => {
  const { filter = 'all' } = req.query;
  const endOfToday = new Date();
  endOfToday.setHours(23, 59, 59, 999);

  const q = { user: req.user._id };
  if (filter === 'due') Object.assign(q, { status: 'Active', nextRevisionDate: { $lte: endOfToday } });
  if (filter === 'upcoming') Object.assign(q, { status: 'Active', nextRevisionDate: { $gt: endOfToday } });
  if (filter === 'mastered') q.status = 'Mastered';

  const revisions = await Revision.find(q).populate(...POP).sort({ nextRevisionDate: 1 });
  res.json({ success: true, count: revisions.length, revisions });
});

// POST /api/revisions  -> topic add karo, pehli revision date auto set hoti hai
exports.createRevision = asyncHandler(async (req, res) => {
  const { subject, topic, studiedOn } = req.body;
  const owned = await Subject.exists({ _id: subject, user: req.user._id });
  if (!owned) {
    res.status(400);
    throw new Error('Invalid subject');
  }

  const studied = studiedOn ? new Date(studiedOn) : new Date();
  const intervals = req.user.revisionIntervals?.length ? req.user.revisionIntervals : [1, 3, 7, 14, 30];

  const created = await Revision.create({
    user: req.user._id,
    subject,
    topic,
    studiedOn: studied,
    stage: 0,
    nextRevisionDate: addDays(studied, intervals[0]),
  });
  const revision = await Revision.findById(created._id).populate(...POP);
  res.status(201).json({ success: true, revision });
});

// POST /api/revisions/:id/complete
exports.completeRevision = asyncHandler(async (req, res) => {
  const revision = await findOwned(req, res);
  if (revision.status === 'Mastered') {
    res.status(400);
    throw new Error('This topic is already mastered');
  }
  const intervals = req.user.revisionIntervals?.length ? req.user.revisionIntervals : [1, 3, 7, 14, 30];

  revision.history.push({ stage: revision.stage, completedAt: new Date() });
  revision.stage += 1;

  if (revision.stage >= intervals.length) {
    revision.status = 'Mastered'; // saare intervals complete
  } else {
    revision.nextRevisionDate = addDays(new Date(), intervals[revision.stage]);
  }

  await revision.save();
  const newAchievements = await checkAchievements(req.user._id);
  res.json({ success: true, revision, newAchievements });
});

// POST /api/revisions/:id/postpone   body: { days }
exports.postponeRevision = asyncHandler(async (req, res) => {
  const revision = await findOwned(req, res);
  const days = parseInt(req.body.days, 10) || 1;
  const base = revision.nextRevisionDate > new Date() ? revision.nextRevisionDate : new Date();
  revision.nextRevisionDate = addDays(base, days);
  revision.postponeCount += 1;
  await revision.save();
  res.json({ success: true, revision });
});

// DELETE /api/revisions/:id
exports.deleteRevision = asyncHandler(async (req, res) => {
  const revision = await findOwned(req, res);
  await revision.deleteOne();
  res.json({ success: true, message: 'Revision deleted' });
});
