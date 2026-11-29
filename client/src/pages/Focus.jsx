import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RotateCcw, Square, Timer } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { EmptyState, PageHeader, Spinner } from '../components/ui';
import { fmtDate, fmtTime, minutesText, pad } from '../utils/format';

const PRESETS = [15, 25, 45, 60];

export default function Focus() {
  const toast = useToast();
  const [subjects, setSubjects] = useState([]);
  const [history, setHistory] = useState(null);
  const [subject, setSubject] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState(25); // minutes
  const [remaining, setRemaining] = useState(25 * 60); // seconds
  const [running, setRunning] = useState(false);
  const endAt = useRef(0);
  const saving = useRef(false);

  const loadHistory = () =>
    api.get('/sessions', { params: { type: 'focus', limit: 50 } }).then((r) => setHistory(r.data.sessions)).catch(() => setHistory([]));

  useEffect(() => {
    api.get('/subjects').then((r) => {
      setSubjects(r.data.subjects);
      if (r.data.subjects[0]) setSubject(r.data.subjects[0]._id);
    });
    loadHistory();
  }, []);

  // Timer: end time se hisaab lagate hain, isliye tab badalne par bhi sahi chalta hai
  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      const left = Math.ceil((endAt.current - Date.now()) / 1000);
      if (left <= 0) {
        setRemaining(0);
        setRunning(false);
        saveSession(duration);
      } else {
        setRemaining(left);
      }
    }, 300);
    return () => clearInterval(id);
  }, [running]);

  const saveSession = async (minutes) => {
    if (saving.current || minutes < 1) return;
    saving.current = true;
    try {
      const r = await api.post('/sessions', { subject, topic, type: 'focus', actualMinutes: minutes, plannedMinutes: duration });
      toast.success(`Focus session saved: ${minutes} min`);
      r.data.newAchievements?.forEach((a) => toast.success(`🏆 Achievement unlocked: ${a.title}`));
      loadHistory();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      saving.current = false;
    }
  };

  const start = () => {
    if (!subject) return toast.error('Please create a subject first');
    endAt.current = Date.now() + remaining * 1000;
    setRunning(true);
  };
  const pause = () => setRunning(false);
  const reset = () => { setRunning(false); setRemaining(duration * 60); };

  // Beech mein rokkar jitna padha utna save karo
  const finishEarly = async () => {
    setRunning(false);
    const elapsedMin = Math.round((duration * 60 - remaining) / 60);
    if (elapsedMin < 1) return toast.error('Study at least 1 minute to save a session');
    await saveSession(elapsedMin);
    setRemaining(duration * 60);
  };

  const pickDuration = (m) => {
    const v = Math.min(Math.max(Number(m) || 1, 1), 240);
    setDuration(v);
    setRemaining(v * 60);
  };

  const topics = subjects.find((s) => s._id === subject)?.topics || [];
  const progress = 1 - remaining / (duration * 60);
  const mm = pad(Math.floor(remaining / 60));
  const ss = pad(remaining % 60);
  const R = 90;
  const C = 2 * Math.PI * R;

  const totalMinutes = useMemo(() => (history || []).reduce((s, x) => s + x.actualMinutes, 0), [history]);
  const started = remaining !== duration * 60;

  return (
    <>
      <PageHeader title="Focus mode" subtitle="Pick a subject, start the timer and stay on one thing." />

      <div className="grid gap-4 lg:grid-cols-5">
        <div className="card flex flex-col items-center lg:col-span-3">
          <div className="relative my-4 h-56 w-56">
            <svg viewBox="0 0 200 200" className="h-full w-full -rotate-90">
              <circle cx="100" cy="100" r={R} fill="none" strokeWidth="8" className="stroke-slate-100 dark:stroke-slate-800" />
              <circle cx="100" cy="100" r={R} fill="none" strokeWidth="8" strokeLinecap="round" stroke="#6366f1"
                strokeDasharray={C} strokeDashoffset={C * (1 - progress)} style={{ transition: 'stroke-dashoffset 0.3s linear' }} />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-5xl font-semibold tabular-nums text-slate-900 dark:text-white">{mm}:{ss}</span>
              <span className="mt-1 text-xs text-slate-500">{running ? 'Stay focused' : started ? 'Paused' : 'Ready'}</span>
            </div>
          </div>

          <div className="flex gap-2">
            {!running ? (
              <button className="btn-primary" onClick={start} disabled={remaining === 0}><Play className="h-4 w-4" /> {started ? 'Resume' : 'Start'}</button>
            ) : (
              <button className="btn-primary" onClick={pause}><Pause className="h-4 w-4" /> Pause</button>
            )}
            <button className="btn-secondary" onClick={reset}><RotateCcw className="h-4 w-4" /> Reset</button>
            {started && <button className="btn-secondary" onClick={finishEarly}><Square className="h-4 w-4" /> Finish</button>}
          </div>

          <div className="mt-6 grid w-full gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Subject</label>
              <select className="input" disabled={started} value={subject} onChange={(e) => { setSubject(e.target.value); setTopic(''); }}>
                {subjects.length === 0 && <option value="">No subjects yet</option>}
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Topic</label>
              <input className="input" list="focus-topics" disabled={started} value={topic} maxLength={100}
                onChange={(e) => setTopic(e.target.value)} placeholder="Pick or type a topic" />
              <datalist id="focus-topics">{topics.map((t) => <option key={t._id} value={t.name} />)}</datalist>
            </div>
            <div className="sm:col-span-2">
              <label className="label">Timer length (minutes)</label>
              <div className="flex flex-wrap items-center gap-2">
                {PRESETS.map((p) => (
                  <button key={p} disabled={started} onClick={() => pickDuration(p)}
                    className={`rounded-lg border px-3 py-1.5 text-sm transition-colors disabled:opacity-50 ${duration === p ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-300' : 'border-slate-300 dark:border-slate-700'}`}>
                    {p}
                  </button>
                ))}
                <input type="number" min="1" max="240" disabled={started} className="input !w-24" value={duration} onChange={(e) => pickDuration(e.target.value)} />
              </div>
            </div>
          </div>
        </div>

        <div className="card lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-medium">Session history</h2>
            <span className="text-xs text-slate-500">Total {minutesText(totalMinutes)}</span>
          </div>
          {!history ? <Spinner /> : history.length === 0 ? (
            <EmptyState icon={Timer} title="No focus sessions yet" text="Finish a timer and it will show up here." />
          ) : (
            <ul className="max-h-[28rem] space-y-2 overflow-y-auto">
              {history.map((s) => (
                <li key={s._id} className="flex items-center gap-3 rounded-lg border border-slate-200 p-3 dark:border-slate-800">
                  <span className="h-8 w-1 rounded-full" style={{ backgroundColor: s.subject?.color }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{s.subject?.name}{s.topic ? ` · ${s.topic}` : ''}</p>
                    <p className="text-xs text-slate-500">{fmtDate(s.completedAt)} · {fmtTime(s.completedAt)}</p>
                  </div>
                  <span className="text-sm font-medium">{minutesText(s.actualMinutes)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
