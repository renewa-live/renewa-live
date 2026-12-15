import type { CSSProperties, ReactNode } from 'react';
import { Truck, Tree } from './Scenery';

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

function Stage({ children, tint }: { children: ReactNode; tint: string }) {
  return (
    <div className="fx-stage" style={{ '--tint': tint } as CSSProperties} aria-hidden="true">
      <svg viewBox="0 0 320 140">{children}</svg>
    </div>
  );
}

const Bottle = ({ fill = '#38bdf8' }: { fill?: string }) => (
  <g><path d="M-5-40H5v7c0 4 5 6 5 13V-3c0 2-1 3-3 3H-7c-2 0-3-1-3-3v-17c0-7 5-9 5-13z" fill={fill} opacity=".75" /><path d="M-6-43H6v5H-6z" fill="#f8fafc" /><path d="M-10-19h20v8h-20z" fill="#f8fafc" opacity=".75" /></g>
);
const Can = ({ fill = '#38bdf8' }: { fill?: string }) => (
  <g><rect x="-8" y="-27" width="16" height="27" rx="2.500" fill="#cbd5e1" /><rect x="-8" y="-20" width="16" height="12" fill={fill} /><path d="M-4-25v23" stroke="#fff" strokeWidth="1.600" opacity=".7" /></g>
);
const Gear = ({ x, y, r, back }: { x: number; y: number; r: number; back?: boolean }) => (
  <g transform={`translate(${x} ${y})`}><g className={back ? 'fx-spin fx-back' : 'fx-spin'}>
    <circle r={r * 1.35} fill="none" />
    {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-r * 0.18} y={-r * 1.3} width={r * 0.36} height={r * 0.5} fill="#94a3b8" transform={`rotate(${i * 45})`} />)}
    <circle r={r} fill="#64748b" /><circle r={r * 0.4} fill="#0f172a" />
  </g></g>
);

function Plastic() {
  return (
    <Stage tint="#22c55e">
      <path d="M8 104h150" stroke="#334155" strokeWidth="12" strokeLinecap="round" /><path className="fx-belt" d="M8 98h150" stroke="#64748b" strokeWidth="2" strokeDasharray="8 8" />
      {[20, 60, 100, 140].map((x) => <circle key={x} cx={x} cy="104" r="3.500" fill="#94a3b8" />)}
      {[0, 1, 2].map((i) => <g key={i} className="fx-carry" style={delay(-i * 2)}><g transform="translate(0 97)"><Bottle fill={['#38bdf8', '#4ade80', '#a78bfa'][i]} /></g></g>)}
      <path d="M142 34h62l-8 30h-46z" fill="#475569" /><rect x="146" y="62" width="54" height="56" rx="4" fill="#1e293b" stroke="#475569" strokeWidth="2" />
      <Gear x={163} y={84} r={10} /><Gear x={184} y={84} r={10} back /><rect x="152" y="104" width="42" height="5" rx="2" className="fx-blink" fill="#22c55e" />
      <path d="M200 92h26l8 10" stroke="#475569" strokeWidth="9" fill="none" />
      {Array.from({ length: 9 }, (_, i) => <path key={i} className="fx-drop" style={delay(-i * 0.24)} d={`M${236 + (i * 7) % 26} 96l5-3 3 5-5 3z`} fill={['#38bdf8', '#4ade80', '#a78bfa'][i % 3]} />)}
      <path d="M222 136c8-18 24-24 38-24s32 8 38 24z" fill="#166534" />
      {Array.from({ length: 22 }, (_, i) => <circle key={i} cx={230 + (i * 17) % 62} cy={134 - ((i * 7) % 5) * (3 + (i % 3)) * 0.9} r="3.200" fill={['#4ade80', '#22c55e', '#86efac'][i % 3]} />)}
    </Stage>
  );
}

function Paper() {
  return (
    <Stage tint="#f59e0b">
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="fx-sheet" style={delay(-i * 1.1)}><g transform="translate(52 14)"><rect width="26" height="32" rx="2" fill={i % 2 ? '#fde68a' : '#f8fafc'} /><path d="M5 8h16M5 14h16M5 20h10" stroke="#94a3b8" strokeWidth="2" /></g></g>
      ))}
      <path d="M18 70h92l-9 58H27z" fill="#78350f" /><path d="M23 84h82l-7 40H30z" fill="#d97706" /><path className="fx-slosh" d="M22 84c14-7 28-7 42 0s28 7 42 0v10H24z" fill="#fbbf24" />
      {[0, 1, 2].map((i) => <circle key={i} className="fx-bubble" style={delay(-i * 0.8)} cx={44 + i * 20} cy="118" r={3 + i} fill="#fde68a" />)}
      <path className="fx-web" d="M104 100c26 0 22-44 48-44s22 40 46 40 24-34 48-34h66" fill="none" stroke="#fef3c7" strokeWidth="7" />
      <path className="fx-belt" d="M104 100c26 0 22-44 48-44s22 40 46 40 24-34 48-34h66" fill="none" stroke="#f59e0b" strokeWidth="1.600" strokeDasharray="8 8" />
      {[[152, 75, 15], [198, 78, 14], [246, 81, 15]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y})`}><g className={i === 1 ? 'fx-spin fx-back' : 'fx-spin'}><circle r={r} fill="#475569" stroke="#94a3b8" strokeWidth="3" /><path d={`M${-r + 4} 0H${r - 4}M0 ${-r + 4}V${r - 4}`} stroke="#cbd5e1" strokeWidth="2.500" /></g></g>)}
      <g><rect x="268" y="112" width="46" height="8" fill="#fef3c7" /><rect x="266" y="120" width="46" height="8" fill="#fde68a" /><rect x="269" y="128" width="46" height="8" fill="#fef3c7" /></g>
    </Stage>
  );
}

function Metal() {
  return (
    <Stage tint="#38bdf8">
      <path d="M10 12h300" stroke="#475569" strokeWidth="6" /><path d="M10 12h300" stroke="#94a3b8" strokeWidth="1.500" strokeDasharray="10 8" />
      <g className="fx-crane"><rect x="46" y="8" width="28" height="10" rx="2" fill="#facc15" />
        <g className="fx-hoist"><path d="M60-30v66" stroke="#cbd5e1" strokeWidth="2.500" /><path d="M40 36h40v12H40z" fill="#dc2626" /><path d="M40 48h12v6H40zM68 48h12v6H68z" fill="#e2e8f0" />
          <g className="fx-held"><g transform="translate(50 82) rotate(-12)"><Can /></g><g transform="translate(66 84) rotate(9)"><Can fill="#f472b6" /></g><g transform="translate(58 96) rotate(80)"><Can fill="#4ade80" /></g></g></g></g>
      <path d="M20 136c4-18 20-26 40-26s38 8 44 26z" fill="#334155" />{[[36, 132, -20], [56, 128, 70], [78, 134, 20]].map(([x, y, a], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${a})`}><Can fill={['#38bdf8', '#facc15', '#f472b6'][i]} /></g>)}
      <path d="M172 72h70l-7 64h-56z" fill="#1e293b" stroke="#475569" strokeWidth="3" /><ellipse cx="207" cy="73" rx="34" ry="8" fill="#7c2d12" /><ellipse className="fx-glow" cx="207" cy="74" rx="29" ry="6" fill="#fb923c" />
      {[0, 1, 2, 3].map((i) => <circle key={i} className="fx-spark" style={delay(-i * 0.45)} cx={190 + i * 11} cy="70" r="2" fill="#fde047" />)}
      <path className="fx-glow" d="M186 92h42v22h-42z" fill="#ea580c" /><path d="M196 92v22M207 92v22M218 92v22" stroke="#1e293b" strokeWidth="3" />
      <path className="fx-pour" d="M240 104c16 0 18 4 18 20" fill="none" stroke="#fb923c" strokeWidth="5" strokeLinecap="round" /><path d="M248 124h58v12h-58z" fill="#475569" /><path className="fx-glow" d="M252 124h50v5h-50z" fill="#fdba74" /><path d="m272 104 6-7h28l6 7zM272 104h40v8h-40z" fill="#cbd5e1" />
    </Stage>
  );
}

function Glass() {
  const c = ['#22c55e', '#f59e0b', '#bae6fd'];
  return (
    <Stage tint="#10b981">
      <defs><clipPath id="gl-b"><path d="M-8-78H8v20c0 10 10 12 10 26V-4c0 3-2 4-5 4h-26c-3 0-5-1-5-4v-28c0-14 10-16 10-26z" /></clipPath></defs>
      {[60, 160, 260].map((x, i) => (
        <g key={x} transform={`translate(${x} 128)`}>
          <ellipse rx="34" ry="5" cy="2" fill="#0f172a" />
          <g clipPath="url(#gl-b)"><rect x="-20" y="-80" width="40" height="82" fill={c[i]} opacity=".12" />
            <g className="fx-rise" style={delay(i * 0.9)}><rect x="-20" y="-60" width="40" height="64" fill={c[i]} opacity=".8" />{Array.from({ length: 12 }, (_, k) => <path key={k} d={`M${-18 + (k * 11) % 34} ${-56 + (k * 17) % 54}l6-5 4 7z`} fill="#fff" opacity={0.18 + (k % 3) * 0.14} />)}</g></g>
          <path d="M-8-78H8v20c0 10 10 12 10 26V-4c0 3-2 4-5 4h-26c-3 0-5-1-5-4v-28c0-14 10-16 10-26z" fill="none" stroke={c[i]} strokeWidth="2.500" /><path d="M-11-28v20" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6" />
          {[0, 1, 2, 3].map((k) => <path key={k} className="fx-shard" style={delay(i * 0.9 - k * 0.35)} d={`M${-6 + k * 4}-104l5-4 3 6-5 3z`} fill={c[i]} />)}
          <path className="fx-twinkle" style={delay(i * 0.9 + 2.600)} d="M22-70l2.500 6.500 6.500 2.500-6.500 2.500L22-52l-2.500-6.500L13-61l6.500-2.500z" fill="#fff" />
        </g>
      ))}
    </Stage>
  );
}

function EWaste() {
  const traces = ['M128 52H88V24H34', 'M128 68H20', 'M128 84H92v30H40', 'M192 52h36V22h58', 'M192 68h108', 'M192 84h40v32h50', 'M148 40V12h-30', 'M172 40V10h36', 'M148 100v30h-24', 'M172 100v28h30'];
  const ends = [[34, 24], [20, 68], [40, 114], [286, 22], [300, 68], [282, 116], [118, 12], [208, 10], [124, 130], [202, 128]];
  return (
    <Stage tint="#818cf8">
      <rect x="4" y="3" width="312" height="134" rx="10" fill="#1e1b4b" opacity=".55" />
      {traces.map((d, i) => <g key={i}><path d={d} fill="none" stroke="#4338ca" strokeWidth="2.500" /><path className="fx-pulse" style={delay(-i * 0.37)} d={d} pathLength="100" fill="none" stroke={i % 3 ? '#a5b4fc' : '#fde047'} strokeWidth="3" strokeLinecap="round" strokeDasharray="10 100" /></g>)}
      {ends.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="6" fill="#312e81" stroke="#eab308" strokeWidth="2.500" /><circle className="fx-blink" style={delay(-i * 0.3)} cx={x} cy={y} r="2.600" fill="#fde047" /></g>)}
      <rect x="128" y="38" width="64" height="62" rx="6" fill="#0f172a" stroke="#818cf8" strokeWidth="2.500" /><rect x="140" y="50" width="40" height="38" rx="3" fill="#312e81" />
      <g transform="translate(160 69)"><g className="fx-spin fx-slow"><circle r="15" fill="none" /><g fill="none" stroke="#c7d2fe" strokeWidth="3" strokeLinecap="round">{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M-3-11A11 11 0 0 1 8.500-7m.5-5v5.500H3.500" />)}</g></g></g>
      <g className="fx-scan"><rect x="4" y="3" width="3" height="134" fill="#a5b4fc" /><rect x="-36" y="3" width="40" height="134" fill="url(#ew-s)" /></g><defs><linearGradient id="ew-s" x1="0" x2="1"><stop stopColor="#818cf8" stopOpacity="0" /><stop offset="1" stopColor="#818cf8" stopOpacity=".35" /></linearGradient></defs>
    </Stage>
  );
}

function Organic() {
  return (
    <Stage tint="#14b8a6">
      <g transform="translate(276 28)"><circle className="fx-glow" r="22" fill="#fde047" opacity=".25" /><circle r="12" fill="#fde047" /><g className="fx-spin fx-slow"><circle r="20" fill="none" />{Array.from({ length: 8 }, (_, i) => <path key={i} transform={`rotate(${i * 45})`} d="M0-16v-5" stroke="#fde047" strokeWidth="2.500" strokeLinecap="round" />)}</g></g>
      <path d="M0 104c50-8 110-8 160-3s110 4 160-2v41H0z" fill="#451a03" /><path d="M0 116c60-6 120 2 180-1s100-2 140 1v24H0z" fill="#292524" />
      {Array.from({ length: 16 }, (_, i) => <circle key={i} cx={(i * 53) % 316 + 4} cy={113 + (i * 11) % 22} r={1.500 + (i % 3)} fill={['#78350f', '#a16207', '#3f6212'][i % 3]} />)}
      {[0, 1, 2].map((i) => <g key={i} className="fx-scrap" style={delay(-i * 1.400)}><g transform={`translate(${36 + i * 26} 0)`}>{i === 0 ? <><circle r="9" fill="#ef4444" /><path d="M0-8c0-4 2-6 5-7" stroke="#65a30d" strokeWidth="2.500" fill="none" /></> : i === 1 ? <path d="M-9 4C-8-8 4-11 10-9 10 3 2 9-9 4z" fill="#84cc16" /> : <path d="M-9-4c3 10 14 11 19 3-6 2-13 1-19-3z" fill="#facc15" />}</g></g>)}
      {[142, 184, 226].map((x, i) => (
        <g key={x} transform={`translate(${x} 103)`}><g className="fx-sprout" style={delay(i * 0.5)}>
          <path d={`M0 0C-3-14 3-22 0-${34 + i * 10}`} stroke="#22c55e" strokeWidth="4" fill="none" strokeLinecap="round" />
          <g transform={`translate(0 -${34 + i * 10})`}><path d="M0 0C4-16 18-20 28-18 26-4 14 4 0 0z" fill="#4ade80" /><path d="M0 2C-4-12-16-15-25-12-22 0-12 7 0 2z" fill="#16a34a" /></g>
          {i > 0 && <g transform="translate(0 -22)"><path d="M0 0C3-9 11-12 18-10 16-1 8 3 0 0z" fill="#22c55e" /></g>}
        </g></g>
      ))}
      <path className="fx-worm" d="M60 128c6-6 10 6 16 0s10 6 16 0" stroke="#fda4af" strokeWidth="4.500" strokeLinecap="round" fill="none" />
    </Stage>
  );
}

export const METHOD_SCENES: Record<string, () => ReactNode> = { plastic: Plastic, paper: Paper, metal: Metal, glass: Glass, ewaste: EWaste, organic: Organic };

/* ---- Toolkit steps ---- */

const Small = ({ children }: { children: ReactNode }) => <div className="fx-small" aria-hidden="true"><svg viewBox="0 0 180 110" className="w-full h-full">{children}</svg></div>;

const Audit = () => (
  <Small>
    {[[26, 46, '#38bdf8'], [60, 66, '#4ade80'], [94, 34, '#f59e0b'], [128, 54, '#a78bfa']].map(([x, h, c], i) => (
      <g key={i}><rect x={+x} y={98 - +h} width="24" height={+h} rx="4" fill={`${c}`} opacity=".85" className="fx-bar" style={delay(i * 0.15)} /><path d={`M${+x + 6} ${98 - +h}c2-7 10-7 12 0`} fill={`${c}`} /></g>
    ))}
    <path d="M12 99h156" stroke="#475569" strokeWidth="2" />
    <g className="fx-look"><circle cx="46" cy="46" r="21" fill="rgba(186,230,253,.16)" stroke="#e2e8f0" strokeWidth="4.500" /><path d="m61 61 17 17" stroke="#e2e8f0" strokeWidth="7" strokeLinecap="round" /><path d="M34 40a14 14 0 0 1 10-8" stroke="#fff" strokeWidth="3" strokeLinecap="round" fill="none" opacity=".8" /></g>
  </Small>
);
const PEOPLE = [['#4ade80', '#fcd9b6'], ['#38bdf8', '#c68642'], ['#f59e0b', '#8d5524'], ['#a78bfa', '#e0ac69']];
const Person = ({ x, y, i, s = 1 }: { x: number; y: number; i: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><g className="fx-pop" style={delay(i * 0.22)}><circle r="17" fill="#0f172a" stroke={PEOPLE[i % 4][0]} strokeWidth="2.500" /><circle cy="-4" r="6.500" fill={PEOPLE[i % 4][1]} /><path d="M-10.500 12c1-9 6-10.500 10.500-10.500S9.500 3 10.500 12A17 17 0 0 1-10.500 12z" fill={PEOPLE[i % 4][0]} /><path d="M-6.500-5c0-8 13-8 13 0-3-3-10-3-13 0z" fill="#1c1917" /></g></g>
);
const Team = () => (
  <Small>
    <g fill="none" stroke="#34d399" strokeWidth="2.500" strokeDasharray="5 6" className="fx-link"><path d="M90 30 38 78M90 30l52 48M38 78h104M90 30v48" /></g>
    <Person x={90} y={28} i={0} s={1.250} /><Person x={36} y={80} i={1} /><Person x={90} y={84} i={2} /><Person x={144} y={80} i={3} />
  </Small>
);
const Bins = () => (
  <Small>
    {[['#3b82f6', 30], ['#22c55e', 90], ['#f59e0b', 150]].map(([c, x], i) => (
      <g key={i} transform={`translate(${x} 100)`}>
        <g className="fx-toss" style={delay(i * 0.8)}><g transform="translate(0 -52) scale(.6)">{i === 0 ? <Bottle /> : i === 1 ? <path d="M-10-18C-8-34 8-36 16-34 16-18 6-10-10-18z" fill="#86efac" /> : <Can fill="#f472b6" />}</g></g>
        <path d="M-19-46h38l-4 46h-30z" fill={`${c}`} /><path d="M-10-38l2 32M0-38v32M10-38 8-6" stroke="#020617" strokeWidth="2.500" opacity=".25" />
        <g className="fx-lid" style={delay(i * 0.8)}><rect x="-23" y="-53" width="46" height="7" rx="3" fill={`${c}`} /><rect x="-6" y="-57" width="12" height="5" rx="2" fill={`${c}`} /></g>
      </g>
    ))}
    <path d="M6 101h168" stroke="#475569" strokeWidth="2" />
  </Small>
);
const Partner = () => (
  <div className="fx-small relative" aria-hidden="true">
    <svg viewBox="0 0 180 110" className="absolute inset-0 w-full h-full">
      <path d="M8 92V56l14-10v10l14-10v10l14-10v46z" fill="#334155" /><path d="M14 66h8v8h-8zM28 66h8v8h-8zM14 80h8v12h-8z" fill="#fde047" className="fx-glow" /><path d="M40 46V24h8v22" fill="#475569" />
      {[0, 1, 2].map((i) => <circle key={i} className="fx-smoke" style={delay(-i * 1)} cx="44" cy="20" r="5" fill="#86efac" />)}
      <path d="M134 92V50l20-14 20 14v42z" fill="#065f46" /><path d="M147 92V72h14v20z" fill="#022c22" /><path d="M148 58a7 7 0 1 1 12 5" stroke="#4ade80" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M0 98h180" stroke="#1e293b" strokeWidth="11" /><path className="fx-road" d="M0 98h180" stroke="#fbbf24" strokeWidth="1.600" strokeDasharray="10 8" />
    </svg>
    <div className="fx-shuttle absolute bottom-[9%] left-[16%] w-[34%]"><Truck className="w-full" /></div>
  </div>
);
const Measure = () => (
  <Small>
    <path d="M16 8v90h156" stroke="#475569" strokeWidth="2.500" fill="none" /><path d="M16 74h156M16 50h156M16 26h156" stroke="#334155" strokeDasharray="3 5" />
    {[24, 34, 30, 48, 58, 74].map((h, i) => <rect key={i} x={27 + i * 24} y={97 - h} width="15" height={h} rx="3" fill={i === 5 ? '#4ade80' : '#047857'} className="fx-bar" style={delay(i * 0.12)} />)}
    <path className="fx-line" pathLength="100" d="M34 66 58 56 82 60 106 42 130 32 156 12" fill="none" stroke="#38bdf8" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="100" /><circle className="fx-blink" cx="156" cy="12" r="5" fill="#e0f2fe" />
  </Small>
);
export const TOOLKIT_SCENES = [Audit, Team, Bins, Partner, Measure];

/* ---- "Why ReneweA exists" cards ---- */

const Reduce = () => (
  <Small>
    {[0, 1, 2].map((i) => <g key={i} className="fx-tumble" style={delay(-i * 1.200)}><g transform={`translate(${74 + i * 16} 22) scale(.62)`}>{i === 0 ? <Bottle /> : i === 1 ? <Can /> : <Bottle fill="#4ade80" />}</g></g>)}
    <path d="M58 52h64l-7 54H65z" fill="#059669" /><path d="M54 45h72v9H54z" fill="#34d399" />
    <g fill="none" stroke="#ecfdf5" strokeWidth="3.500" strokeLinecap="round" strokeLinejoin="round" transform="translate(90 80)"><g className="fx-spin fx-slow"><circle r="17" fill="none" stroke="none" />{[0, 120, 240].map((a) => <path key={a} transform={`rotate(${a})`} d="M-4-12.500A13 13 0 0 1 10-8m.5-6v6.500H4" />)}</g></g>
  </Small>
);
const Protect = () => (
  <Small>
    <path d="M0 104c50-12 120-12 180 0v6H0z" fill="#065f46" />
    <g transform="translate(18 40) scale(.72)"><Tree grown nested kind={1} delay={0.3} /></g><g transform="translate(64 2) scale(1.130)"><Tree grown nested kind={0} /></g><g transform="translate(126 34) scale(.8)"><Tree grown nested kind={2} delay={0.6} /></g>
    <path className="fx-flap" d="M20 22c4-6 8-6 11 0 3-6 7-6 11 0" fill="none" stroke="#bae6fd" strokeWidth="2.500" strokeLinecap="round" />
  </Small>
);
const Impact = () => (
  <Small>
    {[22, 36, 50].map((r, i) => <circle key={r} className="fx-ring" style={delay(i * 0.9)} cx="90" cy="54" r={r} fill="none" stroke="#38bdf8" strokeWidth="1.600" />)}
    <g className="fx-link" stroke="#38bdf8" strokeWidth="2" strokeDasharray="4 5"><path d="M90 54 30 26M90 54l62-26M90 54 36 88M90 54l58 34" /></g>
    <Person x={28} y={26} i={1} s={0.8} /><Person x={152} y={26} i={2} s={0.8} /><Person x={34} y={88} i={3} s={0.8} /><Person x={148} y={88} i={1} s={0.8} /><Person x={90} y={54} i={0} s={1.250} />
  </Small>
);
export const VALUE_SCENES = [Reduce, Protect, Impact];

/** Collection hubs joined by moving arcs. Not a map: spacing only suggests direction. */
export function HubNetwork({ className = '' }: { className?: string }) {
  const hubs: [string, number, number][] = [['Mumbai', 70, 60], ['Hyderabad', 208, 108], ['Bangalore', 178, 206]];
  const arcs = ['M208 108C170 40 110 30 70 60', 'M208 108c40 30 30 84-30 98', 'M178 206C110 200 60 140 70 60'];
  return (
    <svg viewBox="0 0 300 250" className={className} aria-hidden="true">
      <defs><radialGradient id="hn-d" gradientUnits="userSpaceOnUse" cx="150" cy="125" r="150"><stop stopColor="#34d399" stopOpacity=".5" /><stop offset="1" stopColor="#34d399" stopOpacity="0" /></radialGradient>
        <pattern id="hn-p" width="11" height="11" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1.500" fill="#fff" /></pattern><mask id="hn-m"><rect width="300" height="250" fill="url(#hn-p)" /></mask></defs>
      <rect width="300" height="250" fill="url(#hn-d)" mask="url(#hn-m)" />
      {arcs.map((d, i) => <g key={i}><path d={d} fill="none" stroke="#10b981" strokeWidth="1.600" opacity=".45" /><path className="fx-pulse" style={delay(-i * 0.8)} d={d} pathLength="100" fill="none" stroke="#a7f3d0" strokeWidth="3.500" strokeLinecap="round" strokeDasharray="9 100" /></g>)}
      {hubs.map(([name, x, y], i) => <g key={name}><circle className="fx-ring" style={delay(i * 0.7)} cx={x} cy={y} r="18" fill="none" stroke="#4ade80" strokeWidth="2" /><circle cx={x} cy={y} r={i === 1 ? 8 : 6} fill="#4ade80" /><circle cx={x} cy={y} r="2.500" fill="#022c22" /><text x={x + (i === 0 ? -8 : 14)} y={y + (i === 0 ? -16 : 5)} fill="#e2e8f0" fontSize="13" fontWeight="600" textAnchor={i === 0 ? 'middle' : 'start'}>{name}</text></g>)}
    </svg>
  );
}

/** A plant that grows with the form. `stage` runs from 0 to 1. */
export function GrowingPlant({ stage }: { stage: number }) {
  const leaf = (at: number) => ({ transform: `scale(${stage >= at ? 1 : 0})` });
  return (
    <svg viewBox="0 0 120 150" className="fx-plant w-24 h-[7.500rem] sm:w-28 sm:h-[8.750rem]" aria-hidden="true">
      <path d="M60 112C56 84 66 62 60 28" pathLength="100" stroke="#22c55e" strokeWidth="5" strokeLinecap="round" fill="none" strokeDasharray="100" style={{ strokeDashoffset: 78 - stage * 78 }} />
      {([[0.25, 60, 92, 'M0 0C10-18 30-20 42-16 36 0 18 8 0 0z', '#16a34a'], [0.5, 60, 78, 'M0 0C-10-18-30-20-42-16-36 0-18 8 0 0z', '#22c55e'], [0.75, 62, 56, 'M0 0C8-16 26-18 36-14 31 0 16 7 0 0z', '#4ade80']] as const).map(([at, x, y, d, c]) => <g key={at} transform={`translate(${x} ${y})`}><path d={d} fill={c} style={leaf(at)} /></g>)}
      <g transform="translate(60 28)"><g style={leaf(1)}>{[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} transform={`rotate(${a}) translate(0 -13)`} rx="7" ry="11" fill="#fde047" />)}<circle r="7.500" fill="#b45309" /></g></g>
      <path d="M32 110h56l-7 36H39z" fill="#b45309" /><path d="M28 104h64v10H28z" fill="#d97706" /><ellipse cx="60" cy="105" rx="27" ry="3.500" fill="#451a03" />
    </svg>
  );
}

/** Rocket for the toolkit header. */
export function Rocket() {
  return (
    <svg viewBox="0 0 120 220" className="fx-rocket" aria-hidden="true">
      <defs><linearGradient id="rk" x1="0" x2="1"><stop stopColor="#f8fafc" /><stop offset="1" stopColor="#94a3b8" /></linearGradient><linearGradient id="rf" x1="0" y1="0" x2="0" y2="1"><stop stopColor="#fef9c3" /><stop offset=".4" stopColor="#4ade80" /><stop offset="1" stopColor="#10b981" stopOpacity="0" /></linearGradient></defs>
      <path className="fx-flame" d="M44 128c-4 34 8 60 16 84 8-24 20-50 16-84z" fill="url(#rf)" />
      <path d="M36 88c-16 10-20 26-18 46l22-14zM84 88c16 10 20 26 18 46l-22-14z" fill="#059669" /><path d="M60 4c24 24 30 60 22 122H38C30 64 36 28 60 4z" fill="url(#rk)" /><path d="M60 4c10 10 17 23 21 38H39C43 27 50 14 60 4z" fill="#10b981" />
      <circle cx="60" cy="66" r="13" fill="#0c4a6e" stroke="#475569" strokeWidth="4" /><path d="M53 70c1-10 8-12 14-11-1 8-6 13-14 11z" fill="#4ade80" /><path d="M42 122h36v8H42z" fill="#475569" />
    </svg>
  );
}
