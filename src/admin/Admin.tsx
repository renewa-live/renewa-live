import { useCallback, useEffect, useRef, useState } from 'react';
import { ClipboardList, Leaf, LayoutDashboard, LogOut, Scale, Settings as Cog, Sprout, Users } from 'lucide-react';
import '../styles/admin.css';
import { backend, isDemo } from '../lib/backend';
import { message } from '../lib/format';
import { Link, navigate, usePath } from '../lib/router';
import { useApp } from '../context/AppContext';
import { Aurora, Landscape } from '../fx/Scenery';
import type { AdminData, Metrics } from '../lib/types';
import Overview from './Overview';
import Collections from './Collections';
import Volunteers from './Volunteers';
import Initiatives from './Initiatives';
import Activity from './Activity';
import Settings from './Settings';

export interface SectionProps {
  data: AdminData;
  metrics: Metrics;
  /** Runs a change, reloads, and reports the result. Resolves to whether it worked. */
  run: (change: () => Promise<void>, done: string) => Promise<boolean>;
}

const SECTIONS = [
  { path: '/admin', label: 'Overview', icon: LayoutDashboard, el: Overview },
  { path: '/admin/collections', label: 'Collections', icon: Scale, el: Collections },
  { path: '/admin/volunteers', label: 'Volunteers', icon: Users, el: Volunteers },
  { path: '/admin/initiatives', label: 'Initiatives', icon: Sprout, el: Initiatives },
  { path: '/admin/activity', label: 'Activity', icon: ClipboardList, el: Activity },
  { path: '/admin/settings', label: 'Settings', icon: Cog, el: Settings },
];

export default function Admin() {
  const { admin, logoutAdmin } = useApp();
  useEffect(() => {
    if (admin === null) navigate('/login');
  }, [admin]);
  if (!admin) return <p className="p-16 text-center text-slate-400">Checking your session…</p>;
  return <Console email={admin} onSignOut={logoutAdmin} />;
}

function Console({ email, onSignOut }: { email: string; onSignOut: () => void }) {
  const path = usePath();
  const [data, setData] = useState<AdminData | null>(null);
  const [metrics, setMetrics] = useState<Metrics | null>(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState<{ text: string; bad: boolean; id: number } | null>(null);
  const latest = useRef(0);

  const load = useCallback(async () => {
    const turn = ++latest.current;
    try {
      const [d, m] = await Promise.all([backend.loadAdmin(), backend.getMetrics()]);
      if (turn !== latest.current) return; // a newer load has started
      setData(d);
      setMetrics(m);
      setError('');
    } catch (e) {
      if (turn === latest.current) setError(message(e));
    }
  }, []);

  useEffect(() => {
    void load();
    let timer = 0;
    const soon = () => {
      clearTimeout(timer);
      timer = window.setTimeout(load, 400);
    };
    const offs = [backend.onAdminChange(soon), backend.onMetrics(soon)];
    return () => {
      clearTimeout(timer);
      offs.forEach((off) => off());
    };
  }, [load]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.bad ? 9000 : 4000);
    return () => clearTimeout(t);
  }, [toast]);

  const run: SectionProps['run'] = async (change, done) => {
    try {
      await change();
      setToast({ text: done, bad: false, id: Date.now() });
      await load();
      return true;
    } catch (e) {
      setToast({ text: message(e), bad: true, id: Date.now() });
      return false;
    }
  };

  const section = SECTIONS.find((s) => s.path === path) ?? SECTIONS[0];
  // On phones the menu scrolls sideways; keep the current section in view.
  useEffect(() => {
    document.querySelector('.console nav [aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' });
  }, [section.path]);

  const pending = {
    '/admin/volunteers': data?.volunteers.filter((v) => v.status === 'Pending Review').length,
    '/admin/initiatives': data?.initiatives.filter((i) => i.status === 'New').length,
  } as Record<string, number | undefined>;

  return (
    <div className="console">
      <Aurora />
      <aside>
        <Link to="/" className="home-link" aria-label="ReneweA public site"><span className="mark"><Leaf size={20} aria-hidden /></span><span>Renewe<em>A</em></span></Link>
        <nav aria-label="Console">
          {SECTIONS.map(({ path: to, label, icon: Icon }) => (
            <Link key={to} to={to} aria-current={section.path === to ? 'page' : undefined}>
              <Icon size={20} aria-hidden /><span>{label}</span>
              {pending[to] ? <b aria-label={`${pending[to]} waiting`}>{pending[to]}</b> : null}
            </Link>
          ))}
        </nav>
        <Landscape truck={false} className="hills" />
        <div className="who">
          <span title={email}>{email}</span>
          <button onClick={onSignOut}><LogOut size={18} aria-hidden /> Sign out</button>
        </div>
      </aside>
      <main>
        {isDemo && <p className="demo">Demo mode: sample records, nothing is saved.</p>}
        {error && (
          <div className="alert" role="alert">
            <p>{error}</p>
            <button className="btn quiet small" onClick={load}>Try again</button>
          </div>
        )}
        {data && metrics ? <section.el data={data} metrics={metrics} run={run} /> : !error && <p className="loading">Loading records…</p>}
      </main>
      <div className="toasts" role="status">
        {toast && <p key={toast.id} className={toast.bad ? 'bad' : ''}>{toast.text}</p>}
      </div>
    </div>
  );
}
