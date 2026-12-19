// Texto ruso: acento tónico, transliteración pensada para hispanohablantes y pronunciación real.
//
// En los datos el acento se marca con un apóstrofo detrás de la vocal tónica: «молоко'».
// - plain():    «молоко»            (lo que se escribe)
// - accented(): «молоко́»            (con la tilde rusa de los libros de texto)
// - translit(): «molokó»            (se lee letra a letra; х = j, ч = ch, ш = sh…)
// - sounds():   «malakó»            (cómo suena de verdad: О átona = А, sordas al final…)

const ACUTE = '\u0301';
const VOW = 'аеёиоуыэюя';
const isVowel = (c) => !!c && VOW.includes(c);
const isCyr = (c) => /[а-яё]/i.test(c);

const BASE = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', ж: 'zh', з: 'z', и: 'i', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o',
  п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'j', ц: 'ts', ч: 'ch', ш: 'sh', щ: 'sch', ы: 'y',
  э: 'e', ъ: '', ь: "'",
};
const ACC = { a: 'á', e: 'é', i: 'í', o: 'ó', u: 'ú', y: 'ý' };

// «до свида'ния» → [{w:'до', s:-1}, ' ', {w:'свидания', s:5}]
export function tokens(src) {
  const out = [];
  const re = /([А-Яа-яЁё'\u0301]+)|([^А-Яа-яЁё'\u0301]+)/g;
  let m;
  while ((m = re.exec(src.normalize('NFC')))) {
    if (m[2]) { out.push(m[2]); continue; }
    let w = '', s = -1;
    for (const ch of m[1]) {
      if (ch === "'" || ch === ACUTE) { if (w.length) s = w.length - 1; }
      else w += ch;
    }
    if (s < 0) { // sin marca: la ё siempre es tónica; una sola vocal, también
      const lw = w.toLowerCase();
      const yo = lw.indexOf('ё');
      if (yo >= 0) s = yo;
    }
    out.push({ w, s });
  }
  return out;
}

const vowelCount = (w) => [...w.toLowerCase()].filter(isVowel).length;

export const plain = (src) => tokens(src).map((t) => (typeof t === 'string' ? t : t.w)).join('');

// con tilde rusa sobre la vocal tónica (solo en palabras de más de una sílaba y nunca sobre la ё)
export function accented(src) {
  return tokens(src).map((t) => {
    if (typeof t === 'string') return t;
    if (t.s < 0 || vowelCount(t.w) < 2 || t.w[t.s].toLowerCase() === 'ё') return t.w;
    return t.w.slice(0, t.s + 1) + ACUTE + t.w.slice(t.s + 1);
  }).join('');
}

function translitWord(w, s) {
  const lw = w.toLowerCase();
  const many = vowelCount(w) > 1;
  let out = '';
  for (let i = 0; i < lw.length; i++) {
    const c = lw[i], prev = lw[i - 1] || '', next = lw[i + 1] || '';
    const iot = !prev || isVowel(prev) || prev === 'ь' || prev === 'ъ';
    let r;
    switch (c) {
      case 'е': r = iot ? 'ye' : 'e'; break;
      case 'ё': r = iot ? 'yo' : (prev && 'жшчщц'.includes(prev) ? 'o' : 'io'); break;
      case 'ю': r = iot ? 'yu' : 'iu'; break;
      case 'я': r = iot ? 'ya' : 'ia'; break;
      case 'й': r = (!prev || isVowel(next)) ? 'y' : (!next && (prev === 'и' || prev === 'ы')) ? '' : 'i'; break;
      case 'г': r = next && 'еиэ'.includes(next) ? 'gu' : 'g'; break;
      default: r = BASE[c] ?? c;
    }
    if (many && i === s && r) { // tilde española sobre la vocal tónica
      const k = r.search(/[aeiouy](?!.*[aeiouy])/);
      if (k >= 0) r = r.slice(0, k) + ACC[r[k]] + r.slice(k + 1);
    }
    if (w[i] !== c && r) r = r[0].toUpperCase() + r.slice(1);
    out += r;
  }
  return out;
}

export const translit = (src) => tokens(src).map((t) => (typeof t === 'string' ? t : translitWord(t.w, t.s))).join('');

// Pronunciación: reescribe la palabra en cirílico tal como suena y devuelve el texto con su apóstrofo de acento.
const V2U = { б: 'п', в: 'ф', г: 'к', д: 'т', ж: 'ш', з: 'с' };
const U2V = { п: 'б', ф: 'в', к: 'г', т: 'д', ш: 'ж', с: 'з' };
const DEVOICERS = 'пфктшсхцчщ';
const VOICERS = 'бгджз'; // la в no sonoriza a la anterior

// letra a letra, cómo suena (a[i] es lo que suena la letra i de lw). stress: índice de la vocal tónica,
// -1 si no está marcada (una sola vocal: esa), NONE si la palabra va sin acento (preposiciones, «не»…)
const NONE = -2;
// grupos de consonantes que no suenan como se escriben: una se calla (по́здно «pózna», со́лнце «sóntse») o se funden (сча́стье «schástie»)
const CLUSTERS = [['здн', ['з', '', 'н']], ['стн', ['с', '', 'н']], ['стл', ['с', '', 'л']], ['лнц', ['', 'н', 'ц']], ['рдц', ['р', '', 'ц']],
  ['чувств', ['ч', 'у', '', 'с', 'т', 'в']], ['здравств', ['з', 'д', 'р', 'а', '', 'с', 'т', 'в']], ['сч', ['щ', '']], ['жч', ['щ', '']], ['зж', ['ж', 'ж']], ['гк', ['х', 'к']],
  // los números compuestos: пятьдеся́т «pidisiát», пятьсо́т «pitsót», шестьсо́т «shissót»
  ['тьд', ['', '', 'д']], ['тьс', ['ц', '', '']], ['стьс', ['с', '', '', 'с']]];
// acaban en -ого / -его pero no son genitivos: ahí la г sí suena «g»
const NOT_GEN = new Set(['много', 'немного', 'намного', 'дорого', 'недорого', 'строго', 'убого']);
function phonArr(lw, s, tail = lw) {
  const a = [...lw];
  const n = a.length;
  let stress = s;
  if (stress === -1) { const v = a.map((c, i) => (isVowel(c) ? i : -1)).filter((i) => i >= 0); if (v.length === 1) stress = v[0]; }
  if (stress >= 0 || stress === NONE) {
    for (let i = 0; i < n; i++) {
      const c = lw[i];
      if (!isVowel(c) || i === stress) continue;
      const prev = lw[i - 1] || '';
      const last = i === n - 1 && stress !== NONE;
      if (c === 'о') a[i] = 'а';
      else if (c === 'е' || c === 'я') {
        if (!prev || isVowel(prev) || prev === 'ь' || prev === 'ъ') { if (i < stress) a[i] = 'йи'; }
        else if (!last) a[i] = 'и';
      } else if (c === 'а' && (prev === 'ч' || prev === 'щ') && i < stress) a[i] = 'и';
    }
  }
  for (const [pat, rep] of CLUSTERS) for (let i = lw.indexOf(pat); i >= 0; i = lw.indexOf(pat, i + 1)) rep.forEach((r, k) => { a[i + k] = r; });
  // los verbos en -тся y -ться acaban sonando «tsa»: у́чится «úchitsa», учи́ться «uchítsa»
  const refl = lw.match(/т(ь?)ся$/);
  if (refl && n > refl[0].length) { const i = n - refl[0].length; a[i] = 'ц'; if (refl[1]) a[i + 1] = ''; a[n - 2] = ''; a[n - 1] = 'а'; }
  // el genitivo en -ого / -его suena «-ovo / -evo»: но́вого «nóvava», кого́ «kavó»
  if (tail.length > 3 && /[ое]го$/.test(tail) && !NOT_GEN.has(tail)) a[n - 2] = 'в';
  for (let i = n - 1; i >= 0; i--) {
    const c = a[i];
    if (c.length !== 1 || isVowel(c) || c === 'ь' || c === 'ъ') continue;
    let j = i + 1;
    while (j < n && (a[j] === 'ь' || a[j] === 'ъ' || a[j] === '')) j++;
    if (j >= n) { if (V2U[c]) a[i] = V2U[c]; continue; }
    const nx = a[j][0];
    if (DEVOICERS.includes(nx) && V2U[c]) a[i] = V2U[c];
    else if (VOICERS.includes(nx) && U2V[c]) a[i] = U2V[c];
  }
  return { a, stress };
}
// vuelve a poner las mayúsculas del original y el apóstrofo de acento
function renderPhon(w, a, stress) {
  let out = '';
  for (let i = 0; i < a.length; i++) {
    let r = a[i];
    if (r && w[i] !== w[i].toLowerCase()) r = r[0].toUpperCase() + r.slice(1);
    out += r;
    if (i === stress) out += "'";
  }
  return out;
}
function phoneticWord(w, s) { const { a, stress } = phonArr(w.toLowerCase(), s); return renderPhon(w, a, stress); }

// palabras que no se pronuncian como se escriben
const PHON_EXC = { что: "што'", чтобы: "што'бы", сегодня: "сиво'дня", здравствуйте: "здра'ствуйте", его: "йиво'", ничего: "ничиво'", конечно: "кане'шна" };
// palabras que van pegadas a la siguiente, sin acento propio: «в Испа'нии» suena «виспа'нии», «не зна'ю» suena «низна'ю»
const CLITICS = new Set(['в', 'к', 'с', 'не', 'ни', 'на', 'до', 'по', 'за', 'из', 'от', 'о', 'об', 'у', 'без', 'под', 'над', 'при', 'про']);

export function phonetic(src) {
  const t = tokens(src);
  let out = '';
  for (let i = 0; i < t.length; i++) {
    const x = t[i];
    if (typeof x === 'string') { out += x; continue; }
    const lw = x.w.toLowerCase();
    if (PHON_EXC[lw]) { const e = PHON_EXC[lw]; out += x.w[0] !== lw[0] ? e[0].toUpperCase() + e.slice(1) : e; continue; }
    const gap = t[i + 1], nx = t[i + 2];
    if (x.s < 0 && CLITICS.has(lw) && typeof gap === 'string' && /^[ -]$/.test(gap) && nx && typeof nx !== 'string' && !CLITICS.has(nx.w.toLowerCase()) && !PHON_EXC[nx.w.toLowerCase()]) {
      // se pronuncian juntas: la preposición se contagia de la palabra siguiente y pierde el acento
      const nlw = nx.w.toLowerCase();
      let ns = nx.s;
      if (ns < 0) { const v = [...nlw].map((c, k) => (isVowel(c) ? k : -1)).filter((k) => k >= 0); if (v.length === 1) ns = v[0]; }
      const { a } = phonArr(lw + nlw, ns >= 0 ? lw.length + ns : NONE, nlw);
      out += renderPhon(x.w, a.slice(0, lw.length), -1) + gap + renderPhon(nx.w, a.slice(lw.length), ns);
      i += 2;
      continue;
    }
    out += phoneticWord(x.w, x.s);
  }
  return out;
}

// cómo suena, en letras españolas (o la pronunciación fijada a mano para las excepciones)
export const sounds = (src, override) => override || translit(phonetic(src));

// letras (en mayúscula) que hacen falta para leer el texto
export function lettersOf(src) {
  const set = new Set();
  for (const ch of plain(src).toUpperCase()) if (isCyr(ch)) set.add(ch);
  return set;
}

// nombre de fichero de audio: sólo ASCII, una letra rusa → siempre lo mismo (así nunca chocan dos palabras)
const KEYMAP = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'yo', ж: 'zh', з: 'z', и: 'i', й: 'j', к: 'k', л: 'l', м: 'm',
  н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: 'q', ы: 'y', ь: 'x', э: 'eh', ю: 'yu', я: 'ya',
};
export function audioKey(src) {
  const t = [...plain(src).toLowerCase()].map((c) => KEYMAP[c] ?? c).join('')
    .replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  return t || 'x';
}

export const vowelsIn = (w) => [...plain(w).toLowerCase()].map((c, i) => (isVowel(c) ? i : -1)).filter((i) => i >= 0);
export const stressOf = (src) => { const t = tokens(src).find((x) => typeof x !== 'string'); return t ? t.s : -1; };
export { isVowel, isCyr };

// ---------------------------------------------------------------------------------------------------------------
// Castellano → cirílico: escribe los SONIDOS del español con letras rusas, como hacen los rusos con nuestros nombres
// (Alejandro → Алехандро, Sevilla → Севилья, España → Эспанья). No traduce.
const ES_V = 'aeiouáéíóúü';
const esBase = (c) => ({ á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u', ü: 'u' }[c] || c);
const esVowel = (c) => !!c && ES_V.includes(c);
const IOT = { a: 'я', e: 'е', o: 'о', u: 'ю', i: 'и' }; // vocal detrás de ll, ñ o y consonante

function esWord(w) {
  const s = w.toLowerCase();
  let out = '';
  let prevSound = ''; // última letra que suena (la h no cuenta)
  let iot = false;    // la vocal siguiente va «con y» (lla → лья, ya → я)
  for (let i = 0; i < s.length; i++) {
    const c = s[i], b = esBase(c), n = s[i + 1] || '', nb = esBase(n), n2 = s[i + 2] || '';
    let r = '';
    if (esVowel(c)) {
      if (iot) { r = IOT[b]; if (b === 'o' && !/ь$/.test(out)) r = 'йо'; iot = false; }
      else if (b === 'a') r = prevSound === 'i' ? 'я' : 'а';
      else if (b === 'e') r = !prevSound ? 'э' : esVowel(prevSound) ? (esBase(prevSound) === 'i' ? 'е' : 'э') : 'е';
      else if (b === 'i') r = (c === 'i' && esVowel(prevSound) && esBase(prevSound) !== 'u' && esBase(prevSound) !== 'i' && !esVowel(n)) ? 'й' : 'и';
      else if (b === 'o') r = 'о';
      else r = 'у';
      prevSound = c; out += r; continue;
    }
    switch (c) {
      case 'h': continue; // muda
      case 'c':
        if (n === 'h') { r = 'ч'; i++; }
        else r = 'eiéí'.includes(n) && n ? 'с' : 'к';
        break;
      case 'l':
        if (n === 'l') { i++; r = 'ль'; if (esVowel(s[i + 1])) iot = true; }
        else r = !n || !esVowel(n) ? 'ль' : 'л';
        break;
      case 'ñ': r = 'нь'; if (esVowel(n)) iot = true; break;
      case 'y':
        if (esVowel(n)) { if (prevSound && esVowel(prevSound) && esBase(n) === 'o') r = 'й'; iot = true; if (esBase(n) === 'o') { r = 'й'; iot = false; } }
        else r = prevSound && esVowel(prevSound) ? 'й' : 'и';
        break;
      case 'g':
        if (n && 'eiéí'.includes(n)) r = 'х';
        else if (n === 'u' && n2 && 'eiéí'.includes(n2)) { r = 'г'; i++; }
        else if (n === 'ü') { r = 'гу'; i++; }
        else r = 'г';
        break;
      case 'q': r = 'к'; if (n === 'u') i++; break;
      case 'j': r = 'х'; break;
      case 'z': r = 'с'; break;
      case 'x': r = 'кс'; break;
      case 'v': case 'w': r = 'в'; break;
      case 'b': r = 'б'; break; case 'd': r = 'д'; break; case 'f': r = 'ф'; break; case 'k': r = 'к'; break;
      case 'm': r = 'м'; break; case 'n': r = 'н'; break; case 'p': r = 'п'; break; case 'r': r = 'р'; break;
      case 's': r = 'с'; break; case 't': r = 'т'; break;
      default: r = c;
    }
    if (r) prevSound = c === 'y' && !esVowel(n) ? 'i' : c;
    out += r;
  }
  if (w.length > 1 && w === w.toUpperCase()) return out.toUpperCase();
  if (w[0] !== s[0]) return out[0].toUpperCase() + out.slice(1);
  return out;
}

export const esToCyr = (text) => text.replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g, (w) => esWord(w));
export const hasCyr = (text) => /[А-Яа-яЁё]/.test(text);
export const stripEs = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[¿?¡!.,;:()«»"]/g, '').trim();
