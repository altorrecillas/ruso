// Utilidades de interfaz: crear elementos, iconos, avisos, hojas modales y confeti.
import { accented, translit } from './text.js';
import { S } from './store.js';
import { fxOn, celebrate } from './fx.js';

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export function h(html) { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; }
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// palabra rusa para mostrar: con su tilde tónica si el jugador la quiere ver
export const ru = (src) => esc(S.set.stress ? accented(src) : accented(src).replace(/\u0301/g, ''));
export const lat = (src) => esc(translit(src));

// ---------------------------------------------------------------- iconos (trazo, 24×24)
const P = {
  train: '<rect x="5" y="3" width="14" height="13" rx="3"/><path d="M5 10h14M9 20l-2 2M15 20l2 2M8 16v.01M16 16v.01"/><path d="M9 6h6"/>',
  abc: '<path d="M4 18 8 6l4 12M5.5 14h5"/><path d="M14 6h4a3 3 0 0 1 0 6h-4zM14 12h4.5a3 3 0 0 1 0 6H14z"/>',
  swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  game: '<rect x="2" y="7" width="20" height="11" rx="5"/><path d="M7 11v3M5.5 12.5h3"/><circle cx="16" cy="11.5" r=".9" fill="currentColor"/><circle cx="18" cy="14" r=".9" fill="currentColor"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  flame: '<path d="M12 22c4.4 0 7-2.9 7-6.6 0-3.4-2.3-5.6-3.6-7.4-.3 1.9-1.2 3-2.4 3.5C13.6 7.8 12.3 4.6 9 2c.3 3.4-1.4 5.6-2.9 7.6C4.9 11.2 5 13 5 15.4 5 19.1 7.6 22 12 22z"/>',
  star: '<path d="m12 2.8 2.8 5.8 6.4.9-4.6 4.5 1.1 6.3L12 17.3l-5.7 3 1.1-6.3-4.6-4.5 6.4-.9z"/>',
  stars: '<path d="m8 4 1.5 3 3.3.5-2.4 2.3.6 3.3L8 11.6 5 13.1l.6-3.3-2.4-2.3 3.3-.5zM16 10l1.5 3 3.3.5-2.4 2.3.6 3.3-3-1.5-3 1.5.6-3.3-2.4-2.3 3.3-.5z"/>',
  gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  speaker: '<path d="M11 5 6 9H2v6h4l5 4z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14"/>',
  turtle: '<path d="M4 15c0-4 3.6-7 8-7s8 3 8 7z"/><path d="M20 13.5c1.2-.2 2-1 2-2M6 15l-1 3M18 15l1 3M8 8.6 10 15M16 8.6 14 15M4 15h16"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  check: '<path d="m4 12.5 5 5L20 6.5"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  ticket: '<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v12" stroke-dasharray="2 2"/>',
  trophy: '<path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/>',
  pen: '<path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4z"/><path d="m14 6 3 3"/>',
  play: '<path d="M7 4.5v15l12-7.5z"/>',
  replay: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>',
  download: '<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  heart: '<path d="M12 21s-8-4.6-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.4-8 11-8 11z"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15 15 0 0 1 0 20M12 2a15 15 0 0 0 0 20"/>',
  flag: '<path d="M4 22V4M4 4h13l-2 4 2 4H4"/>',
  book: '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5z"/><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5"/>',
  crown: '<path d="m3 7 4.5 4L12 4l4.5 7L21 7l-2 12H5z"/>',
  snow: '<path d="M12 2v20M4.9 6l14.2 12M19.1 6 4.9 18M9 3.5l3 2 3-2M9 20.5l3-2 3 2"/>',
  doll: '<path d="M12 3a4 4 0 0 0-4 4c0 1.2.5 2.2 1.2 3C6.8 11.5 6 14.5 6 17c0 2.8 2.7 4 6 4s6-1.2 6-4c0-2.5-.8-5.5-3.2-7A4 4 0 0 0 12 3z"/><path d="M10 7.5h.01M14 7.5h.01M10.5 9.2c1 .6 2 .6 3 0"/>',
  bolt: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4"/>',
  keyboard: '<rect x="2" y="6" width="20" height="13" rx="2"/><path d="M6 10h.01M10 10h.01M14 10h.01M18 10h.01M6 14h.01M18 14h.01M9 15h6"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
  next: '<path d="M9 5l7 7-7 7"/>',
  brain: '<path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 6 1V6a2 2 0 0 0-3-2zM15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-6 1"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.5" fill="currentColor"/>',
  backspace: '<path d="M21 5H8l-6 7 6 7h13z"/><path d="m12 9 6 6M18 9l-6 6"/>',
  search: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5 21 21"/>',
  phone: '<path d="M5 4h4l1.6 4.4-2.3 1.6a12 12 0 0 0 5.7 5.7l1.6-2.3L20 15v4a1.5 1.5 0 0 1-1.5 1.5A15.5 15.5 0 0 1 3.5 5.5 1.5 1.5 0 0 1 5 4z"/>',
  mic: '<rect x="9" y="2.5" width="6" height="11.5" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3.5M8.5 21.5h7"/>',
  chat: '<path d="M4 5.5h16v10.5H10.5L6 20v-4H4z"/><path d="M8 9.5h8M8 12.5h5"/>',
  ear: '<path d="M7 9a5.5 5.5 0 0 1 11 0c0 3.2-3 4-3.6 6.4-.5 2-1.4 3.6-3.4 3.6-1.6 0-2.6-1-2.9-2.3"/><path d="M10 9.5a2.4 2.4 0 0 1 4.8 0c0 1.5-1.6 1.9-1.9 3.2"/>',
  shapes: '<circle cx="7" cy="7.5" r="3.6"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><path d="M12 13.5 17 21H7z"/>',
  puzzle: '<path d="M9 4h4a2 2 0 1 1 3.4 1.4V8h3v4.2a2 2 0 1 0 0 3.6V20h-4.4a2 2 0 1 0-3.6 0H7v-4a2 2 0 1 1 0-3.6V8h2z"/>',
  info: '<circle cx="12" cy="12" r="10"/><path d="M12 16v-5M12 8h.01"/>',
};
export const icon = (name, cls = '') =>
  `<svg class="ic ${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${P[name] || ''}</svg>`;

// ---------------------------------------------------------------- avisos
// avisos arriba; como mucho dos a la vez, los demás esperan su turno
const toastQueue = [];
let toastsShown = 0;
export function toast(html, opts = {}) {
  toastQueue.push([html, opts]);
  nextToast();
}
function nextToast() {
  if (toastsShown >= 2 || !toastQueue.length) return;
  const [html, { kind = '', ms = 2600, icon: ic = '' }] = toastQueue.shift();
  const box = $('#toasts');
  const t = h(`<div class="toast${kind ? ' t-' + kind : ''}" role="status">${ic ? icon(ic) : ''}<div>${html}</div></div>`);
  box.append(t);
  toastsShown++;
  requestAnimationFrame(() => requestAnimationFrame(() => t.classList.add('in')));
  setTimeout(() => {
    t.classList.remove('in');
    setTimeout(() => { t.remove(); toastsShown--; nextToast(); }, 380);
  }, ms);
}

// hoja que sube desde abajo; devuelve { el, close } y una promesa con lo que se elija
export function sheet(html, { cls = '', dismiss = true } = {}) {
  const wrap = h(`<div class="sheet-wrap"><div class="sheet ${cls}" role="dialog" aria-modal="true">${html}</div></div>`);
  document.body.append(wrap);
  let resolve;
  const done = new Promise((r) => (resolve = r));
  const close = (v) => {
    wrap.classList.remove('in');
    removeEventListener('keydown', onKey);
    setTimeout(() => wrap.remove(), 300);
    resolve(v);
  };
  const onKey = (e) => { if (e.key === 'Escape' && dismiss) close(null); };
  addEventListener('keydown', onKey);
  wrap.addEventListener('click', (e) => {
    if (e.target === wrap && dismiss) close(null);
    const b = e.target.closest('[data-v]');
    if (b) close(b.dataset.v);
  });
  requestAnimationFrame(() => wrap.classList.add('in'));
  const first = wrap.querySelector('button');
  if (first) setTimeout(() => first.focus({ preventScroll: true }), 50);
  return { el: wrap.firstElementChild, close, done };
}
export function confirmBox(title, text, yes = 'Sí', no = 'Cancelar') {
  return sheet(`<h3>${title}</h3><p>${text}</p><div class="row end"><button class="btn ghost" data-v="no">${no}</button><button class="btn primary" data-v="yes">${yes}</button></div>`).done
    .then((v) => v === 'yes');
}

// ---------------------------------------------------------------- confeti
export function confetti(x = innerWidth / 2, y = innerHeight / 3, n = 90) {
  if (reduceMotion()) return;
  if (fxOn()) { celebrate(n > 60 ? 3 : 1); return; }
  const c = h('<canvas class="confetti"></canvas>');
  document.body.append(c);
  const dpr = Math.min(2, devicePixelRatio || 1);
  c.width = innerWidth * dpr; c.height = innerHeight * dpr;
  const g = c.getContext('2d'); g.scale(dpr, dpr);
  const cols = ['#F6B93B', '#E0323C', '#3EE6B0', '#F4F7FD', '#6F8CFF'];
  const parts = Array.from({ length: n }, () => {
    const a = Math.random() * Math.PI * 2, v = 4 + Math.random() * 9;
    return { x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 6, r: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.4,
      w: 6 + Math.random() * 6, h: 4 + Math.random() * 4, c: cols[(Math.random() * cols.length) | 0], life: 1 };
  });
  let last = performance.now();
  const step = (now) => {
    const dt = Math.min(2, (now - last) / 16.7); last = now;
    g.clearRect(0, 0, innerWidth, innerHeight);
    let alive = 0;
    for (const p of parts) {
      p.vy += 0.35 * dt; p.vx *= 0.985; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.vr * dt; p.life -= 0.008 * dt;
      if (p.life <= 0 || p.y > innerHeight + 20) continue;
      alive++;
      g.save(); g.translate(p.x, p.y); g.rotate(p.r); g.globalAlpha = Math.min(1, p.life * 2);
      g.fillStyle = p.c; g.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.r * 2))); g.restore();
    }
    if (alive) requestAnimationFrame(step); else c.remove();
  };
  requestAnimationFrame(step);
}

export function fmtNum(n) { return Math.round(n).toLocaleString('es-ES'); }
export function plural(n, one, many) { return `${fmtNum(n)} ${n === 1 ? one : many}`; }
