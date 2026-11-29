const Achievement = require('../models/Achievement');
const asyncHandler = require('../utils/asyncHandler');
const { DEFINITIONS, getMetrics, checkAchievements } = require('../utils/achievements');

// GET /api/achievements -> saari achievements, unlocked + progress ke saath
exports.getAchievements = asyncHandler(async (req, res) => {
  await checkAchievements(req.user._id);
  const [metrics, unlocked] = await Promise.all([
    getMetrics(req.user._id),
    Achievement.find({ user: req.user._id }),
  ]);
  const map = new Map(unlocked.map((a) => [a.key, a]));

  const achievements = DEFINITIONS.map((d) => ({
    key: d.key,
    title: d.title,
    description: d.description,
    target: d.target,
    progress: Math.min(metrics[d.metric], d.target),
    unlocked: map.has(d.key),
    unlockedAt: map.get(d.key)?.unlockedAt || null,
  }));
  res.json({ success: true, achievements });
});
