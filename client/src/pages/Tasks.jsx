import { useEffect, useState } from 'react';
import { CheckSquare, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { Badge, ConfirmDialog, EmptyState, Modal, PageHeader, Spinner } from '../components/ui';
import { fmtDate, minutesText, PRIORITY_COLORS, STATUS_COLORS, toDateInput } from '../utils/format';

const CATEGORIES = ['Assignment', 'Exam Prep', 'Project', 'Reading', 'Practice', 'Other'];
const EMPTY = {
  title: '', description: '', subject: '', priority: 'Medium', dueDate: '',
  estimatedMinutes: 0, actualMinutes: 0, status: 'Pending', category: 'Assignment',
};

export default function Tasks() {
  const toast = useToast();
  const [tasks, setTasks] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', priority: '', sortBy: 'createdAt', order: 'desc' });
  const [form, setForm] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/subjects').then((r) => setSubjects(r.data.subjects)).catch(() => {});
  }, []);

  // Search ke liye thoda wait (debounce) taaki har akshar par request na jaye
  useEffect(() => {
    const t = setTimeout(() => {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      api.get('/tasks', { params }).then((r) => setTasks(r.data.tasks)).catch((e) => toast.error(getError(e)));
    }, 250);
    return () => clearTimeout(t);
  }, [filters]);

  const refresh = () => setFilters((f) => ({ ...f }));
  const setF = (k, v) => setFilters((f) => ({ ...f, [k]: v }));

  const openEdit = (t) =>
    setForm({
      id: t._id, title: t.title, description: t.description || '', subject: t.subject?._id || '',
      priority: t.priority, dueDate: t.dueDate ? toDateInput(t.dueDate) : '',
      estimatedMinutes: t.estimatedMinutes, actualMinutes: t.actualMinutes, status: t.status, category: t.category,
    });

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const body = {
      title: form.title, description: form.description, priority: form.priority, status: form.status,
      category: form.category, estimatedMinutes: Number(form.estimatedMinutes) || 0,
      actualMinutes: Number(form.actualMinutes) || 0,
      subject: form.subject || null, dueDate: form.dueDate || null,
    };
    try {
      if (form.id) await api.put(`/tasks/${form.id}`, body);
      else await api.post('/tasks', body);
      toast.success(form.id ? 'Task updated' : 'Task created');
      setForm(null);
      refresh();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const changeStatus = async (t, status) => {
    try {
      await api.put(`/tasks/${t._id}`, { status });
      refresh();
    } catch (err) {
      toast.error(getError(err));
    }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await api.delete(`/tasks/${toDelete._id}`);
      toast.success('Task deleted');
      setToDelete(null);
      refresh();
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Tasks" subtitle="Track assignments, exam prep and everything in between.">
        <button className="btn-primary" onClick={() => setForm({ ...EMPTY })}><Plus className="h-4 w-4" /> New task</button>
      </PageHeader>

      <div className="card mb-4 grid gap-3 !p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative lg:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="input !pl-9" placeholder="Search tasks..." value={filters.search} onChange={(e) => setF('search', e.target.value)} />
        </div>
        <select className="input" value={filters.status} onChange={(e) => setF('status', e.target.value)}>
          <option value="">All statuses</option>
          <option>Pending</option><option>In Progress</option><option>Completed</option>
        </select>
        <select className="input" value={filters.priority} onChange={(e) => setF('priority', e.target.value)}>
          <option value="">All priorities</option>
          <option>High</option><option>Medium</option><option>Low</option>
        </select>
        <select className="input" value={`${filters.sortBy}:${filters.order}`}
          onChange={(e) => { const [s, o] = e.target.value.split(':'); setFilters((f) => ({ ...f, sortBy: s, order: o })); }}>
          <option value="createdAt:desc">Newest first</option>
          <option value="createdAt:asc">Oldest first</option>
          <option value="dueDate:asc">Due date (soonest)</option>
          <option value="priority:desc">Priority (high first)</option>
          <option value="title:asc">Title (A-Z)</option>
        </select>
      </div>

      {!tasks ? <Spinner /> : tasks.length === 0 ? (
        <EmptyState icon={CheckSquare} title="No tasks found" text="Create a task or change your filters."
          action={<button className="btn-primary" onClick={() => setForm({ ...EMPTY })}>Add task</button>} />
      ) : (
        <div className="space-y-2">
          {tasks.map((t) => (
            <div key={t._id} className="card flex flex-wrap items-center gap-3 !p-4 transition-shadow hover:shadow-md">
              <input type="checkbox" className="h-4 w-4 accent-indigo-600" checked={t.status === 'Completed'}
                onChange={() => changeStatus(t, t.status === 'Completed' ? 'Pending' : 'Completed')} aria-label="Toggle complete" />
              <div className="min-w-0 flex-1 basis-48">
                <p className={`truncate text-sm font-medium ${t.status === 'Completed' ? 'text-slate-400 line-through' : ''}`}>{t.title}</p>
                <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                  {t.subject && (
                    <span className="flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: t.subject.color }} />{t.subject.name}
                    </span>
                  )}
                  <span>{t.category}</span>
                  {t.dueDate && <span>Due {fmtDate(t.dueDate)}</span>}
                  {t.estimatedMinutes > 0 && <span>Est. {minutesText(t.estimatedMinutes)}</span>}
                  {t.actualMinutes > 0 && <span>Actual {minutesText(t.actualMinutes)}</span>}
                </div>
              </div>
              {t.isOverdue && <Badge className="bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300">Overdue</Badge>}
              <Badge className={PRIORITY_COLORS[t.priority]}>{t.priority}</Badge>
              <select className={`rounded-full border-0 px-2.5 py-1 text-xs font-medium outline-none ${STATUS_COLORS[t.status]}`}
                value={t.status} onChange={(e) => changeStatus(t, e.target.value)}>
                <option>Pending</option><option>In Progress</option><option>Completed</option>
              </select>
              <div className="flex">
                <button className="btn-icon" onClick={() => openEdit(t)} aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                <button className="btn-icon" onClick={() => setToDelete(t)} aria-label="Delete"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={!!form} onClose={() => setForm(null)} title={form?.id ? 'Edit task' : 'New task'} wide>
        {form && (
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">Title</label>
              <input className="input" required autoFocus maxLength={150} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            </div>
            <div className="sm:col-span-2">
              <label className="label">Description</label>
              <textarea className="input" rows={3} maxLength={1000} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            </div>
            <div>
              <label className="label">Subject</label>
              <select className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
                <option value="">No subject</option>
                {subjects.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Priority</label>
              <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                <option>High</option><option>Medium</option><option>Low</option>
              </select>
            </div>
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                <option>Pending</option><option>In Progress</option><option>Completed</option>
              </select>
            </div>
            <div>
              <label className="label">Due date</label>
              <input type="date" className="input" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">Estimated (min)</label>
                <input type="number" min="0" className="input" value={form.estimatedMinutes} onChange={(e) => setForm({ ...form, estimatedMinutes: e.target.value })} />
              </div>
              <div>
                <label className="label">Actual (min)</label>
                <input type="number" min="0" className="input" value={form.actualMinutes} onChange={(e) => setForm({ ...form, actualMinutes: e.target.value })} />
              </div>
            </div>
            <div className="flex justify-end gap-2 sm:col-span-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>{busy ? 'Saving...' : 'Save task'}</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog open={!!toDelete} title="Delete task?" loading={busy}
        message={`"${toDelete?.title}" will be permanently deleted.`} onConfirm={remove} onCancel={() => setToDelete(null)} />
    </>
  );
}
