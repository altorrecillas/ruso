// Tercer viaje: ruso de nivel A2 (ТБУ, «Базовый уровень» del ТРКИ / TORFL). Mismo formato que course.js.
// Cada lección: { id, st: { ru, es, title, km, disc, fact }, words, say, fill, order, notes, dialog }
// De Moscú al mar Negro siguiendo el Volga: el plural, los casos (acusativo, prepositivo, genitivo, dativo,
// instrumental), los verbos de movimiento, el aspecto, los dos futuros, los verbos con -ся, el imperativo y comparar.
// Los huecos y las explicaciones insisten en los errores típicos de quien habla español (género, número, в/на,
// «ser» en pasado y futuro, aspecto, instrumental, falsos amigos), y los diálogos pasan en las situaciones del
// examen: la calle y el transporte, la tienda, correos, el café, la clase, el teléfono, la excursión, el médico.
export const A2 = [
  // ---------------------------------------------------------------- 1 · Cheboksary: el plural
  {
    id: 'cheboksary',
    st: {
      ru: "Чебокса'ры", es: 'Cheboksary', title: 'Más de uno: el plural', km: 650, disc: "Лю'ди",
      fact: 'Cheboksary es la capital de Chuvasia, a orillas del Volga. Aquí se habla también chuvasio, la única lengua viva de su rama de la familia túrquica. Su bahía artificial, en pleno centro, es el paseo favorito de la ciudad.',
    },
    words: `
      лю'ди | gente, personas | 👥
      челове'к | persona | 🧍 | m
      де'ти | niños, hijos | 🧒
      ребёнок | niño pequeño, hijo | 👶 | m
      друзья' | amigos | 👫
      бра'тья | hermanos | 👬
      глаз | ojo | 👁️ | m
      часы' | reloj | ⌚
      очки' | gafas | 👓
      кварти'ра | piso (apartamento) | 🏢 | f
      фами'лия | apellido | 🪪 | f
      наш | nuestro | 🫂
      ваш | vuestro · su (de usted) | 🫵
      э'тот | este | 👇
      и | y | ➕
      а | y, pero (al contrastar) | ↔️
      то'же | también | 🤝`,
    say: `
      Э'то мои' друзья'. | Estos son mis amigos.
      У меня' есть бра'тья и сёстры. | Tengo hermanos y hermanas.
      На'ши де'ти в шко'ле. | Nuestros hijos están en la escuela.
      Э'ти кни'ги но'вые. | Estos libros son nuevos.
      В Москве' больши'е дома'. | En Moscú hay casas grandes.
      Где мои' очки'? | ¿Dónde están mis gafas?
      Э'то на'ша кварти'ра. | Este es nuestro piso.
      Как ва'ша фами'лия? | ¿Cuál es su apellido?
      У меня' но'вые очки'. | Tengo gafas nuevas.
      В до'ме больши'е о'кна. | En la casa hay ventanas grandes.
      Э'ти лю'ди говоря'т по-ру'сски. | Estas personas hablan ruso.
      У неё си'ние глаза'. | Ella tiene los ojos azules.
      Мои' друзья' то'же студе'нты. | Mis amigos también son estudiantes.
      Э'то мой брат, а э'то моя' сестра'. | Este es mi hermano, y esta es mi hermana.`,
    fill: `
      Э'то мои' [друзья'/друг/дру'ги]. | Estos son mis amigos. | <b class="cy">друг</b> tiene un plural irregular: <b class="cy">друзья́</b>.
      В Москве' [больши'е/большо'й/больша'я] дома'. | En Moscú hay casas grandes. | El adjetivo en plural acaba en <b>-ые</b> o <b>-ие</b>, igual para los tres géneros.
      [Э'та/Э'то/Э'тот] кни'га но'вая. | Este libro es nuevo. | <b class="cy">Э́то</b> solo es «esto es…»: <b class="cy">Э́то кни́га</b>. «Este libro» copia el género: <b class="cy">э́та кни́га</b>.
      У неё [си'ние/есть си'ние/си'ний] глаза'. | Ella tiene los ojos azules. | Para describir cómo es lo que alguien tiene, sin <b class="cy">есть</b>. <b class="cy">Есть</b> solo afirma que algo existe: <b class="cy">У меня́ есть брат</b>.
      Э'то [на'ше/наш/на'ша] окно'. | Esta es nuestra ventana. | <b class="cy">Окно́</b> acaba en -о: es neutro, y el neutro tiene su forma propia: <b class="cy">на́ше, моё</b>. No lo conviertas en masculino ni en femenino.
      Э'то [мои'/мой/моя'] часы'. | Este es mi reloj. | <b class="cy">Часы́</b> solo tiene plural, aunque sea un solo reloj: <b class="cy">мои́ часы́</b>.
      В до'ме больши'е [о'кна/окно'/о'кны]. | En la casa hay ventanas grandes. | Las neutras en -о hacen el plural en <b>-а</b>, y muchas mueven el acento: <b class="cy">окно́ → о́кна</b>.`,
    order: `
      Э'то мои' друзья'. | мой
      На'ши де'ти в шко'ле. | наш
      Э'ти кни'ги но'вые. | э'тот
      У меня' но'вые очки'. | но'вый`,
    notes: [
      { t: 'El plural: -ы, -и, -а', p: `<p>Casi todo el plural se hace con <b>-ы</b>: <b class="cy">студе'нт → студе'нты</b>. Se escribe <b>-и</b> si la palabra acaba en signo blando, en -я o en г, к, х, ж, ш, ч, щ (detrás de esas letras nunca va ы). Las neutras cambian -о por <b>-а</b>.</p>
        <div class="forms">{студе'нты|estudiantes}{маши'ны|coches}{кни'ги|libros}{ключи'|llaves}{о'кна|ventanas}{пи'сьма|cartas}</div>
        <p>El adjetivo, en plural, acaba en <b>-ые</b> o <b>-ие</b> y ya no distingue género. Va <b>delante</b> del nombre: <b class="cy">но'вые кни'ги</b>, «libros nuevos». Detrás significa «son»: <b class="cy">Кни'ги но'вые</b>, «los libros son nuevos».</p>` },
      { t: 'Plurales rebeldes', p: `<p>Los más usados son irregulares: <b class="cy">челове'к → лю'ди</b>, <b class="cy">ребёнок → де'ти</b>, <b class="cy">друг → друзья'</b>, <b class="cy">брат → бра'тья</b>. Algunos masculinos hacen el plural en <b>-а́</b> acentuada: <b class="cy">дом → дома́</b>, <b class="cy">го'род → города́</b>, <b class="cy">глаз → глаза'</b>.</p>
        <div class="forms">{лю'ди|personas}{де'ти|niños}{друзья'|amigos}{бра'тья|hermanos}{сёстры|hermanas}{учителя'|profesores}{глаза'|ojos}{часы'|reloj}{очки'|gafas}</div>
        <p>Y algunas palabras solo tienen plural, aunque en español sean singulares: <b class="cy">часы'</b> (un reloj) y <b class="cy">де́ньги</b> (el dinero), como nuestras «gafas», <b class="cy">очки'</b>.</p>` },
      { t: 'Mis, nuestros, estos', p: `<p>En plural no hay género: «nuestros» y «nuestras» son <b class="cy">на'ши</b>. En singular, <b class="cy">наш</b> y <b class="cy">ваш</b> copian el género como <b class="cy">мой</b>: <b class="cy">наш дом, на'ша кварти'ра, на'ше окно'</b>. «Este» es <b class="cy">э'тот</b> (él), <b class="cy">э'та</b> (ella), <b class="cy">э'то</b> (ello), <b class="cy">э'ти</b> (plural).</p>
        <div class="forms">{мои' друзья'|mis amigos}{твои' кни'ги|tus libros}{на'ши де'ти|nuestros hijos}{ва'ши ключи'|sus llaves (de usted)}{э'тот дом|esta casa}{э'та кни'га|este libro}{э'ти лю'ди|estas personas}{у нас|nosotros tenemos}{у вас|vosotros tenéis · usted tiene}{у них|ellos tienen}</div>
        <p>No confundas <b class="cy">Э'то кни'га</b> («esto es un libro») con <b class="cy">э'та кни'га</b> («este libro»). Y un falso amigo: <b class="cy">фами'лия</b> no es «familia» (<b class="cy">семья'</b>), sino «apellido».</p>` },
    ],
    dialog: `
      # De excursión por la ciudad
      @ Ива'н, А'нна
      B: Каки'е краси'вые дома'! Э'то музе'и? | ¡Qué casas tan bonitas! ¿Son museos?
      A: Да, э'то на'ши музе'и. А э'то теа'тры. | Sí, son nuestros museos. Y esos son teatros.
      B: А кто э'ти лю'ди? | ¿Y quiénes son esas personas?
      A: Э'то студе'нты и учителя'. | Son estudiantes y profesores.
      B: Здесь есть больши'е па'рки? | ¿Hay parques grandes aquí?
      A: Да, на'ши па'рки о'чень краси'вые. | Sí, nuestros parques son muy bonitos.
      ? ¿Qué son las casas bonitas? | Museos | Escuelas | Tiendas
      ? ¿Quiénes son las personas? | Estudiantes y profesores | Turistas | Los hijos del guía`,
  },

  // ---------------------------------------------------------------- 2 · Kazán: el acusativo
  {
    id: 'kazan',
    st: {
      ru: "Каза'нь", es: 'Kazán', title: 'Veo a mi hermano: el acusativo', km: 805, disc: "Кого'?",
      fact: 'Kazán, capital de Tartaristán, tiene más de mil años. Dentro de su kremlin blanco, Patrimonio de la Humanidad, conviven una catedral ortodoxa y la mezquita Kul Sharif. En su universidad estudió Tolstói.',
    },
    words: `
      ви'деть | ver | 👁️
      ждать | esperar | ⏳
      слу'шать | escuchar | 🎧
      кого' | ¿a quién? | 🫵 | | kavó
      му'зыка | música | 🎶 | f
      пе'сня | canción | 🎤 | f
      газе'та | periódico | 📰 | f
      журна'л | revista | 📖 | m
      телеви'зор | televisor | 📺 | m
      ра'дио | radio | 📻 | n
      сосе'д | vecino | 🏘️ | m
      де'вушка | chica | 👩 | f
      ча'сто | a menudo | 🔁
      всегда' | siempre | ♾️
      но | pero | ✋`,
    say: `
      Я ви'жу бра'та. | Veo a mi hermano.
      Я не зна'ю э'ту де'вушку. | No conozco a esa chica.
      Я жду подру'гу. | Estoy esperando a mi amiga.
      Кого' ты ждёшь? | ¿A quién esperas?
      Я люблю' э'ту пе'сню. | Me encanta esta canción.
      У'тром я всегда' слу'шаю ра'дио. | Por la mañana siempre escucho la radio.
      Он чита'ет газе'ту. | Él lee el periódico.
      Я зна'ю Анто'на, но не зна'ю А'нну. | Conozco a Antón, pero no conozco a Anna.
      Ве'чером мы смо'трим телеви'зор. | Por la noche vemos la tele.
      Я тебя' люблю'. | Te quiero.
      Ты её зна'ешь? | ¿La conoces?
      Я ча'сто ви'жу сосе'да. | Veo a menudo al vecino.`,
    fill: `
      Я ви'жу [бра'та/брат/бра'ту]. | Veo a mi hermano. | Detrás del verbo, una persona en masculino añade <b>-а</b>: <b class="cy">брат → бра́та</b>. En español lo marca la «a»: veo <b>a</b> mi hermano.
      Я жду [подру'гу/подру'га/подру'ге]. | Estoy esperando a mi amiga. | Las femeninas en -а pasan a <b>-у</b>, sean personas o cosas.
      Мы слу'шаем [му'зыку/му'зыка/му'зыке]. | Escuchamos música. | <b class="cy">му́зыка → му́зыку</b>.
      Он чита'ет [журна'л/журна'ла/журна'лу]. | Él lee una revista. | Una cosa en masculino no cambia: solo cambian las personas y los animales.
      [Кого'/Кто/Кому'] ты ждёшь? | ¿A quién esperas? | «¿A quién?» (ver, esperar, querer) es <b class="cy">кого́</b>. Se pronuncia «kavó».
      Я зна'ю [Анто'на/Анто'н/Анто'ну]. | Conozco a Antón. | Los nombres de hombre también cambian: <b class="cy">Анто́н → Анто́на</b>.`,
    order: `
      Я ви'жу бра'та. | брат
      Кого' ты ждёшь? | кто | Ты кого' ждёшь?
      Я тебя' люблю'. | ты | Я люблю' тебя'.`,
    notes: [
      { t: 'A quién veo: el acusativo', p: `<p>En español decimos «veo <b>a</b> Antón». El ruso no pone «a»: cambia el final de la palabra. Las femeninas en <b>-а</b> pasan a <b>-у</b> (y <b>-я</b> a <b>-ю</b>), sean personas o cosas. En masculino solo cambian las personas y los animales: añaden <b>-а</b>.</p>
        <div class="forms">{Я ви'жу бра'та.|veo a mi hermano}{Я ви'жу сестру'.|veo a mi hermana}{Я ви'жу дом.|veo la casa}{Я ви'жу маши'ну.|veo el coche}</div>
        <p>Error clásico: dejar la palabra sin cambiar (<b class="cy">Я ви'жу брат</b> ✗). Lo que la acompaña también cambia: <b class="cy">э'ту кни'гу, мою' сестру'</b>.</p>` },
      { t: 'Me, te, lo, la', p: `<p>Como en español, suelen ir delante del verbo: <b class="cy">Я тебя' люблю'</b>. <b class="cy">Его'</b> se pronuncia «yivó».</p>
        <div class="forms">{меня'|me}{тебя'|te}{его'|lo (a él)}{её|la (a ella)}{нас|nos}{вас|os · lo, la (a usted)}{их|los, las}</div>` },
      { t: 'Ver, mirar y esperar', p: `<p>Como en español: <b class="cy">ви'деть</b> es «ver» (lo que te entra por los ojos) y <b class="cy">смотре'ть</b>, «mirar» (la tele, una película). <b class="cy">Смотре'ть</b> mueve el acento: <b class="cy">я смотрю', ты смо'тришь</b>.</p>
        <div class="forms">{я ви'жу|veo}{ты ви'дишь|ves}{он ви'дит|ve}{мы ви'дим|vemos}{вы ви'дите|veis · usted ve}{они' ви'дят|ven}{я жду|espero}{ты ждёшь|esperas}{они' ждут|esperan}</div>` },
    ],
    dialog: `
      # En la parada del autobús
      @ Анто'н, Мари'я
      A: Приве'т, Мари'я! Ты ждёшь авто'бус? | ¡Hola, María! ¿Esperas el autobús?
      B: Нет, я жду подру'гу. Ты её зна'ешь? | No, espero a una amiga. ¿La conoces?
      A: Нет. Как её зову'т? | No. ¿Cómo se llama?
      B: Её зову'т А'нна. Она' лю'бит му'зыку. | Se llama Anna. Le encanta la música.
      A: Я то'же люблю' му'зыку! | ¡A mí también me encanta la música!
      B: Я ви'жу А'нну! Вот она'! | ¡Veo a Anna! ¡Ahí está!
      ? ¿A quién espera María? | A su amiga Anna | Al autobús | A su hermano
      ? ¿Qué le gusta a Anna? | La música | El fútbol | La tele`,
  },

  // ---------------------------------------------------------------- 3 · Uliánovsk: ir a pie y sobre ruedas
  {
    id: 'ulyanovsk',
    st: {
      ru: "Улья'новск", es: 'Uliánovsk', title: '¿Adónde vas? Ir a pie y sobre ruedas', km: 1035, disc: "Куда'?",
      fact: 'Uliánovsk, la antigua Simbirsk, se asoma al Volga donde el río alcanza varios kilómetros de ancho. Su puente Presidencial, de casi seis kilómetros sobre el agua, es uno de los más largos de Rusia. Aquí nació Iván Goncharov, el autor de «Oblómov».',
    },
    words: `
      идти' | ir (a pie) | 🚶
      е'хать | ir (en vehículo) | 🚌
      ходи'ть | ir a pie (a menudo) | 👣
      е'здить | ir en vehículo (a menudo) | 🚗
      куда' | ¿adónde? | ➡️
      домо'й | a casa | 🏠
      туда' | (hacia) allí | 👉
      пешко'м | a pie, andando | 🥾
      авто'бус | autobús | 🚌 | m
      по'езд | tren | 🚆 | m
      такси' | taxi | 🚕 | n
      самолёт | avión | ✈️ | m
      кино' | cine | 🎬 | n
      центр | centro | 🎯 | m
      биле'т | billete, entrada | 🎫 | m
      иногда' | a veces | 🔂`,
    say: `
      Куда' ты идёшь? | ¿Adónde vas?
      Я иду' в магази'н. | Voy a la tienda.
      Мы идём домо'й. | Vamos a casa.
      Я е'ду на рабо'ту. | Voy al trabajo.
      Они' е'дут в Москву'. | Van a Moscú.
      Я е'ду на авто'бусе. | Voy en autobús.
      Мы е'дем в центр на метро'. | Vamos al centro en metro.
      Я хожу' на рабо'ту пешко'м. | Voy al trabajo andando.
      Ка'ждый день я хожу' в университе'т. | Cada día voy a la universidad.
      Иногда' я е'зжу на такси'. | A veces voy en taxi.
      Ве'чером мы идём в кино'. | Esta noche vamos al cine.
      Ты е'дешь на по'езде? | ¿Vas en tren?`,
    fill: `
      Я иду' в [шко'лу/шко'ле/шко'ла]. | Voy a la escuela. | «Adónde» pide acusativo: <b class="cy">в шко́лу</b>. <b class="cy">В шко́ле</b> es «en la escuela» (dónde).
      Мой сын сейча'с в [шко'ле/шко'лу/шко'ла]. | Mi hijo está ahora en la escuela. | Aquí no hay movimiento: «dónde» → <b>-е</b>.
      [Куда'/Где/Кто] ты идёшь? | ¿Adónde vas? | Con movimiento se pregunta <b class="cy">куда́</b>; <b class="cy">где</b> es para «estar».
      Мы е'дем на [авто'бусе/авто'бус/авто'буса]. | Vamos en autobús. | El medio de transporte: <b class="cy">на</b> + <b>-е</b>.
      Они' е'дут в [Москву'/Москве'/Москва']. | Van a Moscú. | Adónde → acusativo: <b class="cy">Москва́ → в Москву́</b>.
      Я [иду'/е'ду/е'здим] домо'й пешко'м. | Voy a casa andando. | A pie: <b class="cy">идти́</b>. <b class="cy">Е́хать</b> es ir sobre ruedas.
      Куда' вы [идёте/идёт/иду'т]? | ¿Adónde va usted? | <b class="cy">Вы</b> lleva siempre la forma de «vosotros», aunque hables de usted a una sola persona. En español «usted <b>va</b>»; en ruso <b class="cy">вы идёте</b>.`,
    order: `
      Куда' ты идёшь? | где | Ты куда' идёшь?
      Я е'ду на рабо'ту. | рабо'те
      Мы идём домо'й. | до'ма`,
    notes: [
      { t: 'A pie o sobre ruedas', p: `<p>El español dice «ir» para todo. El ruso distingue: <b class="cy">идти'</b> es ir a pie; <b class="cy">е'хать</b>, ir en un vehículo.</p>
        <div class="forms">{я иду'|voy (a pie)}{ты идёшь|vas}{он идёт|va}{мы идём|vamos}{вы идёте|vais · usted va}{они' иду'т|van}{я е'ду|voy (en vehículo)}{ты е'дешь|vas}{он е'дет|va}{мы е'дем|vamos}{вы е'дете|vais · usted va}{они' е'дут|van}</div>
        <p>Con <b class="cy">вы</b> el verbo va siempre en la forma de «vosotros», también cuando es «usted» y una sola persona: «usted va» es <b class="cy">вы идёте</b>, nunca <b class="cy">вы идёт</b> ✗. En pasado, en plural: <b class="cy">вы бы'ли</b>.</p>` },
      { t: '¿Dónde? o ¿adónde?', p: `<p>En español cambia la preposición («<b>en</b> la escuela», «<b>a</b> la escuela»); en ruso cambia el final de la palabra. <b class="cy">Где?</b> (estar) → <b>-е</b>. <b class="cy">Куда'?</b> (ir) → acusativo. Es el error más típico: <b class="cy">Я иду' в шко'ле</b> ✗.</p>
        <div class="forms">{Я в шко'ле.|estoy en la escuela}{Я иду' в шко'лу.|voy a la escuela}{Я на рабо'те.|estoy en el trabajo}{Я е'ду на рабо'ту.|voy al trabajo}{Я до'ма.|estoy en casa}{Я иду' домо'й.|voy a casa}{Я там.|estoy allí}{Я иду' туда'.|voy allí}</div>
        <p><b class="cy">В</b> o <b class="cy">на</b>: la misma que para «dónde». Si se dice <b class="cy">на рабо'те</b>, se dice <b class="cy">на рабо'ту</b>.</p>` },
      { t: 'Ir ahora, ir siempre', p: `<p><b class="cy">Идти'</b> y <b class="cy">е'хать</b> son para ahora, en una dirección. Para lo que se hace a menudo (el «suelo ir» del español) hay otra pareja: <b class="cy">ходи'ть</b> y <b class="cy">е'здить</b>.</p>
        <div class="forms">{я хожу'|suelo ir (a pie)}{ты хо'дишь|sueles ir}{я е'зжу|suelo ir (en vehículo)}{ты е'здишь|sueles ir}{ка'ждый день|cada día}{Ле'том мы е'здим в Испа'нию.|en verano vamos a España}</div>
        <div class="chips">{на авто'бусе|en autobús}{на метро'|en metro}{на по'езде|en tren}{на маши'не|en coche}{на самолёте|en avión}{пешко'м|andando}</div>` },
    ],
    dialog: `
      # En la calle
      @ Ива'н, А'нна
      A: Приве'т, А'нна! Куда' ты идёшь? | ¡Hola, Anna! ¿Adónde vas?
      B: Я иду' на рабо'ту. А ты? | Voy al trabajo. ¿Y tú?
      A: Я е'ду в центр, в кино'. | Voy al centro, al cine.
      B: Ты е'дешь на авто'бусе? | ¿Vas en autobús?
      A: Нет, на метро'. Э'то бли'зко. | No, en metro. Está cerca.
      B: А я хожу' на рабо'ту пешко'м. Пока'! | Pues yo voy al trabajo andando. ¡Chao!
      ? ¿Adónde va Iván? | Al cine | Al trabajo | A casa
      ? ¿Cómo va Anna al trabajo? | Andando | En metro | En autobús`,
  },

  // ---------------------------------------------------------------- 4 · Samara: pensar en, hablar de; los meses
  {
    id: 'samara',
    st: {
      ru: "Сама'ра", es: 'Samara', title: '¿En qué piensas? Meses y estaciones', km: 1275, disc: "Когда'?",
      fact: 'Samara tiene uno de los paseos fluviales más largos de Rusia, con playas de arena junto al Volga. El edificio de su estación de tren es de los más altos de Europa, y aquí se fabrican los cohetes Soyuz.',
    },
    words: `
      ду'мать | pensar | 💭
      расска'зывать | contar | 🗣️
      мечта'ть | soñar (con algo) | 🌠
      о | de, sobre | 💬
      лес | bosque | 🌲 | m
      сад | jardín | 🌳 | m
      мост | puente | 🌉 | m
      бе'рег | orilla | 🏖️ | m
      аэропо'рт | aeropuerto | 🛫 | m
      кабине'т | despacho, consulta | 🗄️ | m
      ме'сяц | mes | 🗓️ | m
      янва'рь | enero | ⛄ | m
      ию'ль | julio | 🌻 | m
      весно'й | en primavera | 🌷
      о'сенью | en otoño | 🍂`,
    say: `
      О чём ты ду'маешь? | ¿En qué piensas?
      Я ду'маю о рабо'те. | Pienso en el trabajo.
      Мы говори'м о Росси'и. | Hablamos de Rusia.
      О ком вы говори'те? | ¿De quién habláis?
      Она' расска'зывает о семье'. | Ella habla de su familia.
      Де'ти гуля'ют в саду'. | Los niños pasean por el jardín.
      Мы бы'ли в лесу'. | Estuvimos en el bosque.
      Мой день рожде'ния в ию'ле. | Mi cumpleaños es en julio.
      В январе' я был в Росси'и. | En enero estuve en Rusia.
      Врач сейча'с в кабине'те. | El médico está ahora en su consulta.
      Я мечта'ю о мо'ре. | Sueño con el mar.
      Па'па сейча'с в аэропорту'. | Papá está ahora en el aeropuerto.`,
    fill: `
      Я ду'маю о [рабо'те/рабо'та/рабо'ту]. | Pienso en el trabajo. | Con <b class="cy">о</b> va el mismo final que con «dónde»: <b>-е</b>. ¡Ojo!: en español «pensar <b>en</b>», en ruso <b class="cy">ду́мать о</b>.
      О [ком/кто/кого'] вы говори'те? | ¿De quién habláis? | <b class="cy">кто → о ком</b>; <b class="cy">что → о чём</b>.
      Де'ти гуля'ют в [саду'/са'де/сад]. | Los niños pasean por el jardín. | Unas pocas palabras cortas hacen el «dónde» en <b>-у́</b> acentuada: <b class="cy">в саду́, в лесу́, на мосту́</b>.
      Мой день рожде'ния в [ию'ле/ию'ль/ию'лю]. | Mi cumpleaños es en julio. | Los meses: <b class="cy">в</b> + <b>-е</b>.
      Я ду'маю о [тебе'/ты/тебя']. | Pienso en ti. | Los pronombres también cambian: <b class="cy">обо мне́, о тебе́, о нём, о ней</b>.
      Мы бы'ли в [лесу'/ле'се/лес]. | Estuvimos en el bosque. | <b class="cy">лес → в лесу́</b>, con el acento en la <b>-у́</b>.`,
    order: `
      О чём ты ду'маешь? | что | Ты о чём ду'маешь?
      Мы говори'м о Росси'и. | Росси'я
      Мы бы'ли в лесу'. | лес`,
    notes: [
      { t: 'Hablar de, pensar en: о + -е', p: `<p>De qué se habla y en qué se piensa va con <b class="cy">о</b> y el final del «dónde» (caso prepositivo). No traduzcas la preposición española: «pensar <b>en</b>» y «soñar <b>con</b>» son <b class="cy">ду'мать о</b> y <b class="cy">мечта'ть о</b>. «De mí» es <b class="cy">обо мне́</b>.</p>
        <div class="forms">{О чём?|¿de qué?}{О ком?|¿de quién?}{о бра'те|de mi hermano}{о сестре'|de mi hermana}{о тебе'|de ti}{о нём|de él}{о ней|de ella}{о нас|de nosotros}{о них|de ellos}</div>` },
      { t: 'Dónde en -у́', p: `<p>Son pocas palabras, cortas y masculinas, y hay que saberlas. Solo es para «dónde»: con <b class="cy">о</b> vuelven a la -е: <b class="cy">в лесу'</b> (en el bosque), pero <b class="cy">о ле'се</b> (sobre el bosque).</p>
        <div class="chips">{в лесу'|en el bosque}{в саду'|en el jardín}{на мосту'|en el puente}{на берегу'|en la orilla}{в аэропорту'|en el aeropuerto}</div>
        <p>¡Falso amigo!: <b class="cy">кабине'т</b> no es un gabinete, sino un despacho o la consulta del médico: <b class="cy">в кабине'те</b>.</p>` },
      { t: 'Los meses y las estaciones', p: `<p>«En enero» es <b class="cy">в январе'</b>. Los meses se escriben con minúscula y todos son masculinos, también los que acaban en -ь. En cambio, <b class="cy">о'сень</b> (otoño) es femenina.</p>
        <div class="forms">{в январе'|en enero}{в феврале'|en febrero}{в ма'рте|en marzo}{в апре'ле|en abril}{в ма'е|en mayo}{в ию'не|en junio}{в ию'ле|en julio}{в а'вгусте|en agosto}{в сентябре'|en septiembre}{в октябре'|en octubre}{в ноябре'|en noviembre}{в декабре'|en diciembre}</div>
        <div class="chips">{весно'й|en primavera}{ле'том|en verano}{о'сенью|en otoño}{зимо'й|en invierno}{день рожде'ния|cumpleaños}</div>` },
    ],
    dialog: `
      # Una llamada desde el aeropuerto
      @ Анто'н, Мари'я
      A: Алло'! Мари'я? Э'то Анто'н. | ¿Sí? ¿María? Soy Antón.
      B: Приве'т, Анто'н! Я сейча'с в аэропорту'. | ¡Hola, Antón! Ahora estoy en el aeropuerto.
      A: Где ты бу'дешь в ию'ле? | ¿Dónde estarás en julio?
      B: В Испа'нии, на мо'ре. Я мечта'ю о ле'те! | En España, en la playa. ¡Sueño con el verano!
      A: А я ле'том рабо'таю. Я бу'ду в Москве'. | Pues yo en verano trabajo. Estaré en Moscú.
      B: Ты всегда' ду'маешь о рабо'те! | ¡Siempre piensas en el trabajo!
      ? ¿Dónde está María ahora? | En el aeropuerto | En el bosque | En el trabajo
      ? ¿Qué hará Antón en verano? | Trabajar en Moscú | Ir a España | Ir a la playa`,
  },

  // ---------------------------------------------------------------- 5 · Sarátov: el genitivo (no tengo, de, sin, para)
  {
    id: 'saratov',
    st: {
      ru: "Сара'тов", es: 'Sarátov', title: 'No tengo: el genitivo', km: 1705, disc: 'Нет',
      fact: 'En Sarátov estudió y aprendió a volar Yuri Gagarin, y muy cerca de aquí aterrizó tras el primer vuelo espacial de la historia, en 1961. Su puente sobre el Volga, de casi tres kilómetros, era el más largo de Europa cuando se inauguró.',
    },
    words: `
      вре'мя | tiempo | ⏰ | n
      де'ньги | dinero | 💵
      пробле'ма | problema | ⚠️ | f
      без | sin | 🚫
      для | para | 🎁
      о'коло | cerca de | 📍
      чей | ¿de quién? | 🤷
      никогда' | nunca | 🙅
      никто' | nadie | 👻
      пода'рок | regalo | 🎀 | m
      са'хар | azúcar | 🍬 | m
      стака'н | vaso | 🥛 | m
      ча'шка | taza | ☕ | f
      буты'лка | botella | 🍾 | f
      пить | beber | 🥤
      есть | comer | 🍴`,
    say: `
      У меня' нет вре'мени. | No tengo tiempo.
      У меня' нет бра'та. | No tengo hermano.
      Э'то кни'га бра'та. | Es el libro de mi hermano.
      Чей э'то телефо'н? | ¿De quién es este teléfono?
      Э'то маши'на А'нны. | Es el coche de Anna.
      Я из Москвы'. | Soy de Moscú.
      Я пью чай без са'хара. | Tomo el té sin azúcar.
      Э'то пода'рок для ма'мы. | Es un regalo para mamá.
      Мы живём о'коло па'рка. | Vivimos cerca del parque.
      Да'йте, пожа'луйста, стака'н воды'. | Deme un vaso de agua, por favor.
      Я ничего' не зна'ю. | No sé nada.
      Я никогда' не пью ко'фе. | Nunca tomo café.
      Э'то больша'я пробле'ма. | Es un gran problema.`,
    fill: `
      У меня' нет [вре'мени/вре'мя/вре'мю]. | No tengo tiempo. | Lo que no hay va en genitivo. <b class="cy">Вре́мя</b> es irregular: <b class="cy">вре́мени</b>.
      У него' нет [маши'ны/маши'на/маши'ну]. | Él no tiene coche. | Femeninas: <b>-а → -ы</b> (o <b>-и</b> detrás de г, к, х, ж, ш, ч, щ y en las que acaban en -я).
      Э'то дом [дру'га/друг/дру'гу]. | Es la casa de mi amigo. | El «de» de posesión no se traduce: el dueño va detrás, en genitivo. Masculinos: <b>-а</b>.
      Чай без [са'хара/са'хар/са'харе]. | Té sin azúcar. | Detrás de <b class="cy">без</b> (sin), genitivo.
      Э'то [больша'я/большо'й/большо'е] пробле'ма. | Es un gran problema. | <b class="cy">Пробле́ма</b> acaba en -а: es femenina, aunque en español digamos «el problema».
      Никто' [не зна'ет/зна'ет/не зна'ю]. | Nadie lo sabe. | Con <b class="cy">никто́, ничего́</b> y <b class="cy">никогда́</b>, el verbo lleva siempre <b class="cy">не</b>, aunque en español digamos «nadie sabe».`,
    order: `
      У меня' нет вре'мени. | вре'мя
      Э'то кни'га бра'та. | брат
      Чей э'то телефо'н? | кто | Э'то чей телефо'н?`,
    notes: [
      { t: 'No hay, no tengo: нет + genitivo', p: `<p><b class="cy">Нет</b> no es solo «no»: también es «no hay». Lo que falta cambia de final (caso genitivo): masculinos y neutros, <b>-а / -я</b>; femeninas, <b>-ы / -и</b>. Error clásico: <b class="cy">У меня' нет брат</b> ✗.</p>
        <div class="forms">{У меня' есть брат.|tengo un hermano}{У меня' нет бра'та.|no tengo hermano}{У меня' есть маши'на.|tengo coche}{У меня' нет маши'ны.|no tengo coche}{У меня' нет вре'мени.|no tengo tiempo}{У меня' нет де'нег.|no tengo dinero}</div>
        <p>La doble negación es obligatoria: con <b class="cy">никто'</b> (nadie), <b class="cy">ничего'</b> (nada) y <b class="cy">никогда'</b> (nunca) hace falta <b class="cy">не</b>, también donde el español no pone «no».</p>
        <div class="chips">{Я ничего' не зна'ю.|no sé nada}{Никто' не зна'ет.|nadie lo sabe}{Нет пробле'м!|¡sin problema!}</div>` },
      { t: 'El «de» español', p: `<p>Donde el español pone «de», el ruso pone genitivo y nada más: <b class="cy">кни'га бра'та</b>, «el libro <b>de</b> mi hermano». Para preguntar de quién es algo: <b class="cy">чей</b> (él), <b class="cy">чья</b> (ella), <b class="cy">чьё</b> (ello).</p>
        <div class="chips">{кни'га бра'та|el libro de mi hermano}{маши'на А'нны|el coche de Anna}{стака'н воды'|un vaso de agua}{ча'шка ча'я|una taza de té}{буты'лка воды'|una botella de agua}{Чья э'то су'мка?|¿de quién es este bolso?}</div>
        <div class="forms">{я пью|bebo}{ты пьёшь|bebes}{я ем|como}{ты ешь|comes}</div>` },
      { t: 'Preposiciones con genitivo', p: `<p>Todas estas piden genitivo. Ya conocías dos: <b class="cy">из</b> («de» un sitio) y <b class="cy">у</b> («junto a»: <b class="cy">у меня'</b> es «junto a mí»).</p>
        <div class="chips">{из Москвы'|de Moscú}{без са'хара|sin azúcar}{для ма'мы|para mamá}{о'коло до'ма|cerca de casa}{от до'ма до рабо'ты|de casa al trabajo}{у окна'|junto a la ventana}</div>` },
    ],
    dialog: `
      # En la tienda
      @ Ива'н, А'нна
      A: Здра'вствуйте! У вас есть хлеб? | Buenos días. ¿Tienen pan?
      B: Извини'те, хле'ба нет. Есть сыр. | Lo siento, no hay pan. Hay queso.
      A: Хорошо'. Сыр и буты'лку воды', пожа'луйста. | Vale. Queso y una botella de agua, por favor.
      B: Пожа'луйста. Э'то для вас? | Aquí tiene. ¿Es para usted?
      A: Нет, для ма'мы. Ско'лько э'то сто'ит? | No, para mi madre. ¿Cuánto es?
      B: Сто рубле'й. | Cien rublos.
      A: Ой! У меня' нет де'нег… | ¡Ay! No tengo dinero…
      ? ¿Qué no hay en la tienda? | Pan | Queso | Agua
      ? ¿Qué problema tiene Iván al final? | No tiene dinero | No tiene tiempo | No le gusta el queso`,
  },

  // ---------------------------------------------------------------- 6 · Volgogrado: números y cantidades
  {
    id: 'volgograd',
    st: {
      ru: "Волгогра'д", es: 'Volgogrado', title: 'Contar: números y cantidades', km: 2080, disc: "Ско'лько",
      fact: 'Volgogrado se alarga unos 80 kilómetros siguiendo la orilla del Volga. En la colina Mamáyev se alza «La Madre Patria llama», de 85 metros: cuando se terminó, en 1967, era la estatua más alta del mundo.',
    },
    words: `
      оди'ннадцать | once (11) |
      двена'дцать | doce (12) |
      трина'дцать | trece (13) |
      пятна'дцать | quince (15) |
      со'рок | cuarenta (40) |
      пятьдеся'т | cincuenta (50) |
      девяно'сто | noventa (90) |
      две'сти | doscientos (200) |
      пятьсо'т | quinientos (500) |
      ты'сяча | mil (1000) | | f
      мно'го | mucho | 📚
      ма'ло | poco | 🤏
      мину'та | minuto | ⏱️ | f
      до'рого | caro | 💎
      дёшево | barato | 🪙`,
    say: `
      Ско'лько сто'ит биле'т? | ¿Cuánto cuesta el billete?
      Биле'т сто'ит пятьсо'т рубле'й. | El billete cuesta quinientos rublos.
      Э'то о'чень до'рого! | ¡Es muy caro!
      У меня' два бра'та. | Tengo dos hermanos.
      У них пять дете'й. | Tienen cinco hijos.
      В го'роде мно'го маши'н. | En la ciudad hay muchos coches.
      У меня' ма'ло вре'мени. | Tengo poco tiempo.
      Мне со'рок лет. | Tengo cuarenta años.
      По'езд идёт двена'дцать часо'в. | El tren tarda doce horas.
      Сейча'с три часа' пятна'дцать мину'т. | Son las tres y cuarto.
      Ско'лько у тебя' книг? | ¿Cuántos libros tienes?
      Э'то сто'ит ты'сячу рубле'й. | Cuesta mil rublos.`,
    fill: `
      У меня' два [бра'та/брат/бра'тьев]. | Tengo dos hermanos. | Con 2, 3 y 4: genitivo singular, como <b class="cy">два рубля́</b>.
      У них пять [дете'й/де'ти/ребёнка]. | Tienen cinco hijos. | De 5 en adelante, genitivo plural: <b class="cy">де́ти → дете́й</b>.
      В го'роде мно'го [маши'н/маши'ны/маши'на]. | En la ciudad hay muchos coches. | Con <b class="cy">мно́го</b>, genitivo plural. A las femeninas en -а se les cae la vocal: <b class="cy">маши́на → маши́н</b>.
      По'езд идёт двена'дцать [часо'в/часа'/час]. | El tren tarda doce horas. | Del 5 al 20: <b class="cy">часо́в</b>. Los masculinos hacen el genitivo plural en <b>-ов</b>.
      Биле'т сто'ит со'рок оди'н [рубль/рубля'/рубле'й]. | El billete cuesta cuarenta y un rublos. | Manda la última cifra: 41 acaba en 1 → <b class="cy">рубль</b>.
      Мне два'дцать два [го'да/год/лет]. | Tengo veintidós años. | 22 acaba en 2 → <b class="cy">го́да</b>. Pero 12 es <b class="cy">двена́дцать лет</b>.`,
    order: `
      У меня' два бра'та. | брат
      В го'роде мно'го маши'н. | маши'ны
      Мне со'рок лет. | год`,
    notes: [
      { t: 'Del 11 al 1000', p: `<p>Del 11 al 19, el número + <b>-надцать</b> («sobre diez»). Los compuestos se dicen como en español, pero sin «y»: <b class="cy">со'рок пять</b>, 45.</p>
        <div class="forms">{оди'ннадцать|11}{двена'дцать|12}{трина'дцать|13}{четы'рнадцать|14}{пятна'дцать|15}{шестна'дцать|16}{семна'дцать|17}{восемна'дцать|18}{девятна'дцать|19}{со'рок|40}{пятьдеся'т|50}{шестьдеся'т|60}{се'мьдесят|70}{во'семьдесят|80}{девяно'сто|90}{две'сти|200}{три'ста|300}{пятьсо'т|500}{ты'сяча|1000}</div>` },
      { t: 'Contar cosas', p: `<p>El ruso cuenta en tres escalones y manda la última cifra: con <b>1</b>, la palabra tal cual; con <b>2, 3 y 4</b>, genitivo singular; con <b>5 o más</b> (y del 11 al 14), genitivo plural. Con femeninas, 1 y 2 son <b class="cy">одна'</b> y <b class="cy">две</b>.</p>
        <div class="forms">{оди'н час|1 hora}{два часа'|2 horas}{пять часо'в|5 horas}{одна' мину'та|1 minuto}{две мину'ты|2 minutos}{пять мину'т|5 minutos}{оди'н день|1 día}{два дня|2 días}{пять дней|5 días}{два'дцать оди'н год|21 años}{два'дцать два го'да|22 años}{два'дцать пять лет|25 años}</div>` },
      { t: 'Mucho, poco, cuánto', p: `<p><b class="cy">Мно'го, ма'ло</b> y <b class="cy">ско'лько</b> piden genitivo: plural si se puede contar, singular si no. El genitivo plural: masculinos <b>-ов</b> (<b class="cy">часо'в</b>) o <b>-ей</b> (<b class="cy">рубле'й</b>); femeninas y neutras, sin terminación (<b class="cy">книг, маши'н, мину'т</b>).</p>
        <div class="chips">{мно'го книг|muchos libros}{мно'го люде'й|mucha gente}{мно'го друзе'й|muchos amigos}{ма'ло вре'мени|poco tiempo}{мно'го воды'|mucha agua}{Ско'лько сто'ит?|¿cuánto cuesta?}{Э'то дёшево.|es barato}</div>` },
    ],
    dialog: `
      # En correos
      @ Анто'н, Мари'я
      A: Здра'вствуйте! Ско'лько сто'ит письмо' в Испа'нию? | Buenos días. ¿Cuánto cuesta una carta a España?
      B: Со'рок рубле'й. | Cuarenta rublos.
      A: А ско'лько дней идёт письмо'? | ¿Y cuántos días tarda la carta?
      B: Пятна'дцать дней. | Quince días.
      A: Хорошо'. У меня' пять пи'сем. | De acuerdo. Tengo cinco cartas.
      B: Две'сти рубле'й, пожа'луйста. | Doscientos rublos, por favor.
      ? ¿Cuánto cuesta enviar una carta? | 40 rublos | 200 rublos | 15 rublos
      ? ¿Cuántas cartas envía Antón? | Cinco | Dos | Quince`,
  },

  // ---------------------------------------------------------------- 7 · Astracán: el dativo y «me gusta»
  {
    id: 'astrakhan',
    st: {
      ru: "А'страхань", es: 'Astracán', title: 'A quién: el dativo y «me gusta»', km: 2500, disc: "Кому'?",
      fact: 'Astracán está en el delta del Volga, donde el río se deshace en cientos de brazos antes de llegar al mar Caspio. En verano el delta se cubre de flores de loto, y sus sandías tienen fama en toda Rusia.',
    },
    words: `
      звони'ть | llamar (por teléfono) | 📞
      помога'ть | ayudar | 🤲
      писа'ть | escribir | ✍️
      покупа'ть | comprar | 🛒
      дава'ть | dar | 🤝
      дари'ть | regalar | 🎁
      нра'виться | gustar | 💖 | | nrávitsa
      кому' | ¿a quién? (dar, decir) | 🎯
      почему' | ¿por qué? | 🤔
      ну'жно | hace falta, hay que | ❗
      мо'жно | se puede | ✅
      нельзя' | no se puede | ⛔
      хо'лодно | (hace) frío | 🥶
      жа'рко | (hace) calor | 🥵
      интере'сно | (es) interesante | 🤩
      цветы' | flores | 💐`,
    say: `
      Я звоню' ма'ме. | Llamo a mamá.
      Кому' ты пи'шешь? | ¿A quién escribes?
      Я пишу' дру'гу. | Le escribo a un amigo.
      Он помога'ет сестре'. | Él ayuda a su hermana.
      Мне нра'вится э'тот го'род. | Me gusta esta ciudad.
      Почему' ты до'ма? | ¿Por qué estás en casa?
      Потому' что мне хо'лодно. | Porque tengo frío.
      Мне ну'жно рабо'тать. | Tengo que trabajar.
      Мо'жно ко'фе, пожа'луйста? | ¿Me pone un café, por favor?
      Здесь нельзя' гуля'ть. | Aquí no se puede pasear.
      Я иду' к врачу'. | Voy al médico.
      Я дарю' ма'ме цветы'. | Le regalo flores a mamá.
      Я покупа'ю сы'ну кни'гу. | Le compro un libro a mi hijo.`,
    fill: `
      Я звоню' [ма'ме/ма'ма/ма'му]. | Llamo a mamá. | A quién llamas, escribes o das algo: dativo. Femeninas: <b>-е</b>. ¡Ojo!: <b class="cy">звони́ть</b> pide dativo, no acusativo.
      Я пишу' [дру'гу/друг/дру'га]. | Le escribo a un amigo. | Masculinos: <b>-у</b> (o <b>-ю</b>).
      [Мне/Я/Меня'] нра'вится э'тот го'род. | Me gusta esta ciudad. | Igual que en español: «<b>a mí</b> me gusta». La persona va en dativo: <b class="cy">мне</b>.
      [Кому'/Кого'/Кто] ты пи'шешь? | ¿A quién escribes? | Para el destinatario: <b class="cy">кому́</b>. <b class="cy">Кого́</b> es para «ver, esperar, querer».
      Мне [нра'вятся/нра'вится/нра'виться] э'ти пе'сни. | Me gustan estas canciones. | Como «gusta / gustan»: con plural, <b class="cy">нра́вятся</b>.
      Я иду' к [врачу'/врач/врача']. | Voy al médico. | Ir a ver a una persona: <b class="cy">к</b> + dativo.`,
    order: `
      Я звоню' ма'ме. | ма'му
      Мне нра'вится э'тот го'род. | я | Э'тот го'род мне нра'вится.
      Мне ну'жно рабо'тать. | рабо'таю`,
    notes: [
      { t: 'A quién: el dativo', p: `<p>El dativo es el «a alguien» y el «le» del español: <b class="cy">Я пишу' дру'гу</b>, «le escribo a un amigo». Masculinos, <b>-у / -ю</b>; femeninas, <b>-е</b>. No lo confundas con el acusativo: <b class="cy">Я ви'жу бра'та</b> (veo a mi hermano), pero <b class="cy">Я звоню' бра'ту</b> (llamo a mi hermano). En español los dos llevan «a».</p>
        <div class="forms">{мне|a mí, me}{тебе'|a ti, te}{ему'|a él, le}{ей|a ella, le}{нам|a nosotros, nos}{вам|a vosotros · a usted}{им|a ellos, les}</div>
        <p>¡Falso amigo!: <b class="cy">дари'ть</b> no es «dar», sino «regalar». «Dar» es <b class="cy">дава'ть</b>.</p>
        <div class="chips">{Я даю' тебе' кни'гу.|te doy el libro}{Я дарю' ма'ме цветы'.|le regalo flores a mamá}</div>` },
      { t: 'Me gusta: мне нра́вится', p: `<p>Funciona exactamente como «gustar»: a mí <b>me gusta</b> algo. Lo que gusta es el sujeto, y el verbo concuerda con ello. Con <b class="cy">люби'ть</b> es al revés, como «amar»: <b class="cy">Я люблю' чай</b>.</p>
        <div class="chips">{Мне нра'вится чай.|me gusta el té}{Мне нра'вятся кни'ги.|me gustan los libros}{Тебе' нра'вится?|¿te gusta?}{Ей нра'вится Москва'.|a ella le gusta Moscú}</div>` },
      { t: 'Tengo que, puedo, tengo frío', p: `<p>Muchas cosas que en español se dicen con «tengo» o «puedo», en ruso son «a mí…». Estas formas en <b>-о</b> no son adjetivos: «en Rusia hace frío» es <b class="cy">В Росси'и хо'лодно</b>, nunca <b class="cy">холо'дный</b>.</p>
        <div class="forms">{Мне ну'жно рабо'тать.|tengo que trabajar}{Мне хо'лодно.|tengo frío}{Мне жа'рко.|tengo calor}{Мне интере'сно.|me interesa}{Здесь мо'жно?|¿se puede aquí?}{Здесь нельзя'.|aquí no se puede}</div>
        <p>«¿Por qué?» es <b class="cy">почему'</b>; «porque», <b class="cy">потому' что</b> (suena «patamúshta»).</p>` },
    ],
    dialog: `
      # Una llamada
      @ Ива'н, А'нна
      A: Алло'! А'нна? Э'то Ива'н. | ¿Sí? ¿Anna? Soy Iván.
      B: Приве'т, Ива'н! Как дела'? | ¡Hola, Iván! ¿Qué tal?
      A: Хорошо'. За'втра день рожде'ния сестры'. | Bien. Mañana es el cumpleaños de mi hermana.
      B: Что ты да'ришь сестре'? | ¿Qué le regalas a tu hermana?
      A: Не зна'ю. Что ей нра'вится? | No lo sé. ¿Qué le gusta?
      B: Ей нра'вятся цветы' и кни'ги. | Le gustan las flores y los libros.
      A: Спаси'бо! Ты мне о'чень помога'ешь. | ¡Gracias! Me ayudas mucho.
      ? ¿De quién es el cumpleaños? | De la hermana de Iván | De Anna | De la madre de Anna
      ? ¿Qué le gusta a la hermana? | Las flores y los libros | La música | El té`,
  },

  // ---------------------------------------------------------------- 8 · Elistá: el instrumental y las profesiones
  {
    id: 'elista',
    st: {
      ru: "Элиста'", es: 'Elistá', title: 'Con quién: el instrumental y las profesiones', km: 2810, disc: 'Кем?',
      fact: 'Elistá es la capital de Kalmukia, la única región de Europa de tradición budista. Aquí está uno de los mayores templos budistas del continente y la «Ciudad del Ajedrez», construida para la Olimpiada de Ajedrez de 1998.',
    },
    words: `
      стать | llegar a ser, hacerse | 🌟
      занима'ться | practicar, dedicarse a | 🏃 | | zanimátsa
      спорт | deporte | 🏅 | m
      вме'сте | juntos | 👫
      и'ли | o | 🔀
      профе'ссия | profesión | 💼 | f
      инжене'р | ingeniero | 👷 | m
      по'вар | cocinero | 👨‍🍳 | m
      журнали'ст | periodista | 🗞️ | m
      музыка'нт | músico | 🎸 | m
      официа'нт | camarero | 🤵 | m
      перево'дчик | traductor | 🌐 | m
      лимо'н | limón | 🍋 | m
      ру'чка | bolígrafo | 🖊️ | f
      каранда'ш | lápiz | ✏️ | m`,
    say: `
      Я живу' с бра'том. | Vivo con mi hermano.
      С кем ты гуля'ешь? | ¿Con quién paseas?
      Чай с лимо'ном и'ли с молоко'м? | ¿Té con limón o con leche?
      Мой па'па рабо'тает инжене'ром. | Mi padre trabaja de ingeniero.
      Я хочу' стать врачо'м. | Quiero ser médico.
      Кем ты рабо'таешь? | ¿De qué trabajas?
      Кто вы по профе'ссии? | ¿Cuál es su profesión?
      Мой брат музыка'нт, а я официа'нт. | Mi hermano es músico y yo, camarero.
      Я пишу' ру'чкой. | Escribo con bolígrafo.
      Мы занима'емся спо'ртом. | Hacemos deporte.
      Э'то мой брат, кото'рый рабо'тает по'варом. | Este es mi hermano, que trabaja de cocinero.
      Ты идёшь с на'ми? | ¿Vienes con nosotros?
      Мы рабо'таем вме'сте. | Trabajamos juntos.`,
    fill: `
      Я живу' с [бра'том/брат/бра'та]. | Vivo con mi hermano. | Detrás de <b class="cy">с</b> («con»): instrumental. Masculinos: <b>-ом</b> (o <b>-ем</b>).
      Я гуля'ю с [подру'гой/подру'га/подру'гу]. | Paseo con una amiga. | Femeninas: <b>-ой</b> (o <b>-ей</b>).
      Я пишу' [ру'чкой/с ру'чкой/ру'чка]. | Escribo con bolígrafo. | La herramienta va en instrumental <b>sin</b> <b class="cy">с</b>. <b class="cy">С</b> es solo «en compañía de».
      Мой па'па рабо'тает [инжене'ром/инжене'р/инжене'ра]. | Mi padre trabaja de ingeniero. | La profesión, con <b class="cy">рабо́тать</b>, va en instrumental y sin preposición.
      Я хочу' стать [врачо'м/врач/врачу']. | Quiero ser médico. | Con <b class="cy">стать</b> (llegar a ser) y con <b class="cy">быть</b> en pasado y en futuro: instrumental.
      Ра'ньше он [был/есть/быть] журнали'стом. | Antes era periodista. | En presente no hay «ser», pero en pasado y en futuro no se puede quitar: <b class="cy">был, была́, бы́ли</b>.`,
    order: `
      Я живу' с бра'том. | брат
      Я хочу' стать врачо'м. | врач
      Кем ты рабо'таешь? | кто | Ты кем рабо'таешь?`,
    notes: [
      { t: 'Con quién: el instrumental', p: `<p>Es el caso del «con». En compañía de alguien o de algo, con la preposición <b class="cy">с</b>: masculinos y neutros, <b>-ом / -ем</b>; femeninas, <b>-ой / -ей</b>.</p>
        <div class="forms">{с бра'том|con mi hermano}{с сестро'й|con mi hermana}{с дру'гом|con un amigo}{с ма'мой|con mamá}{ко'фе с молоко'м|café con leche}{чай с лимо'ном|té con limón}{со мной|conmigo}{с тобо'й|contigo}{с ним|con él}{с ней|con ella}{с на'ми|con nosotros}{с ва'ми|con vosotros · con usted}</div>` },
      { t: 'Con boli, sin с', p: `<p>Si el «con» es una herramienta (¿con qué lo haces?), el ruso no pone preposición: solo el instrumental. Error clásico: <b class="cy">Я пишу' с ру'чкой</b> ✗, que sería «escribo acompañado de un boli».</p>
        <div class="chips">{Я пишу' ру'чкой.|escribo con bolígrafo}{Я пишу' карандашо'м.|escribo con lápiz}</div>` },
      { t: 'Ser y trabajar de…', p: `<p>Lo que uno es de profesión, con <b class="cy">рабо'тать</b>, <b class="cy">стать</b> y <b class="cy">быть</b>, va en instrumental. En presente no hay «ser» (<b class="cy">Я врач</b>), pero en pasado y en futuro <b class="cy">был</b> y <b class="cy">бу'ду</b> no se pueden quitar: <b class="cy">Когда' я была' ма'ленькой…</b>, «cuando era pequeña…».</p>
        <div class="forms">{Кем ты рабо'таешь?|¿de qué trabajas?}{Я рабо'таю врачо'м.|trabajo de médico}{Она' рабо'тает учи'тельницей.|ella trabaja de profesora}{Мой друг рабо'тает перево'дчиком.|mi amigo trabaja de traductor}{Он был студе'нтом.|él era estudiante}{Я бу'ду инжене'ром.|seré ingeniero}{Я занима'юсь спо'ртом.|hago deporte}</div>
        <p><b class="cy">Кото'рый</b> es el «que» de «mi hermano, <b>que</b> trabaja…», y copia el género: <b class="cy">кото'рый, кото'рая, кото'рое, кото'рые</b>.</p>` },
    ],
    dialog: `
      # En el café
      @ Анто'н, Мари'я
      B: Здра'вствуйте! Что вы хоти'те? | Buenos días. ¿Qué desea?
      A: Чай с лимо'ном и с са'харом, пожа'луйста. | Té con limón y con azúcar, por favor.
      B: Вы хоти'те суп с мя'сом и'ли с ры'бой? | ¿Quiere sopa con carne o con pescado?
      A: С ры'бой, пожа'луйста. Я здесь с дру'гом. | Con pescado, por favor. Estoy aquí con un amigo.
      B: Хорошо'. Что хо'чет ваш друг? | Muy bien. ¿Qué quiere su amigo?
      A: Ко'фе с молоко'м, без са'хара. | Café con leche, sin azúcar.
      ? ¿Qué sopa pide Antón? | Con pescado | Con carne | No pide sopa
      ? ¿Con quién está Antón en el café? | Con un amigo | Con su hermano | Solo`,
  },

  // ---------------------------------------------------------------- 9 · Rostov del Don: el aspecto en pasado
  {
    id: 'rostovdon',
    st: {
      ru: "Росто'в-на-Дону'", es: 'Rostov del Don', title: 'Leía o leí: el aspecto', km: 3240, disc: "Уже'!",
      fact: 'A Rostov del Don la llaman «la puerta del Cáucaso». Según una de las divisiones tradicionales, el río Don separa aquí Europa de Asia, así que se cambia de continente cruzando un puente. Es tierra de cosacos y de buen pescado.',
    },
    words: `
      сде'лать | hacer (y acabar) | ✅
      прочита'ть | leer (entero) | 📗
      написа'ть | escribir (y acabar) | 📝
      купи'ть | comprar (ya) | 🛍️
      сказа'ть | decir | 💬
      посмотре'ть | ver (entero) | 🎬
      позвони'ть | llamar (una vez) | 📲
      гото'вить | cocinar, preparar | 🍳
      уже' | ya | ✔️
      ещё | todavía, aún | ⏳
      до'лго | mucho tiempo | 🕰️
      обы'чно | normalmente | 🔁
      наконе'ц | por fin | 🎉
      уро'к | clase, lección | 📚 | m
      зада'ние | tarea, ejercicio | 📒 | n`,
    say: `
      Вчера' я чита'л кни'гу. | Ayer estuve leyendo un libro.
      Я уже' прочита'л кни'гу. | Ya me he leído el libro.
      Что ты де'лал вчера'? | ¿Qué hiciste ayer?
      Я уже' сде'лал зада'ние. | Ya he hecho la tarea.
      Она' до'лго писа'ла письмо'. | Ella estuvo mucho rato escribiendo la carta.
      Она' написа'ла письмо'. | Ella escribió la carta.
      Я купи'л биле'ты. | He comprado las entradas.
      Что он сказа'л? | ¿Qué ha dicho?
      Мы посмотре'ли но'вый фильм. | Vimos la película nueva.
      Я ещё не прочита'л кни'гу. | Todavía no he terminado el libro.
      Ма'ма обы'чно гото'вит у'жин. | Mamá normalmente prepara la cena.
      Ты позвони'л ма'ме? | ¿Has llamado a mamá?
      На уро'ке мы до'лго чита'ли. | En clase estuvimos leyendo mucho rato.`,
    fill: `
      Вчера' я весь день [чита'л/прочита'л/прочита'ть]. | Ayer estuve leyendo todo el día. | «Todo el día» es duración, no resultado → imperfectivo. En español: «estuve leyendo».
      Она' до'лго [писа'ла/написа'ла/написа'ть] письмо'. | Ella estuvo mucho rato escribiendo la carta. | Con <b class="cy">до́лго</b> (mucho rato), siempre imperfectivo.
      Ка'ждый день он [покупа'л/купи'л/купи'ть] газе'ту. | Cada día compraba el periódico. | Lo que se repite → imperfectivo. Aquí coincide con el imperfecto español: «compraba».
      Я [купи'л/покупа'л/покупа'ть] биле'ты. Вот они'! | He comprado las entradas. ¡Aquí están! | Hay un resultado a la vista → perfectivo.
      Наконе'ц я [сде'лал/де'лал/де'лать] зада'ние! | ¡Por fin he hecho la tarea! | <b class="cy">Наконе́ц</b> (por fin) anuncia que algo se acabó → perfectivo.
      Она' [написа'ла/писа'ла/писа'ть] письмо' за час. | Escribió la carta en una hora. | <b class="cy">За час</b> («en una hora») mide lo que se tardó en terminar → perfectivo.`,
    order: `
      Я уже' сде'лал зада'ние. | де'лал
      Я купи'л биле'ты. | купи'ть
      Что он сказа'л? | говори'ть`,
    notes: [
      { t: 'Dos verbos para cada acción', p: `<p>Casi todos los verbos rusos van por parejas. El <b>imperfectivo</b> cuenta la acción en marcha, lo que dura o lo que se repite; el <b>perfectivo</b>, que se terminó y dejó un resultado. Muchas parejas se hacen con un prefijo.</p>
        <div class="forms">{де'лать|hacer}{сде'лать|hacer (y acabar)}{чита'ть|leer}{прочита'ть|leer (entero)}{писа'ть|escribir}{написа'ть|escribir (y acabar)}{покупа'ть|comprar}{купи'ть|comprar (ya)}{говори'ть|hablar, decir}{сказа'ть|decir (una vez)}{смотре'ть|mirar}{посмотре'ть|ver (entero)}</div>` },
      { t: 'Leía o leí', p: `<p>Te sirve tu español. El imperfectivo se parece al imperfecto y a «estuve haciendo»; el perfectivo, al indefinido de las cosas acabadas.</p>
        <div class="chips">{Я чита'л кни'гу.|leía · estuve leyendo un libro}{Я прочита'л кни'гу.|me leí el libro (entero)}{Она' писа'ла письмо'.|estaba escribiendo una carta}{Она' написа'ла письмо'.|escribió la carta}</div>
        <p>Pistas: <b class="cy">до'лго, весь день, ка'ждый день, ча'сто, обы'чно</b> → imperfectivo. <b class="cy">уже', наконе'ц, за час</b> → perfectivo.</p>` },
      { t: 'Donde el español engaña', p: `<p>El parecido no es una regla. Lo habitual es siempre imperfectivo, en cualquier tiempo: <b class="cy">Ма'ма обы'чно гото'вит</b>. Y falla cuando el español usa el indefinido para algo que duró: «ayer leí <b>dos horas</b>» es imperfectivo, porque no dices que lo terminaras.</p>
        <div class="chips">{Вчера' я чита'л два часа'.|ayer leí dos horas}{Ты смотре'л э'тот фильм?|¿has visto esta película?}{весь день|todo el día}{Я ещё не прочита'л.|todavía no lo he terminado}</div>
        <p>Para preguntar solo si algo ha ocurrido alguna vez, el ruso prefiere el imperfectivo.</p>` },
    ],
    dialog: `
      # En clase
      @ Ива'н, А'нна
      A: Здра'вствуйте, А'нна! Вы сде'лали зада'ние? | Buenos días, Anna. ¿Ha hecho usted la tarea?
      B: Да, я сде'лала зада'ние вчера'. | Sí, hice la tarea ayer.
      A: Хорошо'. Вы прочита'ли кни'гу? | Bien. ¿Ha leído el libro?
      B: Я чита'ла весь день, но не прочита'ла. | Estuve leyendo todo el día, pero no lo terminé.
      A: А фильм вы посмотре'ли? | ¿Y la película? ¿La ha visto?
      B: Да! Я уже' посмотре'ла фильм. | ¡Sí! Ya he visto la película.
      ? ¿Qué ha terminado ya la alumna? | La tarea y la película | El libro | Nada
      ? ¿Ha acabado de leer el libro? | Todavía no | Sí, ayer | Sí, por la mañana`,
  },

  // ---------------------------------------------------------------- 10 · Krasnodar: los dos futuros
  {
    id: 'krasnodar',
    st: {
      ru: "Краснода'р", es: 'Krasnodar', title: 'Planes: los dos futuros', km: 3515, disc: "Ско'ро",
      fact: 'Krasnodar es la capital del Kubán, la gran huerta de Rusia: de sus tierras negras salen trigo, girasol y arroz, y cerca del mar se cultiva té. La fundaron los cosacos en 1793 y es una de las ciudades más soleadas del país.',
    },
    words: `
      пойти' | ir, salir (a pie) | 🚶
      пое'хать | ir, salir (en vehículo) | 🚗
      прие'хать | llegar (en vehículo) | 🛬
      когда' | cuando · ¿cuándo? | 🕓
      е'сли | si | ❔
      ско'ро | pronto | 🔜
      послеза'втра | pasado mañana | ⏭️
      обяза'тельно | sin falta, seguro | 💯
      план | plan | 📋 | m
      о'тпуск | vacaciones (del trabajo) | 🏝️ | m
      выходны'е | fin de semana | 🎉
      пого'да | tiempo (clima) | ⛅ | f`,
    say: `
      За'втра я бу'ду чита'ть весь день. | Mañana estaré leyendo todo el día.
      Я прочита'ю кни'гу послеза'втра. | Pasado mañana me acabaré el libro.
      Я тебе' позвоню'. | Te llamaré.
      Что ты бу'дешь де'лать в выходны'е? | ¿Qué vas a hacer el fin de semana?
      В суббо'ту мы пойдём в теа'тр. | El sábado iremos al teatro.
      Ле'том я пое'ду в Росси'ю. | En verano iré a Rusia.
      Я куплю' биле'ты за'втра. | Compraré las entradas mañana.
      Когда' я прие'ду, я позвоню'. | Cuando llegue, llamaré.
      Е'сли пого'да бу'дет хоро'шая, мы пойдём гуля'ть. | Si hace buen tiempo, iremos a pasear.
      Ско'ро у меня' о'тпуск. | Pronto tengo vacaciones.
      Каки'е у тебя' пла'ны? | ¿Qué planes tienes?
      Я не пойду', потому' что бу'ду рабо'тать. | No iré, porque estaré trabajando.`,
    fill: `
      За'втра я [бу'ду чита'ть/бу'ду прочита'ть/прочита'л] весь день. | Mañana estaré leyendo todo el día. | <b class="cy">Бу́ду</b> solo se junta con el imperfectivo. «Todo el día» es duración.
      Я [позвоню'/бу'ду позвони'ть/позвони'ть] тебе' ве'чером. | Te llamaré por la tarde. | El perfectivo hace el futuro él solo, con las terminaciones del presente: <b class="cy">позвоню́</b>.
      В суббо'ту мы [пойдём/пойти'/бу'дем пойти'] в теа'тр. | El sábado iremos al teatro. | <b class="cy">пойти́</b>: я пойду́, ты пойдёшь, мы пойдём.
      Когда' я [прие'ду/прие'хать/бу'ду прие'хать], я позвоню'. | Cuando llegue, llamaré. | Detrás de <b class="cy">когда́</b>, el ruso pone futuro donde el español pone subjuntivo: «cuando llegue».
      Е'сли пого'да [бу'дет/был/быть] хоро'шая, мы пойдём гуля'ть. | Si hace buen tiempo, iremos a pasear. | Con <b class="cy">е́сли</b> también va el futuro: literalmente, «si el tiempo será bueno».
      Сего'дня [хоро'шая/хоро'ший/хоро'шее] пого'да. | Hoy hace buen tiempo. | <b class="cy">Пого́да</b> acaba en -а: es femenina, aunque «el tiempo» sea masculino.`,
    order: `
      Я тебе' позвоню'. | позвони'ть | Я позвоню' тебе'.
      Ле'том я пое'ду в Росси'ю. | Росси'и | Я пое'ду в Росси'ю ле'том.; Я ле'том пое'ду в Росси'ю.
      Когда' я прие'ду, я позвоню'. | прие'хать`,
    notes: [
      { t: 'Dos futuros', p: `<p>Cada verbo de la pareja tiene su futuro. Imperfectivo: <b class="cy">бу'ду</b> + infinitivo (estaré haciendo, haré a menudo). Perfectivo: se conjuga como un presente, pero significa futuro (lo haré y quedará hecho). ¡Nunca <b class="cy">бу'ду</b> + perfectivo!</p>
        <div class="forms">{я бу'ду чита'ть|estaré leyendo}{я прочита'ю|leeré (entero)}{я бу'ду писа'ть|estaré escribiendo}{я напишу'|escribiré (y acabaré)}{я бу'ду де'лать|estaré haciendo}{я сде'лаю|haré (y acabaré)}</div>` },
      { t: 'Futuros que hay que saber', p: `<p><b class="cy">Пойти'</b> y <b class="cy">пое'хать</b> son los perfectivos de <b class="cy">идти'</b> y <b class="cy">е'хать</b>: «ponerse en camino».</p>
        <div class="forms">{я куплю'|compraré}{ты ку'пишь|comprarás}{я скажу'|diré}{ты ска'жешь|dirás}{я позвоню'|llamaré}{я посмотрю'|veré}{я пойду'|iré (a pie)}{ты пойдёшь|irás}{я пое'ду|iré (en vehículo)}{ты пое'дешь|irás}{я прие'ду|llegaré}{Я обяза'тельно позвоню'.|llamaré sin falta}</div>` },
      { t: 'Cuando llegue…', p: `<p>Aquí el español usa subjuntivo y el ruso, un futuro normal y corriente: «cuando <b>llegue</b>» es <b class="cy">когда' я прие'ду</b>. Con «si» pasa igual: el ruso dice «si hará buen tiempo».</p>
        <div class="chips">{Когда' я прие'ду, я позвоню'.|cuando llegue, llamaré}{Е'сли я куплю' биле'ты, мы пойдём в теа'тр.|si compro las entradas, iremos al teatro}{Когда' ты прие'дешь?|¿cuándo llegas?}{мо'жет быть|quizá}</div>` },
    ],
    dialog: `
      # La excursión de mañana
      @ Анто'н, Мари'я
      B: Здра'вствуйте! Куда' мы пое'дем за'втра? | Buenos días. ¿Adónde iremos mañana?
      A: За'втра мы пое'дем на мо'ре. | Mañana iremos al mar.
      B: А е'сли бу'дет хо'лодно? | ¿Y si hace frío?
      A: Е'сли бу'дет хо'лодно, мы пойдём в музе'й. | Si hace frío, iremos al museo.
      B: Хорошо'. Когда' мы прие'дем в гости'ницу? | Vale. ¿Cuándo llegaremos al hotel?
      A: Ве'чером. Я вам обяза'тельно позвоню'. | Por la tarde. La llamaré sin falta.
      ? ¿Adónde irán mañana si hace bueno? | Al mar | Al museo | Al teatro
      ? ¿Qué harán si hace frío? | Ir al museo | Quedarse en el hotel | Ir al mar`,
  },

  // ---------------------------------------------------------------- 11 · Novorosíisk: verbos con -ся, mi día
  {
    id: 'novorossiysk',
    st: {
      ru: "Новоросси'йск", es: 'Novorosíisk', title: 'Mi día: verbos con -ся', km: 3665, disc: "Учу'сь",
      fact: 'Novorosíisk es el mayor puerto ruso del mar Negro, en la bahía de Tsemés. En sus colinas se elabora el espumoso de Abráu-Diursó, y en invierno sopla la «bora», un viento tan fuerte que llega a cubrir de hielo los barcos.',
    },
    words: `
      учи'ться | estudiar (ser estudiante) | 🎓 | | uchítsa
      называ'ться | llamarse (una cosa) | 🏷️ | | nazyvátsa
      начина'ться | empezar | ▶️ | | nachinátsa
      конча'ться | terminar, acabarse | ⏹️ | | kanchátsa
      встреча'ться | quedar, verse | 🤝 | | fstrichátsa
      просыпа'ться | despertarse | ⏰ | | prasypátsa
      умыва'ться | lavarse (la cara) | 🚿 | | umyvátsa
      одева'ться | vestirse | 👕 | | adivátsa
      ложи'ться | acostarse, echarse | 🛏️ | | lazhítsa
      встава'ть | levantarse | 🧍
      спать | dormir | 😴
      за'втракать | desayunar | 🥐
      у'жинать | cenar | 🍽️
      ра'но | temprano | 🌅
      по'здно | tarde | 🌃 | | pózna
      конце'рт | concierto | 🎻 | m`,
    say: `
      Я учу'сь в университе'те. | Estudio en la universidad.
      Где ты у'чишься? | ¿Dónde estudias?
      Как называ'ется э'та у'лица? | ¿Cómo se llama esta calle?
      Фильм начина'ется в семь часо'в. | La película empieza a las siete.
      Уро'к конча'ется в два часа'. | La clase termina a las dos.
      Я просыпа'юсь ра'но. | Me despierto temprano.
      У'тром я умыва'юсь и одева'юсь. | Por la mañana me lavo y me visto.
      Мы встреча'емся в шесть часо'в. | Quedamos a las seis.
      Я встаю' в семь часо'в. | Me levanto a las siete.
      Я ложу'сь спать по'здно. | Me acuesto tarde.
      Когда' начина'ется конце'рт? | ¿Cuándo empieza el concierto?
      Мы у'жинаем в де'вять часо'в. | Cenamos a las nueve.`,
    fill: `
      Я [учу'сь/учу'ся/у'чится] в университе'те. | Estudio en la universidad. | Detrás de vocal, <b>-ся</b> se queda en <b>-сь</b>: <b class="cy">учу́сь</b>.
      Фильм [начина'ется/начина'ет/начина'юсь] в семь часо'в. | La película empieza a las siete. | La película «se empieza» sola: con <b>-ся</b>. Sin -ся habría que decir qué empieza.
      Как [называ'ется/зову'т/называ'юсь] э'та у'лица? | ¿Cómo se llama esta calle? | Las cosas <b class="cy">называ́ются</b>; a las personas las <b class="cy">зову́т</b>.
      Я [встаю'/встаю'сь/встаёт] в семь часо'в. | Me levanto a las siete. | ¡Ojo!: «levantarse» lleva «se», pero <b class="cy">встава́ть</b> no lleva -ся.
      Она' [учи'лась/учи'лся/учи'ла] в Москве'. | Ella estudió en Moscú. | En pasado: <b>-лся</b> (él), <b>-лась</b> (ella), <b>-лись</b> (ellos).
      Мы [встреча'емся/встреча'ем/встреча'ется] в шесть часо'в. | Quedamos a las seis. | <b class="cy">мы встреча́емся</b>: nos vemos (el uno al otro).`,
    order: `
      Я учу'сь в университе'те. | у'чится
      Как называ'ется э'та у'лица? | зову'т | Э'та у'лица как называ'ется?
      Я встаю' в семь часо'в. | час | В семь часо'в я встаю'.`,
    notes: [
      { t: 'Verbos con «se»: -ся', p: `<p>Ya lo tienes en español: lavar → lavar<b>se</b>. En ruso el «se» va pegado al final y no cambia con la persona: <b>-ся</b> detrás de consonante, <b>-сь</b> detrás de vocal. Al hablar, <b>-тся</b> y <b>-ться</b> suenan «tsa».</p>
        <div class="forms">{я умыва'юсь|me lavo}{ты умыва'ешься|te lavas}{он умыва'ется|se lava}{мы умыва'емся|nos lavamos}{вы умыва'етесь|os laváis · usted se lava}{они' умыва'ются|se lavan}</div>` },
      { t: 'Con «se» y sin «se»', p: `<p>Las dos lenguas no siempre coinciden. Sin -ся en ruso: <b class="cy">встава'ть</b> (levantarse) y <b class="cy">отдыха'ть</b> (descansar). Con -ся en ruso y sin «se» en español: <b class="cy">учи'ться</b> (estudiar), <b class="cy">начина'ться</b> (empezar), <b class="cy">конча'ться</b> (terminar).</p>
        <div class="chips">{Я встаю' ра'но.|me levanto temprano}{Я учу'сь.|estudio}{Уро'к начина'ется.|la clase empieza}{Уро'к конча'ется.|la clase termina}{Как э'то называ'ется?|¿cómo se llama esto?}</div>
        <p>Las tiendas y los bancos también «se abren» y «se cierran» solos: <b class="cy">открыва'ться</b> y <b class="cy">закрыва'ться</b>.</p>
        <div class="chips">{Магази'н открыва'ется в де'вять.|la tienda abre a las nueve}{Банк закрыва'ется в шесть.|el banco cierra a las seis}</div>` },
      { t: 'Mi día, con horas', p: `<p>«A las siete» es <b class="cy">в семь часо'в</b>; «a la una», <b class="cy">в час</b>. Al hablar deprisa, <b class="cy">часо'в</b> se puede quitar.</p>
        <div class="forms">{в час|a la una}{в два часа'|a las dos}{в семь часо'в|a las siete}{Я просыпа'юсь в семь часо'в.|me despierto a las siete}{Я за'втракаю в во'семь.|desayuno a las ocho}{Я ложу'сь спать в оди'ннадцать.|me acuesto a las once}</div>` },
    ],
    dialog: `
      # En la biblioteca
      @ Ива'н, А'нна
      B: Здра'вствуйте! Когда' закрыва'ется библиоте'ка? | Buenos días. ¿Cuándo cierra la biblioteca?
      A: В семь часо'в. А открыва'ется в де'вять. | A las siete. Y abre a las nueve.
      B: Мо'жно э'ту кни'гу? Я учу'сь здесь. | ¿Puedo llevarme este libro? Estudio aquí.
      A: Мо'жно. Как ва'ша фами'лия? | Claro. ¿Cuál es su apellido?
      B: Моя' фами'лия Гарси'я. | Mi apellido es García.
      A: Хорошо'. Как называ'ется кни'га? | Muy bien. ¿Cómo se titula el libro?
      B: Она' называ'ется «Война' и мир». | Se titula «Guerra y paz».
      ? ¿A qué hora cierra la biblioteca? | A las siete | A las nueve | A las seis
      ? ¿Qué le pregunta el bibliotecario a Anna? | Su apellido | Su edad | Dónde vive`,
  },

  // ---------------------------------------------------------------- 12 · Tuapsé: pedir, comparar, el tiempo y la salud
  {
    id: 'tuapse',
    st: {
      ru: "Туапсе'", es: 'Tuapsé', title: 'Pedir, comparar, el tiempo y la salud', km: 3830, disc: "Дава'й!",
      fact: 'Tuapsé es un puerto del mar Negro al pie del Cáucaso. Muy cerca está la roca Kiseliov, un acantilado liso de 46 metros que cae a pico sobre el mar y que sale en una de las comedias más queridas del cine soviético.',
    },
    words: `
      показа'ть | enseñar, mostrar | 👉
      помо'чь | ayudar (una vez) | 🆘
      подожда'ть | esperar (un momento) | ✋
      дава'й | venga, vamos a… | 🙌
      бо'льше | más · más grande | ➕
      ме'ньше | menos · más pequeño | ➖
      лу'чше | mejor | 👍
      ху'же | peor | 👎
      чем | que (al comparar) | ⚖️
      са'мый | el más | 🏆
      дождь | lluvia | 🌧️ | m
      снег | nieve | 🌨️ | m
      тепло' | (hace) bueno, templado | 🌤️
      голова' | cabeza | 🙆 | f
      боле'ть | doler | 🤕
      го'рло | garganta | 🧣 | n`,
    say: `
      Скажи'те, пожа'луйста, где метро'? | Dígame, por favor, ¿dónde está el metro?
      Покажи'те, пожа'луйста, э'ту су'мку. | Enséñeme ese bolso, por favor.
      Помоги'те, пожа'луйста! | ¡Ayúdeme, por favor!
      Подожди'те мину'ту. | Espere un minuto.
      Дава'й пойдём в кино'! | ¡Venga, vamos al cine!
      Москва' бо'льше, чем Каза'нь. | Moscú es más grande que Kazán.
      Сего'дня тепле'е, чем вчера'. | Hoy hace más calor que ayer.
      Э'то са'мый краси'вый го'род. | Es la ciudad más bonita.
      Сего'дня идёт дождь. | Hoy llueve.
      Зимо'й ча'сто идёт снег. | En invierno nieva a menudo.
      У меня' боли'т голова'. | Me duele la cabeza.
      Мне уже' лу'чше. | Ya estoy mejor.`,
    fill: `
      [Скажи'те/Сказа'ть/Скажу'], пожа'луйста, где метро'? | Dígame, por favor, ¿dónde está el metro? | Para pedir algo de usted: imperativo en <b>-те</b>.
      Москва' бо'льше, [чем/что/как] Каза'нь. | Moscú es más grande que Kazán. | El «que» de comparar es <b class="cy">чем</b>, no <b class="cy">что</b>.
      Сего'дня о'чень [хо'лодно/холо'дный/холо'дная]. | Hoy hace mucho frío. | «Hace frío» es <b class="cy">хо́лодно</b>, la forma en -о. <b class="cy">Холо́дный</b> es el adjetivo: <b class="cy">холо́дный чай</b>.
      Э'то [са'мый/са'мая/са'мое] большо'й го'род в Росси'и. | Es la ciudad más grande de Rusia. | «El más…» es <b class="cy">са́мый</b> + adjetivo, y copia el género: <b class="cy">го́род</b> es masculino.
      У меня' боли'т [голова'/го'лову/голово'й]. | Me duele la cabeza. | Como en español: lo que duele es el sujeto de la frase y no cambia.
      Сего'дня [идёт/е'дет/хо'дит] дождь. | Hoy llueve. | La lluvia y la nieve «van»: <b class="cy">идёт дождь, идёт снег</b>.
      Како'й [холо'дный/холо'дная/холо'дное] дождь! | ¡Qué lluvia tan fría! | <b class="cy">Дождь</b> es masculino, aunque «la lluvia» sea femenina. El género de las palabras en -ь hay que aprenderlo con cada una.`,
    order: `
      У меня' боли'т голова'. | го'лову | У меня' голова' боли'т.
      Сего'дня тепле'е, чем вчера'. | что
      Сего'дня идёт дождь. | е'дет`,
    notes: [
      { t: 'Pedir y proponer: el imperativo', p: `<p>De tú acaba en <b>-и</b> o en <b>-й</b>; de usted (o a varios) se añade <b>-те</b>. Con <b class="cy">пожа'луйста</b> suena educado. Para proponer algo juntos: <b class="cy">дава'й</b> (de tú) o <b class="cy">дава'йте</b>.</p>
        <div class="forms">{скажи'|di}{скажи'те|diga}{дай|da}{да'йте|deme}{покажи'|enseña}{покажи'те|enseñe}{слу'шай|escucha}{слу'шайте|escuche}{подожди'|espera}{подожди'те|espere}{Дава'й пойдём в кино'!|¡venga, vamos al cine!}{Дава'йте говори'ть по-ру'сски.|hablemos en ruso}</div>` },
      { t: 'Más que, menos que', p: `<p>El comparativo no cambia de forma. Muchos acaban en <b>-ее</b>; los más usados son irregulares. El «que» es <b class="cy">чем</b> (¡no <b class="cy">что</b>!), y «el más…» se dice con <b class="cy">са'мый</b>.</p>
        <div class="forms">{бо'льше|más · más grande}{ме'ньше|menos · más pequeño}{лу'чше|mejor}{ху'же|peor}{интере'снее|más interesante}{краси'вее|más bonito}{тепле'е|más templado}{холодне'е|más frío}{са'мый большо'й го'род|la ciudad más grande}{са'мая краси'вая у'лица|la calle más bonita}</div>` },
      { t: 'El tiempo y la salud', p: `<p>El tiempo se dice con la forma en <b>-о</b>, no con el adjetivo: <b class="cy">Сего'дня хо'лодно</b>. «Doler» funciona como en español, pero con <b class="cy">у меня'</b>: «en mí duele la cabeza». Si duelen varias cosas, <b class="cy">боля'т</b>.</p>
        <div class="chips">{Идёт дождь.|llueve}{Идёт снег.|nieva}{Сего'дня тепло'.|hoy hace bueno}{Сего'дня хо'лодно.|hoy hace frío}{У меня' боли'т голова'.|me duele la cabeza}{У меня' боли'т го'рло.|me duele la garganta}{Мне пло'хо.|me encuentro mal}{Мне лу'чше.|estoy mejor}</div>` },
    ],
    dialog: `
      # En la consulta del médico
      @ Анто'н, Мари'я
      B: Здра'вствуйте, до'ктор! Мне пло'хо. | Buenos días, doctor. Me encuentro mal.
      A: Здра'вствуйте! Что у вас боли'т? | Buenos días. ¿Qué le duele?
      B: У меня' боля'т голова' и го'рло. | Me duelen la cabeza y la garganta.
      A: Покажи'те го'рло… Да, кра'сное. | Enséñeme la garganta… Sí, está roja.
      B: Что мне де'лать? | ¿Qué hago?
      A: Пе'йте чай с лимо'ном и отдыха'йте. | Tome té con limón y descanse.
      B: Спаси'бо! За'втра мне бу'дет лу'чше. | ¡Gracias! Mañana estaré mejor.
      ? ¿Qué le duele a María? | La cabeza y la garganta | Solo la cabeza | El estómago
      ? ¿Qué le recomienda el médico? | Té con limón y descanso | Ir a trabajar | Pasear bajo la lluvia`,
  },
];
