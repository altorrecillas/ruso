// Minijuegos: Nevada de letras, Matrioskas, Exprés y el Taller de escritura.
import { LETTERS, LETTER } from '../data/letters.js';
import { WORDS } from '../data/words.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, ru, icon, sleep, confetti, fmtNum, plural, reduceMotion } from '../core/ui.js';
import { say, sfx, vibrate, stopVoice, preload } from '../core/audio.js';
import { Rng } from '../core/rng.js';
import { poolLetters, quickQuestion } from '../game/build.js';
import { Tracer } from '../game/trace.js';

const Lkey = (u) => `L_${LETTER[u].i}`;
export const gameHead = (title, extra = '') => `<header class="g-top"><a class="icon-btn" href="#/juegos" aria-label="Volver">${icon('back')}</a><h1>${title}</h1><div class="g-hud">${extra}</div></header>`;

export function endCard(host, { title, big, unit, lines = [], best, again }) {
  const card = h(`<div class="g-end"><div class="g-end-in ticket">
    <div class="t-top"><span>${title}</span><span>${best ? 'Récord' : ''}</span></div>
    <div class="t-score"><b>${big}</b><span>${unit}</span></div>
    ${lines.map((l) => `<p>${l}</p>`).join('')}
    <div class="row end"><a class="btn ghost" href="#/juegos">Salir</a><button class="btn primary again">Otra vez</button></div></div></div>`);
  host.append(card);
  $('.again', card).addEventListener('click', () => { card.remove(); again(); });
  if (best) setTimeout(() => confetti(innerWidth / 2, innerHeight / 3), 300);
}
export function playedGame(xp) { store.track('game'); store.markActive(); store.addXP(xp); }

// ---------------------------------------------------------------- Nevada de letras
export function renderSnow(root) {
  const pool = [...poolLetters()].filter((u) => LETTER[u].kind !== 'signo');
  preload(pool.map(Lkey));
  const el = h(`<div class="screen arcade snowgame">${gameHead('Nevada de letras', '<span class="g-score">0</span><span class="g-lives"></span>')}
    <div class="target"><button class="say t-say" aria-label="Escuchar otra vez">${icon('speaker')}</button><div><small>Atrapa la letra que suena</small><b class="t-snd"></b></div></div>
    <div class="snowfield"></div></div>`);
  root.replaceChildren(el);
  const field = $('.snowfield', el), scoreEl = $('.g-score', el), livesEl = $('.g-lives', el), tSnd = $('.t-snd', el);
  const r = new Rng();
  let flakes = [], target = null, score = 0, lives = 3, combo = 0, speed = 46, spawnT = 0, interval = 1150, raf = 0, last = 0, over = false, caught = 0;
  const drawLives = () => { livesEl.innerHTML = [0, 1, 2].map((i) => `<i class="${i < lives ? 'on' : ''}">${icon('snow')}</i>`).join(''); };
  const newTarget = () => {
    const prev = target;
    do target = r.pick(pool); while (pool.length > 1 && target === prev);
    const audioOnly = caught >= 6 && r.next() < 0.5;
    tSnd.textContent = audioOnly ? '¡Escucha!' : LETTER[target].snd;
    say(Lkey(target));
  };
  const spawn = (forceTarget = false) => {
    const W = field.clientWidth;
    const u = forceTarget || r.next() < 0.34 ? target : r.pick(pool);
    const ch = r.next() < 0.5 ? u : LETTER[u].l;
    const f = { u, x: 24 + r.next() * Math.max(10, W - 88), y: -60, v: speed * (0.8 + r.next() * 0.4), sway: r.next() * 6.28, el: h(`<button class="flake cy" aria-label="Letra ${ch}">${ch}</button>`) };
    f.el.addEventListener('pointerdown', (e) => { e.preventDefault(); hit(f); });
    field.append(f.el);
    flakes.push(f);
  };
  const remove = (f) => { f.el.remove(); flakes = flakes.filter((x) => x !== f); };
  const hit = (f) => {
    if (over || f.gone) return;
    if (f.u === target) {
      f.gone = true; combo++; caught++;
      score += 10 * Math.min(combo, 10);
      scoreEl.textContent = fmtNum(score);
      sfx('good'); if (combo >= 3) sfx('combo', combo);
      f.el.classList.add('pop');
      setTimeout(() => remove(f), 300);
      speed = Math.min(170, speed + 4); interval = Math.max(480, interval - 25);
      newTarget();
    } else {
      combo = 0; lives--; drawLives(); sfx('bad'); vibrate(60);
      f.el.classList.add('miss'); tSnd.textContent = LETTER[target].snd;
      if (lives <= 0) end();
    }
  };
  const frame = (now) => {
    if (over) return;
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    const H = field.clientHeight;
    spawnT -= dt * 1000;
    if (spawnT <= 0) { spawn(!flakes.some((f) => f.u === target && !f.gone)); spawnT = interval; }
    for (const f of [...flakes]) {
      if (f.gone) continue;
      f.y += f.v * dt; f.sway += dt * 1.6;
      f.el.style.transform = `translate(${f.x + Math.sin(f.sway) * 14}px, ${f.y}px)`;
      if (f.y > H - 40) {
        if (f.u === target) { lives--; combo = 0; drawLives(); sfx('bad'); tSnd.textContent = LETTER[target].snd; f.el.classList.add('melt'); if (lives <= 0) { end(); return; } newTarget(); }
        f.gone = true; setTimeout(() => remove(f), 350);
      }
    }
    raf = requestAnimationFrame(frame);
  };
  const end = () => {
    over = true; cancelAnimationFrame(raf);
    const best = score > store.S.best.snow;
    if (best) store.S.best.snow = score;
    playedGame(Math.round(score / 10));
    store.checkAchievements();
    endCard(el, { title: 'Nevada de letras', big: fmtNum(score), unit: 'puntos', best, lines: [`${caught} letras atrapadas`, best ? '¡Nuevo récord!' : `Récord: ${fmtNum(store.S.best.snow)}`], again: start });
  };
  const start = () => {
    flakes.forEach((f) => f.el.remove()); flakes = [];
    score = 0; lives = 3; combo = 0; speed = 46; interval = 1150; spawnT = 400; over = false; caught = 0;
    scoreEl.textContent = '0'; drawLives(); newTarget();
    last = performance.now(); raf = requestAnimationFrame(frame);
  };
  $('.t-say', el).addEventListener('click', () => target && say(Lkey(target)));
  start();
  return { destroy: () => { over = true; cancelAnimationFrame(raf); stopVoice(); } };
}

// ---------------------------------------------------------------- Matrioskas (parejas)
const doll = (i) => {
  const c = [['#E0323C', '#F6B93B'], ['#2F5BD8', '#F4F7FD'], ['#12B386', '#F6B93B'], ['#F6B93B', '#E0323C']][i % 4];
  return `<svg viewBox="0 0 60 80" aria-hidden="true"><path d="M30 4c-9 0-14 7-14 15 0 4 1 7 3 9-7 5-11 14-11 25 0 13 9 23 22 23s22-10 22-23c0-11-4-20-11-25 2-2 3-5 3-9 0-8-5-15-14-15z" fill="${c[0]}"/>
    <circle cx="30" cy="19" r="9" fill="#FCE3D0"/><path d="M21 14q9-9 18 0" fill="none" stroke="${c[0]}" stroke-width="3"/><circle cx="27" cy="19" r="1.2" fill="#0D1B3D"/><circle cx="33" cy="19" r="1.2" fill="#0D1B3D"/><path d="M27.5 23q2.5 2 5 0" fill="none" stroke="#E0323C" stroke-width="1.3"/>
    <ellipse cx="30" cy="52" rx="12" ry="14" fill="${c[1]}"/><circle cx="30" cy="50" r="5" fill="${c[0]}"/><circle cx="30" cy="50" r="2" fill="${c[1]}"/>
    <path d="M22 62q8 5 16 0" fill="none" stroke="${c[0]}" stroke-width="2"/></svg>`;
};
export function renderMemory(root) {
  const el = h(`<div class="screen arcade memory">${gameHead('Matrioskas', '<span class="g-time">0 s</span><span class="g-moves">0 jugadas</span>')}
    <p class="g-sub">Cada letra tiene su pareja: el sonido. Destapa dos muñecas a la vez.</p><div class="mem-grid"></div></div>`);
  root.replaceChildren(el);
  const grid = $('.mem-grid', el), timeEl = $('.g-time', el), movesEl = $('.g-moves', el);
  let timer = 0, t0 = 0, moves = 0, open = [], found = 0, busy = false;
  const start = () => {
    const r = new Rng();
    let pool = [...poolLetters()].filter((u) => LETTER[u].kind !== 'signo');
    if (pool.length < 6) pool = [...new Set([...pool, ...LETTERS.filter((L) => L.kind === 'amiga' || L.kind === 'falsa').map((L) => L.u)])];
    const pick = r.sample(pool, 6);
    preload(pick.map(Lkey));
    const cards = r.shuffle(pick.flatMap((u) => [{ u, face: `<span class="cy">${u}${LETTER[u].l}</span>` }, { u, face: `<span class="snd">${esc(LETTER[u].snd)}</span>` }]));
    grid.innerHTML = cards.map((c, i) => `<button class="mem" data-u="${c.u}" data-i="${i}" aria-label="Carta ${i + 1}"><span class="back">${doll(i)}</span><span class="front">${c.face}</span></button>`).join('');
    moves = 0; found = 0; open = []; busy = false; movesEl.textContent = '0 jugadas';
    clearInterval(timer); t0 = performance.now(); timeEl.textContent = '0 s';
    timer = setInterval(() => { timeEl.textContent = `${Math.round((performance.now() - t0) / 1000)} s`; }, 500);
  };
  grid.addEventListener('click', async (e) => {
    const c = e.target.closest('.mem');
    if (!c || busy || c.classList.contains('up')) return;
    sfx('pop'); c.classList.add('up'); open.push(c);
    if (open.length < 2) return;
    moves++; movesEl.textContent = plural(moves, 'jugada', 'jugadas');
    const [a, b] = open; open = [];
    if (a.dataset.u === b.dataset.u) {
      a.classList.add('ok'); b.classList.add('ok'); sfx('good'); say(Lkey(a.dataset.u)); found++;
      if (found === 6) {
        clearInterval(timer);
        const secs = Math.round((performance.now() - t0) / 1000);
        const best = !store.S.best.memory || secs < store.S.best.memory;
        if (best) store.S.best.memory = secs;
        store.track('memoryWin'); playedGame(30);
        await sleep(600);
        endCard(el, { title: 'Matrioskas', big: secs, unit: 'segundos', best, lines: [plural(moves, 'jugada', 'jugadas'), best ? '¡Tu mejor tiempo!' : `Mejor tiempo: ${store.S.best.memory} s`], again: start });
      }
    } else {
      busy = true; sfx('bad');
      await sleep(850);
      a.classList.remove('up'); b.classList.remove('up'); busy = false;
    }
  });
  start();
  return { destroy: () => clearInterval(timer) };
}

// ---------------------------------------------------------------- Exprés (60 segundos leyendo)
export function renderExpress(root) {
  const el = h(`<div class="screen arcade express">${gameHead('Exprés', '<span class="g-time">60</span><span class="g-score">0</span>')}
    <div class="xp-bar"><i></i></div><div class="xp-q"></div></div>`);
  root.replaceChildren(el);
  const q = $('.xp-q', el), timeEl = $('.g-time', el), scoreEl = $('.g-score', el), bar = $('.xp-bar i', el);
  let left = 60, score = 0, streak = 0, timer = 0, over = false, last = 0;
  const r = new Rng();
  const ask = () => {
    const it = quickQuestion(r);
    const w = WORDS[it.w];
    const isTr = it.type === 'word_translit';
    q.innerHTML = `<p class="ex-title">${isTr ? '¿Cómo se lee?' : '¿Qué significa?'}</p><div class="word-hero" lang="ru">${ru(w.src)}</div>
      <div class="opts ${isTr ? 'list' : 'grid meanings'}">${it.opts.map((o, i) => `<button class="opt" data-i="${i}">${isTr ? `<span class="lat">${esc(o)}</span>` : `<span class="emo">${WORDS[o].emoji || '·'}</span><span>${esc(WORDS[o].es)}</span>`}</button>`).join('')}</div>`;
    q.onclick = (e) => {
      const b = e.target.closest('.opt');
      if (!b || over || q.classList.contains('locked')) return;
      const o = it.opts[+b.dataset.i];
      const ok = isTr ? o === w.lee : o === w.id;
      store.wordResult(w.plain, ok);
      q.classList.add('locked');
      b.classList.add(ok ? 'right' : 'wrong');
      if (ok) { score++; streak++; left = Math.min(60, left + (streak % 5 === 0 ? 3 : 0)); sfx('good'); if (streak >= 3) sfx('combo', streak); store.track('correct'); }
      else { streak = 0; left = Math.max(0, left - 3); sfx('bad'); vibrate(40); $$('.opt', q)[it.opts.findIndex((x) => (isTr ? x === w.lee : x === w.id))].classList.add('reveal'); }
      scoreEl.textContent = score;
      setTimeout(() => { q.classList.remove('locked'); if (!over) ask(); }, ok ? 280 : 900);
    };
  };
  const tick = () => {
    const now = performance.now(); left = Math.max(0, left - (now - last) / 1000); last = now;
    timeEl.textContent = Math.ceil(left); bar.style.width = `${(left / 60) * 100}%`;
    el.classList.toggle('hurry', left <= 10);
    if (left <= 0) end();
  };
  const end = () => {
    over = true; clearInterval(timer);
    const best = score > store.S.best.express;
    if (best) store.S.best.express = score;
    playedGame(score * 5); store.checkAchievements();
    endCard(el, { title: 'Exprés', big: score, unit: score === 1 ? 'palabra' : 'palabras', best, lines: [best ? '¡Nuevo récord!' : `Récord: ${store.S.best.express}`], again: start });
  };
  const start = () => { left = 60; score = 0; streak = 0; over = false; scoreEl.textContent = '0'; last = performance.now(); clearInterval(timer); timer = setInterval(tick, 100); ask(); };
  start();
  return { destroy: () => { over = true; clearInterval(timer); } };
}

// ---------------------------------------------------------------- Taller de escritura
export function renderWorkshop(root, { go }, first = '') {
  let ch = LETTER[first] ? first : (first && LETTER[first.toUpperCase()] ? first : 'А');
  let guided = true, tr = null;
  const el = h(`<div class="screen arcade workshop">${gameHead('Taller de escritura')}
    <div class="ws-letters" role="listbox">${LETTERS.map((L) => `<button class="wsl cy ${store.S.tr[L.u] ? 'tu' : ''} ${store.S.tr[L.l] ? 'tl' : ''}" data-u="${L.u}">${L.u}${L.l}</button>`).join('')}</div>
    <div class="ws-main card">
      <div class="ws-bar">
        <div class="seg"><button data-case="u" class="on">Mayúscula</button><button data-case="l">Minúscula</button></div>
        <div class="seg"><button data-mode="g" class="on">Con guía</button><button data-mode="f">A pulso</button></div>
      </div>
      <div class="ws-pad trace-pad"></div>
      <p class="trace-hint" aria-live="polite"></p>
      <div class="row center ws-actions">
        <button class="btn ghost demo">${icon('play')} Ver</button>
        <button class="btn ghost redo">${icon('replay')} Otra vez</button>
        <button class="btn primary check" hidden>Comprobar</button>
        <button class="btn primary nextl">Siguiente</button>
      </div>
    </div></div>`);
  root.replaceChildren(el);
  const pad = $('.ws-pad', el), hint = $('.trace-hint', el);
  const L = () => LETTER[ch.toUpperCase()];
  const mount = () => {
    tr?.destroy();
    $$('.wsl', el).forEach((b) => b.classList.toggle('on', b.dataset.u === L().u));
    $$('[data-case]', el).forEach((b) => b.classList.toggle('on', (b.dataset.case === 'u') === (ch === L().u)));
    $$('[data-mode]', el).forEach((b) => b.classList.toggle('on', (b.dataset.mode === 'g') === guided));
    $('.check', el).hidden = guided; $('.demo', el).hidden = !guided;
    hint.textContent = guided ? 'Empieza en el punto verde y sigue las flechas' : 'Escríbela sin ayuda y pulsa Comprobar';
    tr = new Tracer(pad, ch, {
      guided,
      hint: (t) => { hint.textContent = t; },
      onStroke: (k, n) => { if (k < n) hint.textContent = `Trazo ${k + 1} de ${n}`; },
      onDone: () => {
        store.traced(ch); say(Lkey(L().u)); sfx('letter'); hint.textContent = '¡Perfecta! Prueba ahora a pulso.';
        $(`.wsl[data-u="${L().u}"]`, el).classList.add(ch === L().u ? 'tu' : 'tl');
        if (!reduceMotion()) confetti(innerWidth / 2, innerHeight / 2, 40);
      },
    });
    say(Lkey(L().u));
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.classList.contains('wsl')) { sfx('tap'); ch = ch === L().u ? b.dataset.u : LETTER[b.dataset.u].l; mount(); return; }
    if (b.dataset.case) { ch = b.dataset.case === 'u' ? L().u : L().l; sfx('tap'); mount(); return; }
    if (b.dataset.mode) { guided = b.dataset.mode === 'g'; sfx('tap'); mount(); return; }
    if (b.classList.contains('demo')) { tr?.demo(); return; }
    if (b.classList.contains('redo')) { mount(); return; }
    if (b.classList.contains('check')) {
      const res = tr.check();
      if (res.empty) { hint.textContent = 'Primero escribe la letra en el recuadro'; return; }
      const stars = res.score >= 0.9 ? 3 : res.score >= 0.8 ? 2 : res.ok ? 1 : 0;
      hint.innerHTML = res.ok ? `${'★'.repeat(stars)}${'☆'.repeat(3 - stars)} ¡Muy bien! Se parece un ${Math.round(res.score * 100)} %` : 'Todavía no se parece: mira el modelo en rojo y prueba otra vez';
      sfx(res.ok ? 'good' : 'bad');
      if (res.ok) { store.traced(ch); $(`.wsl[data-u="${L().u}"]`, el).classList.add(ch === L().u ? 'tu' : 'tl'); }
      return;
    }
    if (b.classList.contains('nextl')) {
      const i = L().i;
      ch = ch === L().u ? L().l : LETTERS[(i + 1) % 33].u;
      sfx('tap'); mount();
      $(`.wsl[data-u="${L().u}"]`, el).scrollIntoView({ inline: 'center', block: 'nearest', behavior: reduceMotion() ? 'auto' : 'smooth' });
    }
  });
  requestAnimationFrame(() => {
    mount();
    const strip = $('.ws-letters', el), b = $(`.wsl[data-u="${L().u}"]`, el);
    strip.scrollLeft = b.offsetLeft - (strip.clientWidth - b.offsetWidth) / 2; // la letra elegida, a la vista
  });
  return { destroy: () => tr?.destroy() };
}
