// Central de alarmas: ruso para operadores de una central receptora (CRA). Va aparte del viaje:
// lecciones propias, un guion de llamada con buscador para tenerlo a mano y llamadas simuladas a dos voces.
import { ALARM_UNITS, ALARM_BOOK, ALARM_CALLS } from '../data/extras.js';
import { COURSE } from '../data/course.js';
import { WORDS } from '../data/words.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, ru, icon } from '../core/ui.js';
import { say, sfx, preload } from '../core/audio.js';
import { plain } from '../core/text.js';

export const ALARM_IDS = ALARM_UNITS.map((u) => u.id);
export const alarmUnit = (id) => ALARM_UNITS.find((u) => u.id === id);
export const alarmCall = (id) => ALARM_CALLS.find((c) => c.id === id);

const TABS = [['lecciones', 'Lecciones'], ['guion', 'Guion de llamada'], ['llamadas', 'Llamadas']];
let lastTab = 'lecciones', lastQuery = '', lastWho = '';
const fold = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f']/g, '');
// en el guion, la traducción siempre como frase: con mayúscula inicial y punto final
const nice = (es) => { const t = es.replace(/^([¡¿]?)(\p{L})/u, (_, p, c) => p + c.toUpperCase()); return /[.!?…)]$/.test(t) ? t : `${t}.`; };
const starsHtml = (n) => `<span class="mini-stars">${[1, 2, 3].map((k) => `<i class="${k <= n ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>`;

export function renderAlarm(root, { go }, tab = '') {
  if (TABS.some(([id]) => id === tab)) lastTab = tab;
  const X = store.S.X || {};
  const doneU = ALARM_UNITS.filter((u) => X[u.id]).length, doneC = ALARM_CALLS.filter((c) => X[c.id]).length;
  const nPhr = ALARM_BOOK.reduce((n, s) => n + s.items.length, 0);

  const el = h(`<div class="screen central">
    <header class="ct-top"><a class="icon-btn" href="#/viaje" aria-label="Volver al viaje">${icon('back')}</a><span>Ruso para CRAs</span></header>
    <section class="console">
      <div class="cs-leds" aria-hidden="true"><i class="red"></i><i class="amber"></i><i class="green"></i></div>
      <p class="cs-ru cy" lang="ru">${ru("Пульт охра'ны")}</p>
      <h1>Central de alarmas</h1>
      <p class="cs-sub">Lo que un operador necesita decir y entender cuando el cliente habla ruso: avisar del salto, pedir la palabra clave, enviar ayuda.</p>
      <div class="cs-stats"><span><b>${doneU}/${ALARM_UNITS.length}</b> lecciones</span><span><b>${nPhr}</b> frases de guion</span><span><b>${doneC}/${ALARM_CALLS.length}</b> llamadas</span></div>
    </section>
    <div class="ct-tabs" role="tablist">${TABS.map(([id, label]) => `<button role="tab" data-tab="${id}" aria-selected="${id === lastTab}" class="${id === lastTab ? 'on' : ''}">${label}</button>`).join('')}</div>
    <div class="ct-body"></div>
    <p class="ct-warn">${icon('shield')}<span>Es una ayuda para entenderte con el cliente. En un aviso real manda siempre el protocolo de tu central.</span></p>
  </div>`);
  root.replaceChildren(el);
  const body = $('.ct-body', el);

  const lessons = () => `<p class="ct-intro">Seis lecciones cortas, en el orden de una llamada. No hace falta haber hecho el viaje: cada frase lleva cómo suena.</p>
    <div class="ct-list">${ALARM_UNITS.map((u, i) => `<a class="ct-row" href="#/central/leccion/${u.id}">
      <span class="ct-num">${u.emoji || i + 1}</span>
      <span class="ct-txt"><b>${esc(u.title)}</b><span>${esc(u.sub)}</span><small>${COURSE[u.id].words.length} palabras · ${COURSE[u.id].say.length} frases</small></span>
      ${X[u.id] ? starsHtml(X[u.id]) : `<span class="ct-go">${icon('next')}</span>`}</a>`).join('')}</div>`;

  const calls = () => `<p class="ct-intro">Llamadas completas a dos voces. Primero la escuchas; después haces tú de operador: eliges qué decir y lo dices en voz alta.</p>
    <div class="ct-list">${ALARM_CALLS.map((c) => `<a class="ct-row" href="#/central/llamada/${c.id}">
      <span class="ct-num call">${icon('phone')}</span>
      <span class="ct-txt"><b>${esc(c.title)}</b><span>${c.lines.length} frases · operador con voz de ${c.op === 'B' ? 'mujer' : 'hombre'}</span></span>
      ${X[c.id] ? starsHtml(X[c.id]) : `<span class="ct-go">${icon('next')}</span>`}</a>`).join('')}</div>`;

  // guion: todas las frases, con buscador (en español, en ruso o como suena) y filtro de quién lo dice
  const book = () => `<div class="bk-tools">
      <label class="bk-search">${icon('search')}<input type="search" placeholder="Busca: clave, policía, батарея…" value="${esc(lastQuery)}" autocomplete="off" aria-label="Buscar en el guion"></label>
      <div class="bk-who" role="group" aria-label="Quién lo dice">
        <button data-who="" class="${lastWho === '' ? 'on' : ''}">Todo</button><button data-who="op" class="${lastWho === 'op' ? 'on' : ''}">Lo digo yo</button><button data-who="cl" class="${lastWho === 'cl' ? 'on' : ''}">Me lo dicen</button>
      </div></div>
    <div class="bk-list"></div>`;
  function drawBook() {
    const q = fold(lastQuery.trim());
    const hit = (w) => !q || fold(w.es).includes(q) || fold(plain(w.src)).includes(q) || fold(w.suena || w.lee || '').includes(q);
    const secs = ALARM_BOOK.filter((s) => !lastWho || s.who === lastWho).map((s) => ({ s, items: s.items.filter(hit) })).filter((x) => x.items.length);
    $('.bk-list', body).innerHTML = secs.length ? secs.map(({ s, items }) => `<section class="bk-sec ${s.who}">
        <h2><span class="bk-tag">${s.who === 'op' ? '🎧 Lo digo yo' : '🗣️ Me lo dicen'}</span>${esc(s.t)}</h2>${s.note ? `<p class="bk-note">${esc(s.note)}</p>` : ''}
        ${items.map((w) => `<button class="bk-row" data-say="${w.key}"><span class="bk-play">${icon('speaker')}</span>
          <span class="bk-txt"><span class="cy bk-ru" lang="ru">${ru(w.src)}</span><span class="bk-lat">${esc(w.suena || w.lee)}</span><span class="bk-es">${esc(nice(w.es))}</span></span></button>`).join('')}
      </section>`).join('') : `<p class="bk-empty">Nada con «${esc(lastQuery)}». Prueba con otra palabra: «alarma», «casa», «técnico»…</p>`;
  }

  function draw() {
    $$('.ct-tabs button', el).forEach((b) => { const on = b.dataset.tab === lastTab; b.classList.toggle('on', on); b.setAttribute('aria-selected', on); });
    body.innerHTML = lastTab === 'guion' ? book() : lastTab === 'llamadas' ? calls() : lessons();
    if (lastTab === 'guion') {
      drawBook();
      $('.bk-search input', body).addEventListener('input', (e) => { lastQuery = e.target.value; drawBook(); });
    }
  }
  draw();

  let open = null;
  el.addEventListener('click', (e) => {
    const t = e.target.closest('.ct-tabs button');
    if (t) { lastTab = t.dataset.tab; sfx('tap'); draw(); history.replaceState(null, '', `#/central/${lastTab}`); return; }
    const w = e.target.closest('.bk-who button');
    if (w) { lastWho = w.dataset.who; $$('.bk-who button', body).forEach((b) => b.classList.toggle('on', b === w)); drawBook(); return; }
    const row = e.target.closest('.bk-row');
    if (row) {
      // la frase tocada se agranda (para leerla en plena llamada) y suena
      if (open && open !== row) open.classList.remove('open');
      row.classList.add('open'); open = row;
      say(row.dataset.say);
      store.track('listen');
    }
  });
  // el audio de las primeras frases, por adelantado
  preload(ALARM_BOOK.slice(0, 2).flatMap((s) => s.items.map((w) => w.key)));
  return {};
}
export const alarmWords = () => WORDS.filter((w) => w.tags.includes('pro'));
