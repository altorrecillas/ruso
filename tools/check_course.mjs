// Comprueba los datos del curso (A1, A2 y diálogos): acentos, mezcla de alfabetos, frases para ordenar, opciones…
// Uso: node tools/check_course.mjs
import { WORDS } from '../js/data/words.js';
import { COURSE, UNITS, sentenceTiles, tileKey } from '../js/data/course.js';
import { A2 } from '../js/data/course_a2.js';

const ALARM_MODE = process.argv[2] === 'alarm';
let X = null;
if (ALARM_MODE) X = await import('../js/data/extras.js');

const errs = [];
const E = (u, m) => errs.push(`[${u}] ${m}`);
const VOW = /[аеёиоуыэюяАЕЁИОУЫЭЮЯ]/g;
// cada palabra rusa de dos o más sílabas necesita su acento (apóstrofo tras la vocal tónica) o una ё
function stress(u, src) {
  if (/[A-Za-z]/.test(src.replace(/<[^>]+>/g, ''))) E(u, `letras latinas en «${src}»`);
  for (const w of src.split(/[^А-Яа-яЁё'-]+/).filter(Boolean)) for (const part of w.split('-')) {
    const n = (part.match(VOW) || []).length;
    const marks = (part.match(/'/g) || []).length + (/[ёЁ]/.test(part) ? 1 : 0);
    if (n >= 2 && marks === 0) E(u, `falta el acento en «${part}» («${src}»)`);
    if ((part.match(/'/g) || []).length > 1) E(u, `dos acentos en «${part}» («${src}»)`);
    if (/'/.test(part) && !/[аеёиоуыэюяАЕЁИОУЫЭЮЯ]'/.test(part)) E(u, `acento que no va tras una vocal en «${part}»`);
  }
}
const seen = new Map();
const LIST = ALARM_MODE ? X.ALARM_UNITS.map((u) => u.id) : UNITS;
for (const id of LIST) {
  const U = COURSE[id];
  if (U.words.length < 8) E(id, `solo ${U.words.length} palabras`);
  if (U.say.length < 6) E(id, `solo ${U.say.length} frases`);
  if (U.fill.length < 5) E(id, `solo ${U.fill.length} huecos`);
  if (U.order.length < 3) E(id, `solo ${U.order.length} frases para ordenar`);
  if (!U.notes.length) E(id, 'sin explicaciones');
  for (const x of U.words) {
    const w = WORDS[x.id]; stress(id, w.src);
    if (!w.es) E(id, `sin traducción: ${w.src}`);
    if (!ALARM_MODE && seen.has(w.id) && seen.get(w.id) !== id) E(id, `«${w.src}» ya se enseñó en ${seen.get(w.id)}`);
    seen.set(w.id, id);
  }
  for (const i of U.say) { const w = WORDS[i]; stress(id, w.src); if (!w.es) E(id, `frase sin traducción: ${w.src}`); }
  for (const f of U.fill) {
    const w = WORDS[f.w]; stress(id, w.src); f.opts.forEach((o) => stress(id, o));
    if (f.opts.length < 2) E(id, `hueco con una sola opción: ${f.text}`);
    if (new Set(f.opts.map((o) => o.replace(/'/g, ''))).size !== f.opts.length) E(id, `opciones repetidas: ${f.text}`);
    if (!w.es) E(id, `hueco sin traducción: ${f.text}`);
    if (!f.tip) E(id, `hueco sin explicación: ${f.text}`);
  }
  for (const o of U.order) {
    const w = WORDS[o.w]; stress(id, w.src);
    if (!w.es) E(id, `la frase para ordenar «${w.src}» tiene que estar también en say (con su traducción)`);
    const t = sentenceTiles(w.src).map(tileKey);
    if (t.length < 3 || t.length > 7) E(id, `frase para ordenar de ${t.length} palabras: ${w.src}`);
    if (!o.extra.length) E(id, `frase para ordenar sin palabras trampa: ${w.src}`);
    for (const x of o.extra) { if (t.includes(tileKey(x))) E(id, `la trampa «${x}» está en la frase: ${w.src}`); if (/'/.test(x) === false && (x.match(VOW) || []).length >= 2) E(id, `falta el acento en la trampa «${x}»`); }
    for (const a of o.alts) if (sentenceTiles(a).map(tileKey).sort().join() !== [...t].sort().join()) E(id, `orden alternativo con otras palabras: ${a}`);
  }
  for (const n of U.notes) for (const m of n.p.matchAll(/\{([^|}]+)\|([^}]*)\}/g)) { stress(id, m[1]); if (!m[2]) E(id, `botón sin traducción: ${m[1]}`); }
  if (!U.dialog) E(id, 'sin diálogo');
  else {
    const D = U.dialog;
    if (!D.title) E(id, 'diálogo sin título (#)');
    if (D.names.length !== 2 || !D.names[0] || !D.names[1]) E(id, 'diálogo sin los dos nombres (@ A, B)');
    if (D.lines.length < 4 || D.lines.length > 8) E(id, `diálogo de ${D.lines.length} líneas (de 4 a 8)`);
    if (!D.lines.some((l) => l.who === 'A') || !D.lines.some((l) => l.who === 'B')) E(id, 'el diálogo necesita las dos voces');
    for (const l of D.lines) { stress(id, l.ru); if (!l.es) E(id, `línea de diálogo sin traducción: ${l.ru}`); if (l.ru.length > 60) E(id, `línea de diálogo muy larga: ${l.ru}`); }
    D.names.forEach((n) => stress(id, n));
    if (D.qs.length < 2) E(id, 'el diálogo necesita 2 preguntas (?)');
    for (const q of D.qs) if (q.opts.length !== 3 || new Set(q.opts).size !== 3) E(id, `pregunta con opciones mal: ${q.q}`);
  }
}
if (!ALARM_MODE) for (const u of A2) for (const k of ['ru', 'es', 'title', 'km', 'disc', 'fact']) if (u.st?.[k] == null || u.st[k] === '') E(u.id, `falta st.${k}`);
if (ALARM_MODE) {
  if (X.ALARM_UNITS.length < 6) E('alarm', `solo ${X.ALARM_UNITS.length} lecciones (6)`);
  for (const u of X.ALARM_UNITS) { if (!u.title || !u.sub || !u.emoji) E(u.id, 'falta title, sub o emoji'); if (!/^al_/.test(u.id)) E(u.id, 'el id tiene que empezar por al_'); }
  if (X.ALARM_BOOK.length < 7) E('book', `solo ${X.ALARM_BOOK.length} secciones del guion (7 o más)`);
  for (const sec of X.ALARM_BOOK) {
    if (!sec.t || !['op', 'cl'].includes(sec.who)) E('book', `sección sin título o sin who (op / cl): ${sec.t}`);
    if (sec.items.length < 6) E('book', `«${sec.t}»: solo ${sec.items.length} frases`);
    for (const w of sec.items) { stress('book', w.src); if (!w.es) E('book', `frase sin traducción: ${w.src}`); if (w.src.length > 70) E('book', `frase muy larga: ${w.src}`); }
  }
  if (X.ALARM_CALLS.length < 8) E('calls', `solo ${X.ALARM_CALLS.length} llamadas (8)`);
  for (const D of X.ALARM_CALLS) {
    if (!D.title) E(D.id, 'llamada sin título');
    if (D.names.length !== 2 || !D.names[0] || !D.names[1]) E(D.id, 'faltan los dos nombres (@ A, B)');
    if (D.lines.length < 6 || D.lines.length > 10) E(D.id, `llamada de ${D.lines.length} líneas (de 6 a 10)`);
    for (const l of D.lines) { stress(D.id, l.ru); if (!l.es) E(D.id, `línea sin traducción: ${l.ru}`); if (l.ru.length > 70) E(D.id, `línea muy larga: ${l.ru}`); }
    D.names.forEach((n) => stress(D.id, n));
    if (D.qs.length < 2) E(D.id, 'la llamada necesita 2 preguntas (?)');
    for (const q of D.qs) if (q.opts.length !== 3 || new Set(q.opts).size !== 3) E(D.id, `pregunta con opciones mal: ${q.q}`);
  }
}
const a2 = UNITS.filter((id) => COURSE[id].lvl === 'a2');
console.log(ALARM_MODE ? `Central de alarmas: ${X.ALARM_UNITS.length} lecciones, ${X.ALARM_BOOK.reduce((n, s) => n + s.items.length, 0)} frases de guion, ${X.ALARM_CALLS.length} llamadas`
  : `${UNITS.length} lecciones (${a2.length} de A2), ${WORDS.length} palabras y frases, ${UNITS.filter((id) => COURSE[id].dialog).length} diálogos`);
if (errs.length) { console.log(errs.join('\n')); console.log(`\n${errs.length} cosas por arreglar`); process.exit(1); }
console.log('Todo bien.');
