// Apartado especial: ruso para operadores de centrales receptoras de alarmas (CRA).
// units: lecciones con el mismo formato que course.js, más { title, sub, emoji }
// book:  guion de llamada por secciones: { t: título, who: 'op' (lo dice el operador) | 'cl' (lo dice el cliente), note, items: `ruso | español` }
// calls: llamadas completas, en el formato de diálogo de course.js (# título, @ nombres, A:, B:, ? preguntas)
// En los diálogos y las llamadas, A es voz de hombre y B voz de mujer: el pasado y los adjetivos concuerdan con quien habla.

const units = [
  // ---------------------------------------------------------------- 1 · La llamada
  {
    id: 'al_llamada', title: 'La llamada', sub: 'Saludar, decir quién eres y pedir que hablen despacio', emoji: '📞',
    words: `
      алло' | ¿diga? (al teléfono) | 📞
      слу'шаю | dígame («escucho») | 👂
      до'брый день | buenos días, buenas tardes | ☀️
      до'брый ве'чер | buenas tardes, buenas noches | 🌆
      охра'нная компа'ния | empresa de seguridad | 🛡️ | f
      пульт охра'ны | central de alarmas | 🖥️ | m
      опера'тор | operador, operadora | 🎧 | m
      владе'лец | propietario, titular | 🧑‍💼 | m
      звоно'к | llamada | 🔔 | m
      тру'бка | auricular (del teléfono) | ☎️ | f
      по-испа'нски | en español | 🇪🇸
      по-ру'сски | en ruso | 🇷🇺
      ме'дленнее | más despacio | 🐢
      гро'мче | más alto | 🔊
      одну' мину'ту | un momento | ☝️`,
    say: `
      Здра'вствуйте! Вас беспоко'ит охра'нная компа'ния. | ¡Buenos días! Le llama la empresa de seguridad.
      Э'то пульт охра'ны. | Es la central de alarmas.
      Меня' зову'т Па'бло, я опера'тор. | Me llamo Pablo, soy el operador.
      С кем я говорю'? | ¿Con quién hablo?
      Вы владе'лец до'ма? | ¿Es usted el propietario de la casa?
      Вы говори'те по-испа'нски? | ¿Habla usted español?
      Я пло'хо говорю' по-ру'сски. | Hablo mal ruso.
      Говори'те ме'дленнее, пожа'луйста. | Hable más despacio, por favor.
      Повтори'те, пожа'луйста. | Repita, por favor.
      Не клади'те тру'бку. | No cuelgue.
      Одну' мину'ту, пожа'луйста. | Un momento, por favor.
      Я вас пло'хо слы'шу. | Le oigo mal.`,
    fill: `
      Вас [беспоко'ит/говори'т/слу'шаю] охра'нная компа'ния. | Le llama la empresa de seguridad. | Fórmula fija del teléfono: <b class="cy">вас беспоко́ит…</b> es «le molesta…», la manera educada de decir «le llama…».
      Вы [говори'те/говорю'/говори'т] по-испа'нски? | ¿Habla usted español? | Con <b class="cy">вы</b> (usted) el verbo acaba en <b>-те</b>: <b class="cy">говори́те</b>.
      Говори'те [ме'дленнее/гро'мче/по-ру'сски], пожа'луйста. | Hable más despacio, por favor. | <b class="cy">Ме́дленнее</b> es «más despacio»; <b class="cy">гро́мче</b>, «más alto».
      [Повтори'те/Повторю'/Повтори'ть], пожа'луйста. | Repita, por favor. | Para pedir algo de usted, el verbo acaba en <b>-те</b>: <b class="cy">повтори́те</b>.
      Не [клади'те/говори'те/слу'шаю] тру'бку. | No cuelgue. | <b class="cy">Не клади́те тру́бку</b> es, palabra por palabra, «no deje el auricular».
      С кем я [говорю'/говори'те/говори'т]? | ¿Con quién hablo? | Con <b class="cy">я</b> (yo) el verbo acaba en <b>-ю</b>: <b class="cy">я говорю́</b>.`,
    order: `
      Вы говори'те по-испа'нски? | говорю' по-ру'сски
      Говори'те ме'дленнее, пожа'луйста. | гро'мче слу'шаю | Пожа'луйста, говори'те ме'дленнее.
      Я пло'хо говорю' по-ру'сски. | гро'мче говори'те | Я говорю' по-ру'сски пло'хо.`,
    notes: [
      { t: 'Cómo contestan los rusos al teléfono', p: `<p>Al descolgar, un ruso no dice su nombre ni «buenos días». Oirás una de estas palabras y nada más: te toca a ti presentarte enseguida.</p>
        <div class="chips">{Алло'.|¿diga?}{Слу'шаю.|dígame}{Да.|sí}{Кто говори'т?|¿quién habla?}</div>
        <p>Di primero quién llama y después por qué: una llamada de un desconocido que empieza con preguntas despierta desconfianza.</p>` },
      { t: 'Siempre de usted', p: `<p>Con un cliente se habla siempre de <b class="cy">вы</b> (usted). Lo que le pides acaba en <b>-те</b> y casi siempre lleva <b class="cy">пожа'луйста</b>.</p>
        <div class="forms">{говори'те|hable}{повтори'те|repita}{подожди'те|espere}{скажи'те|diga}{не клади'те тру'бку|no cuelgue}</div>` },
      { t: 'Si no os entendéis', p: `<p>Decir que hablas poco ruso no es un problema: el cliente hablará más claro y más despacio. Si no hay manera, prueba con otro idioma.</p>
        <div class="chips">{Я пло'хо говорю' по-ру'сски.|hablo mal ruso}{Вы говори'те по-испа'нски?|¿habla español?}{Вы говори'те по-англи'йски?|¿habla inglés?}{Немно'го.|un poco}{Я не понима'ю.|no entiendo}</div>` },
    ],
    dialog: `
      # La central llama a una clienta
      @ Опера'тор, Клие'нтка
      B: Алло'. | ¿Diga?
      A: Здра'вствуйте! Вас беспоко'ит охра'нная компа'ния. | ¡Buenos días! Le llama la empresa de seguridad.
      B: Здра'вствуйте. Кто говори'т? | Buenos días. ¿Quién habla?
      A: Меня' зову'т Па'бло, я опера'тор. | Me llamo Pablo, soy el operador.
      A: Вы говори'те по-испа'нски? | ¿Habla usted español?
      B: Немно'го. Говори'те ме'дленнее, пожа'луйста. | Un poco. Hable más despacio, por favor.
      A: Хорошо'. Не клади'те тру'бку. | De acuerdo. No cuelgue.
      ? ¿Quién llama? | La empresa de seguridad | Una vecina | La policía
      ? ¿Qué pide la clienta? | Que hable más despacio | Que llame más tarde | Que hable en inglés`,
  },

  // ---------------------------------------------------------------- 2 · La palabra clave
  {
    id: 'al_clave', title: 'La palabra clave', sub: 'Comprobar quién es: contraseña, apellido, dirección y cifras', emoji: '🔑',
    words: `
      ко'довое сло'во | palabra clave | 🔑 | n
      паро'ль | contraseña | 🔐 | m
      код | código | 🔢 | m
      и'мя | nombre | 🪪 | n
      фами'лия | apellido (¡no «familia»!) | 📛 | f
      а'дрес | dirección | 📍 | m
      ноль | cero (0) |
      оди'н | uno (1) |
      два | dos (2) |
      три | tres (3) |
      четы'ре | cuatro (4) |
      пять | cinco (5) |
      шесть | seis (6) |
      семь | siete (7) |
      во'семь | ocho (8) |
      де'вять | nueve (9) |`,
    say: `
      Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
      Како'й у вас паро'ль? | ¿Cuál es su contraseña?
      Спаси'бо, всё ве'рно. | Gracias, todo correcto.
      Ко'довое сло'во неве'рное. | La palabra clave es incorrecta.
      Как ва'ша фами'лия? | ¿Cuál es su apellido?
      Как вас зову'т? | ¿Cómo se llama usted?
      Назови'те ваш а'дрес. | Dígame su dirección.
      Назови'те ваш но'мер телефо'на. | Dígame su número de teléfono.
      Скажи'те по бу'квам, пожа'луйста. | Deletréelo, por favor.
      Говори'те по одно'й ци'фре. | Diga las cifras una a una.
      Я не по'мню ко'довое сло'во. | No recuerdo la palabra clave.
      Я забы'л паро'ль. | He olvidado la contraseña.`,
    fill: `
      Назови'те, пожа'луйста, ко'довое [сло'во/и'мя/а'дрес]. | Dígame la palabra clave, por favor. | La palabra clave es <b class="cy">ко́довое сло́во</b>: «palabra de código».
      Как ва'ша [фами'лия/и'мя/а'дрес]? | ¿Cuál es su apellido? | Falso amigo: <b class="cy">фами́лия</b> es el apellido, no la familia. Además, <b class="cy">ва́ша</b> pide una palabra femenina.
      Назови'те [ваш/ва'ша/ва'ше] а'дрес. | Dígame su dirección. | <b class="cy">А́дрес</b> es masculino: <b class="cy">ваш а́дрес</b>.
      Ко'довое сло'во [неве'рное/неве'рный/неве'рная]. | La palabra clave es incorrecta. | <b class="cy">Сло́во</b> es neutro (acaba en -о): <b class="cy">неве́рное</b>.
      Скажи'те по [бу'квам/ци'фре/сло'во], пожа'луйста. | Deletréelo, por favor. | «Letra a letra» se dice <b class="cy">по бу́квам</b>.
      Я не [по'мню/по'мните/по'мнит] паро'ль. | No recuerdo la contraseña. | Con <b class="cy">я</b> (yo) el verbo acaba en <b>-ю</b>: <b class="cy">я не по́мню</b>.`,
    order: `
      Как ва'ша фами'лия? | ваш и'мя
      Назови'те ваш но'мер телефо'на. | ва'ша а'дрес
      Спаси'бо, всё ве'рно. | неве'рное код | Всё ве'рно, спаси'бо.`,
    notes: [
      { t: 'Las cifras, de una en una', p: `<p>Códigos y teléfonos se dicen cifra a cifra y despacio. Pide lo mismo al cliente: los rusos suelen agrupar los números de dos en dos, y a esa velocidad se pierden.</p>
        <div class="forms">{ноль|0}{оди'н|1}{два|2}{три|3}{четы'ре|4}{пять|5}{шесть|6}{семь|7}{во'семь|8}{де'вять|9}</div>
        <p>Cuidado con el oído: <b class="cy">де'вять</b> (9) y <b class="cy">де'сять</b> (10) se parecen mucho.</p>
        <div class="chips">{Говори'те по одно'й ци'фре.|diga las cifras una a una}{Повтори'те, пожа'луйста.|repita, por favor}</div>` },
      { t: 'Nombre, patronímico y apellido', p: `<p><b class="cy">Фами'лия</b> es un falso amigo: significa <b>apellido</b> (la familia es <b class="cy">семья'</b>). Los rusos tienen un solo apellido, que en las mujeres acaba en <b>-а</b>: Ivanov, Ivanova.</p>
        <p>Entre el nombre y el apellido va el patronímico (<b class="cy">о'тчество</b>), sacado del nombre del padre. En la ficha puede parecer un primer apellido, pero no lo es.</p>
        <div class="chips">{Ива'н Петро'вич Ивано'в|Iván, hijo de Piotr, Ivanov}{А'нна Петро'вна Ивано'ва|Anna, hija de Piotr, Ivanova}</div>` },
      { t: 'Si no recuerda la clave', p: `<p>Son las respuestas que más vas a oír. El pasado cambia según quién habla: un hombre dice <b class="cy">забы'л</b>; una mujer, <b class="cy">забы'ла</b>.</p>
        <div class="chips">{Я забы'л паро'ль.|he olvidado la contraseña (él)}{Я забы'ла паро'ль.|he olvidado la contraseña (ella)}{Я не по'мню.|no me acuerdo}{Мину'ту, я посмотрю'.|un momento, voy a mirarlo}</div>` },
    ],
    dialog: `
      # Comprobar la palabra clave
      @ Клие'нт, Опера'тор
      B: Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
      A: Мину'ту… Ко'довое сло'во — «Мадри'д». | Un momento… La palabra clave es «Madrid».
      B: Спаси'бо, всё ве'рно. Как ва'ша фами'лия? | Gracias, todo correcto. ¿Cuál es su apellido?
      A: Соколо'в. | Sokolov.
      B: Назови'те ваш но'мер телефо'на. | Dígame su número de teléfono.
      A: Шесть, оди'н, два, ноль, пять, семь, три, во'семь, де'вять. | Seis, uno, dos, cero, cinco, siete, tres, ocho, nueve.
      B: Спаси'бо. | Gracias.
      ? ¿Cuál es la palabra clave? | Madrid | Sokolov | Moscú
      ? ¿Qué pide la operadora al final? | El número de teléfono | La dirección | El nombre de su mujer`,
  },

  // ---------------------------------------------------------------- 3 · Ha saltado la alarma
  {
    id: 'al_salto', title: 'Ha saltado la alarma', sub: 'Decir qué sensor ha saltado y preguntar si todo va bien', emoji: '🚨',
    words: `
      сигнализа'ция | alarma (el sistema) | 🚨 | f
      трево'га | alarma, aviso (lo que salta) | ⚠️ | f
      ло'жная трево'га | falsa alarma | ❎ | f
      да'тчик | sensor, detector | 📡 | m
      да'тчик движе'ния | sensor de movimiento | 🏃 | m
      зо'на | zona | 🗺️ | f
      дверь | puerta | 🚪 | f
      окно' | ventana | 🪟 | n
      гара'ж | garaje | 🚗 | m
      ку'хня | cocina | 🍳 | f
      спа'льня | dormitorio | 🛏️ | f
      гости'ная | salón | 🛋️ | f
      до'ма | en casa | 🏠
      убо'рщица | limpiadora | 🧹 | f
      рабо'чие | obreros | 👷
      соба'ка | perro | 🐕 | f`,
    say: `
      У вас срабо'тала сигнализа'ция. | Ha saltado su alarma.
      Срабо'тал да'тчик движе'ния. | Ha saltado el sensor de movimiento.
      Срабо'тал да'тчик в гараже'. | Ha saltado el sensor del garaje.
      Откры'та входна'я дверь. | Está abierta la puerta de entrada.
      Вы до'ма? | ¿Está usted en casa?
      До'ма кто'-то есть? | ¿Hay alguien en casa?
      У вас всё в поря'дке? | ¿Va todo bien?
      Э'то ло'жная трево'га? | ¿Es una falsa alarma?
      Да, э'то я. Я до'ма. | Sí, soy yo. Estoy en casa.
      Всё в поря'дке. | Todo va bien.
      Меня' нет до'ма. | No estoy en casa.
      До'ма никого' нет. | No hay nadie en casa.`,
    fill: `
      У вас [срабо'тала/срабо'тал/срабо'тали] сигнализа'ция. | Ha saltado su alarma. | <b class="cy">Сигнализа́ция</b> es femenina (acaba en -я): el pasado lleva <b>-а</b>, <b class="cy">срабо́тала</b>.
      [Срабо'тал/Срабо'тала/Срабо'тали] да'тчик движе'ния. | Ha saltado el sensor de movimiento. | <b class="cy">Да́тчик</b> es masculino: el pasado va sin terminación, <b class="cy">срабо́тал</b>.
      Э'то [ло'жная/ло'жный/ло'жное] трево'га? | ¿Es una falsa alarma? | <b class="cy">Трево́га</b> es femenina: <b class="cy">ло́жная трево́га</b>.
      У вас всё в [поря'дке/до'ме/гараже']? | ¿Va todo bien? | Fórmula fija: <b class="cy">всё в поря́дке</b> es «todo está en orden».
      До'ма [никого'/кто'-то/ничего'] нет. | No hay nadie en casa. | «No hay nadie» es <b class="cy">никого́ нет</b>.
      Срабо'тал да'тчик в [гараже'/гара'ж/гаража']. | Ha saltado el sensor del garaje. | Para decir dónde, detrás de <b class="cy">в</b> la palabra acaba en <b>-е</b>: <b class="cy">в гараже́</b>.`,
    order: `
      У вас срабо'тала сигнализа'ция. | срабо'тал да'тчик | У вас сигнализа'ция срабо'тала.; Сигнализа'ция у вас срабо'тала.
      У вас всё в поря'дке? | до'ма нет | Всё в поря'дке у вас?; Всё у вас в поря'дке?
      До'ма никого' нет. | кто'-то есть | Никого' нет до'ма.; Никого' до'ма нет.`,
    notes: [
      { t: 'Dos palabras para «alarma»', p: `<p>En español todo es «alarma»; en ruso hay dos palabras. <b class="cy">Сигнализа'ция</b> es el sistema instalado en la casa. <b class="cy">Трево'га</b> es el aviso, lo que salta.</p>
        <p>El verbo es siempre el mismo, <b class="cy">срабо'тать</b> (saltar, dispararse), y copia el género de lo que ha saltado.</p>
        <div class="chips">{У вас срабо'тала сигнализа'ция.|ha saltado su alarma}{Срабо'тал да'тчик.|ha saltado un sensor}{ло'жная трево'га|falsa alarma}</div>` },
      { t: 'Qué sensor y dónde', p: `<p>La ficha te da el sensor y la zona. Con estas piezas lo cuentas sin frases largas: qué sensor y dónde está.</p>
        <div class="forms">{да'тчик движе'ния|sensor de movimiento}{да'тчик откры'тия две'ри|sensor de apertura de la puerta}{да'тчик на окне'|sensor de la ventana}{да'тчик ды'ма|detector de humo}{в гараже'|en el garaje}{на ку'хне|en la cocina}{в спа'льне|en el dormitorio}{в гости'ной|en el salón}</div>` },
      { t: 'Quién puede ser', p: `<p>Casi todos los saltos son falsas alarmas. Estas son las explicaciones de siempre; todas empiezan por <b class="cy">э'то</b> («es»).</p>
        <div class="chips">{Э'то я.|soy yo}{Э'то мой муж.|es mi marido}{Э'то моя' жена'.|es mi mujer}{Э'то де'ти.|son los niños}{Э'то убо'рщица.|es la limpiadora}{Э'то рабо'чие.|son los obreros}{Э'то соба'ка.|es el perro}{Э'то ко'шка.|es el gato}</div>` },
    ],
    dialog: `
      # Ha saltado un sensor
      @ Опера'тор, Клие'нтка
      A: У вас срабо'тала сигнализа'ция. Вы до'ма? | Ha saltado su alarma. ¿Está usted en casa?
      B: Нет, меня' нет до'ма. Я на рабо'те. | No, no estoy en casa. Estoy en el trabajo.
      A: Срабо'тал да'тчик движе'ния в гости'ной. | Ha saltado el sensor de movimiento del salón.
      B: А, э'то убо'рщица. Она' сейча'с до'ма. | Ah, es la limpiadora. Ahora está en casa.
      A: Зна'чит, э'то ло'жная трево'га? | Entonces, ¿es una falsa alarma?
      B: Да, всё в поря'дке. Спаси'бо! | Sí, todo va bien. ¡Gracias!
      ? ¿Dónde está la clienta? | En el trabajo | En casa | En el garaje
      ? ¿Quién está en la casa? | La limpiadora | Su marido | Nadie`,
  },

  // ---------------------------------------------------------------- 4 · Emergencias
  {
    id: 'al_urgencia', title: 'Emergencias', sub: 'Robo, fuego, gas o un problema médico: avisar y dar instrucciones', emoji: '🆘',
    words: `
      взлом | robo con fuerza, intrusión | 🔨 | m
      вор | ladrón | 🥷 | m
      пожа'р | incendio | 🔥 | m
      дым | humo | 💨 | m
      газ | gas | ♨️ | m
      уте'чка га'за | fuga de gas | ⚠️ | f
      проте'чка воды' | fuga de agua | 💧 | f
      поли'ция | policía | 👮 | f
      пожа'рные | bomberos | 🚒
      ско'рая по'мощь | ambulancia | 🚑 | f
      охра'нник | vigilante | 💂 | m
      трево'жная кно'пка | botón de pánico | 🆘 | f
      по'мощь | ayuda | 🛟 | f
      опа'сно | es peligroso | ☠️
      сро'чно | urgente | ⏱️
      в безопа'сности | a salvo | 🛡️`,
    say: `
      Что случи'лось? | ¿Qué ha pasado?
      Вам нужна' по'мощь? | ¿Necesita ayuda?
      Вы в безопа'сности? | ¿Está usted a salvo?
      Мы вызыва'ем поли'цию. | Llamamos a la policía.
      Мы вызыва'ем пожа'рных. | Llamamos a los bomberos.
      Мы вызыва'ем ско'рую по'мощь. | Llamamos a una ambulancia.
      Поли'ция уже' е'дет. | La policía ya va de camino.
      К вам е'дет охра'нник. | Va un vigilante hacia su casa.
      Не входи'те в дом. | No entre en la casa.
      Вы'йдите из до'ма. | Salga de la casa.
      Остава'йтесь на ли'нии. | Manténgase a la escucha.
      В до'ме кто'-то есть. | Hay alguien en la casa.`,
    fill: `
      Мы вызыва'ем [поли'цию/поли'ция/поли'ции]. | Llamamos a la policía. | Detrás de <b class="cy">вызыва́ем</b>, la <b>-я</b> final pasa a <b>-ю</b>: <b class="cy">поли́цию</b>.
      Мы вызыва'ем ско'рую [по'мощь/поли'цию/кно'пку]. | Llamamos a una ambulancia. | La ambulancia es <b class="cy">ско́рая по́мощь</b>: «ayuda rápida».
      Не [входи'те/вы'йдите/вызыва'ем] в дом. | No entre en la casa. | <b class="cy">Входи́те</b> es «entre»; con <b class="cy">не</b> delante, «no entre».
      Вы'йдите [из/в/на] до'ма. | Salga de la casa. | «Salir de» un sitio es <b class="cy">из</b>: <b class="cy">из до́ма</b>.
      Поли'ция уже' [е'дет/е'дут/е'дете]. | La policía ya va de camino. | <b class="cy">Поли́ция</b> es una sola palabra en singular: <b class="cy">е́дет</b>.
      Остава'йтесь на [ли'нии/до'ме/по'мощь]. | Manténgase a la escucha. | Fórmula fija del teléfono: <b class="cy">остава́йтесь на ли́нии</b>, «quédese en la línea».`,
    order: `
      Мы вызыва'ем ско'рую по'мощь. | поли'цию пожа'рных
      Не входи'те в дом. | из вы'йдите | В дом не входи'те.
      К вам е'дет охра'нник. | поли'ция нас | Охра'нник е'дет к вам.`,
    notes: [
      { t: 'A quién avisamos', p: `<p>La frase es siempre igual: <b class="cy">мы вызыва'ем</b> («llamamos a») y el servicio. Dilo pronto y con calma: es lo que el cliente necesita oír.</p>
        <div class="forms">{Мы вызыва'ем поли'цию.|llamamos a la policía}{Мы вызыва'ем пожа'рных.|llamamos a los bomberos}{Мы вызыва'ем ско'рую по'мощь.|llamamos a una ambulancia}{К вам е'дет охра'нник.|va un vigilante}</div>
        <p>En Rusia, a quien acude lo llaman <b class="cy">гру'ппа бы'строго реаги'рования</b> («grupo de respuesta rápida»), abreviado ГБР. Un cliente ruso espera oír eso.</p>
        <div class="chips">{К вам вы'ехала гру'ппа бы'строго реаги'рования.|ha salido hacia su casa la patrulla de intervención}</div>
        <p>El cliente dirá <b class="cy">ско'рая</b> a secas: «la rápida».</p>
        <div class="chips">{Вы'зовите ско'рую!|¡llame a una ambulancia!}{Вы'зовите поли'цию!|¡llame a la policía!}</div>` },
      { t: 'Instrucciones cortas y claras', p: `<p>En una emergencia, una sola orden por frase. Para prohibir basta con poner <b class="cy">не</b> delante.</p>
        <div class="forms">{Вы'йдите из до'ма.|salga de la casa}{Не входи'те в дом.|no entre en la casa}{Закро'йте дверь.|cierre la puerta}{Не открыва'йте дверь.|no abra la puerta}{Жди'те на у'лице.|espere en la calle}{Остава'йтесь на ли'нии.|manténgase a la escucha}{Не волну'йтесь.|no se preocupe}</div>` },
      { t: 'Lo que dice un cliente asustado', p: `<p>Con nervios se habla corto y rápido. Aprende a reconocer estas frases al vuelo; si dudas, pide que te lo repita.</p>
        <div class="chips">{Помоги'те!|¡ayuda!}{В до'ме кто'-то есть.|hay alguien en la casa}{Разби'ли окно'.|han roto una ventana}{У нас пожа'р!|¡tenemos un incendio!}{Здесь дым.|aquí hay humo}{Па'хнет га'зом.|huele a gas}{Мне пло'хо.|me encuentro mal}{Мне стра'шно.|tengo miedo}</div>` },
    ],
    dialog: `
      # Un robo con el cliente fuera
      @ Клие'нт, Опера'тор
      B: У вас срабо'тала сигнализа'ция. Вы до'ма? | Ha saltado su alarma. ¿Está usted en casa?
      A: Нет, я на рабо'те. До'ма никого' нет. | No, estoy en el trabajo. No hay nadie en casa.
      B: Срабо'тал да'тчик движе'ния. Мы вызыва'ем поли'цию. | Ha saltado el sensor de movimiento. Llamamos a la policía.
      A: Я сейча'с прие'ду! | ¡Voy ahora mismo!
      B: Не входи'те в дом. Жди'те поли'цию на у'лице. | No entre en la casa. Espere a la policía en la calle.
      A: Хорошо', я по'нял. | De acuerdo, entendido.
      B: К вам е'дет охра'нник. Остава'йтесь на ли'нии. | Va un vigilante hacia su casa. Manténgase a la escucha.
      ? ¿A quién llama la operadora? | A la policía | A los bomberos | A una ambulancia
      ? ¿Qué no debe hacer el cliente? | Entrar en la casa | Esperar en la calle | Seguir al teléfono`,
  },

  // ---------------------------------------------------------------- 5 · Avisos técnicos
  {
    id: 'al_averia', title: 'Avisos técnicos', sub: 'Batería, luz, conexión, armar y desarmar, cita con el técnico', emoji: '🔧',
    words: `
      батаре'я | batería, pila | 🔋 | f
      свет | luz (corriente) | 💡 | m
      связь | conexión | 📶 | f
      систе'ма | sistema | ⚙️ | f
      ка'мера | cámara | 📹 | f
      клавиату'ра | teclado | ⌨️ | f
      брело'к | mando (llavero) | 🔘 | m
      сире'на | sirena | 📢 | f
      кры'шка | tapa | 🧰 | f
      кно'пка | botón | 🔴 | f
      те'хник | técnico | 🧑‍🔧 | m
      охра'на | vigilancia, protección | 🛡️ | f
      прове'рка | comprobación, prueba | ✅ | f
      за'втра | mañana (el día de mañana) | ⏭️
      у'тром | por la mañana | ☀️
      ве'чером | por la tarde, por la noche | 🌆`,
    say: `
      У да'тчика ни'зкий заря'д батаре'и. | El sensor tiene la batería baja.
      Ну'жно замени'ть батаре'ю. | Hay que cambiar la batería.
      У вас есть свет? | ¿Tiene usted luz?
      Нет свя'зи с ва'шей систе'мой. | No hay conexión con su sistema.
      Ка'мера не рабо'тает. | La cámara no funciona.
      Откры'та кры'шка да'тчика. | La tapa del sensor está abierta.
      Поста'вьте систе'му на охра'ну. | Arme el sistema.
      Сними'те систе'му с охра'ны. | Desarme el sistema.
      Введи'те код. | Introduzca el código.
      Мы отпра'вим те'хника. | Enviaremos a un técnico.
      Те'хник придёт за'втра у'тром. | El técnico irá mañana por la mañana.
      Когда' вам удо'бно? | ¿Cuándo le viene bien?`,
    fill: `
      У да'тчика ни'зкий заря'д [батаре'и/батаре'я/батаре'ю]. | El sensor tiene la batería baja. | «Carga <b>de la</b> batería»: para decir «de», la <b>-я</b> pasa a <b>-и</b>, <b class="cy">батаре́и</b>.
      Нет [свя'зи/связь/свет] с ва'шей систе'мой. | No hay conexión con su sistema. | Detrás de <b class="cy">нет</b> («no hay») la palabra cambia: <b class="cy">связь</b> → <b class="cy">нет свя́зи</b>.
      Поста'вьте систе'му на [охра'ну/охра'ны/охра'на]. | Arme el sistema. | Armar es «poner en vigilancia»: <b class="cy">поста́вить на охра́ну</b>.
      Сними'те систе'му с [охра'ны/охра'ну/охра'на]. | Desarme el sistema. | Desarmar es «quitar de la vigilancia»: <b class="cy">снять с охра́ны</b>.
      Мы отпра'вим [те'хника/те'хник/те'хнику]. | Enviaremos a un técnico. | Cuando se envía a una persona, la palabra masculina añade <b>-а</b>: <b class="cy">те́хника</b>.
      Ка'мера не [рабо'тает/рабо'таю/рабо'тают]. | La cámara no funciona. | Una sola cosa: el verbo acaba en <b>-ет</b>, <b class="cy">рабо́тает</b>.`,
    order: `
      Те'хник придёт за'втра у'тром. | ве'чером сего'дня | За'втра у'тром придёт те'хник.; Те'хник за'втра у'тром придёт.; За'втра у'тром те'хник придёт.
      Поста'вьте систе'му на охра'ну. | сними'те охра'ны
      Когда' вам удо'бно? | вас за'втра | Вам когда' удо'бно?`,
    notes: [
      { t: 'Armar y desarmar', p: `<p>En ruso la alarma no se «conecta»: se «pone en vigilancia» y se «quita de la vigilancia». <b class="cy">Охра'на</b> es vigilancia, protección.</p>
        <div class="forms">{поста'вить на охра'ну|armar}{снять с охра'ны|desarmar}{Систе'ма на охра'не.|el sistema está armado}{Систе'ма снята' с охра'ны.|el sistema está desarmado}</div>
        <p>Muchos clientes dicen simplemente «encender» y «apagar».</p>
        <div class="chips">{Включи'те сигнализа'цию.|conecte la alarma}{Вы'ключите сигнализа'цию.|desconecte la alarma}</div>` },
      { t: 'Qué falla', p: `<p>Un aviso técnico no es una emergencia: dilo con calma y propón una solución. Detrás de <b class="cy">нет</b> («no hay») la palabra cambia un poco; apréndelas ya hechas.</p>
        <div class="forms">{Нет све'та.|no hay luz}{Нет свя'зи.|no hay conexión}{Нет интерне'та.|no hay internet}{Сире'на не рабо'тает.|la sirena no funciona}{Клавиату'ра не рабо'тает.|el teclado no funciona}{Брело'к не рабо'тает.|el mando no funciona}{Прове'рьте ро'утер.|compruebe el router}</div>` },
      { t: 'La cita con el técnico', p: `<p>Día y parte del día: con eso basta para quedar. Al técnico que va a casa muchos rusos lo llaman <b class="cy">ма'стер</b>.</p>
        <div class="forms">{сего'дня|hoy}{за'втра|mañana}{в понеде'льник|el lunes}{во вто'рник|el martes}{в сре'ду|el miércoles}{в четве'рг|el jueves}{в пя'тницу|el viernes}{у'тром|por la mañana}{днём|a mediodía, por la tarde}{ве'чером|al final de la tarde}</div>
        <div class="chips">{Когда' вам удо'бно?|¿cuándo le viene bien?}{За'втра у'тром вам удо'бно?|¿le viene bien mañana por la mañana?}</div>` },
    ],
    dialog: `
      # Un sensor con la batería baja
      @ Опера'тор, Клие'нтка
      A: У да'тчика в гараже' ни'зкий заря'д батаре'и. | El sensor del garaje tiene la batería baja.
      B: Э'то опа'сно? | ¿Es peligroso?
      A: Нет, но ну'жно замени'ть батаре'ю. | No, pero hay que cambiar la batería.
      A: Мы отпра'вим те'хника. Когда' вам удо'бно? | Enviaremos a un técnico. ¿Cuándo le viene bien?
      B: За'втра у'тром я до'ма. | Mañana por la mañana estoy en casa.
      A: Хорошо'. Те'хник придёт за'втра у'тром. | De acuerdo. El técnico irá mañana por la mañana.
      B: Спаси'бо, до свида'ния. | Gracias, adiós.
      ? ¿Qué le pasa al sensor? | Tiene la batería baja | Está roto | Tiene la tapa abierta
      ? ¿Cuándo irá el técnico? | Mañana por la mañana | Hoy por la tarde | El lunes`,
  },

  // ---------------------------------------------------------------- 6 · Cerrar la llamada
  {
    id: 'al_cierre', title: 'Cerrar la llamada', sub: 'Confirmar los datos, dejar un número y despedirse bien', emoji: '👋',
    words: `
      но'мер | número | #️⃣ | m
      телефо'н | teléfono | 📱 | m
      вопро'с | pregunta | ❓ | m
      ожида'ние | espera | ⏳ | n
      беспоко'йство | molestia | 🙇 | n
      сейча'с | ahora | ⏱️
      по'зже | más tarde | 🕓
      ско'ро | pronto | 🔜
      круглосу'точно | las 24 horas | 🕛
      пра'вильно | correcto | ✔️
      до свида'ния | adiós | 🖐️
      всего' до'брого | que le vaya bien | 🍀
      хоро'шего дня | que tenga un buen día | 🌤️
      хоро'шего ве'чера | que tenga buena tarde | 🌇`,
    say: `
      Подтверди'те, пожа'луйста, ваш а'дрес. | Confírmeme su dirección, por favor.
      Э'то ваш но'мер телефо'на? | ¿Es este su número de teléfono?
      Мы вам перезвони'м. | Le volveremos a llamar.
      Позвони'те нам по э'тому но'меру. | Llámenos a este número.
      Мы рабо'таем круглосу'точно. | Trabajamos las 24 horas.
      Спаси'бо за ожида'ние. | Gracias por esperar.
      У вас есть ещё вопро'сы? | ¿Tiene alguna pregunta más?
      Мы отменя'ем трево'гу. | Anulamos el aviso.
      Извини'те за беспоко'йство. | Disculpe la molestia.
      Спаси'бо за звоно'к. | Gracias por su llamada.
      Всего' до'брого, до свида'ния! | ¡Que le vaya bien, adiós!
      Спаси'бо, хоро'шего дня! | Gracias, ¡que tenga un buen día!`,
    fill: `
      Мы вам [перезвони'м/перезвони'те/перезвоню']. | Le volveremos a llamar. | Con <b class="cy">мы</b> (nosotros) el verbo acaba en <b>-м</b>: <b class="cy">перезвони́м</b>.
      Позвони'те [нам/вам/мы] по э'тому но'меру. | Llámenos a este número. | <b class="cy">Нам</b> es «a nosotros»; <b class="cy">вам</b>, «a usted».
      Спаси'бо [за/на/по] ожида'ние. | Gracias por esperar. | «Gracias por…» es siempre <b class="cy">спаси́бо за…</b>
      У вас есть ещё [вопро'сы/вопро'с/вопро'са]? | ¿Tiene alguna pregunta más? | Se pregunta en plural: <b class="cy">вопро́сы</b>, «preguntas».
      [Извини'те/Спаси'бо/Подтверди'те] за беспоко'йство. | Disculpe la molestia. | <b class="cy">Извини́те</b> es «disculpe». Se dice al despedirse cuando la llamada ha sido una molestia.
      Э'то [ваш/ва'ша/ва'ши] но'мер телефо'на? | ¿Es este su número de teléfono? | <b class="cy">Но́мер</b> es masculino: <b class="cy">ваш но́мер</b>.`,
    order: `
      Мы вам перезвони'м. | нам позвони'те | Мы перезвони'м вам.
      У вас есть ещё вопро'сы? | нет вопро'с | У вас ещё есть вопро'сы?; Ещё вопро'сы у вас есть?
      Позвони'те нам по э'тому но'меру. | вам телефо'н | По э'тому но'меру позвони'те нам.`,
    notes: [
      { t: 'Antes de colgar, confirma', p: `<p>Repite los datos importantes y espera el «sí». Con <b class="cy">пра'вильно?</b> («¿correcto?») al final, cualquier frase se convierte en pregunta.</p>
        <div class="chips">{У'лица Со'лнца, дом пять. Пра'вильно?|calle del Sol, número cinco, ¿correcto?}{Да, пра'вильно.|sí, correcto}{Нет, непра'вильно.|no, no es correcto}{Запиши'те но'мер.|apunte el número}</div>` },
      { t: 'Gracias y perdón', p: `<p>Las dos fórmulas llevan <b class="cy">за</b> («por»). Si el cliente te da las gracias, contesta <b class="cy">пожа'луйста</b> o <b class="cy">не за что</b> («no hay de qué»).</p>
        <div class="forms">{Спаси'бо за ожида'ние.|gracias por esperar}{Спаси'бо за звоно'к.|gracias por su llamada}{Спаси'бо за по'мощь.|gracias por la ayuda}{Извини'те за беспоко'йство.|disculpe la molestia}{Не за что.|no hay de qué}</div>` },
      { t: 'Despedirse según la hora', p: `<p><b class="cy">До свида'ния</b> vale siempre. Para quedar mejor, añade un deseo: el ruso no dice «que tenga», solo «buen día» en una forma especial.</p>
        <div class="chips">{Хоро'шего дня!|¡buen día!}{Хоро'шего ве'чера!|¡buena tarde!}{Споко'йной но'чи!|¡buenas noches!}{Всего' до'брого!|¡que le vaya bien!}{Спаси'бо, и вам!|gracias, igualmente}</div>` },
    ],
    dialog: `
      # Cerrar bien la llamada
      @ Клие'нт, Опера'тор
      B: Спаси'бо за ожида'ние. Мы отменя'ем трево'гу. | Gracias por esperar. Anulamos el aviso.
      A: Спаси'бо. Извини'те за беспоко'йство. | Gracias. Disculpe la molestia.
      B: Не за что. Э'то ваш но'мер телефо'на? | No hay de qué. ¿Es este su número de teléfono?
      A: Да, э'то мой но'мер. | Sí, es mi número.
      B: У вас есть ещё вопро'сы? | ¿Tiene alguna pregunta más?
      A: Нет, спаси'бо. До свида'ния! | No, gracias. ¡Adiós!
      B: Всего' до'брого, до свида'ния! | ¡Que le vaya bien, adiós!
      ? ¿Qué hace la operadora con el aviso? | Lo anula | Llama a la policía | Envía a un técnico
      ? ¿El número de teléfono es del cliente? | Sí | No | No lo sabe`,
  },
];

// ---------------------------------------------------------------- Guion de llamada: frases sueltas para tener a mano
const book = [
  { t: 'Saludo e identificación', who: 'op', note: 'Preséntate en cuanto descuelguen: el cliente no suele decir su nombre.', items: `
    Здра'вствуйте! Вас беспоко'ит охра'нная компа'ния. | ¡Buenos días! Le llama la empresa de seguridad.
    До'брый ве'чер! Э'то пульт охра'ны. | ¡Buenas tardes! Es la central de alarmas.
    Меня' зову'т Па'бло, я опера'тор. | Me llamo Pablo, soy el operador.
    С кем я говорю'? | ¿Con quién hablo?
    Вы владе'лец до'ма? | ¿Es usted el propietario de la casa?
    Вы хозя'йка до'ма? | ¿Es usted la dueña de la casa?
    Мо'жно поговори'ть с владе'льцем? | ¿Puedo hablar con el propietario?
    Вам удо'бно говори'ть? | ¿Puede hablar ahora?
    Э'то сро'чно. | Es urgente.` },
  { t: 'Verificar la identidad', who: 'op', note: 'Sin la palabra clave correcta, el aviso se trata como real.', items: `
    Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
    Како'й у вас паро'ль? | ¿Cuál es su contraseña?
    Спаси'бо, всё ве'рно. | Gracias, todo correcto.
    Ко'довое сло'во неве'рное. | La palabra clave es incorrecta.
    Попро'буйте ещё раз. | Inténtelo otra vez.
    Как ва'ша фами'лия? | ¿Cuál es su apellido?
    Как вас зову'т? | ¿Cómo se llama usted?
    Назови'те ваш а'дрес. | Dígame su dirección.
    Назови'те ваш но'мер телефо'на. | Dígame su número de teléfono.` },
  { t: 'Qué ha pasado: preguntas', who: 'op', note: 'Preguntas cortas, de sí o no: son más fáciles de contestar con nervios.', items: `
    У вас срабо'тала сигнализа'ция. | Ha saltado su alarma.
    Срабо'тал да'тчик движе'ния. | Ha saltado el sensor de movimiento.
    Откры'та входна'я дверь. | Está abierta la puerta de entrada.
    Вы до'ма? | ¿Está usted en casa?
    До'ма кто'-то есть? | ¿Hay alguien en casa?
    Кто сейча'с до'ма? | ¿Quién está en casa ahora?
    У вас всё в поря'дке? | ¿Va todo bien?
    Э'то ло'жная трево'га? | ¿Es una falsa alarma?
    Что случи'лось? | ¿Qué ha pasado?
    Вы нажа'ли трево'жную кно'пку? | ¿Ha pulsado usted el botón de pánico?` },
  { t: 'El cliente contesta: todo va bien', who: 'cl', note: 'Aunque diga que todo va bien, pide siempre la palabra clave.', items: `
    Всё в поря'дке. | Todo va bien.
    Э'то я. Я до'ма. | Soy yo. Estoy en casa.
    Да, э'то ло'жная трево'га. | Sí, es una falsa alarma.
    Э'то оши'бка. | Es un error.
    Я оши'бся. | Me he equivocado. (lo dice un hombre)
    Я оши'блась. | Me he equivocado. (lo dice una mujer)
    Я забы'л вы'ключить сигнализа'цию. | Se me olvidó desconectar la alarma.
    Э'то убо'рщица. | Es la limpiadora.
    Э'то соба'ка. | Es el perro.
    Меня' нет до'ма, но там мой муж. | No estoy en casa, pero está mi marido.` },
  { t: 'El cliente pide ayuda', who: 'cl', note: 'Si oyes una de estas frases, pasa enseguida al aviso de emergencia.', items: `
    Помоги'те! | ¡Ayuda!
    В до'ме кто'-то есть. | Hay alguien en la casa.
    Меня' нет до'ма. | No estoy en casa.
    До'ма никого' нет. | No hay nadie en casa.
    Разби'ли окно'. | Han roto una ventana.
    У нас пожа'р! | ¡Tenemos un incendio!
    Па'хнет га'зом. | Huele a gas.
    Мне пло'хо. | Me encuentro mal.
    Вы'зовите ско'рую! | ¡Llame a una ambulancia!
    Я забы'ла код. | He olvidado el código. (lo dice una mujer)` },
  { t: 'Avisos de emergencia e instrucciones', who: 'op', note: 'Una instrucción por frase, despacio y con calma.', items: `
    Мы вызыва'ем поли'цию. | Llamamos a la policía.
    Мы вызыва'ем пожа'рных. | Llamamos a los bomberos.
    Мы вызыва'ем ско'рую по'мощь. | Llamamos a una ambulancia.
    Поли'ция уже' е'дет. | La policía ya va de camino.
    К вам е'дет охра'нник. | Va un vigilante hacia su casa.
    К вам вы'ехала гру'ппа бы'строго реаги'рования. | Ha salido hacia su casa la patrulla de intervención.
    Не входи'те в дом. | No entre en la casa.
    Вы'йдите из до'ма. | Salga de la casa.
    Жди'те на у'лице. | Espere en la calle.
    Остава'йтесь на ли'нии. | Manténgase a la escucha.
    Не волну'йтесь, по'мощь уже' е'дет. | No se preocupe, la ayuda ya va de camino.` },
  { t: 'Incidencias técnicas', who: 'op', note: 'Empieza diciendo que no es una emergencia.', items: `
    Не волну'йтесь, э'то не трево'га. | No se preocupe, no es una alarma.
    У да'тчика ни'зкий заря'д батаре'и. | El sensor tiene la batería baja.
    Ну'жно замени'ть батаре'ю. | Hay que cambiar la batería.
    У вас есть свет? | ¿Tiene usted luz?
    Нет свя'зи с ва'шей систе'мой. | No hay conexión con su sistema.
    Прове'рьте, пожа'луйста, ро'утер. | Compruebe el router, por favor.
    Ка'мера не рабо'тает. | La cámara no funciona.
    Поста'вьте систе'му на охра'ну. | Arme el sistema.
    Сними'те систе'му с охра'ны. | Desarme el sistema.
    Мы отпра'вим те'хника. Когда' вам удо'бно? | Enviaremos a un técnico. ¿Cuándo le viene bien?` },
  { t: 'No entiendo: repetir y deletrear', who: 'op', note: 'Pedir que repitan no es mala educación: tu trabajo es entenderlo bien.', items: `
    Извини'те, я не понима'ю. | Perdone, no entiendo.
    Повтори'те, пожа'луйста. | Repita, por favor.
    Говори'те ме'дленнее, пожа'луйста. | Hable más despacio, por favor.
    Говори'те гро'мче, пожа'луйста. | Hable más alto, por favor.
    Я вас пло'хо слы'шу. | Le oigo mal.
    Скажи'те по бу'квам, пожа'луйста. | Deletréelo, por favor.
    Говори'те по одно'й ци'фре. | Diga las cifras una a una.
    Да и'ли нет? | ¿Sí o no?
    Вы говори'те по-испа'нски? | ¿Habla usted español?
    Я пло'хо говорю' по-ру'сски. | Hablo mal ruso.` },
  { t: 'Cerrar la llamada', who: 'op', note: 'Confirma los datos, di qué va a pasar ahora y despídete.', items: `
    Подтверди'те, пожа'луйста, ваш а'дрес. | Confírmeme su dirección, por favor.
    Э'то ваш но'мер телефо'на? | ¿Es este su número de teléfono?
    Мы отменя'ем трево'гу. | Anulamos el aviso.
    Мы вам перезвони'м. | Le volveremos a llamar.
    Позвони'те нам по э'тому но'меру. | Llámenos a este número.
    Спаси'бо за ожида'ние. | Gracias por esperar.
    У вас есть ещё вопро'сы? | ¿Tiene alguna pregunta más?
    Извини'те за беспоко'йство. | Disculpe la molestia.
    Всего' до'брого, до свида'ния! | ¡Que le vaya bien, adiós!` },
];

// ---------------------------------------------------------------- Llamadas completas
const calls = [
  // 1 · falsa alarma, clave correcta, la clienta está en casa
  `
    # Falsa alarma: la clienta está en casa
    @ Опера'тор, Ири'на
    B: Алло'. | ¿Diga?
    A: Здра'вствуйте! Вас беспоко'ит охра'нная компа'ния. | ¡Buenos días! Le llama la empresa de seguridad.
    A: У вас срабо'тала сигнализа'ция. Вы до'ма? | Ha saltado su alarma. ¿Está usted en casa?
    B: Да, э'то я. Я откры'ла окно' на ку'хне. | Sí, soy yo. He abierto la ventana de la cocina.
    A: Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
    B: Ко'довое сло'во — «Ма'лага». | La palabra clave es «Málaga».
    A: Спаси'бо, всё ве'рно. Мы отменя'ем трево'гу. | Gracias, todo correcto. Anulamos el aviso.
    B: Спаси'бо. Извини'те за беспоко'йство! | Gracias. ¡Disculpe la molestia!
    A: Не за что. Хоро'шего дня! | No hay de qué. ¡Que tenga un buen día!
    ? ¿Por qué ha saltado la alarma? | La clienta abrió una ventana | Entró un ladrón | Se fue la luz
    ? ¿Qué hace el operador al final? | Anula el aviso | Llama a la policía | Envía a un técnico`,
  // 2 · clave incorrecta: se avisa a la policía
  `
    # Palabra clave incorrecta
    @ Мужчи'на, Опера'тор
    B: Здра'вствуйте! Э'то пульт охра'ны. | ¡Buenos días! Es la central de alarmas.
    B: У вас срабо'тала сигнализа'ция. Вы владе'лец до'ма? | Ha saltado su alarma. ¿Es usted el propietario de la casa?
    A: Да… да, всё в поря'дке. | Sí… sí, todo va bien.
    B: Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
    A: Сло'во?.. Я не по'мню. Мо'жет быть, «Москва'»? | ¿La palabra?… No me acuerdo. ¿Puede ser «Moscú»?
    B: Ко'довое сло'во неве'рное. Как ва'ша фами'лия? | La palabra clave es incorrecta. ¿Cuál es su apellido?
    A: Э'то нева'жно. Всё в поря'дке, до свида'ния. | Eso no importa. Todo va bien, adiós.
    B: Извини'те, по пра'вилам мы вызыва'ем поли'цию. | Lo siento, según el protocolo llamamos a la policía.
    ? ¿Sabe el hombre la palabra clave? | No | Sí | La acierta a la segunda
    ? ¿Qué hace la operadora? | Llama a la policía | Anula el aviso | Envía a un técnico`,
  // 3 · robo real con el cliente fuera
  `
    # Un robo con el cliente de viaje
    @ Серге'й, Опера'тор
    A: Слу'шаю. | Dígame.
    B: До'брый ве'чер! Вас беспоко'ит охра'нная компа'ния. | ¡Buenas tardes! Le llama la empresa de seguridad.
    B: Срабо'тал да'тчик движе'ния в гости'ной. Вы до'ма? | Ha saltado el sensor de movimiento del salón. ¿Está usted en casa?
    A: Нет, я в Москве'. До'ма никого' нет! | No, estoy en Moscú. ¡No hay nadie en casa!
    B: Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
    A: «Со'лнце». Что случи'лось? | «Sol». ¿Qué ha pasado?
    B: Ка'мера ви'дит челове'ка в до'ме. Мы вызыва'ем поли'цию. | La cámara ve a una persona en la casa. Llamamos a la policía.
    A: Мой сосе'д мо'жет прийти'. У него' есть ключ. | Mi vecino puede ir. Tiene llave.
    B: Хорошо', но пусть он не вхо'дит в дом. | De acuerdo, pero que no entre en la casa.
    B: К вам е'дет охра'нник. Мы вам перезвони'м. | Va un vigilante hacia su casa. Le volveremos a llamar.
    ? ¿Dónde está el cliente? | En Moscú | En casa | En casa del vecino
    ? ¿Qué puede hacer el vecino? | Ir, pero sin entrar en la casa | Entrar con su llave | Llamar a la policía`,
  // 4 · salta el detector de humo: incendio en la cocina
  `
    # Salta el detector de humo
    @ Опера'тор, Еле'на
    B: Да, алло'? | ¿Sí, diga?
    A: Здра'вствуйте! Э'то пульт охра'ны. Срабо'тал да'тчик ды'ма. | ¡Buenos días! Es la central de alarmas. Ha saltado el detector de humo.
    A: У вас всё в поря'дке? | ¿Va todo bien?
    B: Нет! На ку'хне дым. Гори'т плита'! | ¡No! Hay humo en la cocina. ¡Está ardiendo el fogón!
    A: Вы'йдите из до'ма. Мы вызыва'ем пожа'рных. | Salga de la casa. Llamamos a los bomberos.
    B: Хорошо'. До'ма ещё мой сын. | De acuerdo. En casa está también mi hijo.
    A: Возьми'те сы'на и вы'йдите на у'лицу. Не волну'йтесь. | Coja a su hijo y salga a la calle. No se preocupe.
    B: Мы уже' на у'лице. | Ya estamos en la calle.
    A: Хорошо'. Жди'те пожа'рных, остава'йтесь на ли'нии. | Bien. Espere a los bomberos y manténgase a la escucha.
    ? ¿Dónde hay humo? | En la cocina | En el garaje | En el dormitorio
    ? ¿A quién llama el operador? | A los bomberos | A la policía | A un técnico`,
  // 5 · batería baja y cita con el técnico
  `
    # Batería baja: cita con el técnico
    @ Дми'трий, Опера'тор
    B: Здра'вствуйте! Вас беспоко'ит охра'нная компа'ния. | ¡Buenos días! Le llama la empresa de seguridad.
    A: Здра'вствуйте. Что случи'лось? | Buenos días. ¿Qué ha pasado?
    B: Не волну'йтесь, э'то не трево'га. | No se preocupe, no es una alarma.
    B: У да'тчика в спа'льне ни'зкий заря'д батаре'и. | El sensor del dormitorio tiene la batería baja.
    A: Поня'тно. Что ну'жно де'лать? | Entiendo. ¿Qué hay que hacer?
    B: Ну'жно замени'ть батаре'ю. Мы отпра'вим те'хника. | Hay que cambiar la batería. Enviaremos a un técnico.
    B: Когда' вам удо'бно? | ¿Cuándo le viene bien?
    A: В четве'рг ве'чером. У'тром я рабо'таю. | El jueves por la tarde. Por la mañana trabajo.
    B: Хорошо'. Те'хник придёт в четве'рг ве'чером. | De acuerdo. El técnico irá el jueves por la tarde.
    A: Спаси'бо, до свида'ния. | Gracias, adiós.
    ? ¿Es una emergencia? | No, es un aviso técnico | Sí, hay un robo | Sí, hay un incendio
    ? ¿Cuándo irá el técnico? | El jueves por la tarde | El jueves por la mañana | Mañana por la mañana`,
  // 6 · corte de luz: no hay comunicación con el sistema
  `
    # Sin conexión con el sistema
    @ Опера'тор, Ната'лья
    A: До'брый день! Э'то пульт охра'ны. | ¡Buenas tardes! Es la central de alarmas.
    A: Нет свя'зи с ва'шей систе'мой. У вас есть свет? | No hay conexión con su sistema. ¿Tiene usted luz?
    B: Нет, све'та нет уже' час. | No, llevamos una hora sin luz.
    A: Поня'тно. А интерне'т рабо'тает? | Entiendo. ¿Y funciona internet?
    B: Нет, ро'утер то'же не рабо'тает. | No, el router tampoco funciona.
    A: Хорошо'. Когда' бу'дет свет, систе'ма включи'тся сама'. | De acuerdo. Cuando vuelva la luz, el sistema se conectará solo.
    B: А е'сли нет? | ¿Y si no?
    A: Позвони'те нам по э'тому но'меру. Мы отпра'вим те'хника. | Llámenos a este número. Enviaremos a un técnico.
    B: Хорошо', спаси'бо. | De acuerdo, gracias.
    ? ¿Por qué no hay conexión? | Porque se ha ido la luz | Porque han cortado un cable | Porque la batería está baja
    ? ¿Qué debe hacer la clienta si el sistema no vuelve? | Llamar a la central | Llamar a la policía | Cambiar la batería`,
  // 7 · botón de pánico: un señor mayor se ha caído
  `
    # Botón de pánico: un señor mayor se ha caído
    @ Никола'й Ива'нович, Опера'тор
    B: Здра'вствуйте! Э'то пульт охра'ны. Вы нажа'ли трево'жную кно'пку? | ¡Buenos días! Es la central de alarmas. ¿Ha pulsado usted el botón de pánico?
    A: Да… Помоги'те! Я упа'л. | Sí… ¡Ayuda! Me he caído.
    B: Никола'й Ива'нович, вы до'ма оди'н? | Nikolái Ivánovich, ¿está usted solo en casa?
    A: Оди'н. Мне пло'хо. Боли'т нога'. | Solo. Me encuentro mal. Me duele la pierna.
    B: Не волну'йтесь. Мы вызыва'ем ско'рую по'мощь. | No se preocupe. Llamamos a una ambulancia.
    B: Дверь откры'та? | ¿Está abierta la puerta?
    A: Нет, закры'та. Ключ есть у сосе'дки. | No, está cerrada. La vecina tiene llave.
    B: Хорошо', мы ей позвони'м. Остава'йтесь на ли'нии. | De acuerdo, la llamaremos. Manténgase a la escucha.
    A: Спаси'бо… Я жду. | Gracias… Espero.
    ? ¿Qué le ha pasado al señor? | Se ha caído | Ha visto a un ladrón | Se ha quedado sin luz
    ? ¿Quién tiene una llave? | La vecina | Su hijo | La policía`,
  // 8 · la clienta llama a la central: ha hecho saltar la alarma y no recuerda el código
  `
    # La clienta llama: ha olvidado el código
    @ Опера'тор, О'льга
    A: Охра'нная компа'ния, здра'вствуйте! | Empresa de seguridad, ¡buenos días!
    B: Здра'вствуйте! У меня' срабо'тала сигнализа'ция. Э'то я! | ¡Buenos días! Me ha saltado la alarma. ¡Soy yo!
    B: Я забы'ла код. Сире'на о'чень гро'мкая! | He olvidado el código. ¡La sirena suena muy fuerte!
    A: Не волну'йтесь. Как ва'ша фами'лия? | No se preocupe. ¿Cuál es su apellido?
    B: Моро'зова. О'льга Моро'зова. | Morózova. Olga Morózova.
    A: Назови'те, пожа'луйста, ко'довое сло'во. | Dígame la palabra clave, por favor.
    B: Ко'довое сло'во — «Балала'йка». | La palabra clave es «Balalaika».
    A: Спаси'бо, всё ве'рно. Мы отменя'ем трево'гу. | Gracias, todo correcto. Anulamos el aviso.
    B: Спаси'бо большо'е! А код? | ¡Muchas gracias! ¿Y el código?
    A: Мы вам перезвони'м и помо'жем. | Le volveremos a llamar y le ayudaremos.
    ? ¿Por qué llama la clienta? | Ha hecho saltar la alarma y no recuerda el código | Hay un ladrón en casa | Quiere una cita con el técnico
    ? ¿Recuerda la palabra clave? | Sí | No | Solo la mitad`,
];

export const ALARM = { units, book, calls };
