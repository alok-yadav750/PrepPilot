import { useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getError } from '../api/axios';
import { PageHeader } from '../components/ui';

export default function Profile() {
  const { user, updateProfile, theme, toggleTheme } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({
    name: user.name,
    dailyGoalHours: user.dailyGoalHours,
    intervals: user.revisionIntervals.join(', '),
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [busy, setBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    const revisionIntervals = form.intervals.split(',').map((x) => parseInt(x.trim(), 10)).filter((x) => x > 0);
    if (revisionIntervals.length === 0) return toast.error('Enter intervals like 1, 3, 7, 14, 30');
    setBusy(true);
    try {
      await updateProfile({ name: form.name, dailyGoalHours: Number(form.dailyGoalHours), revisionIntervals });
      toast.success('Profile saved');
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await updateProfile(pw);
      setPw({ currentPassword: '', newPassword: '' });
      toast.success('Password changed');
    } catch (err) {
      toast.error(getError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageHeader title="Profile & settings" subtitle="Manage your account and study preferences." />
      <div className="grid gap-4 lg:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4">
          <h2 className="font-medium">Profile</h2>
          <div>
            <label className="label">Name</label>
            <input className="input" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <label className="label">Email</label>
            <input className="input opacity-60" disabled value={user.email} />
          </div>
          <div>
            <label className="label">Daily study goal (hours)</label>
            <input type="number" step="0.5" min="0.5" max="16" className="input" value={form.dailyGoalHours}
              onChange={(e) => setForm({ ...form, dailyGoalHours: e.target.value })} />
          </div>
          <div>
            <label className="label">Revision intervals (days, comma separated)</label>
            <input className="input" value={form.intervals} onChange={(e) => setForm({ ...form, intervals: e.target.value })} placeholder="1, 3, 7, 14, 30" />
            <p className="mt-1 text-xs text-slate-500">After each review, the next one is scheduled after this many days.</p>
          </div>
          <button className="btn-primary" disabled={busy}>Save changes</button>
        </form>

        <div className="space-y-4">
          <div className="card flex items-center justify-between">
            <div>
              <h2 className="font-medium">Appearance</h2>
              <p className="text-xs text-slate-500">Currently using the {theme} theme.</p>
            </div>
            <button className="btn-secondary" onClick={toggleTheme}>
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />} Switch to {theme === 'dark' ? 'light' : 'dark'}
            </button>
          </div>

          <form onSubmit={changePassword} className="card space-y-4">
            <h2 className="font-medium">Change password</h2>
            <div>
              <label className="label">Current password</label>
              <input type="password" required className="input" value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
            </div>
            <div>
              <label className="label">New password</label>
              <input type="password" required minLength={6} className="input" value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
            </div>
            <button className="btn-secondary" disabled={busy}>Update password</button>
          </form>
        </div>
      </div>
    </>
  );
}
