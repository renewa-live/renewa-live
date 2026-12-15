import { useMemo, useState } from 'react';
import { localDate, num } from '../lib/format';
import type { Collection } from '../lib/types';

const WEEKS = 12;

/** Kilograms logged per week (Monday to Sunday) for the last twelve weeks. */
export default function WeeklyChart({ collections }: { collections: Collection[] }) {
  const [active, setActive] = useState<number | null>(null);
  const weeks = useMemo(() => {
    const monday = new Date();
    monday.setHours(0, 0, 0, 0);
    monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7));
    return Array.from({ length: WEEKS }, (_, i) => {
      const start = new Date(monday);
      start.setDate(start.getDate() - (WEEKS - 1 - i) * 7);
      const end = new Date(start);
      end.setDate(end.getDate() + 7);
      const [a, b] = [localDate(start), localDate(end)];
      const kg = collections.reduce((sum, c) => (c.collected_on >= a && c.collected_on < b ? sum + c.kg : sum), 0);
      return { label: start.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), kg };
    });
  }, [collections]);

  const peak = Math.max(...weeks.map((w) => w.kg));
  if (!peak) return <p className="empty">No collections in the last {WEEKS} weeks. Log one and it will show up here.</p>;
  const shown = weeks[active ?? WEEKS - 1];
  return (
    <div className="weekly">
      <p className="readout" aria-live="polite">
        <b>{num(shown.kg, 1)} kg</b> {active === null || active === WEEKS - 1 ? 'this week so far' : `in the week of ${shown.label}`}
      </p>
      <div className="bars" onMouseLeave={() => setActive(null)}>
        {weeks.map((w, i) => (
          <button key={w.label} type="button" className={i === (active ?? WEEKS - 1) ? 'on' : ''} aria-label={`Week of ${w.label}: ${num(w.kg, 1)} kg`}
            onMouseEnter={() => setActive(i)} onFocus={() => setActive(i)} onClick={() => setActive(i)} onBlur={() => setActive(null)}>
            <i style={{ height: `${Math.max((w.kg / peak) * 100, w.kg ? 2 : 0.8)}%` }} />
          </button>
        ))}
      </div>
      <div className="axis" aria-hidden="true"><span>{weeks[0].label}</span><span>{weeks[6].label}</span><span>This week</span></div>
    </div>
  );
}
