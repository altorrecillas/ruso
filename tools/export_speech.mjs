// Lista de todo lo que el juego pronuncia → tools/speech.json (la usa tools/make_audio.py para generar assets/audio/*.mp3).
// Cada clip lleva su texto con el acento marcado, qué tipo de cosa es (letra, palabra, frase…) y qué voz lo dice:
//   m  la voz principal (hombre): letras, palabras, frases y la persona A de los diálogos
//   f  la voz de mujer: la persona B de los diálogos y de las llamadas
//   p0, p1, p2  las voces de «Oído fino»: cada palabra de un par mínimo se graba con varias voces distintas
// Uso: node tools/export_speech.mjs
import { writeFileSync } from 'node:fs';
import { LETTERS } from '../js/data/letters.js';
import { WORDS, SYLLABLES, syllableKey } from '../js/data/words.js';
import { COURSE } from '../js/data/course.js'; // el curso de ruso añade sus palabras y frases a WORDS
import { ALARM_CALLS } from '../js/data/extras.js'; // y el apartado de centrales de alarma, las suyas
import { CONTRASTS, PAIR_VOICES, pairKey } from '../js/data/pairs.js';
import { STATIONS, SECTIONS, RANKS } from '../js/data/route.js';
import { PRAISE, OOPS } from '../js/data/praise.js';
import { accented, audioKey } from '../js/core/text.js';

const out = new Map();
const add = (key, text, kind, voice = 'm') => {
  const t = accented(text);
  // la misma palabra con y sin signos («пра́вильно» y «Пра́вильно!») comparte clip: se queda la primera
  const bare = (x) => x.toLowerCase().replace(/[^а-яё\u0301]/g, '');
  if (out.has(key)) {
    if (bare(out.get(key).text) !== bare(t)) throw new Error(`Clave repetida con textos distintos: ${key} → «${out.get(key).text}» / «${t}»`);
    return;
  }
  out.set(key, { key, text: t, kind, voice });
};
LETTERS.forEach((L, i) => add(`L_${i}`, L.say, 'letter'));
// las frases que solo dice la voz de mujer (fv) no necesitan la versión de hombre
for (const w of WORDS) if (!w.tags.includes('fv')) add(w.key, w.src, w.phrase ? 'phrase' : 'word');
for (const pair of SYLLABLES) for (const s of pair) add(syllableKey(s), s, 'syllable');
for (const s of STATIONS) if (s.ru) add(audioKey(s.ru), s.ru, 'word');
for (const s of SECTIONS) add(audioKey(s.ru), s.ru, 'phrase');
for (const r of RANKS) add(audioKey(r.ru), r.ru, 'phrase');
for (const p of [...PRAISE, ...OOPS]) add(audioKey(p.ru), p.ru, 'phrase');

// diálogos y llamadas a dos voces: A es la voz de hombre; B, la de mujer (clave f_…)
const dialogs = [...Object.values(COURSE).map((u) => u.dialog).filter(Boolean), ...ALARM_CALLS];
for (const D of dialogs) for (const l of D.lines) add(l.key, l.ru, 'line', l.who === 'B' ? 'f' : 'm');

// pares mínimos de «Oído fino», con todas las voces
CONTRASTS.forEach((c) => c.pairs.forEach((p, i) => p.forEach((w, side) => {
  for (let v = 0; v < PAIR_VOICES; v++) add(pairKey(c.id, i, side, v), w.ru, 'pair', `p${v}`);
})));

// cada ejemplo de letra tiene que existir como palabra
for (const L of LETTERS) if (!WORDS.some((w) => w.plain === L.ex.replace(/'/g, ''))) throw new Error(`Falta la palabra de ejemplo ${L.ex}`);

const list = [...out.values()];
writeFileSync(new URL('./speech.json', import.meta.url), JSON.stringify(list, null, 1));
const n = (f) => list.filter(f).length;
console.log(`${list.length} clips →  tools/speech.json  (voz principal ${n((x) => x.voice === 'm')}, voz de mujer ${n((x) => x.voice === 'f')}, pares mínimos ${n((x) => x.kind === 'pair')})`);
