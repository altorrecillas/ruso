// El alfabeto completo: las 33 letras con su sonido, su tipo y cuánto las dominas. Al tocar una, su ficha.
import { LETTERS, LETTER, KINDS } from '../data/letters.js';
import { findWord } from '../data/words.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, icon, sheet } from '../core/ui.js';
import { say, sfx } from '../core/audio.js';
import { wordCard } from '../game/exercises.js';
import { topbar } from './home.js';

const level = (b) => (b >= 5 ? 'gold' : b >= 3 ? 'green' : b >= 1 ? 'amber' : 'none');

export function renderAlphabet(root, { go }, open = '') {
  const known = store.knownLetters();
  let filter = 'all';
  const el = h(`<div class="screen alphabet">
    ${topbar()}
    <header class="screen-head"><h1>Alfabeto</h1><p>${store.masteredLetters()} de 33 letras dominadas. Toca una para oírla y ver cómo se escribe.</p></header>
    <div class="filters" role="tablist">
      ${[['all', 'Todas'], ['amiga', 'Amigas'], ['falsa', 'Falsas amigas'], ['nueva', 'Nuevas'], ['signo', 'Signos']].map(([k, t]) => `<button class="chip ${k === 'all' ? 'on' : ''}" data-f="${k}">${t}</button>`).join('')}
    </div>
    <p class="filter-desc"></p>
    <div class="abc-grid"></div>
    <div class="legend"><span><i class="lv none"></i>Sin ver</span><span><i class="lv amber"></i>Aprendiendo</span><span><i class="lv green"></i>Dominada</span><span><i class="lv gold"></i>Perfecta</span></div>
  </div>`);
  const grid = $('.abc-grid', el), desc = $('.filter-desc', el);
  const draw = () => {
    grid.innerHTML = LETTERS.filter((L) => filter === 'all' || L.kind === filter).map((L) => {
      const b = store.letterBox(L.u);
      return `<button class="abc ${known.has(L.u) ? '' : 'unknown'} k-${L.kind}" data-u="${L.u}" aria-label="Letra ${L.u}">
        <span class="lv ${level(b)}"></span><span class="up cy">${L.u}</span><span class="lo cy">${L.l}</span><span class="snd">${esc(L.snd)}</span></button>`;
    }).join('');
    desc.textContent = filter === 'all' ? '' : KINDS[filter].desc;
  };
  draw();
  root.replaceChildren(el);
  el.addEventListener('click', (e) => {
    const f = e.target.closest('[data-f]');
    if (f) { filter = f.dataset.f; $$('.chip', el).forEach((c) => c.classList.toggle('on', c === f)); sfx('tap'); draw(); return; }
    const a = e.target.closest('.abc');
    if (a) letterSheet(a.dataset.u, go);
  });
  if (open && LETTER[open]) setTimeout(() => letterSheet(open, go), 100);
  return {};
}

export function letterSheet(u, go) {
  const L = LETTER[u], w = findWord(L.ex), rec = store.S.L[u];
  say(`L_${L.i}`);
  const trapRow = L.look ? `<p class="ls-trap">Parece una <b>${L.look}</b> latina… pero suena <b>${esc(L.snd)}</b>.</p>` : '';
  const { el } = sheet(`<div class="letter-sheet k-${L.kind}">
    <div class="ls-top">
      <button class="ls-glyph" data-say="L_${L.i}"><span class="cy">${L.u}</span><span class="cy lo">${L.l}</span>${icon('speaker')}</button>
      <div class="ls-meta"><span class="badge">${KINDS[L.kind].name}</span><p class="ls-snd">${L.kind === 'signo' ? `<b>${esc(L.snd)}</b>` : `suena <b>${esc(L.snd)}</b>`}</p>
        <p class="ls-name">Se llama «<span class="cy">${esc(L.say.replace(/'/g, ''))}</span>»</p>
        <div class="ls-hand"><span class="marck">${L.u}${L.l}</span><small>a mano</small></div></div>
    </div>
    ${trapRow}
    <p class="ls-tip">${L.tip}</p>
    ${wordCard(w)}
    ${rec ? `<p class="ls-stats">Aciertos: ${rec.ok} · Fallos: ${rec.ko}</p>` : ''}
    <div class="row end"><button class="btn ghost" data-v="close">Cerrar</button><button class="btn primary" data-v="write">${icon('pen')} Practicar escritura</button></div>
  </div>`);
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); });
  el.closest('.sheet-wrap').addEventListener('click', (e) => { if (e.target.closest('[data-v="write"]')) setTimeout(() => go('taller/' + u), 120); });
}
