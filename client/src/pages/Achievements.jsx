import { useEffect, useState } from 'react';
import { Award, CheckSquare, Flame, Lock, Repeat, Timer } from 'lucide-react';
import api, { getError } from '../api/axios';
import { useToast } from '../context/ToastContext';
import { PageHeader, ProgressBar, Spinner } from '../components/ui';
import { fmtDate } from '../utils/format';

const ICONS = {
  FIRST_TASK: CheckSquare, TASKS_10: CheckSquare, FIRST_SESSION: Timer, SESSIONS_10: Timer,
  STREAK_7: Flame, REVISION_5: Repeat, REVISION_25: Repeat,
};

export default function Achievements() {
  const toast = useToast();
  const [list, setList] = useState(null);

  useEffect(() => {
    api.get('/achievements').then((r) => setList(r.data.achievements)).catch((e) => toast.error(getError(e)));
  }, []);

  if (!list) return <Spinner />;
  const unlocked = list.filter((a) => a.unlocked).length;

  return (
    <>
      <PageHeader title="Achievements" subtitle={`${unlocked} of ${list.length} unlocked. They unlock from your real activity.`} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((a) => {
          const Icon = ICONS[a.key] || Award;
          return (
            <div key={a.key} className={`card transition-opacity ${a.unlocked ? '' : 'opacity-70'}`}>
              <div className="flex items-center gap-3">
                <span className={`flex h-11 w-11 items-center justify-center rounded-xl ${a.unlocked ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/15' : 'bg-slate-100 text-slate-400 dark:bg-slate-800'}`}>
                  {a.unlocked ? <Icon className="h-5 w-5" /> : <Lock className="h-5 w-5" />}
                </span>
                <div>
                  <h3 className="font-medium">{a.title}</h3>
                  <p className="text-xs text-slate-500">{a.description}</p>
                </div>
              </div>
              <div className="mt-4">
                <ProgressBar value={(a.progress / a.target) * 100} color={a.unlocked ? '#f59e0b' : '#6366f1'} />
                <p className="mt-1.5 text-xs text-slate-500">
                  {a.unlocked ? `Unlocked on ${fmtDate(a.unlockedAt)}` : `${a.progress} / ${a.target}`}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
