import { useState, type FormEvent } from 'react';
import Field from '../components/Field';
import { backend } from '../lib/backend';
import { num } from '../lib/format';
import type { Metrics } from '../lib/types';
import type { SectionProps } from './Admin';

const FIGURES: [keyof Metrics, string, string?][] = [
  ['targetKg', 'Collection target in kg'],
  ['currentKg', 'Collected so far in kg', 'Goes up by itself as you log collections. Change it only to correct a mistake.'],
  ['volunteersCount', 'Volunteers', 'Goes up by itself as you approve people.'],
  ['eventsCount', 'Events held'],
  ['communitiesCount', 'Communities'],
  ['schoolsCount', 'Schools'],
];

export default function Settings({ metrics, run }: SectionProps) {
  // Only edited fields are kept, so a collection logged meanwhile is not overwritten.
  const [edits, setEdits] = useState<Partial<Record<keyof Metrics, string>>>({});
  const [errors, setErrors] = useState<Partial<Record<keyof Metrics, string>>>({});
  const [busy, setBusy] = useState(false);
  const [pw, setPw] = useState('');
  const [pwError, setPwError] = useState('');

  const changed = FIGURES.filter(([k]) => edits[k] !== undefined && edits[k] !== String(metrics[k]));

  async function save(e: FormEvent) {
    e.preventDefault();
    const bad: typeof errors = {};
    const next: Partial<Metrics> = {};
    for (const [k] of changed) {
      const n = Number(edits[k]);
      const whole = k !== 'currentKg' && k !== 'targetKg';
      if (edits[k]!.trim() === '' || !Number.isFinite(n) || n < 0 || n > 1e9 || (k === 'targetKg' && n < 1)) bad[k] = k === 'targetKg' ? 'Enter a number of 1 or more.' : 'Enter a number of 0 or more.';
      else if (whole && !Number.isInteger(n)) bad[k] = 'Enter a whole number.';
      else next[k] = n;
    }
    setErrors(bad);
    if (Object.keys(bad).length) return;
    setBusy(true);
    if (await run(() => backend.saveMetrics(next), 'Figures saved and live on the site')) setEdits({});
    setBusy(false);
  }

  async function savePassword(e: FormEvent) {
    e.preventDefault();
    if (pw.length < 12) return setPwError('Use at least 12 characters.');
    setPwError('');
    if (await run(() => backend.changePassword(pw), 'Password changed')) setPw('');
  }

  return (
    <>
      <div className="head"><h1>Settings</h1></div>
      <form className="panel" onSubmit={save} noValidate>
        <h2>Figures on the public site</h2>
        <div className="grid">
          {FIGURES.map(([k, label, hint]) => (
            <Field key={k} label={label} hint={hint} error={errors[k]}>
              {(a) => <input {...a} type="number" min="0" step="any" value={edits[k] ?? String(metrics[k])} onChange={(e) => setEdits({ ...edits, [k]: e.target.value })} />}
            </Field>
          ))}
        </div>
        {changed.length > 0 && <p className="hint">Not saved yet: {changed.map(([k, l]) => `${l} (was ${num(metrics[k], 2)})`).join(', ')}</p>}
        <button className="btn" disabled={busy || changed.length === 0}>{busy ? 'Saving…' : 'Save figures'}</button>
      </form>
      <form className="panel" onSubmit={savePassword} noValidate>
        <h2>Your password</h2>
        <div className="grid">
          <Field label="New password" error={pwError || undefined} hint="At least 12 characters.">
            {(a) => <input {...a} type="password" autoComplete="new-password" value={pw} onChange={(e) => setPw(e.target.value)} />}
          </Field>
        </div>
        <button className="btn quiet" disabled={!pw}>Change password</button>
      </form>
    </>
  );
}
