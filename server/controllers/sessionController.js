const StudySession = require('../models/StudySession');
const Subject = require('../models/Subject');
const asyncHandler = require('../utils/asyncHandler');
const { checkAchievements } = require('../utils/achievements');

const POP = ['subject', 'name color'];

const assertSubject = async (req, res, id) => {
  const ok = await Subject.exists({ _id: id, user: req.user._id });
  if (!ok) {
    res.status(400);
    throw new Error('Invalid subject');
  }
};

const findOwned = async (req, res) => {
  const s = await StudySession.findOne({ _id: req.params.id, user: req.user._id }).populate(...POP);
  if (!s) {
    res.status(404);
    throw new Error('Study session not found');
  }
  return s;
};

const applyTimes = (res, obj) => {
  if (obj.plannedStart && obj.plannedEnd) {
    const start = new Date(obj.plannedStart);
    const end = new Date(obj.plannedEnd);
    if (end <= start) {
      res.status(400);
      throw new Error('End time must be after start time');
    }
    obj.plannedMinutes = Math.round((end - start) / 60000);
  }
};

// GET /api/sessions?from=&to=&type=&status=&limit=
exports.getSessions = asyncHandler(async (req, res) => {
  const { from, to, type, status, limit } = req.query;
  const filter = { user: req.user._id };
  if (type) filter.type = type;
  if (status) filter.status = status;
  if (from || to) {
    filter.plannedStart = {};
    if (from) filter.plannedStart.$gte = new Date(from);
    if (to) filter.plannedStart.$lt = new Date(to);
  }

  let q = StudySession.find(filter).populate(...POP).sort(type === 'focus' ? { completedAt: -1 } : { plannedStart: 1 });
  if (limit) q = q.limit(Math.min(parseInt(limit, 10) || 50, 200));
  const sessions = await q;
  res.json({ success: true, count: sessions.length, sessions });
});

// POST /api/sessions
exports.createSession = asyncHandler(async (req, res) => {
  const data = { ...req.body, user: req.user._id };
  await assertSubject(req, res, data.subject);
  applyTimes(res, data);

  if (data.type === 'focus') {
    data.status = 'Completed';
    data.plannedMinutes = data.plannedMinutes || data.actualMinutes || 0;
  }
  if (data.status === 'Completed') {
    data.completedAt = new Date();
    if (!data.actualMinutes) data.actualMinutes = data.plannedMinutes || 0;
  }

  const created = await StudySession.create(data);
  const session = await StudySession.findById(created._id).populate(...POP);
  const newAchievements = await checkAchievements(req.user._id);
  res.status(201).json({ success: true, session, newAchievements });
});

// PUT /api/sessions/:id  (reschedule, complete, edit)
exports.updateSession = asyncHandler(async (req, res) => {
  const session = await findOwned(req, res);
  const fields = ['subject', 'topic', 'plannedStart', 'plannedEnd', 'actualMinutes', 'status', 'notes'];

  if (req.body.subject) await assertSubject(req, res, req.body.subject);
  fields.forEach((f) => {
    if (req.body[f] !== undefined) session[f] = req.body[f];
  });
  applyTimes(res, session);

  if (session.status === 'Completed') {
    if (!session.completedAt) session.completedAt = new Date();
    if (!session.actualMinutes) session.actualMinutes = session.plannedMinutes || 0;
  } else {
    session.completedAt = null;
  }

  await session.save();
  const updated = await StudySession.findById(session._id).populate(...POP);
  const newAchievements = await checkAchievements(req.user._id);
  res.json({ success: true, session: updated, newAchievements });
});

// DELETE /api/sessions/:id
exports.deleteSession = asyncHandler(async (req, res) => {
  const session = await findOwned(req, res);
  await session.deleteOne();
  res.json({ success: true, message: 'Session deleted' });
});
