import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { AlertTriangle } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { PageHeader, Spinner, StatCard } from '../components/ui';
import { fmtDate, minutesText } from '../utils/format';
import { CheckCircle2, Repeat, Trophy, RefreshCw } from 'lucide-react';

const STATUS_COLORS = { Pending: '#94a3b8', 'In Progress': '#0ea5e9', Completed: '#10b981' };

function ChartCard({ title, children, empty }) {
  return (
    <div className="card">
      <h2 className="mb-4 font-medium">{title}</h2>
      {empty ? <p className="py-16 text-center text-sm text-slate-500">Not enough data yet.</p> : <div className="h-60">{children}</div>}
    </div>
  );
}

export default function Analytics() {
  const toast = useToast();
  const [d, setD] = useState(null);

  useEffect(() => {
    api.get('/analytics').then((r) => setD(r.data)).catch((e) => toast.error(getError(e)));
  }, []);

  if (!d) return <Spinner />;

  const statusData = Object.entries(d.taskStatus).map(([name, value]) => ({ name, value }));
  const hasTasks = statusData.some((s) => s.value > 0);
  const hasStudy = d.dailyStudy.some((x) => x.hours > 0);
  const hasWeekly = d.weeklyProductivity.some((x) => x.hours > 0 || x.tasksCompleted > 0);
  const rs = d.revisionStats;
  const grid = <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#94a3b855" />;

  return (
    <>
      <PageHeader title="Analytics" subtitle="Real numbers from your own study activity." />

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Daily study hours (last 14 days)" empty={!hasStudy}>
          <ResponsiveContainer>
            <BarChart data={d.dailyStudy}>
              {grid}
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} width={28} />
              <Tooltip formatter={(v) => [`${v} h`, 'Study']} />
              <Bar dataKey="hours" fill="#6366f1" radius={[5, 5, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Weekly productivity (last 8 weeks)" empty={!hasWeekly}>
          <ResponsiveContainer>
            <LineChart data={d.weeklyProductivity}>
              {grid}
              <XAxis dataKey="label" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis tickLine={false} axisLine={false} fontSize={11} width={28} allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="hours" name="Study hours" stroke="#6366f1" strokeWidth={2} dot={{ r: 3 }} />
              <Line type="monotone" dataKey="tasksCompleted" name="Tasks done" stroke="#10b981" strokeWidth={2} dot={{ r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Completed vs pending tasks" empty={!hasTasks}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={3}>
                {statusData.map((s) => <Cell key={s.name} fill={STATUS_COLORS[s.name]} />)}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Subject-wise progress (%)" empty={d.subjectProgress.length === 0}>
          <ResponsiveContainer>
            <BarChart data={d.subjectProgress} layout="vertical" margin={{ left: 10 }}>
              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#94a3b855" />
              <XAxis type="number" domain={[0, 100]} tickLine={false} axisLine={false} fontSize={11} />
              <YAxis type="category" dataKey="name" tickLine={false} axisLine={false} fontSize={12} width={90} />
              <Tooltip formatter={(v) => [`${v}%`, 'Topics done']} />
              <Bar dataKey="completionPercent" radius={[0, 5, 5, 0]}>
                {d.subjectProgress.map((s) => <Cell key={s.name} fill={s.color} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      <h2 className="mb-3 mt-8 font-medium">Revision statistics</h2>
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard icon={Repeat} label="Topics tracked" value={rs.total} tone="indigo" />
        <StatCard icon={RefreshCw} label="Revisions done" value={rs.completions} tone="sky" />
        <StatCard icon={CheckCircle2} label="Active" value={rs.active} tone="amber" />
        <StatCard icon={Trophy} label="Mastered" value={rs.mastered} tone="emerald" />
      </div>

      {rs.oftenPostponed.length > 0 && (
        <div className="card mt-4">
          <h3 className="mb-3 flex items-center gap-2 text-sm font-medium"><AlertTriangle className="h-4 w-4 text-amber-500" /> Topics you keep postponing</h3>
          <ul className="space-y-1.5 text-sm">
            {rs.oftenPostponed.map((p) => (
              <li key={p.id} className="flex justify-between">
                <span>{p.topic} <span className="text-slate-500">· {p.subject}</span></span>
                <span className="text-slate-500">{p.postponeCount} times</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card mt-4">
        <h2 className="mb-3 font-medium">Recent study sessions</h2>
        {d.sessionHistory.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">No completed sessions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="text-xs text-slate-500">
                <tr><th className="pb-2 font-medium">Date</th><th className="pb-2 font-medium">Subject</th><th className="pb-2 font-medium">Topic</th><th className="pb-2 font-medium">Type</th><th className="pb-2 text-right font-medium">Time</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {d.sessionHistory.map((s) => (
                  <tr key={s._id}>
                    <td className="py-2">{fmtDate(s.completedAt)}</td>
                    <td className="py-2">{s.subject?.name}</td>
                    <td className="py-2 text-slate-500">{s.topic || '-'}</td>
                    <td className="py-2 capitalize text-slate-500">{s.type}</td>
                    <td className="py-2 text-right font-medium">{minutesText(s.actualMinutes)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
