import type { CSSProperties } from 'react';

/** Collection truck, facing right. */
export function Truck({ className = '', style }: { className?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 120 66" className={className} style={style} aria-hidden="true">
      <defs>
        <linearGradient id="tk-box" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#34d399" /><stop offset="1" stopColor="#047857" /></linearGradient>
        <linearGradient id="tk-cab" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#f8fafc" /><stop offset="1" stopColor="#94a3b8" /></linearGradient>
        <linearGradient id="tk-beam" x1="0" x2="1"><stop stopColor="#fef08a" stopOpacity=".55" /><stop offset="1" stopColor="#fef08a" stopOpacity="0" /></linearGradient>
      </defs>
      <path d="M106 40 120 34v18l-14-5z" fill="url(#tk-beam)" />
      <g className="fx-bob">
        <path d="M8 12c0-4 3-6 7-6h52c3 0 5 2 5 5v37H8z" fill="url(#tk-box)" />
        <path d="M20 6v42M34 6v42M48 6v42M62 6v42" stroke="#065f46" strokeWidth="1.5" opacity=".55" />
        <g fill="none" stroke="#ecfdf5" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
          <path d="M33 22a9 9 0 0 1 14 1m1-5v5h-5M48 31a9 9 0 0 1-14-1m-1 5v-5h5" />
        </g>
        <path d="M74 18h16c3 0 5 1 6 4l6 14c3 1 4 3 4 6v6H74z" fill="url(#tk-cab)" />
        <path d="M80 22h9c2 0 3 1 4 3l4 10H80z" fill="#0c4a6e" />
        <path d="M83 24h3l-3 8z" fill="#7dd3fc" opacity=".7" />
        <rect x="6" y="46" width="101" height="5" rx="2" fill="#1e293b" />
        <circle cx="104" cy="42" r="2.200" fill="#fef9c3" />
      </g>
      {[25, 90].map((x) => (
        <g key={x}><circle cx={x} cy="54" r="9" fill="#0f172a" stroke="#475569" strokeWidth="2.500" />
          <g className="fx-wheel"><circle cx={x} cy="54" r="4.500" fill="#94a3b8" /><path d={`M${x - 4} 54h8M${x} 50v8`} stroke="#1e293b" strokeWidth="1.400" /></g></g>
      ))}
    </svg>
  );
}

/** One tree. Bare and small until `grown`. */
export function Tree({ grown, kind = 0, delay = 0, className = '', nested }: { grown: boolean; kind?: number; delay?: number; className?: string; nested?: boolean }) {
  return (
    <svg viewBox="0 0 60 90" {...(nested ? { width: 60, height: 90 } : {})} overflow="visible" className={className} aria-hidden="true">
      <path d="M30 90V60m0 12-7-8m7 3 6-7" stroke={grown ? '#92400e' : '#334155'} strokeWidth="3.400" strokeLinecap="round" fill="none" />
      {grown && (
        <g className="fx-grow" style={{ animationDelay: `${delay}s` }}>
          <g className="fx-sway" style={{ animationDelay: `${-delay * 2}s` }}>
            {kind % 3 === 0 ? (
              <><circle cx="30" cy="36" r="22" fill="#15803d" /><circle cx="19" cy="46" r="14" fill="#166534" /><circle cx="41" cy="47" r="14" fill="#166534" /><circle cx="24" cy="30" r="11" fill="#22c55e" /><circle cx="37" cy="25" r="7" fill="#4ade80" /></>
            ) : kind % 3 === 1 ? (
              <><path d="M30 4 48 34H12z" fill="#34d399" /><path d="M30 18 52 52H8z" fill="#10b981" /><path d="M30 34 56 70H4z" fill="#047857" /></>
            ) : (
              <><ellipse cx="30" cy="38" rx="16" ry="30" fill="#0f766e" /><ellipse cx="25" cy="32" rx="8" ry="19" fill="#14b8a6" /><ellipse cx="22" cy="26" rx="3.500" ry="9" fill="#5eead4" /></>
            )}
          </g>
        </g>
      )}
    </svg>
  );
}

function Turbine({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M-2 0 2 0 4 92H-4z" fill="#64748b" />
      <g className="fx-blades" style={{ animationDuration: `${d}s` }}>
        <circle r="62" fill="none" />
        {[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M0-3C7-16 4-44 0-60-4-40-4-16 0-3z" fill="#cbd5e1" />)}
      </g>
      <circle r="4" fill="#f1f5f9" />
    </g>
  );
}

/** Night hills with turbines, trees, a river and a truck that never stops. */
export function Landscape({ truck = true, className = '' }: { truck?: boolean; className?: string }) {
  const trees = [40, 78, 190, 236, 330, 545, 590, 700, 905, 948, 1010, 1150];
  return (
    <div className={`fx-land relative overflow-hidden ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice" className="absolute inset-0 w-full h-full">
        <defs>
          <radialGradient id="ls-moon"><stop stopColor="#bbf7d0" stopOpacity=".5" /><stop offset="1" stopColor="#4ade80" stopOpacity="0" /></radialGradient>
          <linearGradient id="ls-a" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#0b3b3a" /><stop offset="1" stopColor="#020617" /></linearGradient>
          <linearGradient id="ls-b" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#065f46" /><stop offset="1" stopColor="#022c22" /></linearGradient>
          <linearGradient id="ls-c" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#047857" /><stop offset="1" stopColor="#022c22" /></linearGradient>
        </defs>
        {Array.from({ length: 34 }, (_, i) => <circle key={i} className="fx-star" style={{ animationDelay: `${-i * 0.37}s` }} cx={(i * 211) % 1200} cy={(i * 47) % 110} r={i % 5 ? 0.9 : 1.5} fill="#e2e8f0" />)}
        <circle cx="930" cy="70" r="69" fill="url(#ls-moon)" /><circle cx="930" cy="70" r="24" fill="#ecfdf5" /><circle cx="922" cy="64" r="4" fill="#bbf7d0" opacity=".6" /><circle cx="937" cy="78" r="6" fill="#bbf7d0" opacity=".5" />
        <path d="M0 170c120-60 220-50 330-10s230 20 330-20 250-50 340 0 140 20 200 0v120H0z" fill="url(#ls-a)" />
        <Turbine x={420} y={92} s={0.9} d={7} /><Turbine x={500} y={112} s={0.65} d={5.500} /><Turbine x={1080} y={96} s={0.8} d={6.300} />
        <path d="M0 205c160-50 280-30 420-6s260-30 400-28 240 40 380 6v83H0z" fill="url(#ls-b)" />
        {trees.map((x, i) => <g key={x} transform={`translate(${x} ${146 + (i * 13) % 16}) scale(${0.72 + (i % 4) * 0.12})`}><Tree grown nested kind={i} /></g>)}
        <path d="M0 226c200-22 420-14 620-8s400-6 580-4v46H0z" fill="url(#ls-c)" />
        <path d="M0 246h1200v14H0z" fill="#0f172a" /><path className="fx-road" d="M0 253h1200" stroke="#fbbf24" strokeWidth="1.800" strokeDasharray="22 18" opacity=".7" />
      </svg>
      <svg viewBox="0 0 40 14" className="fx-birds absolute top-[22%] w-10"><path d="M2 8c3-5 6-5 8 0 2-5 5-5 8 0M22 5c2-4 5-4 7 0 2-4 4-4 7 0" fill="none" stroke="#94a3b8" strokeWidth="1.400" strokeLinecap="round" /></svg>
      {truck && <div className="fx-drive absolute bottom-[3.5%] left-0"><Truck className="w-20 sm:w-28" /></div>}
    </div>
  );
}

const LITTER = [
  { x: 2, y: 84, s: 46, d: 13, el: <><path d="M18 4h12v8c0 4 6 5 6 14v26c0 4-2 6-6 6H18c-4 0-6-2-6-6V26c0-9 6-10 6-14z" fill="#38bdf8" opacity=".55" /><path d="M17 2h14v5H17z" fill="#e0f2fe" /><path d="M12 30h24v12H12z" fill="#0ea5e9" /><path d="M17 20v32" stroke="#e0f2fe" strokeWidth="2" opacity=".7" /></> },
  { x: 47, y: 14, s: 40, d: 16, el: <><path d="M12 8c0-3 24-3 24 0v42c0 3-24 3-24 0z" fill="#94a3b8" /><ellipse cx="24" cy="8" rx="12" ry="3" fill="#e2e8f0" /><path d="M12 20h24v18H12z" fill="#10b981" /><path d="M17 10v40" stroke="#f8fafc" strokeWidth="2" opacity=".5" /></> },
  { x: 55, y: 80, s: 44, d: 15, el: <><path d="M6 20 24 10l18 10v24L24 54 6 44z" fill="#b45309" /><path d="M6 20 24 30v24L6 44z" fill="#92400e" /><path d="M6 20 24 10l18 10-18 10z" fill="#f59e0b" /><path d="m15 15 18 10v7" stroke="#fde68a" strokeWidth="3" fill="none" opacity=".7" /></> },
  { x: 33, y: 88, s: 36, d: 18, el: <><path d="M19 3h10v13l5 8v28c0 3-2 5-5 5H19c-3 0-5-2-5-5V24l5-8z" fill="#22c55e" opacity=".6" /><path d="M19 22v28" stroke="#dcfce7" strokeWidth="2.500" opacity=".7" /><path d="M14 32h20v10H14z" fill="#dcfce7" opacity=".8" /></> },
];

/** Recyclable things drifting behind the hero. */
export function FloatingItems({ edges = false }: { edges?: boolean }) {
  const spot = [[3, 62], [91, 30], [94, 66], [7, 26]];
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {LITTER.map((l, i) => (
        <svg key={i} viewBox="0 0 48 60" className="fx-float absolute hidden sm:block" style={{ left: `${edges ? spot[i][0] : l.x}%`, top: `${edges ? spot[i][1] : l.y}%`, width: l.s, animationDuration: `${l.d}s`, animationDelay: `${-i * 4}s` }}>{l.el}</svg>
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <svg key={'l' + i} viewBox="0 0 24 24" className="fx-fall absolute" style={{ left: `${(i * 37 + 4) % 100}%`, width: 10 + (i % 4) * 5, animationDuration: `${13 + (i % 5) * 3}s`, animationDelay: `${-i * 2.300}s` }}>
          <path d="M21 3C10 3 4 8 4 15c0 2 .6 4 1.500 5C8 13 12 9 17 7 12 11 9 15 7.500 21c9 1 14.500-6 13.500-18z" fill={['#4ade80', '#10b981', '#2dd4bf', '#a3e635'][i % 4]} />
        </svg>
      ))}
    </div>
  );
}

/** Slow curtains of light for dark sections. */
export function Aurora({ className = '' }: { className?: string }) {
  return <div className={`fx-aurora absolute inset-0 pointer-events-none overflow-hidden ${className}`} aria-hidden="true"><i /><i /><i /></div>;
}

/** Water that fills its box to `level` percent. */
export function Wave({ level }: { level: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden rounded-2xl pointer-events-none" aria-hidden="true">
      <div className="fx-fill absolute inset-x-0 bottom-0" style={{ height: `${Math.min(level, 100)}%` }}>
        {[0, 1].map((k) => (
          <svg key={k} viewBox="0 0 800 40" preserveAspectRatio="none" className={`fx-wave absolute bottom-full left-0 w-[200%] h-5 ${k ? 'fx-wave-b' : ''}`}>
            <path d="M0 20c50-20 150-20 200 0s150 20 200 0 150-20 200 0 150 20 200 0v21H0z" fill={k ? 'rgba(56,189,248,.14)' : 'rgba(16,185,129,.2)'} />
          </svg>
        ))}
        <div className="w-full h-full bg-gradient-to-b from-emerald-500/20 to-sky-500/10" />
      </div>
    </div>
  );
}
