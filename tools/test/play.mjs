// Prueba automática con un navegador de verdad (Chromium): recorre pantallas y lecciones enteras respondiendo bien
// (también traza las letras moviendo el «dedo» por su trazo), hace capturas y avisa de cualquier error de la página.
//
// Uso:  python3 tools/serve.py 8091 &   y luego   node tools/test/play.mjs [vista] [escenario...]
//   vistas: phone (390×844), land (740×360, móvil en horizontal), small (667×320), desk (1280×800); por defecto todas
//   escenarios: screens, lesson:<estación>, daily, games, converter (por defecto: screens lesson:moskva lesson:vladimir)
// Variables: BASE (http://localhost:8091/), OUT (carpeta de capturas, por defecto tools/test/out),
//            EMOJI_FONT (ruta a NotoColorEmoji.ttf si el sistema no tiene emojis, solo para las capturas),
//            MOTION=reduce (como un móvil con «reducir movimiento»), FX=off (con los efectos apagados en el perfil),
//            LEGACY=1 (partida guardada con una versión anterior a la 1.02, sin el registro de lo ya enseñado)
import { playwright } from './pw.mjs';
import { mkdirSync, readFileSync, existsSync } from 'node:fs';
import { STATIONS } from '../../js/data/route.js';
import { WORDS } from '../../js/data/words.js';
import { COURSE } from '../../js/data/course.js';

const BASE = process.env.BASE || 'http://localhost:8091/';
const OUT = process.env.OUT || new URL('./out/', import.meta.url).pathname;
const EMOJI = process.env.EMOJI_FONT;
mkdirSync(OUT, { recursive: true });
const VIEWS = {
  phone: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  land: { viewport: { width: 740, height: 360 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  small: { viewport: { width: 667, height: 320 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  desk: { viewport: { width: 1280, height: 800 } },
};
const args = process.argv.slice(2);
const views = args.filter((a) => VIEWS[a]);
const scen = args.filter((a) => !VIEWS[a]);
const runViews = views.length ? views : Object.keys(VIEWS);
const runScen = scen.length ? scen : ['screens', 'lesson:moskva', 'lesson:vladimir'];

// progreso a mitad de viaje (hasta Kírov y el primer control)
const MID = (() => {
  const st = {};
  for (const id of ['moskva', 'vladimir', 'nizhny', 'kirov', 'control1']) st[id] = { stars: id === 'vladimir' ? 2 : 3, plays: 1 };
  const L = {};
  'АОКМТРСНВУХЕИЙ'.split('').forEach((u, i) => (L[u] = { b: (i % 5) + 1, ok: 5, ko: 1, t: 0 }));
  return { v: 1, name: 'Alejandro', created: '2026-12-10', xp: 640, st, L, W: {}, tr: { А: 1, О: 1, К: 1 }, streak: { n: 4, best: 6, last: 99999 },
    days: {}, tot: { read: 32, lesson: 5 }, ach: { billete: '2026-12-10', moskva: '2026-12-12' }, best: { snow: 340, express: 12, memory: 41 },
    set: { sound: true, voice: true, stress: true }, intro: true };
})();

const errors = [];
const { chromium } = await playwright();
const browser = await chromium.launch();

async function newPage(view, state) {
  const ctx = await browser.newContext({ ...VIEWS[view], locale: 'es-ES', serviceWorkers: process.env.SW ? 'allow' : 'block',
    reducedMotion: process.env.MOTION === 'reduce' ? 'reduce' : 'no-preference' });
  const page = await ctx.newPage();
  page.on('pageerror', (e) => errors.push(`[${view}] pageerror: ${e.message}`));
  page.on('response', (r) => { if (r.status() === 404) errors.push(`[${view}] 404: ${decodeURIComponent(r.url().split('/').slice(3).join('/'))}`); });
  page.on('console', (m) => { if (m.type() === 'error') errors.push(`[${view}] console: ${m.text()}`); });
  if (EMOJI && existsSync(EMOJI)) {
    const font = readFileSync(EMOJI);
    await page.route('**/__qa_emoji.ttf', (r) => r.fulfill({ body: font, contentType: 'font/ttf' }));
    await page.addInitScript(() => {
      const css = ['Golos', 'Unbounded'].map((f) => `@font-face{font-family:'${f}';src:url(/__qa_emoji.ttf);unicode-range:U+1F000-1FAFF,U+2600-27BF,U+2B00-2BFF,U+FE0F,U+200D,U+2190-21FF,U+2300-23FF,U+1F1E6-1F1FF;}`).join('');
      addEventListener('DOMContentLoaded', () => { const s = document.createElement('style'); s.textContent = css; document.head.append(s); });
    });
  }
  await page.addInitScript(([s, fxOff]) => {
    if (s === 'fresh') localStorage.removeItem('kirillitsa-express.v1');
    else if (s) { const d = JSON.parse(s); if (fxOff) d.set = { ...d.set, fx: false }; d.streak.last = Math.round(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 864e5) - 1; localStorage.setItem('kirillitsa-express.v1', JSON.stringify(d)); }
  }, [state === 'fresh' ? 'fresh' : state ? JSON.stringify(state) : '', process.env.FX === 'off']);
  return { ctx, page };
}
const shot = async (page, name, full = false) => { await page.waitForTimeout(250); await page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full }); };

// lo que un jugador de esta versión llevaría ya presentado en tarjetas al llegar a la estación número k
function seenUpTo(k) {
  if (process.env.LEGACY) return undefined;
  const seen = {}, mark = (w) => { seen[w.plain.toLowerCase()] = 1; };
  const known = new Set(STATIONS.slice(0, k).flatMap((s) => s.learn || []));
  for (const w of WORDS) if (!w.tags.includes('a1') && !w.phrase && [...w.letters].every((c) => known.has(c))) mark(w);
  for (const s of STATIONS.slice(0, k)) if (s.type === 'a1') for (const id of [...COURSE[s.id].words.map((x) => x.id), ...COURSE[s.id].say, ...COURSE[s.id].order.map((o) => o.w)]) mark(WORDS[id]);
  return seen;
}

// responde bien al ejercicio que haya en pantalla
async function solve(page) {
  const type = await page.$eval('.ex-slide', (e) => e.dataset.type).catch(() => null);
  if (!type) return null;
  const plan = await page.evaluate(async () => {
    const it = document.querySelector('.ex-slide').__it;
    const { WORDS } = await import('/js/data/words.js');
    const { LETTER } = await import('/js/data/letters.js');
    const T = await import('/js/core/text.js');
    const C = await import('/js/data/course.js');
    const w = it.w != null ? WORDS[it.w] : null, L = it.L ? LETTER[it.L] : null;
    const DEV = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
    switch (it.type) {
      case 'listen_letter': return { click: it.opts.indexOf(L.u) };
      case 'letter_sound': return { click: it.opts.indexOf(L.snd) };
      case 'sign': return { click: it.opts.indexOf(L.u === 'Ь' ? 'soft' : 'hard') };
      case 'word_translit': return { click: it.opts.indexOf(w.lee) };
      case 'word_meaning': case 'listen_word': return { click: it.opts.indexOf(w.id) };
      case 'sounds_like': return { click: it.opts.indexOf(w.suena) };
      case 'syllable': return { click: it.pair.indexOf(it.pair[it.t]) };
      case 'last_sound': return { text: DEV[w.plain.slice(-1).toLowerCase()] };
      case 'stress': return { stress: T.stressOf(w.src) };
      case 'build': return { build: [...T.plain(w.src)].filter((c) => c !== ' ') };
      case 'pairs': return { pairs: it.Ls };
      case 'es_ru': return { click: it.opts.indexOf(w.id) };
      case 'dialog': return { dialog: (it.d || C.COURSE[it.u].dialog).qs.slice(0, 2).map((q) => q.a) };
      case 'reply': return { click: it.opts.findIndex((o) => o.ru === it.d.lines[it.i].ru) };
      case 'speak': return { speak: true };
      case 'choice': return { click: it.opts.indexOf(it.a) };
      case 'wpairs': return { wpairs: it.ws };
      case 'order': {
        const used = new Set();
        return { order: C.sentenceTiles(w.src).map(C.tileKey).map((k) => { const i = it.tiles.findIndex((t, j) => !used.has(j) && C.tileKey(t) === k); used.add(i); return i; }) };
      }
      default: return {};
    }
  });
  if (plan.click != null && plan.click >= 0) await page.locator('.opt').nth(plan.click).click();
  else if (plan.text) await page.locator('.opt', { hasText: plan.text }).first().click();
  else if (plan.stress != null) await page.locator(`.sv[data-i="${plan.stress}"]`).click();
  else if (plan.build) {
    for (const c of plan.build) {
      const i = await page.$$eval('.tile', (ts, c) => ts.findIndex((t) => !t.disabled && t.textContent === c), c);
      await page.locator('.tile').nth(i).click();
    }
  } else if (plan.dialog) {
    await page.waitForTimeout(700);
    await page.locator('.ex-dialog .skip').click();
    for (const a of plan.dialog) { await page.locator('.dq .opt', { hasText: a }).first().click(); await page.waitForTimeout(950); }
  } else if (plan.speak) {
    await page.waitForTimeout(300);
    await page.locator('.ex-speak .skip').click();
  } else if (plan.wpairs) {
    for (const id of plan.wpairs) { await page.locator(`.pc[data-u="${id}"]`).click(); await page.locator(`.pc[data-s="${id}"]`).click(); await page.waitForTimeout(80); }
  } else if (plan.order) {
    for (const i of plan.order) await page.locator(`.otile[data-i="${i}"]`).click();
  } else if (plan.pairs) {
    for (const u of plan.pairs) { await page.locator(`.pc[data-u="${u}"]`).click(); await page.locator(`.pc[data-s="${u}"]`).click(); await page.waitForTimeout(80); }
  } else if (type === 'trace') {
    // el «dedo» recorre cada trazo de la letra (una o dos veces: mayúscula y minúscula)
    for (let phase = 0; phase < 2; phase++) {
      await page.waitForTimeout(500);
      const done = await page.evaluate(() => !document.querySelector('.trace-canvas'));
      if (done) break;
      await page.waitForFunction(() => { const t = document.querySelector('.trace-canvas')?.__tracer; return t && t.demoT < 0; }, null, { timeout: 8000 });
      const strokes = await page.evaluate(() => {
        const c = document.querySelector('.trace-canvas'), t = c.__tracer, r = c.getBoundingClientRect();
        return t.g.strokes.map((s) => s.pts.filter((_, i) => i % 3 === 0 || i === s.pts.length - 1).map((p) => [r.left + t.ox + p.x * t.s, r.top + t.oy + p.y * t.s]));
      });
      for (const pts of strokes) {
        await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down();
        for (const [x, y] of pts.slice(1)) await page.mouse.move(x + (Math.random() - 0.5) * 4, y + (Math.random() - 0.5) * 4);
        await page.mouse.up(); await page.waitForTimeout(60);
      }
      await page.waitForTimeout(900);
      if (await page.locator('.lfoot.ready').count()) break;
    }
  }
  return type;
}

async function playLesson(page, view, hash, tag) {
  await page.goto(BASE + hash);
  await page.waitForSelector('.ex-slide');
  const seen = [];
  for (let n = 0; n < 60; n++) {
    if (await page.locator('.results').count()) break;
    // cada variante de un ejercicio tiene su captura: tarjeta de palabras o de frases, pregunta de palabra o de frase…
    const type = await page.$eval('.ex-slide', (e) => { const it = e.__it || {}; return e.dataset.type + (it.kind ? '-' + it.kind : '') + (it.long ? '-frase' : '') + (it.guess ? '-cartel' : ''); }).catch(() => null);
    if (!type) { await page.waitForTimeout(200); continue; }
    if (!seen.includes(type)) await shot(page, `${view}-${tag}-${String(n).padStart(2, '0')}-${type}`);
    const daily = hash === '#/reto';
    await solve(page);
    if (daily) await page.waitForTimeout(300); else await page.waitForSelector('.lfoot.ready', { timeout: 10000 });
    if (!seen.includes(type)) { seen.push(type); await shot(page, `${view}-${tag}-${String(n).padStart(2, '0')}-${type}-ok`); }
    if (!daily) await page.locator('.next').click();
    await page.waitForTimeout(daily ? 700 : 150);
  }
  await page.waitForSelector('.results', { timeout: 10000 });
  await page.waitForTimeout(1600);
  await shot(page, `${view}-${tag}-results`);
  const res = await page.$eval('.ticket', (t) => t.innerText.replace(/\s+/g, ' '));
  return { seen, res };
}

for (const view of runViews) {
  for (const sc of runScen) {
    if (sc === 'screens') {
      let { ctx, page } = await newPage(view, 'fresh');
      await page.goto(BASE); await page.waitForSelector('.welcome'); await shot(page, `${view}-00-welcome`);
      await page.fill('.welcome input', 'Alejandro'); await shot(page, `${view}-01-welcome-name`);
      await page.click('[data-v="go"]'); await page.waitForTimeout(600); await shot(page, `${view}-02-home-fresh`, true);
      await ctx.close();
      ({ ctx, page } = await newPage(view, MID));
      await page.goto(BASE); await page.waitForSelector('.home'); await shot(page, `${view}-03-home-mid`); await shot(page, `${view}-04-home-mid-full`, true);
      await page.locator('.stn').nth(4).locator('.disc').click(); await page.waitForTimeout(500); await shot(page, `${view}-05-station-sheet`);
      await page.keyboard.press('Escape'); await page.waitForTimeout(300);
      await page.goto(BASE + '#/alfabeto'); await page.waitForSelector('.abc-grid'); await shot(page, `${view}-06-alphabet`, true);
      await page.locator('.abc').nth(17).click(); await page.waitForTimeout(500); await shot(page, `${view}-07-letter-sheet`);
      await page.keyboard.press('Escape');
      await page.goto(BASE + '#/conversor'); await page.waitForSelector('.converter');
      await page.fill('.conv-in textarea', 'Hola, me llamo Alejandro y me gusta el chocolate'); await page.waitForTimeout(300); await shot(page, `${view}-08-converter-es`, true);
      await page.click('.dir[data-d="ru"]'); await page.click('.kbd-toggle'); await page.fill('.conv-in textarea', 'Привет! Спасибо, Москва'); await page.waitForTimeout(300); await shot(page, `${view}-09-converter-ru`, true);
      await page.goto(BASE + '#/juegos'); await page.waitForSelector('.games'); await shot(page, `${view}-10-games`, true);
      await page.goto(BASE + '#/perfil'); await page.waitForSelector('.profile'); await shot(page, `${view}-11-profile`, true);
      await page.goto(BASE + '#/juego/nevada'); await page.waitForTimeout(2500); await shot(page, `${view}-12-snow`);
      await page.goto(BASE + '#/juego/matrioskas'); await page.waitForTimeout(500); await page.locator('.mem').nth(0).click(); await page.locator('.mem').nth(1).click(); await page.waitForTimeout(500); await shot(page, `${view}-13-memory`);
      await page.goto(BASE + '#/juego/expres'); await page.waitForTimeout(500); await shot(page, `${view}-14-express`);
      await page.goto(BASE + '#/taller/Ж'); await page.waitForTimeout(800); await shot(page, `${view}-15-workshop`);
      await ctx.close();
    } else if (sc.startsWith('lesson:')) {
      const id = sc.split(':')[1];
      const state = JSON.parse(JSON.stringify(MID));
      // la estación pedida (y las siguientes) sin hacer, para ver la lección de la primera vez
      const order = STATIONS.map((x) => x.id);
      const k = order.indexOf(id);
      state.st = {};
      order.slice(0, k).forEach((s) => (state.st[s] = { stars: 3, plays: 1 }));
      state.seen = seenUpTo(k);
      const { ctx, page } = await newPage(view, state);
      const r = await playLesson(page, view, '#/leccion/' + id, id);
      console.log(`${view} ${id}: ${r.seen.join(', ')}\n   → ${r.res}`);
      await ctx.close();
    } else if (sc.startsWith('home:')) {
      // inicio y mapa con el viaje hecho hasta la estación pedida (sin incluirla)
      const id = sc.split(':')[1], order = STATIONS.map((x) => x.id), k = order.indexOf(id);
      const state = JSON.parse(JSON.stringify(MID));
      state.st = {}; order.slice(0, k).forEach((s) => (state.st[s] = { stars: 3, plays: 1 }));
      state.xp = 400 * k;
      const { ctx, page } = await newPage(view, state);
      await page.goto(BASE + '#/viaje'); await page.waitForTimeout(900); await shot(page, `${view}-home-${id}`);
      await page.evaluate(() => document.querySelector('.stn.current')?.scrollIntoView({ block: 'center' })); await page.waitForTimeout(500);
      await shot(page, `${view}-map-${id}`);
      await page.locator('.stn.current .disc').click(); await page.waitForTimeout(500); await shot(page, `${view}-sheet-${id}`);
      const w = await page.evaluate(() => document.documentElement.scrollWidth); console.log(`${view} home:${id} scrollWidth ${w}`);
      await ctx.close();
    } else if (sc.startsWith('daily:') || sc.startsWith('review:')) {
      const [kind, id] = sc.split(':'), order = STATIONS.map((x) => x.id), k = order.indexOf(id);
      const state = JSON.parse(JSON.stringify(MID));
      state.st = {}; order.slice(0, k).forEach((s) => (state.st[s] = { stars: 3, plays: 1 }));
      state.seen = seenUpTo(k);
      const { ctx, page } = await newPage(view, state);
      const r = await playLesson(page, view, kind === 'daily' ? '#/reto' : '#/repaso', kind + '-' + id);
      console.log(`${view} ${sc}: ${r.seen.join(', ')}\n   → ${r.res}`);
      await ctx.close();
    } else if (sc.startsWith('central')) {
      // apartado de centrales de alarma: central (pantallas), central:leccion:<id>, central:llamada:<id>
      const [, kind, id] = sc.split(':');
      const { ctx, page } = await newPage(view, MID);
      if (!kind) {
        await page.goto(BASE + '#/viaje'); await page.waitForSelector('.pro-card'); await page.locator('.pro-card').scrollIntoViewIfNeeded(); await shot(page, `${view}-central-00-entrada`);
        await page.goto(BASE + '#/central'); await page.waitForSelector('.central'); await shot(page, `${view}-central-01-lecciones`, true);
        await page.locator('.ct-tabs button[data-tab="guion"]').click(); await page.waitForSelector('.bk-row'); await shot(page, `${view}-central-02-guion`);
        await page.locator('.bk-row').nth(1).click(); await page.waitForTimeout(300); await shot(page, `${view}-central-03-frase`);
        await page.fill('.bk-search input', 'clave'); await page.waitForTimeout(300); await shot(page, `${view}-central-04-buscar`);
        const hits = await page.locator('.bk-row').count();
        await page.locator('.ct-tabs button[data-tab="llamadas"]').click(); await page.waitForSelector('.ct-row'); await shot(page, `${view}-central-05-llamadas`, true);
        const w = await page.evaluate(() => document.documentElement.scrollWidth); console.log(`${view} central: «clave» → ${hits} frases; scrollWidth ${w}`);
      } else {
        const r = await playLesson(page, view, `#/central/${kind}/${id}`, `central-${id}`);
        console.log(`${view} central ${kind} ${id}: ${r.seen.join(', ')}\n   → ${r.res}`);
        await page.locator('.home').click(); await page.waitForSelector('.central'); await shot(page, `${view}-central-${id}-vuelta`);
      }
      await ctx.close();
    } else if (sc === 'games2') {
      // los juegos nuevos: se juega un rato a cada uno, acertando y fallando
      const state = JSON.parse(JSON.stringify(MID));
      STATIONS.slice(0, STATIONS.findIndex((x) => x.id === 'kostroma')).forEach((s) => (state.st[s.id] = { stars: 3, plays: 1 }));
      // «Frases contrarreloj» sin frases enseñadas (partida de una versión anterior): explica por qué no se puede jugar aún
      {
        const { ctx, page } = await newPage(view, state);
        await page.goto(BASE + '#/juego/frases'); await page.waitForSelector('.g-wait'); await shot(page, `${view}-g2-09-frases-espera`);
        await ctx.close();
      }
      state.seen = seenUpTo(STATIONS.findIndex((x) => x.id === 'kostroma'));
      if (!state.seen) { console.log(`${view} games2: partida antigua, solo la pantalla de espera`); continue; }
      const { ctx, page } = await newPage(view, state);
      await page.goto(BASE + '#/juegos'); await page.waitForSelector('.games'); await shot(page, `${view}-g2-00-juegos`, true);
      await page.goto(BASE + '#/juego/oido'); await page.waitForSelector('.ear-opt'); await page.waitForTimeout(500); await shot(page, `${view}-g2-01-oido`);
      await page.locator('.ear-opt').nth(0).click(); await page.waitForTimeout(450); await shot(page, `${view}-g2-02-oido-resp`);
      for (let i = 0; i < 14; i++) {
        if (await page.locator('.g-end').count()) break;
        await page.waitForFunction(() => document.querySelector('.g-end') || [...document.querySelectorAll('.ear-opt')].every((b) => !/right|wrong|reveal|now/.test(b.className)), null, { timeout: 15000 });
        if (await page.locator('.g-end').count()) break;
        await page.locator('.ear-opt').nth(i % 2).click(); await page.waitForTimeout(300);
      }
      await page.waitForSelector('.g-end', { timeout: 20000 }); await shot(page, `${view}-g2-03-oido-fin`);
      await page.goto(BASE + '#/juego/genero'); await page.waitForSelector('.gd-card b'); await page.waitForTimeout(400); await shot(page, `${view}-g2-04-genero`);
      for (let i = 0; i < 6; i++) { await page.locator('.gd-btn').nth(i % 3).click(); await page.waitForTimeout(i === 2 ? 500 : 2500); if (i === 2) await shot(page, `${view}-g2-05-genero-resp`); }
      await page.goto(BASE + '#/juego/frases'); await page.waitForSelector('.sn-tiles .otile'); await page.waitForTimeout(400); await shot(page, `${view}-g2-06-frases`);
      const n = await page.locator('.sn-tiles .otile').count();
      for (let i = 0; i < Math.min(3, n); i++) await page.locator('.sn-tiles .otile').nth(i).click();
      await page.waitForTimeout(300); await shot(page, `${view}-g2-07-frases-resp`);
      await page.locator('.sn-skip').click(); await page.waitForTimeout(600); await shot(page, `${view}-g2-08-frases-sol`);
      const w = await page.evaluate(() => document.documentElement.scrollWidth); console.log(`${view} games2 ok; scrollWidth ${w}`);
      await ctx.close();
    } else if (sc === 'daily') {
      const { ctx, page } = await newPage(view, MID);
      const r = await playLesson(page, view, '#/reto', 'daily');
      console.log(`${view} reto: ${r.res}`);
      await ctx.close();
    }
  }
}
await browser.close();
if (errors.length) { console.log('\nERRORES:\n' + [...new Set(errors)].join('\n')); process.exitCode = 1; } else console.log('\nSin errores en la página.');
