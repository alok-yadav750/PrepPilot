const Subject = require('../models/Subject');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// Helper: subject tabhi milega jab wo isi user ka ho (ownership check)
const findOwned = async (req, res) => {
  const subject = await Subject.findOne({ _id: req.params.id, user: req.user._id });
  if (!subject) {
    res.status(404);
    throw new Error('Subject not found');
  }
  return subject;
};

// GET /api/subjects
exports.getSubjects = asyncHandler(async (req, res) => {
  const subjects = await Subject.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json({ success: true, count: subjects.length, subjects });
});

// GET /api/subjects/:id
exports.getSubject = asyncHandler(async (req, res) => {
  const subject = await findOwned(req, res);
  res.json({ success: true, subject });
});

// POST /api/subjects
exports.createSubject = asyncHandler(async (req, res) => {
  const { name, color } = req.body;
  const subject = await Subject.create({ user: req.user._id, name, color });
  res.status(201).json({ success: true, subject });
});

// PUT /api/subjects/:id
exports.updateSubject = asyncHandler(async (req, res) => {
  const subject = await findOwned(req, res);
  if (req.body.name !== undefined) subject.name = req.body.name;
  if (req.body.color !== undefined) subject.color = req.body.color;
  await subject.save();
  res.json({ success: true, subject });
});

// DELETE /api/subjects/:id
exports.deleteSubject = asyncHandler(async (req, res) => {
  const subject = await findOwned(req, res);
  // Is subject ke tasks delete nahi karte, bas unka subject khaali kar dete hain
  await Task.updateMany({ user: req.user._id, subject: subject._id }, { subject: null });
  await subject.deleteOne();
  res.json({ success: true, message: 'Subject deleted' });
});

// POST /api/subjects/:id/topics
exports.addTopic = asyncHandler(async (req, res) => {
  const subject = await findOwned(req, res);
  subject.topics.push({ name: req.body.name });
  await subject.save();
  res.status(201).json({ success: true, subject });
});

// PATCH /api/subjects/:id/topics/:topicId   body: { name?, completed? }
exports.updateTopic = asyncHandler(async (req, res) => {
  const subject = await findOwned(req, res);
  const topic = subject.topics.id(req.params.topicId);
  if (!topic) {
    res.status(404);
    throw new Error('Topic not found');
  }
  if (req.body.name !== undefined) topic.name = req.body.name;
  if (req.body.completed !== undefined) topic.completed = req.body.completed;
  await subject.save();
  res.json({ success: true, subject });
});

// DELETE /api/subjects/:id/topics/:topicId
exports.deleteTopic = asyncHandler(async (req, res) => {
  const subject = await findOwned(req, res);
  const topic = subject.topics.id(req.params.topicId);
  if (!topic) {
    res.status(404);
    throw new Error('Topic not found');
  }
  topic.deleteOne();
  await subject.save();
  res.json({ success: true, subject });
});
