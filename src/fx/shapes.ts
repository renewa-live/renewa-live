/** Point clouds for <Particles>. Coordinates run from about -1 to 1. Points come in triples so the loop can spin seamlessly. */
export type ShapeName = 'sack' | 'sorted' | 'pellets' | 'loop' | 'sprout' | 'globe';

const TAU = Math.PI * 2;

function random(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Point = [number, number, number];

/** Three chasing arrows. `i` picks the arrow. */
function loop(r: () => number, i: number, u: number, v: number, w: number): Point {
  const head = u > 0.72;
  const span = TAU / 3;
  let angle: number, half: number;
  if (head) {
    const k = 1 - Math.sqrt(1 - (u - 0.72) / 0.28); // even spread over a triangle
    angle = 0.66 * span + k * 0.27 * span;
    half = 0.27 * (1 - k);
  } else {
    angle = (u / 0.72) * 0.66 * span;
    half = 0.13;
  }
  const radius = 0.8 + (v * 2 - 1) * half;
  const a = -angle - i * span + Math.PI / 2;
  // Each band rolls over once, like a folded strip.
  const z = Math.sin((angle / span) * Math.PI) * (v - 0.5) * 0.35 + (w - 0.5) * 0.05;
  return [Math.cos(a) * radius, Math.sin(a) * radius, z];
}

function sack(u: number, v: number): Point {
  const y = u * 2 - 1;
  const neck = 0.62;
  let radius: number;
  if (y > neck) radius = 0.16 + (y - neck) * 0.75;
  else {
    const k = (y + 1) / (1 + neck);
    radius = 0.16 + 0.56 * Math.sqrt(Math.max(0, 1 - Math.pow(k, 3.2))) * Math.min(1, 0.72 + k * 1.6);
  }
  const a = v * TAU;
  const fold = 1 + 0.05 * Math.sin(a * 7) * (y > 0.2 ? 1.8 : 0.6);
  return [Math.cos(a) * radius * fold, y * 0.86, Math.sin(a) * radius * 0.75 * fold];
}

function sorted(r: () => number): Point {
  const kind = Math.floor(r() * 4);
  const cx = -1.35 + kind * 0.9;
  const s = 0.33;
  if (kind === 0) { // bottle
    const y = r() * 2 - 1, a = r() * TAU;
    const rad = y > 0.75 ? 0.1 : y > 0.35 ? 0.1 + (0.75 - y) * 0.4 : 0.26;
    return [cx + Math.cos(a) * rad, y * 0.56, Math.sin(a) * rad];
  }
  if (kind === 1) { // box, with visible edges
    const p: Point = [r() * 2 - 1, r() * 2 - 1, r() * 2 - 1];
    const axis = Math.floor(r() * 3);
    p[axis] = Math.sign(p[axis]);
    if (r() < 0.45) p[(axis + 1) % 3] = Math.sign(p[(axis + 1) % 3]);
    return [cx + p[0] * s, p[1] * s, p[2] * s];
  }
  if (kind === 2) { // can
    const a = r() * TAU;
    const lid = r() < 0.4;
    const rad = lid ? Math.sqrt(r()) * 0.28 : 0.28;
    return [cx + Math.cos(a) * rad, lid ? (r() < 0.5 ? 0.42 : -0.42) : (r() * 2 - 1) * 0.42, Math.sin(a) * rad];
  }
  const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z); // glass globe
  return [cx + Math.cos(a) * q * 0.36, z * 0.36, Math.sin(a) * q * 0.36];
}

function pellets(r: () => number): Point {
  const gx = Math.floor(r() * 9) - 4, gy = Math.floor(r() * 5) - 2, gz = 0;
  const a = r() * TAU, z = r() * 2 - 1, q = Math.sqrt(1 - z * z), s = 0.095;
  return [gx * 0.3 + (gy % 2) * 0.15 + Math.cos(a) * q * s * 1.4, gy * 0.29 + z * s, gz * 0.34 + Math.sin(a) * q * s];
}

function sprout(r: () => number): Point {
  const pick = r();
  if (pick < 0.14) { // stem
    const t = r(), a = r() * TAU;
    return [Math.sin(t * 2.2) * 0.07 + Math.cos(a) * 0.025, -0.8 + t * 1.05, Math.sin(a) * 0.025];
  }
  if (pick < 0.3) { // soil
    const a = r() * TAU, q = Math.sqrt(r());
    return [Math.cos(a) * q * 0.6, -0.88 + (1 - q * q) * 0.14 - r() * 0.05, Math.sin(a) * q * 0.4];
  }
  const right = r() < 0.55;
  const t = r(), side = r() * 2 - 1;
  const vein = r() < 0.16;
  const width = Math.sin(Math.pow(t, 0.8) * Math.PI) * 0.27 * (vein ? 0.04 : 1);
  const len = right ? 1 : 0.82;
  const ang = right ? 0.72 : 2.35;
  const along = t * len;
  const curve = -t * t * 0.28;
  const x = Math.cos(ang) * along - Math.sin(ang) * side * width;
  const y = Math.sin(ang) * along + Math.cos(ang) * side * width + curve * 0.6;
  return [x + 0.06, y + 0.22, Math.abs(side) * width * 0.5 + (right ? 0.05 : -0.05)];
}

function globe(r: () => number): Point {
  const lines = r() < 0.55;
  let y = r() * 2 - 1, a = r() * TAU;
  if (lines) {
    if (r() < 0.5) y = Math.sin(((Math.floor(r() * 7) - 3) / 7) * Math.PI);
    else a = (Math.floor(r() * 12) / 12) * TAU;
  }
  const q = Math.sqrt(1 - y * y);
  return [Math.cos(a) * q * 0.9, y * 0.9, Math.sin(a) * q * 0.9];
}

const cache = new Map<string, Float32Array>();

export function shape(name: ShapeName, count: number): Float32Array {
  const key = name + count;
  const hit = cache.get(key);
  if (hit) return hit;
  const r = random(7);
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 3) {
    const u = r(), v = r(), w = r();
    for (let j = 0; j < 3 && i + j < count; j++) {
      const p =
        name === 'loop' ? loop(r, j, u, v, w)
        : name === 'sack' ? sack(r(), r())
        : name === 'sorted' ? sorted(r)
        : name === 'pellets' ? pellets(r)
        : name === 'sprout' ? sprout(r)
        : globe(r);
      out.set(p, (i + j) * 3);
    }
  }
  cache.set(key, out);
  return out;
}
