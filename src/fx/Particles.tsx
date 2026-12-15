import { useEffect, useRef } from 'react';
import { shape, type ShapeName } from './shapes';

const VERT = `
attribute vec3 a; attribute vec3 b; attribute vec3 s;
uniform float mixT, time, intro, dpr, size; uniform vec2 scale, offset; uniform vec3 rot;
varying vec3 color; varying float alpha;
mat3 rx(float t){float c=cos(t),q=sin(t);return mat3(1.,0.,0.,0.,c,q,0.,-q,c);}
mat3 ry(float t){float c=cos(t),q=sin(t);return mat3(c,0.,-q,0.,1.,0.,q,0.,c);}
mat3 rz(float t){float c=cos(t),q=sin(t);return mat3(c,q,0.,-q,c,0.,0.,0.,1.);}
void main(){
  float m = smoothstep(0., 1., clamp(mixT*1.5 - s.x*.5, 0., 1.));
  vec3 p = mix(a, b, m);
  float away = sin(m*3.14159);
  vec3 dir = normalize(vec3(s.y-.5, s.z-.5, fract(s.x*7.31)-.5));
  p += dir * away * .55;
  p += .012*vec3(sin(time*1.3+s.x*40.), cos(time*1.1+s.y*40.), sin(time+s.z*40.));
  float k = 1. - smoothstep(0., 1., clamp(intro*1.6 - s.y*.6, 0., 1.));
  p += dir * k * 3.2;
  p = rx(rot.x) * ry(rot.y) * rz(rot.z) * p;
  float d = 3.6 / (3.6 - p.z);
  gl_Position = vec4(p.xy*d*scale + offset, 0., 1.);
  float tw = .75 + .25*sin(time*2. + s.x*60.);
  gl_PointSize = (2.3 + s.z*s.z*s.z*6.5) * size * d * dpr;
  vec3 green = vec3(.29,.87,.50), teal = vec3(.06,.73,.51), sky = vec3(.22,.74,.97);
  color = mix(green, teal, smoothstep(0.,.6,s.y));
  color = mix(color, sky, smoothstep(.72,.95,s.y));
  color = mix(color, vec3(1.), step(.955, s.x)*.75);
  alpha = (.35 + .65*smoothstep(-1., 1., p.z*1.4)) * tw * (1.-k*.8);
}`;
const FRAG = `
precision mediump float; varying vec3 color; varying float alpha; uniform float fade;
void main(){
  float r = length(gl_PointCoord - .5) * 2.;
  float f = smoothstep(1., .0, r); f = f*f*.7 + smoothstep(.45,.2,r)*.6;
  gl_FragColor = vec4(color * f * alpha * fade, f * alpha * fade);
}`;

interface Props {
  shape: ShapeName;
  count?: number;
  /** Half-height of the shape as a share of the shorter canvas side. */
  zoom?: number;
  /** Leave room at the sides for shapes that are wider than they are tall. */
  wide?: boolean;
  size?: number;
  opacity?: number;
  className?: string;
}

/** A cloud of glowing points, drawn on the GPU, that morphs when `shape` changes. */
export default function Particles({ shape: name, count = 4200, zoom = 0.4, wide = false, size = 1, opacity = 1, className = '' }: Props) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const morph = useRef<(to: ShapeName) => void>(() => {});
  const wanted = useRef(name);
  wanted.current = name;

  useEffect(() => {
    const el = canvas.current!;
    const gl = el.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: true, powerPreference: 'low-power' });
    if (!gl) return; // the page is complete without it
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const small = innerWidth < 768;
    const n = Math.floor((small ? count * 0.6 : count) / 3) * 3;

    const prog = gl.createProgram()!;
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(sh));
      gl.attachShader(prog, sh);
    }
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const U = (u: string) => gl.getUniformLocation(prog, u);
    const u = Object.fromEntries(['mixT', 'time', 'intro', 'dpr', 'size', 'scale', 'offset', 'rot', 'fade'].map((k) => [k, U(k)]));

    const seeds = new Float32Array(n * 3);
    let q = 11;
    const rnd = () => ((q = (q * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < n; i += 3) {
      const v = [rnd(), rnd(), rnd()];
      for (let j = 0; j < 3; j++) seeds.set(v, (i + j) * 3);
    }
    const bufs = ['a', 'b', 's'].map((attr) => {
      const buf = gl.createBuffer()!;
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      const loc = gl.getAttribLocation(prog, attr);
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 3, gl.FLOAT, false, 0, 0);
      return buf;
    });
    const upload = (i: number, d: Float32Array) => {
      gl.bindBuffer(gl.ARRAY_BUFFER, bufs[i]);
      gl.bufferData(gl.ARRAY_BUFFER, d, gl.DYNAMIC_DRAW);
    };
    let from = shape(wanted.current, n), to = from;
    upload(0, from); upload(1, to); upload(2, seeds);

    let mixT = 1, intro = still ? 1 : 0, time = 0, flat = wanted.current === 'loop' ? 1 : 0, spin = 0;
    const tilt = { x: 0, y: 0, tx: 0, ty: 0 };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);

    let current = wanted.current;
    morph.current = (next) => {
      if (next === current) return;
      current = next;
      if (mixT < 1) { // caught mid-change: carry on from where the points are
        const at = new Float32Array(n * 3);
        for (let i = 0; i < n; i++) {
          let m = Math.min(Math.max(mixT * 1.5 - seeds[i * 3] * 0.5, 0), 1);
          m = m * m * (3 - 2 * m);
          for (let j = i * 3; j < i * 3 + 3; j++) at[j] = from[j] + (to[j] - from[j]) * m;
        }
        from = at;
      } else from = to;
      to = shape(next, n);
      upload(0, from); upload(1, to);
      mixT = still ? 1 : 0;
      if (still) draw(0);
    };

    let w = 0, h = 0;
    function resize() {
      const dpr = Math.min(devicePixelRatio || 1, 1.75);
      w = el.clientWidth; h = el.clientHeight;
      el.width = Math.max(1, Math.round(w * dpr)); el.height = Math.max(1, Math.round(h * dpr));
      gl!.viewport(0, 0, el.width, el.height);
      gl!.uniform1f(u.dpr, dpr);
      if (still || !raf) draw(0);
    }

    function draw(dt: number) {
      time += dt;
      intro = Math.min(1, intro + dt / 2.6);
      mixT = Math.min(1, mixT + dt / 1.9);
      flat += ((current === 'loop' ? 1 : 0) - flat) * Math.min(1, dt * 2.5);
      spin += dt * 0.28;
      tilt.x += (tilt.tx - tilt.x) * Math.min(1, dt * 3);
      tilt.y += (tilt.ty - tilt.y) * Math.min(1, dt * 3);
      const third = (Math.PI * 2) / 3;
      const turn = current === 'globe' ? time * 0.25 : Math.sin(time * 0.45) * 0.5 * (1 - flat);
      const unit = Math.min(wide ? w / 1.45 : w, h) * zoom * 2;
      gl!.uniform1f(u.mixT, mixT);
      gl!.uniform1f(u.time, time);
      gl!.uniform1f(u.intro, intro);
      gl!.uniform1f(u.size, size);
      gl!.uniform1f(u.fade, opacity);
      gl!.uniform2f(u.scale, unit / w, unit / h);
      gl!.uniform2f(u.offset, 0, 0);
      gl!.uniform3f(u.rot, 0.12 + tilt.y * 0.35 + flat * Math.sin(time * 0.5) * 0.18, turn + tilt.x * 0.45 + flat * Math.cos(time * 0.4) * 0.22, -(spin % third) * flat);
      gl!.clearColor(0, 0, 0, 0);
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.drawArrays(gl!.POINTS, 0, n);
    }

    let raf = 0, last = 0, seen = false;
    const frame = (t: number) => {
      draw(Math.min((t - last) / 1000, 0.05));
      last = t;
      raf = requestAnimationFrame(frame);
    };
    const run = () => {
      const go = seen && !document.hidden && !still;
      if (go && !raf) { last = performance.now(); raf = requestAnimationFrame(frame); }
      if (!go && raf) { cancelAnimationFrame(raf); raf = 0; }
    };
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { rootMargin: '80px' });
    io.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    const move = (e: PointerEvent) => { tilt.tx = (e.clientX / innerWidth) * 2 - 1; tilt.ty = (e.clientY / innerHeight) * 2 - 1; };
    const lost = (e: Event) => { e.preventDefault(); seen = false; run(); };
    el.addEventListener('webglcontextlost', lost);
    document.addEventListener('visibilitychange', run);
    if (matchMedia('(pointer: fine)').matches) window.addEventListener('pointermove', move, { passive: true });
    resize();
    return () => {
      cancelAnimationFrame(raf);
      raf = 0;
      io.disconnect();
      ro.disconnect();
      el.removeEventListener('webglcontextlost', lost);
      document.removeEventListener('visibilitychange', run);
      window.removeEventListener('pointermove', move);
      bufs.forEach((b) => gl.deleteBuffer(b));
      gl.deleteProgram(prog);
    };
  }, [count, zoom, wide, size, opacity]);

  useEffect(() => morph.current(name), [name]);
  return <canvas ref={canvas} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
