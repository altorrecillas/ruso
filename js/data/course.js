// Segundo viaje: ruso de verdad, nivel A1. Sigue el temario del nivel elemental (ТЭУ, A1) del examen oficial de ruso
// para extranjeros ТРКИ / TORFL: saludos, género, posesivos, «tener», números, presente, dónde (в/на + -е),
// adjetivos, acusativo (-а → -у), la ciudad, días y horas, pasado y futuro.
//
// Cada lección (una estación del mapa) tiene:
//   words  palabras nuevas:  ruso (apóstrofo tras la vocal tónica) | español | emoji | género (m, f, n) | cómo suena (solo excepciones)
//   say    frases:           ruso | español
//   fill   huecos:           frase con [correcta/otra/otra] | español | explicación
//   order  ordenar palabras: frase | palabras de más (trampas) | otros órdenes válidos separados por «;»
//   notes  explicaciones:    { t: título, p: texto }; {ruso|español} en el texto es un botón que se oye
//   dialog diálogo a dos voces (A: voz de hombre, B: voz de mujer) con preguntas de comprensión:
//            # título en español
//            @ nombre de A, nombre de B
//            A: frase rusa | español
//            B: frase rusa | español
//            ? pregunta en español | respuesta correcta | otra | otra
// El tercer viaje (nivel A2, ТБУ) está en course_a2.js con el mismo formato; los diálogos del A1, en dialogs_a1.js.
import { addWord, WORDS } from './words.js';
import { plain, audioKey } from '../core/text.js';
import { A2 } from './course_a2.js';
import { DIALOGS_A1 } from './dialogs_a1.js';

const lines = (b) => (b || '').trim().split('\n').map((l) => l.trim()).filter(Boolean);
let TAGS = ['a1'];

export const COURSE = {};

// un diálogo: quién habla (A: voz de hombre; B: voz de mujer), qué dice y qué se pregunta después
export function parseDialog(text) {
  const D = { title: '', names: ['', ''], lines: [], qs: [] };
  for (const l of lines(text)) {
    if (l[0] === '#') D.title = l.slice(1).trim();
    else if (l[0] === '@') D.names = l.slice(1).split(',').map((x) => x.trim());
    else if (l[0] === '?') { const [q, a, ...rest] = l.slice(1).split('|').map((x) => x.trim()); D.qs.push({ q, a, opts: [a, ...rest] }); }
    else {
      const m = l.match(/^([AB]):\s*(.*)$/);
      if (!m) throw new Error(`Diálogo: línea que no se entiende: «${l}»`);
      const [ru, es = ''] = m[2].split('|').map((x) => x.trim());
      // la voz de mujer tiene su propio audio (f_…); la de hombre usa el de la frase
      D.lines.push({ who: m[1], ru, es, key: (m[1] === 'B' ? 'f_' : '') + audioKey(ru) });
    }
  }
  return D;
}

function unit(id, { words, say, fill, order, notes = [], gender = false, dialog = '' }, lvl = 'a1') {
  TAGS = lvl === 'a1' ? ['a1'] : ['a1', lvl];
  const U = { id, lvl, words: [], say: [], fill: [], order: [], notes, gender, dialog: null };
  for (const l of lines(words)) {
    const [ru, es, emoji = '', g = '', snd = ''] = l.split('|').map((s) => s.trim());
    const w = addWord(`${ru} | ${es} | ${emoji} | ${g} | ${snd}`, TAGS);
    U.words.push({ id: w.id, g: g || null });
  }
  for (const l of lines(say)) {
    const [ru, es, snd = ''] = l.split('|').map((s) => s.trim());
    U.say.push(addWord(`${ru} | ${es} | | | ${snd}`, [...TAGS, 'sent']).id);
  }
  for (const l of lines(fill)) {
    const [txt, es, tip = ''] = l.split('|').map((s) => s.trim());
    const m = txt.match(/\[([^\]]+)\]/);
    const opts = m[1].split('/');
    const full = txt.replace(m[0], opts[0]);
    const w = addWord(`${full} | ${es}`, [...TAGS, 'sent']);
    U.fill.push({ w: w.id, text: txt.replace(m[0], '___'), opts, a: opts[0], tip });
  }
  for (const l of lines(order)) {
    const [ru, extra = '', alts = ''] = l.split('|').map((s) => s.trim());
    const w = addWord(`${ru} | `, [...TAGS, 'sent']);
    U.order.push({ w: w.id, extra: extra.split(/\s+/).filter(Boolean), alts: alts.split(';').map((s) => s.trim()).filter(Boolean) });
  }
  // los botones de las explicaciones también se oyen: se registran como palabras de ejemplo
  for (const n of notes) for (const m of n.p.matchAll(/\{([^|}]+)\|([^}]*)\}/g)) addWord(`${m[1]} | ${m[2]}`, [...TAGS, 'ax']);
  if (dialog) {
    U.dialog = parseDialog(dialog);
    for (const d of U.dialog.lines) if (d.who === 'A') addWord(`${d.ru} | ${d.es}`, [...TAGS, 'dlg']);
  }
  COURSE[id] = U;
}

// las palabras de una frase, como fichas para ordenar (sin signos; con su apóstrofo de acento)
export const sentenceTiles = (src) => src.replace(/[.,!?¡¿—–:;«»"]/g, ' ').split(/\s+/).filter(Boolean);
export const tileKey = (t) => plain(t).toLowerCase();

// ---------------------------------------------------------------- 1 · Sérguiev Posad: saludar y presentarse
unit('sergiev', {
  words: `
    здра'вствуйте | hola (de usted) | 🤝
    приве'т | hola (de tú) | 👋
    до свида'ния | adiós | 🖐️
    пока' | chao, hasta luego | ✌️
    спаси'бо | gracias | 🙏
    пожа'луйста | por favor · de nada | 🙂
    да | sí | ✅
    нет | no | 🙅
    извини'те | perdone | 🙇
    я | yo | 🙋
    ты | tú | 🫵
    вы | vosotros, usted | 👥
    студе'нт | estudiante (chico) | 🧑‍🎓 | m
    студе'нтка | estudiante (chica) | 👩‍🎓 | f
    Испа'ния | España | 🇪🇸 | f
    Росси'я | Rusia | 🪆 | f`,
  say: `
    Меня' зову'т А'нна. | Me llamo Anna.
    Как тебя' зову'т? | ¿Cómo te llamas?
    Как вас зову'т? | ¿Cómo se llama usted?
    О'чень прия'тно. | Encantado. Mucho gusto.
    Я студе'нт. | Soy estudiante.
    Я из Испа'нии. | Soy de España.
    Ты из Росси'и? | ¿Eres de Rusia?
    Как дела'? | ¿Qué tal?
    Хорошо', спаси'бо. | Bien, gracias.
    Здра'вствуйте, я Ива'н. | Buenos días, soy Iván.`,
  fill: `
    [Меня'/Я/Мне] зову'т А'нна. | Me llamo Anna. | Literalmente es «a mí me llaman Anna»: por eso va <b class="cy">меня́</b>, no <b class="cy">я</b>.
    [Как/Ты/Из] тебя' зову'т? | ¿Cómo te llamas? | En ruso se pregunta «¿cómo te llaman?»: <b class="cy">как</b>.
    Я [из/как/ты] Испа'нии. | Soy de España. | «De» un sitio es <b class="cy">из</b>.
    [Здра'вствуйте/Приве'т], Ива'н Петро'вич! | ¡Buenos días, Iván Petróvich! | Con nombre y patronímico se habla de usted: <b class="cy">здра́вствуйте</b>.
    О'чень [прия'тно/спаси'бо/пожа'луйста]. | Encantado. Mucho gusto. | Al conocer a alguien se dice <b class="cy">о́чень прия́тно</b>: «muy agradable».`,
  order: `
    Меня' зову'т А'нна. | я
    Я из Испа'нии. | ты
    Как тебя' зову'т? | ты | Тебя' как зову'т?`,
  notes: [
    { t: 'Tú y usted: ты y вы', p: `<p>Con amigos, familia y niños se habla de <b class="cy">ты</b> (tú). Con desconocidos, gente mayor o en una tienda, de <b class="cy">вы</b> (usted). <b class="cy">Вы</b> también es «vosotros».</p>
      <div class="chips">{приве'т|hola (de tú)}{здра'вствуйте|hola (de usted)}{Как тебя' зову'т?|¿cómo te llamas?}{Как вас зову'т?|¿cómo se llama usted?}</div>` },
    { t: 'Sin «ser» y sin artículos', p: `<p>En presente el ruso no dice «soy», «eres» ni «es»: <b class="cy">Я студе'нт</b> es «yo (soy) estudiante». Tampoco hay artículos: <b class="cy">студе'нт</b> es «un estudiante» o «el estudiante».</p>
      <div class="chips">{Я студе'нт.|soy estudiante}{Я из Испа'нии.|soy de España}{Меня' зову'т А'нна.|me llamo Anna}</div>` },
  ],
});

// ---------------------------------------------------------------- 2 · Pereslavl: ¿qué es esto?, el género
unit('pereslavl', {
  gender: true,
  words: `
    э'то | esto · esto es | 👉
    кто | ¿quién? | ❓
    что | ¿qué? | ❔
    вот | aquí está | 👇
    дом | casa | 🏠 | m
    кни'га | libro | 📕 | f
    окно' | ventana | 🪟 | n
    маши'на | coche | 🚗 | f
    телефо'н | teléfono | 📱 | m
    письмо' | carta | ✉️ | n
    су'мка | bolso | 👜 | f
    ключ | llave | 🔑 | m
    я'блоко | manzana | 🍎 | n
    ма'льчик | niño | 👦 | m
    де'вочка | niña | 👧 | f`,
  say: `
    Кто э'то? | ¿Quién es?
    Что э'то? | ¿Qué es esto?
    Э'то кни'га. | Es un libro.
    Э'то мой дом. | Esta es mi casa.
    Э'то моя' маши'на. | Este es mi coche.
    Э'то моё письмо'. | Esta es mi carta.
    Вот мой дом. | Aquí está mi casa.
    Э'то Анто'н. Он студе'нт. | Este es Antón. Es estudiante.`,
  fill: `
    Э'то [моя'/мой/моё] кни'га. | Este es mi libro. | <b class="cy">кни́га</b> acaba en -а: es femenina (она) → <b class="cy">моя́</b>.
    Э'то [мой/моя'/моё] телефо'н. | Este es mi teléfono. | Acaba en consonante: masculino (он) → <b class="cy">мой</b>.
    Э'то [моё/мой/моя'] окно'. | Esta es mi ventana. | Acaba en -о: neutro (оно) → <b class="cy">моё</b>.
    [Кто/Что] э'то? Э'то ма'льчик. | ¿Quién es? Es un niño. | Por personas (y animales) se pregunta <b class="cy">кто</b>.
    [Что/Кто] э'то? Э'то я'блоко. | ¿Qué es esto? Es una manzana. | Por cosas, <b class="cy">что</b> (se dice «shto»).
    Э'то Анто'н. [Он/Она'/Оно'] студе'нт. | Este es Antón. Es estudiante. | Antón es un chico: <b class="cy">он</b>.`,
  order: `
    Э'то моя' кни'га. | мой
    Э'то мой дом. | моя'
    Э'то Анто'н. Он студе'нт. | она'`,
  notes: [
    { t: '¿Кто? o ¿что?', p: `<p><b class="cy">Кто</b> pregunta por personas y animales; <b class="cy">что</b>, por cosas (se pronuncia «shto»). <b class="cy">Э'то</b> es «esto es», «este es».</p>
      <div class="chips">{Кто э'то?|¿quién es?}{Э'то А'нна.|es Anna}{Что э'то?|¿qué es esto?}{Э'то кни'га.|es un libro}</div>` },
    { t: 'Tres géneros: он, она́, оно́', p: `<p>Cada palabra es masculina, femenina o neutra, y casi siempre se ve en la última letra:</p>
      <div class="gtable"><span class="g g-m">он</span><p>consonante</p><div class="chips">{дом|casa}{телефо'н|teléfono}</div>
      <span class="g g-f">она́</span><p>-а, -я</p><div class="chips">{кни'га|libro}{маши'на|coche}</div>
      <span class="g g-n">оно́</span><p>-о, -е</p><div class="chips">{окно'|ventana}{я'блоко|manzana}</div></div>
      <p>¡Ojo! No coincide con el español: <b class="cy">кни'га</b> (libro) y <b class="cy">маши'на</b> (coche) son femeninas.</p>` },
    { t: 'Mi: мой, моя́, моё', p: `<p>«Mi» copia el género de la cosa:</p>
      <div class="chips">{мой дом|mi casa}{моя' кни'га|mi libro}{моё окно'|mi ventana}</div>` },
  ],
});

// ---------------------------------------------------------------- 3 · Rostov: la familia, «tener», mi y tu
unit('rostov', {
  gender: true,
  words: `
    семья' | familia | 👨‍👩‍👧 | f
    ма'ма | mamá | 👩 | f
    па'па | papá | 👨 | m
    брат | hermano | 👦 | m
    сестра' | hermana | 👧 | f
    сын | hijo | 🧒 | m
    дочь | hija | 🎀 | f
    муж | marido | 🤵 | m
    жена' | esposa | 👰 | f
    ба'бушка | abuela | 👵 | f
    де'душка | abuelo | 👴 | m
    друг | amigo | 🤝 | m
    подру'га | amiga | 👭 | f
    врач | médico | 🩺 | m
    учи'тель | profesor | 👨‍🏫 | m
    учи'тельница | profesora | 👩‍🏫 | f`,
  say: `
    Э'то моя' семья'. | Esta es mi familia.
    У меня' есть брат. | Tengo un hermano.
    У тебя' есть сестра'? | ¿Tienes una hermana?
    Мой па'па — врач. | Mi padre es médico.
    Моя' ма'ма — учи'тельница. | Mi madre es profesora.
    Э'то твой брат? | ¿Es tu hermano?
    Нет, э'то мой друг. | No, es mi amigo.`,
  fill: `
    [Мой/Моя'/Моё] па'па — врач. | Mi padre es médico. | <b class="cy">па́па</b> acaba en -а, pero es un hombre: masculino → <b class="cy">мой</b>.
    [Моя'/Мой/Моё] сестра' — студе'нтка. | Mi hermana es estudiante. | <b class="cy">сестра́</b> es femenina → <b class="cy">моя́</b>.
    У [меня'/я/мне] есть брат. | Tengo un hermano. | «Tengo» se dice «junto a mí hay»: <b class="cy">у меня́ есть</b>.
    Э'то [твой/твоя'/твоё] де'душка? | ¿Es tu abuelo? | <b class="cy">де́душка</b> es un hombre: masculino → <b class="cy">твой</b>.
    Э'то [твоя'/твой/твоё] семья'? | ¿Es tu familia? | <b class="cy">семья́</b> acaba en -я: femenina → <b class="cy">твоя́</b>.`,
  order: `
    У меня' есть брат. | я
    Э'то моя' семья'. | мой
    Мой па'па — врач. | моя'`,
  notes: [
    { t: 'Tener: у меня́ есть', p: `<p>Para decir «tengo», el ruso dice «junto a mí hay»:</p>
      <div class="chips">{У меня' есть брат.|tengo un hermano}{У тебя' есть сестра'?|¿tienes una hermana?}</div>
      <div class="forms">{у меня'|yo tengo}{у тебя'|tú tienes}{у него'|él tiene}{у неё|ella tiene}</div>` },
    { t: 'Mi y tu: мой, твой', p: `<p>Igual que «mi», «tu» copia el género: <b class="cy">мой / моя' / моё</b>, <b class="cy">твой / твоя' / твоё</b>.</p>
      <div class="forms">{мой брат|mi hermano}{моя' сестра'|mi hermana}{твой брат|tu hermano}{твоя' сестра'|tu hermana}</div>
      <p>¡Ojo! <b class="cy">па'па</b> y <b class="cy">де'душка</b> acaban en -а, pero son hombres: <b class="cy">мой па'па</b>.</p>` },
  ],
});

// ---------------------------------------------------------------- 4 · Yaroslavl: números, precios y edad
unit('yaroslavl', {
  words: `
    оди'н | uno (1) |
    два | dos (2) |
    три | tres (3) |
    четы'ре | cuatro (4) |
    пять | cinco (5) |
    шесть | seis (6) |
    семь | siete (7) |
    во'семь | ocho (8) |
    де'вять | nueve (9) |
    де'сять | diez (10) |
    два'дцать | veinte (20) |
    три'дцать | treinta (30) |
    сто | cien (100) | 💯
    ско'лько | ¿cuánto? | 🔢
    рубль | rublo | 💰 | m`,
  say: `
    Ско'лько сто'ит? | ¿Cuánto cuesta?
    Сто рубле'й. | Cien rublos.
    Два рубля'. | Dos rublos.
    Оди'н рубль. | Un rublo.
    Ско'лько тебе' лет? | ¿Cuántos años tienes?
    Мне два'дцать лет. | Tengo veinte años.
    Мне три'дцать лет. | Tengo treinta años.
    Ско'лько сто'ит кни'га? | ¿Cuánto cuesta el libro?`,
  fill: `
    Два [рубля'/рубль/рубле'й]. | Dos rublos. | Con 2, 3 y 4: <b class="cy">рубля́</b>.
    Пять [рубле'й/рубля'/рубль]. | Cinco rublos. | De 5 en adelante: <b class="cy">рубле́й</b>.
    Мне два'дцать [лет/год/го'да]. | Tengo veinte años. | Como con los rublos: de 5 a 20, <b class="cy">лет</b>.
    Мне два'дцать оди'н [год/лет/го'да]. | Tengo veintiún años. | Si acaba en 1 (21, 31…): <b class="cy">год</b>.
    [Ско'лько/Как/Что] сто'ит? | ¿Cuánto cuesta? | «¿Cuánto?» es <b class="cy">ско́лько</b>.`,
  order: `
    Ско'лько тебе' лет? | ты
    Мне два'дцать лет. | год
    Ско'лько сто'ит кни'га? | что`,
  notes: [
    { t: 'Contar hasta diez', p: `<p>Tócalos y repítelos en voz alta.</p>
      <div class="forms">{оди'н|1}{два|2}{три|3}{четы'ре|4}{пять|5}{шесть|6}{семь|7}{во'семь|8}{де'вять|9}{де'сять|10}</div>` },
    { t: 'Rublos y años', p: `<p>La palabra que va detrás del número cambia: con <b>1</b>, <b class="cy">рубль</b> y <b class="cy">год</b>; con <b>2, 3, 4</b>, <b class="cy">рубля'</b> y <b class="cy">го'да</b>; de <b>5</b> en adelante, <b class="cy">рубле'й</b> y <b class="cy">лет</b>.</p>
      <div class="forms">{оди'н рубль|1 rublo}{два рубля'|2 rublos}{пять рубле'й|5 rublos}{Мне два'дцать лет.|tengo 20 años}</div>
      <p>La edad se dice «a mí, veinte años»: <b class="cy">мне</b> = a mí.</p>` },
  ],
});

// ---------------------------------------------------------------- 5 · Kostromá: el presente (hablo, lees…)
unit('kostroma', {
  words: `
    говори'ть | hablar | 🗣️
    чита'ть | leer | 📖
    рабо'тать | trabajar | 💼
    знать | saber, conocer | 🧠
    понима'ть | entender | 💡
    де'лать | hacer | 🔨
    по-ру'сски | en ruso | 🪆
    по-испа'нски | en español | 🇪🇸
    немно'го | un poco | 🤏
    хорошо' | bien | 👍
    пло'хо | mal | 👎`,
  say: `
    Я говорю' по-ру'сски. | Hablo ruso.
    Ты говори'шь по-испа'нски? | ¿Hablas español?
    Я немно'го говорю' по-ру'сски. | Hablo un poco de ruso.
    Я не понима'ю. | No entiendo.
    Я не зна'ю. | No lo sé.
    Что ты де'лаешь? | ¿Qué haces?
    Я чита'ю. | Estoy leyendo.
    Мы рабо'таем. | Trabajamos.
    Они' говоря'т по-ру'сски. | Ellos hablan ruso.`,
  fill: `
    Я [говорю'/говори'т/говоря'т] по-ру'сски. | Hablo ruso. | Con <b class="cy">я</b>, el verbo acaba en <b>-ю</b> (o -у).
    Ты [понима'ешь/понима'ю/понима'ет]? | ¿Entiendes? | Con <b class="cy">ты</b>: <b>-шь</b>.
    Мы [рабо'таем/рабо'тает/рабо'таю]. | Trabajamos. | Con <b class="cy">мы</b>: <b>-ем</b> o <b>-им</b>.
    Они' [говоря'т/говори'т/говори'м] по-испа'нски. | Ellos hablan español. | Con <b class="cy">они́</b>: <b>-ют</b> o <b>-ят</b>.
    Она' [чита'ет/чита'ю/чита'ют]. | Ella lee. | Con <b class="cy">он / она́</b>: <b>-ет</b> o <b>-ит</b>.
    Я [не/нет] понима'ю. | No entiendo. | Delante del verbo, «no» es <b class="cy">не</b>. <b class="cy">Нет</b> es el «no» de responder.`,
  order: `
    Я не понима'ю. | нет
    Я говорю' по-ру'сски. | говори'т
    Что ты де'лаешь? | де'лает`,
  notes: [
    { t: 'Verbos como чита́ть', p: `<p>Se quita <b>-ть</b> y se añade la terminación de cada persona:</p>
      <div class="forms">{я чита'ю|leo}{ты чита'ешь|lees}{он чита'ет|lee}{мы чита'ем|leemos}{вы чита'ете|leéis · usted lee}{они' чита'ют|leen}</div>
      <p>Igual: <b class="cy">рабо'тать, знать, понима'ть, де'лать</b>. Para negar, <b class="cy">не</b> delante del verbo: <b class="cy">Я не зна'ю</b>.</p>` },
    { t: 'Verbos como говори́ть', p: `<p>Los verbos en <b>-ить</b> llevan <b>и</b> en las terminaciones:</p>
      <div class="forms">{я говорю'|hablo}{ты говори'шь|hablas}{он говори'т|habla}{мы говори'м|hablamos}{вы говори'те|habláis · usted habla}{они' говоря'т|hablan}</div>` },
  ],
});

// ---------------------------------------------------------------- 6 · Ivánovo: ¿dónde? (в / на + -е)
unit('ivanovo', {
  gender: true,
  words: `
    где | ¿dónde? | 📍
    жить | vivir | 🏡
    го'род | ciudad | 🏙️ | m
    страна' | país | 🗺️ | f
    рабо'та | trabajo | 💼 | f
    шко'ла | escuela | 🏫 | f
    университе'т | universidad | 🎓 | m
    у'лица | calle | 🛣️ | f
    парк | parque | 🏞️ | m
    до'ма | en casa | 🛋️`,
  say: `
    Где ты живёшь? | ¿Dónde vives?
    Я живу' в Москве'. | Vivo en Moscú.
    Я живу' в Испа'нии. | Vivo en España.
    Мы живём в Мадри'де. | Vivimos en Madrid.
    Ма'ма на рабо'те. | Mamá está en el trabajo.
    Па'па до'ма. | Papá está en casa.
    Он в шко'ле. | Está en la escuela.
    Кни'га на столе'. | El libro está en la mesa.`,
  fill: `
    Я живу' в [Москве'/Москва'/Москву']. | Vivo en Moscú. | Para decir dónde, la palabra acaba en <b>-е</b>: <b class="cy">в Москве́</b>.
    Мы живём в [Испа'нии/Испа'ния/Испа'нию]. | Vivimos en España. | Las que acaban en <b>-ия</b> pasan a <b>-ии</b>: <b class="cy">в Испа́нии</b>.
    Ма'ма на [рабо'те/рабо'та]. | Mamá está en el trabajo. | «En el trabajo» lleva <b class="cy">на</b> y <b>-е</b>: <b class="cy">на рабо́те</b>.
    Ты [живёшь/живу'/живёт] в Мадри'де? | ¿Vives en Madrid? | <b class="cy">ты живёшь</b>; <b class="cy">я живу́</b>.
    Они' [живу'т/живёт/живём] в Росси'и. | Viven en Rusia. | <b class="cy">они́ живу́т</b>.
    Он в [шко'ле/шко'ла/шко'лу]. | Está en la escuela. | <b class="cy">шко́ла → в шко́ле</b>.`,
  order: `
    Где ты живёшь? | живу' | Ты где живёшь?
    Я живу' в Москве'. | Москва'
    Ма'ма на рабо'те. | в`,
  notes: [
    { t: 'Vivir: жить', p: `<div class="forms">{я живу'|vivo}{ты живёшь|vives}{он живёт|vive}{мы живём|vivimos}{вы живёте|vivís · usted vive}{они' живу'т|viven}</div>` },
    { t: '¿Dónde? в / на + -е', p: `<p>Para decir dónde está algo, la palabra cambia su final a <b>-е</b> (y <b>-ия</b> a <b>-ии</b>). <b class="cy">В</b> es «en, dentro de»; <b class="cy">на</b>, «sobre», y también se usa con algunos sitios: el trabajo, la calle, la estación.</p>
      <div class="forms">{в Москве'|en Moscú}{в Мадри'де|en Madrid}{в шко'ле|en la escuela}{в Испа'нии|en España}{на рабо'те|en el trabajo}{на у'лице|en la calle}</div>` },
  ],
});

// ---------------------------------------------------------------- 7 · Súzdal: ¿cómo es? (adjetivos y colores)
unit('suzdal', {
  words: `
    большо'й | grande | 🐘
    ма'ленький | pequeño | 🐭
    но'вый | nuevo | ✨
    ста'рый | viejo | 🏚️
    хоро'ший | bueno | 😊
    краси'вый | bonito | 🌸
    интере'сный | interesante | 🤔
    кра'сный | rojo | 🔴
    бе'лый | blanco | ⚪
    си'ний | azul | 🔵
    зелёный | verde | 🟢
    чёрный | negro | ⚫`,
  say: `
    Э'то большо'й дом. | Es una casa grande.
    Моя' маши'на но'вая. | Mi coche es nuevo.
    Како'й краси'вый го'род! | ¡Qué ciudad tan bonita!
    Э'то интере'сная кни'га. | Es un libro interesante.
    Моё окно' большо'е. | Mi ventana es grande.
    У меня' кра'сная су'мка. | Tengo un bolso rojo.`,
  fill: `
    Э'то [но'вая/но'вый/но'вое] маши'на. | Es un coche nuevo. | <b class="cy">маши́на</b> es femenina → <b>-ая</b>.
    Э'то [большо'й/больша'я/большо'е] дом. | Es una casa grande. | <b class="cy">дом</b> es masculino → <b>-ой</b>.
    Э'то [кра'сное/кра'сный/кра'сная] я'блоко. | Es una manzana roja. | <b class="cy">я́блоко</b> es neutro → <b>-ое</b>.
    Мой брат [ма'ленький/ма'ленькая/ма'ленькое]. | Mi hermano es pequeño. | <b class="cy">брат</b>: masculino → <b>-ий</b>.
    Э'то [интере'сная/интере'сный/интере'сное] кни'га. | Es un libro interesante. | <b class="cy">кни́га</b> es femenina, aunque «libro» sea masculino en español.
    Како'й [краси'вый/краси'вая/краси'вое] го'род! | ¡Qué ciudad tan bonita! | <b class="cy">го́род</b> es masculino (y «ciudad», femenino en español).`,
  order: `
    Э'то но'вая маши'на. | но'вый
    Како'й краси'вый го'род! | краси'вая
    У меня' кра'сная су'мка. | кра'сный`,
  notes: [
    { t: 'El adjetivo copia el género', p: `<p>Masculino <b>-ый / -ой / -ий</b>, femenino <b>-ая</b>, neutro <b>-ое</b>, plural <b>-ые</b>. Manda el género de la palabra rusa, no el de la española.</p>
      <div class="forms">{но'вый дом|casa nueva}{но'вая маши'на|coche nuevo}{но'вое окно'|ventana nueva}{но'вые дома'|casas nuevas}</div>` },
    { t: 'Los colores', p: `<div class="chips">{кра'сный|rojo}{бе'лый|blanco}{си'ний|azul}{зелёный|verde}{чёрный|negro}</div>
      <p><b class="cy">Кра'сная пло'щадь</b> es la Plaza Roja. En ruso antiguo, <b class="cy">кра'сный</b> también quería decir «bonito».</p>` },
  ],
});

// ---------------------------------------------------------------- 8 · Tver: la comida, querer, -а → -у
unit('tver', {
  gender: true,
  words: `
    хлеб | pan | 🍞 | m
    вода' | agua | 💧 | f
    чай | té | 🍵 | m
    ко'фе | café (la bebida) | ☕ | m
    молоко' | leche | 🥛 | n
    мя'со | carne | 🥩 | n
    ры'ба | pescado | 🐟 | f
    суп | sopa | 🍲 | m
    сыр | queso | 🧀 | m
    ка'ша | gachas | 🥣 | f
    вку'сно | ¡qué rico! | 😋
    за'втрак | desayuno | 🍳 | m
    обе'д | comida (del mediodía) | 🍽️ | m
    у'жин | cena | 🌙 | m
    хоте'ть | querer | 🤤
    люби'ть | querer, encantar | ❤️`,
  say: `
    Я хочу' чай. | Quiero té.
    Ты хо'чешь ко'фе? | ¿Quieres café?
    Что ты хо'чешь? | ¿Qué quieres?
    Мы хоти'м суп. | Queremos sopa.
    Я люблю' ры'бу. | Me encanta el pescado.
    Да'йте, пожа'луйста, во'ду. | Deme agua, por favor.
    О'чень вку'сно! | ¡Muy rico!
    Я не ем мя'со. | No como carne.
    Ко'фе с молоко'м, пожа'луйста. | Café con leche, por favor.`,
  fill: `
    Я [хочу'/хо'чет/хоти'м] чай. | Quiero té. | <b class="cy">хоте́ть</b> es irregular: я хочу́, ты хо́чешь…
    Ты [хо'чешь/хочу'/хотя'т] ко'фе? | ¿Quieres café? | <b class="cy">ты хо́чешь</b>.
    Я люблю' [ры'бу/ры'ба/ры'бе]. | Me encanta el pescado. | Lo que quieres o te gusta, si acaba en -а, pasa a <b>-у</b>: <b class="cy">ры́ба → ры́бу</b>.
    Да'йте, пожа'луйста, [во'ду/вода'/воде']. | Deme agua, por favor. | <b class="cy">вода́ → во́ду</b>.
    Мы [хоти'м/хо'чет/хочу'] суп. | Queremos sopa. | <b class="cy">мы хоти́м</b>.
    Э'то [хоро'ший/хоро'шая/хоро'шее] ко'фе. | Es un buen café. | ¡Ojo! <b class="cy">ко́фе</b> es masculino, aunque acabe en -е: <b class="cy">хоро́ший ко́фе</b>.`,
  order: `
    Я хочу' чай. | хо'чет
    Я люблю' ры'бу. | ры'ба
    Что ты хо'чешь? | хочу'`,
  notes: [
    { t: 'Querer: хоте́ть', p: `<p>Es irregular: hay que aprenderlo de memoria.</p>
      <div class="forms">{я хочу'|quiero}{ты хо'чешь|quieres}{он хо'чет|quiere}{мы хоти'м|queremos}{вы хоти'те|queréis · usted quiere}{они' хотя'т|quieren}</div>` },
    { t: 'Lo que quieres: -а → -у', p: `<p>La cosa que quieres, comes o te gusta, si es femenina en <b>-а</b>, cambia a <b>-у</b>. Las masculinas y las neutras no cambian.</p>
      <div class="forms">{Я хочу' во'ду.|quiero agua}{Я люблю' ры'бу.|me encanta el pescado}{Я хочу' чай.|quiero té}{Я люблю' молоко'.|me encanta la leche}</div>
      <p><b class="cy">люби'ть</b>: <b class="cy">я люблю', ты лю'бишь</b>…</p>` },
  ],
});

// ---------------------------------------------------------------- 9 · Veliki Nóvgorod: en la ciudad
unit('novgorod', {
  gender: true,
  words: `
    магази'н | tienda | 🏪 | m
    апте'ка | farmacia | 💊 | f
    банк | banco | 🏦 | m
    музе'й | museo | 🏛️ | m
    вокза'л | estación de tren | 🚉 | m
    гости'ница | hotel | 🏨 | f
    остано'вка | parada | 🚏 | f
    метро' | metro | 🚇 | n
    напра'во | a la derecha | ➡️
    нале'во | a la izquierda | ⬅️
    пря'мо | recto | ⬆️
    далеко' | lejos | 🔭
    бли'зко | cerca | 👣
    здесь | aquí | 📌
    там | allí | 👉`,
  say: `
    Извини'те, где апте'ка? | Perdone, ¿dónde está la farmacia?
    Апте'ка там, напра'во. | La farmacia está allí, a la derecha.
    Иди'те пря'мо. | Siga recto.
    Э'то далеко'? | ¿Está lejos?
    Нет, э'то бли'зко. | No, está cerca.
    Где остано'вка авто'буса? | ¿Dónde está la parada del autobús?
    Музе'й нале'во. | El museo está a la izquierda.
    Я в магази'не. | Estoy en la tienda.`,
  fill: `
    Я в [магази'не/магази'н/магази'на]. | Estoy en la tienda. | Para decir dónde: <b>-е</b>, <b class="cy">в магази́не</b>.
    Мы на [вокза'ле/вокза'л]. | Estamos en la estación. | <b class="cy">на вокза́ле</b>.
    Извини'те, [где/кто/что] апте'ка? | Perdone, ¿dónde está la farmacia? | Para preguntar dónde está algo, <b class="cy">где</b>: <b class="cy">Где апте́ка?</b>
    Он живёт в [гости'нице/гости'ница]. | Vive en un hotel. | <b class="cy">гости́ница → в гости́нице</b>.
    Где [остано'вка/остано'вке/остано'вку] авто'буса? | ¿Dónde está la parada del autobús? | Lo que se busca va tal cual, sin cambiar el final: <b class="cy">остано́вка</b>.`,
  order: `
    Извини'те, где апте'ка? | что
    Апте'ка там, напра'во. | нале'во
    Нет, э'то бли'зко. | далеко'`,
  notes: [
    { t: 'Preguntar el camino', p: `<p>Empieza siempre con <b class="cy">извини'те</b> (perdone): es lo educado.</p>
      <div class="chips">{Извини'те, где апте'ка?|perdone, ¿dónde está la farmacia?}{напра'во|a la derecha}{нале'во|a la izquierda}{пря'мо|recto}{Э'то далеко'?|¿está lejos?}{Нет, э'то бли'зко.|no, está cerca}</div>` },
  ],
});

// ---------------------------------------------------------------- 10 · Pskov: los días y la hora
unit('pskov', {
  words: `
    понеде'льник | lunes | 📅 | m
    вто'рник | martes | 📅 | m
    среда' | miércoles | 📅 | f
    четве'рг | jueves | 📅 | m
    пя'тница | viernes | 📅 | f
    суббо'та | sábado | 📅 | f
    воскресе'нье | domingo | 📅 | n
    сего'дня | hoy | 📆
    за'втра | mañana (el día de mañana) | ⏭️
    вчера' | ayer | ⏮️
    сейча'с | ahora | ⏱️
    час | hora | 🕐 | m
    неде'ля | semana | 🗓️ | f
    у'тром | por la mañana | ☀️
    ве'чером | por la tarde, por la noche | 🌆`,
  say: `
    Сего'дня понеде'льник. | Hoy es lunes.
    За'втра суббо'та. | Mañana es sábado.
    Кото'рый час? | ¿Qué hora es?
    Сейча'с два часа'. | Son las dos.
    Сейча'с пять часо'в. | Son las cinco.
    В суббо'ту я отдыха'ю. | El sábado descanso.
    Ве'чером мы смо'трим фильм. | Por la noche vemos una película.
    Что ты де'лаешь в воскресе'нье? | ¿Qué haces el domingo?`,
  fill: `
    Сейча'с два [часа'/час/часо'в]. | Son las dos. | Como con los rublos: con 2, 3 y 4, <b class="cy">часа́</b>.
    Сейча'с пять [часо'в/часа'/час]. | Son las cinco. | De 5 en adelante: <b class="cy">часо́в</b>.
    В [суббо'ту/суббо'та/суббо'те] я отдыха'ю. | El sábado descanso. | «El sábado» es <b class="cy">в</b> + día, y -а pasa a <b>-у</b>: <b class="cy">в суббо́ту</b>.
    Я рабо'таю в [пя'тницу/пя'тница]. | Trabajo el viernes. | <b class="cy">в пя́тницу</b>.
    Сего'дня [понеде'льник/в понеде'льник]. | Hoy es lunes. | «Hoy es lunes» va sin <b class="cy">в</b>.`,
  order: `
    Что ты де'лаешь в воскресе'нье? | де'лаю
    В суббо'ту я отдыха'ю. | суббо'та | Я отдыха'ю в суббо'ту.
    Сейча'с два часа'. | час`,
  notes: [
    { t: 'Los días de la semana', p: `<div class="forms">{понеде'льник|lunes}{вто'рник|martes}{среда'|miércoles}{четве'рг|jueves}{пя'тница|viernes}{суббо'та|sábado}{воскресе'нье|domingo}</div>
      <p>«El lunes» es <b class="cy">в понеде'льник</b>; las que acaban en -а cambian a -у: {в сре'ду|el miércoles}{в пя'тницу|el viernes}{в суббо'ту|el sábado}</p>` },
    { t: '¿Qué hora es?', p: `<div class="chips">{Кото'рый час?|¿qué hora es?}{Сейча'с час.|es la una}{Сейча'с два часа'.|son las dos}{Сейча'с пять часо'в.|son las cinco}</div>
      <p>Igual que con los rublos: 1 <b class="cy">час</b>, 2–4 <b class="cy">часа'</b>, 5 o más <b class="cy">часо'в</b>.</p>` },
  ],
});

// ---------------------------------------------------------------- 11 · Peterhof: el pasado y el futuro
unit('peterhof', {
  words: `
    отдыха'ть | descansar | 🛋️
    смотре'ть | mirar, ver | 👀
    гуля'ть | pasear | 🚶
    фильм | película | 🎬 | m
    ле'том | en verano | 🏖️
    зимо'й | en invierno | ❄️
    быть | ser, estar | 🧍
    ра'ньше | antes | ⏪
    пото'м | después, luego | ⏩
    год | año | 🗓️ | m
    день | día | 🌞 | m
    теа'тр | teatro | 🎭 | m
    мо'ре | mar | 🌊 | n`,
  say: `
    Вчера' я был в музе'е. | Ayer estuve en el museo.
    Вчера' она' была' до'ма. | Ayer ella estuvo en casa.
    Мы смотре'ли фильм. | Vimos una película.
    Что ты де'лал вчера'? | ¿Qué hiciste ayer?
    За'втра я бу'ду рабо'тать. | Mañana trabajaré.
    Ле'том мы бы'ли в Росси'и. | En verano estuvimos en Rusia.
    Ве'чером мы бу'дем гуля'ть. | Por la tarde vamos a pasear.
    Ра'ньше я жил в Мадри'де. | Antes vivía en Madrid.
    Пото'м мы гуля'ли в па'рке. | Después paseamos por el parque.
    Ле'том мы бу'дем на мо'ре. | En verano estaremos en la playa.`,
  fill: `
    Вчера' она' [была'/был/бы'ли] до'ма. | Ayer ella estuvo en casa. | En pasado, el verbo copia el género: ella → <b>-ла</b>.
    Вчера' мы [смотре'ли/смотре'л/смотре'ла] фильм. | Ayer vimos una película. | <b class="cy">мы, вы, они́</b> → <b>-ли</b>.
    Вчера' Анто'н [чита'л/чита'ла/чита'ли] кни'гу. | Ayer Antón leyó un libro. | Antón es un chico → <b>-л</b>.
    За'втра я [бу'ду/бу'дет/был] рабо'тать. | Mañana trabajaré. | Futuro: <b class="cy">бу́ду</b> + infinitivo.
    Ма'ма [была'/был/бы'ло] на рабо'те. | Mamá estaba en el trabajo. | <b class="cy">ма́ма</b> → <b class="cy">была́</b>.
    Ле'том мы [бы'ли/был/была'] в Росси'и. | En verano estuvimos en Rusia. | <b class="cy">мы бы́ли</b>.`,
  order: `
    Мы смотре'ли фильм. | смотре'л
    За'втра я бу'ду рабо'тать. | был | Я бу'ду рабо'тать за'втра.
    Вчера' она' была' до'ма. | был | Она' была' до'ма вчера'.`,
  notes: [
    { t: 'Pasado: -л, -ла, -ли', p: `<p>El pasado no cambia con la persona, sino con el género: se quita <b>-ть</b> y se pone <b>-л</b> (él), <b>-ла</b> (ella), <b>-ло</b> (ello) o <b>-ли</b> (plural).</p>
      <div class="forms">{я чита'л|leí (chico)}{я чита'ла|leí (chica)}{он был|él estuvo}{она' была'|ella estuvo}{мы бы'ли|estuvimos}{вы бы'ли|estuvisteis}</div>` },
    { t: 'Futuro: бу́ду + infinitivo', p: `<div class="forms">{я бу'ду|voy a…}{ты бу'дешь|vas a…}{он бу'дет|va a…}{мы бу'дем|vamos a…}{вы бу'дете|vais a…}{они' бу'дут|van a…}</div>
      <div class="chips">{За'втра я бу'ду рабо'тать.|mañana trabajaré}</div>` },
  ],
});

// los diálogos del segundo viaje
for (const [id, text] of Object.entries(DIALOGS_A1)) {
  TAGS = ['a1'];
  COURSE[id].dialog = parseDialog(text);
  for (const d of COURSE[id].dialog.lines) if (d.who === 'A') addWord(`${d.ru} | ${d.es}`, ['a1', 'dlg']);
}
// tercer viaje: nivel A2
export const A2_STATIONS = A2.map((u) => ({ id: u.id, ...u.st }));
for (const u of A2) unit(u.id, u, 'a2');

// todas las lecciones del curso, en orden (A1 y luego A2)
export const A1_UNITS = Object.keys(COURSE);
export const UNITS = A1_UNITS;

// módulos aparte, que no están en el mapa del viaje (p. ej. el ruso para centrales de alarma): ver extras.js
export function addUnits(list, lvl) { for (const u of list) unit(u.id, u, lvl); }
export const registerPhrase = (ru, es, tags) => addWord(`${ru} | ${es}`, tags);
// todo lo que se aprende en el curso (para el reto diario, el repaso y los exámenes)
export const unitWords = (id) => COURSE[id].words.map((x) => WORDS[x.id]);
