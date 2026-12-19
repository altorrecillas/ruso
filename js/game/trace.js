// Escribir con el dedo. Dos modos:
// - guiado: el trazo que toca parpadea con su punto de salida y su flecha; hay que seguirlo en orden y en su sentido.
// - libre:  se escribe la letra sin guía y al comprobar se compara con el modelo (cobertura y precisión).
import { STROKES } from '../data/strokes.js';
import { sfx, vibrate } from '../core/audio.js';
import { reduceMotion } from '../core/ui.js';

const INK = '#2347B5', GHOST = 'rgba(35,71,181,0.12)', GUIDE = 'rgba(35,71,181,0.35)', START = '#12B386', BAD = '#E0323C';
const STEP = 1.5;     // separación de las muestras del trazo (unidades de la letra; la mayúscula mide 100)
const TOL = 13;       // tolerancia para ir siguiendo el trazo
const WIN = 14;       // cuántas muestras puede adelantar el dedo de golpe

let svgHost = null;
function sampler() {
  if (!svgHost) {
    svgHost = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svgHost.setAttribute('style', 'position:absolute;width:0;height:0;overflow:hidden');
    document.body.append(svgHost);
  }
  return svgHost;
}
const cache = new Map();
export function glyph(ch) {
  if (cache.has(ch)) return cache.get(ch);
  const g = STROKES[ch];
  if (!g) return null;
  const host = sampler();
  const strokes = g.s.map((d) => {
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', d); host.append(p);
    const len = p.getTotalLength();
    const n = Math.max(2, Math.ceil(len / STEP) + 1);
    const pts = [];
    for (let i = 0; i < n; i++) { const q = p.getPointAtLength((len * i) / (n - 1)); pts.push({ x: q.x, y: q.y }); }
    p.remove();
    return { d, len, pts, dot: len < 6 };
  });
  const lower = ch !== ch.toUpperCase();
  const out = { ch, w: g.w, strokes, lower, top: lower ? 0 : -30, bottom: lower ? 128 : 122 };
  cache.set(ch, out);
  return out;
}

const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export class Tracer {
  constructor(host, ch, { guided = true, onDone = () => {}, onStroke = () => {}, hint = () => {} } = {}) {
    this.host = host; this.g = glyph(ch); this.guided = guided;
    this.onDone = onDone; this.onStroke = onStroke; this.hint = hint;
    this.canvas = document.createElement('canvas');
    this.canvas.className = 'trace-canvas';
    this.canvas.setAttribute('aria-label', `Escribe la letra ${ch}`);
    this.canvas.__tracer = this; // para las pruebas automáticas (tools/test)
    host.append(this.canvas);
    this.ctx = this.canvas.getContext('2d');
    this.reset();
    this.ro = new ResizeObserver(() => this.layout());
    this.ro.observe(host);
    this.layout();
    this.bind();
    this.loop = this.loop.bind(this);
    this.raf = requestAnimationFrame(this.loop);
  }
  reset() {
    this.si = 0; this.k = 0; this.state = 'idle'; this.trail = []; this.free = []; this.result = null;
    this.flash = 0; this.badFlash = 0; this.finished = false; this.demoT = -1;
  }
  layout() {
    const r = this.host.getBoundingClientRect();
    const dpr = Math.min(2.5, devicePixelRatio || 1);
    const W = Math.max(160, r.width), H = Math.max(160, r.height);
    this.W = W; this.H = H;
    this.canvas.width = W * dpr; this.canvas.height = H * dpr;
    this.canvas.style.width = W + 'px'; this.canvas.style.height = H + 'px';
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const g = this.g, gw = g.w + 40, gh = g.bottom - g.top + 8;
    this.s = Math.min(W / gw, H / gh);
    this.ox = (W - g.w * this.s) / 2;
    this.oy = (H - (g.bottom - g.top) * this.s) / 2 - g.top * this.s;
  }
  toGlyph(e) {
    const r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left - this.ox) / this.s, y: (e.clientY - r.top - this.oy) / this.s };
  }
  bind() {
    const c = this.canvas;
    this.down = (e) => {
      if (this.finished || this.demoT >= 0) return;
      e.preventDefault();
      c.setPointerCapture?.(e.pointerId);
      const p = this.toGlyph(e);
      if (!this.guided) { this.free.push([p]); this.state = 'free'; return; }
      const st = this.g.strokes[this.si];
      if (dist(p, st.pts[0]) > TOL * 2.2) {
        this.flash = 1; this.hint('Empieza en el punto verde'); sfx('tap'); this.state = 'waitLift'; return;
      }
      if (st.dot) { this.completeStroke(); this.state = 'waitLift'; return; }
      this.k = 0; this.trail = [p]; this.state = 'drawing';
    };
    this.move = (e) => {
      if (this.state !== 'drawing' && this.state !== 'free') return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of (evs.length ? evs : [e])) {
        const p = this.toGlyph(ev);
        if (this.state === 'free') { this.free[this.free.length - 1].push(p); continue; }
        this.trail.push(p);
        const pts = this.g.strokes[this.si].pts, n = pts.length;
        let best = -1, bd = Infinity;
        for (let j = this.k; j <= Math.min(n - 1, this.k + WIN); j++) { const d = dist(p, pts[j]); if (d < bd) { bd = d; best = j; } }
        if (bd <= TOL) this.k = Math.max(this.k, best);
        else {
          let near = Infinity;
          for (let j = Math.max(0, this.k - 8); j <= Math.min(n - 1, this.k + WIN); j++) near = Math.min(near, dist(p, pts[j]));
          if (near > TOL * 2.3) { this.offTrack(); return; }
        }
        if (this.k >= n - 3) { this.completeStroke(); this.state = 'waitLift'; return; }
      }
    };
    this.up = () => {
      if (this.state === 'drawing') {
        const n = this.g.strokes[this.si].pts.length;
        if (this.k / (n - 1) >= 0.86) this.completeStroke();
        else { this.k = 0; this.trail = []; if (n > 10) this.hint('Sigue el trazo hasta el final'); }
      }
      if (this.state !== 'free') this.state = 'idle';
    };
    c.addEventListener('pointerdown', this.down);
    c.addEventListener('pointermove', this.move);
    c.addEventListener('pointerup', this.up);
    c.addEventListener('pointercancel', this.up);
  }
  offTrack() {
    this.k = 0; this.trail = []; this.state = 'waitLift'; this.badFlash = 1;
    sfx('bad'); vibrate(40);
    this.hint('Te has salido: vuelve a empezar este trazo');
  }
  completeStroke() {
    this.k = 0; this.trail = [];
    this.si++;
    sfx('stroke');
    this.onStroke(this.si, this.g.strokes.length);
    if (this.si >= this.g.strokes.length) { this.finished = true; this.doneT = performance.now(); setTimeout(() => this.onDone({ ok: true }), 450); }
  }
  // demostración: la pluma escribe la letra trazo a trazo
  demo() {
    if (reduceMotion()) return Promise.resolve();
    this.demoT = performance.now();
    return new Promise((res) => (this.demoEnd = res));
  }
  // modo libre: puntuación al comprobar
  check() {
    const ref = this.g.strokes.flatMap((s) => s.pts);
    const user = this.free.flat();
    if (user.length < 5) return { ok: false, score: 0, empty: true };
    let cov = 0;
    for (const r of ref) if (user.some((u) => dist(u, r) <= TOL * 1.35)) cov++;
    let prec = 0;
    for (const u of user) if (ref.some((r) => dist(u, r) <= TOL * 1.6)) prec++;
    const c = cov / ref.length, p = prec / user.length, score = Math.min(c, p);
    this.result = { ok: score >= 0.72, score, cov: c, prec: p };
    this.finished = true;
    return this.result;
  }
  clearFree() { this.free = []; this.result = null; this.finished = false; this.state = 'idle'; }
  destroy() { cancelAnimationFrame(this.raf); this.ro.disconnect(); this.canvas.remove(); }

  // ---------------------------------------------------------------- dibujo
  path(pts, upto = pts.length) {
    const c = this.ctx, s = this.s;
    c.beginPath();
    for (let i = 0; i < upto; i++) { const x = this.ox + pts[i].x * s, y = this.oy + pts[i].y * s; i ? c.lineTo(x, y) : c.moveTo(x, y); }
  }
  dot(p, r, col) { const c = this.ctx; c.beginPath(); c.arc(this.ox + p.x * this.s, this.oy + p.y * this.s, r, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
  loop(now) {
    this.raf = requestAnimationFrame(this.loop);
    const c = this.ctx, s = this.s, g = this.g, W = this.W, H = this.H;
    c.clearRect(0, 0, W, H);
    c.lineCap = 'round'; c.lineJoin = 'round';
    // renglones de cuaderno
    const line = (y, col, dash = []) => { c.beginPath(); c.setLineDash(dash); c.moveTo(8, this.oy + y * s); c.lineTo(W - 8, this.oy + y * s); c.strokeStyle = col; c.lineWidth = 1.5; c.stroke(); c.setLineDash([]); };
    if (g.lower) { line(40, 'rgba(35,71,181,.22)', [6, 6]); line(125, 'rgba(35,71,181,.10)'); } else line(0, 'rgba(35,71,181,.16)', [6, 6]);
    line(100, 'rgba(224,50,60,.45)');
    const showRef = this.guided || (this.result && !reduceMotion());
    // fantasma de la letra
    if (this.guided) for (const st of g.strokes) { this.path(st.pts); c.strokeStyle = GHOST; c.lineWidth = Math.max(10, 16 * s); c.stroke(); }
    // demostración
    if (this.demoT >= 0) {
      const per = 650, t = now - this.demoT; let left = t;
      for (const st of g.strokes) {
        const dur = st.dot ? 180 : per * Math.min(1.6, Math.max(0.6, st.len / 90));
        const f = Math.max(0, Math.min(1, left / dur));
        if (f > 0) { const n = Math.max(2, Math.round(st.pts.length * f)); this.path(st.pts, n); c.strokeStyle = INK; c.lineWidth = Math.max(6, 10 * s); c.stroke(); if (f < 1) this.dot(st.pts[n - 1], Math.max(7, 9 * s), START); }
        left -= dur + 160;
      }
      if (left > 300) { this.demoT = -1; this.demoEnd && this.demoEnd(); }
      return;
    }
    if (this.guided) {
      // trazos hechos
      for (let i = 0; i < Math.min(this.si, g.strokes.length); i++) { this.path(g.strokes[i].pts); c.strokeStyle = INK; c.lineWidth = Math.max(6, 10 * s); c.stroke(); }
      if (!this.finished) {
        const st = g.strokes[this.si];
        // guía discontinua y flechas
        this.path(st.pts); c.setLineDash([2, 7]); c.strokeStyle = GUIDE; c.lineWidth = 2.5; c.stroke(); c.setLineDash([]);
        this.arrows(st, now);
        // progreso
        if (this.k > 0) { this.path(st.pts, this.k + 1); c.strokeStyle = INK; c.lineWidth = Math.max(6, 10 * s); c.stroke(); }
        // punto de salida con su número
        const pulse = reduceMotion() ? 0 : (Math.sin(now / 220) + 1) / 2;
        const r0 = Math.max(9, 8 * s) * (1 + 0.15 * pulse + this.flash * 0.6);
        this.dot(st.pts[0], r0 + 5, 'rgba(18,179,134,.22)');
        this.dot(st.pts[0], r0, START);
        c.fillStyle = '#fff'; c.font = `700 ${Math.round(r0 * 1.05)}px Golos, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(String(this.si + 1), this.ox + st.pts[0].x * s, this.oy + st.pts[0].y * s + 1);
      } else {
        const f = Math.min(1, (now - this.doneT) / 400);
        c.save(); c.globalAlpha = 1 - f;
        for (const st of g.strokes) { this.path(st.pts); c.strokeStyle = START; c.lineWidth = Math.max(10, 16 * s) * (1 + f * 0.5); c.stroke(); }
        c.restore();
      }
      this.flash *= 0.9;
      // rastro del dedo
      if (this.trail.length > 1) { this.path(this.trail); c.strokeStyle = 'rgba(35,71,181,.25)'; c.lineWidth = 4; c.stroke(); }
    } else {
      if (this.result && showRef) {
        for (const st of g.strokes) { this.path(st.pts); c.strokeStyle = this.result.ok ? 'rgba(18,179,134,.35)' : 'rgba(224,50,60,.25)'; c.lineWidth = Math.max(10, 16 * s); c.stroke(); }
      }
      for (const st of this.free) { this.path(st); c.strokeStyle = INK; c.lineWidth = Math.max(6, 10 * s); c.stroke(); if (st.length === 1) this.dot(st[0], Math.max(3, 5 * s), INK); }
    }
    if (this.badFlash > 0.02) { c.fillStyle = `rgba(224,50,60,${this.badFlash * 0.12})`; c.fillRect(0, 0, W, H); this.badFlash *= 0.88; }
  }
  arrows(st, now) {
    if (st.dot) return;
    const c = this.ctx, s = this.s, pts = st.pts, n = pts.length;
    const off = reduceMotion() ? 0 : ((now / 40) % 22);
    c.strokeStyle = 'rgba(18,179,134,.85)'; c.lineWidth = 2.5;
    for (let d = 14 + off; d < st.len - 8; d += 22) {
      const i = Math.min(n - 2, Math.round(d / STEP)), a = pts[i], b = pts[i + 1];
      const ang = Math.atan2(b.y - a.y, b.x - a.x), x = this.ox + a.x * s, y = this.oy + a.y * s, L = 5;
      c.beginPath();
      c.moveTo(x - Math.cos(ang - 0.6) * L, y - Math.sin(ang - 0.6) * L); c.lineTo(x, y);
      c.lineTo(x - Math.cos(ang + 0.6) * L, y - Math.sin(ang + 0.6) * L); c.stroke();
      if (d > 14 + off + 22 * 2) break; // solo unas flechas al principio
    }
  }
}
