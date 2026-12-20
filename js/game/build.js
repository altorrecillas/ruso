// Qué ejercicios lleva cada lección: estaciones, controles, fonética, frases, reto diario y repaso.
import { LETTERS, LETTER, confusables } from '../data/letters.js';
import { WORDS, findWord, readable, SYLLABLES } from '../data/words.js';
import { STATIONS, SECTIONS, lettersUpTo } from '../data/route.js';
import { Rng, seedFrom } from '../core/rng.js';
import { S, dueScore, knownLetters, dayKey, done } from '../core/store.js';
import { translit, vowelsIn, stressOf, plain } from '../core/text.js';
import { COURSE, A1_UNITS, sentenceTiles, tileKey } from '../data/course.js';
import { seen } from './taught.js';

const isSign = (L) => L.kind === 'signo';
const uniq = (a) => [...new Set(a)];
// las palabras del primer viaje (las del curso de ruso A1 van aparte)
const isAbc = (w) => !w.tags.includes('a1');
const ABC = () => WORDS.filter(isAbc);

// dificultad: en las primeras estaciones, 3 opciones y palabras cortas y concretas; luego, 4 opciones y de todo
let NOPT = 4;
let TIER = 2;
const tierOf = (idx) => (idx <= 1 ? 0 : idx <= 8 ? 1 : 2);

// ---------------------------------------------------------------- enseñar antes de preguntar
// Nunca se pregunta el significado de algo que no se haya presentado antes en una tarjeta (ver taught.js).
// Tarjeta de presentación: palabras o frases con cómo se leen, qué significan y su audio.
const card = (ws, kind) => ({ type: 'vocab', ws: ws.map((w) => w.id), kind });
// en controles y repasos, la pregunta de significado se reserva para las palabras que sí se han enseñado
function seat(words, kinds, can) {
  const yes = words.filter(can), rest = words.filter((w) => !can(w));
  const out = words.map((_, i) => (kinds[i % kinds.length] === 'meaning' && yes.length ? yes.shift() : null));
  rest.push(...yes);
  return out.map((w) => w || rest.shift());
}
// Red de seguridad: recorre un plan ya montado y, si aun así queda una pregunta sobre algo que no se ha presentado
// (ni otro día ni antes en el mismo plan), le pone delante su tarjeta. Si todo está bien montado no hace nada:
// tools/check_taught.mjs comprueba que «net.fixed» se queda en cero.
export const net = { fixed: 0 };
function needs(it) {
  if (it.type === 'word_meaning') return it.guess ? [] : [it.w];
  if (it.type === 'es_ru' || (it.type === 'order' && it.mode === 'es') || (it.type === 'choice' && it.kind === 'number')) return [it.w];
  if (it.type === 'wpairs') return it.ws;
  return [];
}
function enforce(items) {
  const here = new Set();
  const out = [];
  for (const it of items) {
    if (it.type === 'vocab') it.ws.forEach((id) => here.add(id));
    const miss = needs(it).filter((id) => !here.has(id) && !seen(WORDS[id]));
    if (miss.length) { net.fixed++; miss.forEach((id) => here.add(id)); out.push(card(miss.map((id) => WORDS[id]), 'catchup')); }
    out.push(it);
  }
  return out;
}
// las tarjetas, delante; las preguntas, mezcladas detrás
const cardsFirst = (items, r) => [...items.filter((it) => it.type === 'vocab'), ...r.shuffle(items.filter((it) => it.type !== 'vocab'))];

// ---------------------------------------------------------------- opciones
function letterOptions(L, pool, r, n = NOPT, { noSigns = false } = {}) {
  const ok = (u) => u !== L.u && (!noSigns || !isSign(LETTER[u]));
  const conf = r.shuffle(confusables(L.u).filter((u) => pool.has(u) && ok(u)));
  const rest = r.shuffle([...pool].filter((u) => ok(u) && !conf.includes(u)));
  const extra = r.shuffle(LETTERS.map((x) => x.u).filter((u) => ok(u) && !pool.has(u)));
  const opts = uniq([...conf.slice(0, 2), ...rest, ...conf.slice(2), ...extra]).slice(0, n - 1);
  return r.shuffle([L.u, ...opts]);
}
// sonidos (en letras españolas): con la trampa de la letra latina a la que se parece
function soundOptions(L, pool, r) {
  const sounds = new Set([L.snd]);
  if (L.trap && L.trap !== L.snd) sounds.add(L.trap);
  for (const u of r.shuffle(confusables(L.u))) if (pool.has(u) && !isSign(LETTER[u])) sounds.add(LETTER[u].snd);
  for (const u of r.shuffle([...pool])) { if (sounds.size >= NOPT) break; if (!isSign(LETTER[u])) sounds.add(LETTER[u].snd); }
  for (const x of r.shuffle(LETTERS)) { if (sounds.size >= NOPT) break; if (!isSign(x)) sounds.add(x.snd); }
  return r.shuffle([...sounds].slice(0, NOPT));
}

// cómo lo leería alguien que se fía de las letras latinas (Р = p, Н = h, В = b…)
const NAIVE = { а: 'a', в: 'b', е: 'e', к: 'k', м: 'm', н: 'h', о: 'o', р: 'p', с: 'c', т: 't', у: 'y', х: 'x', ь: 'b', п: 'n', и: 'u', я: 'r', з: '3', ч: '4', б: '6', д: 'g', г: 'r', л: 'n', ш: 'w', ц: 'u', ы: 'bl', ж: 'x', й: 'u', ф: 'o', э: 'e', ю: 'io', щ: 'w', ъ: 'b', ё: 'e' };
function naive(w) {
  const p = plain(w.src);
  let out = '';
  for (const ch of p) { const lo = ch.toLowerCase(); const r = NAIVE[lo] ?? lo; out += ch !== lo ? r.toUpperCase() : r; }
  return out;
}
// cambia una letra por otra que se confunde con ella (misma clase: vocal por vocal, consonante por consonante)
const VOW = 'аеёиоуыэюя';
function mutate(w, r, pool) {
  const p = plain(w.src), st = stressOf(w.src);
  const idx = r.shuffle([...p].map((_, i) => i));
  for (const i of idx) {
    const ch = p[i], lo = ch.toLowerCase(), up = ch.toUpperCase();
    const isV = VOW.includes(lo);
    const cands = r.shuffle(confusables(up).filter((u) => VOW.includes(u.toLowerCase()) === isV && (pool ? pool.has(u) : true) && u !== 'Ъ' && u !== 'Ь'));
    for (const u of cands) {
      const rep = ch === lo ? u.toLowerCase() : u;
      let src = p.slice(0, i) + rep + p.slice(i + 1);
      if (st >= 0) src = src.slice(0, st + 1) + "'" + src.slice(st + 1);
      const t = translit(src);
      if (t !== w.lee) return t;
    }
  }
  return null;
}
function translitOptions(w, pool, words, r) {
  const opts = new Set([w.lee]);
  const nv = naive(w);
  if (nv.toLowerCase() !== w.lee.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '') && r.next() < 0.8) opts.add(nv);
  for (let t = 0; t < 8 && opts.size < NOPT; t++) { const m = mutate(w, r, t < 4 ? pool : null); if (m) opts.add(m); }
  for (const o of r.shuffle(words)) { if (opts.size >= NOPT) break; if (o.id !== w.id && Math.abs(o.plain.length - w.plain.length) <= 2) opts.add(o.lee); }
  return r.shuffle([...opts].slice(0, NOPT));
}
function meaningOptions(w, words, r) {
  const others = r.shuffle(words.filter((o) => o.id !== w.id && o.es !== w.es && !o.phrase === !w.phrase));
  const extra = r.shuffle(ABC().filter((o) => o.id !== w.id && o.es !== w.es && !o.phrase === !w.phrase && (o.emoji || !w.emoji)));
  return r.shuffle(uniq([w.id, ...others.map((o) => o.id), ...extra.map((o) => o.id)]).slice(0, NOPT));
}
function similarWords(w, words, r, n = NOPT - 1) {
  const score = (o) => { let s = -Math.abs(o.plain.length - w.plain.length); for (const c of o.letters) if (w.letters.has(c)) s += 0.7; return s + r.next(); };
  const c = words.filter((o) => o.id !== w.id && o.plain !== w.plain).sort((a, b) => score(b) - score(a));
  const extra = r.shuffle(ABC().filter((o) => o.id !== w.id && !o.phrase === !w.phrase && !c.includes(o)));
  return r.shuffle([w.id, ...[...c, ...extra].slice(0, n).map((o) => o.id)]);
}
function tiles(w, pool, r) {
  const chars = [...plain(w.src)].filter((c) => c !== ' ');
  const n = Math.min(chars.length > 8 ? 2 : 3, TIER + 1);
  const extra = [];
  for (const c of r.shuffle(chars)) {
    for (const u of r.shuffle(confusables(c.toUpperCase()))) {
      if (extra.length >= n) break;
      if (pool.has(u) && !chars.some((x) => x.toUpperCase() === u) && !extra.includes(u.toLowerCase())) extra.push(u.toLowerCase());
    }
  }
  for (const u of r.shuffle([...pool])) { if (extra.length >= n) break; const lo = u.toLowerCase(); if (!chars.some((x) => x.toLowerCase() === lo) && !extra.includes(lo)) extra.push(lo); }
  return r.shuffle([...chars, ...extra]);
}

// ---------------------------------------------------------------- piezas
const ex = {
  intro: (L) => ({ type: 'intro', L: L.u }),
  group: (Ls) => ({ type: 'group', Ls: Ls.map((L) => L.u) }),
  listenLetter: (L, pool, r) => ({ type: 'listen_letter', L: L.u, opts: letterOptions(L, pool, r) }),
  letterSound: (L, pool, r) => (isSign(L) ? { type: 'sign', L: L.u, opts: r.shuffle(SIGN_OPTS) } : { type: 'letter_sound', L: L.u, opts: soundOptions(L, pool, r) }),
  trace: (L, cases = ['u', 'l']) => ({ type: 'trace', L: L.u, cases }),
  pairs: (Ls, r) => ({ type: 'pairs', Ls: r.shuffle(Ls.filter((L) => !isSign(L)).map((L) => L.u)).slice(0, 5) }),
  wordTranslit: (w, pool, words, r, sign) => ({ type: 'word_translit', w: w.id, opts: translitOptions(w, pool, words, r), sign }),
  wordMeaning: (w, words, r, sign) => ({ type: 'word_meaning', w: w.id, opts: meaningOptions(w, words, r), sign }),
  listenWord: (w, words, r) => ({ type: 'listen_word', w: w.id, opts: similarWords(w, words, r) }),
  build: (w, pool, r, mode) => ({ type: 'build', w: w.id, tiles: tiles(w, pool, r), mode }),
};
const SIGN_OPTS = ['soft', 'hard', 'i', 'b'];

// varias palabras distintas, mejor las que usan las letras nuevas
// al principio, palabras cortas, concretas (con dibujo) y que se parecen al español; después, más largas y abstractas
const MAXLEN = [5, 7, 9];
function pickWords(known, fresh, r, n, filter = () => true) {
  const all = ABC().filter((w) => !w.phrase && readable(w, known) && filter(w));
  const ease = (w) => w.plain.length + (w.emoji && !w.tags.includes('fn') ? 0 : 4) - (w.tags.includes('cog') ? 2 : 0) + r.next() * 3;
  const fit = (a) => {
    const ok = a.filter((w) => w.plain.length <= MAXLEN[TIER]);
    return TIER < 2 ? ok.sort((x, y) => ease(x) - ease(y)) : r.shuffle(ok);
  };
  const withNew = all.filter((w) => [...w.letters].some((c) => fresh.has(c)));
  const a = fit(withNew);
  const b = fit(all.filter((w) => !a.includes(w)));
  return [...a, ...b].slice(0, n);
}

// reparte los ejercicios de palabras entre los tipos
const KIND_RANK = { translit: 1, meaning: 2, build: 3, listen: 4, dictation: 5 };
function wordExercises(words, pool, known, r, kinds, { sorted = false, can = seen } = {}) {
  const readableAll = ABC().filter((w) => !w.phrase && readable(w, known));
  const items = [];
  // de fácil a difícil: primero leer, luego entender, escribir y, al final, oír y escribir lo que oyes
  if (sorted) { words = words.slice().sort((a, b) => a.plain.length - b.plain.length); kinds = kinds.slice(0, words.length).sort((a, b) => KIND_RANK[a] - KIND_RANK[b]); }
  words.forEach((w, i) => {
    let k = kinds[i % kinds.length];
    if (k === 'meaning' && (!w.emoji || w.tags.includes('fn')) && TIER < 2) k = 'translit'; // las palabras abstractas («так», «тот»), mejor solo leerlas al principio
    if (k === 'meaning' && !can(w)) k = 'translit'; // lo que no se ha enseñado se lee, pero no se pregunta qué significa
    if (k === 'translit') items.push(ex.wordTranslit(w, pool, readableAll, r));
    else if (k === 'meaning') items.push(ex.wordMeaning(w, readableAll, r));
    else if (k === 'listen') items.push(ex.listenWord(w, readableAll, r));
    else if (k === 'build') items.push(ex.build(w, pool, r, 'translit'));
    else if (k === 'dictation') items.push(ex.build(w, pool, r, 'listen'));
  });
  return items;
}

// ---------------------------------------------------------------- estación de letras
function lettersLesson(st, idx, r, replay) {
  const fresh = new Set(st.learn);
  const known = lettersUpTo(idx);
  const NL = st.learn.map((u) => LETTER[u]);
  const items = [];
  const amigas = NL.filter((L) => L.kind === 'amiga');
  const solo = NL.filter((L) => L.kind !== 'amiga' || amigas.length < 3);
  if (!replay) {
    if (amigas.length >= 3) {
      items.push(ex.group(amigas));
      for (const L of r.sample(amigas, 2)) items.push(ex.listenLetter(L, known, r));
      for (const L of r.sample(amigas, 2)) items.push(ex.trace(L, ['u']));
    }
    for (const L of solo) {
      items.push(ex.intro(L));
      if (!isSign(L)) items.push(ex.listenLetter(L, known, r));
      items.push(ex.trace(L, ['u', 'l']));
    }
  } else {
    for (const L of r.shuffle(NL).slice(0, 3)) if (!isSign(L)) items.push(ex.listenLetter(L, known, r));
    items.push(ex.trace(r.pick(NL), r.pick([['u'], ['l']])));
  }
  for (const L of r.shuffle(NL).slice(0, NL.length >= 4 && !replay ? 2 : 5)) items.push(ex.letterSound(L, known, r));
  const pairLetters = [...NL.filter((L) => !isSign(L)), ...r.shuffle([...known].filter((u) => !fresh.has(u)).map((u) => LETTER[u]))];
  if (pairLetters.filter((L) => !isSign(L)).length >= 4) items.push(ex.pairs(pairLetters.slice(0, 5), r));
  if (st.id === 'krasnoyarsk') for (const pair of r.sample(SYLLABLES.slice(0, 5), 2)) items.push({ type: 'syllable', pair, t: r.int(2) });
  if (st.id === 'irkutsk') items.push({ type: 'syllable', pair: ['на', 'ня'], t: 1 });
  const words = pickWords(known, fresh, r, replay ? 8 : Math.max(4, Math.min(6, 21 - items.length)));
  // las palabras de la lección se presentan antes de practicarlas (las que ya se enseñaron otro día no hace falta)
  const news = words.filter((w) => !seen(w)).slice(0, 6);
  if (news.length) items.push(card(news, 'abc'));
  const KINDS = [
    ['translit', 'meaning', 'translit', 'meaning', 'build', 'listen', 'build', 'meaning'],
    ['translit', 'meaning', 'build', 'translit', 'listen', 'dictation', 'meaning', 'build'],
    ['translit', 'meaning', 'build', 'listen', 'dictation', 'translit', 'meaning', 'dictation'],
  ][TIER];
  items.push(...wordExercises(words, known, known, r, KINDS, { sorted: true, can: (w) => seen(w) || news.includes(w) }));
  return items;
}

// ---------------------------------------------------------------- Tiumén: carteles de la calle
function reviewLesson(idx, r) {
  const known = lettersUpTo(idx);
  const signs = r.shuffle(ABC().filter((w) => w.tags.includes('sign') && readable(w, known)));
  const all = ABC().filter((w) => !w.phrase && readable(w, known));
  const isCog = (w) => w.tags.includes('cog');
  // tres carteles internacionales, que se entienden al leerlos, y dos que no se parecen al español: esos se enseñan antes
  const ask = r.shuffle([...signs.filter(isCog).slice(0, 3), ...signs.filter((w) => !isCog(w)).slice(0, 2)]);
  const read = signs.filter((w) => !ask.includes(w)).slice(0, 3);
  const news = ask.filter((w) => !isCog(w) && !seen(w));
  const items = [{ type: 'info', id: 'signs' }];
  if (news.length) items.push(card(news, 'signs'));
  ask.forEach((w) => items.push({ ...ex.wordMeaning(w, signs, r, true), ...(isCog(w) && !seen(w) ? { guess: true } : {}) }));
  read.forEach((w) => items.push(ex.wordTranslit(w, known, all, r, true)));
  const cog = r.shuffle(all.filter((w) => isCog(w) && !ask.includes(w) && !read.includes(w)));
  cog.slice(0, 2).forEach((w) => items.push(ex.build(w, known, r, 'translit')));
  cog.slice(2, 4).forEach((w) => items.push(ex.listenWord(w, all, r)));
  return items;
}

// ---------------------------------------------------------------- controles y examen final
function examLesson(idx, r, n, withPhon = false) {
  const known = lettersUpTo(idx);
  const sec = STATIONS[idx].sec;
  const secLetters = new Set(STATIONS.filter((s, i) => s.sec === sec && i <= idx).flatMap((s) => s.learn || []));
  const focus = secLetters.size ? secLetters : known;
  const focusL = r.shuffle([...focus].map((u) => LETTER[u]));
  const items = [];
  focusL.slice(0, 3).forEach((L) => items.push(ex.letterSound(L, known, r)));
  focusL.slice(3, 5).forEach((L) => { if (!isSign(L)) items.push(ex.listenLetter(L, known, r)); });
  // entran un par de palabras ya enseñadas, para poder preguntar qué significan; de las demás solo se pide leerlas y escribirlas
  const cand = pickWords(known, focus, r, 60);
  const words = r.shuffle(uniq([...cand.filter(seen).slice(0, 3), ...cand]).slice(0, n - items.length - (withPhon ? 3 : 0)));
  const KINDS = ['translit', 'meaning', 'build', 'translit', 'listen', 'dictation', 'meaning', 'translit'];
  items.push(...wordExercises(seat(words, KINDS, seen), known, known, r, KINDS));
  if (withPhon) {
    const pv = r.shuffle(ABC().filter((w) => (w.tags.includes('pv') || w.tags.includes('pc')) && !w.phrase && w.suena !== w.lee));
    pv.slice(0, 2).forEach((w) => items.push(soundsLike(w, r)));
    const fr = r.shuffle(ABC().filter((w) => w.phrase));
    const known1 = fr.find(seen);
    items.push(known1 ? ex.wordMeaning(known1, fr, r) : listenPhrase(fr[0], fr, r));
  }
  return r.shuffle(items);
}

// ---------------------------------------------------------------- fonética
const SWAP = [['p', 'b'], ['f', 'v'], ['k', 'g'], ['t', 'd'], ['sh', 'zh'], ['s', 'z'], ['a', 'o'], ['i', 'e']];
// variantes falsas de una pronunciación: una sonora por sorda (o al revés), una a por o…
function variants(s, r) {
  const out = [];
  for (const [x, y] of r.shuffle(SWAP)) {
    for (const [from, to] of [[x, y], [y, x]]) {
      const idx = [];
      for (let i = s.indexOf(from); i >= 0; i = s.indexOf(from, i + 1)) idx.push(i);
      if (idx.length) { const i = r.pick(idx); out.push(s.slice(0, i) + to + s.slice(i + from.length)); }
    }
  }
  return out;
}
function soundsLike(w, r) {
  const opts = new Set([w.suena]);
  if (w.lee !== w.suena) opts.add(w.lee);
  if (!w.phrase) {
    const p = plain(w.src), st = stressOf(w.src);
    for (const v of r.shuffle(vowelsIn(w.src).filter((i) => i !== st)).slice(0, 1)) opts.add(soundsOf(p.slice(0, v + 1) + "'" + p.slice(v + 1)));
  }
  for (const v of variants(w.suena, r)) { if (opts.size >= 4) break; opts.add(v); }
  return { type: 'sounds_like', w: w.id, opts: r.shuffle([...opts].slice(0, 4)) };
}
import { sounds as soundsOf } from '../core/text.js';

function phonVowels(r) {
  const pv = r.shuffle(ABC().filter((w) => w.tags.includes('pv') && !w.phrase && w.suena !== w.lee));
  const all = ABC().filter((w) => !w.phrase);
  const items = [{ type: 'info', id: 'akanye' }, ...pv.slice(0, 3).map((w) => soundsLike(w, r)), { type: 'info', id: 'ikanye' }];
  pv.slice(3, 6).forEach((w) => items.push(soundsLike(w, r)));
  r.shuffle(ABC().filter((w) => !w.phrase && vowelsIn(w.src).length >= 2 && vowelsIn(w.src).length <= 4 && stressOf(w.src) >= 0)).slice(0, 3)
    .forEach((w) => items.push({ type: 'stress', w: w.id }));
  pv.slice(6, 8).forEach((w) => items.push(ex.listenWord(w, all, r)));
  return items;
}
function phonConsonants(r) {
  const VOICED = 'бвгджз';
  const endsVoiced = (w) => VOICED.includes(w.plain.slice(-1).toLowerCase());
  const fin = r.shuffle(ABC().filter((w) => !w.phrase && endsVoiced(w) && w.plain.length <= 7));
  const pc = r.shuffle(ABC().filter((w) => w.tags.includes('pc') && !w.phrase && w.suena !== w.lee));
  const all = ABC().filter((w) => !w.phrase);
  const used = new Set();
  const take = (list, n) => { const out = list.filter((w) => !used.has(w.id)).slice(0, n); out.forEach((w) => used.add(w.id)); return out; };
  const items = [{ type: 'info', id: 'devoice' }];
  take(fin, 3).forEach((w) => items.push({ type: 'last_sound', w: w.id }));
  take(pc.filter(endsVoiced), 2).forEach((w) => items.push(soundsLike(w, r)));
  items.push({ type: 'info', id: 'assim' });
  take(pc.filter((w) => !endsVoiced(w)), 3).forEach((w) => items.push(soundsLike(w, r)));
  items.push({ type: 'info', id: 'soft' });
  items.push({ type: 'syllable', pair: r.pick(SYLLABLES), t: r.int(2) });
  take(pc, 2).forEach((w) => items.push(ex.listenWord(w, all, r)));
  return items;
}
const listenPhrase = (w, among, r) => ({ type: 'listen_word', w: w.id, opts: r.shuffle([w.id, ...r.sample(among.filter((o) => o.id !== w.id), 3).map((o) => o.id)]) });
function phrasesLesson(r) {
  const fr = ABC().filter((w) => w.phrase);
  const first = ['привет', 'спасибо', 'пожалуйста', 'до свидания'].map((p) => findWord(p));
  // ocho frases por visita: las cuatro imprescindibles y cuatro más, que cambian al repetir la estación
  const groups = [first, r.shuffle(fr.filter((w) => !first.includes(w))).slice(0, 4)];
  const items = [{ type: 'info', id: 'phrases' }];
  for (const g of groups) {
    const news = g.filter((w) => !seen(w));
    if (news.length) items.push(card(news, 'phrases'));
    r.shuffle(g).slice(0, 3).forEach((w) => items.push(ex.wordMeaning(w, fr, r)));
  }
  const mine = groups.flat();
  r.shuffle(mine).slice(0, 3).forEach((w) => items.push(listenPhrase(w, mine, r)));
  first.filter((w) => w.suena !== w.lee).slice(0, 2).forEach((w) => items.push(soundsLike(w, r)));
  const known = lettersUpTo(STATIONS.length);
  ['да', 'нет', 'привет', 'пока'].map(findWord).slice(0, 2).forEach((w) => items.push(ex.build(w, known, r, 'listen')));
  return items;
}

// ---------------------------------------------------------------- planes

// ---------------------------------------------------------------- segundo viaje: ruso A1
const ALL = new Set(LETTERS.map((L) => L.u));
const uniqW = (a) => [...new Map(a.map((w) => [w.id, w])).values()];
let UL = A1_UNITS; // las lecciones entre las que se buscan repasos y opciones falsas (el curso, o un módulo aparte)
function a1Range(from, to) {
  const ids = UL.slice(Math.max(0, from), to + 1);
  return {
    ids,
    words: uniqW(ids.flatMap((u) => COURSE[u].words.map((x) => WORDS[x.id]))),
    nouns: ids.flatMap((u) => COURSE[u].words.filter((x) => x.g).map((x) => ({ w: WORDS[x.id], g: x.g }))),
    sents: uniqW(ids.flatMap((u) => COURSE[u].say.map((i) => WORDS[i]))),
    fills: ids.flatMap((u) => COURSE[u].fill),
    orders: ids.flatMap((u) => COURSE[u].order),
  };
}
// las opciones falsas salen solo de lo ya visto: hasta la lección A1_MAX
let A1_MAX = A1_UNITS.length - 1;
const ALL_A1 = () => a1Range(0, Math.min(A1_MAX, UL.length - 1));
// el vocabulario de las lecciones («términos», aunque tengan varias palabras: «до свида́ния», «ло́жная трево́га») frente a las frases
let TERMS = null, TERMS_N = -1;
function isTerm(w) {
  const n = Object.keys(COURSE).length;
  if (n !== TERMS_N) { TERMS = new Set(Object.values(COURSE).flatMap((U) => U.words.map((x) => x.id))); TERMS_N = n; }
  return TERMS.has(w.id);
}
// opciones del mismo tipo (término con términos, frase con frases): primero las de la misma lección
function a1Opts(w, near, r, n = 4) {
  const t = isTerm(w);
  const same = (o) => o.id !== w.id && o.es !== w.es && isTerm(o) === t;
  const far = t ? ALL_A1().words : ALL_A1().sents;
  return r.shuffle(uniq([w.id, ...r.shuffle(near.filter(same)).map((o) => o.id), ...r.shuffle(far.filter(same)).map((o) => o.id)]).slice(0, n));
}
function a1Similar(w, near, r, n = 3) {
  const t = isTerm(w);
  const far = t ? ALL_A1().words : ALL_A1().sents;
  const score = (o) => { let k = -Math.abs(o.plain.length - w.plain.length) * 0.5; for (const c of o.letters) if (w.letters.has(c)) k += 0.6; return k + r.next() * 2; };
  const c = uniqW([...near, ...far]).filter((o) => o.id !== w.id && isTerm(o) === t).sort((a, b) => score(b) - score(a));
  return r.shuffle([w.id, ...c.slice(0, n).map((o) => o.id)]);
}
const GNAME = { m: 'masculino', f: 'femenino', n: 'neutro' };
const GPRON = { m: 'он', f: "она'", n: "оно'" };
export function genderTip(w, g) {
  const last = w.plain.slice(-1).toLowerCase(), src = w.src;
  if (last === 'ь') return `Las que acaban en <b>-ь</b> pueden ser masculinas o femeninas: hay que aprenderlas. <b class="cy">${src}</b> es ${GNAME[g]}: <b class="cy">${GPRON[g]}</b>.`;
  if (g === 'm' && 'ая'.includes(last)) return `<b class="cy">${src}</b> acaba en -${last}, pero es un hombre: masculino, <b class="cy">он</b>.`;
  if (g === 'm' && 'еоё'.includes(last)) return `¡Excepción! <b class="cy">${src}</b> es masculino aunque acabe en -${last}.`;
  const why = { m: 'acaba en consonante', f: `acaba en -${last}`, n: `acaba en -${last}` }[g];
  return `<b class="cy">${src}</b> ${why}: ${GNAME[g]}, <b class="cy">${GPRON[g]}</b>.`;
}
const a1 = {
  // long: se pinta como frase (lista) y no como palabra (rejilla)
  meaning: (w, near, r) => ({ type: 'word_meaning', w: w.id, opts: a1Opts(w, near, r), a1: true, long: !isTerm(w) }),
  esRu: (w, near, r) => ({ type: 'es_ru', w: w.id, opts: a1Opts(w, near, r), long: !isTerm(w) }),
  listen: (w, near, r) => ({ type: 'listen_word', w: w.id, opts: a1Similar(w, near, r), long: !isTerm(w) }),
  pairs: (ws, r) => ({ type: 'wpairs', ws: r.shuffle(ws).slice(0, 5).map((w) => w.id) }),
  fill: (f, r) => ({ type: 'choice', kind: 'fill', w: f.w, text: f.text, opts: r.shuffle(f.opts), a: f.a, tip: f.tip }),
  gender: ({ w, g }) => ({ type: 'choice', kind: 'gender', w: w.id, opts: ['m', 'f', 'n'], a: g, tip: genderTip(w, g) }),
  order: (o, r, mode = 'es') => {
    const tiles = sentenceTiles(WORDS[o.w].src).map((t, i) => (i === 0 ? t[0].toLowerCase() + t.slice(1) : t));
    return { type: 'order', w: o.w, mode, tiles: r.shuffle([...tiles, ...o.extra]), alts: o.alts };
  },
  dictation: (w, r) => ({ type: 'build', w: w.id, tiles: tiles(w, ALL, r), mode: 'listen' }),
  speak: (w) => ({ type: 'speak', w: w.id }),
  dialog: (u) => ({ type: 'dialog', u }),
};
// lo que más falla o hace más que no ves, primero
const due = (w) => dueScore(S.W[w.plain.toLowerCase()]);
const byDue = (a, r) => a.slice().sort((x, y) => due(WORDS[y.w ?? y.id]) - due(WORDS[x.w ?? x.id]) + (r.next() - 0.5) * 2);

const canSpeak = () => S.set.speak !== false;
const sayable = (w, max = 5) => { const n = sentenceTiles(w.src).length; return n >= 2 && n <= max; };
const chunks = (a, max) => { const n = Math.ceil(a.length / max); return Array.from({ length: n }, (_, c) => a.slice(Math.round((c * a.length) / n), Math.round(((c + 1) * a.length) / n))); };
function a1Lesson(st, r, replay) {
  const U = COURSE[st.id], ui = UL.indexOf(st.id);
  A1_MAX = ui;
  // todo el vocabulario de la lección, también lo que tiene varias palabras («до свида́ния», «ло́жная трево́га»)
  const vocab = U.words.map((x) => WORDS[x.id]);
  const vcard = (ws) => ({ type: 'vocab', ws: ws.map((w) => w.id), gs: ws.map((w) => U.words.find((x) => x.id === w.id).g) });
  const items = [];
  if (!replay) {
    if (U.notes[0]) items.push({ type: 'note', u: st.id, n: 0 });
    // palabras nuevas en tandas de 5 o 6: se presentan y enseguida se practican
    chunks(vocab, 6).forEach((ch, c) => {
      items.push(vcard(ch));
      const [a, b] = r.shuffle(ch);
      items.push(a1.meaning(a, vocab, r));
      if (b && c < 2) items.push(a1.esRu(b, vocab, r));
    });
  } else {
    // al repetir no se vuelven a presentar… salvo las que nunca llegaron a salir en una tarjeta
    chunks(vocab.filter((w) => !seen(w)), 6).forEach((ch) => items.push(vcard(ch)));
    const sm = r.shuffle(vocab).slice(0, 5);
    sm.slice(0, 3).forEach((w) => items.push(a1.meaning(w, vocab, r)));
    sm.slice(3).forEach((w) => items.push(a1.esRu(w, vocab, r)));
  }
  items.push(a1.pairs(vocab, r));
  r.shuffle(vocab).slice(0, replay ? 2 : 1).forEach((w) => items.push(a1.listen(w, vocab, r)));
  if (U.gender) r.shuffle(U.words.filter((x) => x.g)).slice(0, 2).forEach((x) => items.push(a1.gender({ w: WORDS[x.id], g: x.g })));
  const nums = vocab.filter((w) => /\(\d+\)/.test(w.es));
  if (nums.length >= 4) {
    for (const w of r.shuffle(nums).slice(0, 3)) {
      const d = (x) => x.es.match(/\((\d+)\)/)[1];
      const opts = r.shuffle([d(w), ...r.shuffle(nums.filter((o) => o !== w)).slice(0, 3).map(d)]);
      items.push({ type: 'choice', kind: 'number', w: w.id, opts, a: d(w) });
    }
  }
  if (!replay) U.notes.slice(1).forEach((_, k) => items.push({ type: 'note', u: st.id, n: k + 1 }));
  // las frases de la lección también se presentan antes de preguntarlas: en tandas, con una pregunta después de cada una
  const sents = U.say.map((i) => WORDS[i]);
  const phrases = uniqW([...sents, ...U.order.map((o) => WORDS[o.w])]);
  const mixed = r.shuffle(sents);
  if (!replay) {
    chunks(phrases, 5).forEach((ch, c) => {
      items.push(card(ch, 'phrases'));
      const own = r.shuffle(ch.filter((w) => sents.includes(w)));
      if (own[0]) items.push(c % 2 ? a1.listen(own[0], sents, r) : a1.meaning(own[0], sents, r));
    });
    if (phrases.length <= 5) items.push(a1.listen(mixed.find((w) => !items.some((it) => it.w === w.id && it.type === 'word_meaning')) || mixed[0], sents, r));
  } else {
    chunks(phrases.filter((w) => !seen(w)), 5).forEach((ch) => items.push(card(ch, 'phrases')));
    items.push(a1.meaning(mixed[0], sents, r));
    items.push(a1.listen(mixed[1] || mixed[0], sents, r));
  }
  (replay ? r.shuffle(U.fill) : U.fill).slice(0, 4).forEach((f) => items.push(a1.fill(f, r)));
  // hablar: decir en voz alta un par de frases cortas
  if (canSpeak()) mixed.filter(sayable).slice(2, replay ? 3 : 4).forEach((w) => items.push(a1.speak(w)));
  const ords = replay ? r.shuffle(U.order) : U.order;
  if (ords[0]) items.push(a1.order(ords[0], r, 'es'));
  if (ords[1]) items.push(a1.order(ords[1], r, 'listen'));
  // entender: una conversación a dos voces
  if (U.dialog) items.push(a1.dialog(st.id));
  const short = r.shuffle(vocab.filter((w) => w.plain.length <= 7 && !/\s|-/.test(w.plain)));
  if (short[0]) items.push(a1.dictation(short[0], r));
  // un poco de repaso de las lecciones anteriores
  if (ui > 0) {
    const prev = a1Range(0, ui - 1);
    const f = byDue(prev.fills, r).slice(0, replay ? 2 : 1);
    f.forEach((x) => items.push(a1.fill(x, r)));
  }
  return items;
}

// controles del segundo viaje y examen final (como el ТРКИ: gramática, lectura, comprensión auditiva y escritura)
function a1Exam(st, idx, r, final) {
  const before = STATIONS.slice(0, idx).filter((s) => s.type === 'a1').map((s) => A1_UNITS.indexOf(s.id));
  const lastCtl = STATIONS.slice(0, idx).map((s, i) => (s.type === 'a1control' || s.type === 'a1final' ? i : -1)).filter((i) => i >= 0).pop();
  const last = Math.max(...before), lvl = COURSE[A1_UNITS[last]].lvl;
  // el control repasa desde el control anterior; el examen final, todo su nivel
  const fromU = final ? A1_UNITS.findIndex((u) => COURSE[u].lvl === lvl) : lastCtl == null ? 0 : STATIONS.slice(0, lastCtl).filter((s) => s.type === 'a1').length;
  const P = a1Range(Math.min(fromU, last), last);
  A1_MAX = last;
  const items = [];
  const sec = (title) => final && items.push({ type: 'info', id: 'a1sec', title });
  if (final) items.push({ type: 'info', id: 'a1final', lvl });
  sec('Gramática y vocabulario');
  const fills = r.shuffle(P.fills), nFill = final ? 6 : 5;
  fills.slice(0, nFill).forEach((f) => items.push(a1.fill(f, r)));
  // solo entra lo que se ha enseñado en una tarjeta; lo demás se pide oírlo o completarlo (con la traducción delante)
  r.shuffle(P.words.filter(seen)).slice(0, 2).forEach((w) => items.push(a1.esRu(w, P.words, r)));
  if (P.nouns.length) items.push(a1.gender(r.pick(P.nouns)));
  sec('Lectura');
  const nRead = final ? 3 : 2;
  const read = r.shuffle(P.sents.filter(seen)).slice(0, nRead);
  read.forEach((w) => items.push(a1.meaning(w, P.sents, r)));
  fills.slice(nFill, nFill + nRead - read.length).forEach((f) => items.push(a1.fill(f, r)));
  sec('Comprensión auditiva');
  r.shuffle(P.sents).slice(0, 2).forEach((w) => items.push(a1.listen(w, P.sents, r)));
  const dlg = r.shuffle(P.ids.filter((u) => COURSE[u].dialog));
  if (dlg[0]) items.push(a1.dialog(dlg[0]));
  sec('Escritura');
  r.shuffle(P.orders).slice(0, final ? 3 : 2).forEach((o, i) => items.push(a1.order(o, r, i % 2 || !seen(WORDS[o.w]) ? 'listen' : 'es')));
  return final ? items : r.shuffle(items);
}
// lo aprendido en el segundo viaje, para el reto diario y el repaso
function a1Practice(r, n) {
  const doneU = A1_UNITS.filter((u) => done(u));
  if (!doneU.length) return [];
  A1_MAX = A1_UNITS.indexOf(doneU[doneU.length - 1]);
  const P = a1Range(0, A1_MAX);
  const out = [];
  byDue(P.fills, r).slice(0, 2).forEach((f) => out.push(a1.fill(f, r)));
  byDue(P.words.filter(seen), r).slice(0, 2).forEach((w, i) => out.push(i ? a1.esRu(w, P.words, r) : a1.meaning(w, P.words, r)));
  const known1 = byDue(P.sents.filter(seen), r)[0];
  if (known1) out.push(a1.meaning(known1, P.sents, r));
  const hear = byDue(P.sents.filter((w) => w !== known1), r)[0];
  if (hear) out.push(a1.listen(hear, P.sents, r));
  return out.slice(0, n);
}

// ---------------------------------------------------------------- módulos aparte (central de alarmas)
// una lección de un módulo: el mismo motor del curso, pero las opciones falsas y el repaso salen solo de ese módulo
export function extraPlan(id, ids, { replay = false, title = '', sub = '' } = {}) {
  const r = new Rng();
  let items = [];
  UL = ids;
  try { items = a1Lesson({ id }, r, replay); } finally { UL = A1_UNITS; A1_MAX = A1_UNITS.length - 1; }
  return { kind: 'extra', id, title, sub, items: enforce(items.filter(Boolean)), lives: 0, mode: 'lesson', replay };
}
// una llamada simulada: primero la escuchas entera; luego te toca hacer de operador (elegir qué dices y decirlo)
export function callPlan(call, calls) {
  const r = new Rng();
  const mine = call.lines.map((l, i) => ({ l, i })).filter(({ l }) => l.who === call.op);
  const others = [...new Map(calls.flatMap((c) => c.lines.filter((l) => l.who === c.op)).map((l) => [l.ru, l])).values()];
  const pick = (mine.length > 4 ? r.shuffle(mine).slice(0, 4) : mine).sort((a, b) => a.i - b.i);
  const items = [{ type: 'dialog', d: call }];
  for (const { l, i } of pick) {
    const wrong = r.shuffle(others.filter((o) => o.ru !== l.ru && o.es !== l.es)).slice(0, 2);
    items.push({ type: 'reply', d: call, i, w: l.w, opts: r.shuffle([l, ...wrong].map((o) => ({ ru: o.ru, es: o.es }))) });
  }
  if (canSpeak()) pick.filter(({ l }) => sayable(WORDS[l.w], 7)).slice(0, 3).forEach(({ l }) => items.push({ type: 'speak', w: l.w, key: l.key || `${l.who === 'B' ? 'f_' : ''}${WORDS[l.w].key}` }));
  return { kind: 'extra', id: call.id, title: call.title, sub: 'Llamada simulada', items, lives: 0, mode: 'lesson', call: true };
}

export function stationPlan(id, { replay = false, seed } = {}) {
  const idx = STATIONS.findIndex((s) => s.id === id);
  const st = STATIONS[idx];
  const r = new Rng(seed ?? undefined);
  let items, lives = 0, mode = 'lesson';
  TIER = st.type === 'letters' ? tierOf(idx) : 2;
  NOPT = TIER === 0 ? 3 : 4;
  switch (st.type) {
    case 'letters': items = lettersLesson(st, idx, r, replay); break;
    case 'review': items = reviewLesson(idx, r); break;
    case 'control': items = examLesson(idx, r, 14); lives = 3; mode = 'exam'; break;
    case 'phon-v': items = phonVowels(r); break;
    case 'phon-c': items = phonConsonants(r); break;
    case 'phrases': items = phrasesLesson(r); break;
    case 'final': items = examLesson(idx, r, 18, true); lives = 3; mode = 'exam'; break;
    case 'a1': items = a1Lesson(st, r, replay); break;
    case 'a1control': items = a1Exam(st, idx, r, false); lives = 3; mode = 'exam'; break;
    case 'a1final': items = a1Exam(st, idx, r, true); lives = 3; mode = 'exam'; break;
    default: items = [];
  }
  NOPT = 4; TIER = 2;
  return { kind: 'station', id, idx, title: st.title, items: enforce(items.filter(Boolean)), lives, mode, replay };
}

// letras que el jugador ya maneja (si no ha empezado, las de Moscú)
function poolLetters() { const k = knownLetters(); return k.size ? k : new Set(STATIONS[0].learn); }

// reto del día: igual para todo el día, rápido, solo respuestas de un toque
export function dailyPlan() {
  const key = dayKey();
  const r = new Rng(seedFrom('reto' + key));
  const known = poolLetters();
  const Ls = [...known].map((u) => LETTER[u]).sort((a, b) => dueScore(S.L[b.u]) - dueScore(S.L[a.u]) + (r.next() - 0.5) * 3);
  const words = r.shuffle(ABC().filter((w) => !w.phrase && readable(w, known))).sort((a, b) => dueScore(S.W[b.plain.toLowerCase()]) - dueScore(S.W[a.plain.toLowerCase()]) + (r.next() - 0.5) * 4);
  const items = [];
  Ls.filter((L) => !isSign(L)).slice(0, 3).forEach((L) => items.push(ex.letterSound(L, known, r)));
  Ls.filter((L) => !isSign(L)).slice(3, 5).forEach((L) => items.push(ex.listenLetter(L, known, r)));
  // el significado, solo de palabras ya enseñadas; leer y oír, de cualquiera que ya se pueda leer
  const mean = words.filter(seen).slice(0, 3);
  mean.forEach((w) => items.push(ex.wordMeaning(w, words, r)));
  words.filter((w) => !mean.includes(w)).slice(0, 7 - mean.length).forEach((w, i) => items.push(i % 2 ? ex.listenWord(w, words, r) : ex.wordTranslit(w, known, words, r)));
  // si ya vas por el segundo viaje, la mitad del reto es ruso A1
  const ru1 = a1Practice(r, 6);
  const mix = ru1.length ? [...r.shuffle(items).slice(0, 12 - ru1.length), ...ru1] : items;
  return { kind: 'daily', id: 'daily', title: 'Reto del día', items: enforce(r.shuffle(mix).slice(0, 12)), lives: 0, mode: 'daily', time: 90 };
}

// repaso: lo que menos dominas o hace más que no ves
export function reviewPlan() {
  const r = new Rng();
  const known = poolLetters();
  const Ls = [...known].map((u) => LETTER[u]).sort((a, b) => dueScore(S.L[b.u]) - dueScore(S.L[a.u]));
  // se repasa lo que ya ha salido alguna vez (lo nuevo llega con las estaciones), y lo que más lo pide, primero
  const byNeed = (a) => a.sort((x, y) => dueScore(S.W[y.plain.toLowerCase()]) - dueScore(S.W[x.plain.toLowerCase()]) + (r.next() - 0.5));
  const readableW = ABC().filter((w) => !w.phrase && readable(w, known));
  const met = byNeed(readableW.filter((w) => seen(w) || S.W[w.plain.toLowerCase()]));
  const words = [...met, ...r.shuffle(readableW.filter((w) => !met.includes(w)))].slice(0, 6);
  const items = [];
  Ls.slice(0, 4).forEach((L) => items.push(ex.letterSound(L, known, r)));
  Ls.filter((L) => !isSign(L)).slice(0, 2).forEach((L) => items.push(ex.listenLetter(L, known, r)));
  items.push(ex.trace(Ls[0], [r.pick(['u', 'l'])]));
  const ru1 = a1Practice(r, 6);
  const lettersPart = ru1.length ? r.shuffle(items).slice(0, 4) : items;
  // palabras que has leído pero que nadie te había presentado: van primero en una tarjeta, y entonces sí se preguntan
  const news = words.filter((w) => !seen(w)).slice(0, 4);
  const KINDS = ['translit', 'build', 'meaning', 'listen', 'dictation', 'translit'];
  const can = (w) => seen(w) || news.includes(w);
  const wordPart = wordExercises(seat(words, KINDS, can), known, known, r, KINDS, { can }).slice(0, ru1.length ? 3 : 6);
  const shownNow = news.filter((w) => wordPart.some((it) => it.w === w.id));
  const all = [...(shownNow.length ? [card(shownNow, 'catchup')] : []), ...lettersPart, ...wordPart, ...ru1];
  return { kind: 'review', id: 'review', title: 'Repaso inteligente', items: enforce(cardsFirst(all, r)), lives: 0, mode: 'lesson' };
}

// «Frases contrarreloj»: las frases para montar de las lecciones hechas que ya se han presentado en una tarjeta
export function sentencePool() {
  return A1_UNITS.filter((u) => done(u)).flatMap((u) => COURSE[u].order).filter((o) => seen(WORDS[o.w]));
}

// preguntas sueltas para el minijuego «Exprés»
export function quickQuestion(r, known = poolLetters()) {
  const words = ABC().filter((w) => !w.phrase && readable(w, known));
  // el significado, solo de palabras ya enseñadas; si aún no hay bastantes, todo es leer
  const taughtW = words.filter(seen);
  if (taughtW.length >= 4 && r.next() < 0.45) return ex.wordMeaning(r.pick(taughtW), words, r);
  return ex.wordTranslit(r.pick(words), known, words, r);
}
export { poolLetters, SECTIONS };
