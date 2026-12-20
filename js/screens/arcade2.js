// Juegos para afianzar lo aprendido, pensados para quien habla español:
// «Oído fino» (pares mínimos con varias voces), «Él, ella, ello» (el género) y «Frases contrarreloj».
import { CONTRASTS, PAIR_VOICES, pairKey, GENDER_WORDS } from '../data/pairs.js';
import { COURSE, A1_UNITS, sentenceTiles, tileKey } from '../data/course.js';
import { WORDS } from '../data/words.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, ru, icon } from '../core/ui.js';
import { say, sfx, vibrate, stopVoice, preload } from '../core/audio.js';
import { burstAt } from '../core/fx.js';
import { Rng } from '../core/rng.js';
import { genderTip, sentencePool } from '../game/build.js';
import { gameHead, endCard, playedGame } from './arcade.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------- Oído fino
// Suena una palabra y hay que decir cuál de las dos es. Cada vez con una voz distinta: así el oído aprende el sonido, no la voz.
const ROUNDS = 12;
let earPick = 'mix';
export function renderEar(root) {
  const S = store.S;
  S.ear ||= {};
  const pct = (c) => { const e = S.ear[c.id]; return e && e[1] ? Math.round((e[0] / e[1]) * 100) : null; };
  const el = h(`<div class="screen arcade ear">${gameHead('Oído fino', '<span class="g-step"></span><span class="g-score">0</span>')}
    <div class="ear-chips" role="group" aria-label="Qué sonidos practicar"></div>
    <div class="ear-stage">
      <p class="ear-tip"></p>
      <button class="say huge ear-play" aria-label="Escuchar otra vez">${icon('speaker')}</button>
      <p class="ear-ask">¿Cuál has oído?</p>
      <div class="ear-opts"></div>
      <p class="ear-fb" aria-live="polite"></p>
    </div></div>`);
  root.replaceChildren(el);
  const chips = $('.ear-chips', el), opts = $('.ear-opts', el), fb = $('.ear-fb', el), tipEl = $('.ear-tip', el);
  const stepEl = $('.g-step', el), scoreEl = $('.g-score', el), play = $('.ear-play', el);
  const r = new Rng();
  let alive = true, n = 0, score = 0, cur = null, locked = false, plan = [], tally = {};

  const drawChips = () => {
    chips.innerHTML = `<button data-c="mix" class="${earPick === 'mix' ? 'on' : ''}"><b>Mezcla</b><small>lo que más te cuesta</small></button>`
      + CONTRASTS.map((c) => { const p = pct(c); return `<button data-c="${c.id}" class="${earPick === c.id ? 'on' : ''}"><b class="cy">${c.t}</b><small>${p == null ? esc(c.name) : `${p} % de acierto`}</small></button>`; }).join('');
  };
  // la mezcla insiste en los contrastes con peor porcentaje (los que aún no has probado cuentan como difíciles)
  const makePlan = () => {
    const list = earPick === 'mix' ? CONTRASTS : CONTRASTS.filter((c) => c.id === earPick);
    const weight = (c) => { const p = pct(c); return p == null ? 0.6 : Math.max(0.15, 1 - p / 100); };
    const out = [];
    for (let i = 0; i < ROUNDS; i++) {
      let c = list[0];
      if (list.length > 1) {
        let t = r.next() * list.reduce((a, x) => a + weight(x), 0);
        for (const x of list) { t -= weight(x); c = x; if (t <= 0) break; }
      }
      const last = out[out.length - 1];
      let pi = r.int(c.pairs.length);
      if (last && last.c === c && last.pi === pi) pi = (pi + 1) % c.pairs.length;
      out.push({ c, pi, side: r.int(2), v: r.int(PAIR_VOICES) });
    }
    return out;
  };
  const key = (q, side = q.side, v = q.v) => pairKey(q.c.id, q.pi, side, v);
  // las dos palabras, lo más grandes que quepan en su botón (se mide: la letra es ancha y cada palabra, distinta)
  const fit = () => {
    opts.style.setProperty('--fs', '36px');
    let k = 1;
    for (const el of $$('.ear-opt .cy', opts)) if (el.offsetWidth) k = Math.min(k, (el.parentElement.clientWidth - 20) / el.offsetWidth);
    opts.style.setProperty('--fs', `${Math.max(12, Math.floor(360 * k) / 10)}px`);
  };
  addEventListener('resize', fit);
  async function ask() {
    if (!alive) return;
    if (n >= ROUNDS) return end();
    cur = plan[n]; locked = false;
    stepEl.textContent = `${n + 1}/${ROUNDS}`;
    tipEl.innerHTML = `<b class="cy">${cur.c.t}</b> ${esc(cur.c.name)}`;
    fb.textContent = ''; fb.className = 'ear-fb';
    const pair = cur.c.pairs[cur.pi];
    opts.style.setProperty('--n', Math.max(4, ...pair.map((w) => w.ru.replace(/'/g, '').length)));
    opts.innerHTML = pair.map((w, i) => `<button class="ear-opt" data-i="${i}"><span class="cy" lang="ru">${ru(w.ru)}</span><small>${esc(w.es)}</small></button>`).join('');
    fit();
    await wait(260);
    if (alive) say(key(cur));
  }
  async function answer(i, btn) {
    if (locked || !cur) return;
    locked = true;
    const q = cur, ok = i === q.side;
    const t = (tally[q.c.id] ||= [0, 0]); t[1]++; if (ok) t[0]++;
    btn.classList.add(ok ? 'right' : 'wrong');
    if (ok) {
      score++; scoreEl.textContent = score; sfx('good'); burstAt(btn, 'good'); store.track('correct');
      fb.textContent = '¡Eso es!'; fb.classList.add('ok');
      await wait(650);
    } else {
      sfx('bad'); vibrate(40);
      opts.children[q.side].classList.add('reveal');
      fb.innerHTML = esc(q.c.tip); fb.classList.add('ko');
      // para notar la diferencia: suenan las dos, una detrás de otra, con la misma voz
      await wait(500);
      for (const s of [0, 1]) {
        if (!alive) return;
        opts.children[s].classList.add('now');
        await Promise.race([say(key(q, s)), wait(2200)]);
        opts.children[s].classList.remove('now');
        await wait(260);
      }
      await wait(500);
    }
    n++; ask();
  }
  function end() {
    for (const [id, [a, b]] of Object.entries(tally)) { const e = (S.ear[id] ||= [0, 0]); e[0] += a; e[1] += b; if (e[1] > 60) { e[0] = Math.round(e[0] / 2); e[1] = Math.round(e[1] / 2); } }
    const best = score > (S.best.ear || 0);
    if (best) S.best.ear = score;
    playedGame(score * 4); store.checkAchievements(); store.save(true);
    const weak = Object.entries(tally).filter(([, [a, b]]) => b >= 2 && a / b < 0.7).map(([id]) => CONTRASTS.find((c) => c.id === id).t);
    endCard(el, { title: 'Oído fino', big: `${score}/${ROUNDS}`, unit: 'aciertos', best,
      lines: [best ? '¡Tu mejor oído hasta ahora!' : `Récord: ${S.best.ear}/${ROUNDS}`, weak.length ? `Para insistir: ${weak.join(', ')}` : 'Has distinguido bien todos los sonidos de esta tanda.'], again: start });
    drawChips();
  }
  function start() {
    stopVoice(); n = 0; score = 0; tally = {}; scoreEl.textContent = '0';
    plan = makePlan();
    preload([...new Set(plan.flatMap((q) => [key(q), key(q, 0), key(q, 1)]))]);
    drawChips(); ask();
  }
  el.addEventListener('click', (e) => {
    const c = e.target.closest('.ear-chips button');
    if (c) { earPick = c.dataset.c; sfx('tap'); start(); return; }
    if (e.target.closest('.ear-play')) { if (cur) { say(key(cur)); play.classList.add('ping'); setTimeout(() => play.classList.remove('ping'), 500); } return; }
    const o = e.target.closest('.ear-opt');
    if (o) answer(+o.dataset.i, o);
  });
  const onKey = (e) => { if (e.key === '1' || e.key === '2') opts.children[+e.key - 1]?.click(); else if (e.key === ' ') { e.preventDefault(); play.click(); } };
  addEventListener('keydown', onKey);
  start();
  return { destroy: () => { alive = false; stopVoice(); removeEventListener('keydown', onKey); removeEventListener('resize', fit); } };
}

// ---------------------------------------------------------------- Él, ella, ello
// Clasificar sustantivos por género contra el reloj. Salen las palabras de las lecciones hechas y las trampas típicas para un hispanohablante.
const GEN = [['m', 'он', 'él'], ['f', "она'", 'ella'], ['n', "оно'", 'ello']];
export function renderGender(root) {
  const S = store.S;
  const el = h(`<div class="screen arcade gender">${gameHead('Él, ella, ello', '<span class="g-time">60</span><span class="g-score">0</span>')}
    <div class="xp-bar"><i></i></div>
    <div class="gd-stage"><div class="gd-card"></div><p class="gd-tip" aria-live="polite"></p></div>
    <div class="gd-btns">${GEN.map(([g, r0, es], i) => `<button class="gd-btn g-${g}" data-g="${g}"><kbd>${i + 1}</kbd><b class="cy" lang="ru">${ru(r0)}</b><small>${es}</small></button>`).join('')}</div></div>`);
  root.replaceChildren(el);
  const card = $('.gd-card', el), tip = $('.gd-tip', el), timeEl = $('.g-time', el), scoreEl = $('.g-score', el), bar = $('.xp-bar i', el);
  const r = new Rng();
  // sustantivos de las lecciones ya hechas + la lista del juego (las trampas, el doble de veces)
  const learned = A1_UNITS.filter((u) => store.done(u)).flatMap((u) => COURSE[u].words.filter((x) => x.g).map((x) => ({ w: WORDS[x.id], g: x.g, trap: false })));
  const pool = [...new Map([...learned, ...GENDER_WORDS].map((x) => [x.w.id, x])).values()];
  const bag = () => r.shuffle([...pool, ...pool.filter((x) => x.trap)]);
  let queue = [], cur = null, left = 60, score = 0, streak = 0, timer = 0, over = false, last = 0, locked = false, missed = [];
  const next = () => {
    if (!queue.length) queue = bag();
    let x = queue.pop();
    if (cur && x.w.id === cur.w.id && queue.length) x = queue.pop();
    cur = x; locked = false;
    tip.textContent = ''; tip.className = 'gd-tip';
    card.className = 'gd-card in';
    card.innerHTML = `<span class="gd-emo">${cur.w.emoji || '·'}</span><b class="cy" lang="ru">${ru(cur.w.src)}</b><small>${esc(cur.w.es)}</small>`;
    void card.offsetWidth;
  };
  async function pick(g, btn) {
    if (over || locked || !cur) return;
    locked = true;
    const ok = g === cur.g;
    store.wordResult(cur.w.plain, ok);
    if (ok) {
      score++; streak++; scoreEl.textContent = score; sfx('good'); if (streak >= 3) sfx('combo', streak);
      if (streak % 5 === 0) left = Math.min(60, left + 3);
      store.track('correct'); burstAt(btn, 'good');
      card.classList.add(`to-${g}`);
      await wait(230);
    } else {
      streak = 0; left = Math.max(0, left - 3); sfx('bad'); vibrate(40); missed.push(cur);
      card.classList.add('no');
      $(`.gd-btn[data-g="${cur.g}"]`, el).classList.add('reveal');
      tip.innerHTML = genderTip(cur.w, cur.g).replace(/[А-Яа-яЁё-]*[А-Яа-яЁё]'[А-Яа-яЁё'-]*/g, (m) => ru(m)); tip.classList.add('on');
      say(cur.w.key);
      await wait(2300);
      $$('.gd-btn', el).forEach((b) => b.classList.remove('reveal'));
    }
    if (!over) next();
  }
  const tick = () => {
    const now = performance.now();
    if (!locked || streak > 0) left = Math.max(0, left - (now - last) / 1000); // mientras lees por qué has fallado, el reloj espera
    last = now;
    timeEl.textContent = Math.ceil(left); bar.style.width = `${(left / 60) * 100}%`;
    el.classList.toggle('hurry', left <= 10);
    if (left <= 0) end();
  };
  const end = () => {
    if (over) return;
    over = true; clearInterval(timer);
    const best = score > (S.best.gender || 0);
    if (best) S.best.gender = score;
    playedGame(score * 3); store.checkAchievements(); store.save(true);
    const rev = [...new Map(missed.map((x) => [x.w.id, x])).values()].slice(0, 4).map((x) => `<span class="cy" lang="ru">${ru(x.w.src)}</span> (${ru(GEN.find((q) => q[0] === x.g)[1])})`);
    endCard(el, { title: 'Él, ella, ello', big: score, unit: score === 1 ? 'palabra' : 'palabras', best,
      lines: [best ? '¡Nuevo récord!' : `Récord: ${S.best.gender}`, rev.length ? `Para repasar: ${rev.join(', ')}` : 'Ni un fallo de género.'], again: start });
  };
  const start = () => { left = 60; score = 0; streak = 0; over = false; missed = []; queue = []; scoreEl.textContent = '0'; last = performance.now(); clearInterval(timer); timer = setInterval(tick, 100); next(); };
  el.addEventListener('click', (e) => { const b = e.target.closest('.gd-btn'); if (b) pick(b.dataset.g, b); });
  const onKey = (e) => { const i = '123'.indexOf(e.key); if (i >= 0 && e.key) $$('.gd-btn', el)[i]?.click(); };
  addEventListener('keydown', onKey);
  start();
  return { destroy: () => { over = true; clearInterval(timer); removeEventListener('keydown', onKey); } };
}

// ---------------------------------------------------------------- Frases contrarreloj
// Montar frases del curso con sus palabras, contra el reloj. Solo salen frases que ya se te han enseñado en una lección.
export function renderSentences(root) {
  const S = store.S;
  const TOTAL = 90;
  const doneU = A1_UNITS.filter((u) => store.done(u));
  const all = sentencePool();
  if (all.length < 3) {
    // sin frases aprendidas no hay juego: se dice por qué y por dónde seguir, en vez de preguntar lo que nadie ha enseñado
    root.replaceChildren(h(`<div class="screen arcade sent">${gameHead('Frases contrarreloj')}
      <div class="g-wait card"><span class="gw-ic">${icon('chat')}</span><h2>Este juego se juega con tus frases</h2>
        <p>${doneU.length ? 'Las frases de tus lecciones de ruso todavía no te las he presentado una a una. Repite una lección (ahora empieza enseñándotelas) y vuelve.' : 'Aquí montas en ruso las frases de las lecciones del segundo viaje. Termina la primera, «Се́ргиев Поса́д», y se abre.'}</p>
        <a class="btn primary" href="#/">Ir al mapa</a></div></div>`));
    return {};
  }
  const el = h(`<div class="screen arcade sent">${gameHead('Frases contrarreloj', `<span class="g-time">${TOTAL}</span><span class="g-score">0</span>`)}
    <div class="xp-bar"><i></i></div>
    <p class="sn-note">Frases de tus ${doneU.length} ${doneU.length === 1 ? 'lección' : 'lecciones'} de ruso</p>
    <div class="sn-stage">
      <p class="sn-es"></p>
      <div class="oline sn-line" aria-live="polite"></div>
      <div class="otiles sn-tiles"></div>
      <button class="link sn-skip">No me sale: ver la solución</button>
    </div></div>`);
  root.replaceChildren(el);
  const esEl = $('.sn-es', el), line = $('.sn-line', el), tilesEl = $('.sn-tiles', el), timeEl = $('.g-time', el), scoreEl = $('.g-score', el), bar = $('.xp-bar i', el);
  const r = new Rng();
  let queue = [], cur = null, placed = [], left = TOTAL, score = 0, streak = 0, timer = 0, over = false, last = 0, locked = false;
  const lower = (t, i) => (i === 0 ? t[0].toLowerCase() + t.slice(1) : t);
  const draw = () => { line.innerHTML = placed.map((i, k) => `<button class="oplaced cy" data-k="${k}" lang="ru">${ru(cur.tiles[i])}</button>`).join(''); };
  const next = () => {
    if (!queue.length) queue = r.shuffle(all);
    let o = queue.pop();
    if (cur && o.w === cur.o.w && queue.length) o = queue.pop();
    const w = WORDS[o.w], target = sentenceTiles(w.src).map(lower);
    cur = { o, w, target: target.map(tileKey), valid: [target.map(tileKey), ...o.alts.map((a) => sentenceTiles(a).map(tileKey))], tiles: r.shuffle([...target, ...o.extra.slice(0, 2)]) };
    placed = []; locked = false;
    esEl.textContent = w.es;
    tilesEl.innerHTML = cur.tiles.map((t, i) => `<button class="otile cy" data-i="${i}" lang="ru">${ru(t)}</button>`).join('');
    line.className = 'oline sn-line'; draw();
  };
  async function check() {
    const got = placed.map((i) => tileKey(cur.tiles[i]));
    const ok = cur.valid.some((v) => v.length === got.length && v.every((x, k) => x === got[k]));
    locked = true;
    store.wordResult(cur.w.plain, ok);
    if (ok) {
      score++; streak++; scoreEl.textContent = score; sfx('good'); if (streak >= 2) sfx('combo', streak + 1);
      left = Math.min(TOTAL, left + 4); store.track('correct');
      line.classList.add('ok'); burstAt(line, 'good');
      await Promise.race([say(cur.w.key), wait(1500)]);
      if (!over) next();
    } else {
      streak = 0; left = Math.max(0, left - 4); sfx('bad'); vibrate(40);
      line.classList.add('ko');
      await wait(550);
      // las que estaban en su sitio se quedan; las demás vuelven abajo
      const keep = []; for (let k = 0; k < placed.length && got[k] === cur.target[k]; k++) keep.push(placed[k]);
      placed.slice(keep.length).forEach((i) => { tilesEl.children[i].disabled = false; });
      placed = keep; line.classList.remove('ko'); draw(); locked = false;
    }
  }
  async function solve() {
    if (locked || over) return;
    locked = true; streak = 0; left = Math.max(0, left - 6);
    line.innerHTML = sentenceTiles(cur.w.src).map((t) => `<span class="oplaced cy ok" lang="ru">${ru(t)}</span>`).join('');
    $$('.otile', tilesEl).forEach((b) => { b.disabled = true; });
    await Promise.race([say(cur.w.key), wait(2000)]);
    await wait(700);
    if (!over) next();
  }
  const tick = () => {
    const now = performance.now(); left = Math.max(0, left - (now - last) / 1000); last = now;
    timeEl.textContent = Math.ceil(left); bar.style.width = `${(left / TOTAL) * 100}%`;
    el.classList.toggle('hurry', left <= 10);
    if (left <= 0) end();
  };
  const end = () => {
    if (over) return;
    over = true; clearInterval(timer); stopVoice();
    const best = score > (S.best.sent || 0);
    if (best) S.best.sent = score;
    playedGame(score * 8); store.checkAchievements(); store.save(true);
    endCard(el, { title: 'Frases contrarreloj', big: score, unit: score === 1 ? 'frase' : 'frases', best, lines: [best ? '¡Nuevo récord!' : `Récord: ${S.best.sent}`], again: start });
  };
  const start = () => { left = TOTAL; score = 0; streak = 0; over = false; queue = []; scoreEl.textContent = '0'; last = performance.now(); clearInterval(timer); timer = setInterval(tick, 100); next(); };
  el.addEventListener('click', (e) => {
    if (e.target.closest('.sn-skip')) return solve();
    if (locked || over) return;
    const t = e.target.closest('.otile');
    if (t && !t.disabled) {
      sfx('pick'); placed.push(+t.dataset.i); t.disabled = true; draw();
      if (placed.length === cur.target.length) check();
      return;
    }
    const p = e.target.closest('.oplaced');
    if (p) { const [i] = placed.splice(+p.dataset.k, 1); tilesEl.children[i].disabled = false; sfx('tap'); draw(); }
  });
  start();
  return { destroy: () => { over = true; clearInterval(timer); stopVoice(); } };
}
