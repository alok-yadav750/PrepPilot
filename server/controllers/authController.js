const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');
const generateToken = require('../utils/generateToken');

const userPayload = (u) => ({
  id: u._id,
  name: u.name,
  email: u.email,
  theme: u.theme,
  dailyGoalHours: u.dailyGoalHours,
  revisionIntervals: u.revisionIntervals,
});

// POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.findOne({ email: email.toLowerCase() });
  if (exists) {
    res.status(409);
    throw new Error('Email already registered');
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({ success: true, token: generateToken(user._id), user: userPayload(user) });
});

// POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  res.json({ success: true, token: generateToken(user._id), user: userPayload(user) });
});

// GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, user: userPayload(req.user) });
});

// PUT /api/auth/me  (profile + settings update)
exports.updateMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id).select('+password');
  const { name, theme, dailyGoalHours, revisionIntervals, currentPassword, newPassword } = req.body;

  if (name !== undefined) user.name = name;
  if (theme !== undefined) user.theme = theme;
  if (dailyGoalHours !== undefined) user.dailyGoalHours = dailyGoalHours;
  if (revisionIntervals !== undefined) user.revisionIntervals = revisionIntervals;

  if (newPassword) {
    if (!currentPassword || !(await user.matchPassword(currentPassword))) {
      res.status(400);
      throw new Error('Current password is incorrect');
    }
    user.password = newPassword;
  }

  await user.save();
  res.json({ success: true, user: userPayload(user) });
});
