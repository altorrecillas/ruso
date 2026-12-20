// Los ejercicios. Cada uno pinta su pregunta en api.body y avisa con api.answer(acierto, explicación)
// o api.done() (presentaciones, trazos) cuando el jugador ha terminado.
import { LETTER, KINDS } from '../data/letters.js';
import { WORDS, findWord, syllableKey, byKey } from '../data/words.js';
import { COURSE, sentenceTiles, tileKey } from '../data/course.js';
import { LEVELS } from '../data/route.js';
import { h, esc, ru, icon, $, $$ } from '../core/ui.js';
import { plain, accented, vowelsIn, stressOf } from '../core/text.js';
import { Tracer } from './trace.js';
import { traced, track, S } from '../core/store.js';
import { sfx, say, stopVoice } from '../core/audio.js';
import { burstAt } from '../core/fx.js';
import { markSeen } from './taught.js';

const W = (id) => WORDS[id];
const Lkey = (u) => `L_${LETTER[u].i}`;
const pair = (u) => `${u}<small>${LETTER[u].l}</small>`;
const sayBtn = (key, cls = '') => `<button class="say ${cls}" data-say="${key}" aria-label="Escuchar">${icon('speaker')}</button>`;
const slowBtn = (key) => `<button class="say slow" data-say="${key}" data-slow="1" aria-label="Escuchar despacio">${icon('turtle')}</button>`;
const title = (t, sub = '') => `<h2 class="ex-title">${t}</h2>${sub ? `<p class="ex-sub">${sub}</p>` : ''}`;

// tarjeta de una palabra: emoji, ruso, cómo se lee, cómo suena, significado y altavoz (y su género, si se pide)
const GLABEL = { m: 'он', f: 'она́', n: 'оно́' };
export function wordCard(w, { big = false, g = null } = {}) {
  const sv = w.suena !== w.lee ? `<span class="wsuena">suena <b>${esc(w.suena)}</b></span>` : '';
  return `<div class="wcard ${big ? 'big' : ''} ${w.phrase ? 'phrase' : ''}">${w.emoji ? `<span class="wemoji">${w.emoji}</span>` : ''}
    <div class="wtext"><span class="wru" lang="ru">${ru(w.src)}${g ? ` <span class="g g-${g}">${GLABEL[g]}</span>` : ''}</span><span class="wlat">${esc(w.lee)}${sv}</span><span class="wes">${esc(w.es)}</span></div>
    ${sayBtn(w.key)}</div>`;
}
// texto con palabras rusas marcadas con apóstrofo (e'то): las escribe con su tilde (o sin ella, según los ajustes)
const fmtRu = (html) => html.replace(/[А-Яа-яЁё-]*[А-Яа-яЁё]'[А-Яа-яЁё'-]*/g, (m) => ru(m));
// {ruso|español} en las explicaciones: un botón que se oye
const noteHtml = (p) => fmtRu(p.replace(/\{([^|}]+)\|([^}]*)\}/g, (_, src, es) => {
  const w = byKey(src);
  return `<button class="pchip" data-say="${w ? w.key : ''}"><span class="cy" lang="ru">${ru(src)}</span><i>${esc(es)}</i></button>`;
}));
const letterTip = (L) => `<b class="cy">${L.u} ${L.l}</b> suena <b>${esc(L.snd)}</b>. ${L.tip}`;

// botones de respuesta: el primero que se toca es la respuesta
function choices(api, opts, { render, isRight, cls = 'list', onAnswer }) {
  const box = h(`<div class="opts ${cls}" role="group"></div>`);
  opts.forEach((o, i) => {
    const b = h(`<button class="opt" data-i="${i}"><kbd>${i + 1}</kbd>${render(o)}</button>`);
    b.addEventListener('click', () => {
      if (box.classList.contains('locked')) return;
      box.classList.add('locked');
      const ok = isRight(o);
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) $$('.opt', box).forEach((x, j) => { if (isRight(opts[j])) x.classList.add('reveal'); });
      onAnswer(ok, o);
    });
    box.append(b);
  });
  api.keys((k) => { const b = box.children[k - 1]; if (b) b.click(); });
  return box;
}

// ---------------------------------------------------------------- textos de las tarjetas informativas
const chip = (src, out) => { const w = findWord(src); return `<button class="pchip" data-say="${w.key}"><span class="cy" lang="ru">${ru(w.src)}</span><i>se dice</i><b>${esc(out || w.suena)}</b></button>`; };
const INFO = {
  signs: () => `${title('Carteles de la ciudad', 'Muchas palabras de la calle son internacionales: si las lees en voz alta, las entiendes.')}
    <div class="signs-demo"><span class="street-sign">МЕТРО</span><span class="street-sign">КАФЕ</span><span class="street-sign">ТАКСИ</span></div>
    <p class="ex-p">En los carteles todo va en mayúsculas. Lee cada uno y elige qué significa.</p>`,
  akanye: () => `${title('La O que suena A', 'En ruso solo la vocal con acento suena clara. Una <b class="cy">О</b> sin acento se dice casi como una <b class="cy">А</b>.')}
    <div class="chips">${chip("молоко'")}${chip("хорошо'")}${chip("вода'")}${chip("спаси'бо")}</div>
    <p class="ex-p">Por eso te marcamos el acento con una tilde, como en español: <b class="cy">молоко́</b>.</p>`,
  ikanye: () => `${title('La Е y la Я sin acento', 'Sin acento, <b class="cy">Е</b> y <b class="cy">Я</b> suenan casi como <b class="cy">И</b>.')}
    <div class="chips">${chip("сестра'")}${chip("метро'")}${chip("язы'к")}${chip("телефо'н")}</div>`,
  devoice: () => `${title('Al final, las sonoras se apagan', 'En la última letra de la palabra, cada consonante sonora suena como su pareja sorda:')}
    <div class="pairs-table">${['БП', 'ВФ', 'ГК', 'ДТ', 'ЖШ', 'ЗС'].map((p) => `<span><b class="cy">${p[0]}</b>→<b class="cy">${p[1]}</b></span>`).join('')}</div>
    <div class="chips">${chip("го'род")}${chip('хлеб')}${chip('друг')}${chip('глаз')}</div>`,
  assim: () => `${title('Las consonantes se contagian', 'Una consonante copia a la que tiene detrás: si la siguiente es sorda, se vuelve sorda (y al revés).')}
    <div class="chips">${chip("авто'бус")}${chip("ло'жка")}${chip("вокза'л")}${chip("футбо'л")}</div>`,
  soft: () => `${title('Consonantes duras y blandas', '<b class="cy">Я Ю Ё Е И</b> y la <b class="cy">Ь</b> ablandan la consonante de antes, como si le pegaras una «i» muy breve. Toca y compara:')}
    <div class="chips">${[['ма', 'мя'], ['лу', 'лю'], ['на', 'ня'], ['мы', 'ми']].map(([a, b]) => `<span class="syl-pair"><button class="pchip" data-say="${syllableKey(a)}"><span class="cy">${a}</span><i>dura</i></button><button class="pchip" data-say="${syllableKey(b)}"><span class="cy">${b}</span><i>blanda</i></button></span>`).join('')}</div>
    <p class="ex-p"><b class="cy">нь</b> suena casi como nuestra <b>ñ</b>: <b class="cy">ня</b> ≈ «ña».</p>`,
  a1final: (it) => `${title(LEVELS[it.lvl]?.final || 'Examen final', `Con las partes del examen oficial de ruso para extranjeros (ТРКИ / TORFL): gramática y vocabulario, lectura, comprensión auditiva y escritura. ${it.lvl === 'a2' ? 'Entra todo el tercer viaje: los seis casos, el aspecto y los verbos de movimiento.' : 'Entra todo el segundo viaje.'} Tienes 3 vidas.`)}
    <p class="ex-p">Este juego no da el título oficial: el certificado solo lo dan los centros autorizados del ТРКИ. Pero si apruebas aquí, conoces la gramática y las situaciones de su temario de nivel ${it.lvl || 'A1'}.</p>`,
  a1sec: (it) => `${title(esc(it.title), 'Sección del examen')}`,
  phrases: () => `${title('Frases para el viaje', 'Las primeras que vas a necesitar: saludar, dar las gracias y despedirte.')}
    <div class="chips">${chip("спаси'бо")}${chip("пожа'луйста")}</div>
    <p class="ex-p">Primero te las presento, de cuatro en cuatro; después te pregunto qué significan. Fíjate en que no suenan como se escriben: la <b class="cy">О</b> sin acento se dice casi «a».</p>`,
};

const SIGN_TEXT = { soft: 'Ablanda la consonante de antes', hard: 'Separa la consonante de la vocal', i: 'Suena como una «i»', b: 'Suena como una «b»' };

// ---------------------------------------------------------------- ejercicios
export const EX = {
  intro(it, api) {
    const L = LETTER[it.L], w = findWord(L.ex);
    const trap = L.look ? `<div class="trap"><span class="latin">${L.look}</span><span class="neq">≠</span><span class="cy">${L.u}</span><span class="trap-txt">parece <b>${L.look}</b>, suena <b>${esc(L.snd)}</b></span></div>` : '';
    api.body.append(h(`<div class="ex ex-intro">
      <div class="intro-card kind-${L.kind}">
        <span class="badge">${KINDS[L.kind].name}</span>
        <button class="glyph" data-say="${Lkey(L.u)}" aria-label="Escuchar la letra"><span class="up">${L.u}</span><span class="lo">${L.l}</span>${icon('speaker', 'gs')}</button>
        <div class="snd">${L.kind === 'signo' ? `<b>${esc(L.snd)}</b>` : `suena <b>${esc(L.snd)}</b>`}</div>
        ${trap}
        <p class="tip">${L.tip}</p>
        <div class="intro-foot"><div class="hand" title="Así se escribe a mano"><span class="marck">${L.u}${L.l}</span><small>a mano</small></div>${wordCard(w)}</div>
      </div></div>`));
    api.say(Lkey(L.u), 350);
    api.done();
  },

  group(it, api) {
    api.body.append(h(`<div class="ex ex-group">${title('Letras amigas', 'Estas se escriben y suenan como en español. Tócalas para oírlas.')}
      <div class="group-grid">${it.Ls.map((u) => `<button class="gcard" data-say="${Lkey(u)}"><span class="up">${u}</span><span class="lo">${LETTER[u].l}</span><span class="snd">${LETTER[u].snd}</span></button>`).join('')}</div>
      <p class="ex-p">Ojo con dos detalles: la <b class="cy">т</b> minúscula es una T pequeña, y la <b class="cy">О</b> sin acento suena casi como una A (lo verás al final del viaje).</p></div>`));
    api.done();
  },

  info(it, api) {
    api.body.append(h(`<div class="ex ex-info ${it.id === 'a1sec' ? 'ex-sec' : ''}">${INFO[it.id](it)}</div>`));
    api.done();
  },

  listen_letter(it, api) {
    const L = LETTER[it.L];
    const ex = h(`<div class="ex">${title('¿Qué letra suena?')}<div class="listen-row">${sayBtn(Lkey(L.u), 'huge')}${slowBtn(Lkey(L.u))}</div></div>`);
    ex.append(choices(api, it.opts, {
      cls: 'grid letters', render: (u) => `<span class="cy">${pair(u)}</span>`, isRight: (u) => u === L.u,
      onAnswer: (ok) => api.answer(ok, { L: L.u, tip: letterTip(L) }),
    }));
    api.body.append(ex);
    api.say(Lkey(L.u), 300);
  },

  letter_sound(it, api) {
    const L = LETTER[it.L];
    const ex = h(`<div class="ex">${title('¿Cómo suena esta letra?')}<div class="hero-letter cy">${L.u}<small>${L.l}</small></div></div>`);
    ex.append(choices(api, it.opts, {
      cls: 'grid sounds', render: (s) => `<span>${esc(s)}</span>`, isRight: (s) => s === L.snd,
      onAnswer: (ok) => { api.answer(ok, { L: L.u, tip: letterTip(L) }); api.say(Lkey(L.u), 250); },
    }));
    api.body.append(ex);
  },

  sign(it, api) {
    const L = LETTER[it.L], right = L.u === 'Ь' ? 'soft' : 'hard';
    const ex = h(`<div class="ex">${title(`¿Qué hace la <span class="cy">${L.u}</span>?`)}<div class="hero-letter cy">${L.u}<small>${L.l}</small></div></div>`);
    ex.append(choices(api, it.opts, {
      render: (o) => `<span>${SIGN_TEXT[o]}</span>`, isRight: (o) => o === right,
      onAnswer: (ok) => api.answer(ok, { L: L.u, tip: letterTip(L) }),
    }));
    api.body.append(ex);
  },

  trace(it, api) {
    const L = LETTER[it.L];
    const cases = it.cases.map((c) => (c === 'u' ? L.u : L.l));
    const ex = h(`<div class="ex ex-trace">${title(`Escribe la <span class="cy">${L.u}</span>`)}
      <div class="trace-meta"><span class="phase"></span><button class="link demo">${icon('play')} Ver cómo se escribe</button></div>
      <div class="trace-pad"></div>
      <p class="trace-hint" aria-live="polite">Empieza en el punto verde y sigue las flechas</p>
      <button class="link skip">Ahora no puedo escribir</button></div>`);
    api.body.append(ex);
    const pad = $('.trace-pad', ex), hint = $('.trace-hint', ex), phase = $('.phase', ex);
    let tr = null, i = 0;
    const start = () => {
      tr?.destroy();
      const ch = cases[i];
      phase.textContent = cases.length > 1 ? `${ch === L.u ? 'Mayúscula' : 'Minúscula'} · ${i + 1} de ${cases.length}` : (ch === L.u ? 'Mayúscula' : 'Minúscula');
      hint.textContent = 'Empieza en el punto verde y sigue las flechas';
      tr = new Tracer(pad, ch, {
        hint: (t) => { hint.textContent = t; hint.classList.remove('pop'); void hint.offsetWidth; hint.classList.add('pop'); },
        onStroke: (k, n) => { if (k < n) hint.textContent = `Trazo ${k + 1} de ${n}`; },
        onDone: () => {
          traced(ch);
          i++;
          if (i < cases.length) { hint.textContent = '¡Bien! Ahora la minúscula'; api.say(Lkey(L.u)); setTimeout(start, 700); }
          else { api.say(Lkey(L.u)); sfx('letter'); api.done({ praise: true }); $('.skip', ex).remove(); }
        },
      });
      if (!S.tr[ch]) setTimeout(() => tr && tr.demo(), 300);
    };
    $('.demo', ex).addEventListener('click', () => tr && !tr.finished && tr.demo());
    $('.skip', ex).addEventListener('click', () => { tr?.destroy(); tr = null; api.done({ skipped: true }); });
    requestAnimationFrame(start);
    return () => tr?.destroy();
  },

  pairs(it, api) {
    const r = it.Ls.slice();
    const right = [...r].sort(() => Math.random() - 0.5);
    const ex = h(`<div class="ex">${title('Une cada letra con su sonido')}
      <div class="pairs"><div class="col">${r.map((u) => `<button class="pc" data-u="${u}"><span class="cy">${pair(u)}</span></button>`).join('')}</div>
      <div class="col">${right.map((u) => `<button class="pc snd" data-s="${u}">${esc(LETTER[u].snd)}</button>`).join('')}</div></div></div>`);
    api.body.append(ex);
    let selL = null, selR = null, left = r.length, miss = 0;
    const tryMatch = () => {
      if (!selL || !selR) return;
      const a = selL, b = selR; selL = selR = null;
      if (a.dataset.u === b.dataset.s) {
        a.classList.add('done'); b.classList.add('done'); a.classList.remove('sel'); b.classList.remove('sel');
        sfx('good'); api.say(Lkey(a.dataset.u));
        if (--left === 0) setTimeout(() => api.answer(miss === 0, { soft: true, tip: miss ? 'Has encontrado todas las parejas.' : '' }), 400);
      } else {
        miss++; api.mistake(); sfx('bad');
        a.classList.add('bad'); b.classList.add('bad');
        setTimeout(() => { a.classList.remove('bad', 'sel'); b.classList.remove('bad', 'sel'); }, 450);
      }
    };
    ex.addEventListener('click', (e) => {
      const b = e.target.closest('.pc');
      if (!b || b.classList.contains('done')) return;
      sfx('pick');
      if (b.dataset.u) { selL?.classList.remove('sel'); selL = b; } else { selR?.classList.remove('sel'); selR = b; }
      b.classList.add('sel');
      if (b.dataset.u) api.say(Lkey(b.dataset.u));
      tryMatch();
    });
  },

  word_translit(it, api) {
    const w = W(it.w);
    const ex = h(`<div class="ex">${title('¿Cómo se lee?')}<div class="word-hero ${it.sign ? 'sign' : ''}" lang="ru">${it.sign ? esc(accented(w.src).replace(/\u0301/g, '').toUpperCase()) : ru(w.src)}</div></div>`);
    ex.append(choices(api, it.opts, {
      render: (s) => `<span class="lat">${esc(s)}</span>`, isRight: (s) => s === w.lee,
      onAnswer: (ok) => { api.answer(ok, { w: w.id, card: w }); api.say(w.key, 200); },
    }));
    api.body.append(ex);
  },

  word_meaning(it, api) {
    const w = W(it.w);
    const shown = it.sign ? esc(plain(w.src).toUpperCase()) : ru(w.src);
    const long = it.long ?? w.phrase;
    // los carteles internacionales no se han enseñado: se adivinan leyéndolos, y se avisa
    const ex = h(`<div class="ex">${title(long ? '¿Qué quiere decir?' : '¿Qué significa?', it.guess ? 'Léelo en voz alta: se parece al español.' : '')}<div class="word-hero ${it.sign ? 'sign' : ''} ${w.phrase ? 'phrase' : ''}" lang="ru">${shown}</div></div>`);
    ex.append(choices(api, it.opts, {
      cls: long ? 'list' : 'grid meanings',
      render: (id) => (long ? `<span>${esc(W(id).es)}</span>` : `${W(id).emoji ? `<span class="emo">${W(id).emoji}</span>` : ''}<span>${esc(W(id).es)}</span>`),
      isRight: (id) => id === w.id,
      onAnswer: (ok) => { api.answer(ok, { w: w.id, card: w }); api.say(w.key, 200); },
    }));
    api.body.append(ex);
  },

  listen_word(it, api) {
    const w = W(it.w);
    const long = it.long ?? w.phrase;
    const ex = h(`<div class="ex">${title(long ? '¿Qué frase oyes?' : '¿Qué palabra oyes?')}<div class="listen-row">${sayBtn(w.key, 'huge')}${slowBtn(w.key)}</div></div>`);
    ex.append(choices(api, it.opts, {
      cls: long ? 'list' : 'grid words', render: (id) => `<span class="cy" lang="ru">${ru(W(id).src)}</span>`, isRight: (id) => id === w.id,
      onAnswer: (ok) => api.answer(ok, { w: w.id, card: w }),
    }));
    api.body.append(ex);
    api.say(w.key, 300);
  },

  build(it, api) {
    const w = W(it.w);
    const target = [...plain(w.src)].filter((c) => c !== ' ');
    const prompt = it.mode === 'listen'
      ? `<div class="listen-row">${sayBtn(w.key, 'huge')}${slowBtn(w.key)}</div><p class="build-hint">${w.emoji ? `<span class="emo">${w.emoji}</span>` : ''}${esc(w.es)}</p>`
      : `<div class="build-prompt">${w.emoji ? `<span class="emo">${w.emoji}</span>` : ''}<div><span class="lat big">${esc(w.lee)}</span><span class="es">${esc(w.es)}</span></div>${sayBtn(w.key)}</div>`;
    const ex = h(`<div class="ex ex-build">${title(it.mode === 'listen' ? 'Escribe lo que oyes' : 'Escríbelo en cirílico')}${prompt}
      <div class="slots">${target.map(() => '<span class="slot"></span>').join('')}<button class="say back" aria-label="Borrar">${icon('backspace')}</button></div>
      <div class="tiles">${it.tiles.map((c, i) => `<button class="tile cy" data-i="${i}">${c}</button>`).join('')}</div></div>`);
    api.body.append(ex);
    if (it.mode === 'listen') api.say(w.key, 300);
    const slots = $$('.slot', ex), tilesEl = $$('.tile', ex);
    const placed = [];
    const render = () => slots.forEach((s, i) => { s.textContent = placed[i] != null ? it.tiles[placed[i]] : ''; s.classList.toggle('filled', placed[i] != null); });
    const check = () => {
      const got = placed.map((i) => it.tiles[i]);
      const ok = got.join('') === target.join('');
      slots.forEach((s, i) => s.classList.add(got[i] === target[i] ? 'ok' : 'ko'));
      ex.classList.add('locked');
      api.answer(ok, { w: w.id, card: w });
      api.say(w.key, 250);
    };
    ex.addEventListener('click', (e) => {
      if (ex.classList.contains('locked')) return;
      const t = e.target.closest('.tile');
      if (t && !t.disabled) {
        sfx('pick'); placed.push(+t.dataset.i); t.disabled = true; render();
        if (placed.length === target.length) setTimeout(check, 180);
        return;
      }
      if (e.target.closest('.back') || e.target.closest('.slot.filled')) {
        const i = placed.pop(); if (i != null) { tilesEl[i].disabled = false; sfx('tap'); render(); }
      }
    });
    api.keys(null, (key) => {
      if (ex.classList.contains('locked')) return;
      if (key === 'Backspace') { $('.back', ex).click(); return; }
      const t = tilesEl.find((x) => !x.disabled && x.textContent.toLowerCase() === key.toLowerCase());
      if (t) t.click();
    });
  },

  sounds_like(it, api) {
    const w = W(it.w);
    const ex = h(`<div class="ex">${title('¿Cómo suena de verdad?', 'Escúchala y fíjate en la vocal con acento.')}
      <div class="word-hero with-say ${w.phrase ? 'phrase' : ''}"><span lang="ru">${ru(w.src)}</span>${sayBtn(w.key)}</div></div>`);
    ex.append(choices(api, it.opts, {
      render: (s) => `<span class="lat">${esc(s)}</span>`, isRight: (s) => s === w.suena,
      onAnswer: (ok) => { api.answer(ok, { w: w.id, card: w }); api.say(w.key, 200); },
    }));
    api.body.append(ex);
  },

  stress(it, api) {
    const w = W(it.w);
    const p = plain(w.src), vs = vowelsIn(w.src), st = stressOf(w.src);
    const ex = h(`<div class="ex">${title('¿Qué vocal lleva el acento?', 'Escucha y toca la vocal que suena más fuerte.')}
      <div class="listen-row">${sayBtn(w.key, 'huge')}${slowBtn(w.key)}</div>
      <div class="stress-word" lang="ru">${[...p].map((c, i) => (vs.includes(i) ? `<button class="sv" data-i="${i}">${c}</button>` : `<span>${c}</span>`)).join('')}</div>
      <p class="build-hint">${w.emoji ? `<span class="emo">${w.emoji}</span>` : ''}${esc(w.es)}</p></div>`);
    api.body.append(ex);
    api.say(w.key, 300);
    ex.addEventListener('click', (e) => {
      const b = e.target.closest('.sv');
      if (!b || ex.classList.contains('locked')) return;
      ex.classList.add('locked');
      const ok = +b.dataset.i === st;
      b.classList.add(ok ? 'right' : 'wrong');
      if (!ok) $(`.sv[data-i="${st}"]`, ex)?.classList.add('reveal');
      api.answer(ok, { w: w.id, card: w });
    });
  },

  last_sound(it, api) {
    const w = W(it.w);
    const p = plain(w.src), last = p.slice(-1).toLowerCase();
    const DEV = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
    const right = DEV[last];
    const opts = Math.random() < 0.5 ? [right, last] : [last, right];
    const ex = h(`<div class="ex">${title('¿Cómo suena la última letra?')}
      <div class="word-hero with-say"><span lang="ru">${ru(w.src).replace(new RegExp(esc(last) + '$'), `<u>${last}</u>`)}</span>${sayBtn(w.key)}</div></div>`);
    ex.append(choices(api, opts, {
      cls: 'grid letters', render: (c) => `<span class="cy">${c}</span><small class="lat">${esc(LETTER[c.toUpperCase()].snd)}</small>`, isRight: (c) => c === right,
      onAnswer: (ok) => { api.answer(ok, { w: w.id, card: w, tip: `Al final de palabra, <b class="cy">${last}</b> suena <b class="cy">${right}</b>.` }); api.say(w.key, 200); },
    }));
    api.body.append(ex);
  },

  syllable(it, api) {
    const target = it.pair[it.t];
    const ex = h(`<div class="ex">${title('¿Qué sílaba oyes?', 'Una es dura y la otra, blanda.')}<div class="listen-row">${sayBtn(syllableKey(target), 'huge')}${slowBtn(syllableKey(target))}</div></div>`);
    ex.append(choices(api, it.pair, {
      cls: 'grid letters', render: (s) => `<span class="cy">${s}</span><small>${s === it.pair[0] ? 'dura' : 'blanda'}</small>`, isRight: (s) => s === target,
      onAnswer: (ok) => api.answer(ok, { tip: `Era <b class="cy">${target}</b>. ${it.pair[1]} lleva una «i» muy breve escondida.` }),
    }));
    api.body.append(ex);
    api.say(syllableKey(target), 300);
  },
  // ---------------------------------------------------------------- segundo viaje: ruso A1
  note(it, api) {
    const n = COURSE[it.u].notes[it.n];
    api.body.append(h(`<div class="ex ex-info ex-note">${title(fmtRu(n.t))}<div class="note">${noteHtml(n.p)}</div></div>`));
    api.done();
  },

  // tarjeta de presentación: lo que sale aquí queda apuntado como enseñado, y solo entonces se puede preguntar
  vocab(it, api) {
    const cards = it.ws.map((id, i) => wordCard(W(id), { g: it.gs?.[i] })).join('');
    const one = it.ws.length === 1;
    const [t, sub] = {
      abc: [one ? 'Una palabra con tus letras' : 'Palabras con tus letras', 'Ya sabes leerlas. Tócalas para oírlas y fíjate en lo que significan: te las voy a preguntar.'],
      signs: [one ? 'Un cartel que no se parece al español' : 'Carteles que no se parecen al español', 'Estos hay que aprenderlos. Tócalos para oírlos.'],
      phrases: [one ? 'Frase nueva' : 'Frases nuevas', 'Tócalas para oírlas y repítelas en voz alta.'],
      catchup: ['Antes de seguir', one ? 'Esta todavía no te la había enseñado. Tócala para oírla.' : 'Estas todavía no te las había enseñado. Tócalas para oírlas.'],
    }[it.kind] || [one ? 'Palabra nueva' : 'Palabras nuevas', 'Tócalas para oírlas y repítelas en voz alta.'];
    api.body.append(h(`<div class="ex ex-vocab">${title(t, sub)}<div class="vlist">${cards}</div></div>`));
    markSeen(it.ws);
    api.done();
  },

  es_ru(it, api) {
    const w = W(it.w);
    const long = it.long ?? w.phrase;
    const ex = h(`<div class="ex">${title('¿Cómo se dice en ruso?')}<div class="es-hero">${w.emoji && !long ? `<span class="emo">${w.emoji}</span>` : ''}<span>${esc(w.es)}</span></div></div>`);
    ex.append(choices(api, it.opts, {
      cls: long ? 'list' : 'grid words', render: (id) => `<span class="cy" lang="ru">${ru(W(id).src)}</span>`, isRight: (id) => id === w.id,
      onAnswer: (ok) => { api.answer(ok, { w: w.id, card: w }); api.say(w.key, 200); },
    }));
    api.body.append(ex);
  },

  wpairs(it, api) {
    const right = [...it.ws].sort(() => Math.random() - 0.5);
    const ex = h(`<div class="ex">${title('Une cada palabra con su significado')}
      <div class="pairs wp"><div class="col">${it.ws.map((id) => `<button class="pc" data-u="${id}"><span class="cy" lang="ru">${ru(W(id).src)}</span></button>`).join('')}</div>
      <div class="col">${right.map((id) => `<button class="pc es" data-s="${id}">${esc(W(id).es)}</button>`).join('')}</div></div></div>`);
    api.body.append(ex);
    let selL = null, selR = null, left = it.ws.length, miss = 0;
    const tryMatch = () => {
      if (!selL || !selR) return;
      const a = selL, b = selR; selL = selR = null;
      if (W(+a.dataset.u).es === W(+b.dataset.s).es) {
        a.classList.add('done'); b.classList.add('done'); a.classList.remove('sel'); b.classList.remove('sel');
        sfx('good');
        if (--left === 0) setTimeout(() => api.answer(miss === 0, { soft: true, tip: miss ? 'Has encontrado todas las parejas.' : '' }), 400);
      } else {
        miss++; api.mistake(); sfx('bad');
        a.classList.add('bad'); b.classList.add('bad');
        setTimeout(() => { a.classList.remove('bad', 'sel'); b.classList.remove('bad', 'sel'); }, 450);
      }
    };
    ex.addEventListener('click', (e) => {
      const b = e.target.closest('.pc');
      if (!b || b.classList.contains('done')) return;
      sfx('pick');
      if (b.dataset.u) { selL?.classList.remove('sel'); selL = b; api.say(W(+b.dataset.u).key); } else { selR?.classList.remove('sel'); selR = b; }
      b.classList.add('sel');
      tryMatch();
    });
  },

  // elegir la forma correcta: hueco en una frase, género de una palabra o número que suena
  choice(it, api) {
    const w = W(it.w);
    let head, render, cls = 'list';
    if (it.kind === 'fill') {
      head = `${title('Completa la frase')}<div class="fill-hero" lang="ru">${fmtRu(it.text).replace('___', '<span class="gap">…</span>')}</div><p class="es-line">${esc(w.es)}</p>`;
      render = (o) => `<span class="cy" lang="ru">${ru(o)}</span>`;
      cls = 'grid words';
    } else if (it.kind === 'gender') {
      head = `${title('¿Он, она́ u оно́?', '¿Es masculina, femenina o neutra?')}<div class="word-hero with-say"><span lang="ru">${ru(w.src)}</span>${sayBtn(w.key)}</div><p class="build-hint">${w.emoji ? `<span class="emo">${w.emoji}</span>` : ''}${esc(w.es)}</p>`;
      render = (g) => `<span class="cy">${GLABEL[g]}</span><small>${{ m: 'masculino', f: 'femenino', n: 'neutro' }[g]}</small>`;
      cls = 'grid letters gender';
    } else {
      head = `${title('¿Qué número oyes?')}<div class="listen-row">${sayBtn(w.key, 'huge')}${slowBtn(w.key)}</div>`;
      render = (d) => `<span>${esc(d)}</span>`;
      cls = 'grid sounds';
      api.say(w.key, 300);
    }
    const ex = h(`<div class="ex ex-choice">${head}</div>`);
    ex.append(choices(api, it.opts, {
      cls, render, isRight: (o) => o === it.a,
      onAnswer: (ok) => {
        const gap = $('.gap', ex);
        if (gap) { gap.textContent = ru(it.a); gap.classList.add(ok ? 'ok' : 'ko'); }
        api.answer(ok, { w: w.id, card: w, tip: it.tip });
        api.say(w.key, 250);
      },
    }));
    api.body.append(ex);
  },

  // ordenar las palabras de una frase (a partir del español o de lo que se oye)
  order(it, api) {
    const w = W(it.w);
    const target = sentenceTiles(w.src).map(tileKey);
    const valid = [target, ...it.alts.map((a) => sentenceTiles(a).map(tileKey))];
    const listen = it.mode === 'listen';
    const prompt = listen
      ? `<div class="listen-row">${sayBtn(w.key, 'huge')}${slowBtn(w.key)}</div>`
      : `<div class="es-hero"><span>${esc(w.es)}</span>${sayBtn(w.key)}</div>`;
    const ex = h(`<div class="ex ex-order">${title(listen ? 'Escribe lo que oyes' : 'Escríbelo en ruso', 'Toca las palabras en orden. Sobra alguna.')}${prompt}
      <div class="oline" aria-live="polite"></div>
      <div class="otiles">${it.tiles.map((t, i) => `<button class="otile cy" data-i="${i}" lang="ru">${ru(t)}</button>`).join('')}</div></div>`);
    api.body.append(ex);
    if (listen) api.say(w.key, 300);
    const line = $('.oline', ex), tilesEl = $$('.otile', ex);
    const placed = [];
    const draw = () => {
      line.innerHTML = placed.map((i, k) => `<button class="oplaced cy" data-k="${k}" lang="ru">${ru(it.tiles[i])}</button>`).join('');
    };
    const check = () => {
      const got = placed.map((i) => tileKey(it.tiles[i]));
      const ok = valid.some((v) => v.length === got.length && v.every((x, k) => x === got[k]));
      ex.classList.add('locked');
      $$('.oplaced', line).forEach((b, k) => b.classList.add(ok || got[k] === target[k] ? 'ok' : 'ko'));
      api.answer(ok, { w: w.id, card: w });
      api.say(w.key, 250);
    };
    ex.addEventListener('click', (e) => {
      if (ex.classList.contains('locked')) return;
      const t = e.target.closest('.otile');
      if (t && !t.disabled) {
        sfx('pick'); placed.push(+t.dataset.i); t.disabled = true; draw();
        if (placed.length === target.length) setTimeout(check, 250);
        return;
      }
      const p = e.target.closest('.oplaced');
      if (p) { const [i] = placed.splice(+p.dataset.k, 1); tilesEl[i].disabled = false; sfx('tap'); draw(); }
    });
    api.keys(null, (key) => {
      if (key === 'Backspace' && placed.length && !ex.classList.contains('locked')) { tilesEl[placed.pop()].disabled = false; draw(); }
    });
  },
  // ---------------------------------------------------------------- entender y hablar
  // diálogo a dos voces: se oye frase a frase y después se pregunta lo que se ha entendido
  dialog(it, api) {
    const D = it.d || COURSE[it.u].dialog;
    // en las llamadas de la central, el operador lleva cascos
    const face = { A: '🧑', B: '👩', ...(D.op ? { [D.op]: '🎧' } : {}) };
    let alive = true, run = 0, shown = 0, asked = false, qi = 0, okAll = true;
    const ex = h(`<div class="ex ex-dialog">${title(esc(D.title), D.op ? 'Escucha la llamada entera. Después te toca a ti.' : 'Escucha la conversación. Después te pregunto.')}
      <div class="chat playing" aria-live="polite"></div>
      <div class="chat-tools"><button class="link tr">${icon('eye')} Traducción</button><button class="link again">${icon('replay')} Otra vez</button><button class="link skip">Saltar audio</button></div>
      <div class="dq"></div></div>`);
    api.body.append(ex);
    const chat = $('.chat', ex), dq = $('.dq', ex);
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    const bubble = (l) => h(`<button class="bub ${l.who}" data-say="${l.key}"><span class="who">${face[l.who]} <b class="cy" lang="ru">${ru(D.names[l.who === 'A' ? 0 : 1])}</b></span>
      <span class="cy bru" lang="ru">${ru(l.ru)}</span><span class="bes">${esc(l.es)}</span></button>`);
    const reveal = (n) => { while (shown < n) chat.append(bubble(D.lines[shown++])); };
    async function play() {
      const my = ++run;
      chat.classList.add('playing');
      for (let i = 0; i < D.lines.length; i++) {
        if (!alive || my !== run) return;
        reveal(i + 1);
        const b = chat.children[i], l = D.lines[i];
        b.classList.add('now'); b.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        await (S.set.voice ? Promise.race([say(l.key), wait(1800 + l.ru.length * 110)]) : wait(900 + l.ru.length * 45));
        b.classList.remove('now');
        if (my === run) await wait(280);
      }
      if (alive && my === run) { chat.classList.remove('playing'); ask(); }
    }
    function ask() {
      if (asked) return;
      asked = true; $('.skip', ex).remove();
      nextQ();
    }
    function nextQ() {
      const q = D.qs[qi];
      const opts = [...q.opts].sort(() => Math.random() - 0.5);
      dq.replaceChildren(h(`<p class="dq-q">${esc(q.q)}</p>`), choices(api, opts, {
        cls: 'list', render: (o) => `<span>${esc(o)}</span>`, isRight: (o) => o === q.a,
        onAnswer: (ok) => {
          if (ok) { sfx('good'); burstAt($('.opt.right', dq), 'gold'); } else { okAll = false; sfx('bad'); }
          if (++qi < Math.min(2, D.qs.length)) setTimeout(() => alive && nextQ(), ok ? 800 : 1700);
          else { ex.classList.add('tr-on'); api.answer(okAll, { tip: okAll ? '' : 'Toca cada frase para oírla otra vez, con la traducción a la vista.' }); }
        },
      }));
      dq.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    ex.addEventListener('click', (e) => {
      if (e.target.closest('.tr')) ex.classList.toggle('tr-on');
      else if (e.target.closest('.again')) { stopVoice(); play(); }
      else if (e.target.closest('.skip')) { run++; stopVoice(); reveal(D.lines.length); chat.classList.remove('playing'); $$('.bub', chat).forEach((b) => b.classList.remove('now')); ask(); }
    });
    setTimeout(play, 350);
    return () => { alive = false; run++; };
  },

  // llamada simulada: oyes lo que dice la otra persona y eliges qué contestas tú
  reply(it, api) {
    const D = it.d, l = D.lines[it.i], prev = it.i > 0 ? D.lines[it.i - 1] : null;
    const other = prev && prev.who !== D.op ? prev : null;
    const face = { A: '🧑', B: '👩' };
    const ex = h(`<div class="ex ex-reply">${title('Te toca: ¿qué dices?', other ? 'Escucha y elige tu respuesta.' : it.i === 0 ? 'Empieza la llamada.' : 'Sigue la llamada.')}
      ${other ? `<button class="bub ${other.who} ctx" data-say="${other.key}"><span class="who">${face[other.who]} <b class="cy" lang="ru">${ru(D.names[other.who === 'A' ? 0 : 1])}</b></span>
        <span class="cy bru" lang="ru">${ru(other.ru)}</span><span class="bes">${esc(other.es)}</span></button>` : `<p class="reply-cue">🎧 <b>${esc(l.es)}</b></p>`}</div>`);
    ex.append(choices(api, it.opts, {
      cls: 'list replies', render: (o) => `<span class="rp"><span class="cy" lang="ru">${ru(o.ru)}</span><small>${esc(o.es)}</small></span>`, isRight: (o) => o.ru === l.ru,
      onAnswer: (ok) => { ex.classList.add('tr-on'); api.answer(ok, { w: it.w, tip: ok ? '' : `Aquí va: «${esc(l.es)}».` }); api.say(l.key, 250); },
    }));
    api.body.append(ex);
    if (other) api.say(other.key, 350);
  },

  // decir una frase en voz alta: con el reconocimiento de voz del navegador si lo hay; si no, te grabas y te comparas
  speak(it, api) {
    const w = { ...W(it.w), ...(it.key ? { key: it.key } : {}) };
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let alive = true, mode = SR && navigator.onLine !== false ? 'sr' : 'self', rec = null, tries = 0, done = false;
    let stream = null, mr = null, myUrl = null, stopT = 0, recFail = false;
    const ex = h(`<div class="ex ex-speak">${title('Dilo en voz alta', 'Escucha primero y repite.')}
      <div class="sp-card"><span class="cy sp-ru${w.src.length > 44 ? ' xl' : w.src.length > 26 ? ' long' : ''}" lang="ru">${ru(w.src)}</span><span class="sp-lat">${esc(w.suena || w.lee)}</span><span class="sp-es">${esc(w.es)}</span>
        <div class="listen-row">${sayBtn(w.key)}${slowBtn(w.key)}</div></div>
      <button class="mic" aria-label="Hablar">${icon('mic')}</button>
      <p class="sp-state" aria-live="polite">Toca el micrófono y dilo</p>
      <p class="sp-heard"></p>
      <div class="sp-self" hidden><button class="btn ghost again">Otra vez</button><button class="btn primary good">Me ha salido</button></div>
      <button class="link skip">Ahora no puedo hablar</button></div>`);
    api.body.append(ex);
    api.say(w.key, 350);
    const mic = $('.mic', ex), stateEl = $('.sp-state', ex), heard = $('.sp-heard', ex), selfBox = $('.sp-self', ex);
    const state = (t) => { stateEl.textContent = t; };
    const wait = (ms) => new Promise((r) => setTimeout(r, ms));
    // comparar lo oído con la frase: sin mayúsculas ni signos, ё = е, y con un pequeño margen por palabra
    const norm = (s) => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-я0-9\s-]/g, ' ').replace(/-/g, ' ').split(/\s+/).filter(Boolean);
    const target = norm(w.plain);
    const lev = (a, b) => {
      const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
      for (let j = 1; j <= b.length; j++) d[0][j] = j;
      for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      return d[a.length][b.length];
    };
    const near = (a, b) => a === b || (Math.max(a.length, b.length) >= 4 && lev(a, b) <= (Math.max(a.length, b.length) >= 7 ? 2 : 1));
    const score = (text) => {
      const hs = norm(text), used = new Set();
      const hit = target.map((t) => { const j = hs.findIndex((x, k) => !used.has(k) && near(t, x)); if (j >= 0) used.add(j); return j >= 0; });
      return { n: hit.filter(Boolean).length / target.length, hit, text: hs.join(' ') };
    };
    const finish = (ok, info = {}) => {
      if (done) return;
      done = true; mic.disabled = true; selfBox.hidden = true; $('.skip', ex)?.remove();
      if (ok && !info.skipped) track('spoken');   // cuenta para el logro de hablar; saltarse el ejercicio no suma
      api.answer(ok, { w: w.id, card: w, ...info });
    };
    function judge(alts) {
      tries++;
      const best = alts.map(score).sort((a, b) => b.n - a.n)[0];
      heard.innerHTML = `<small>Te he entendido</small> ${target.map((t, i) => `<span class="${best.hit[i] ? 'hit' : 'miss'}">${esc(t)}</span>`).join(' ')}`;
      if (best.n >= (target.length <= 2 ? 1 : 0.7)) { burstAt(mic, 'good'); finish(true); }
      else if (tries >= 3) finish(false, { soft: true, tip: 'Las palabras en rojo no las he entendido. Escúchala despacio y repítela cuando puedas.' });
      else { state('Casi. Escúchala otra vez y repite.'); api.say(w.key, 300); }
    }
    function toSelf() { mode = 'self'; mic.classList.remove('on'); state('Sin reconocimiento de voz: grábate y compárate tú.'); }
    function listenSR() {
      try {
        let got = false;
        rec = new SR();
        rec.lang = 'ru-RU'; rec.interimResults = false; rec.maxAlternatives = 4;
        rec.onresult = (e) => { got = true; judge([...e.results[0]].map((a) => a.transcript)); };
        rec.onerror = (e) => { if (e.error !== 'no-speech' && e.error !== 'aborted') { got = true; toSelf(); } };
        rec.onend = () => { mic.classList.remove('on'); if (!got && alive && !done) state('No te he oído. Toca el micrófono y habla.'); };
        stopVoice();
        rec.start();
        mic.classList.add('on'); state('Te escucho…');
      } catch { toSelf(); }
    }
    const stopRec = () => { clearTimeout(stopT); if (mr && mr.state === 'recording') mr.stop(); };
    async function recordSelf() {
      if (mr && mr.state === 'recording') return stopRec();
      if (!recFail && navigator.mediaDevices?.getUserMedia && window.MediaRecorder) {
        try {
          stopVoice();
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          if (!alive) { stream.getTracks().forEach((t) => t.stop()); return; }
          const chunks = [];
          mr = new MediaRecorder(stream);
          mr.ondataavailable = (e) => chunks.push(e.data);
          mr.onstop = async () => {
            stream.getTracks().forEach((t) => t.stop());
            mic.classList.remove('on');
            if (!alive) return;
            if (myUrl) URL.revokeObjectURL(myUrl);
            myUrl = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType }));
            state('Compara: primero el modelo y luego tú.');
            await Promise.race([say(w.key), wait(4000)]);
            if (!alive) return;
            new Audio(myUrl).play().catch(() => {});
            selfBox.hidden = false;
          };
          mr.start();
          mic.classList.add('on'); state('Grabando… toca otra vez para parar.');
          stopT = setTimeout(stopRec, 7000);
          return;
        } catch { recFail = true; }
      }
      state('Dila en voz alta y decide tú si te ha salido.');
      selfBox.hidden = false;
    }
    mic.addEventListener('click', () => { if (done) return; sfx('tap'); if (mode === 'sr') { if (mic.classList.contains('on')) rec?.stop(); else listenSR(); } else recordSelf(); });
    $('.good', ex).addEventListener('click', () => { burstAt(mic, 'good'); finish(true); });
    $('.again', ex).addEventListener('click', () => { selfBox.hidden = true; state('Escucha y repite.'); api.say(w.key); });
    $('.skip', ex).addEventListener('click', () => {
      done = true; api.drop('speak');
      api.done({ skipped: true, msg: 'Los ejercicios de hablar vuelven en la próxima lección. Puedes quitarlos en tu perfil.' });
      $('.skip', ex).remove(); mic.disabled = true;
    });
    return () => {
      alive = false; clearTimeout(stopT);
      try { rec?.abort(); } catch { /* ya estaba parado */ }
      try { if (mr && mr.state === 'recording') mr.stop(); } catch { /* ya estaba parado */ }
      stream?.getTracks().forEach((t) => t.stop());
      if (myUrl) URL.revokeObjectURL(myUrl);
    };
  },
};
