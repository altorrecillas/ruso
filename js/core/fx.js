// Efectos gráficos:
//   · cielo: aurora boreal de noche y porcelana de día (lecciones), con un shader WebGL a pantalla completa;
//   · «pieles» de shader para botones y discos (oro líquido, menta, rubí, cobalto, nácar…): un solo lienzo WebGL
//     pequeño dibuja el líquido y se copia a cada botón visible;
//   · partículas (estrellas, chispas, confeti, fuegos) y ondas al tocar.
// Si no hay WebGL, si se pide menos movimiento o si se apagan los «Efectos gráficos» en el perfil, todo se queda
// con el aspecto de CSS (que también está cuidado) y sin gastar batería.
import { S } from './store.js';

const reduce = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
export const fxOn = () => S.set.fx !== false;
const animated = () => fxOn() && !reduce();

// ---------------------------------------------------------------- WebGL
const HEAD = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
uniform vec2 u_res; uniform float u_t;
float hash(vec2 p){ p = fract(p*vec2(123.34, 456.21)); p += dot(p, p+45.32); return fract(p.x*p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(hash(i), hash(i+vec2(1.,0.)), f.x), mix(hash(i+vec2(0.,1.)), hash(i+vec2(1.,1.)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*noise(p); p = p*2.02+vec2(3.1,1.7); a *= .5; } return v; }
`;

// cielo: de noche, tres cortinas de aurora (borde inferior nítido, cola difusa hacia arriba, rayos verticales);
// de día (u_light = 1), porcelana con vetas azules de Gzhel y un velo de menta que se mueven muy despacio
const SKY = HEAD + `
uniform float u_light;
vec3 aurora(vec2 uv, float asp, float t){
  vec3 col = vec3(0.);
  for (int i = 0; i < 3; i++){
    float k = float(i);
    float x = uv.x*asp*(1.1+.25*k) + k*7.3;
    float wav = fbm(vec2(x*.9 + t*(.035+.012*k), t*.028 + k*3.));
    float yc = .80 - .11*k + .24*(wav-.5) + .035*sin(x*1.7 + t*.11 + k);
    float d = uv.y - yc;
    float rays = .5 + .5*noise(vec2(x*13. + t*.22, k*9. + t*.04));
    float body = exp(-max(d, 0.)*(6.5+2.*k)) * smoothstep(-.04, 0., d) * rays;
    vec3 c = i == 0 ? vec3(.24,.90,.69) : (i == 1 ? vec3(.30,.56,1.) : vec3(.60,.40,1.));
    c = mix(c, vec3(.78,.36,.95), smoothstep(0., .34, d)*.55);
    col += c*body*(.46-.10*k);
  }
  return col;
}
void main(){
  vec2 uv = gl_FragCoord.xy/u_res; float asp = u_res.x/u_res.y;
  vec3 night = vec3(0.), day = vec3(0.);
  if (u_light < .999) {
    night = mix(vec3(.055,.15,.32), vec3(.027,.078,.19), smoothstep(0., .75, uv.y));
    night += aurora(uv, asp, u_t);
    night += vec3(.04,.09,.20)*exp(-uv.y*5.);
  }
  if (u_light > .001) {
    vec2 p = vec2(uv.x*asp, uv.y);
    float f = fbm(p*1.25 + vec2(u_t*.030, -u_t*.022));
    float g = fbm(p*2.0 - vec2(u_t*.024, u_t*.030) + f*1.4);
    day = mix(vec3(.965,.976,.996), vec3(.868,.910,.992), smoothstep(.25, .85, g));
    day = mix(day, vec3(.80,.965,.915), .42*smoothstep(.45, .9, f)*smoothstep(.75, 0., uv.y));
    day = mix(day, vec3(.80,.86,1.), .30*smoothstep(.5, .95, 1.-f)*smoothstep(.45, 1., uv.y));
    day += .02*sin(g*38.)*smoothstep(.6, .9, g);
  }
  gl_FragColor = vec4(mix(night, day, u_light), 1.);
}`;

// piel de botón: líquido (ruido deformado por sí mismo) entre tres colores, esmalte arriba, un destello que barre
// en diagonal y chispas; u_holo lo vuelve irisado (nácar, tarjetas de juego)
const SKIN = HEAD + `
uniform vec3 u_a, u_b, u_c; uniform float u_holo;
void main(){
  vec2 uv = gl_FragCoord.xy/u_res; float asp = u_res.x/u_res.y;
  vec2 p = vec2(uv.x*asp, uv.y);
  vec2 pp = vec2(p.x*.5, p.y*1.25);                       // el líquido se estira a lo ancho, como metal fundido
  vec2 q = vec2(fbm(pp*1.5 + vec2(0., u_t*.16)), fbm(pp*1.5 + vec2(5.2, -u_t*.13)));
  float f = fbm(pp*1.9 + 1.6*q + vec2(u_t*.08, 0.));
  vec3 col = mix(u_a, u_b, smoothstep(.22, .78, f));
  col = mix(col, u_c, .5*smoothstep(.55, .92, q.y*f*2.1));
  vec3 ir = .5 + .5*cos(6.2831*(f*1.1 + q.x + vec3(0., .33, .67)) + u_t*.35);
  col = mix(col, col*.6 + ir*.5, u_holo);
  col *= mix(.80, 1.08, uv.y);
  col += .13*smoothstep(.55, 1., uv.y);
  float sw = fract(u_t*.10)*(asp + 2.5) - 1.2;
  float d = p.x - uv.y*.55 - sw;
  col += (.40 - .22*u_holo)*exp(-d*d*38.);
  vec2 g = p*13.; vec2 id = floor(g); float h = hash(id);
  vec2 c = fract(g) - .5 - .3*(vec2(hash(id+1.3), hash(id+7.1)) - .5);
  col += .55*smoothstep(.10, 0., length(c))*step(.93, h)*max(0., sin(u_t*2.2 + h*40.));
  gl_FragColor = vec4(col, 1.);
}`;

function program(gl, frag) {
  const mk = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  };
  const p = gl.createProgram();
  gl.attachShader(p, mk(gl.VERTEX_SHADER, 'attribute vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'));
  gl.attachShader(p, mk(gl.FRAGMENT_SHADER, frag));
  gl.linkProgram(p);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);   // un triángulo que cubre todo
  const loc = gl.getAttribLocation(p, 'a');
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.useProgram(p);
  const U = {};
  return (n) => (U[n] ||= gl.getUniformLocation(p, n));
}
const glOpts = { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'low-power' };

// ---------------------------------------------------------------- cielo
let sky = null;
function makeSky() {
  const host = document.querySelector('.sky');
  if (!host) return null;
  const cv = document.createElement('canvas');
  cv.id = 'gl-sky';
  const gl = cv.getContext('webgl', glOpts);
  if (!gl) return null;
  let u;
  try { u = program(gl, SKY); } catch { return null; }
  host.prepend(cv);
  const me = { light: 0, target: 0, scale: 0.5, dead: false };
  const size = () => {
    cv.width = Math.max(2, Math.round(innerWidth * me.scale)); cv.height = Math.max(2, Math.round(innerHeight * me.scale));
    gl.viewport(0, 0, cv.width, cv.height);
  };
  size();
  addEventListener('resize', () => { size(); me.draw(performance.now() / 1000); });
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); me.dead = true; document.documentElement.classList.remove('gl'); });
  me.draw = (t) => {
    if (me.dead) return;
    me.light += (me.target - me.light) * (animated() ? 0.12 : 1);
    if (Math.abs(me.target - me.light) < 0.004) me.light = me.target;
    gl.uniform2f(u('u_res'), cv.width, cv.height);
    gl.uniform1f(u('u_t'), t % 3600);
    gl.uniform1f(u('u_light'), me.light);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  me.resize = size;
  return me;
}
// de día en las lecciones (fondo claro); de noche en todo lo demás
function sceneTarget() {
  return document.querySelector('.lesson') && !document.querySelector('.results') ? 1 : 0;
}

// ---------------------------------------------------------------- pieles de botón
const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const PAL = {
  gold: ['#F09A12', '#FFC845', '#FFF2BC', 0],
  mint: ['#0FA97E', '#3EE6B0', '#D8FFF1', 0],
  ruby: ['#C3222D', '#F04A55', '#FFC6CA', 0],
  cobalt: ['#1C3BA3', '#3766E8', '#A6BEFF', 0],
  pearl: ['#C9D7FF', '#F6F9FF', '#FFFFFF', 0.4],
  holo: ['#0F2150', '#1D3A78', '#3564D8', 0.2],
  ember: ['#D9480F', '#FF8A1F', '#FFE08A', 0],
};
// a qué se le pone piel, y cuál
const RULES = [
  ['.btn.primary', 'gold'], ['.say:not(.slow)', 'cobalt'], ['.stn.done:not(.control) .disc', 'gold'], ['.stn.current:not(.control) .disc', 'pearl'],
  ['.game-card', 'holo'], ['.combo-chip', 'ember'], ['.dc-ic', 'gold'], ['[data-skin]:not([data-fx])', null],
];
const TW = 512, TH = 64;
let skins = null;
function makeSkins() {
  const glcv = document.createElement('canvas');
  glcv.width = TW; glcv.height = TH;
  const gl = glcv.getContext('webgl', glOpts);
  if (!gl) return null;
  let u;
  try { u = program(gl, SKIN); } catch { return null; }
  gl.viewport(0, 0, TW, TH);
  gl.uniform2f(u('u_res'), TW, TH);
  const pals = Object.fromEntries(Object.entries(PAL).map(([k, [a, b, c, holo]]) => [k, { a: rgb(a), b: rgb(b), c: rgb(c), holo }]));
  const list = new Set();
  let dead = false, n = 0;
  glcv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); dead = true; for (const s of list) s.cv.classList.remove('on'); });
  const io = new IntersectionObserver((es) => { for (const e of es) if (e.target.__skin) e.target.__skin.vis = e.isIntersecting; }, { rootMargin: '40px' });
  const ro = new ResizeObserver((es) => { for (const e of es) fit(e.target.__skin); });
  function fit(s) {
    if (!s) return;
    const w = s.el.offsetWidth, h = s.el.offsetHeight;
    if (!w || !h) return;
    s.cv.width = Math.round(w); s.cv.height = Math.round(h);
    s.sw = Math.min(TW, Math.max(40, TH * (w / h) * 0.85));
    s.sx = (s.seed * 97) % Math.max(1, TW - s.sw);
    s.fresh = true;
  }
  function attach(el, pal) {
    if (el.__skin && el.__skin.cv.isConnected) return;
    const cv = document.createElement('canvas');
    cv.className = 'skin'; cv.setAttribute('aria-hidden', 'true');
    el.dataset.fx = pal || el.dataset.skin;
    el.prepend(cv);
    const s = { el, cv, ctx: cv.getContext('2d'), pal: pal || el.dataset.skin, vis: true, seed: n++, dyn: el.matches('.next'), fresh: true };
    el.__skin = s;
    list.add(s); fit(s); io.observe(el); ro.observe(el);
  }
  function scan(root = document) {
    for (const [sel, pal] of RULES) root.querySelectorAll(sel).forEach((el) => attach(el, pal));
    for (const s of list) if (!s.cv.isConnected) { list.delete(s); io.unobserve(s.el); ro.unobserve(s.el); if (s.el.__skin === s) s.el.__skin = null; }
  }
  // dibuja cada piel una vez y copia a los botones visibles que la llevan
  function draw(t, all = false) {
    if (dead) return;
    const groups = {};
    for (const s of list) {
      if (!all && !s.fresh && !s.vis) continue;
      if (!s.cv.width || s.el.disabled) continue;
      // el botón de «Continuar» se vuelve menta al acertar y rubí al fallar
      const pal = s.dyn ? (s.el.closest('.lfoot.good') ? 'mint' : s.el.closest('.lfoot.bad') ? 'ruby' : s.pal) : s.pal;
      (groups[pal] ||= []).push(s);
    }
    for (const [name, ss] of Object.entries(groups)) {
      const P = pals[name] || pals.gold;
      gl.uniform1f(u('u_t'), (t + (name.length * 3.7)) % 3600);
      gl.uniform3fv(u('u_a'), P.a); gl.uniform3fv(u('u_b'), P.b); gl.uniform3fv(u('u_c'), P.c);
      gl.uniform1f(u('u_holo'), P.holo);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      for (const s of ss) {
        s.ctx.drawImage(glcv, s.sx, 0, s.sw, TH, 0, 0, s.cv.width, s.cv.height);
        if (s.fresh) { s.fresh = false; s.cv.classList.add('on'); }
      }
    }
  }
  return { scan, draw, list };
}

// ---------------------------------------------------------------- partículas
let pcv = null, pg = null, parts = [], plast = 0;
const COLORS = { gold: ['#F6B93B', '#FFE08A', '#FFFFFF'], mint: ['#3EE6B0', '#D8FFF1', '#FFFFFF'], ruby: ['#E0323C', '#FF8A92'], party: ['#F6B93B', '#E0323C', '#3EE6B0', '#F4F7FD', '#6F8CFF', '#9B6BFF'] };
const rnd = (a, b) => a + Math.random() * (b - a);
const pick = (a) => a[(Math.random() * a.length) | 0];
function layer() {
  if (pcv) return;
  pcv = document.createElement('canvas');
  pcv.id = 'fx'; pcv.setAttribute('aria-hidden', 'true');
  document.body.append(pcv);
  pg = pcv.getContext('2d');
  const size = () => { const d = Math.min(2, devicePixelRatio || 1); pcv.width = innerWidth * d; pcv.height = innerHeight * d; pg.setTransform(d, 0, 0, d, 0, 0); };
  size(); addEventListener('resize', size);
}
function star(g, r) {
  g.beginPath();
  for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, rr = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  g.closePath(); g.fill();
}
function stepParts(now) {
  const dt = Math.min(0.05, (now - plast) / 1000) || 0.016; plast = now;
  pg.clearRect(0, 0, innerWidth, innerHeight);
  parts = parts.filter((p) => p.life > 0);
  for (const p of parts) {
    if (p.delay > 0) { p.delay -= dt; continue; }
    p.life -= dt / p.ttl;
    p.vy += p.g * dt; p.vx *= p.drag; p.vy *= p.drag;
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    const a = Math.max(0, Math.min(1, p.life * 1.6));
    pg.save(); pg.globalAlpha = a; pg.translate(p.x, p.y); pg.rotate(p.rot); pg.fillStyle = pg.strokeStyle = p.c;
    if (p.kind === 'star') { pg.shadowColor = p.c; pg.shadowBlur = 10; star(pg, p.r * (0.6 + 0.4 * p.life)); }
    else if (p.kind === 'spark') { pg.globalCompositeOperation = 'lighter'; pg.lineWidth = p.r; pg.lineCap = 'round'; pg.rotate(Math.atan2(p.vy, p.vx) - p.rot); pg.beginPath(); pg.moveTo(0, 0); pg.lineTo(-Math.hypot(p.vx, p.vy) * 0.045, 0); pg.stroke(); }
    else if (p.kind === 'ring') { pg.lineWidth = 3 * p.life; pg.beginPath(); pg.arc(0, 0, p.r * (1 - p.life) + 6, 0, 6.283); pg.stroke(); }
    else if (p.kind === 'conf') { pg.scale(1, Math.cos(p.rot * 2.3)); pg.fillRect(-p.r, -p.r * 0.6, p.r * 2, p.r * 1.2); }
    else { pg.globalCompositeOperation = 'lighter'; pg.beginPath(); pg.arc(0, 0, p.r * p.life, 0, 6.283); pg.fill(); }
    pg.restore();
  }
}
function emit(n, make) { for (let i = 0; i < n; i++) parts.push({ kind: 'dot', g: 0, drag: 0.98, rot: 0, vr: 0, delay: 0, ttl: 0.8, life: 1, r: 3, ...make(i) }); wake(); }
const polar = (v) => { const a = Math.random() * 6.283; return { vx: Math.cos(a) * v, vy: Math.sin(a) * v }; };

export const lastTap = { x: innerWidth / 2, y: innerHeight / 2, t: 0 };
// estallido en un punto: 'good' (estrellas doradas y chispas menta), 'bad' (esquirlas rojas), 'gold', 'fire' (fuego artificial)
export function burst(x, y, kind = 'good') {
  if (!animated()) return;
  layer();
  if (kind === 'good' || kind === 'gold') {
    const cols = kind === 'good' ? [...COLORS.gold, ...COLORS.mint] : COLORS.gold;
    emit(7, () => ({ kind: 'star', x, y, ...polar(rnd(120, 300)), g: 520, r: rnd(5, 10), c: pick(COLORS.gold), ttl: rnd(0.6, 1), vr: rnd(-6, 6) }));
    emit(16, () => ({ kind: 'spark', x, y, ...polar(rnd(180, 460)), g: 300, drag: 0.94, r: rnd(1.5, 2.6), c: pick(cols), ttl: rnd(0.35, 0.65) }));
    emit(1, () => ({ kind: 'ring', x, y, vx: 0, vy: 0, r: 46, c: kind === 'good' ? '#3EE6B0' : '#F6B93B', ttl: 0.45 }));
  } else if (kind === 'bad') {
    emit(9, () => ({ kind: 'spark', x, y, ...polar(rnd(90, 220)), g: 700, drag: 0.95, r: 2.2, c: pick(COLORS.ruby), ttl: rnd(0.3, 0.5) }));
  } else if (kind === 'fire') {
    const cols = [pick(COLORS.party), '#FFFFFF'];
    emit(34, () => ({ kind: 'spark', x, y, ...polar(rnd(140, 520)), g: 260, drag: 0.93, r: rnd(1.6, 3), c: pick(cols), ttl: rnd(0.6, 1.1) }));
    emit(8, () => ({ kind: 'star', x, y, ...polar(rnd(80, 240)), g: 380, r: rnd(4, 8), c: cols[0], ttl: rnd(0.7, 1.1), vr: rnd(-5, 5) }));
    emit(1, () => ({ kind: 'ring', x, y, vx: 0, vy: 0, r: 80, c: cols[0], ttl: 0.6 }));
  }
}
// el estallido sale de donde se acaba de tocar (o del elemento que se pase)
export function burstAt(el, kind = 'good') {
  if (el?.getBoundingClientRect) { const r = el.getBoundingClientRect(); if (r.width) return burst(r.left + r.width / 2, r.top + r.height / 2, kind); }
  if (performance.now() - lastTap.t < 2500) return burst(lastTap.x, lastTap.y, kind);
  burst(innerWidth / 2, innerHeight * 0.42, kind);
}
// fiesta: fuegos artificiales y lluvia de confeti
export function celebrate(n = 3) {
  if (!animated()) return;
  layer();
  for (let i = 0; i < n; i++) setTimeout(() => burst(rnd(innerWidth * 0.15, innerWidth * 0.85), rnd(innerHeight * 0.12, innerHeight * 0.45), 'fire'), i * 280);
  emit(70, () => ({ kind: 'conf', x: rnd(0, innerWidth), y: rnd(-60, -10), vx: rnd(-40, 40), vy: rnd(120, 260), g: 120, drag: 0.995, r: rnd(3, 6), c: pick(COLORS.party), ttl: rnd(2.2, 3.4), vr: rnd(-4, 4), rot: rnd(0, 6), delay: rnd(0, 0.8) }));
}

// ---------------------------------------------------------------- ondas al tocar
const RIPPLE = '.btn, .opt, .pc, .tile, .otile, .game-card, .llc, .chip, .pchip, .gcard, #tabs a, .mem, .icon-btn';
function ripple(e) {
  lastTap.x = e.clientX; lastTap.y = e.clientY; lastTap.t = performance.now();
  if (!animated()) return;
  const el = e.target.closest?.(RIPPLE);
  if (!el || el.disabled) return;
  const r = el.getBoundingClientRect(), d = Math.max(r.width, r.height) * 2.2;
  const s = document.createElement('span');
  s.className = 'ripple';
  s.style.cssText = `width:${d}px;height:${d}px;left:${e.clientX - r.left - d / 2}px;top:${e.clientY - r.top - d / 2}px`;
  el.append(s);
  s.addEventListener('animationend', () => s.remove(), { once: true });
  setTimeout(() => s.remove(), 900);
}

// ---------------------------------------------------------------- bucle
let raf = 0, tick = 0, slow = 0, lastNow = 0;
function frame(now) {
  raf = 0;
  if (document.hidden || !animated()) { if (parts.length && pg) { parts = []; pg.clearRect(0, 0, innerWidth, innerHeight); } return; }
  // si el aparato no puede (menos de ~22 fps sostenidos), el cielo baja de resolución
  if (lastNow && now - lastNow > 45) { if (++slow === 90 && sky && sky.scale > 0.3) { sky.scale = 0.3; sky.resize(); } } else if (slow > 0) slow--;
  lastNow = now;
  const t = now / 1000;
  tick++;
  if (sky) { sky.target = sceneTarget(); if (tick % 2 === 0) sky.draw(t); }
  if (skins && tick % 2 === 1) skins.draw(t);
  if (parts.length) stepParts(now); else if (pg && plast) { pg.clearRect(0, 0, innerWidth, innerHeight); plast = 0; }
  raf = requestAnimationFrame(frame);
}
function wake() { if (!raf && !document.hidden) raf = requestAnimationFrame(frame); }
// un fotograma quieto (sin animación: menos movimiento o efectos apagados con WebGL aún disponible)
function still() {
  const t = 12.5;
  if (sky) { sky.target = sceneTarget(); sky.light = sky.target; sky.draw(t); }
  skins?.draw(t, true);
}

let scanT = 0, tried = false;
function rescan() {
  clearTimeout(scanT);
  scanT = setTimeout(() => {
    if (!skins) return;
    skins.scan();
    if (animated()) wake(); else still();
  }, 30);
}

// enciende o apaga los efectos (ajuste del perfil)
export function refreshFx() {
  const root = document.documentElement;
  root.classList.toggle('fx-off', !fxOn());
  root.classList.toggle('gl', !!(sky || skins) && fxOn());
  if (!fxOn()) return;
  if (!tried) {
    tried = true;
    try { sky = makeSky(); } catch { sky = null; }
    try { skins = makeSkins(); } catch { skins = null; }
    root.classList.toggle('gl', !!(sky || skins));
  }
  rescan();
  if (animated()) wake(); else still();
}

export function initFx() {
  addEventListener('pointerdown', ripple, { passive: true, capture: true });
  new MutationObserver(rescan).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
  document.addEventListener('visibilitychange', () => { lastNow = 0; if (!document.hidden) wake(); });
  matchMedia('(prefers-reduced-motion: reduce)').addEventListener?.('change', refreshFx);
  refreshFx();
}
