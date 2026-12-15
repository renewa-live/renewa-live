import { useMemo, useState, type FormEvent } from 'react';
import { Download } from 'lucide-react';
import Field from '../components/Field';
import { backend } from '../lib/backend';
import { day, downloadCsv, localDate, num, plural } from '../lib/format';
import { MATERIALS, type Material } from '../lib/types';
import type { SectionProps } from './Admin';
import ConfirmButton from './ConfirmButton';

export default function Collections({ data, run }: SectionProps) {
  const blank = { collected_on: localDate(), material: 'Metal' as Material, kg: '', source: '', note: '' };
  const [f, setF] = useState(blank);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [filter, setFilter] = useState('');
  const [limit, setLimit] = useState(50);

  const rows = useMemo(() => data.collections.filter((c) => !filter || c.material === filter), [data.collections, filter]);
  const total = rows.reduce((s, c) => s + c.kg, 0);
  const sources = useMemo(() => [...new Set(data.collections.map((c) => c.source).filter(Boolean))], [data.collections]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    const kg = Number(f.kg);
    if (!(kg > 0 && kg <= 100000)) return setError('Enter a weight between 0 and 1,00,000 kg.');
    if (!f.collected_on) return setError('Choose the date it was collected.');
    setError('');
    setBusy(true);
    const ok = await run(() => backend.addCollection({ ...f, kg, source: f.source.trim(), note: f.note.trim() }), `${num(kg, 2)} kg of ${f.material.toLowerCase()} logged`);
    setBusy(false);
    if (ok) setF({ ...f, kg: '', note: '' }); // keep date, material and place for the next batch
  }

  return (
    <>
      <div className="head"><h1>Collections</h1></div>
      <form className="panel log-form" onSubmit={submit} noValidate>
        <Field label="Weight in kg" error={error || undefined}>
          {(a) => <input {...a} type="number" inputMode="decimal" min="0" step="any" value={f.kg} onChange={(e) => setF({ ...f, kg: e.target.value })} />}
        </Field>
        <Field label="Material">
          {(a) => <select {...a} value={f.material} onChange={(e) => setF({ ...f, material: e.target.value as Material })}>{MATERIALS.map((m) => <option key={m}>{m}</option>)}</select>}
        </Field>
        <Field label="Date collected">
          {(a) => <input {...a} type="date" max={localDate()} value={f.collected_on} onChange={(e) => setF({ ...f, collected_on: e.target.value })} />}
        </Field>
        <Field label="Where from" optional>
          {(a) => <input {...a} list="sources" maxLength={120} value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} />}
        </Field>
        <datalist id="sources">{sources.map((s) => <option key={s} value={s} />)}</datalist>
        <Field label="Note" optional>
          {(a) => <input {...a} maxLength={500} value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} />}
        </Field>
        <button className="btn" disabled={busy}>{busy ? 'Logging…' : 'Log collection'}</button>
      </form>

      <div className="tools">
        <label>Show <select value={filter} onChange={(e) => setFilter(e.target.value)}><option value="">All materials</option>{MATERIALS.map((m) => <option key={m}>{m}</option>)}</select></label>
        <p>{plural(rows.length, 'collection')}, {num(total, 1)} kg</p>
        <button className="btn quiet small" disabled={!rows.length} onClick={() => downloadCsv('collections', rows)}><Download size={17} aria-hidden /> Download CSV</button>
      </div>
      {rows.length === 0 ? (
        <p className="empty">{filter ? `No ${filter.toLowerCase()} logged yet.` : 'No collections logged yet. Use the form above to add the first one. The total on the site goes up as you log.'}</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Date</th><th>Material</th><th className="n">Weight</th><th>Where from</th><th>Note</th><th><span className="sr">Actions</span></th></tr></thead>
            <tbody>
              {rows.slice(0, limit).map((c) => (
                <tr key={c.id}>
                  <td data-label="Date">{day(c.collected_on)}</td>
                  <td data-label="Material"><b>{c.material}</b></td>
                  <td data-label="Weight" className="n">{num(c.kg, 2)} kg</td>
                  <td data-label="Where from">{c.source}</td>
                  <td data-label="Note">{c.note}</td>
                  <td><ConfirmButton label="Delete" confirm="Delete for good?" what={`${num(c.kg, 2)} kg ${c.material}, ${day(c.collected_on)}`} onConfirm={() => run(() => backend.remove('collections', c.id), 'Collection deleted and the total adjusted')} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {rows.length > limit && <button className="btn quiet" onClick={() => setLimit(limit + 100)}>Show more</button>}
    </>
  );
}
