// Las 33 letras del alfabeto ruso, explicadas para quien habla español.
// u/l: mayúscula y minúscula · say: cómo se nombra en voz alta (lo que dice el audio)
// snd: el sonido en letras españolas (lo que sale en las opciones) · kind: amiga | falsa | nueva | signo
// look: la letra latina a la que se parece (las «falsas amigas») · tip: la explicación · ex: palabra de ejemplo

export const KINDS = {
  amiga: { name: 'Amiga', desc: 'Se parece a una letra nuestra y suena igual.' },
  falsa: { name: 'Falsa amiga', desc: 'Se parece a una letra nuestra… pero suena distinto. ¡Cuidado!' },
  nueva: { name: 'Nueva', desc: 'Una forma nueva para ti.' },
  signo: { name: 'Signo', desc: 'No suena por sí misma: cambia a la letra de al lado.' },
};

export const LETTERS = [
  { u: 'А', l: 'а', say: 'а', snd: 'a', kind: 'amiga', ex: "арбу'з",
    tip: 'Como la <b>a</b> de «casa». Igual que en español.' },
  { u: 'Б', l: 'б', say: 'бэ', snd: 'b', kind: 'nueva', ex: "бана'н", look: 'B',
    tip: 'La <b>b</b> de «bota», bien marcada con los labios. Ojo: la <b>В</b> rusa no es esta.' },
  { u: 'В', l: 'в', say: 'вэ', snd: 'v', kind: 'falsa', look: 'B', trap: 'b', ex: "вода'",
    tip: 'Parece una B… ¡pero es una <b>v</b>! Se dice apoyando los dientes de arriba en el labio de abajo, como la <i>v</i> inglesa o francesa.' },
  { u: 'Г', l: 'г', say: 'гэ', snd: 'g', kind: 'nueva', ex: "гита'ра",
    tip: 'La <b>g</b> de «gato», siempre suave. Delante de е o и no cambia: <b>ге</b> suena «gue» y <b>ги</b>, «gui».' },
  { u: 'Д', l: 'д', say: 'дэ', snd: 'd', kind: 'nueva', ex: 'дом',
    tip: 'La <b>d</b> de «dedo», firme. Fíjate en sus «patitas»: bajan por debajo de la línea.' },
  { u: 'Е', l: 'е', say: 'е', snd: 'ye', kind: 'falsa', look: 'E', trap: 'e', ex: "ено'т",
    tip: 'Parece nuestra E, pero suena <b>ye</b>, como en «yema». Detrás de una consonante la ablanda: <b>нет</b> suena casi «niet».' },
  { u: 'Ё', l: 'ё', say: 'ё', snd: 'yo', kind: 'nueva', ex: 'ёж',
    tip: 'Suena <b>yo</b>, como «yogur». Siempre lleva el acento de la palabra. En libros y carteles a veces se escribe sin los puntitos.' },
  { u: 'Ж', l: 'ж', say: 'жэ', snd: 'zh', kind: 'nueva', ex: "жира'ф",
    tip: 'Como la <b>ll / y</b> de Buenos Aires en «yo me llamo», o la <i>j</i> francesa de «jour». Un «sh» con zumbido.' },
  { u: 'З', l: 'з', say: 'зэ', snd: 'z', kind: 'nueva', ex: "зе'бра",
    tip: 'Una <b>s</b> que zumba, como una abeja: zzz (la <i>z</i> inglesa de «zoo»). ¡No es la z española! Parece un 3.' },
  { u: 'И', l: 'и', say: 'и', snd: 'i', kind: 'nueva', look: 'N', trap: 'n', ex: "игра'",
    tip: 'La <b>i</b> de «isla». Parece una N al revés, pero es una vocal.' },
  { u: 'Й', l: 'й', say: 'и кра\'ткое', snd: 'y (hoy)', kind: 'nueva', ex: "йо'гурт",
    tip: 'La «i corta»: suena como la <b>y</b> de «hoy» o «rey». Va casi siempre junto a otra vocal: <b>мой</b> = «moi».' },
  { u: 'К', l: 'к', say: 'ка', snd: 'k', kind: 'amiga', ex: 'кот',
    tip: 'La <b>k</b> de «kilo». Igual que la nuestra.' },
  { u: 'Л', l: 'л', say: 'эль', snd: 'l', kind: 'nueva', ex: "ла'мпа",
    tip: 'Una <b>l</b>, pero más «gorda»: la lengua se queda más atrás que en español. Parece una tienda de campaña.' },
  { u: 'М', l: 'м', say: 'эм', snd: 'm', kind: 'amiga', ex: "ма'ма",
    tip: 'La <b>m</b> de «mamá». La minúscula es una m pequeñita con picos: <b>м</b>.' },
  { u: 'Н', l: 'н', say: 'эн', snd: 'n', kind: 'falsa', look: 'H', trap: 'h', ex: 'нос',
    tip: 'Parece una H… ¡pero es una <b>n</b>! Una de las trampas más famosas del cirílico.' },
  { u: 'О', l: 'о', say: 'о', snd: 'o', kind: 'amiga', ex: "окно'",
    tip: 'La <b>o</b> de «oso» cuando lleva el acento. Sin acento suena casi como una <b>a</b>: lo verás al final del viaje.' },
  { u: 'П', l: 'п', say: 'пэ', snd: 'p', kind: 'nueva', look: 'n', trap: 'n', ex: "па'па",
    tip: 'La <b>p</b> de «papá». Es la «pi» griega: una portería.' },
  { u: 'Р', l: 'р', say: 'эр', snd: 'r', kind: 'falsa', look: 'P', trap: 'p', ex: "раке'та",
    tip: 'Parece una P… ¡pero es una <b>r</b>! Y vibra como la nuestra de «rosa» o «perro». Aquí juegas con ventaja.' },
  { u: 'С', l: 'с', say: 'эс', snd: 's', kind: 'falsa', look: 'C', trap: 'k', ex: 'сок',
    tip: 'Parece una C… ¡pero es una <b>s</b>, siempre! La de «sol».' },
  { u: 'Т', l: 'т', say: 'тэ', snd: 't', kind: 'amiga', ex: 'торт',
    tip: 'La <b>t</b> de «tarta». La minúscula impresa es una T pequeña: <b>т</b>.' },
  { u: 'У', l: 'у', say: 'у', snd: 'u', kind: 'falsa', look: 'Y', trap: 'y', ex: "у'тро",
    tip: 'Parece una Y… ¡pero es una <b>u</b>! La de «uva».' },
  { u: 'Ф', l: 'ф', say: 'эф', snd: 'f', kind: 'nueva', ex: "футбо'л",
    tip: 'La <b>f</b> de «foca». Un círculo atravesado por un palo.' },
  { u: 'Х', l: 'х', say: 'ха', snd: 'j', kind: 'falsa', look: 'X', trap: 'ks', ex: 'хлеб',
    tip: 'Parece una X… ¡pero suena <b>j</b>, como en «jamón»! Un poco más suave que la nuestra. Otra ventaja para ti.' },
  { u: 'Ц', l: 'ц', say: 'цэ', snd: 'ts', kind: 'nueva', ex: 'цирк',
    tip: 'Suena <b>ts</b>, todo junto, como en «tsunami» o en «pizza» dicha a la italiana. Tiene una colita abajo.' },
  { u: 'Ч', l: 'ч', say: 'че', snd: 'ch', kind: 'nueva', ex: 'чай',
    tip: 'La <b>ch</b> de «chocolate». Igual que la nuestra. Parece un 4.' },
  { u: 'Ш', l: 'ш', say: 'ша', snd: 'sh', kind: 'nueva', ex: "ша'пка",
    tip: 'Suena <b>sh</b>, como cuando pides silencio: «¡shhh!». Fuerte y con la lengua hacia atrás.' },
  { u: 'Щ', l: 'щ', say: 'ща', snd: 'sch', kind: 'nueva', ex: 'борщ',
    tip: 'Una <b>sh</b> suave y larga, como «shhh» dicho con una sonrisa. Es la Ш con colita. Al escribirla en letras usamos «sch».' },
  { u: 'Ъ', l: 'ъ', say: "твёрдый знак", snd: 'signo duro', kind: 'signo', ex: "подъе'зд",
    tip: 'El <b>signo duro</b> no suena: separa la consonante de la vocal que viene detrás, como una pausa diminuta. Se usa muy poco.' },
  { u: 'Ы', l: 'ы', say: 'ы', snd: 'y (i dura)', kind: 'nueva', ex: 'сыр',
    tip: 'Una <b>i</b> muy rusa: di «i» echando la lengua hacia atrás, como si fueras a decir «u» sin redondear los labios. Al escribirla en letras usamos «y».' },
  { u: 'Ь', l: 'ь', say: "мя'гкий знак", snd: 'signo blando', kind: 'signo', look: 'b', trap: 'b', ex: 'соль',
    tip: 'El <b>signo blando</b> no suena: ablanda la consonante de antes, como si le pegaras una «i» muy breve. <b>нь</b> suena casi como nuestra <b>ñ</b>. Lo escribimos con un apóstrofo: соль = «sol\'».' },
  { u: 'Э', l: 'э', say: 'э', snd: 'e', kind: 'nueva', ex: "экра'н",
    tip: 'La <b>e</b> de «eco», limpia, sin la «y» de la Е. Parece una E al revés.' },
  { u: 'Ю', l: 'ю', say: 'ю', snd: 'yu', kind: 'nueva', ex: "ю'бка",
    tip: 'Suena <b>yu</b>, como en «yugo». Un palito unido a una O.' },
  { u: 'Я', l: 'я', say: 'я', snd: 'ya', kind: 'nueva', look: 'R', trap: 'r', ex: "я'блоко",
    tip: 'Suena <b>ya</b>, como en «yate». Parece una R al revés. Y además significa «yo».' },
];

export const LETTER = Object.fromEntries(LETTERS.map((L, i) => [L.u, { ...L, i }]));
export const byChar = (ch) => LETTER[ch.toUpperCase()];

// letras que se confunden (al oído o a la vista): de aquí salen las opciones trampa
export const CONFUSE = [
  'ШЩЖЧ', 'ЗСЖ', 'ИЫЙ', 'ЕЭЁ', 'ЯЮЁ', 'БПВ', 'ДТЛ', 'ГКХ', 'ЦЧС', 'ЛРН', 'МНП', 'ЬЪБ', 'ОАУ', 'УЮ', 'ИНП', 'РВЯ', 'ХЖК', 'ФВ',
];
export function confusables(u) {
  const out = new Set();
  for (const g of CONFUSE) if (g.includes(u)) for (const c of g) if (c !== u) out.add(c);
  return [...out];
}
