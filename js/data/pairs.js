// Datos de dos juegos pensados para quien habla español.
//
// 1. «Oído fino»: pares mínimos (dos palabras que solo cambian en un sonido). Son los contrastes que los estudios
//    con hispanohablantes señalan como más difíciles: б/в, с/з, ы/и, л dura y blanda, la consonante final con y
//    sin ь, ш/щ/ж, ц/ч/с y el acento que cambia el significado. Cada palabra se oye con varias voces: entrenar
//    con voces distintas (HVPT) es lo que mejor enseña al oído a distinguir sonidos nuevos.
//    Formato de cada par:  ruso A | español A | ruso B | español B
//
// 2. «Él, ella, ello»: el género de los sustantivos, con las trampas típicas (palabras que en español tienen otro
//    género, las que acaban en -ь, los neutros). Formato:  ruso | español | emoji | género | ! si es trampa
import { addWord } from './words.js';

const lines = (b) => b.trim().split('\n').map((l) => l.trim()).filter(Boolean);
const C = (id, t, name, tip, pairs) => ({ id, t, name, tip,
  pairs: lines(pairs).map((l) => { const [a, ae, b, be] = l.split('|').map((x) => x.trim()); return [{ ru: a, es: ae }, { ru: b, es: be }]; }) });

export const CONTRASTS = [
  C('bv', 'Б / В', 'be y uve', 'En español b y v suenan igual. En ruso, Б es nuestra b; В se hace rozando el labio de abajo con los dientes de arriba, como la v francesa.', `
    быть | ser, estar | выть | aullar
    бас | bajo (voz) | вас | a usted, a ustedes
    бор | pinar | вор | ladrón
    ба'за | base | ва'за | jarrón
    бал | baile de gala | вал | terraplén`),
  C('sz', 'С / З', 'ese sorda y sonora', 'С es nuestra s. З es esa misma s con voz: un zumbido de abeja, zzz.', `
    коса' | trenza | коза' | cabra
    слой | capa | злой | malo, enfadado
    собо'р | catedral | забо'р | valla
    суп | sopa | зуб | diente
    суд | tribunal | зуд | picor`),
  C('yi', 'Ы / И', 'la i dura', 'И es nuestra i. Ы no existe en español: pon la boca para decir «u» y, sin mover la lengua, sonríe.', `
    быть | ser, estar | бить | pegar
    был | estaba (él) | бил | pegaba (él)
    мы'ло | jabón | ми'ло | con encanto
    мы'шка | ratoncito | ми'шка | osito
    забы'ть | olvidar | заби'ть | clavar`),
  C('l', 'Л / ЛЬ', 'ele dura y blanda', 'La Л dura suena oscura, con la lengua baja, como la l del catalán. Ль es más clara que la nuestra, con la lengua pegada al paladar.', `
    у'гол | rincón, esquina | у'голь | carbón
    мел | tiza | мель | banco de arena
    ел | comía (él) | ель | abeto
    по'лка | estante | по'лька | polca
    стал | se puso, llegó a ser | сталь | acero`),
  C('soft', '– / Ь', 'con y sin signo blando', 'La ь no suena: ablanda la consonante anterior, que termina con un amago de «i». Así se distingue «habla» de «hablar».', `
    брат | hermano | брать | coger
    мат | jaque mate | мать | madre
    ест | come | есть | comer
    вес | peso | весь | todo
    кон | ronda de un juego | конь | caballo, corcel
    кров | techo, cobijo | кровь | sangre
    говори'т | habla | говори'ть | hablar`),
  C('sh', 'Ш / Щ / Ж', 'las silbantes', 'Ш es una «sh» dura, con la lengua atrás. Щ es una «sh» larga y blanda, sonriendo. Ж es la Ш con voz, como la j francesa.', `
    пишу' | escribo | пищу' | chillo, pío
    ча'ша | cuenco | ча'ща | espesura del bosque
    прошу' | pido | прощу' | perdonaré
    шар | bola, globo | жар | calor, fiebre
    шить | coser | жить | vivir
    шесть | seis | жесть | hojalata`),
  C('ts', 'Ц / Ч / С', 'tse, che y ese', 'Ц suena «ts», de un solo golpe. Ч es nuestra «ch». С es nuestra s.', `
    цех | taller de fábrica | чех | checo
    цвет | color | свет | luz
    цел | entero, ileso | сел | se sentó
    плац | plaza de armas | плач | llanto`),
  C('stress', 'А́ / а', 'el acento', 'El acento ruso puede caer en cualquier sílaba y cambia el significado. La vocal acentuada suena más larga y clara.', `
    за'мок | castillo | замо'к | cerradura
    му'ка | tormento | мука' | harina
    до'ма | en casa | дома' | casas
    пла'чу | lloro | плачу' | pago
    сто'ит | cuesta, vale | стои'т | está de pie
    у'же | más estrecho | уже' | ya`),
];
// cada palabra se graba con estas voces (ver tools/make_audio.py)
export const PAIR_VOICES = 3;
export const pairKey = (cid, i, side, v) => `mp_${cid}_${i}${side ? 'b' : 'a'}_${v}`;

export const GENDER_WORDS = lines(`
  дом | casa | 🏠 | m | !
  стол | mesa | 🪑 | m | !
  го'род | ciudad | 🏙️ | m | !
  ключ | llave | 🔑 | m | !
  нос | nariz | 👃 | m | !
  цвето'к | flor | 🌸 | m | !
  мост | puente | 🌉 | m
  чай | té | 🍵 | m
  музе'й | museo | 🏛️ | m
  трамва'й | tranvía | 🚋 | m
  эта'ж | piso, planta | 🏢 | m
  ко'фе | café | ☕ | m | !
  па'па | papá | 👨 | m | !
  дя'дя | tío | 🧔 | m | !
  день | día | 🌞 | m | !
  слова'рь | diccionario | 📖 | m | !
  рубль | rublo | 💰 | m | !
  маши'на | coche | 🚗 | f | !
  кни'га | libro | 📕 | f | !
  пого'да | tiempo (clima) | 🌦️ | f | !
  пробле'ма | problema | ⚠️ | f | !
  река' | río | 🏞️ | f | !
  у'лица | calle | 🛣️ | f
  вода' | agua | 💧 | f
  луна' | luna | 🌙 | f
  гора' | montaña | ⛰️ | f
  рука' | mano, brazo | ✋ | f
  ночь | noche | 🌃 | f | !
  дверь | puerta | 🚪 | f | !
  тетра'дь | cuaderno | 📓 | f | !
  жизнь | vida | 🌱 | f | !
  соль | sal | 🧂 | f | !
  ло'шадь | caballo | 🐴 | f | !
  крова'ть | cama | 🛏️ | f | !
  пло'щадь | plaza | ⛲ | f | !
  окно' | ventana | 🪟 | n
  письмо' | carta | ✉️ | n
  молоко' | leche | 🥛 | n | !
  я'блоко | manzana | 🍎 | n
  о'зеро | lago | 🏞️ | n
  со'лнце | sol | ☀️ | n | !
  не'бо | cielo | 🌤️ | n
  се'рдце | corazón | ❤️ | n
  мо'ре | mar | 🌊 | n | !
  зда'ние | edificio | 🏬 | n
  пла'тье | vestido | 👗 | n
  метро' | metro | 🚇 | n | !
  такси' | taxi | 🚕 | n | !
  кафе' | cafetería | 🍰 | n | !
  и'мя | nombre | 🏷️ | n | !
  вре'мя | tiempo (hora) | ⏳ | n | !
`).map((l) => {
  const [src, es, emoji, g, trap = ''] = l.split('|').map((x) => x.trim());
  // si la palabra ya está en el curso se usa esa (con su audio); si no, se añade
  return { w: addWord(`${src} | ${es} | ${emoji}`, ['a1', 'gx']), g, trap: trap === '!' };
});
