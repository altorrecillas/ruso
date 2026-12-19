// Portada y mapa del viaje: siguiente parada, reto del día, misiones, palabra del día y la vía del Transiberiano.
import { STATIONS, SECTIONS, rankOf, LINE2, LINE3, LEVELS } from '../data/route.js';
import { LETTER } from '../data/letters.js';
import { WORDS } from '../data/words.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, ru, icon, sheet, toast, fmtNum } from '../core/ui.js';
import { say, sfx } from '../core/audio.js';
import { plain, audioKey, esToCyr, translit } from '../core/text.js';
import { Rng, seedFrom } from '../core/rng.js';
import { wordCard } from '../game/exercises.js';
import { heroScene, trainSVG, sectionScene } from './scene.js';

// el nombre de la estación con solo las letras que ya sabes leer (las demás, un puntito)
const ONE = { е: 'e', ё: 'yo', й: 'i', х: 'j', ж: 'zh', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y', ь: "'", ъ: '', э: 'e', ю: 'yu', я: 'ya' };
export function decode(src, known) {
  let out = '';
  for (const ch of plain(src)) {
    const up = ch.toUpperCase();
    if (!LETTER[up]) { out += ch; continue; }
    if (!known.has(up)) { out += '_'; continue; }
    let t = ONE[ch.toLowerCase()] ?? translit(ch.toLowerCase());
    if (ch !== ch.toLowerCase() && t) t = t[0].toUpperCase() + t.slice(1);
    out += t;
  }
  return out;
}

const ring = (pct, label) => `<svg class="ring" viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16" class="ring-bg"/><circle cx="20" cy="20" r="16" class="ring-fg" style="stroke-dasharray:${(pct * 100.5).toFixed(1)} 100.5"/><text x="20" y="25" text-anchor="middle">${label}</text></svg>`;

export function topbar() {
  const rk = rankOf(store.S.xp), streak = store.streakNow();
  return `<header class="topbar">
    <a class="rank-pill" href="#/perfil" aria-label="Tu rango">${ring(rk.pct, rk.level)}<span><b class="cy">${esc(rk.ru.replace(/'/g, ''))}</b><small>${esc(rk.es)} · ${fmtNum(store.S.xp)} XP</small></span></a>
    <div class="pills">
      <span class="pill flame ${streak ? 'on' : ''}" title="Días seguidos">${icon('flame')}<b>${streak}</b></span>
      <span class="pill gold" title="Estrellas">${icon('star')}<b>${store.totalStars()}</b></span>
    </div></header>`;
}

export function renderHome(root, { go }) {
  const S = store.S;
  const known = store.knownLetters();
  const cur = store.currentIndex();
  const st = STATIONS[cur];
  const allDone = STATIONS.every((s) => store.done(s.id));
  const fresh = !store.done(STATIONS[0].id);
  const greet = S.name ? `Привет, ${esc(esToCyr(S.name))}!` : 'Привет!';
  const greetLat = S.name ? `Privet, ${esc(S.name)}` : 'Privet: «hola»';
  const stName = st.ru ? `<h1 class="st-name cy" lang="ru">${ru(st.ru)}</h1><p class="decode" title="Lo que ya sabes leer">${esc(decode(st.ru, known))}</p>` : `<h1 class="st-name">${esc(st.title)}</h1><p class="decode">Examen del tramo</p>`;
  const isA1 = st.type.startsWith('a1');
  const learn = st.learn ? `<div class="learn-chips">${st.learn.map((u) => `<span class="cy">${u}</span>`).join('')}</div>`
    : isA1 ? `<p class="a1-tag"><span class="badge a1">${LEVELS[st.lvl || 'a1'].short}</span><span>${st.lvl === 'a2' ? 'Tercer viaje: los casos, el aspecto y el movimiento' : 'Segundo viaje: del alfabeto al idioma'}</span></p>` : '';
  const line2 = st.id === LINE2 && !store.done(st.id), line3 = st.id === LINE3 && !store.done(st.id);

  // reto del día y semana
  const d = S.days[store.dayKey()] || {};
  const todayN = store.dayNum();
  const week = Array.from({ length: 7 }, (_, i) => {
    const n = todayN - 6 + i, k = store.keyOfNum(n), dd = S.days[k];
    const wd = ['D', 'L', 'M', 'X', 'J', 'V', 'S'][new Date(n * 864e5).getUTCDay()];
    return `<span class="wd ${dd && dd.active ? 'on' : ''} ${n === todayN ? 'today' : ''}"><i>${icon('flame')}</i><small>${wd}</small></span>`;
  }).join('');
  const missions = store.missionsToday();

  // palabra del día
  const r = new Rng(seedFrom('palabra' + store.dayKey()));
  const wod = r.pick(WORDS.filter((w) => w.emoji && !w.phrase && w.plain.length >= 3));
  const wodKnown = [...wod.letters].every((c) => known.has(c));

  const el = h(`<div class="screen home">
    ${topbar()}
    <section class="hero">
      ${heroScene()}
      <div class="train-track">${trainSVG('moving')}</div>
      <div class="hero-in">
        <p class="greet"><span class="cy" lang="ru">${greet}</span><small>${greetLat}</small></p>
        <div class="next-stop">
          <p class="ns-label">${allDone ? 'Has llegado al final del trayecto' : fresh ? 'Primera parada' : line2 ? 'Segundo viaje · primera parada' : line3 ? 'Tercer viaje · primera parada' : 'Siguiente parada'}${st.km != null ? ` · km ${fmtNum(st.km)}` : ''}</p>
          ${stName}
          <p class="st-title">${esc(st.title)}</p>
          ${learn}
          <button class="btn primary big go-on">${allDone ? 'Repasar' : fresh ? 'Empezar el viaje' : 'Continuar el viaje'}</button>
        </div>
      </div>
    </section>

    <section class="card daily-card">
      <div class="dc-main">
        <div class="dc-ic">${icon('calendar')}</div>
        <div class="dc-txt"><h2>Reto del día</h2><p>${d.daily ? `Hecho · tu mejor marca: <b>${fmtNum(d.dailyBest || 0)}</b>` : '12 preguntas contra el reloj · +40 XP'}</p></div>
        <a class="btn ${d.daily ? 'ghost' : 'primary'}" href="#/reto">${d.daily ? 'Mejorar' : 'Jugar'}</a>
      </div>
      <div class="week" aria-label="Tu semana">${week}</div>
    </section>

    <section class="card missions">
      <h2>Misiones de hoy</h2>
      ${missions.map((m) => `<div class="mission ${m.claimed ? 'done' : ''}"><span class="m-ic">${icon(m.claimed ? 'check' : 'target')}</span>
        <div class="m-txt"><span>${esc(m.text)}</span><div class="m-bar"><i style="width:${(m.have / m.goal) * 100}%"></i></div></div><b class="m-xp">${m.claimed ? 'Hecha' : `${Math.min(m.have, m.goal)}/${m.goal}`}</b></div>`).join('')}
    </section>

    <section class="card wod">
      <h2>Palabra del día</h2>
      ${wordCard(wod, { big: true })}
      <p class="wod-note">${wodKnown ? 'Ya conoces todas sus letras: ¡léela antes de mirar abajo!' : `Te faltan letras para leerla: ${[...wod.letters].filter((c) => !known.has(c)).map((c) => `<span class="cy">${c}</span>`).join(' ')}`}</p>
    </section>

    <a class="card pro-card" href="#/central">
      <span class="pc-ic" data-skin="ruby">${icon('shield')}</span>
      <span class="pc-txt"><small>Ruso para CRAs</small><b>Central de alarmas</b><span>Vocabulario, guion de llamada y conversaciones con clientes rusos.</span></span>
      <span class="pc-go">${icon('next')}</span>
    </a>

    <section class="install-card card">
      <div>${icon('download')}</div><p><b>Instálala como app</b><span>Ábrela desde tu pantalla de inicio y juega sin conexión.</span></p>
      <button class="btn ghost install">Instalar</button>
    </section>

    <section class="map" aria-label="Mapa del viaje">
      <svg class="rails" aria-hidden="true"></svg>
      ${SECTIONS.map((sec) => {
        const list = STATIONS.map((s, i) => ({ s, i })).filter(({ s }) => s.sec === sec.id);
        return `<div class="sec"><div class="sec-head">${sectionScene(sec.scene)}<div><span class="cy" lang="ru">${ru(sec.ru)}</span><b>${esc(sec.es)}</b></div></div>
          ${list.map(({ s, i }) => node(s, i)).join('')}</div>`;
      }).join('')}
      <p class="map-end">${STATIONS[STATIONS.length - 1].id === 'sochi' ? 'Со́чи · fin de la línea' : 'Санкт-Петербу́рг · fin de la línea'}</p>
    </section>
  </div>`);

  function node(s, i) {
    const done = store.done(s.id), open = store.unlocked(i), isCur = i === cur && !allDone;
    const control = ['control', 'final', 'a1control', 'a1final'].includes(s.type);
    const stars = store.stars(s.id);
    const off = [0.18, 0.62, 0.84, 0.42, 0.1, 0.7][i % 6];
    const side = off > 0.5 ? 'r' : 'l'; // el nombre va al lado con más sitio
    const discIn = control ? icon(s.type.endsWith('final') ? 'flag' : 'ticket')
      : s.disc ? `<span class="dw" lang="ru">${ru(s.disc)}</span>`
      : s.learn ? s.learn.map((u) => `<span>${u}</span>`).join('')
      : icon(s.type === 'phrases' ? 'book' : s.type === 'review' ? 'eye' : 'speaker');
    const name = s.ru ? `<b class="cy" lang="ru">${ru(s.ru)}</b><small>${done ? esc(s.es) : esc(decode(s.ru, known))} · km ${fmtNum(s.km)}</small>` : `<b>${esc(s.title)}</b><small>${s.type === 'a1control' ? LEVELS[s.lvl || 'a1'].exam : 'Examen del tramo'} · 3 vidas</small>`;
    return `<div class="stn-row ${side}" style="--off:${off}">
      <button class="stn ${done ? 'done' : ''} ${open ? 'open' : 'locked'} ${isCur ? 'current' : ''} ${control ? 'control' : ''}" data-i="${i}" aria-label="${esc(s.es || s.title)}">
        ${isCur ? `<span class="here">${trainSVG('mini')}</span>` : ''}
        <span class="disc">${open ? discIn : icon('lock')}</span>
        <span class="lbl">${name}<span class="st-sub">${esc(s.ru ? s.title : '')}</span>${done ? `<span class="mini-stars">${[1, 2, 3].map((k) => `<i class="${k <= stars ? 'on' : ''}">${icon('star')}</i>`).join('')}</span>` : ''}</span>
      </button></div>`;
  }

  root.replaceChildren(el);

  // la vía: una curva que pasa por todas las estaciones; el tramo recorrido, en dorado
  const map = $('.map', el), svg = $('.rails', el);
  const drawRails = () => {
    const mr = map.getBoundingClientRect();
    const pts = $$('.disc', map).map((d) => { const r = d.getBoundingClientRect(); return [r.left + r.width / 2 - mr.left, r.top + r.height / 2 - mr.top]; });
    if (pts.length < 2) return;
    svg.setAttribute('viewBox', `0 0 ${mr.width} ${mr.height}`);
    svg.style.height = mr.height + 'px';
    const path = (P) => P.map((p, i) => {
      if (!i) return `M${p[0]} ${p[1]}`;
      const a = P[i - 1], my = (a[1] + p[1]) / 2;
      return `C${a[0]} ${my} ${p[0]} ${my} ${p[0]} ${p[1]}`;
    }).join(' ');
    const doneN = allDone ? pts.length : cur + 1;
    svg.innerHTML = `<path d="${path(pts)}" class="rail-bed"/><path d="${path(pts)}" class="rail-ties"/><path d="${path(pts.slice(0, doneN))}" class="rail-done"/>`;
  };
  const ro = new ResizeObserver(drawRails);
  ro.observe(map);
  requestAnimationFrame(drawRails);

  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-say]');
    if (b) { say(b.dataset.say); return; }
    if (e.target.closest('.go-on')) { sfx('tap'); go(allDone ? 'repaso' : 'leccion/' + st.id); return; }
    if (e.target.closest('.install')) { window.__app.installApp(); return; }
    const n = e.target.closest('.stn');
    if (n) stationSheet(+n.dataset.i, go, known);
  });
  $('.greet', el).addEventListener('click', () => say('privet'));
  if (!store.S.intro) setTimeout(() => welcome(go), 400);
  return { destroy: () => ro.disconnect() };
}

function stationSheet(i, go, known) {
  const s = STATIONS[i];
  const open = store.unlocked(i), done = store.done(s.id);
  sfx('tap');
  if (!open) {
    const prev = STATIONS[i - 1];
    toast(`Primero termina <b>${prev.ru ? `<span class="cy">${ru(prev.ru)}</span>` : esc(prev.title)}</b>`, { icon: 'lock' });
    return;
  }
  const stars = store.stars(s.id);
  const letters = s.learn ? `<div class="sh-letters">${s.learn.map((u) => `<button class="llc" data-say="L_${LETTER[u].i}"><span class="cy">${u}${LETTER[u].l}</span><small>${esc(LETTER[u].snd)}</small></button>`).join('')}</div>` : '';
  const what = { letters: 'Letras nuevas', review: 'Leer carteles de verdad', control: 'Examen con 3 vidas', 'phon-v': 'Fonética: vocales sin acento', 'phon-c': 'Fonética: consonantes', phrases: 'Frases útiles', final: 'Examen final con 3 vidas',
    a1: LEVELS[s.lvl || 'a1'].name, a1control: `${LEVELS[s.lvl || 'a1'].exam} con 3 vidas`, a1final: 'Examen final con las partes del oficial (ТРКИ), con 3 vidas' }[s.type];
  const placement = s.type === 'final' && !done && STATIONS.slice(0, i).some((x) => !store.done(x.id))
    ? '<p class="sh-place">¿Ya sabes leer cirílico? Este examen también es una <b>prueba de nivel</b>: si lo apruebas, das el alfabeto por terminado y pasas al segundo viaje, el ruso A1.</p>' : '';
  const { el } = sheet(`
    <div class="sh-station">
      ${s.ru ? `<button class="sh-name cy" lang="ru" data-say="${audioKey(s.ru)}">${ru(s.ru)} ${icon('speaker')}</button><p class="sh-sub">${done ? esc(s.es) : esc(decode(s.ru, known))}${s.km != null ? ` · km ${fmtNum(s.km)}` : ''}</p>` : `<h3>${esc(s.title)}</h3>`}
      <p class="sh-what">${s.ru ? `<b>${esc(s.title)}</b> · ` : ''}${what}</p>${placement}
      ${letters}
      ${done ? `<div class="sh-stars">${[1, 2, 3].map((k) => `<i class="${k <= stars ? 'on' : ''}">${icon('star')}</i>`).join('')}</div><p class="sh-fact">${esc(s.fact)}</p>` : ''}
      <div class="row end"><button class="btn ghost" data-v="close">Cerrar</button><button class="btn primary" data-v="go">${done ? 'Repetir' : 'Empezar'}</button></div>
    </div>`);
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-say]'); if (b) say(b.dataset.say); });
  el.closest('.sheet-wrap').addEventListener('click', (e) => { if (e.target.closest('[data-v="go"]')) setTimeout(() => go('leccion/' + s.id), 120); });
}

function welcome(go) {
  const { el, done } = sheet(`<div class="welcome">
    <div class="w-train">${trainSVG('moving')}</div>
    <h3><span class="cy" lang="ru">Добро́ пожа́ловать!</span><small>¡Bienvenido a bordo!</small></h3>
    <p>Vas a cruzar Rusia en el <b>Transiberiano</b>: de Moscú a Vladivostok, 9.288 km. En cada estación aprendes unas letras del alfabeto cirílico, a leerlas, a escribirlas con el dedo y a pronunciarlas.</p>
    <p>Hecho para quien habla español: muchas letras rusas suenan como las nuestras, y la <span class="cy">Х</span> es nuestra jota. Al llegar a Vladivostok empiezan otros dos viajes para aprender el idioma: <b>ruso de nivel A1</b>, con el temario del examen oficial.</p>
    <label class="field"><span>¿Cómo te llamas? (opcional)</span><input type="text" maxlength="24" autocomplete="given-name" placeholder="Tu nombre"></label>
    <p class="w-name" aria-live="polite"></p>
    <div class="row end"><button class="btn primary" data-v="go">Subir al tren</button></div>
  </div>`, { dismiss: false });
  const inp = $('input', el), out = $('.w-name', el);
  inp.addEventListener('input', () => { out.innerHTML = inp.value.trim() ? `En ruso se escribe: <b class="cy">${esc(esToCyr(inp.value.trim()))}</b>` : ''; });
  done.then(() => {
    store.setName(inp.value);
    store.S.intro = true; store.save(true);
    go('viaje'); dispatchEvent(new HashChangeEvent('hashchange'));
  });
}
