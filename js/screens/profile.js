// Perfil: rango, estadísticas, sellos del pasaporte (logros), ajustes, instalar, copia del progreso y créditos.
import { ACHIEVEMENTS, rankOf, RANKS, STATIONS } from '../data/route.js';
import * as store from '../core/store.js';
import { h, $, $$, esc, ru, icon, fmtNum, confirmBox, toast, sheet } from '../core/ui.js';
import { say, sfx, russianVoice } from '../core/audio.js';
import { esToCyr, audioKey } from '../core/text.js';
import { VERSION } from '../version.js';
import { refreshFx } from '../core/fx.js';
import { topbar } from './home.js';

export function renderProfile(root, { go }) {
  const S = store.S;
  const rk = rankOf(S.xp);
  const stat = (n, label, ic) => `<div class="stat">${icon(ic)}<b>${n}</b><span>${label}</span></div>`;
  const a1 = (s) => s.type.startsWith('a1');
  const count = (f) => `${STATIONS.filter((s) => f(s) && store.done(s.id)).length}/${STATIONS.filter(f).length}`;
  const toggle = (k, label, desc) => `<label class="toggle"><span><b>${label}</b><small>${desc}</small></span><input type="checkbox" data-set="${k}" ${S.set[k] !== false ? 'checked' : ''}><i></i></label>`;
  const el = h(`<div class="screen profile">
    ${topbar()}
    <section class="card rank-card">
      <button class="rk-name" data-say="${audioKey(rk.ru)}"><span class="cy" lang="ru">${ru(rk.ru)}</span>${icon('speaker')}</button>
      <p class="rk-es">${esc(rk.es)} · nivel ${rk.level} de ${RANKS.length}${S.name ? ` · <span class="cy">${esc(esToCyr(S.name))}</span>` : ''}</p>
      <div class="xp-track"><i style="width:${rk.pct * 100}%"></i></div>
      <p class="rk-next">${rk.next ? `${fmtNum(rk.next.xp - S.xp)} XP para <span class="cy">${esc(rk.next.ru.replace(/'/g, ''))}</span> (${esc(rk.next.es)})` : '¡Rango máximo!'}</p>
    </section>
    <div class="stats">
      ${stat(fmtNum(S.xp), 'XP', 'bolt')}
      ${stat(count((s) => !a1(s)), 'paradas del alfabeto', 'train')}
      ${stat(count(a1), 'paradas de ruso', 'flag')}
      ${stat(`${store.masteredLetters()}/33`, 'letras dominadas', 'abc')}
      ${stat(fmtNum(S.tot.read || 0), 'palabras leídas', 'book')}
      ${stat(`${Object.keys(S.tr).length}/66`, 'letras trazadas', 'pen')}
    </div>
    <section class="card passport">
      <h2>Sellos del pasaporte <small>${Object.keys(S.ach).length} de ${ACHIEVEMENTS.length}</small></h2>
      <div class="stamps">${ACHIEVEMENTS.map((a, i) => `<button class="stampbox ${S.ach[a.id] ? 'got' : ''}" data-a="${a.id}" style="--rot:${((i * 37) % 17) - 8}deg">${icon(a.icon)}<span>${esc(a.title)}</span></button>`).join('')}</div>
    </section>
    <section class="card settings">
      <h2>Ajustes</h2>
      <label class="field"><span>Tu nombre</span><input type="text" class="name" maxlength="24" value="${esc(S.name)}" placeholder="Para saludarte en ruso"></label>
      <p class="name-cyr">${S.name ? `En cirílico: <b class="cy">${esc(esToCyr(S.name))}</b>` : ''}</p>
      ${toggle('voice', 'Voz rusa', 'Pronunciación de letras y palabras')}
      ${toggle('sound', 'Efectos y vibración', 'Campanitas, silbato del tren…')}
      ${toggle('stress', 'Acento tónico', 'Marca la vocal fuerte con una tilde: молоко́')}
      ${toggle('speak', 'Ejercicios de hablar', 'Decir frases en voz alta con el micrófono')}
      <p class="set-note">Para entender lo que dices se usa el reconocimiento de voz del navegador, que en Chrome y Safari envía el audio a sus servidores. El juego no guarda ni envía tu voz. Si lo prefieres, apágalo: no cambia nada más.</p>
      ${toggle('fx', 'Efectos gráficos', 'Aurora, botones con brillo y partículas. Apágalo si el móvil va justo')}
      <div class="set-actions">
        <button class="btn ghost install">${icon('download')} Instalar app</button>
        <button class="btn ghost backup">Copia del progreso</button>
        <button class="btn ghost danger reset">Borrar progreso</button>
      </div>
    </section>
    <section class="card about">
      <h2>Sobre el juego</h2>
      <p><b class="cy">Кириллица Экспресс</b> · versión ${VERSION}. Aprende a leer, escribir y pronunciar el alfabeto ruso viajando en el Transiberiano y, en los dos viajes siguientes, ruso de nivel A1 con el temario del examen oficial ТРКИ / TORFL (el juego no da el título: lo dan los centros autorizados).</p>
      <p class="small">Voces rusas: Vosk-TTS de Alpha Cephei (licencia Apache 2.0). Tipografías: Unbounded, Golos Text y Marck Script (SIL Open Font License). Todo funciona sin conexión una vez instalado.${russianVoice() ? '' : ' Tu navegador no tiene voz rusa propia: el conversor solo puede leer en voz alta las palabras del juego.'}</p>
    </section>
  </div>`);
  root.replaceChildren(el);
  el.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-say]'); if (b) { say(b.dataset.say); return; }
    const a = e.target.closest('[data-a]');
    if (a) {
      const A = ACHIEVEMENTS.find((x) => x.id === a.dataset.a);
      sheet(`<div class="ach-sheet ${S.ach[A.id] ? 'got' : ''}"><div class="stampbox big ${S.ach[A.id] ? 'got' : ''}">${icon(A.icon)}</div><h3>${esc(A.title)}</h3><p>${esc(A.desc)}</p><p class="small">${S.ach[A.id] ? `Conseguido el ${S.ach[A.id].split('-').reverse().join('/')}` : 'Aún por conseguir'}</p><div class="row end"><button class="btn primary" data-v="ok">Cerrar</button></div></div>`);
      return;
    }
    if (e.target.closest('.install')) { window.__app.installApp(); return; }
    if (e.target.closest('.reset')) {
      if (await confirmBox('¿Borrar todo el progreso?', 'Se pierden las estaciones, la XP, la racha y los sellos. No se puede deshacer.', 'Borrar', 'Cancelar')) { store.reset(); toast('Progreso borrado'); go('viaje'); }
      return;
    }
    if (e.target.closest('.backup')) backup();
  });
  el.addEventListener('change', (e) => {
    const t = e.target;
    if (t.dataset.set) { store.setSetting(t.dataset.set, t.checked); sfx('tap'); if (t.dataset.set === 'fx') refreshFx(); }
  });
  const nameIn = $('.name', el);
  nameIn.addEventListener('input', () => { $('.name-cyr', el).innerHTML = nameIn.value.trim() ? `En cirílico: <b class="cy">${esc(esToCyr(nameIn.value.trim()))}</b>` : ''; });
  nameIn.addEventListener('change', () => store.setName(nameIn.value));
  return { destroy: () => store.setName(nameIn.value) };
}

function backup() {
  const { el } = sheet(`<h3>Copia del progreso</h3><p>Guarda este texto para pasar tu progreso a otro móvil o navegador, o pega aquí uno que hayas guardado.</p>
    <textarea class="backup-text" rows="5" spellcheck="false">${esc(store.exportData())}</textarea>
    <div class="row end"><button class="btn ghost copyb">${icon('copy')} Copiar</button><button class="btn primary restore">Cargar este texto</button></div>`);
  const ta = $('.backup-text', el);
  $('.copyb', el).addEventListener('click', async () => { try { await navigator.clipboard.writeText(ta.value); toast('Copiado', { icon: 'copy' }); } catch { ta.select(); } });
  $('.restore', el).addEventListener('click', async () => {
    try { store.importData(ta.value); toast('Progreso cargado'); location.hash = '#/viaje'; location.reload(); } catch (err) { toast(esc(err.message || 'Ese texto no es una copia válida'), { icon: 'info' }); }
  });
}
