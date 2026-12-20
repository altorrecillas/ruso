// Comprueba la regla de oro del juego: nunca se pregunta lo que no se ha enseñado antes.
// Juega (sin pantalla) todas las estaciones, controles, lecciones de la central, retos del día, repasos y preguntas del
// «Exprés» con varios jugadores de prueba, y mira ejercicio a ejercicio que lo que pide saber se haya presentado ya
// en una tarjeta, ese día u otro anterior.
// Uso: node tools/check_taught.mjs [semillas=8]
const mem = new Map();
globalThis.localStorage = { getItem: (k) => (mem.has(k) ? mem.get(k) : null), setItem: (k, v) => { mem.set(k, String(v)); }, removeItem: (k) => { mem.delete(k); } };

const store = await import('../js/core/store.js');
const { WORDS } = await import('../js/data/words.js');
const { STATIONS } = await import('../js/data/route.js');
const { COURSE } = await import('../js/data/course.js');
const { ALARM_UNITS, ALARM_CALLS } = await import('../js/data/extras.js');
const B = await import('../js/game/build.js');
const T = await import('../js/game/taught.js');
const { Rng } = await import('../js/core/rng.js');

const SEEDS = +process.argv[2] || 8;
const errs = [];
const stat = { planes: 0, ejercicios: 0, tarjetas: 0, significado: 0, adivinar: 0 };
const name = (id) => `«${WORDS[id].src.replace(/'/g, '')}»`;

// lo que cada ejercicio exige saber (escrito aparte del juego, a propósito, para no heredar sus despistes)
function demands(it) {
  switch (it.type) {
    case 'word_meaning': return it.guess ? [] : [it.w];
    case 'es_ru': return [it.w];
    case 'wpairs': return it.ws;
    case 'order': return it.mode === 'es' ? [it.w] : [];
    case 'choice': return it.kind === 'number' ? [it.w] : [];
    default: return [];
  }
}
// «juega» un plan: las tarjetas enseñan (como en el juego) y cada pregunta se coteja con lo enseñado hasta ese momento
function play(plan, who) {
  stat.planes++;
  for (const it of plan.items) {
    stat.ejercicios++;
    if (it.type === 'vocab') { stat.tarjetas++; T.markSeen(it.ws); if (!it.ws.length) errs.push(`${who}: tarjeta vacía`); continue; }
    if (it.type === 'word_meaning') stat.significado++;
    if (it.guess) {
      stat.adivinar++;
      const w = WORDS[it.w];
      if (!w.tags.includes('cog') || !w.tags.includes('sign')) errs.push(`${who}: se pide adivinar ${name(it.w)}, que no es un cartel internacional`);
    }
    for (const id of demands(it)) if (!T.seen(WORDS[id])) errs.push(`${who}: ${it.type}${it.mode ? '/' + it.mode : ''} pregunta ${name(id)} sin haberlo enseñado`);
  }
}
const extras = (who, seed) => {
  play(B.dailyPlan(), `${who} · reto del día`);
  play(B.reviewPlan(), `${who} · repaso`);
  const r = new Rng(seed);
  for (let i = 0; i < 25; i++) play({ items: [B.quickQuestion(r)] }, `${who} · exprés`);
  for (const o of B.sentencePool()) if (!T.seen(WORDS[o.w])) errs.push(`${who} · frases contrarreloj: ${name(o.w)} sin haberla enseñado`);
};
const lessonOf = (u, replay) => B.extraPlan(u.id, ALARM_UNITS.map((x) => x.id), { replay, title: u.title });

for (let seed = 1; seed <= SEEDS; seed++) {
  // 1 · jugador nuevo: todo el viaje en orden, con reto, repaso y juegos entre estación y estación, y repitiendo cada una
  store.reset();
  extras(`nuevo#${seed} · sin empezar`, seed);
  for (const st of STATIONS) {
    play(B.stationPlan(st.id, { replay: false, seed: seed * 1000 + STATIONS.indexOf(st) }), `nuevo#${seed} · ${st.id}`);
    store.stationResult(st.id, 3);
    extras(`nuevo#${seed} · tras ${st.id}`, seed + 7);
    play(B.stationPlan(st.id, { replay: true, seed: seed * 2000 + STATIONS.indexOf(st) }), `nuevo#${seed} · ${st.id} (repetida)`);
  }
  // 2 · la central de alarmas, sin haber hecho nada más
  store.reset();
  for (const u of ALARM_UNITS) {
    play(lessonOf(u, false), `central#${seed} · ${u.id}`);
    store.S.X[u.id] = 3;
    play(lessonOf(u, true), `central#${seed} · ${u.id} (repetida)`);
  }
  for (const c of ALARM_CALLS) play(B.callPlan(c, ALARM_CALLS), `central#${seed} · ${c.id}`);
  // 3 · quien entra por la prueba de nivel: aprueba el examen final del alfabeto sin haber visto ninguna tarjeta
  store.reset();
  const fin = STATIONS.find((s) => s.type === 'final');
  play(B.stationPlan(fin.id, { seed }), `nivel#${seed} · ${fin.id}`);
  store.stationResult(fin.id, 3);
  extras(`nivel#${seed} · tras el examen`, seed);
  for (const st of STATIONS.filter((s) => s.type !== 'final')) {
    play(B.stationPlan(st.id, { replay: store.done(st.id), seed: seed * 3000 + STATIONS.indexOf(st) }), `nivel#${seed} · ${st.id}`);
    store.stationResult(st.id, 3);
  }
  extras(`nivel#${seed} · al final`, seed);
  // 4 · partida guardada con una versión anterior (sin registro de lo enseñado): todo hecho, y ahora repasa y repite
  store.reset();
  const old = JSON.parse(store.exportData());
  delete old.seen;
  for (const st of STATIONS) old.st[st.id] = { stars: 3, plays: 1 };
  for (const u of ALARM_UNITS) old.X[u.id] = 3;
  for (const w of WORDS.slice(0, 400)) old.W[w.plain.toLowerCase()] = { b: 1, ok: 1, ko: 1, t: 0 };
  store.importData(JSON.stringify(old));
  extras(`antiguo#${seed} · al actualizar`, seed);
  for (const st of STATIONS) {
    play(B.stationPlan(st.id, { replay: true, seed: seed * 4000 + STATIONS.indexOf(st) }), `antiguo#${seed} · ${st.id} (repetida)`);
    if (STATIONS.indexOf(st) % 5 === 0) extras(`antiguo#${seed} · tras ${st.id}`, seed + 3);
  }
  for (const u of ALARM_UNITS) play(lessonOf(u, true), `antiguo#${seed} · ${u.id} (repetida)`);
}

// todo el vocabulario y todas las frases de cada lección llegan a presentarse en su primera pasada
store.reset();
for (const st of STATIONS.filter((s) => s.type === 'a1')) {
  play(B.stationPlan(st.id, { seed: 5 }), `cobertura · ${st.id}`);
  const U = COURSE[st.id];
  for (const id of [...U.words.map((x) => x.id), ...U.say]) if (!T.seen(WORDS[id])) errs.push(`${st.id}: ${name(id)} no sale en ninguna tarjeta de su lección`);
  store.stationResult(st.id, 3);
}
store.reset();
for (const u of ALARM_UNITS) {
  play(lessonOf(u, false), `cobertura · ${u.id}`);
  const U = COURSE[u.id];
  for (const id of [...U.words.map((x) => x.id), ...U.say]) if (!T.seen(WORDS[id])) errs.push(`${u.id}: ${name(id)} no sale en ninguna tarjeta de su lección`);
}

const uniq = [...new Set(errs)];
console.log(`${stat.planes} planes, ${stat.ejercicios} ejercicios: ${stat.tarjetas} tarjetas de presentación, ${stat.significado} preguntas de significado (${stat.adivinar} de carteles internacionales, que se adivinan leyendo).`);
if (B.net.fixed) uniq.push(`la red de seguridad ha tenido que actuar ${B.net.fixed} veces: algún plan se monta sin presentar lo que pregunta`);
if (uniq.length) { console.log(`\n${uniq.length} FALLOS:`); uniq.slice(0, 60).forEach((e) => console.log(' - ' + e)); process.exit(1); }
console.log('Todo bien: nada se pregunta sin haberlo enseñado antes.');
