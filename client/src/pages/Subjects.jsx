import { useEffect, useState } from 'react';
import { BookOpen, Check, ListChecks, Pencil, Plus, Trash2 } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { ConfirmDialog, EmptyState, Modal, PageHeader, ProgressBar, Spinner } from '../components/ui';
import { SUBJECT_COLORS } from '../utils/format';

export default function Subjects() {
  const toast = useToast();
  const [subjects, setSubjects] = useState(null);
  const [form, setForm] = useState(null); // {id?, name, color}
  const [topicsFor, setTopicsFor] = useState(null); // subject id
  const [newTopic, setNewTopic] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  const load = () =>
    api.get('/subjects').then((r) => setSubjects(r.data.subjects)).catch((e) => toast.error(getError(e)));
  useEffect(() => { load(); }, []);

  const replace = (s) => setSubjects((list) => list.map((x) => (x._id === s._id ? s : x)));
  const current = subjects?.find((s) => s._id === topicsFor);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      if (form.id) {
        const r = await api.put(`/subjects/${form.id}`, { name: form.name, color: form.color });
        replace(r.data.subject);
        toast.success('Subject updated');
      } else {
        const r = await api.post('/subjects', { name: form.name, color: form.color });
        setSubjects((l) => [r.data.subject, ...l]);
        toast.success('Subject created');
      }
      setForm(null);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/subjects/${toDelete._id}`);
      setSubjects((l) => l.filter((s) => s._id !== toDelete._id));
      toast.success('Subject deleted');
      setToDelete(null);
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const addTopic = async (e) => {
    e.preventDefault();
    if (!newTopic.trim()) return;
    try {
      const r = await api.post(`/subjects/${current._id}/topics`, { name: newTopic.trim() });
      replace(r.data.subject);
      setNewTopic('');
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const toggleTopic = async (t) => {
    try {
      const r = await api.patch(`/subjects/${current._id}/topics/${t._id}`, { completed: !t.completed });
      replace(r.data.subject);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const removeTopic = async (t) => {
    try {
      const r = await api.delete(`/subjects/${current._id}/topics/${t._id}`);
      replace(r.data.subject);
    } catch (err) {
      toast.error(getError(err));
    }
  };

  return (
    <>
      <PageHeader title="Subjects" subtitle="Organise what you study into subjects and topics.">
        <button className="btn-primary" onClick={() => setForm({ name: '', color: SUBJECT_COLORS[0] })}>
          <Plus className="h-4 w-4" /> New subject
        </button>
      </PageHeader>

      {!subjects ? <Spinner /> : subjects.length === 0 ? (
        <EmptyState icon={BookOpen} title="No subjects yet" text="Create your first subject, for example DBMS or Operating Systems."
          action={<button className="btn-primary" onClick={() => setForm({ name: '', color: SUBJECT_COLORS[0] })}>Create subject</button>} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subjects.map((s) => (
            <div key={s._id} className="card transition-shadow hover:shadow-md">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2.5">
                  <span className="h-3 w-3 rounded-full" style={{ backgroundColor: s.color }} />
                  <h3 className="font-medium">{s.name}</h3>
                </div>
                <div className="flex">
                  <button className="btn-icon" onClick={() => setForm({ id: s._id, name: s.name, color: s.color })} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                  <button className="btn-icon" onClick={() => setToDelete(s)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
                </div>
              </div>
              <p className="mt-3 text-xs text-slate-500">
                {s.topics.filter((t) => t.completed).length} of {s.topics.length} topics done
              </p>
              <div className="mt-2"><ProgressBar value={s.completionPercent} color={s.color} /></div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-medium">{s.completionPercent}%</span>
                <button className="btn-secondary !px-2.5 !py-1.5 text-xs" onClick={() => setTopicsFor(s._id)}>
                  <ListChecks className="h-3.5 w-3.5" /> Topics
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit subject' : 'New subject'}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <div>
              <label className="label">Subject name</label>
              <input className="input" required autoFocus maxLength={80} value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Database Management" />
            </div>
            <div>
              <label className="label">Colour</label>
              <div className="flex flex-wrap gap-2">
                {SUBJECT_COLORS.map((c) => (
                  <button type="button" key={c} onClick={() => setForm({ ...form, color: c })}
                    className={`flex h-8 w-8 items-center justify-center rounded-full ring-offset-2 dark:ring-offset-slate-900 ${form.color === c ? 'ring-2 ring-slate-400' : ''}`}
                    style={{ backgroundColor: c }} aria-label={c}>
                    {form.color === c && <Check className="h-4 w-4 text-white" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save'}</button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={!!current} onClose={() => setTopicsFor(null)} title={current ? `${current.name} - Topics` : ''}>
        {current && (
          <>
            <form onSubmit={addTopic} className="flex gap-2">
              <input className="input" placeholder="Add a topic, e.g. Normalization" value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)} maxLength={100} />
              <button className="btn-primary"><Plus className="h-4 w-4" /></button>
            </form>
            <ul className="mt-4 space-y-1.5">
              {current.topics.length === 0 && <p className="py-4 text-center text-sm text-slate-500">No topics yet.</p>}
              {current.topics.map((t) => (
                <li key={t._id} className="flex items-center gap-3 rounded-lg px-2 py-1.5 hover:bg-slate-50 dark:hover:bg-slate-800">
                  <input type="checkbox" checked={t.completed} onChange={() => toggleTopic(t)} className="h-4 w-4 accent-indigo-600" />
                  <span className={`flex-1 text-sm ${t.completed ? 'text-slate-400 line-through' : ''}`}>{t.name}</span>
                  <button className="btn-icon" onClick={() => removeTopic(t)} aria-label="Remove topic"><Trash2 className="h-3.5 w-3.5" /></button>
                </li>
              ))}
            </ul>
          </>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Delete subject?" loading={busy}
        message={`"${toDelete?.name}" and its topics will be deleted. Your tasks will stay but lose this subject.`}
        onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
