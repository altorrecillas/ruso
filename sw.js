// Service worker: el juego funciona sin conexión en cuanto se ha abierto una vez.
// - Página y código (html, js, css, manifiesto): primero la red (así una versión nueva llega enseguida) y, sin conexión,
//   la copia guardada.
// - Audio, tipografías e iconos: primero la copia guardada (no cambian; si se regeneran, sube AUDIO_V).
// Tras la primera carga, la página manda la lista de lo que ha usado y pide guardar todo el audio.

const CACHE = 'kirillitsa-v1';
const AUDIO_V = 2;
const STATIC = `kirillitsa-static-${AUDIO_V}`;
const SHELL = [
  './', './index.html', './manifest.webmanifest', './css/app.css', './css/fx.css', './css/extra.css',
  './js/main.js', './js/version.js', './js/core/text.js', './js/core/store.js', './js/core/rng.js', './js/core/audio.js', './js/core/ui.js', './js/core/fx.js',
  './js/data/letters.js', './js/data/words.js', './js/data/course.js', './js/data/course_a2.js', './js/data/dialogs_a1.js', './js/data/course_alarm.js', './js/data/extras.js', './js/data/pairs.js',
  './js/data/route.js', './js/data/strokes.js', './js/data/praise.js',
  './js/game/build.js', './js/game/exercises.js', './js/game/lesson.js', './js/game/trace.js', './js/game/taught.js',
  './js/screens/home.js', './js/screens/alphabet.js', './js/screens/converter.js', './js/screens/games.js', './js/screens/profile.js',
  './js/screens/arcade.js', './js/screens/arcade2.js', './js/screens/alarm.js', './js/screens/scene.js',
  './assets/fonts/unbounded.woff2', './assets/fonts/golos.woff2', './assets/fonts/marck-script.ttf',
  './icons/icon-192.png', './icons/icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await Promise.all(SHELL.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => {})));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k !== STATIC) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d.type === 'cache' && Array.isArray(d.urls)) {
    e.waitUntil((async () => {
      const c = await caches.open(CACHE), s = await caches.open(STATIC);
      await Promise.all(d.urls.map(async (u) => {
        const box = isStatic(new URL(u).pathname) ? s : c;
        try { if (!(await box.match(u, { ignoreSearch: true }))) await box.add(u); } catch { /* sin conexión */ }
      }));
    })());
  }
  if (d.type === 'cache-audio') {
    e.waitUntil((async () => {
      try {
        const list = await (await fetch('./tools/speech.json', { cache: 'no-cache' })).json();
        const s = await caches.open(STATIC);
        for (let i = 0; i < list.length; i += 12) {
          await Promise.all(list.slice(i, i + 12).map(async ({ key }) => {
            const u = `./assets/audio/${key}.mp3`;
            try { if (!(await s.match(u))) await s.add(u); } catch { /* sin conexión */ }
          }));
        }
      } catch { /* sin lista: el audio se guarda según se va oyendo */ }
    })());
  }
});

const isStatic = (path) => /\/(assets|icons)\//.test(path);

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (isStatic(url.pathname)) e.respondWith(cacheFirst(req));
  else e.respondWith(networkFirst(req));
});

async function cacheFirst(req) {
  const s = await caches.open(STATIC);
  const hit = await s.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.status === 200) s.put(req, res.clone()).catch(() => {});
  return res;
}
async function networkFirst(req) {
  const c = await caches.open(CACHE);
  try {
    const res = await fetch(req, { cache: 'no-cache' });
    if (res.ok && res.status === 200 && res.type === 'basic') c.put(req, res.clone()).catch(() => {});
    return res;
  } catch (err) {
    const hit = await c.match(req, { ignoreSearch: true });
    if (hit) return hit;
    if (req.mode === 'navigate') {
      const page = (await c.match('./index.html')) || (await c.match('./'));
      if (page) return page;
    }
    throw err;
  }
}
