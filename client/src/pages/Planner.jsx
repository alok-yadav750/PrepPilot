import { useEffect, useState } from 'react';
import { CalendarDays, Check, ChevronLeft, ChevronRight, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Badge, ConfirmDialog, Modal, PageHeader, Spinner } from '../components/ui';
import { fmtTime, minutesText, toDateInput, toTimeInput } from '../utils/format';

const startOfWeek = (d) => {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); // Monday se shuru
  return x;
};
const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };

export default function Planner() {
  const toast = useToast();
  const [weekStart, setWeekStart] = useState(startOfWeek(new Date()));
  const [sessions, setSessions] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(null);
  const [completing, setCompleting] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get('/subjects').then((r) => setSubjects(r.data.subjects)).catch(() => {}); }, []);

  const load = () => {
    const params = { type: 'planned', from: weekStart.toISOString(), to: addDays(weekStart, 7).toISOString() };
    api.get('/sessions', { params }).then((r) => setSessions(r.data.sessions)).catch((e) => toast.error(getError(e)));
  };
  useEffect(() => { setSessions(null); load(); }, [weekStart]);

  const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));
  const todayKey = toDateInput(new Date());
  const topicsOf = subjects.find((s) => s._id === form?.subject)?.topics || [];

  const openNew = (date) =>
    setForm({ subject: subjects[0]?._id || '', topic: '', date: toDateInput(date), start: '18:00', end: '19:00', notes: '' });

  const openEdit = (s) =>
    setForm({
      id: s._id, subject: s.subject?._id, topic: s.topic || '', date: toDateInput(s.plannedStart),
      start: toTimeInput(s.plannedStart), end: toTimeInput(s.plannedEnd), notes: s.notes || '',
    });

  const save = async (e) => {
    e.preventDefault();
    if (!form.subject) return toast.error('Please create and select a subject first');
    setBusy(true);
    const body = {
      subject: form.subject, topic: form.topic, notes: form.notes,
      plannedStart: new Date(`${form.date}T${form.start}`).toISOString(),
      plannedEnd: new Date(`${form.date}T${form.end}`).toISOString(),
    };
    try {
      if (form.id) await api.put(`/sessions/${form.id}`, body);
      else await api.post('/sessions', { ...body, type: 'planned' });
      toast.success(form.id ? 'Session rescheduled' : 'Session scheduled');
      setForm(null);
      load();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const complete = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const r = await api.put(`/sessions/${completing.id}`, { status: 'Completed', actualMinutes: Number(completing.minutes) || 0 });
      toast.success('Session completed');
      r.data.newAchievements?.forEach((a) => toast.success(`🏆 Achievement unlocked: ${a.title}`));
      setCompleting(null);
      load();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/sessions/${toDelete._id}`);
      toast.success('Session deleted');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const range = `${days[0].toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} - ${days[6].toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`;
  const plannedTotal = (sessions || []).reduce((s, x) => s + x.plannedMinutes, 0);
  const actualTotal = (sessions || []).reduce((s, x) => s + (x.status === 'Completed' ? x.actualMinutes : 0), 0);

  return (
    <>
      <PageHeader title="Study planner" subtitle={`Planned ${minutesText(plannedTotal)} · Studied ${minutesText(actualTotal)} this week`}>
        <button className="btn-secondary" onClick={() => setWeekStart(startOfWeek(new Date()))}>Today</button>
        <div className="flex items-center gap-1">
          <button className="btn-icon" onClick={() => setWeekStart(addDays(weekStart, -7))} aria-label="Previous week"><ChevronLeft className="h-4 w-4" /></button>
          <span className="min-w-40 text-center text-sm font-medium">{range}</span>
          <button className="btn-icon" onClick={() => setWeekStart(addDays(weekStart, 7))} aria-label="Next week"><ChevronRight className="h-4 w-4" /></button>
        </div>
        <button className="btn-primary" onClick={() => openNew(new Date())}><Plus className="h-4 w-4" /> Schedule</button>
      </PageHeader>

      {!sessions ? <Spinner /> : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-7">
          {days.map((day) => {
            const key = toDateInput(day);
            const list = sessions.filter((s) => toDateInput(s.plannedStart) === key);
            return (
              <div key={key} className={`rounded-xl border p-2.5 ${key === todayKey ? 'border-indigo-400 bg-indigo-50/50 dark:border-indigo-500/60 dark:bg-indigo-500/5' : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'}`}>
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="text-xs font-medium uppercase text-slate-500">{day.toLocaleDateString('en-IN', { weekday: 'short' })}</p>
                    <p className="text-lg font-semibold leading-tight">{day.getDate()}</p>
                  </div>
                  <button className="btn-icon" onClick={() => openNew(day)} aria-label="Add session"><Plus className="h-4 w-4" /></button>
                </div>
                <div className="space-y-2">
                  {list.length === 0 && <p className="py-3 text-center text-xs text-slate-400">Free day</p>}
                  {list.map((s) => (
                    <div key={s._id} className="rounded-lg border border-slate-200 bg-white p-2 text-xs dark:border-slate-700 dark:bg-slate-800/60"
                      style={{ borderLeft: `3px solid ${s.subject?.color || '#6366f1'}` }}>
                      <p className="truncate font-medium">{s.subject?.name}</p>
                      {s.topic && <p className="truncate text-slate-500">{s.topic}</p>}
                      <p className="mt-0.5 text-slate-500">{fmtTime(s.plannedStart)} - {fmtTime(s.plannedEnd)}</p>
                      <p className="text-slate-500">
                        Plan {minutesText(s.plannedMinutes)}{s.status === 'Completed' && ` · Did ${minutesText(s.actualMinutes)}`}
                      </p>
                      <div className="mt-1.5 flex items-center justify-between">
                        {s.status === 'Completed'
                          ? <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300">Done</Badge>
                          : new Date(s.plannedEnd) < new Date()
                            ? <Badge className="bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300">Missed?</Badge>
                            : <Badge className="bg-slate-100 text-slate-600 dark:bg-slate-700 dark:text-slate-300">Planned</Badge>}
                        <div className="flex">
                          {s.status !== 'Completed' && (
                            <button className="btn-icon !h-6 !w-6" title="Mark complete" onClick={() => setCompleting({ id: s._id, minutes: s.plannedMinutes })}><Check className="h-3.5 w-3.5" /></button>
                          )}
                          <button className="btn-icon !h-6 !w-6" title="Edit / reschedule" onClick={() => openEdit(s)}><Pencil className="h-3.5 w-3.5" /></button>
                          <button className="btn-icon !h-6 !w-6" title="Delete" onClick={() => setToDelete(s)}><Trash2 className="h-3.5 w-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Reschedule session' : 'Schedule study session'}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            {subjects.length === 0 && (
              <p className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800 dark:bg-amber-500/10 dark:text-amber-300">
                You have no subjects yet. Create one in the Subjects page first.
              </p>
            )}
            <div>
              <label className="label">Subject</label>
              <select className="input" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value, topic: '' })}>
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Topic</label>
              <input className="input" list="topic-list" maxLength={100} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="Pick or type a topic" />
              <datalist id="topic-list">{topicsOf.map((t) => <option key={t._id} value={t.name} />)}</datalist>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="label">Date</label>
                <input type="date" required className="input" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
              <div>
                <label className="label">Start</label>
                <input type="time" required className="input" value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} />
              </div>
              <div>
                <label className="label">End</label>
                <input type="time" required className="input" value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!completing} onClose={() => setCompleting(null)} title="Complete session">
        {completing && (
          <form onSubmit={complete} className="space-y-4">
            <div>
              <label className="label">How many minutes did you actually study?</label>
              <input type="number" min="0" required autoFocus className="input" value={completing.minutes}
                onChange={(e) => setCompleting({ ...completing, minutes: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setCompleting(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>Mark complete</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Delete session?" loading={busy}
        message="This study session will be permanently deleted." onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
