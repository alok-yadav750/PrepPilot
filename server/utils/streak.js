const StudySession = require('../models/StudySession');
const { startOfDay, addDays, dayKey } = require('./dateUtils');

// Streak = lagatar kitne din kam se kam ek study session complete hua
const computeStreak = async (userId) => {
  const sessions = await StudySession.find({
    user: userId,
    status: 'Completed',
    completedAt: { $ne: null },
  }).select('completedAt');

  const days = new Set(sessions.map((s) => dayKey(s.completedAt)));
  if (days.size === 0) return { current: 0, longest: 0 };

  // Longest streak
  const sorted = [...days].sort();
  let longest = 1;
  let run = 1;
  for (let i = 1; i < sorted.length; i++) {
    const diff = (new Date(sorted[i]) - new Date(sorted[i - 1])) / 86400000;
    run = diff === 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  // Current streak: aaj se peeche gino (aaj nahi padha to kal se)
  const today = startOfDay();
  let cursor = days.has(dayKey(today)) ? today : addDays(today, -1);
  let current = 0;
  while (days.has(dayKey(cursor))) {
    current++;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
};

module.exports = { computeStreak };
