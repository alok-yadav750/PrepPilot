import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { CheckCircle2, Clock, Flame, ListTodo, AlertTriangle, Repeat, CalendarDays } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { PageHeader, Spinner, StatCard, EmptyState, ProgressBar, Badge } from '../components/ui';
import { fmtDate, fmtTime, PRIORITY_COLORS, minutesText } from '../utils/format';

export default function Dashboard() {
  const { user } = useAuth();
  const toast = useToast();
  const [data, setData] = useState(null);

  useEffect(() => {
    api.get('/dashboard').then((r) => setData(r.data)).catch((e) => toast.error(getError(e)));
  }, []);

  if (!data) return <Spinner />;
  const { stats, weekly, todaySchedule, upcomingDeadlines, subjectProgress } = data;
  const goalPct = Math.round((stats.todayStudyHours / stats.dailyGoalHours) * 100);

  return (
    <>
      <PageHeader title={`Hello, ${user.name.split(' ')[0]} 👋`} subtitle="Here is how your preparation is going." />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={ListTodo} label="Total tasks" value={stats.totalTasks} tone="indigo" />
        <StatCard icon={CheckCircle2} label="Completed" value={stats.completedTasks} tone="emerald" />
        <StatCard icon={Clock} label="Pending" value={stats.pendingTasks}
          hint={stats.overdueTasks ? `${stats.overdueTasks} overdue` : 'None overdue'} tone={stats.overdueTasks ? 'red' : 'amber'} />
        <StatCard icon={Flame} label="Study streak" value={`${stats.streak} day${stats.streak === 1 ? '' : 's'}`}
          hint={`Best: ${stats.longestStreak}`} tone="amber" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="card lg:col-span-2">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-medium">Weekly productivity</h2>
              <p className="text-xs text-slate-500">{stats.weeklyHours}h this week · {stats.totalStudyHours}h total</p>
            </div>
          </div>
          <div className="h-56">
            <ResponsiveContainer>
              <BarChart data={weekly}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b855" />
                <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={12} />
                <YAxis tickLine={false} axisLine={false} fontSize={12} width={30} />
                <Tooltip formatter={(v) => [`${v} h`, 'Study']} />
                <Bar dataKey="hours" fill="#6366f1" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h2 className="font-medium">Today's goal</h2>
          <p className="mt-3 text-3xl font-semibold">{stats.todayStudyHours}h <span className="text-sm font-normal text-slate-500">/ {stats.dailyGoalHours}h</span></p>
          <div className="mt-3"><ProgressBar value={goalPct} color={goalPct >= 100 ? '#10b981' : '#6366f1'} /></div>
          <Link to="/revision" className="mt-5 flex items-center justify-between rounded-lg bg-indigo-50 px-3 py-2.5 text-sm hover:bg-indigo-100 dark:bg-indigo-500/10 dark:hover:bg-indigo-500/20">
            <span className="flex items-center gap-2"><Repeat className="h-4 w-4 text-indigo-600" /> Revisions due</span>
            <span className="font-semibold">{stats.dueRevisions}</span>
          </Link>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h2 className="mb-3 font-medium">Today's study schedule</h2>
          {todaySchedule.length === 0 ? (
            <EmptyState icon={CalendarDays} title="Nothing scheduled today" text="Plan a session to stay on track."
              action={<Link to="/planner" className="btn-primary">Open planner</Link>} />
          ) : (
            <ul className="space-y-2">
              {todaySchedule.map((s) => (
                <li key={s._id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span className="h-8 w-1 rounded-full" style={{ backgroundColor: s.subject?.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.subject?.name}{s.topic ? ` · ${s.topic}` : ''}</p>
                    <p className="text-xs text-slate-500">{fmtTime(s.plannedStart)} - {fmtTime(s.plannedEnd)} · {minutesText(s.plannedMinutes)}</p>
                  </div>
                  <Badge className={s.status === 'Completed' ? PRIORITY_COLORS.Low : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}>{s.status}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="card">
          <h2 className="mb-3 font-medium">Upcoming deadlines</h2>
          {upcomingDeadlines.length === 0 ? (
            <EmptyState icon={AlertTriangle} title="No upcoming deadlines" text="Tasks with due dates will show up here." />
          ) : (
            <ul className="space-y-2">
              {upcomingDeadlines.map((t) => (
                <li key={t._id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="text-xs text-slate-500">{t.subject?.name || 'No subject'} · Due {fmtDate(t.dueDate)}</p>
                  </div>
                  <Badge className={PRIORITY_COLORS[t.priority]}>{t.priority}</Badge>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      <div className="card mt-4">
        <h2 className="mb-4 font-medium">Subject-wise progress</h2>
        {subjectProgress.length === 0 ? (
          <p className="text-sm text-slate-500">Add subjects and topics to track progress.</p>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {subjectProgress.map((s) => (
              <div key={s.id}>
                <div className="mb-1.5 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2 font-medium">
                    <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: s.color }} />{s.name}
                  </span>
                  <span className="text-xs text-slate-500">{s.completionPercent}% · {s.studyHours}h studied</span>
                </div>
                <ProgressBar value={s.completionPercent} color={s.color} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
