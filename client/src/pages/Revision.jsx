import { useEffect, useState } from 'react';
import { AlertTriangle, Check, Clock, Plus, Repeat, Trash2, Trophy } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Badge, ConfirmDialog, EmptyState, Modal, PageHeader, Spinner } from '../components/ui';
import { fmtDate, toDateInput } from '../utils/format';

const TABS = [
  { id: 'due', label: 'Due today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'mastered', label: 'Mastered' },
  { id: 'all', label: 'All' },
];

export default function Revision() {
  const { user } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState('due');
  const [items, setItems] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const total = user.revisionIntervals.length;

  useEffect(() => { api.get('/subjects').then((r) => setSubjects(r.data.subjects)).catch(() => {}); }, []);

  const load = () =>
    api.get('/revisions', { params: { filter: tab } }).then((r) => setItems(r.data.revisions)).catch((e) => toast.error(getError(e)));
  useEffect(() => { setItems(null); load(); }, [tab]);

  const topics = subjects.find((s) => s._id === form?.subject)?.topics || [];

  const add = async (e) => {
    e.preventDefault();
    if (!form.subject) return toast.error('Select a subject first');
    setBusy(true);
    try {
      await api.post('/revisions', { subject: form.subject, topic: form.topic, studiedOn: new Date(form.studiedOn).toISOString() });
      toast.success('Topic added to revision plan');
      setForm(null);
      load();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const complete = async (r) => {
    try {
      const res = await api.post(`/revisions/${r._id}/complete`);
      toast.success(res.data.revision.status === 'Mastered' ? 'Topic mastered! 🎉' : 'Revision done. Next one scheduled.');
      res.data.newAchievements?.forEach((a) => toast.success(`🏆 Achievement unlocked: ${a.title}`));
      load();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const postpone = async (r) => {
    try {
      await api.post(`/revisions/${r._id}/postpone`, { days: 1 });
      toast.success('Postponed by 1 day');
      load();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/revisions/${toDelete._id}`);
      toast.success('Removed');
      setToDelete(null);
      load();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Smart revision" subtitle={`Spaced revision: ${user.revisionIntervals.join(' → ')} days after each review.`}>
        <button className="btn-primary" onClick={() => setForm({ subject: subjects[0]?._id || '', topic: '', studiedOn: toDateInput(new Date()) })}>
          <Plus className="h-4 w-4" /> Add topic
        </button>
      </PageHeader>

      <div className="mb-4 flex gap-1 rounded-lg bg-slate-100 p-1 dark:bg-slate-800 sm:w-fit">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors sm:flex-none ${tab === t.id ? 'bg-white text-slate-900 shadow-sm dark:bg-slate-900 dark:text-white' : 'text-slate-500'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {!items ? <Spinner /> : items.length === 0 ? (
        <EmptyState icon={Repeat} title={tab === 'due' ? 'Nothing to revise today' : 'No topics here'}
          text="Add a topic after you study it. PrepPilot will remind you when to revise." />
      ) : (
        <div className="space-y-2">
          {items.map((r) => {
            const overdue = r.status === 'Active' && new Date(r.nextRevisionDate) < new Date(toDateInput(new Date()));
            return (
              <div key={r._id} className="card flex flex-wrap items-center gap-3 !p-4">
                <span className="h-9 w-1 rounded-full" style={{ backgroundColor: r.subject?.color }} />
                <div className="min-w-0 flex-1 basis-48">
                  <p className="truncate text-sm font-medium">{r.topic}</p>
                  <p className="text-xs text-slate-500">
                    {r.subject?.name} · Studied {fmtDate(r.studiedOn)} · Reviews {r.history.length}/{total}
                  </p>
                </div>
                {r.oftenPostponed && (
                  <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300">
                    <AlertTriangle className="mr-1 h-3 w-3" /> Postponed {r.postponeCount}x
                  </Badge>
                )}
                {r.status === 'Mastered' ? (
                  <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300"><Trophy className="mr-1 h-3 w-3" /> Mastered</Badge>
                ) : (
                  <>
                    <Badge className={overdue ? 'bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'}>
                      <Clock className="mr-1 h-3 w-3" /> {overdue ? 'Overdue · ' : 'Next · '}{fmtDate(r.nextRevisionDate)}
                    </Badge>
                    <button className="btn-secondary !px-2.5 !py-1.5 text-xs" onClick={() => postpone(r)}>Postpone</button>
                    <button className="btn-primary !px-2.5 !py-1.5 text-xs" onClick={() => complete(r)}><Check className="h-3.5 w-3.5" /> Done</button>
                  </>
                )}
                <button className="btn-icon" onClick={() => setToDelete(r)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            );
          })}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title="Add topic for revision">
        {form && (
          <form onSubmit={add} className="space-y-4">
            <div>
              <label className="label">Subject</label>
              <select className="input" required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value, topic: '' })}>
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Topic</label>
              <input className="input" required list="rev-topics" maxLength={100} value={form.topic}
                onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="Pick or type a topic" />
              <datalist id="rev-topics">{topics.map((t) => <option key={t._id} value={t.name} />)}</datalist>
            </div>
            <div>
              <label className="label">When did you study it?</label>
              <input type="date" required className="input" value={form.studiedOn} onChange={(e) => setForm({ ...form, studiedOn: e.target.value })} />
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Adding...' : 'Add'}</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Remove topic?" confirmText="Remove" loading={busy}
        message={`"${toDelete?.topic}" and its revision history will be removed.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
