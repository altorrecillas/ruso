// Vocabulario. Una línea por palabra:  ruso (apóstrofo tras la vocal tónica) | español | emoji | etiquetas | cómo suena (solo excepciones)
// Etiquetas: cog = se parece al español (cognado) · sign = cartel de la calle · pv / pc = fonética de vocales / consonantes · fr = frase
//            fn = palabra gramatical (allí, así, aquel…): al principio solo se practica leyéndola
// Cada palabra aparece sola en las lecciones en cuanto conoces todas sus letras.
import { plain, lettersOf, translit, sounds, audioKey } from '../core/text.js';

const RAW = `
ма'ма | mamá | 👩
кот | gato | 🐱
тома'т | tomate | 🍅 | cog
там | allí | 👉 | fn
так | así | | fn
тот | aquel | | fn
кто | ¿quién? | ❓ | fn
мак | amapola | 🌺
а'том | átomo | ⚛️ | cog
ток | corriente eléctrica | ⚡
нос | nariz | 👃
сон | sueño | 😴
рот | boca | 👄
сок | zumo | 🧃
торт | tarta | 🎂 | cog
мост | puente | 🌉
ко'смос | cosmos, espacio | 🌌 | cog
но'та | nota musical | 🎵 | cog
ка'рта | mapa | 🗺️
рак | cangrejo | 🦀
сто | cien | 💯
март | marzo | 📅 | cog
кран | grifo | 🚰
ма'рка | sello de correos | 📮
ка'сса | caja (para pagar) | 💵 | sign
катамара'н | catamarán | ⛵ | cog
со'рок | cuarenta | 🔢
Москва' | Moscú | 🏰 | pv
вот | aquí está | 👇 | fn
у'хо | oreja | 👂
хор | coro | 🎤 | cog
му'ха | mosca |
рука' | mano | ✋
у'тро | mañana (el amanecer) | 🌅
уро'к | lección | 📖
сова' | búho | 🦉
коро'ва | vaca | 🐄 | pv
трава' | hierba | 🌿
са'хар | azúcar | 🍬
а'втор | autor | ✍️ | cog
ура' | ¡hurra! | 🎉
страх | miedo | 😱
ха'ос | caos | 🌀 | cog
космона'вт | cosmonauta | 👨‍🚀 | cog
вкус | sabor | 😋 | pc
нет | no | 🙅
кит | ballena | 🐋
мир | mundo, paz | 🌍
мой | mío |
твой | tuyo |
метро' | metro | 🚇 | cog sign pv
теа'тр | teatro | 🎭 | cog sign
кино' | cine | 🎬 | sign
мо'ре | mar | 🌊
сестра' | hermana | 👧 | pv
рестора'н | restaurante | 🍽️ | cog sign pv
раке'та | cohete | 🚀
вино' | vino | 🍷 | cog
ра'дио | radio | 📻 | cog
Ме'ксика | México | 🌮 | cog
окно' | ventana | 🪟 | pv
те'ннис | tenis | 🎾 | cog
такси' | taxi | 🚕 | cog sign
ено'т | mapache | 🦝
па'па | papá | 👨
ла'мпа | lámpara | 💡 | cog
дом | casa | 🏠
да | sí | ✅
план | plan | 📋 | cog
Ло'ндон | Londres | 💂 | cog
лимо'н | limón | 🍋 | cog
суп | sopa | 🍲 | cog
спорт | deporte | 🏅 | cog
парк | parque | 🏞️ | cog sign
пило'т | piloto | 👨‍✈️ | cog
Мадри'д | Madrid | 🐻 | cog
Евро'па | Europa | 🇪🇺 | cog pv
ле'то | verano | ☀️
стол | mesa | 🪑
вода' | agua | 💧 | pv
лук | cebolla | 🧅
молоко' | leche | 🥛 | pv
до'ктор | médico | 👨‍⚕️ | cog
сала'т | ensalada | 🥗 | cog
помидо'р | tomate | 🍅
лиса' | zorro | 🦊
слон | elefante | 🐘
ло'дка | barca | 🛶 | pc
па'спорт | pasaporte | 🛂 | cog
де'ти | niños | 🧒
пи'во | cerveza | 🍺
о'пера | ópera | 🎼 | cog
пиани'но | piano | 🎹 | cog
кло'ун | payaso | 🤡 | cog
бана'н | plátano | 🍌 | cog
бар | bar | 🍸 | cog sign
газе'та | periódico | 📰
зима' | invierno | ❄️
футбо'л | fútbol | ⚽ | cog pc
фо'то | foto | 📷 | cog
гол | gol | 🥅 | cog
друг | amigo | 🤝 | pc
го'род | ciudad | 🏙️ | pc
звук | sonido | 🔊
ко'фе | café (la bebida) | ☕ | cog
гора' | montaña | ⛰️
зе'бра | cebra | 🦓 | cog
авто'бус | autobús | 🚌 | cog sign pc
хлеб | pan | 🍞 | pc
соба'ка | perro | 🐕 | pv
банк | banco | 🏦 | cog sign
музе'й | museo | 🏛️ | cog sign
по'езд | tren | 🚆 | pc
глаз | ojo | 👁️ | pc
зуб | diente | 🦷 | pc
гита'ра | guitarra | 🎸 | cog
Барсело'на | Barcelona | ⚽ | cog
Аргенти'на | Argentina | 🧉 | cog
тигр | tigre | 🐯 | cog
голова' | cabeza | 🙆 | pv
рабо'та | trabajo | 💼
дива'н | sofá | 🛋️
гриб | seta | 🍄 | pc
снег | nieve | ☃️ | pc
арбу'з | sandía | 🍉 | pc
игра' | juego | 🎲
флаг | bandera | 🚩
бу'ква | letra | 🔤
зоопа'рк | zoo | 🦁 | cog sign
фрукт | fruta | 🍇 | cog
Ку'ба | Cuba | 🌴 | cog
сад | jardín | 🌳 | pc
ска'зка | cuento | 📚 | pc
моро'з | helada | 🥶 | pc
ры'бка | pececito | 🐠 | pc
кафе' | cafetería | ☕ | cog sign
апте'ка | farmacia | 💊 | sign
вокза'л | estación de tren | 🚉 | sign pc
туале'т | aseo | 🚻 | sign
вход | entrada | 🚪 | sign
стоп | stop | 🛑 | cog sign
магази'н | tienda | 🏪 | sign
банкома'т | cajero automático | 🏧 | sign
стадио'н | estadio | 🏟️ | cog sign
буфе'т | cafetería | 🥪 | sign
пого'да | el tiempo (clima) | ⛅ | pv
телефо'н | teléfono | 📱 | cog pv
обе'д | comida (del mediodía) | 🍽️ | pc
чай | té | 🍵
шокола'д | chocolate | 🍫 | cog pc
журна'л | revista | 📖
маши'на | coche | 🚗
ша'пка | gorro | 🧢
час | hora | ⏰
жук | escarabajo | 🐞
ко'шка | gata | 🐈
хорошо' | bien | 👍 | pv
жена' | esposa | 💍
шко'ла | escuela | 🏫
чемода'н | maleta | 🧳
чемпио'н | campeón | 🏆 | cog
шарф | bufanda | 🧣
душ | ducha | 🚿
жира'ф | jirafa | 🦒 | cog
ло'жка | cuchara | 🥄 | pc
нож | cuchillo | 🔪 | pc
очки' | gafas | 👓
ба'бушка | abuela | 👵
де'душка | abuelo | 👴
у'жин | cena | 🍝
пожа'р | incendio | 🔥
Чи'ли | Chile | 🌶️ | cog
журнали'ст | periodista | 🎙️ | cog
цирк | circo | 🎪 | cog
борщ | sopa borsch | 🥣
щи | sopa de col | 🥬
ты | tú | 🫵
мы | nosotros |
вы | vosotros, usted |
сыр | queso | 🧀
ры'ба | pescado | 🐟
у'лица | calle | 🛣️
пти'ца | pájaro | 🐦
оте'ц | padre | 👨
пи'цца | pizza | 🍕 | cog
дым | humo | 💨
лицо' | cara | 🙂 | pv
цветы' | flores | 💐
му'зыка | música | 🎶 | cog
ша'хматы | ajedrez | ♟️
огуре'ц | pepino | 🥒
конце'рт | concierto | 🎻 | cog
мы'ло | jabón | 🧼
столи'ца | capital | 🏛️
о'вощи | verduras | 🥦
шашлы'к | brocheta | 🍢
сын | hijo | 👦
ры'нок | mercado | 🧺
щено'к | cachorro | 🐶
цуна'ми | tsunami | 🌊 | cog
я | yo | 🙋
юг | sur | 🧭
ёлка | abeto de Navidad | 🎄
э'то | esto | 👆 | fn
Росси'я | Rusia | 🪆 | cog
Испа'ния | España | 🇪🇸 | cog
я'блоко | manzana | 🍎 | pv
ю'бка | falda | 👗
люблю' | quiero, me encanta | ❤️
мёд | miel | 🍯 | pc
поэ'т | poeta | ✒️ | cog
моя' | mía |
Ита'лия | Italia | 🇮🇹 | cog
Япо'ния | Japón | 🗾 | cog
Фра'нция | Francia | 🥐 | cog
ёж | erizo | 🦔 | pc
самолёт | avión | ✈️
яйцо' | huevo | 🥚
мя'со | carne | 🥩
мяч | pelota | 🏀
дя'дя | tío | 🧔
тётя | tía | 👩‍🦰
ю'мор | humor | 😂 | cog
экра'н | pantalla | 🖥️
эта'ж | planta, piso | 🏢 | pc
э'хо | eco | 📢 | cog
поли'ция | policía | 👮 | cog sign
Брази'лия | Brasil | 🦜 | cog
земля' | tierra | 🌍 | pv
аэропо'рт | aeropuerto | 🛫 | cog sign
меню' | menú | 📋 | cog
лёд | hielo | 🧊 | pc
актёр | actor | 🌟 | cog
шофёр | chófer | 🚖 | cog
экза'мен | examen | 📝 | cog
язы'к | lengua, idioma | 👅 | pv
мать | madre | 👩‍🍼
соль | sal | 🧂
день | día | 🌞
семья' | familia | 👨‍👩‍👧 | pv
объе'кт | objeto | 📦 | cog
подъе'зд | portal (de un edificio) | 🏢 | pc
учи'тель | profesor | 👨‍🏫
фильм | película | 🎞️ | cog
Сиби'рь | Siberia | 🌲 | cog
ночь | noche | 🌙
слова'рь | diccionario | 📕
ию'ль | julio | 🏖️ | cog
ию'нь | junio | 🌻 | cog
конь | caballo | 🐴
письмо' | carta | ✉️
дверь | puerta | 🚪
мышь | ratón | 🐭
пло'щадь | plaza | ⛲
тетра'дь | cuaderno | 📓
медве'дь | oso | 🐻 | pc
рубль | rublo | 💰
царь | zar | 👑
объявле'ние | anuncio | 📢
о'сень | otoño | 🍂
карто'фель | patata | 🥔
шампу'нь | champú | 🧴 | cog
пальто' | abrigo | 🧥
Кремль | Kremlin | 🏰 | cog
йо'гурт | yogur | 🍨 | cog
приве'т | hola | 👋 | fr
пока' | adiós (entre amigos) | 🙌 | fr
спаси'бо | gracias | 🙏 | fr pv
пожа'луйста | por favor · de nada | 🙂 | fr | pazhálsta
здра'вствуйте | hola (de usted) | 🤝 | fr | zdrástvuite
до свида'ния | adiós | 🚉 | fr | da svidánia
извини'те | perdone | 🙇 | fr
Как дела'? | ¿qué tal? | 😊 | fr
меня' зову'т… | me llamo… | 🏷️ | fr | miniá zavút…
Я не понима'ю. | no entiendo | 🤷 | fr
ско'лько сто'ит? | ¿cuánto cuesta? | 💰 | fr | skól'ka stóit
до'брое у'тро | buenos días | 🌅 | fr | dóbraye útra
о'чень прия'тно | encantado de conocerte | 🤗 | fr | óchen' priyátna
на здоро'вье | ¡salud! | 🥂 | fr | na zdaróvye
Я из Испа'нии. | soy de España | 🇪🇸 | fr
Где метро'? | ¿dónde está el metro? | 🚇 | fr
споко'йной но'чи | buenas noches | 🌙 | fr | spakóinai nóchi
`;

function makeWord(line, id, extra = []) {
  const [src, es, emoji = '', tags = '', say = ''] = line.split('|').map((s) => s.trim());
  const p = plain(src);
  const tg = [...(tags ? tags.split(/\s+/) : []), ...extra];
  return {
    id, src, plain: p, es, emoji, tags: tg,
    letters: lettersOf(src), lee: translit(src), suena: sounds(src, say || undefined),
    key: audioKey(src), phrase: /\s/.test(p) || tg.includes('fr'),
  };
}
export const WORDS = RAW.trim().split('\n').map((line, i) => makeWord(line, i));

export const WORD = Object.fromEntries(WORDS.map((w) => [w.plain.toLowerCase(), w]));
export const findWord = (src) => WORD[plain(src).toLowerCase()];
const BY_KEY = Object.fromEntries(WORDS.map((w) => [w.key, w]));
export const byKey = (src) => BY_KEY[audioKey(src)];

// el curso de ruso (js/data/course.js) añade aquí sus palabras y frases; si ya existe (misma pronunciación), devuelve la que hay
export function addWord(line, extra = []) {
  const src = line.split('|')[0].trim();
  const old = BY_KEY[audioKey(src)];
  if (old) return old;
  const w = makeWord(line, WORDS.length, extra);
  WORDS.push(w);
  WORD[w.plain.toLowerCase()] ||= w;
  BY_KEY[w.key] = w;
  return w;
}

// sílabas para oír la diferencia entre consonante dura y blanda
export const SYLLABLES = [['ма', 'мя'], ['му', 'мю'], ['мо', 'мё'], ['мы', 'ми'], ['мэ', 'ме'], ['на', 'ня'], ['лу', 'лю'], ['та', 'тя']];
export const syllableKey = (s) => 's_' + audioKey(s);

// ¿se puede leer con estas letras?
export const readable = (w, known) => { for (const c of w.letters) if (!known.has(c)) return false; return true; };
