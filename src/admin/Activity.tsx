import { dayTime } from '../lib/format';
import type { SectionProps } from './Admin';

export default function Activity({ data }: SectionProps) {
  return (
    <>
      <div className="head"><h1>Activity</h1></div>
      <p className="hint">The last 200 changes, newest first.</p>
      {data.logs.length === 0 ? <p className="empty">Nothing has happened yet.</p> : (
        <ul className="rows log">
          {data.logs.map((l) => <li key={l.id}><div><b>{l.description}</b><span>{l.value}</span><time>{l.createdAt ? dayTime(l.createdAt) : ''}</time></div></li>)}
        </ul>
      )}
    </>
  );
}
