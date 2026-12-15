import { motion, useReducedMotion } from 'motion/react';

const LEAVES = Array.from({ length: 44 }, (_, i) => {
  const a = (i / 44) * Math.PI * 2 + (i % 3) * 0.4;
  const r = 180 + ((i * 71) % 260);
  return { x: Math.cos(a) * r, y: Math.sin(a) * r * 0.75 - 60, turn: ((i * 97) % 720) - 360, size: 14 + (i % 4) * 6, fill: ['#4ade80', '#10b981', '#38bdf8', '#fde047', '#a3e635'][i % 5] };
});

/** A shower of leaves for a moment worth celebrating. */
export default function LeafBurst() {
  if (useReducedMotion()) return null;
  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" aria-hidden="true">
      {LEAVES.map((l, i) => (
        <motion.svg
          key={i} viewBox="0 0 24 24" width={l.size} height={l.size} className="absolute left-1/2 top-1/2"
          initial={{ x: 0, y: 0, scale: 0, rotate: 0, opacity: 1 }}
          animate={{ x: l.x, y: [0, l.y, l.y + 420], scale: [0, 1, 1], rotate: l.turn, opacity: [1, 1, 0] }}
          transition={{ duration: 2.8, times: [0, 0.35, 1], ease: 'easeOut' }}
        >
          <path d="M21 3C10 3 4 8 4 15c0 2 .6 4 1.5 5C8 13 12 9 17 7 12 11 9 15 7.5 21c9 1 14.5-6 13.5-18z" fill={l.fill} />
        </motion.svg>
      ))}
    </div>
  );
}
