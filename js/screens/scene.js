// Decorado: la nieve que cae de fondo, el tren nocturno de la portada y los paisajes de cada tramo del mapa.
import { reduceMotion } from '../core/ui.js';

export function startSnow(canvas) {
  const g = canvas.getContext('2d');
  let W = 0, H = 0, flakes = [], last = performance.now();
  const resize = () => {
    const dpr = Math.min(2, devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    canvas.width = W * dpr; canvas.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const n = Math.round(Math.min(90, (W * H) / 14000));
    flakes = Array.from({ length: n }, () => ({ x: Math.random() * W, y: Math.random() * H, r: 0.6 + Math.random() * 2.2, v: 0.2 + Math.random() * 0.7, p: Math.random() * 6.28 }));
  };
  resize();
  addEventListener('resize', resize);
  const step = (now) => {
    const dt = Math.min(3, (now - last) / 16.7); last = now;
    g.clearRect(0, 0, W, H);
    if (!document.hidden && !document.body.classList.contains('immersive')) {
      for (const f of flakes) {
        f.y += f.v * dt * (0.6 + f.r * 0.25); f.p += 0.01 * dt; f.x += Math.sin(f.p) * 0.3 * dt;
        if (f.y > H + 4) { f.y = -4; f.x = Math.random() * W; }
        g.globalAlpha = 0.25 + f.r * 0.18;
        g.beginPath(); g.arc(f.x, f.y, f.r, 0, 6.283); g.fillStyle = '#fff'; g.fill();
      }
    }
    requestAnimationFrame(step);
  };
  if (!reduceMotion()) requestAnimationFrame(step);
}

const pines = (xs, base, s = 1, col = '#0a1a33') => xs.map(([x, hgt]) => {
  const k = hgt * s;
  return `<path d="M${x} ${base - k} L${x - k * 0.34} ${base - k * 0.45} L${x - k * 0.2} ${base - k * 0.45} L${x - k * 0.42} ${base} L${x + k * 0.42} ${base} L${x + k * 0.2} ${base - k * 0.45} L${x + k * 0.34} ${base - k * 0.45} Z" fill="${col}"/>`;
}).join('');

// el tren: locomotora y dos vagones con las ventanas encendidas
export const trainSVG = (cls = '') => `<svg class="train ${cls}" viewBox="0 0 300 70" aria-hidden="true">
  <defs><linearGradient id="beam" x1="0" x2="1"><stop offset="0" stop-color="#FFE9A8" stop-opacity=".55"/><stop offset="1" stop-color="#FFE9A8" stop-opacity="0"/></linearGradient></defs>
  <path d="M286 34 L300 24 L300 52 Z" fill="url(#beam)" class="beam"/>
  <g class="smoke"><circle cx="250" cy="10" r="5"/><circle cx="242" cy="4" r="4"/><circle cx="232" cy="1" r="3"/></g>
  ${[0, 88].map((x) => `<g transform="translate(${x} 0)"><rect x="4" y="20" width="80" height="34" rx="5" fill="#2347B5"/><rect x="4" y="44" width="80" height="4" fill="#E0323C"/>
    ${[12, 30, 48, 66].map((wx) => `<rect x="${wx}" y="26" width="12" height="10" rx="2" fill="#FFD36E"/>`).join('')}
    <circle cx="20" cy="58" r="6" fill="#0a1430" stroke="#93A6D9" stroke-width="2"/><circle cx="68" cy="58" r="6" fill="#0a1430" stroke="#93A6D9" stroke-width="2"/></g>`).join('')}
  <g transform="translate(176 0)"><path d="M4 22 h62 q24 0 30 18 v14 h-92 z" fill="#E0323C"/><rect x="10" y="14" width="34" height="10" rx="3" fill="#B8202B"/>
    <rect x="44" y="6" width="9" height="16" rx="2" fill="#1b2b55"/><rect x="12" y="28" width="16" height="12" rx="2" fill="#FFD36E"/>
    <rect x="4" y="44" width="92" height="4" fill="#F6B93B"/><circle cx="96" cy="42" r="3.4" fill="#FFF3C4"/>
    <circle cx="22" cy="58" r="7" fill="#0a1430" stroke="#93A6D9" stroke-width="2"/><circle cx="52" cy="58" r="7" fill="#0a1430" stroke="#93A6D9" stroke-width="2"/><circle cx="78" cy="58" r="6" fill="#0a1430" stroke="#93A6D9" stroke-width="2"/></g>
  <rect x="0" y="65" width="300" height="3" rx="1.5" fill="#5D6E9E"/>
</svg>`;

export const heroScene = () => `<svg class="hero-scene" viewBox="0 0 400 150" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
  <path d="M0 108 Q60 78 120 96 T250 88 T400 96 V150 H0Z" fill="#11274d"/>
  ${pines([[30, 34], [52, 26], [330, 38], [352, 28], [374, 34], [150, 22]], 104, 1, '#0d2042')}
  <path d="M0 126 Q100 112 200 122 T400 120 V150 H0Z" fill="#E8EEFB"/>
  <path d="M0 132 H400" stroke="#C9D5F0" stroke-width="2"/>
  ${pines([[14, 40], [388, 46]], 134, 1, '#0a1a33')}
</svg>`;

// paisajes de los tramos del mapa
export function sectionScene(kind) {
  const base = '<rect width="400" height="90" fill="none"/>';
  if (kind === 'domes') return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    <path d="M0 90 V70 H40 V55 H60 V70 H90 V90Z" fill="#132d5c"/>
    <g fill="#173569"><rect x="150" y="48" width="18" height="42"/><path d="M146 50 Q159 20 172 50Z" fill="#E0323C"/><path d="M159 18 v-8" stroke="#F6B93B" stroke-width="2"/>
    <rect x="176" y="40" width="26" height="50"/><path d="M172 42 Q189 4 206 42Z" fill="#2F5BD8"/><path d="M189 6 v-6" stroke="#F6B93B" stroke-width="2"/>
    <rect x="210" y="52" width="16" height="38"/><path d="M206 54 Q218 28 230 54Z" fill="#3EE6B0"/>
    <rect x="234" y="58" width="14" height="32"/><path d="M231 60 Q241 38 251 60Z" fill="#F6B93B"/></g>
    <path d="M300 90 V62 H330 V50 H344 V62 H370 V90Z" fill="#132d5c"/></svg>`;
  if (kind === 'mountains') return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    <path d="M0 90 L60 40 L100 70 L160 18 L220 66 L270 34 L330 72 L400 30 V90Z" fill="#173569"/>
    <path d="M160 18 L176 33 L166 32 L160 38 L152 31 L146 31Z M270 34 L282 45 L270 44 L262 46Z M60 40 L72 50 L60 50Z" fill="#E8EEFB"/>
    <rect x="196" y="56" width="4" height="34" fill="#F6B93B"/><path d="M190 58 H206" stroke="#F6B93B" stroke-width="2"/></svg>`;
  if (kind === 'palace') return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    <path d="M196 90 V40 H204 V90Z M199 40 L200 6 L201 40Z" fill="#F6B93B"/>
    <path d="M180 90 V52 H220 V90Z" fill="#173569"/>
    <path d="M232 90 V60 H246 V54 H262 V60 H300 V54 H316 V60 H332 V90Z" fill="#132d5c"/>
    <path d="M60 90 V64 H74 V58 H90 V64 H130 V58 H146 V64 H160 V90Z" fill="#132d5c"/>
    <path d="M0 82 Q40 80 80 82 T160 82 T240 82 T320 82 T400 82 V90 H0Z" fill="#2F5BD8" opacity=".55"/>
    <path d="M330 82 Q352 66 374 82 M352 70 V82 M372 79 L388 70" stroke="#93A6D9" stroke-width="2.5" fill="none"/></svg>`;
  // el Volga: la torre Siuyumbiké de Kazán, un barco de pasajeros y el río ancho
  if (kind === 'river') return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    <path d="M0 74 Q60 52 120 66 T250 58 T400 50 V90 H0Z" fill="#132d5c"/>
    <g transform="translate(-84 0)"><g fill="#173569"><path d="M300 74 V58 H322 V74Z M304 58 V46 H318 V58Z M307 46 V36 H315 V46Z M309.5 36 L311 16 L312.5 36Z"/>
    <path d="M330 74 V60 H352 V74Z"/><path d="M334 60 Q341 44 348 60Z" fill="#2F5BD8"/></g>
    <path d="M311 16 v-6" stroke="#F6B93B" stroke-width="2"/></g>
    <path d="M0 76 Q50 70 100 76 T200 76 T300 76 T400 76 V90 H0Z" fill="#2F5BD8" opacity=".6"/>
    <g transform="translate(200 -4)"><g fill="#E8EEFB"><path d="M96 74 H190 L180 84 H106Z"/><rect x="112" y="64" width="62" height="10" rx="2"/><rect x="124" y="57" width="34" height="7" rx="2"/></g>
    <rect x="146" y="48" width="7" height="9" fill="#E0323C"/>
    <path d="M116 69 h54" stroke="#2F5BD8" stroke-width="2" stroke-dasharray="4 4"/></g>
    <circle cx="48" cy="24" r="10" fill="#F6B93B" opacity=".9"/></svg>`;
  // el mar Negro: palmeras, sol bajo y el Cáucaso nevado al fondo
  if (kind === 'coast') return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    <path d="M150 72 L210 26 L246 54 L290 20 L340 58 L400 34 V72Z" fill="#173569"/>
    <path d="M210 26 L222 36 L212 35 L206 40 L200 34Z M290 20 L303 31 L291 30 L283 34Z" fill="#E8EEFB"/>
    <circle cx="112" cy="46" r="15" fill="#F6B93B" opacity=".92"/>
    <path d="M0 66 Q50 60 100 66 T200 66 T300 66 T400 66 V90 H0Z" fill="#2F5BD8" opacity=".6"/>
    <path d="M0 78 Q50 72 100 78 T200 78 T300 78 T400 78 V90 H0Z" fill="#132d5c"/>
    <g stroke="#0a1a33" stroke-width="3.5" fill="none" stroke-linecap="round"><path d="M40 90 Q44 62 38 40"/><path d="M352 90 Q348 66 356 48"/></g>
    <g stroke="#3EE6B0" stroke-width="3" fill="none" stroke-linecap="round"><path d="M38 40 Q24 30 10 38 M38 40 Q30 24 16 22 M38 40 Q42 24 56 22 M38 40 Q54 32 66 42 M38 40 Q36 26 40 16"/>
    <path d="M356 48 Q342 38 330 46 M356 48 Q348 34 336 32 M356 48 Q362 34 374 32 M356 48 Q372 42 382 52"/></g></svg>`;
  if (kind === 'taiga') return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    ${pines([[20, 50], [48, 64], [80, 44], [110, 58], [140, 40], [260, 52], [290, 66], [320, 46], [350, 60], [380, 48]], 90, 1, '#173569')}
    <ellipse cx="200" cy="84" rx="56" ry="7" fill="#2F5BD8" opacity=".55"/></svg>`;
  return `<svg viewBox="0 0 400 90" class="sec-scene" aria-hidden="true">${base}
    <path d="M0 70 Q50 62 100 70 T200 70 T300 70 T400 70 V90 H0Z" fill="#2F5BD8" opacity=".55"/>
    <path d="M0 78 Q50 70 100 78 T200 78 T300 78 T400 78 V90 H0Z" fill="#173569"/>
    <path d="M250 70 V30 M250 30 L230 62 M250 30 L270 62 M300 70 V36 M300 36 L284 62 M300 36 L316 62 M230 62 H316" stroke="#93A6D9" stroke-width="2" fill="none"/>
    <circle cx="80" cy="30" r="12" fill="#F6B93B" opacity=".9"/></svg>`;
}
