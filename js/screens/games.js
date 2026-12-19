// Pestaña de juegos: para afianzar lo aprendido (oído, género, frases), minijuegos de letras, repaso y taller de escritura.
import * as store from '../core/store.js';
import { h, esc, icon, fmtNum } from '../core/ui.js';
import { CONTRASTS } from '../data/pairs.js';
import { A1_UNITS } from '../data/course.js';
import { topbar } from './home.js';

export function renderGames(root) {
  const S = store.S;
  const known = store.knownLetters();
  const due = known.size ? [...known].filter((u) => (S.L[u]?.b ?? 0) < 3).length : 0;
  const units = A1_UNITS.filter((u) => store.done(u)).length;
  const tried = CONTRASTS.filter((c) => S.ear?.[c.id]?.[1]).length;
  const card = (href, ic, cls, title, text, meta) => `<a class="game-card ${cls}" href="#/${href}"><span class="gc-ic">${icon(ic)}</span><span class="gc-txt"><b>${title}</b><span>${text}</span>${meta ? `<small>${meta}</small>` : ''}</span></a>`;
  const el = h(`<div class="screen games">
    ${topbar()}
    <header class="screen-head"><h1>Juegos</h1><p>Diez minutos de juego fijan lo que has aprendido en el viaje. Cada uno trabaja una cosa distinta.</p></header>

    <h2 class="gsec">Oído y gramática<small>lo que más cuesta a quien habla español</small></h2>
    <div class="game-grid">
      ${card('juego/oido', 'ear', 'g-ear', 'Oído fino', 'Dos palabras casi iguales y varias voces: ¿cuál has oído? Б o В, Ы o И, con ь o sin ella.', S.best.ear ? `Récord: ${S.best.ear}/12 · ${tried} de ${CONTRASTS.length} sonidos probados` : `${CONTRASTS.length} parejas de sonidos`)}
      ${card('juego/genero', 'shapes', 'g-gen', 'Él, ella, ello', '60 segundos para decir si cada palabra es masculina, femenina o neutra. Con trampas.', S.best.gender ? `Récord: ${S.best.gender} palabras` : '')}
      ${card('juego/frases', 'chat', 'g-sent', 'Frases contrarreloj', 'Monta en ruso las frases de tus lecciones antes de que se acabe el tiempo.', S.best.sent ? `Récord: ${S.best.sent} frases` : units ? `Con las frases de ${units} ${units === 1 ? 'lección' : 'lecciones'}` : '')}
      ${card('repaso', 'brain', 'g-brain', 'Repaso inteligente', 'Una lección con lo que más te cuesta o hace más que no ves.', due ? `${due} letras por afianzar` : '')}
    </div>

    <h2 class="gsec">Letras y lectura<small>${known.size ? `conoces ${known.size} de 33 letras` : 'empiezas con las de Moscú'}</small></h2>
    <div class="game-grid">
      ${card('juego/nevada', 'snow', 'g-snow', 'Nevada de letras', 'Caen copos con letras: atrapa la que suena antes de que toque el suelo.', S.best.snow ? `Récord: ${fmtNum(S.best.snow)}` : '')}
      ${card('juego/matrioskas', 'doll', 'g-doll', 'Matrioskas', 'Destapa las muñecas y encuentra cada letra con su sonido.', S.best.memory ? `Mejor tiempo: ${S.best.memory} s` : '')}
      ${card('juego/expres', 'bolt', 'g-bolt', 'Exprés', '60 segundos para leer todas las palabras que puedas.', S.best.express ? `Récord: ${S.best.express} palabras` : '')}
      ${card('taller', 'pen', 'g-pen', 'Taller de escritura', 'Escribe cualquier letra con el dedo: con guía o a pulso.', `${Object.keys(S.tr).length} de 66 trazadas`)}
    </div>

    <h2 class="gsec">Ruso para CRAs<small>un apartado aparte del viaje</small></h2>
    <div class="game-grid">
      ${card('central', 'shield', 'g-pro', 'Central de alarmas', 'Vocabulario, guion de llamada y conversaciones con clientes rusos para operadores.', `${Object.keys(S.X || {}).length ? `${Object.keys(S.X).length} lecciones y llamadas hechas` : '6 lecciones · 8 llamadas'}`)}
    </div>
  </div>`);
  root.replaceChildren(el);
  return {};
}
export { esc };
