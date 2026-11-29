const Task = require('../models/Task');
const Subject = require('../models/Subject');
const asyncHandler = require('../utils/asyncHandler');

const PRIORITY_ORDER = { High: 0, Medium: 1, Low: 2 };

// Agar subject diya hai to wo isi user ka hona chahiye
const assertSubjectOwned = async (req, res, subjectId) => {
  if (!subjectId) return;
  const ok = await Subject.exists({ _id: subjectId, user: req.user._id });
  if (!ok) {
    res.status(400);
    throw new Error('Invalid subject');
  }
};

const findOwned = async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, user: req.user._id }).populate(
    'subject',
    'name color'
  );
  if (!task) {
    res.status(404);
    throw new Error('Task not found');
  }
  return task;
};

// GET /api/tasks?search=&status=&priority=&subject=&sortBy=&order=
exports.getTasks = asyncHandler(async (req, res) => {
  const { search, status, priority, subject, sortBy = 'createdAt', order = 'desc' } = req.query;

  const filter = { user: req.user._id };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (subject) filter.subject = subject;
  if (search) {
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); // regex special chars escape
    filter.$or = [
      { title: { $regex: safe, $options: 'i' } },
      { description: { $regex: safe, $options: 'i' } },
    ];
  }

  const dir = order === 'asc' ? 1 : -1;
  const allowedSort = ['createdAt', 'dueDate', 'title'];
  const sortField = allowedSort.includes(sortBy) ? sortBy : 'createdAt';

  let tasks = await Task.find(filter).populate('subject', 'name color').sort({ [sortField]: dir });

  if (sortBy === 'priority') {
    tasks.sort((a, b) =>
      order === 'asc'
        ? PRIORITY_ORDER[b.priority] - PRIORITY_ORDER[a.priority]
        : PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority]
    );
  }

  res.json({ success: true, count: tasks.length, tasks });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const task = await findOwned(req, res);
  res.json({ success: true, task });
});

// POST /api/tasks
exports.createTask = asyncHandler(async (req, res) => {
  const data = { ...req.body, user: req.user._id };
  await assertSubjectOwned(req, res, data.subject);

  if (data.status === 'Completed') data.completedAt = new Date();

  const created = await Task.create(data);
  const task = await Task.findById(created._id).populate('subject', 'name color');
  res.status(201).json({ success: true, task });
});

// PUT /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const task = await findOwned(req, res);
  const allowed = [
    'title', 'description', 'subject', 'priority', 'dueDate',
    'estimatedMinutes', 'actualMinutes', 'status', 'category',
  ];

  if (req.body.subject) await assertSubjectOwned(req, res, req.body.subject);

  allowed.forEach((field) => {
    if (req.body[field] !== undefined) task[field] = req.body[field];
  });

  // Completion time track karna
  if (task.status === 'Completed' && !task.completedAt) task.completedAt = new Date();
  if (task.status !== 'Completed') task.completedAt = null;

  await task.save();
  const updated = await Task.findById(task._id).populate('subject', 'name color');
  res.json({ success: true, task: updated });
});

// DELETE /api/tasks/:id
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await findOwned(req, res);
  await task.deleteOne();
  res.json({ success: true, message: 'Task deleted' });
});
