import { useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Cpu, Layers, RefreshCw, Sprout, Truck } from 'lucide-react';
import Particles from '../fx/Particles';
import type { ShapeName } from '../fx/shapes';

const PHASES: { title: string; desc: string; icon: typeof Cpu; clr: string; shape: ShapeName }[] = [
  { title: 'Collection', desc: 'Waste is collected via partner hubs and volunteer depots.', icon: Truck, clr: 'text-green-400', shape: 'sack' },
  { title: 'Sorting', desc: 'Separated perfectly by physical material properties.', icon: Layers, clr: 'text-sky-400', shape: 'sorted' },
  { title: 'Processing', desc: 'Cleaned, shredded, and melted down to raw pellets.', icon: Cpu, clr: 'text-emerald-400', shape: 'pellets' },
  { title: 'Recycling', desc: 'Pellets are extruded into secondary industrial material.', icon: RefreshCw, clr: 'text-green-500', shape: 'loop' },
  { title: 'Reuse', desc: 'Pristine raw materials deployed to make brand new green goods.', icon: Sprout, clr: 'text-emerald-500', shape: 'sprout' },
];
const HOLD = 4.8; // seconds on each phase

/** The five phases. The particles take the shape of whichever phase is active. */
export default function Journey() {
  const [phase, setPhase] = useState(0);
  const [held, setHeld] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const seen = useInView(box, { margin: '-25%' });
  const reduced = useReducedMotion();
  const playing = seen && !held && !reduced;

  useEffect(() => {
    if (!playing) return;
    const t = setTimeout(() => setPhase((p) => (p + 1) % PHASES.length), HOLD * 1000);
    return () => clearTimeout(t);
  }, [playing, phase]);

  return (
    <div ref={box} onPointerLeave={() => setHeld(false)}>
      <Particles shape={PHASES[phase].shape} count={8400} wide zoom={0.42} size={1.2} className="w-full h-[320px] sm:h-[440px]" />
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 lg:gap-8 relative">
        <div className="hidden lg:block absolute top-[50px] left-[10%] right-[10%] h-0.5 bg-slate-800 z-0 pointer-events-none">
          <motion.div className="h-full bg-gradient-to-r from-green-500 to-sky-400 shadow-[0_0_14px_#34d399]" animate={{ width: `${(phase / (PHASES.length - 1)) * 100}%` }} transition={{ duration: 1.2, ease: [0.3, 0, 0.2, 1] }} />
        </div>
        {PHASES.map((step, idx) => {
          const on = idx === phase;
          return (
            <motion.button
              type="button"
              key={step.title}
              id={`timeline_node_${idx}`}
              data-glow
              aria-pressed={on}
              onPointerEnter={(e) => { if (e.pointerType === 'mouse') { setHeld(true); setPhase(idx); } }}
              onClick={() => setPhase(idx)}
              onFocus={() => setPhase(idx)}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-60px' }}
              transition={{ duration: 0.6, delay: idx * 0.1, ease: [0.16, 1, 0.3, 1] }}
              className={`relative z-10 p-6 rounded-2xl border text-center flex flex-col items-center space-y-4 shadow-xl overflow-hidden transition-colors duration-500 ${on ? 'bg-emerald-950/70 border-emerald-400/50' : 'bg-slate-950/85 border-white/5'}`}
            >
              <span className={`w-[52px] h-[52px] rounded-full bg-slate-900 border-2 flex items-center justify-center transition-all duration-500 ${on ? 'border-green-400 scale-110 shadow-[0_0_26px_rgba(52,211,153,.55)]' : 'border-slate-800'}`}>
                <step.icon className={`w-5 h-5 ${step.clr}`} />
              </span>
              <span className="space-y-1 block">
                <span className="text-[10px] font-bold text-green-500 tracking-widest uppercase block">PHASE 0{idx + 1}</span>
                <span className="text-lg font-bold font-heading text-white block">{step.title}</span>
              </span>
              <span className="text-xs text-slate-400 leading-relaxed max-w-xs">{step.desc}</span>
              {on && playing && <motion.span className="absolute bottom-0 left-0 h-[3px] w-full origin-left bg-gradient-to-r from-green-400 to-sky-400" initial={{ scaleX: 0 }} animate={{ scaleX: 1 }} transition={{ duration: HOLD, ease: 'linear' }} />}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
