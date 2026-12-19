// Sonido: la voz rusa (clips grabados con una voz neuronal libre, ver tools/make_audio.py) y los efectos del juego,
// sintetizados al vuelo con WebAudio (no hay ficheros de efectos).
import { S, track } from './store.js';
import { audioKey } from './text.js';

let ctx = null, master = null;
const buffers = new Map();   // clave → AudioBuffer (o promesa)
let current = null;          // la voz que está sonando

export function unlockAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}
// el primer toque en la página desbloquea el audio (iPhone y Chrome lo exigen)
for (const ev of ['pointerdown', 'keydown', 'touchend']) addEventListener(ev, unlockAudio, { capture: true, passive: true });

const url = (key) => `assets/audio/${key}.mp3`;

function loadBuffer(key) {
  if (buffers.has(key)) return Promise.resolve(buffers.get(key));
  const p = fetch(url(key))
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
    .then((ab) => new Promise((res, rej) => unlockAudio().decodeAudioData(ab, res, rej)))
    .then((buf) => { buffers.set(key, buf); return buf; })
    .catch((e) => { buffers.delete(key); throw e; });
  buffers.set(key, p);
  return p;
}
export function preload(keys) { if (!S.set.voice) return; for (const k of keys) loadBuffer(k).catch(() => {}); }

// Voz. key: nombre del clip (palabra, letra «L_3», sílaba «s_ma»). slow: más despacio sin cambiar el tono.
export async function say(key, { slow = false, fallbackText = '' } = {}) {
  if (!S.set.voice) return;
  track('listen');
  stopVoice();
  if (slow) {
    const a = new Audio(url(key));
    a.preservesPitch = true; a.mozPreservesPitch = true; a.webkitPreservesPitch = true;
    a.playbackRate = 0.7;
    current = { stop: () => a.pause() };
    a.play().catch(() => speak(fallbackText));
    return;
  }
  try {
    const c = unlockAudio();
    const buf = await loadBuffer(key);
    const src = c.createBufferSource();
    src.buffer = buf;
    const g = c.createGain(); g.gain.value = 1;
    src.connect(g); g.connect(master);
    src.start();
    current = { stop: () => { try { src.stop(); } catch { /* ya paró */ } } };
    return new Promise((res) => { src.onended = res; });
  } catch {
    speak(fallbackText);
  }
}
export function stopVoice() { if (current) { current.stop(); current = null; } if (window.speechSynthesis) speechSynthesis.cancel(); }
export const sayWord = (w, opts) => say(w.key, { fallbackText: w.plain, ...opts });

// voz del sistema (para textos libres del conversor): solo si el móvil tiene una voz rusa
export function russianVoice() {
  if (!window.speechSynthesis) return null;
  return speechSynthesis.getVoices().find((v) => /^ru(-|_|$)/i.test(v.lang)) || null;
}
export function speak(text, rate = 0.85) {
  if (!text || !window.speechSynthesis) return false;
  const v = russianVoice();
  if (!v) return false;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v; u.lang = v.lang; u.rate = rate;
  speechSynthesis.cancel(); speechSynthesis.speak(u);
  return true;
}
// reproduce varios clips seguidos (frases del conversor formadas por palabras conocidas)
export async function sayChain(keys) { for (const k of keys) { await say(k); await new Promise((r) => setTimeout(r, 90)); } }
export { audioKey };

// ---------------------------------------------------------------- efectos
function tone(freq, t0, dur, { type = 'sine', vol = 0.2, attack = 0.005, slide = 0, out = master } = {}) {
  const c = ctx, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t0);
  if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t0 + dur);
  g.gain.setValueAtTime(0, t0);
  g.gain.linearRampToValueAtTime(vol, t0 + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g); g.connect(out);
  o.start(t0); o.stop(t0 + dur + 0.05);
}
function noise(t0, dur, { vol = 0.2, freq = 1200, q = 1, type = 'bandpass' } = {}) {
  const c = ctx, n = Math.floor(c.sampleRate * dur);
  const b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n);
  const s = c.createBufferSource(); s.buffer = b;
  const f = c.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
  const g = c.createGain(); g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(master); s.start(t0);
}
// campanita: parciales inarmónicos como una campana pequeña
function bell(freq, t0, vol = 0.12, dur = 0.9) {
  [[1, 1], [2.01, 0.5], [2.76, 0.32], [5.4, 0.12]].forEach(([m, v]) => tone(freq * m, t0, dur / m ** 0.3, { vol: vol * v, attack: 0.002 }));
}

const SFX = {
  tap: (t) => tone(880, t, 0.05, { type: 'triangle', vol: 0.05 }),
  pick: (t) => tone(620, t, 0.07, { type: 'triangle', vol: 0.08, slide: 1.3 }),
  good: (t) => { bell(1318.5, t, 0.11); bell(1975.5, t + 0.09, 0.1); },
  bad: (t) => { tone(220, t, 0.22, { type: 'square', vol: 0.05, slide: 0.7 }); tone(165, t + 0.08, 0.25, { type: 'sine', vol: 0.12, slide: 0.8 }); },
  combo: (t, n = 1) => bell(1046.5 * 2 ** (Math.min(n, 12) / 12), t, 0.09, 0.5),
  stroke: (t) => { tone(740, t, 0.12, { type: 'sine', vol: 0.1, slide: 1.5 }); },
  letter: (t) => { [784, 988, 1175, 1568].forEach((f, i) => bell(f, t + i * 0.07, 0.07, 0.7)); },
  stamp: (t) => { noise(t, 0.12, { vol: 0.5, freq: 180, q: 0.7, type: 'lowpass' }); tone(90, t, 0.18, { vol: 0.3, slide: 0.5 }); },
  // silbato de tren: tres tonos desafinados con un poco de soplido
  whistle: (t) => {
    const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.08);
    g.gain.setValueAtTime(0.09, t + 0.75); g.gain.linearRampToValueAtTime(0, t + 1.0); g.connect(master);
    [523.25, 659.25, 783.99].forEach((f) => {
      const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f * 0.96, t);
      o.frequency.linearRampToValueAtTime(f, t + 0.12);
      const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2200;
      o.connect(lp); lp.connect(g); o.start(t); o.stop(t + 1.05);
    });
    noise(t, 1.0, { vol: 0.04, freq: 3000, q: 0.5 });
  },
  fanfare: (t) => {
    [[523.25, 0], [659.25, 0.12], [783.99, 0.24], [1046.5, 0.38]].forEach(([f, d]) => {
      tone(f, t + d, 0.5, { type: 'triangle', vol: 0.12 }); bell(f * 2, t + d, 0.05, 0.6);
    });
    tone(1046.5, t + 0.55, 0.9, { type: 'triangle', vol: 0.1 }); tone(1318.5, t + 0.55, 0.9, { type: 'triangle', vol: 0.07 });
  },
  fail: (t) => { [392, 349.2, 311.1].forEach((f, i) => tone(f, t + i * 0.18, 0.35, { type: 'triangle', vol: 0.1 })); },
  pop: (t) => { tone(500, t, 0.08, { type: 'sine', vol: 0.15, slide: 2.2 }); },
  tick: (t) => tone(1500, t, 0.03, { type: 'square', vol: 0.03 }),
  xp: (t) => { tone(1200, t, 0.06, { type: 'triangle', vol: 0.05, slide: 1.4 }); },
};
export function sfx(name, arg) {
  if (!S.set.sound) return;
  const c = unlockAudio();
  if (!c || !SFX[name]) return;
  try { SFX[name](c.currentTime + 0.01, arg); } catch { /* el contexto aún no está listo */ }
}
export function vibrate(ms) { if (S.set.sound && navigator.vibrate) try { navigator.vibrate(ms); } catch { /* sin vibración */ } }
