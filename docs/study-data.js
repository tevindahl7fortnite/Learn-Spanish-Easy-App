export const months = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export const weekdays = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
export const englishMonths = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const englishWeekdays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const alphabet = ['a', 'be', 'ce', 'de', 'e', 'efe', 'ge', 'hache', 'i', 'jota', 'ka', 'ele', 'eme', 'ene', 'eñe', 'o', 'pe', 'cu', 'erre', 'ese', 'te', 'u', 'uve', 'uve doble', 'equis', 'ye', 'zeta'];

const underThirty = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez', 'once', 'doce', 'trece', 'catorce', 'quince', 'dieciséis', 'diecisiete', 'dieciocho', 'diecinueve', 'veinte', 'veintiuno', 'veintidós', 'veintitrés', 'veinticuatro', 'veinticinco', 'veintiséis', 'veintisiete', 'veintiocho', 'veintinueve'];
const tens = ['', '', 'veinte', 'treinta', 'cuarenta', 'cincuenta', 'sesenta', 'setenta', 'ochenta', 'noventa'];
const hundreds = ['', 'ciento', 'doscientos', 'trescientos', 'cuatrocientos', 'quinientos', 'seiscientos', 'setecientos', 'ochocientos', 'novecientos'];
export const numberGroups = [
  ['Start here', Array.from({ length: 16 }, (_, index) => index)],
  ['The teens and twenties', Array.from({ length: 15 }, (_, index) => index + 16)],
  ['Tens to one hundred', [30, 40, 50, 60, 70, 80, 90, 100, 32, 58, 71, 96]],
  ['Hundreds and thousands', [101, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1980, 2026]]
];

export function numberInSpanish(n) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 999999) return '';
  if (n < 30) return underThirty[n];
  if (n < 100) {
    const remainder = n % 10;
    return tens[Math.floor(n / 10)] + (remainder ? ` y ${underThirty[remainder]}` : '');
  }
  if (n === 100) return 'cien';
  if (n < 1000) {
    const remainder = n % 100;
    return hundreds[Math.floor(n / 100)] + (remainder ? ` ${numberInSpanish(remainder)}` : '');
  }
  const thousands = Math.floor(n / 1000);
  const prefix = numberInSpanish(thousands).replace(/veintiuno$/, 'veintiún').replace(/uno$/, 'un');
  const remainder = n % 1000;
  return (thousands === 1 ? 'mil' : `${prefix} mil`) + (remainder ? ` ${numberInSpanish(remainder)}` : '');
}

export const wordTypes = {
  NOUN: ['Noun', 'sustantivo', 'Names a person, place, thing, or idea.', 'el libro', 'the book'],
  PROPN: ['Proper noun', 'nombre propio', 'Names one particular person, place, or organization.', 'México', 'Mexico'],
  VERB: ['Verb', 'verbo', 'Describes an action, state, or event. The form can show who acts and when.', 'hablo', 'I speak'],
  AUX: ['Helping or linking verb', 'verbo auxiliar o copulativo', 'Helps form a tense or links the subject to a description.', 'he hablado', 'I have spoken'],
  ADJ: ['Adjective', 'adjetivo', 'Describes a noun. It can change to agree with that noun.', 'la mesa roja', 'the red table'],
  ADV: ['Adverb', 'adverbio', 'Adds information like when, where, how, or how much.', 'habla despacio', 'speak slowly'],
  DET: ['Determiner', 'determinante', 'Goes with a noun and tells which one, whose, or how many. Articles are one kind.', 'esta caja', 'this box'],
  ARTICLE: ['Article', 'artículo', 'Goes with a noun. El, la, los and las can mean the. Un and una can mean a or an.', 'la farmacia', 'the pharmacy'],
  PRON: ['Pronoun', 'pronombre', 'Can refer to someone or something without repeating their name.', 'yo', 'I'],
  ADP: ['Preposition', 'preposición', 'Connects a word or phrase to the rest of the sentence.', 'en casa', 'at home'],
  CCONJ: ['Coordinating conjunction', 'conjunción coordinante', 'Connects ideas or words that can play a similar role.', 'té y café', 'tea and coffee'],
  SCONJ: ['Subordinating conjunction', 'conjunción subordinante', 'Introduces a clause that depends on another part of the sentence.', 'si puedes venir', 'if you can come'],
  NUM: ['Number', 'numeral', 'Expresses a number or quantity. Its job depends on how the sentence uses it.', 'dos sillas', 'two chairs'],
  INTJ: ['Interjection', 'interjección', 'Works on its own to greet someone or express a reaction.', '¡Hola!', 'Hello!'],
  PART: ['Particle', 'partícula', 'A short word that adds a grammatical meaning to the expression.', 'no', 'no']
};

export const subjects = ['yo', 'tú', 'él / ella / usted', 'nosotros / nosotras', 'vosotros / vosotras', 'ellos / ellas / ustedes'];
export const verbTables = [
  { title: 'Regular present', note: 'Use the present to say what happens now, what normally happens, or what is true. The yo form below means I speak, I eat, or I live.', verbs: ['hablar', 'comer', 'vivir'], forms: [['hablo','hablas','habla','hablamos','habláis','hablan'], ['como','comes','come','comemos','coméis','comen'], ['vivo','vives','vive','vivimos','vivís','viven']] },
  { title: 'Common irregular verbs', note: 'Ser and estar can mean to be. Ir means to go. Tener means to have.', verbs: ['ser','estar','ir','tener'], forms: [['soy','eres','es','somos','sois','son'], ['estoy','estás','está','estamos','estáis','están'], ['voy','vas','va','vamos','vais','van'], ['tengo','tienes','tiene','tenemos','tenéis','tienen']] },
  { title: 'Regular preterite', note: 'Use this past tense for completed events, such as Ayer hablé con Ana (Yesterday I spoke with Ana).', verbs: ['hablar','comer','vivir'], forms: [['hablé','hablaste','habló','hablamos','hablasteis','hablaron'], ['comí','comiste','comió','comimos','comisteis','comieron'], ['viví','viviste','vivió','vivimos','vivisteis','vivieron']] },
  { title: 'Regular imperfect', note: 'Use this past tense for background, descriptions, and former habits, such as Antes vivía cerca (I used to live nearby).', verbs: ['hablar','comer','vivir'], forms: [['hablaba','hablabas','hablaba','hablábamos','hablabais','hablaban'], ['comía','comías','comía','comíamos','comíais','comían'], ['vivía','vivías','vivía','vivíamos','vivíais','vivían']] },
  { title: 'Present subjunctive', note: 'Common triggers include wishes and many recommendations. Use Espero que hables (I hope you speak). Related lessons explain how and when the mood changes.', verbs: ['hablar','comer','vivir'], forms: [['hable','hables','hable','hablemos','habléis','hablen'], ['coma','comas','coma','comamos','comáis','coman'], ['viva','vivas','viva','vivamos','viváis','vivan']] }
];

export const studyWeeks = [
  { title: 'First words and asking for help', days: ['say-hello', 'sounds', 'introduce', 'slow-down', 'rx-language', 'review', 'checkpoint'], check: 'Greet a customer, ask them to repeat, and offer to get an interpreter. Then switch roles with a partner or say both parts out loud.' },
  { title: 'Letters, numbers, and prices', days: ['alphabet', 'number-zero-ten', 'number-eleven-thirty', 'number-tens', 'rx-price', 'numbers', 'checkpoint'], check: 'Say three fictional prices, including 15 and 50, and spell a made-up name. Ask a partner to read the prices back, or practice the number drill.' },
  { title: 'Months, weekdays, and dates', days: ['month-first', 'month-second', 'weekdays', 'date-builder', 'rx-date-readback', 'calendar', 'checkpoint'], check: 'Say today’s date, a future appointment date, and a fictional birthday. Write the three dates using the month name.' },
  { title: 'Build your own sentences', days: ['nouns-articles', 'adjective-agreement', 'verbs-start', 'where', 'rx-pickup', 'build', 'checkpoint'], check: 'Describe a place in three sentences, give one direction, then practice a pickup conversation with a fictional name and date.' }
];

export const weekMethods = {
  review: ['Review your phrases', '#review'], numbers: ['Listen for numbers', '#tools/numbers'], calendar: ['Practice days and months', '#tools/calendar'], build: ['Build a sentence', '#tools/build'], dictation: ['Write what you hear', '#tools/dictation'], checkpoint: ['Try it from memory', '']
};

export const skillChecks = {
  A1: 'Introduce yourself, say today’s date, and describe one object nearby. Write one of your sentences and read it out loud.',
  A2: 'Explain your routine and arrange an appointment. Change the time, explain why, and confirm the new time and day.',
  B1: 'Tell a short story about what you did this week. Explain what changed, then write a two-sentence version.',
  B2: 'Compare two plans. Give a reason in favor of each, acknowledge one drawback, and explain the plan you prefer.',
  C1: 'Listen to a short Spanish clip or read an article. Summarize its main point, attribute the evidence, and write one question.',
  C2: 'Compare two accounts of the same event. Explain what they agree on, where they differ, and what remains unclear.',
  Rx: 'Practice a fictional pickup. Ask one follow-up question, confirm the next step, and connect the patient with the pharmacist for a medication question.'
};

export const methodGuide = [
  ['Hear it', 'Play a phrase without reading. Listen again and echo its rhythm. Point out one word you recognized.'],
  ['Recall it', 'Look at the English prompt and say the Spanish before you flip a flashcard. Mark the phrases you still need.'],
  ['Take it apart', 'Open Word breakdown. Find the verb and one noun. Change one word to make a new sentence.'],
  ['Write and build', 'Use dictation for spelling and the sentence builder for word order. Then write a new line on your own.'],
  ['Use it', 'Answer a role-play out loud. Change one detail and answer again. In a safe practice conversation, ask a partner to surprise you.'],
  ['Make it part of your day', 'Read a Spanish notice, song title, or menu. Listen to different speakers and ask which words they use at home.']
];

export const drillTracks = {
  '0-30': [0, 1, 3, 5, 6, 7, 8, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 26, 30],
  '30-100': [30, 31, 37, 40, 42, 47, 50, 55, 60, 66, 70, 75, 80, 86, 90, 99, 100],
  'Hundreds and years': [100, 101, 120, 200, 500, 650, 700, 900, 1000, 1900, 1980, 1990, 2001, 2026]
};

export const writingPrompts = [
  ['Me llamo Ana.', 'My name is Ana.'], ['La farmacia abre temprano.', 'The pharmacy opens early.'],
  ['Mi cumpleaños es en febrero.', 'My birthday is in February.'], ['Tengo dos cajas grandes.', 'I have two large boxes.'],
  ['¿Tiene su tarjeta del seguro?', 'Do you have your insurance card?'], ['¿Dónde está la estación?', 'Where is the station?'],
  ['Ayer comí con mis amigos.', 'Yesterday I ate with my friends.'], ['Voy a estudiar mañana.', 'I am going to study tomorrow.'],
  ['Puede volver a las cuatro.', 'You can come back at four.'], ['Voy a buscar un intérprete.', 'I am going to get an interpreter.'],
  ['El jueves tenemos una reunión.', 'On Thursday we have a meeting.'], ['Espero que llegues bien.', 'I hope you arrive safely.'],
  ['Si tuviera tiempo, viajaría más.', 'If I had time, I would travel more.'], ['Mañana habremos recibido la respuesta.', 'By tomorrow we will have received the reply.']
];

export const readings = [
  ['A1', 'My neighborhood', 'Me llamo Elena. Vivo cerca del parque. Los sábados voy al mercado con mi mamá. Compramos fruta y volvemos a casa a las doce.', 'My name is Elena. I live near the park. On Saturdays I go to the market with my mom. We buy fruit and return home at twelve.', '¿Adónde va Elena los sábados?', 'Va al mercado con su mamá.'],
  ['A2', 'A change of plans', 'Mañana tengo una cita a las diez, pero el autobús llega a las diez y cuarto. Voy a llamar para pedir otra hora. Si no hay una cita más tarde, voy a pedirle a mi hermana que me lleve.', 'Tomorrow I have an appointment at ten, but the bus arrives at ten fifteen. I am going to call to ask for a different time. If there is no later appointment, I am going to ask my sister to take me.', '¿Por qué va a llamar la persona?', 'Porque el autobús llega después de la hora de la cita.'],
  ['B1', 'The keys', 'Cuando salí del trabajo, ya estaba oscuro. Iba a abrir el coche cuando me di cuenta de que había dejado las llaves dentro. Por suerte, mi compañera todavía estaba allí. Me dejó usar su teléfono y, al final, mi hermano me trajo la otra llave.', 'When I left work, it was already dark. I was about to open the car when I realized I had left the keys inside. Luckily, my coworker was still there. She let me use her phone and, in the end, my brother brought me the other key.', '¿Cómo consiguió abrir el coche?', 'Llamó con el teléfono de su compañera y su hermano le trajo la otra llave.'],
  ['B2', 'Two ways to extend library hours', 'La biblioteca quiere abrir más horas. Una propuesta es cerrar más tarde entre semana. La otra es abrir el domingo. Aunque abrir el domingo ayudaría a las familias, el personal ya trabaja seis días. Mientras no haya más presupuesto, preferiría probar con un cierre más tarde los jueves.', 'The library wants to open for more hours. One proposal is to close later on weekdays. The other is to open on Sunday. Although opening on Sunday would help families, the staff already works six days. While there is no additional budget, I would prefer to try closing later on Thursdays.', '¿Qué propone la última persona y por qué?', 'Propone cerrar más tarde los jueves porque el personal ya trabaja seis días y aún no hay más presupuesto.'],
  ['C1', 'A misleading headline', 'El primer titular anunciaba que el servicio se suspendería. Sin embargo, al leer el informe completo, quedaba claro que el cierre afectaba solo a una oficina y duraría dos días. La corrección apareció al día siguiente, cuando el primer mensaje ya circulaba ampliamente.', 'The first headline announced that the service would be suspended. However, reading the full report made it clear that the closure affected only one office and would last two days. The correction appeared the next day, when the first message was already circulating widely.', '¿Qué información importante omitía el titular?', 'Omitía que cerraría solo una oficina y que serían dos días.'],
  ['C2', 'What a measure can and cannot tell us', 'Los informes coinciden en que se redujo la espera media, aunque discrepan sobre la causa. El primer equipo atribuye la mejora al nuevo horario. El segundo observa que, durante el mismo período, disminuyó la demanda. A falta de datos comparables, sería aventurado atribuir todo el cambio a la medida.', 'The reports agree that the average wait fell, although they disagree about the cause. The first team attributes the improvement to the new schedule. The second observes that demand fell during the same period. With comparable data lacking, it would be premature to attribute all the change to the measure.', '¿En qué coinciden los informes y por qué es prudente la conclusión?', 'Coinciden en que bajó la espera media. Como también bajó la demanda y faltan datos comparables, la causa sigue abierta.'],
  ['Rx', 'A question at pickup', 'El cliente llegó a recoger una receta. Después de preguntar por el precio, señaló la etiqueta y dijo que no entendía las instrucciones. La técnica le dijo que iba a buscar a la farmacéutica y ofreció conectar a un intérprete.', 'The customer arrived to pick up a prescription. After asking about the price, they pointed to the label and said they did not understand the directions. The technician said she would get the pharmacist and offered to connect an interpreter.', '¿Qué hizo la técnica cuando el cliente preguntó por las instrucciones?', 'Dijo que iba a buscar a la farmacéutica y ofreció conectar a un intérprete.']
];
