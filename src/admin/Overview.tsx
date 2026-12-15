import { dayTime, num, plural } from '../lib/format';
import { Link } from '../lib/router';
import { Tree, Truck } from '../fx/Scenery';
import { MATERIALS } from '../lib/types';
import type { SectionProps } from './Admin';
import WeeklyChart from './WeeklyChart';

export default function Overview({ data, metrics }: SectionProps) {
  const pct = Math.min((metrics.currentKg / metrics.targetKg) * 100, 100);
  const pending = data.volunteers.filter((v) => v.status === 'Pending Review');
  const fresh = data.initiatives.filter((i) => i.status === 'New');
  const byMaterial = MATERIALS.map((m) => ({ m, kg: data.collections.reduce((s, c) => (c.material === m ? s + c.kg : s), 0) }))
    .filter((x) => x.kg > 0)
    .sort((a, b) => b.kg - a.kg);
  const top = byMaterial[0]?.kg ?? 1;

  return (
    <>
      <div className="head">
        <h1>Overview</h1>
        <Link className="btn small" to="/admin/collections">Log a collection</Link>
      </div>

      <section className="progress">
        <p><strong>{num(metrics.currentKg, 1)} kg</strong> of {num(metrics.targetKg)} kg</p>
        <div className="road" role="img" aria-label={`${num(pct)} percent of the target`}>
          <div className="trees">{Array.from({ length: 10 }, (_, i) => <Tree key={i} grown={pct >= (i + 1) * 10} kind={i} delay={i * 0.1} />)}</div>
          <div className="rig" style={{ left: `${pct}%` }}><Truck /></div>
          <div className="meter"><i style={{ width: `${pct}%` }} /></div>
        </div>
        <p className="hint">{metrics.currentKg >= metrics.targetKg ? 'Target reached. Set a new one in Settings.' : `${num(metrics.targetKg - metrics.currentKg, 1)} kg to go`}</p>
      </section>

      <section>
        <h2>Waiting for you</h2>
        {pending.length + fresh.length === 0 ? (
          <p className="empty">Nothing is waiting. New applications and initiatives will appear here.</p>
        ) : (
          <ul className="rows">
            {pending.slice(0, 5).map((v) => (
              <li key={v.id}><Link to="/admin/volunteers"><b>{v.name}</b><span>Volunteer application, {v.city}</span><time>{dayTime(v.createdAt)}</time></Link></li>
            ))}
            {fresh.slice(0, 5).map((v) => (
              <li key={v.id}><Link to="/admin/initiatives"><b>{v.name}</b><span>New initiative, {v.city}</span><time>{dayTime(v.createdAt)}</time></Link></li>
            ))}
          </ul>
        )}
        {(pending.length > 5 || fresh.length > 5) && <p className="hint">Showing the newest. {plural(pending.length, 'application')} and {plural(fresh.length, 'initiative')} in total.</p>}
      </section>

      <div className="split">
        <section>
          <h2>Collected each week</h2>
          <WeeklyChart collections={data.collections} />
        </section>
        <section>
          <h2>Logged by material</h2>
          {byMaterial.length === 0 ? <p className="empty">Log a collection to see the mix.</p> : (
            <dl className="mix">
              {byMaterial.map(({ m, kg }) => (
                <div key={m}><dt>{m}</dt><dd>{num(kg, 1)} kg</dd><i style={{ width: `${(kg / top) * 100}%` }} /></div>
              ))}
            </dl>
          )}
        </section>
      </div>

      <section>
        <h2>On the public site</h2>
        <dl className="facts">
          <div><dt>Volunteers</dt><dd>{num(metrics.volunteersCount)}</dd></div>
          <div><dt>Events</dt><dd>{num(metrics.eventsCount)}</dd></div>
          <div><dt>Communities</dt><dd>{num(metrics.communitiesCount)}</dd></div>
          <div><dt>Schools</dt><dd>{num(metrics.schoolsCount)}</dd></div>
        </dl>
        <p className="hint"><Link to="/admin/settings">Edit these figures</Link></p>
      </section>
    </>
  );
}
