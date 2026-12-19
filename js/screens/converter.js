// Conversor: escribe en castellano y míralo en cirílico (y al revés). No traduce: cambia de alfabeto, como hacen los
// rusos con nuestros nombres (Alejandro → Алехандро). Si una palabra está en el vocabulario del juego, dice cómo se
// dice en ruso. Trae teclado cirílico en pantalla (distribución rusa ЙЦУКЕН) y puede leerlo en voz alta.
import { WORDS, findWord } from '../data/words.js';
import { LETTER } from '../data/letters.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, ru, icon, toast } from '../core/ui.js';
import { say, sayChain, speak, russianVoice, sfx } from '../core/audio.js';
import { esToCyr, translit, hasCyr, stripEs, plain } from '../core/text.js';
import { letterSheet } from './alphabet.js';
import { topbar } from './home.js';

// español → palabra rusa del vocabulario (gato → кот, gracias → спасибо)
const ARTICLES = /^(el|la|los|las|un|una|unos|unas) /;
let ES_INDEX = null;
function esIndex() {
  if (ES_INDEX) return ES_INDEX;
  ES_INDEX = new Map();
  for (const w of WORDS) {
    for (const part of w.es.split(/,|·|\(|\)/)) {
      const k = stripEs(part).replace(ARTICLES, '').replace(/…/g, '').trim();
      if (k && !ES_INDEX.has(k)) ES_INDEX.set(k, w);
    }
  }
  return ES_INDEX;
}
function esMatches(text) {
  const words = stripEs(text).replace(/…/g, ' ').split(/\s+/).filter(Boolean);
  const idx = esIndex(), found = [], used = new Set();
  for (let n = 4; n >= 1; n--) {
    for (let i = 0; i + n <= words.length; i++) {
      if ([...Array(n).keys()].some((k) => used.has(i + k))) continue;
      const g = words.slice(i, i + n).join(' ');
      const w = idx.get(g) || (n === 1 && g.length > 3 && g.endsWith('s') ? idx.get(g.slice(0, -1)) || idx.get(g.replace(/es$/, '')) : null);
      if (w && !found.includes(w)) { found.push(w); for (let k = 0; k < n; k++) used.add(i + k); }
    }
  }
  return found.slice(0, 12);
}
function ruMatches(text) {
  const found = [];
  const tokens = text.split(/[^А-Яа-яЁё]+/).filter(Boolean);
  for (let n = 3; n >= 1; n--) for (let i = 0; i + n <= tokens.length; i++) {
    const w = findWord(tokens.slice(i, i + n).join(' '));
    if (w && !found.includes(w)) found.push(w);
  }
  return found.slice(0, 12);
}

const KBD = [['й', 'ц', 'у', 'к', 'е', 'н', 'г', 'ш', 'щ', 'з', 'х', 'ъ'], ['ф', 'ы', 'в', 'а', 'п', 'р', 'о', 'л', 'д', 'ж', 'э'], ['shift', 'я', 'ч', 'с', 'м', 'и', 'т', 'ь', 'б', 'ю', 'ё', 'back'], ['?', ',', 'space', '.', '!']];
const EXAMPLES = {
  es: ['Hola, me llamo Alejandro', 'Barcelona', 'Paella', 'Muchas gracias', 'Chocolate', 'Me gusta el café'],
  ru: ['Привет! Как дела?', 'Спасибо', 'Москва', 'шоколад', 'Я люблю кофе', 'Доброе утро'],
};

export function renderConverter(root) {
  let dir = sessionStorage.getItem('kx-conv-dir') || 'es';
  let shift = false, kbdOn = false, convTimer = 0, lastTracked = '';
  const el = h(`<div class="screen converter">
    ${topbar()}
    <header class="screen-head"><h1>Conversor</h1><p>Escribe en un alfabeto y míralo en el otro. No traduce: cambia las letras, igual que los rusos escriben nuestros nombres.</p></header>
    <div class="conv-dir" role="tablist">
      <button class="dir" data-d="es" role="tab">Castellano <span aria-hidden="true">›</span> <span class="cy">Кириллица</span></button>
      <button class="swap icon-btn" aria-label="Cambiar de sentido">${icon('swap')}</button>
      <button class="dir" data-d="ru" role="tab"><span class="cy">Кириллица</span> <span aria-hidden="true">›</span> Castellano</button>
    </div>
    <div class="conv card">
      <label class="conv-in"><span class="conv-lbl"></span>
        <textarea rows="3" spellcheck="false" autocapitalize="sentences"></textarea></label>
      <div class="conv-tools in-tools">
        <button class="tool kbd-toggle">${icon('keyboard')}<span>Teclado ruso</span></button>
        <button class="tool clear">${icon('close')}<span>Borrar</span></button>
      </div>
      <div class="cyr-kbd" hidden></div>
      <div class="conv-out"><span class="conv-lbl out-lbl"></span><div class="out-text" aria-live="polite"></div><p class="out-read"></p></div>
      <div class="conv-tools">
        <button class="tool listen">${icon('speaker')}<span>Escuchar</span></button>
        <button class="tool copy">${icon('copy')}<span>Copiar</span></button>
        <button class="tool share">${icon('share')}<span>Compartir</span></button>
      </div>
    </div>
    <section class="card dict" hidden><h2>En el vocabulario del juego</h2><div class="dict-list"></div></section>
    <section class="examples"><h2>Prueba con</h2><div class="ex-chips"></div></section>
    <details class="card how"><summary>Cómo se pasa de un alfabeto a otro</summary>
      <div class="how-grid">${[['a e i o u', 'а е и о у'], ['e al empezar', 'э'], ['b · v', 'б · в'], ['c (ca, co, cu) · qu · k', 'к'], ['c (ce, ci) · z · s', 'с'], ['ch', 'ч'], ['g (ga, gue, gui)', 'г'], ['j · ge · gi', 'х'], ['h', '(muda)'], ['ll', 'ль'], ['ñ', 'нь'], ['y (sola) · i', 'и'], ['y (hoy, rey)', 'й'], ['ya · yo · yu', 'я · йо · ю'], ['x', 'кс'], ['r', 'р']].map(([a, b]) => `<span>${a}</span><b class="cy">${b}</b>`).join('')}</div>
      <p>Al revés, de cirílico a letras latinas, usamos la forma más fácil de leer en español: <span class="cy">х</span> = j, <span class="cy">ч</span> = ch, <span class="cy">ш</span> = sh, <span class="cy">ж</span> = zh, <span class="cy">ц</span> = ts, <span class="cy">ы</span> = y, y la <span class="cy">ь</span> como un apóstrofo.</p>
    </details>
  </div>`);
  root.replaceChildren(el);
  const ta = $('textarea', el), out = $('.out-text', el), read = $('.out-read', el), kbd = $('.cyr-kbd', el);
  const dict = $('.dict', el), dictList = $('.dict-list', el), exChips = $('.ex-chips', el);
  ta.value = sessionStorage.getItem('kx-conv-text') || '';

  const cyrText = () => (dir === 'es' ? esToCyr(ta.value) : ta.value);
  function update() {
    const v = ta.value;
    sessionStorage.setItem('kx-conv-text', v);
    if (dir === 'es') {
      const c = esToCyr(v);
      // cada letra se puede tocar para ver su ficha
      // cada letra se puede tocar; las palabras no se parten al final de la línea
      const letterBtn = (ch) => (LETTER[ch.toUpperCase()] ? `<button class="ol" data-u="${ch.toUpperCase()}">${esc(ch)}</button>` : esc(ch));
      out.innerHTML = c ? c.split(/(\s+)/).map((part) => (/^\s*$/.test(part) ? esc(part) : `<span class="ow">${[...part].map(letterBtn).join('')}</span>`)).join('') : '<span class="ph">Aquí sale en cirílico</span>';
      out.classList.add('cy'); out.lang = 'ru';
      read.innerHTML = c ? `Se lee: <b>${esc(translit(c))}</b>` : 'Toca cualquier letra del resultado para ver cómo suena.';
    } else {
      const t = translit(v);
      out.textContent = t || 'Aquí sale en letras latinas';
      out.classList.toggle('ph-on', !t); out.classList.remove('cy'); out.lang = 'es';
      read.innerHTML = '';
    }
    const m = dir === 'es' ? esMatches(v) : ruMatches(v);
    dict.hidden = !m.length;
    dictList.innerHTML = m.map((w) => `<button class="dict-item" data-say="${w.key}">${w.emoji ? `<span class="emo">${w.emoji}</span>` : ''}<span class="es">${esc(w.es)}</span><b class="cy" lang="ru">${ru(w.src)}</b><small>${esc(w.suena)}</small>${icon('speaker')}</button>`).join('');
    clearTimeout(convTimer);
    if (v.trim().length >= 2) convTimer = setTimeout(() => { if (v !== lastTracked) { lastTracked = v; store.track('convert'); } }, 1500);
  }
  function setDir(d, { keep = false } = {}) {
    if (d !== dir && !keep && ta.value.trim()) ta.value = d === 'ru' ? esToCyr(ta.value) : translit(ta.value);
    dir = d; sessionStorage.setItem('kx-conv-dir', d);
    $$('.dir', el).forEach((b) => b.classList.toggle('on', b.dataset.d === d));
    $('.conv-lbl', el).textContent = d === 'es' ? 'Castellano' : 'Cirílico';
    $('.out-lbl', el).textContent = d === 'es' ? 'Cirílico' : 'Letras latinas';
    ta.placeholder = d === 'es' ? 'Escribe aquí… prueba con tu nombre' : 'Пиши́ здесь… (escribe aquí en cirílico)';
    ta.lang = d === 'es' ? 'es' : 'ru';
    ta.classList.toggle('cy', d === 'ru');
    $('.kbd-toggle', el).hidden = d !== 'ru';
    if (d !== 'ru') showKbd(false);
    exChips.innerHTML = EXAMPLES[d].map((x) => `<button class="chip ${d === 'ru' ? 'cy' : ''}" data-ex="${esc(x)}">${esc(x)}</button>`).join('') + (d === 'es' && store.S.name ? `<button class="chip" data-ex="${esc(store.S.name)}">${esc(store.S.name)}</button>` : '');
    update();
  }
  function showKbd(on) {
    kbdOn = on; kbd.hidden = !on;
    $('.kbd-toggle', el).classList.toggle('on', on);
    ta.setAttribute('inputmode', on ? 'none' : 'text');
    drawKbd();
  }
  function drawKbd() {
    kbd.innerHTML = KBD.map((row) => `<div class="krow">${row.map((k) => {
      if (k === 'shift') return `<button class="key wide ${shift ? 'on' : ''}" data-k="shift" aria-label="Mayúsculas">⇧</button>`;
      if (k === 'back') return `<button class="key wide" data-k="back" aria-label="Borrar">${icon('backspace')}</button>`;
      if (k === 'space') return '<button class="key space" data-k=" ">espacio</button>';
      const c = shift ? k.toUpperCase() : k;
      return `<button class="key cy" data-k="${c}">${c}</button>`;
    }).join('')}</div>`).join('');
  }
  function insert(txt) {
    const s = ta.selectionStart ?? ta.value.length, e = ta.selectionEnd ?? ta.value.length;
    ta.value = ta.value.slice(0, s) + txt + ta.value.slice(e);
    ta.selectionStart = ta.selectionEnd = s + txt.length;
    update();
  }

  ta.addEventListener('input', () => {
    if (dir === 'es' && hasCyr(ta.value) && !/[a-zñáéíóú]/i.test(ta.value)) { setDir('ru', { keep: true }); toast('Escribes en cirílico: lo paso a letras latinas', { icon: 'swap' }); return; }
    update();
  });
  el.addEventListener('click', async (e) => {
    const t = e.target;
    const sayB = t.closest('[data-say]'); if (sayB) { say(sayB.dataset.say); return; }
    const d = t.closest('.dir'); if (d) { sfx('tap'); setDir(d.dataset.d); return; }
    if (t.closest('.swap')) { sfx('tap'); setDir(dir === 'es' ? 'ru' : 'es'); return; }
    if (t.closest('.clear')) { ta.value = ''; update(); ta.focus(); return; }
    if (t.closest('.kbd-toggle')) { showKbd(!kbdOn); return; }
    const k = t.closest('.key');
    if (k) {
      e.preventDefault(); sfx('tap');
      const v = k.dataset.k;
      if (v === 'shift') { shift = !shift; drawKbd(); return; }
      if (v === 'back') { const s = ta.selectionStart, en = ta.selectionEnd; if (s !== en) insert(''); else if (s > 0) { ta.selectionStart = s - 1; insert(''); } return; }
      insert(v);
      if (shift) { shift = false; drawKbd(); }
      return;
    }
    const ex = t.closest('[data-ex]'); if (ex) { ta.value = ex.dataset.ex; update(); return; }
    const ol = t.closest('.ol'); if (ol) { letterSheet(ol.dataset.u, (p) => (location.hash = '#/' + p)); return; }
    if (t.closest('.listen')) {
      const c = cyrText().trim();
      if (!c) return;
      const tokens = c.split(/[^А-Яа-яЁё]+/).filter(Boolean);
      const keys = tokens.map((x) => findWord(x)?.key);
      if (keys.length && keys.every(Boolean)) { sayChain(keys); return; }
      if (russianVoice()) { speak(c); return; }
      toast('Tu dispositivo no tiene voz rusa instalada. Las palabras del juego sí suenan: prueba con «Москва» o «спасибо».', { icon: 'info', ms: 4200 });
      return;
    }
    if (t.closest('.copy')) {
      const txt = dir === 'es' ? esToCyr(ta.value) : translit(ta.value);
      try { await navigator.clipboard.writeText(txt); toast('Copiado', { icon: 'copy' }); } catch { toast('No se ha podido copiar', { icon: 'info' }); }
      return;
    }
    if (t.closest('.share')) {
      const txt = dir === 'es' ? esToCyr(ta.value) : translit(ta.value);
      if (navigator.share) navigator.share({ text: `${ta.value}\n${txt}` }).catch(() => {});
      else { try { await navigator.clipboard.writeText(`${ta.value}\n${txt}`); toast('Copiado para compartir', { icon: 'copy' }); } catch { /* nada */ } }
    }
  });
  // el teclado de pantalla no debe quitar el foco del texto
  kbd.addEventListener('pointerdown', (e) => e.preventDefault());
  setDir(dir, { keep: true });
  return { destroy: () => clearTimeout(convTimer) };
}
export { plain };
