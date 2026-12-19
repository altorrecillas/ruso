// Primer viaje: el Transiberiano de Moscú a Vladivostok. Cada estación enseña unas letras; cada tramo acaba en un control.
// km: kilómetro de la línea desde la estación Yaroslavski de Moscú (ruta principal).
// Segundo viaje (al terminar el primero): ruso de nivel A1 por el Anillo de Oro hasta San Petersburgo (js/data/course.js).
// Ahí km son los kilómetros aproximados que llevas recorridos en ese segundo viaje, saliendo otra vez de Moscú.
// Tercer viaje: Volga abajo hasta el mar Negro. Completa la gramática del A1 oficial y asoma al A2 (js/data/course_a2.js).
import { A2 } from './course_a2.js';

// los dos viajes de ruso: qué nivel trabaja cada uno, dicho sin exagerar
export const LEVELS = {
  a1: { name: 'A1 · primera parte', short: 'Ruso A1', exam: 'Examen de ruso A1', final: 'Examen final · primera parte del A1' },
  a2: { name: 'A1 completo · camino del A2', short: 'Ruso A1+', exam: 'Examen de ruso A1+', final: 'Examen final · A1 completo' },
};

export const SECTIONS = [
  { id: 'europa', ru: "Европе'йская Росси'я", es: 'Rusia europea', scene: 'domes' },
  { id: 'ural', ru: "Ура'л", es: 'Los Urales', scene: 'mountains' },
  { id: 'sibir', ru: "Сиби'рь", es: 'Siberia', scene: 'taiga' },
  { id: 'vostok', ru: "Да'льний Восто'к", es: 'Lejano Oriente', scene: 'sea' },
  { id: 'zoloto', ru: "Золото'е кольцо'", es: 'Segundo viaje · Ruso A1', scene: 'domes', line: 2 },
  { id: 'piter', ru: "Доро'га в Петербу'рг", es: 'Hacia San Petersburgo · A1', scene: 'palace', line: 2 },
  { id: 'volga', ru: "Вниз по Во'лге", es: 'Tercer viaje · A1 completo', scene: 'river', line: 3 },
  { id: 'yug', ru: "К Чёрному мо'рю", es: 'Hacia el mar Negro · camino del A2', scene: 'coast', line: 3 },
];

export const STATIONS = [
  { id: 'moskva', sec: 'europa', type: 'letters', ru: "Москва'", es: 'Moscú', km: 0, learn: ['А', 'О', 'К', 'М', 'Т'],
    title: 'Las letras amigas',
    fact: 'El Transiberiano sale de la estación Yaroslavski de Moscú. Por delante: más de 9.000 km y 7 horas de diferencia horaria hasta el Pacífico.' },
  { id: 'vladimir', sec: 'europa', type: 'letters', ru: "Влади'мир", es: 'Vladímir', km: 210, learn: ['Р', 'С', 'Н'],
    title: 'Falsas amigas',
    fact: 'En la Edad Media, Vladímir fue la ciudad de los grandes príncipes rusos. Sus catedrales de piedra blanca son Patrimonio de la Humanidad.' },
  { id: 'nizhny', sec: 'europa', type: 'letters', ru: "Ни'жний Но'вгород", es: 'Nizhni Nóvgorod', km: 461, learn: ['В', 'У', 'Х'],
    title: 'Más falsas amigas',
    fact: 'Aquí se juntan el Volga, el río más largo de Europa, y el Oká. Con estas letras ya puedes leer «Москва».' },
  { id: 'kirov', sec: 'europa', type: 'letters', ru: "Ки'ров", es: 'Kírov', km: 917, learn: ['Е', 'И', 'Й'],
    title: 'Vocales con sorpresa',
    fact: 'Antes se llamaba Viatka. Es famosa por los juguetes de barro de Dýmkovo, pintados de colores vivos.' },
  { id: 'control1', sec: 'europa', type: 'control', title: 'Control de billetes',
    fact: 'El revisor quiere ver si sabes leer todo lo que has visto en la Rusia europea.' },
  { id: 'perm', sec: 'ural', type: 'letters', ru: 'Пермь', es: 'Perm', km: 1397, learn: ['П', 'Л', 'Д'],
    title: 'Formas nuevas',
    fact: 'Perm está a orillas del río Kama, a los pies de los Urales.' },
  { id: 'ekb', sec: 'ural', type: 'letters', ru: "Екатеринбу'рг", es: 'Ekaterimburgo', km: 1816, learn: ['Б', 'Г', 'З', 'Ф'],
    title: 'Más formas nuevas',
    fact: 'Cerca de aquí, un obelisco marca la frontera entre Europa y Asia. ¡Acabas de cambiar de continente!' },
  { id: 'tyumen', sec: 'ural', type: 'review', ru: "Тюме'нь", es: 'Tiumén', km: 2104,
    title: 'Carteles de la ciudad',
    fact: 'Tiumén, fundada en 1586, fue la primera ciudad rusa de Siberia.' },
  { id: 'control2', sec: 'ural', type: 'control', title: 'Control de billetes',
    fact: 'Segundo control: el revisor de los Urales no perdona las letras nuevas.' },
  { id: 'omsk', sec: 'sibir', type: 'letters', ru: 'Омск', es: 'Omsk', km: 2676, learn: ['Ж', 'Ш', 'Ч'],
    title: 'Sonidos que silban',
    fact: 'Omsk está junto al río Irtish. Dostoievski pasó aquí cuatro años preso.' },
  { id: 'novosib', sec: 'sibir', type: 'letters', ru: "Новосиби'рск", es: 'Novosibirsk', km: 3303, learn: ['Ц', 'Щ', 'Ы'],
    title: 'Las más rusas',
    fact: 'Nació en 1893 junto al puente del tren sobre el río Obi. Hoy es la tercera ciudad de Rusia.' },
  { id: 'krasnoyarsk', sec: 'sibir', type: 'letters', ru: "Красноя'рск", es: 'Krasnoyarsk', km: 4065, learn: ['Я', 'Ю', 'Ё', 'Э'],
    title: 'Vocales con «y»',
    fact: 'Krasnoyarsk, sobre el río Yeniséi, sale en el billete de 10 rublos.' },
  { id: 'irkutsk', sec: 'sibir', type: 'letters', ru: "Ирку'тск", es: 'Irkutsk', km: 5153, learn: ['Ь', 'Ъ'],
    title: 'Los signos mudos',
    fact: 'Muy cerca está el lago Baikal, el más profundo del mundo: más de 1.600 metros. ¡Ya conoces las 33 letras!' },
  { id: 'control3', sec: 'sibir', type: 'control', title: 'Control de billetes',
    fact: 'Control siberiano: ahora entran todas las letras del alfabeto.' },
  { id: 'ulanude', sec: 'vostok', type: 'phon-v', ru: "Ула'н-Удэ'", es: 'Ulán-Udé', km: 5609,
    title: 'La O que suena A',
    fact: 'Ulán-Udé, capital de Buriatia, tiene la cabeza de Lenin más grande del mundo: casi 8 metros.' },
  { id: 'chita', sec: 'vostok', type: 'phon-c', ru: "Чита'", es: 'Chitá', km: 6166,
    title: 'Consonantes que cambian',
    fact: 'A Chitá fueron desterrados los decembristas, los oficiales que se rebelaron contra el zar en 1825.' },
  { id: 'khabarovsk', sec: 'vostok', type: 'phrases', ru: "Хаба'ровск", es: 'Jabárovsk', km: 8493,
    title: 'Frases para el viaje',
    fact: 'Jabárovsk, sobre el río Amur, aparece en el billete de 5.000 rublos.' },
  { id: 'vladivostok', sec: 'vostok', type: 'final', ru: "Владивосто'к", es: 'Vladivostok', km: 9288,
    title: 'El gran examen final',
    fact: 'Fin del trayecto: en el andén de Vladivostok un poste marca el kilómetro 9288. ¡Has cruzado Rusia leyendo!' },

  // ---------------------------------------------------------------- segundo viaje: ruso A1
  { id: 'sergiev', sec: 'zoloto', type: 'a1', ru: "Се'ргиев Поса'д", es: 'Sérguiev Posad', km: 70, disc: "Приве'т",
    title: 'Saludar y presentarse',
    fact: 'Sérguiev Posad gira alrededor del monasterio de la Trinidad y San Sergio, Patrimonio de la Humanidad. La ciudad es famosa por sus juguetes de madera: aquí se hicieron muchas de las primeras matrioskas.' },
  { id: 'pereslavl', sec: 'zoloto', type: 'a1', ru: "Пересла'вль-Зале'сский", es: 'Pereslavl-Zaleski', km: 140, disc: 'Кто?',
    title: '¿Qué es esto? El género',
    fact: 'En el lago Pleschéyevo, el joven Pedro el Grande se construyó una «flotilla de juguete»: fue el comienzo de la Armada rusa. Uno de sus barcos todavía se conserva.' },
  { id: 'rostov', sec: 'zoloto', type: 'a1', ru: "Росто'в Вели'кий", es: 'Rostov Veliki', km: 200, disc: "Семья'",
    title: 'La familia',
    fact: 'El kremlin de Rostov, junto al lago Nero, sale en la comedia soviética «Iván Vasílievich cambia de profesión». Sus campanas son de las más famosas de Rusia.' },
  { id: 'yaroslavl', sec: 'zoloto', type: 'a1', ru: "Яросла'вль", es: 'Yaroslavl', km: 260, disc: '1 2 3',
    title: 'Números, precios y edad',
    fact: 'La fundó hacia el año 1010 el príncipe Yaroslav el Sabio. En su escudo hay un oso con un hacha: dice la leyenda que el príncipe venció a un oso justo aquí.' },
  { id: 'a1control1', sec: 'zoloto', type: 'a1control', title: 'Control de billetes',
    fact: 'Ahora el revisor te habla en ruso. Si le entiendes, sigues viaje.' },
  { id: 'kostroma', sec: 'zoloto', type: 'a1', ru: "Кострома'", es: 'Kostromá', km: 340, disc: "Говорю'",
    title: 'Hablo ruso: el presente',
    fact: 'En el monasterio de Ipátiev de Kostromá le ofrecieron el trono al joven Miguel Románov en 1613: así empezó la dinastía de los Románov. Para los rusos, aquí vive Snegúrochka, la nieta del Abuelo Frío.' },
  { id: 'ivanovo', sec: 'zoloto', type: 'a1', ru: "Ива'ново", es: 'Ivánovo', km: 445, disc: 'Где?',
    title: '¿Dónde vives?',
    fact: 'Por sus fábricas textiles, donde trabajaban muchas mujeres, a Ivánovo la llaman «la ciudad de las novias».' },
  { id: 'suzdal', sec: 'zoloto', type: 'a1', ru: "Су'здаль", es: 'Súzdal', km: 525, disc: "Како'й?",
    title: '¿Cómo es? Adjetivos y colores',
    fact: 'Súzdal es un pueblo-museo lleno de iglesias y monasterios; sus monumentos blancos son Patrimonio de la Humanidad. Aquí se bebe medovuja, una bebida de miel.' },
  { id: 'tver', sec: 'piter', type: 'a1', ru: 'Тверь', es: 'Tver', km: 905, disc: "Еда'",
    title: 'La comida: quiero, me encanta',
    fact: 'De Tver salió hacia 1466 el comerciante Afanasi Nikitin, que llegó a la India y lo contó en su «Viaje más allá de tres mares», treinta años antes que Vasco da Gama.' },
  { id: 'a1control2', sec: 'piter', type: 'a1control', title: 'Control de billetes',
    fact: 'Ya entiendes al revisor, al camarero y a quien te diga dónde vive. ¡Adelante!' },
  { id: 'novgorod', sec: 'piter', type: 'a1', ru: "Вели'кий Но'вгород", es: 'Veliki Nóvgorod', km: 1290, disc: "Го'род",
    title: 'En la ciudad: preguntar el camino',
    fact: 'En Veliki Nóvgorod han aparecido más de mil cartas escritas en corteza de abedul hace siglos: notas de gente corriente, y hasta los deberes y dibujos de un niño llamado Onfim.' },
  { id: 'pskov', sec: 'piter', type: 'a1', ru: 'Псков', es: 'Pskov', km: 1500, disc: 'Час',
    title: 'Los días y la hora',
    fact: 'Pskov es una de las ciudades más antiguas de Rusia: las crónicas ya la nombran en el año 903. Su kremlin se llama Krom.' },
  { id: 'peterhof', sec: 'piter', type: 'a1', ru: "Петерго'ф", es: 'Peterhof', km: 1790, disc: "Вчера'",
    title: 'Ayer y mañana: pasado y futuro',
    fact: 'En Peterhof, el «Versalles ruso» de Pedro el Grande, más de cien fuentes funcionan sin bombas: el agua baja sola desde unos manantiales a más de 20 km.' },
  { id: 'piter', sec: 'piter', type: 'a1final', ru: "Санкт-Петербу'рг", es: 'San Petersburgo', km: 1820,
    title: 'Examen final · A1, primera parte',
    fact: 'Pedro el Grande fundó San Petersburgo en 1703 y fue la capital de Rusia durante dos siglos. En las noches blancas de junio casi no oscurece, y de madrugada los puentes del Nevá se levantan para dejar pasar los barcos.' },

  // ---------------------------------------------------------------- tercer viaje: el resto del A1 y parte del A2
  ...(() => {
    const st = (i, sec) => ({ id: A2[i].id, sec, type: 'a1', lvl: 'a2', ...A2[i].st });
    if (A2.length < 12) return [];
    return [
      st(0, 'volga'), st(1, 'volga'), st(2, 'volga'), st(3, 'volga'),
      { id: 'a2control1', sec: 'volga', type: 'a1control', lvl: 'a2', title: 'Control de billetes',
        fact: 'El revisor del Volga pregunta en plural, en acusativo y con verbos de movimiento. Tú ya también.' },
      st(4, 'volga'), st(5, 'volga'), st(6, 'volga'),
      st(7, 'yug'),
      { id: 'a2control2', sec: 'yug', type: 'a1control', lvl: 'a2', title: 'Control de billetes',
        fact: 'Segundo control del viaje: entran los seis casos. Con ellos ya se puede decir casi todo.' },
      st(8, 'yug'), st(9, 'yug'), st(10, 'yug'), st(11, 'yug'),
      { id: 'sochi', sec: 'yug', type: 'a1final', lvl: 'a2', ru: "Со'чи", es: 'Sochi', km: 3950,
        title: 'Examen final · A1 completo',
        fact: 'Sochi se estira unos 145 km a lo largo del mar Negro. Aquí se celebraron los Juegos Olímpicos de Invierno de 2014: desde la playa, entre palmeras, se ven las montañas nevadas del Cáucaso.' },
    ];
  })(),
];

// primera estación de cada viaje
export const LINE2 = 'sergiev';
export const LINE3 = A2.length >= 12 ? A2[0].id : null;

export const STATION = Object.fromEntries(STATIONS.map((s, i) => [s.id, { ...s, i }]));

// letras aprendidas al terminar cada estación (incluida)
export function lettersUpTo(index) {
  const set = new Set();
  for (let i = 0; i <= index && i < STATIONS.length; i++) for (const u of STATIONS[i].learn || []) set.add(u);
  return set;
}

// rangos de viajero
export const RANKS = [
  { xp: 0, ru: "Пассажи'р", es: 'Pasajero' },
  { xp: 150, ru: "Тури'ст", es: 'Turista' },
  { xp: 400, ru: "Путеше'ственник", es: 'Viajero' },
  { xp: 800, ru: "Проводни'к", es: 'Revisor de vagón' },
  { xp: 1300, ru: "Помо'щник машини'ста", es: 'Ayudante de maquinista' },
  { xp: 2000, ru: "Машини'ст", es: 'Maquinista' },
  { xp: 2900, ru: "Нача'льник по'езда", es: 'Jefe de tren' },
  { xp: 4000, ru: "Нача'льник ста'нции", es: 'Jefe de estación' },
  { xp: 5500, ru: "Знато'к", es: 'Experto' },
  { xp: 7500, ru: "Ма'стер кири'ллицы", es: 'Maestro del cirílico' },
  { xp: 10000, ru: "Знато'к ру'сского", es: 'Conocedor del ruso' },
  { xp: 14000, ru: "Полигло'т", es: 'Políglota' },
];
export function rankOf(xp) {
  let i = 0;
  while (i + 1 < RANKS.length && xp >= RANKS[i + 1].xp) i++;
  const cur = RANKS[i], next = RANKS[i + 1];
  return { level: i + 1, ...cur, next, pct: next ? (xp - cur.xp) / (next.xp - cur.xp) : 1 };
}

// sellos del pasaporte (logros)
export const ACHIEVEMENTS = [
  { id: 'billete', icon: 'ticket', title: 'Primer billete', desc: 'Termina la estación de Moscú.' },
  { id: 'moskva', icon: 'eye', title: 'Ya leo «Москва»', desc: 'Termina Nizhni Nóvgorod.' },
  { id: 'control1', icon: 'shield', title: 'Billete en regla', desc: 'Supera el primer control.' },
  { id: 'asia', icon: 'globe', title: 'Entre Europa y Asia', desc: 'Llega a Ekaterimburgo.' },
  { id: 'alfabeto', icon: 'abc', title: 'Las 33 letras', desc: 'Termina Irkutsk: ya conoces todo el alfabeto.' },
  { id: 'fin', icon: 'flag', title: 'Fin del trayecto', desc: 'Supera el examen de Vladivostok.' },
  { id: 'a1start', icon: 'speaker', title: 'Primeras frases', desc: 'Termina Sérguiev Posad, la primera lección de ruso A1.' },
  { id: 'a1half', icon: 'shield', title: 'Revisor satisfecho', desc: 'Supera el primer control de ruso A1.' },
  { id: 'a1', icon: 'crown', title: 'Medio A1', desc: 'Supera el examen final de San Petersburgo.' },
  { id: 'a2start', icon: 'train', title: 'Volga abajo', desc: 'Termina Cheboksary, la primera parada del tercer viaje.' },
  { id: 'casos', icon: 'puzzle', title: 'Los seis casos', desc: 'Termina Elistá: ya has visto los seis casos del ruso.' },
  { id: 'a2', icon: 'crown', title: 'A1 completo', desc: 'Supera el examen final de Sochi.' },
  { id: 'oido', icon: 'ear', title: 'Oído fino', desc: 'Acierta 12 de 12 en una partida de «Oído fino».' },
  { id: 'genero', icon: 'shapes', title: 'Él, ella, ello', desc: 'Clasifica 25 palabras en una partida de «Él, ella, ello».' },
  { id: 'frases', icon: 'chat', title: 'Frases al vuelo', desc: 'Monta 8 frases en una partida de «Frases contrarreloj».' },
  { id: 'voz', icon: 'mic', title: 'En voz alta', desc: 'Di bien 25 frases en los ejercicios de hablar.' },
  { id: 'central', icon: 'shield', title: 'Operador bilingüe', desc: 'Termina las 6 lecciones de «Central de alarmas».' },
  { id: 'perfecto', icon: 'star', title: 'Viaje perfecto', desc: 'Termina una lección sin fallos.' },
  { id: 'perfecto5', icon: 'stars', title: 'Tres estrellas', desc: 'Consigue 3 estrellas en 5 estaciones.' },
  { id: 'racha3', icon: 'flame', title: 'En marcha', desc: 'Practica 3 días seguidos.' },
  { id: 'racha7', icon: 'flame', title: 'Semana transiberiana', desc: 'Practica 7 días seguidos.' },
  { id: 'racha30', icon: 'flame', title: 'Viajero incansable', desc: 'Practica 30 días seguidos.' },
  { id: 'trazo33', icon: 'pen', title: 'Calígrafo', desc: 'Traza las 33 mayúsculas.' },
  { id: 'trazo66', icon: 'pen', title: 'Pluma de oro', desc: 'Traza las 66 letras, mayúsculas y minúsculas.' },
  { id: 'lector50', icon: 'book', title: 'Lector', desc: 'Lee bien 50 palabras.' },
  { id: 'lector300', icon: 'book', title: 'Devorador de libros', desc: 'Lee bien 300 palabras.' },
  { id: 'dominio', icon: 'crown', title: 'Alfabeto dominado', desc: 'Domina las 33 letras (las tienes en verde en el alfabeto).' },
  { id: 'nevada', icon: 'snow', title: 'Tormenta de nieve', desc: 'Haz 500 puntos en «Nevada de letras».' },
  { id: 'matrioska', icon: 'doll', title: 'Matrioska', desc: 'Encuentra todas las parejas en «Matrioskas».' },
  { id: 'expres', icon: 'bolt', title: 'Tren exprés', desc: 'Acierta 20 palabras en una partida de «Exprés».' },
  { id: 'reto7', icon: 'calendar', title: 'Fiel al reto', desc: 'Completa 7 retos diarios.' },
  { id: 'conversor', icon: 'swap', title: 'Mi nombre en ruso', desc: 'Escribe algo en el conversor.' },
  { id: 'buho', icon: 'moon', title: 'Búho nocturno', desc: 'Practica pasadas las 23:00.' },
  { id: 'alondra', icon: 'sun', title: 'Madrugador', desc: 'Practica antes de las 8:00.' },
];

// misiones del día (siempre el reto diario + dos de estas)
export const MISSIONS = [
  { id: 'lesson', text: 'Completa una lección', goal: 1 },
  { id: 'xp', text: 'Gana 80 XP', goal: 80 },
  { id: 'correct', text: 'Acierta 20 respuestas', goal: 20 },
  { id: 'trace', text: 'Traza 3 letras', goal: 3 },
  { id: 'listen', text: 'Escucha 10 pronunciaciones', goal: 10 },
  { id: 'game', text: 'Juega a un minijuego', goal: 1 },
  { id: 'perfect', text: 'Termina una lección sin fallos', goal: 1 },
  { id: 'convert', text: 'Pasa una frase al cirílico en el conversor', goal: 1 },
];
export const MISSION_XP = 25;
