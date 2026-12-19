// La lección en marcha: barra de progreso, ejercicios uno tras otro, comprobación, vidas (en los controles),
// cronómetro (en el reto del día) y, al final, el billete sellado con las estrellas y la XP.
import { EX, wordCard } from './exercises.js';
import { WORDS } from '../data/words.js';
import { LETTER } from '../data/letters.js';
import { STATION, STATIONS } from '../data/route.js';
import { PRAISE, OOPS } from '../data/praise.js';
import { h, esc, ru, icon, $, $$, sleep, confetti, confirmBox, fmtNum } from '../core/ui.js';
import { burstAt } from '../core/fx.js';
import { COURSE } from '../data/course.js';
import { say, sayWord, sfx, vibrate, stopVoice, preload } from '../core/audio.js';
import * as store from '../core/store.js';
import { audioKey } from '../core/text.js';
import { Rng } from '../core/rng.js';

const fmtTime = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;

export function runLesson(root, plan, { onExit, onNext }) {
  const queue = plan.items.map((it) => ({ ...it }));
  const st = { pos: 0, mistakes: 0, correct: 0, answered: 0, lives: plan.lives || 0, combo: 0, bestCombo: 0, score: 0, xp: 0,
    t0: performance.now(), words: new Set(), finished: false, cleanup: null, timeLeft: plan.time || 0, timer: 0, keyFns: [null, null] };
  const daily = plan.mode === 'daily';

  const el = h(`<div class="lesson mode-${plan.mode}">
    <header class="ltop">
      <button class="icon-btn quit" aria-label="Salir de la lección">${icon('close')}</button>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100"><i></i><b class="combo-chip"></b></div>
      <div class="lhud"></div>
    </header>
    <main class="lbody"><div class="ex-wrap"></div></main>
    <footer class="lfoot"><div class="fb" aria-live="polite"></div><button class="btn primary next" disabled>Continuar</button></footer>
  </div>`);
  root.replaceChildren(el);
  const bar = $('.bar i', el), hud = $('.lhud', el), wrap = $('.ex-wrap', el), foot = $('.lfoot', el), fb = $('.fb', el), next = $('.next', el);

  // audio de todo lo que va a sonar, por adelantado
  preload([...new Set(queue.flatMap((it) => [it.L && `L_${LETTER[it.L].i}`, it.w != null && WORDS[it.w].key, ...(it.ws || []).map((i) => WORDS[i].key),
    it.key, ...(it.type === 'dialog' ? (it.d || COURSE[it.u].dialog).lines.map((l) => l.key) : []), ...(it.type === 'reply' ? it.d.lines.slice(Math.max(0, it.i - 1), it.i + 1).map((l) => l.key) : [])].filter(Boolean)))]);

  const drawHud = () => {
    if (plan.lives) hud.innerHTML = Array.from({ length: plan.lives }, (_, i) => `<span class="heart ${i < st.lives ? '' : 'lost'}">${icon('heart')}</span>`).join('');
    else if (daily) hud.innerHTML = `<span class="timer ${st.timeLeft <= 10 ? 'low' : ''}">${fmtTime(st.timeLeft)}</span><span class="score">${fmtNum(st.score)}</span>`;
    else hud.innerHTML = `<span class="count">${Math.min(st.pos + 1, queue.length)}/${queue.length}</span>`;
    const chip = $('.combo-chip', el);
    chip.textContent = st.combo >= 3 ? `×${st.combo}` : '';
    chip.classList.toggle('on', st.combo >= 3);
  };
  const progress = () => { bar.style.width = `${(st.pos / queue.length) * 100}%`; drawHud(); };

  // lo que ofrece cada ejercicio
  const api = {
    body: null,
    say: (key, delay = 0) => setTimeout(() => !st.finished && say(key), delay),
    keys: (onNum, onKey) => { st.keyFns = [onNum, onKey]; },
    mistake: () => { st.mistakes++; st.combo = 0; drawHud(); },
    drop: (type) => { for (let i = queue.length - 1; i > st.pos; i--) if (queue[i].type === type) queue.splice(i, 1); },
    done: ({ praise = false, skipped = false, msg = 'Practica la escritura luego en el taller.' } = {}) => {
      if (praise) fb.innerHTML = `<div class="fb-card good"><b>${pickPraise()}</b></div>`;
      if (skipped) fb.innerHTML = `<div class="fb-card"><b>Sin problema</b><span>${msg}</span></div>`;
      foot.classList.toggle('show', praise || skipped);
      foot.classList.add('ready');
      next.disabled = false;
      next.focus({ preventScroll: true });
    },
    answer: (ok, info = {}) => answer(ok, info),
  };
  const r = new Rng();
  const pickPraise = () => { const p = r.pick(PRAISE); setTimeout(() => !daily && Math.random() < 0.35 && say(audioKey(p.ru)), 650); return `${esc(p.ru.replace(/'/g, ''))} <small>${esc(p.es)}</small>`; };

  function answer(ok, info) {
    const it = queue[st.pos];
    st.answered++;
    if (info.w != null) { st.words.add(info.w); if (!it.retry) store.wordResult(WORDS[info.w].plain, ok); }
    if (info.L && !it.retry) store.letterResult(info.L, ok);
    if (ok) {
      st.correct++; st.combo++; st.bestCombo = Math.max(st.bestCombo, st.combo);
      if (!it.retry) st.xp += plan.kind === 'review' ? 8 : 10;
      if (daily) st.score += Math.round(100 * (1 + Math.min(st.combo - 1, 8) * 0.25));
      store.track('correct');
      sfx('good'); if (st.combo >= 3) sfx('combo', st.combo);
      burstAt($('.opt.right, .gap.ok', el), 'good');
    } else {
      if (!info.soft) { st.mistakes++; st.combo = 0; }
      sfx('bad'); vibrate([30, 40, 30]);
      burstAt($('.opt.wrong', el), 'bad');
      if (plan.lives) { st.lives--; el.classList.remove('hurt'); void el.offsetWidth; el.classList.add('hurt'); }
      // en las lecciones, lo fallado vuelve a salir al final
      if (plan.mode === 'lesson' && !it.retry && !info.soft) queue.push({ ...it, retry: true });
    }
    drawHud();
    const card = info.card ? wordCard(info.card) : '';
    const tip = info.tip ? `<p class="fb-tip">${info.tip}</p>` : '';
    if (ok) fb.innerHTML = `<div class="fb-card good"><b>${pickPraise()}</b>${card}${info.card ? '' : tip}</div>`;
    else { const o = r.pick(OOPS); fb.innerHTML = `<div class="fb-card bad"><b>${esc(o.ru.replace(/'/g, ''))} <small>${esc(o.es)}</small></b>${card || ''}${tip}</div>`; }
    foot.classList.add('show', 'ready', ok ? 'good' : 'bad');
    next.disabled = false;
    if (daily) { setTimeout(() => st.pos === queue.indexOf(it) && advance(), ok ? 700 : 1500); return; }
    if (plan.lives && st.lives <= 0) { next.textContent = 'Ver resultado'; }
    next.focus({ preventScroll: true });
  }

  function show() {
    st.cleanup?.(); st.cleanup = null; st.keyFns = [null, null];
    stopVoice();
    if (st.pos >= queue.length || (plan.lives && st.lives <= 0) || (daily && st.timeLeft <= 0)) return finish();
    const it = queue[st.pos];
    foot.className = 'lfoot'; fb.innerHTML = ''; next.disabled = true; next.textContent = 'Continuar';
    const box = h(`<div class="ex-slide" data-type="${it.type}"></div>`);
    box.__it = it; // para las pruebas automáticas (tools/test)
    wrap.replaceChildren(box);
    api.body = box;
    if (it.retry) box.append(h('<p class="retry-tag">Otra vez, la que falló</p>'));
    try { st.cleanup = EX[it.type](it, api) || null; } catch (e) { console.error(e); st.pos++; return show(); }
    progress();
    wrap.scrollTop = 0;
  }
  function advance() {
    if (st.finished) return;
    st.pos++;
    show();
  }
  next.addEventListener('click', () => { sfx('tap'); advance(); });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-say]');
    if (b) { e.stopPropagation(); say(b.dataset.say, { slow: !!b.dataset.slow }); b.classList.remove('ping'); void b.offsetWidth; b.classList.add('ping'); }
  });
  const onKey = (e) => {
    if (e.target.matches('input, textarea')) return;
    if (e.key === 'Enter' && !next.disabled) { e.preventDefault(); next.click(); return; }
    if (/^[1-9]$/.test(e.key) && st.keyFns[0]) { st.keyFns[0](+e.key); return; }
    if (st.keyFns[1] && (e.key.length === 1 || e.key === 'Backspace')) st.keyFns[1](e.key);
  };
  addEventListener('keydown', onKey);
  $('.quit', el).addEventListener('click', () => onExit());

  if (daily) {
    let last = performance.now();
    st.timer = setInterval(() => {
      const now = performance.now(); st.timeLeft = Math.max(0, st.timeLeft - (now - last) / 1000); last = now;
      if (st.timeLeft <= 10 && Math.ceil(st.timeLeft) !== Math.ceil(st.timeLeft + 0.25)) sfx('tick');
      drawHud();
      if (st.timeLeft <= 0) { clearInterval(st.timer); finish(); }
    }, 250);
  }

  function finish() {
    if (st.finished) return;
    st.finished = true;
    clearInterval(st.timer);
    st.cleanup?.();
    removeEventListener('keydown', onKey);
    stopVoice();
    const secs = (performance.now() - st.t0) / 1000;
    const res = settle(plan, st, secs);
    results(root, plan, st, res, { onExit, onNext });
  }

  show();
  return {
    canLeave: () => st.finished || st.answered === 0,
    destroy: () => { st.finished = true; clearInterval(st.timer); st.cleanup?.(); removeEventListener('keydown', onKey); stopVoice(); },
  };
}

// apunta el resultado: XP, estrellas, racha, misiones
function settle(plan, st, secs) {
  const res = { stars: 0, passed: true, xp: 0, first: false, secs };
  if (plan.kind === 'station') {
    const exam = plan.mode === 'exam';
    res.passed = !exam || st.lives > 0;
    res.stars = !res.passed ? 0 : exam ? st.lives : st.mistakes === 0 ? 3 : st.mistakes <= 2 ? 2 : 1;
    if (res.passed) {
      res.first = store.stationResult(plan.id, res.stars);
      res.xp = st.xp + (exam ? 50 : 20) + (res.stars === 3 ? 15 : 0) + (res.first ? 30 : 0);
      store.track('lesson');
      if (st.mistakes === 0 && !exam) store.track('perfect');
    } else res.xp = Math.round(st.xp / 2);
  } else if (plan.kind === 'extra') {
    // módulo aparte (central de alarmas): guarda sus estrellas por su lado
    res.stars = st.mistakes === 0 ? 3 : st.mistakes <= 2 ? 2 : 1;
    res.first = !store.S.X[plan.id];
    store.S.X[plan.id] = Math.max(store.S.X[plan.id] || 0, res.stars);
    res.xp = st.xp + 20 + (res.first ? 20 : 0);
    store.track('lesson');
    store.checkAchievements();
  } else if (plan.kind === 'review') {
    res.stars = st.mistakes === 0 ? 3 : st.mistakes <= 2 ? 2 : 1;
    res.xp = st.xp + 15;
    store.track('lesson');
  } else if (plan.kind === 'daily') {
    const d = store.today();
    res.first = !d.daily;
    res.best = Math.max(d.dailyBest || 0, st.score);
    res.newBest = st.score > (d.dailyBest || 0);
    d.dailyBest = res.best;
    res.xp = Math.round(st.score / 20) + (res.first ? 40 : 0);
    if (res.first) store.track('daily');
  }
  if (res.passed || plan.kind !== 'station') store.markActive();
  store.addXP(res.xp);
  store.save(true);
  return res;
}

// ---------------------------------------------------------------- resultados
function results(root, plan, st, res, { onExit, onNext }) {
  const station = plan.kind === 'station' ? STATION[plan.id] : null;
  const exam = plan.mode === 'exam';
  const acc = st.answered ? Math.round((st.correct / st.answered) * 100) : 100;
  const words = [...st.words].map((i) => WORDS[i]).filter((w) => (!w.phrase || plan.kind === 'station' || plan.kind === 'extra') && !w.tags.includes('fv')).slice(0, 8);
  const starsHtml = (n) => [1, 2, 3].map((i) => `<span class="rs ${i <= n ? 'on' : ''}" style="--d:${i * 0.18 + 0.5}s">${icon('star')}</span>`).join('');
  const ticketNo = String(1000 + ((st.correct * 37 + Math.round(res.secs) * 7) % 9000)).padStart(4, '0');
  const idx = station ? station.i : -1;
  const nextSt = idx >= 0 && idx + 1 < STATIONS.length ? STATIONS[idx + 1] : null;
  let head, sub, stamp;
  if (plan.kind === 'daily') {
    head = 'Reto del día'; sub = res.newBest ? '¡Nuevo récord de hoy!' : `Tu mejor marca de hoy: ${fmtNum(res.best)}`; stamp = 'ГОТОВО';
  } else if (plan.kind === 'review') {
    head = 'Repaso'; sub = 'Lo que más te costaba, un poco más fresco.'; stamp = 'ГОТОВО';
  } else if (plan.kind === 'extra') {
    head = esc(plan.title); sub = plan.call ? 'Llamada atendida. La próxima, de verdad.' : `Central de alarmas · ${esc(plan.sub)}`; stamp = 'ГОТОВО';
  } else if (!res.passed) {
    head = 'Sin billete'; sub = 'Te has quedado sin vidas. Repasa y vuelve a intentarlo: no pierdes lo que ya tenías.'; stamp = '';
  } else {
    head = station.ru ? `<span class="cy" lang="ru">${ru(station.ru)}</span>` : (exam ? 'Control superado' : station.title);
    sub = station.ru ? `${esc(station.es)} · km ${fmtNum(station.km)}` : 'El revisor te deja seguir el viaje.';
    stamp = exam ? 'ПРОВЕРЕНО' : 'ПРОЙДЕНО';
  }
  const fact = station && res.passed && station.fact ? `<section class="postcard"><h3>Postal de ${esc(station.es || 'la vía')}</h3><p>${esc(station.fact)}</p></section>` : '';
  const learned = station && station.learn && res.passed && !plan.replay
    ? `<section class="learned-letters"><h3>Letras nuevas en tu equipaje</h3><div class="ll">${station.learn.map((u) => `<button class="llc" data-say="L_${LETTER[u].i}"><span class="cy">${u}${LETTER[u].l}</span><small>${esc(LETTER[u].snd)}</small></button>`).join('')}</div></section>` : '';
  const a1 = (station && station.type.startsWith('a1')) || plan.kind === 'extra';
  const wordsHtml = words.length ? `<section class="learned"><h3>${!res.passed ? 'Para repasar' : a1 ? 'Has practicado' : 'Has leído'}</h3><div class="wlist">${words.map((w) => wordCard(w)).join('')}</div></section>` : '';
  const big = plan.kind === 'daily'
    ? `<div class="t-score"><b>${fmtNum(st.score)}</b><span>puntos</span></div>`
    : `<div class="t-stars">${starsHtml(res.stars)}</div>`;
  const nextBtn = plan.kind === 'station' && res.passed && nextSt
    ? `<button class="btn primary go-next"><span>Siguiente parada: <span class="cy">${nextSt.ru ? ru(nextSt.ru) : esc(nextSt.title)}</span></span></button>`
    : plan.kind === 'station' && !res.passed ? '<button class="btn primary again">Intentarlo otra vez</button>' : `<button class="btn primary home">${plan.kind === 'extra' ? 'Volver a la central' : 'Volver al mapa'}</button>`;

  const el = h(`<div class="results ${res.passed ? 'ok' : 'ko'}">
    <div class="ticket">
      <div class="t-top"><span>Билет · billete</span><span>№ ${ticketNo}</span></div>
      <div class="t-route"><h2>${head}</h2><p>${sub}</p></div>
      ${big}
      <div class="t-stats">
        <div><b>+${fmtNum(res.xp)}</b><span>XP</span></div>
        <div><b>${acc}%</b><span>aciertos</span></div>
        <div><b>${fmtTime(res.secs)}</b><span>tiempo</span></div>
        ${st.bestCombo >= 3 ? `<div><b>×${st.bestCombo}</b><span>racha</span></div>` : ''}
      </div>
      ${stamp ? `<div class="stamp" aria-hidden="true">${stamp}</div>` : ''}
    </div>
    ${learned}${fact}${wordsHtml}
    <div class="row end sticky-actions">
      ${plan.kind === 'station' && res.passed ? '<button class="btn ghost again">Repetir</button>' : ''}
      ${plan.kind === 'daily' ? '<button class="btn ghost again">Jugar otra vez</button>' : ''}
      ${plan.kind === 'extra' ? '<button class="btn ghost again">Repetir</button>' : ''}
      ${nextBtn}
    </div>
  </div>`);
  root.replaceChildren(el);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-say]');
    if (b) { say(b.dataset.say); return; }
    if (e.target.closest('.go-next')) onNext(nextSt.id);
    else if (e.target.closest('.again')) onNext(plan.kind === 'daily' ? 'daily' : plan.id, true);
    else if (e.target.closest('.home')) onExit();
  });
  if (res.passed) {
    setTimeout(() => sfx(station && !plan.replay ? 'whistle' : 'fanfare'), 200);
    setTimeout(() => sfx('stamp'), 900);
    if (res.stars === 3 || res.newBest || (station && res.first)) setTimeout(() => confetti(innerWidth / 2, innerHeight * 0.3), 950);
    if (station && station.ru && !plan.replay) setTimeout(() => say(audioKey(station.ru)), 1500);
  } else sfx('fail');
}
