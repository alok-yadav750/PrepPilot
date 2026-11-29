const Task = require('../models/Task');
const StudySession = require('../models/StudySession');
const Subject = require('../models/Subject');
const Revision = require('../models/Revision');
const asyncHandler = require('../utils/asyncHandler');
const { computeStreak } = require('../utils/streak');
const { startOfDay, addDays, dayKey } = require('../utils/dateUtils');

const round1 = (n) => Math.round(n * 10) / 10;
const hours = (min) => round1(min / 60);

// Pichle n din ka din-wise study hours
const dailyHours = (sessions, days, todayStart) => {
  const out = [];
  for (let i = days - 1; i >= 0; i--) {
    const key = dayKey(addDays(todayStart, -i));
    const mins = sessions
      .filter((s) => dayKey(s.completedAt) === key)
      .reduce((sum, s) => sum + s.actualMinutes, 0);
    out.push({ date: key, label: key.slice(5), hours: hours(mins) });
  }
  return out;
};

const subjectStudyMinutes = (sessions) => {
  const map = {};
  sessions.forEach((s) => {
    const id = String(s.subject?._id || s.subject);
    map[id] = (map[id] || 0) + s.actualMinutes;
  });
  return map;
};

// GET /api/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const todayStart = startOfDay(now);
  const tomorrow = addDays(todayStart, 1);

  const [tasks, doneSessions, todaySessions, subjects, dueRevisions, streak] = await Promise.all([
    Task.find({ user: userId }).populate('subject', 'name color'),
    StudySession.find({ user: userId, status: 'Completed', completedAt: { $ne: null } }),
    StudySession.find({ user: userId, plannedStart: { $gte: todayStart, $lt: tomorrow } })
      .populate('subject', 'name color')
      .sort({ plannedStart: 1 }),
    Subject.find({ user: userId }),
    Revision.countDocuments({ user: userId, status: 'Active', nextRevisionDate: { $lt: tomorrow } }),
    computeStreak(userId),
  ]);

  const completed = tasks.filter((t) => t.status === 'Completed').length;
  const overdue = tasks.filter((t) => t.isOverdue).length;

  const upcomingDeadlines = tasks
    .filter((t) => t.status !== 'Completed' && t.dueDate && t.dueDate >= todayStart)
    .sort((a, b) => a.dueDate - b.dueDate)
    .slice(0, 6);

  const totalMinutes = doneSessions.reduce((s, x) => s + x.actualMinutes, 0);
  const todayKey = dayKey(now);
  const todayMinutes = doneSessions
    .filter((s) => dayKey(s.completedAt) === todayKey)
    .reduce((s, x) => s + x.actualMinutes, 0);

  const weekly = dailyHours(doneSessions, 7, todayStart);
  const studyMap = subjectStudyMinutes(doneSessions);

  res.json({
    success: true,
    stats: {
      totalTasks: tasks.length,
      completedTasks: completed,
      pendingTasks: tasks.length - completed,
      overdueTasks: overdue,
      totalStudyHours: hours(totalMinutes),
      todayStudyHours: hours(todayMinutes),
      dailyGoalHours: req.user.dailyGoalHours,
      weeklyHours: round1(weekly.reduce((s, d) => s + d.hours, 0)),
      streak: streak.current,
      longestStreak: streak.longest,
      dueRevisions,
    },
    weekly,
    todaySchedule: todaySessions,
    upcomingDeadlines,
    subjectProgress: subjects.map((s) => ({
      id: s._id,
      name: s.name,
      color: s.color,
      topics: s.topics.length,
      completionPercent: s.completionPercent,
      studyHours: hours(studyMap[String(s._id)] || 0),
    })),
  });
});

// GET /api/analytics
exports.getAnalytics = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const todayStart = startOfDay();

  const [tasks, doneSessions, subjects, revisions, history] = await Promise.all([
    Task.find({ user: userId }),
    StudySession.find({ user: userId, status: 'Completed', completedAt: { $ne: null } }),
    Subject.find({ user: userId }),
    Revision.find({ user: userId }).populate('subject', 'name color'),
    StudySession.find({ user: userId, status: 'Completed' })
      .populate('subject', 'name color')
      .sort({ completedAt: -1 })
      .limit(10),
  ]);

  // 8 hafton ka weekly productivity (har window = 7 din)
  const weeklyProductivity = [];
  for (let i = 7; i >= 0; i--) {
    const start = addDays(todayStart, -(i * 7 + 6));
    const end = addDays(todayStart, -(i * 7) + 1);
    const mins = doneSessions
      .filter((s) => s.completedAt >= start && s.completedAt < end)
      .reduce((s, x) => s + x.actualMinutes, 0);
    const tasksDone = tasks.filter((t) => t.completedAt && t.completedAt >= start && t.completedAt < end).length;
    weeklyProductivity.push({ label: dayKey(start).slice(5), hours: hours(mins), tasksCompleted: tasksDone });
  }

  const studyMap = subjectStudyMinutes(doneSessions);
  const completions = revisions.reduce((s, r) => s + r.history.length, 0);

  res.json({
    success: true,
    dailyStudy: dailyHours(doneSessions, 14, todayStart),
    weeklyProductivity,
    taskStatus: {
      Pending: tasks.filter((t) => t.status === 'Pending').length,
      'In Progress': tasks.filter((t) => t.status === 'In Progress').length,
      Completed: tasks.filter((t) => t.status === 'Completed').length,
    },
    subjectProgress: subjects.map((s) => ({
      name: s.name,
      color: s.color,
      completionPercent: s.completionPercent,
      studyHours: hours(studyMap[String(s._id)] || 0),
    })),
    sessionHistory: history,
    revisionStats: {
      total: revisions.length,
      active: revisions.filter((r) => r.status === 'Active').length,
      mastered: revisions.filter((r) => r.status === 'Mastered').length,
      completions,
      oftenPostponed: revisions
        .filter((r) => r.postponeCount >= 3)
        .sort((a, b) => b.postponeCount - a.postponeCount)
        .slice(0, 5)
        .map((r) => ({ id: r._id, topic: r.topic, subject: r.subject?.name, postponeCount: r.postponeCount })),
    },
  });
});

// GET /api/notifications
exports.getNotifications = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const now = new Date();
  const soon = addDays(startOfDay(now), 3);

  const [tasks, revisions] = await Promise.all([
    Task.find({ user: userId, status: { $ne: 'Completed' }, dueDate: { $ne: null, $lt: soon } }).sort({ dueDate: 1 }).limit(10),
    Revision.find({ user: userId, status: 'Active', nextRevisionDate: { $lt: addDays(startOfDay(now), 1) } })
      .populate('subject', 'name')
      .limit(10),
  ]);

  const notifications = [
    ...tasks.map((t) => ({
      id: `task-${t._id}`,
      type: t.dueDate < now ? 'overdue' : 'deadline',
      title: t.title,
      message: t.dueDate < now ? 'This task is overdue' : 'Deadline is coming soon',
      date: t.dueDate,
      link: '/tasks',
    })),
    ...revisions.map((r) => ({
      id: `rev-${r._id}`,
      type: 'revision',
      title: r.topic,
      message: `Revision due${r.subject ? ' - ' + r.subject.name : ''}`,
      date: r.nextRevisionDate,
      link: '/revision',
    })),
  ];
  res.json({ success: true, count: notifications.length, notifications });
});
