// Qué se le ha presentado ya al jugador y qué no.
// Regla del juego: nunca se pregunta el significado de una palabra o de una frase que no se haya enseñado antes en una tarjeta
// (ruso, cómo se lee, qué significa y su audio). Aquí se apunta cada tarjeta que se ve; js/game/build.js lo consulta al montar
// las lecciones, los controles, el reto del día, el repaso y los juegos, y tools/check_taught.mjs comprueba que se cumple.
import { S, save, done } from '../core/store.js';
import { WORDS } from '../data/words.js';
import { STATIONS } from '../data/route.js';
import { COURSE } from '../data/course.js';
import '../data/extras.js'; // registra las lecciones de los módulos aparte (central de alarmas)

const keyOf = (w) => w.plain.toLowerCase();

// partidas guardadas antes de la versión 1.02: se da por enseñado solo lo que entonces sí salía en una tarjeta
// (el vocabulario de una sola palabra de las lecciones de ruso ya hechas); lo demás se presentará cuando vuelva a tocar
const LATER = new Set(['вот']); // vocabulario añadido a lecciones antiguas después: quien ya las hizo no lo vio en su tarjeta
function migrate() {
  const T = {};
  for (const s of STATIONS) {
    if (s.type === 'a1' && done(s.id)) for (const x of COURSE[s.id].words) { const w = WORDS[x.id]; if (!w.phrase && !LATER.has(keyOf(w))) T[keyOf(w)] = 1; }
  }
  for (const id of Object.keys(S.X || {})) if (COURSE[id]) for (const x of COURSE[id].words) { const w = WORDS[x.id]; if (!w.phrase) T[keyOf(w)] = 1; }
  return T;
}
function table() {
  if (!S.seen) { S.seen = migrate(); save(); }
  return S.seen;
}

export const seen = (w) => !!table()[keyOf(w)];
// se llama al mostrar una tarjeta: admite palabras o sus números
export function markSeen(ws) {
  const T = table();
  let changed = false;
  for (const x of ws) {
    const w = typeof x === 'number' ? WORDS[x] : x;
    if (w && !T[keyOf(w)]) { T[keyOf(w)] = 1; changed = true; }
  }
  if (changed) save();
}
export const seenCount = () => Object.keys(table()).length;
