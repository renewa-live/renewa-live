import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, Download, Search } from 'lucide-react';
import { backend } from '../lib/backend';
import { dayTime, downloadCsv, plural } from '../lib/format';
import type { SectionProps } from './Admin';
import ConfirmButton from './ConfirmButton';

interface Person { id: string; name: string; email: string; phone: string; city: string; message: string; status: string; createdAt: string }

interface Props<T extends Person> {
  title: string;
  table: 'volunteers' | 'initiatives';
  noun: string;
  rows: T[];
  statuses: readonly string[];
  summary: (p: T) => string;
  details: (p: T) => [string, string][];
  emptyText: string;
  note?: ReactNode;
  run: SectionProps['run'];
}

/** Search, filter, change status, read details. Used for volunteers and initiatives. */
export default function People<T extends Person>(p: Props<T>) {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [limit, setLimit] = useState(50);

  const found = useMemo(() => {
    const term = q.trim().toLowerCase();
    return term ? p.rows.filter((r) => Object.values(r).join(' ').toLowerCase().includes(term)) : p.rows;
  }, [p.rows, q]);
  const rows = status ? found.filter((r) => r.status === status) : found;

  async function change(r: T, next: string) {
    setSaving(r.id);
    await p.run(() => backend.setStatus(p.table, r.id, next), `${r.name} moved to ${next}`);
    setSaving(null);
  }

  return (
    <>
      <div className="head">
        <h1>{p.title}</h1>
        <button className="btn quiet small" disabled={!rows.length} onClick={() => downloadCsv(p.table, rows)}><Download size={17} aria-hidden /> Download CSV</button>
      </div>
      {p.note && <p className="hint">{p.note}</p>}
      <div className="filters">
        <label className="search"><Search size={18} aria-hidden /><span className="sr">Search {p.title.toLowerCase()}</span>
          <input type="search" placeholder="Search name, city, email…" value={q} onChange={(e) => setQ(e.target.value)} />
        </label>
        <div className="tabs" role="group" aria-label="Filter by status">
          {['', ...p.statuses].map((s) => (
            <button key={s} aria-pressed={status === s} onClick={() => setStatus(s)}>
              {s || 'All'} <span>{s ? found.filter((r) => r.status === s).length : found.length}</span>
            </button>
          ))}
        </div>
      </div>
      {rows.length === 0 ? (
        <p className="empty">{p.rows.length === 0 ? p.emptyText : 'Nobody matches. Try another status or clear the search.'}</p>
      ) : (
        <ul className="people-list">
          {rows.slice(0, limit).map((r) => {
            const isOpen = open === r.id;
            return (
              <li key={r.id}>
                <div className="person">
                  <button className="toggle" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : r.id)}>
                    <ChevronDown size={20} aria-hidden />
                    <span><b>{r.name}</b><small>{p.summary(r)}</small></span>
                  </button>
                  <time>{dayTime(r.createdAt)}</time>
                  <select aria-label={`Status of ${r.name}`} data-first={r.status === p.statuses[0] || undefined} value={r.status ?? p.statuses[0]} disabled={saving === r.id} onChange={(e) => change(r, e.target.value)}>
                    {p.statuses.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </div>
                {isOpen && (
                  <div className="details">
                    <dl>
                      <div><dt>Email</dt><dd><a href={`mailto:${r.email}`}>{r.email}</a></dd></div>
                      <div><dt>Phone</dt><dd><a href={`tel:${(r.phone ?? '').replace(/[^\d+]/g, '')}`}>{r.phone}</a></dd></div>
                      {p.details(r).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v || 'Not given'}</dd></div>)}
                    </dl>
                    {r.message && <blockquote>{r.message}</blockquote>}
                    <ConfirmButton label={`Delete ${p.noun}`} confirm="Delete for good?" what={r.name} onConfirm={() => p.run(() => backend.remove(p.table, r.id), `${r.name} deleted`)} />
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      {rows.length > limit && <button className="btn quiet" onClick={() => setLimit(limit + 100)}>Show more of {plural(rows.length, p.noun)}</button>}
    </>
  );
}
