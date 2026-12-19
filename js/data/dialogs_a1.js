// Diálogos a dos voces de las lecciones del segundo viaje (A1). Formato: ver course.js.
// A: voz de hombre · B: voz de mujer. Cada diálogo usa solo lo aprendido hasta esa lección.
export const DIALOGS_A1 = {
  sergiev: `
    # El primer día de clase
    @ Ива'н, Мари'я
    A: Приве'т! Меня' зову'т Ива'н. | ¡Hola! Me llamo Iván.
    B: Приве'т! Меня' зову'т Мари'я. | ¡Hola! Me llamo María.
    A: О'чень прия'тно. Ты из Росси'и? | Encantado. ¿Eres de Rusia?
    B: Нет, я из Испа'нии. Я студе'нтка. | No, soy de España. Soy estudiante.
    A: Я студе'нт. Как дела'? | Yo soy estudiante. ¿Qué tal?
    B: Хорошо', спаси'бо! Пока'! | ¡Bien, gracias! ¡Chao!
    ? ¿De dónde es María? | De España | De Rusia | No lo dice
    ? ¿Cómo se llama el chico? | Iván | Antón | Petróvich`,

  pereslavl: `
    # Mirando una foto
    @ Анто'н, Мари'я
    A: Мари'я, кто э'то? | María, ¿quién es?
    B: Э'то Ива'н. Он студе'нт. | Es Iván. Es estudiante.
    A: Что э'то? Э'то маши'на? | ¿Qué es esto? ¿Es un coche?
    B: Да, э'то моя' маши'на. | Sí, es mi coche.
    A: Э'то дом? | ¿Esto es una casa?
    B: Да, э'то мой дом. | Sí, es mi casa.
    ? ¿Quién es Iván? | Un estudiante | Un niño | Un médico
    ? ¿De quién es el coche? | De María | De Iván | De Antón`,

  rostov: `
    # La familia de Anna
    @ Ива'н, А'нна
    A: А'нна, э'то твоя' семья'? | Anna, ¿esta es tu familia?
    B: Да. Э'то моя' ма'ма. Она' врач. | Sí. Esta es mi madre. Es médica.
    A: У тебя' есть брат? | ¿Tienes un hermano?
    B: Нет, у меня' есть сестра'. | No, tengo una hermana.
    A: Кто э'то? Э'то твой муж? | ¿Quién es este? ¿Es tu marido?
    B: Нет, э'то мой друг Анто'н. | No, es mi amigo Antón.
    ? ¿Qué es la madre de Anna? | Médica | Profesora | Estudiante
    ? ¿Quién es Antón? | Un amigo de Anna | El marido de Anna | El hermano de Anna`,

  yaroslavl: `
    # En el mercado
    @ Ива'н, Мари'я
    B: Здра'вствуйте! Ско'лько сто'ит я'блоко? | ¡Buenos días! ¿Cuánto cuesta la manzana?
    A: Де'сять рубле'й. | Diez rublos.
    B: Ско'лько сто'ит кни'га? | ¿Cuánto cuesta el libro?
    A: Сто рубле'й. | Cien rublos.
    B: Хорошо'. Я'блоко, пожа'луйста. | Vale. La manzana, por favor.
    A: Пожа'луйста. Спаси'бо! | Aquí tiene. ¡Gracias!
    ? ¿Cuánto cuesta la manzana? | 10 rublos | 100 rublos | 20 rublos
    ? ¿Qué compra María? | La manzana | El libro | Nada`,

  kostroma: `
    # ¿Hablas ruso?
    @ Анто'н, Мари'я
    A: Мари'я, ты говори'шь по-ру'сски? | María, ¿hablas ruso?
    B: Да, немно'го. Я чита'ю по-ру'сски. | Sí, un poco. Leo en ruso.
    A: Ты хорошо' говори'шь! | ¡Hablas bien!
    B: Спаси'бо! Что ты де'лаешь? | ¡Gracias! ¿Qué haces?
    A: Я рабо'таю. Я врач. | Trabajo. Soy médico.
    B: Я не рабо'таю, я студе'нтка. | Yo no trabajo, soy estudiante.
    ? ¿Cuánto ruso habla María? | Un poco | Nada | Perfectamente
    ? ¿Qué es Antón? | Médico | Profesor | Estudiante`,

  ivanovo: `
    # ¿Dónde vives?
    @ Ива'н, Мари'я
    A: Мари'я, где ты живёшь? | María, ¿dónde vives?
    B: Я живу' в Мадри'де. Где ты живёшь? | Vivo en Madrid. ¿Dónde vives tú?
    A: Я живу' в Москве'. Мой брат живёт в Испа'нии. | Vivo en Moscú. Mi hermano vive en España.
    B: Где он рабо'тает? | ¿Dónde trabaja?
    A: Он рабо'тает в шко'ле. Он учи'тель. | Trabaja en una escuela. Es profesor.
    B: Моя' ма'ма рабо'тает в университе'те. | Mi madre trabaja en la universidad.
    ? ¿Dónde vive Iván? | En Moscú | En Madrid | En España
    ? ¿Dónde trabaja el hermano de Iván? | En una escuela | En una universidad | En un parque`,

  suzdal: `
    # Una casa nueva
    @ Анто'н, А'нна
    A: А'нна, э'то твой дом? | Anna, ¿esta es tu casa?
    B: Да, э'то мой но'вый дом. | Sí, es mi casa nueva.
    A: Како'й краси'вый дом! Он большо'й? | ¡Qué casa tan bonita! ¿Es grande?
    B: Нет, он ма'ленький. | No, es pequeña.
    A: Э'то твоя' маши'на? Она' но'вая? | ¿Este es tu coche? ¿Es nuevo?
    B: Нет, моя' маши'на ста'рая. Она' кра'сная. | No, mi coche es viejo. Es rojo.
    ? ¿Cómo es la casa de Anna? | Nueva y pequeña | Vieja y grande | Nueva y grande
    ? ¿De qué color es el coche? | Rojo | Azul | Blanco`,

  tver: `
    # En la cafetería
    @ Ива'н, А'нна
    B: Здра'вствуйте! Что вы хоти'те? | ¡Buenos días! ¿Qué quiere?
    A: Да'йте, пожа'луйста, суп. | Deme sopa, por favor.
    B: Вы хоти'те ры'бу? | ¿Quiere pescado?
    A: Нет, я не ем ры'бу. Я люблю' мя'со. | No, no como pescado. Me encanta la carne.
    B: Хорошо'. Вы хоти'те чай? | Muy bien. ¿Quiere té?
    A: Нет, ко'фе с молоко'м, пожа'луйста. | No, un café con leche, por favor.
    ? ¿Qué pide Iván para beber? | Café con leche | Té | Agua
    ? ¿Por qué no pide pescado? | Porque no come pescado | Porque es caro | Porque no hay`,

  novgorod: `
    # Perdone, ¿dónde está el museo?
    @ Анто'н, Мари'я
    B: Извини'те, где музе'й? | Perdone, ¿dónde está el museo?
    A: Музе'й там, нале'во. | El museo está allí, a la izquierda.
    B: Э'то далеко'? | ¿Está lejos?
    A: Нет, э'то бли'зко. Иди'те пря'мо. | No, está cerca. Siga recto.
    B: Спаси'бо! Где здесь метро'? | ¡Gracias! ¿Dónde hay un metro por aquí?
    A: Метро' напра'во. Э'то о'чень бли'зко. | El metro, a la derecha. Está muy cerca.
    ? ¿Dónde está el museo? | A la izquierda | A la derecha | Muy lejos
    ? ¿Qué más busca María? | El metro | Una farmacia | El hotel`,

  pskov: `
    # ¿Qué haces el sábado?
    @ Ива'н, А'нна
    A: А'нна, кото'рый час? | Anna, ¿qué hora es?
    B: Сейча'с пять часо'в. | Son las cinco.
    A: Что ты де'лаешь ве'чером? | ¿Qué haces esta tarde?
    B: Сего'дня ве'чером я рабо'таю. | Esta tarde trabajo.
    A: Что ты де'лаешь в суббо'ту? | ¿Qué haces el sábado?
    B: В суббо'ту я отдыха'ю. | El sábado descanso.
    A: Хорошо'! В суббо'ту мы смо'трим фильм. | ¡Bien! El sábado vemos una película.
    ? ¿Qué hora es? | Las cinco | Las dos | Las siete
    ? ¿Cuándo van a ver la película? | El sábado | Hoy por la tarde | El domingo`,

  peterhof: `
    # ¿Qué hiciste ayer?
    @ Анто'н, Мари'я
    A: Мари'я, что ты де'лала вчера'? | María, ¿qué hiciste ayer?
    B: Вчера' я была' в музе'е. Пото'м я гуля'ла. | Ayer estuve en el museo. Después paseé.
    A: Я был до'ма. Я смотре'л фильм. | Yo estuve en casa. Vi una película.
    B: Что ты бу'дешь де'лать за'втра? | ¿Qué vas a hacer mañana?
    A: За'втра я бу'ду рабо'тать. | Mañana trabajaré.
    B: Ве'чером я бу'ду гуля'ть в па'рке. | Por la tarde voy a pasear por el parque.
    ? ¿Dónde estuvo María ayer? | En el museo | En casa | En el teatro
    ? ¿Qué hará Antón mañana? | Trabajar | Pasear | Ver una película`,
};
