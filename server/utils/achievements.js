const Achievement = require('../models/Achievement');
const Task = require('../models/Task');
const StudySession = require('../models/StudySession');
const Revision = require('../models/Revision');
const { computeStreak } = require('./streak');

const DEFINITIONS = [
  { key: 'FIRST_TASK', title: 'First Step', description: 'Complete your first task', metric: 'completedTasks', target: 1 },
  { key: 'TASKS_10', title: 'Task Crusher', description: 'Complete 10 tasks', metric: 'completedTasks', target: 10 },
  { key: 'FIRST_SESSION', title: 'Study Starter', description: 'Complete your first study session', metric: 'completedSessions', target: 1 },
  { key: 'SESSIONS_10', title: 'Consistent Learner', description: 'Complete 10 study sessions', metric: 'completedSessions', target: 10 },
  { key: 'STREAK_7', title: 'Week Warrior', description: 'Study 7 days in a row', metric: 'longestStreak', target: 7 },
  { key: 'REVISION_5', title: 'Revision Rookie', description: 'Complete 5 revisions', metric: 'completedRevisions', target: 5 },
  { key: 'REVISION_25', title: 'Memory Master', description: 'Complete 25 revisions', metric: 'completedRevisions', target: 25 },
];

// Asli data se metrics nikalta hai
const getMetrics = async (userId) => {
  const [completedTasks, completedSessions, streak, revisions] = await Promise.all([
    Task.countDocuments({ user: userId, status: 'Completed' }),
    StudySession.countDocuments({ user: userId, status: 'Completed' }),
    computeStreak(userId),
    Revision.find({ user: userId }).select('history'),
  ]);
  const completedRevisions = revisions.reduce((sum, r) => sum + r.history.length, 0);
  return { completedTasks, completedSessions, longestStreak: streak.longest, completedRevisions };
};

// Naye achievements unlock karta hai, aur unki list return karta hai
const checkAchievements = async (userId) => {
  const metrics = await getMetrics(userId);
  const unlocked = [];
  for (const def of DEFINITIONS) {
    if (metrics[def.metric] >= def.target) {
      const result = await Achievement.updateOne(
        { user: userId, key: def.key },
        { $setOnInsert: { title: def.title, description: def.description, unlockedAt: new Date() } },
        { upsert: true }
      );
      if (result.upsertedCount > 0) unlocked.push({ key: def.key, title: def.title });
    }
  }
  return unlocked;
};

module.exports = { DEFINITIONS, getMetrics, checkAchievements };
