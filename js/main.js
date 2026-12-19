// Arranque: rutas (#/viaje, #/alfabeto…), barra de pestañas, nieve de fondo, avisos, instalación como app y versión.
import { VERSION } from './version.js';
import * as store from './core/store.js';
import { h, $, $$, icon, toast, confirmBox, esc } from './core/ui.js';
import { sfx, unlockAudio } from './core/audio.js';
import { stationPlan, dailyPlan, reviewPlan, extraPlan, callPlan } from './game/build.js';
import { runLesson } from './game/lesson.js';
import { STATION, STATIONS } from './data/route.js';
import { renderHome } from './screens/home.js';
import { renderAlphabet } from './screens/alphabet.js';
import { renderConverter } from './screens/converter.js';
import { renderGames } from './screens/games.js';
import { renderProfile } from './screens/profile.js';
import { renderSnow, renderMemory, renderExpress, renderWorkshop } from './screens/arcade.js';
import { renderEar, renderGender, renderSentences } from './screens/arcade2.js';
import { renderAlarm, ALARM_IDS, alarmUnit, alarmCall } from './screens/alarm.js';
import { ALARM_CALLS } from './data/extras.js';
import { startSnow } from './screens/scene.js';
import { initFx } from './core/fx.js';

const app = $('#app');
$('#version').textContent = 'v' + VERSION;
document.documentElement.dataset.version = VERSION;

// ---------------------------------------------------------------- pestañas
const TABS = [
  ['viaje', 'train', 'Viaje'], ['alfabeto', 'abc', 'Alfabeto'], ['conversor', 'swap', 'Conversor'], ['juegos', 'game', 'Juegos'], ['perfil', 'user', 'Perfil'],
];
const nav = $('#tabs');
nav.innerHTML = TABS.map(([id, ic, label]) => `<a href="#/${id}" data-tab="${id}">${icon(ic)}<span>${label}</span></a>`).join('');
nav.addEventListener('click', () => sfx('tap'));

// ---------------------------------------------------------------- rutas
let screen = null, lastTab = 'viaje';
export const go = (path) => { location.hash = '#/' + path; };

async function route() {
  const [name = 'viaje', arg = '', arg2 = ''] = location.hash.replace(/^#\/?/, '').split('/').map(decodeURIComponent);
  // salir de una lección a medias: preguntar antes
  if (screen?.canLeave && !screen.canLeave()) {
    const prev = screen.hash;
    history.pushState(null, '', prev);
    const leave = await confirmBox('¿Bajar del tren?', 'Si sales ahora, pierdes el progreso de esta lección.', 'Salir', 'Seguir');
    if (!leave) return;
    screen.canLeave = null;
    location.hash = '#/' + [name, arg, arg2].filter(Boolean).join('/');
    return;
  }
  screen?.destroy?.();
  screen = null;
  window.scrollTo(0, 0);
  const immersive = ['leccion', 'reto', 'repaso', 'juego', 'taller'].includes(name) || (name === 'central' && !!arg2);
  document.body.classList.toggle('immersive', immersive);
  if (!immersive) lastTab = name;
  $$('a', nav).forEach((a) => a.classList.toggle('on', a.dataset.tab === (name === 'central' ? 'viaje' : name)));
  const back = () => go(lastTab);
  const ctx = { go, back };
  switch (name) {
    case 'viaje': screen = renderHome(app, ctx); break;
    case 'alfabeto': screen = renderAlphabet(app, ctx, arg); break;
    case 'conversor': screen = renderConverter(app, ctx); break;
    case 'juegos': screen = renderGames(app, ctx); break;
    case 'perfil': screen = renderProfile(app, ctx); break;
    case 'leccion': {
      if (!STATION[arg]) return go('viaje');
      const i = STATION[arg].i;
      if (!store.unlocked(i)) return go('viaje');
      screen = lesson(stationPlan(arg, { replay: arg2 === 'repaso' || store.done(arg) }));
      break;
    }
    case 'reto': screen = lesson(dailyPlan()); break;
    case 'repaso': screen = lesson(reviewPlan()); break;
    case 'juego':
      if (arg === 'nevada') screen = renderSnow(app, ctx);
      else if (arg === 'matrioskas') screen = renderMemory(app, ctx);
      else if (arg === 'expres') screen = renderExpress(app, ctx);
      else if (arg === 'oido') screen = renderEar(app, ctx);
      else if (arg === 'genero') screen = renderGender(app, ctx);
      else if (arg === 'frases') screen = renderSentences(app, ctx);
      else return go('juegos');
      break;
    case 'taller': screen = renderWorkshop(app, ctx, arg); break;
    // central de alarmas: un apartado aparte, con sus lecciones y sus llamadas simuladas
    case 'central': {
      const plan = extraOf(arg, arg2);
      if (arg2 && !plan) return go('central');
      screen = plan ? lesson(plan) : renderAlarm(app, ctx, arg);
      break;
    }
    default: return go('viaje');
  }
  if (screen) screen.hash = location.hash;
  app.focus({ preventScroll: true });
}
const extraOf = (kind, id, replay = false) => (kind === 'leccion' && alarmUnit(id)
  ? extraPlan(id, ALARM_IDS, { replay: replay || !!store.S.X[id], title: alarmUnit(id).title, sub: alarmUnit(id).sub })
  : kind === 'llamada' && alarmCall(id) ? callPlan(alarmCall(id), ALARM_CALLS) : null);
function lesson(plan) {
  return runLesson(app, plan, {
    onExit: () => go(plan.kind === 'station' ? 'viaje' : plan.kind === 'extra' ? (plan.call ? 'central/llamadas' : 'central/lecciones') : lastTab),
    onNext: (id, again) => {
      if (id === 'daily') { route(); return; }
      if (plan.kind === 'extra') { screen?.destroy?.(); screen = lesson(extraOf(plan.call ? 'llamada' : 'leccion', id, true)); screen.hash = location.hash; return; }
      if (again) { screen?.destroy?.(); screen = lesson(stationPlan(id, { replay: true })); screen.hash = location.hash; return; }
      go('leccion/' + id);
    },
  });
}
addEventListener('hashchange', route);

// ---------------------------------------------------------------- avisos del progreso
store.on('achievement', (a) => { sfx('stamp'); toast(`<b>Nuevo sello</b><span>${esc(a.title)}</span>`, { kind: 'stamp', icon: a.icon, ms: 3600 }); });
store.on('mission', (m) => { sfx('xp'); toast(`<b>Misión cumplida</b><span>${esc(m.text)} · +25 XP</span>`, { kind: 'gold', icon: 'target', ms: 3000 }); });
store.on('rank', (r) => { sfx('fanfare'); toast(`<b>¡Nuevo rango!</b><span><span class="cy">${esc(r.ru.replace(/'/g, ''))}</span> · ${esc(r.es)}</span>`, { kind: 'gold', icon: 'crown', ms: 4200 }); });
store.on('streak', (n) => { if (n > 1) toast(`<b>${n} días seguidos</b><span>¡La racha sigue viva!</span>`, { kind: 'flame', icon: 'flame' }); });

// ---------------------------------------------------------------- instalar como app (PWA)
let deferred = null;
addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferred = e; document.body.classList.add('can-install'); });
addEventListener('appinstalled', () => { deferred = null; document.body.classList.remove('can-install'); toast('<b>¡Instalada!</b><span>Ya la tienes con tus apps.</span>', { icon: 'download' }); });
export const isStandalone = () => matchMedia('(display-mode: standalone)').matches || matchMedia('(display-mode: fullscreen)').matches || navigator.standalone === true;
export const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export async function installApp() {
  if (deferred) { deferred.prompt(); const r = await deferred.userChoice; if (r.outcome === 'accepted') deferred = null; return; }
  const { sheet } = await import('./core/ui.js');
  sheet(isIOS()
    ? `<h3>Instalar en iPhone o iPad</h3><ol class="steps"><li>Abre esta página en <b>Safari</b>.</li><li>Toca el botón <b>Compartir</b> (el cuadrado con la flecha hacia arriba).</li><li>Elige <b>Añadir a pantalla de inicio</b>.</li></ol><div class="row end"><button class="btn primary" data-v="ok">Entendido</button></div>`
    : `<h3>Instalar la app</h3><p>Abre el menú del navegador (⋮) y elige <b>Instalar aplicación</b> o <b>Añadir a pantalla de inicio</b>. Funciona sin conexión una vez instalada.</p><div class="row end"><button class="btn primary" data-v="ok">Entendido</button></div>`);
}
window.__app = { installApp, isStandalone, go };

// ---------------------------------------------------------------- service worker (funciona sin conexión)
if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./sw.js');
      // guarda todo lo que el juego necesita (también el audio) para jugar sin conexión
      const send = () => {
        const urls = [...new Set([...performance.getEntriesByType('resource').map((e) => e.name), location.href.split('#')[0]])]
          .filter((u) => u.startsWith(location.origin));
        (reg.active || navigator.serviceWorker.controller)?.postMessage({ type: 'cache', urls });
        // todo el audio son unos 23 MB: con el ahorro de datos activado no se baja de golpe (se guarda según se va oyendo)
        if (!navigator.connection?.saveData) (reg.active || navigator.serviceWorker.controller)?.postMessage({ type: 'cache-audio' });
      };
      if (reg.active) setTimeout(send, 3000); else navigator.serviceWorker.addEventListener('controllerchange', () => setTimeout(send, 1500), { once: true });
    } catch { /* sin service worker: la web funciona igual, solo que no sin conexión */ }
  });
}

// ---------------------------------------------------------------- arranque
startSnow($('#snow'));
initFx();
addEventListener('pointerdown', unlockAudio, { once: true });
route();
