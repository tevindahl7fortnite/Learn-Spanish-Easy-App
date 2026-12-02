import { spanishAudio } from './spanish-audio.js';
import { dialogues } from './lesson-dialogues.js';
import { courses, everyday, lessons, pharmacy } from './curriculum.js';
import { alphabet, months, weekdays, englishMonths, englishWeekdays, numberGroups, numberInSpanish, wordTypes, verbTables, subjects, studyWeeks, weekMethods, skillChecks, methodGuide, drillTracks, writingPrompts, readings } from './study-data.js';

const symbols = {
  logo: '<path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.2-3.5A7.5 7.5 0 1 1 20 11.5Z"/><path d="M9 11.5h.01m3.5 0h.01m3.5 0h.01" stroke-width="2.7"/>',
  home: '<path d="m3 11 9-8 9 8v9a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  book: '<path d="M12 7a6 6 0 0 0-5-3H3v14h4a6 6 0 0 1 5 3 6 6 0 0 1 5-3h4V4h-4a6 6 0 0 0-5 3v14"/>',
  cards: '<rect x="7" y="6" width="13" height="15" rx="2"/><path d="m4 16-2-12a1 1 0 0 1 1-1l11-1M11 11h5m-5 4h4"/>',
  chart: '<path d="M4 20h16M6 16v-4m6 4V5m6 11V8"/>',
  fire: '<path d="M12 22c4 0 7-3 7-7 0-3-2-6-4-8 0 3-2 4-2 4 0-4-2-7-4-9 0 4-4 8-4 13 0 4 3 7 7 7Z"/><path d="M12 22c2 0 3-1.5 3-3 0-1.6-1.4-3.2-3-4.5-1.5 1.3-3 2.8-3 4.5 0 1.5 1 3 3 3Z"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  play: '<path d="M9 5v14l11-7z" fill="currentColor" stroke="none"/>',
  kit: '<rect x="3" y="7" width="18" height="14" rx="3"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2m-4 4v6m-3-3h6"/>',
  talk: '<path d="M20 4H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h3v3l5-3h8a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1Z"/><path d="M8 11h8"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  volume: '<path d="M4 9h4l5-4v14l-5-4H4zM16 9a4 4 0 0 1 0 6m2-9a8 8 0 0 1 0 12"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sparkle: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10Z"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 4h2m4 0h2m-8 3h2"/>',
  tools: '<path d="M5 19 16 8l3 3L8 22l-3-3ZM13 11l3 3m-7-8V2m-2 2h4m8 17v-4m-2 2h4M19 6V2m-2 2h4"/>'
};

const icon = name => `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${symbols[name]}</svg>`;
const escape = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const spanish = text => `<span lang="es">${escape(text)}</span>`;
const storageKey = 'habla.progress.v1';
const app = document.querySelector('#app');
const emptyState = () => ({ completed: {}, activity: {}, cards: {}, drafts: {}, drills: {}, plan: {}, active: null, voice: '', motionOff: false });
const reviewIntervals = [1, 3, 7, 14, 30];
const states = ['Learn', 'Practice', 'Use it'];
let state = readState();
let quiz = null;
let review = null;
let toastTimer;
let playback;
let playingButton;
let celebrationId;
let drill = null;
let wordLabelRequest;
let pendingText = false;

function readState() {
  const initial = emptyState();
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || typeof saved !== 'object') return initial;
    for (const key of ['completed', 'activity', 'cards', 'drafts', 'drills', 'plan']) {
      if (saved[key] && typeof saved[key] === 'object' && !Array.isArray(saved[key])) initial[key] = saved[key];
    }
    if (typeof saved.voice === 'string') initial.voice = saved.voice;
    initial.motionOff = saved.motionOff === true;
    if (lessons.some(lesson => lesson.id === saved.active?.id) && [0, 1, 2].includes(saved.active.step)) initial.active = saved.active;
  } catch { /* A temporary or restricted browser can still run lessons. */ }
  return initial;
}

function save() {
  if (state.active) state.drafts[state.active.id] = state.active;
  try { localStorage.setItem(storageKey, JSON.stringify(state)); pendingText = false; }
  catch { showToast('This browser could not save your progress. You can keep practicing in this session.'); }
}

function dateKey(date = new Date()) {
  const parts = [date.getFullYear(), date.getMonth() + 1, date.getDate()];
  return parts.map(part => String(part).padStart(2, '0')).join('-');
}

function daysFromNow(amount) {
  const result = new Date();
  result.setDate(result.getDate() + amount);
  return result;
}

function markActivity(kind) {
  const date = dateKey();
  state.activity[date] ||= { lessons: 0, reviews: 0 };
  state.activity[date][kind] = (state.activity[date][kind] || 0) + 1;
}

function streak() {
  let offset = state.activity[dateKey()] ? 0 : -1;
  let total = 0;
  while (state.activity[dateKey(daysFromNow(offset))]) { total++; offset--; }
  return total;
}

const lessonById = new Map(lessons.map(lesson => [lesson.id, lesson]));
const countCompleted = course => course.lessons.filter(lesson => state.completed[lesson.id]).length;
const allCards = () => Object.entries(state.cards).flatMap(([id, status]) => {
  const [lessonId, index] = id.split(':');
  const lesson = lessonById.get(lessonId);
  return lesson?.pairs[index] && status?.due ? [{ id, lesson, pair: lesson.pairs[index], ...status }] : [];
});
const dueCards = (cards = allCards()) => cards.filter(card => card.due <= dateKey()).sort((a, b) => a.due.localeCompare(b.due));
const levelUrl = level => `#courses/${level}`;
const lessonUrl = lesson => `#lesson/${lesson.id}`;
const textButton = (label, action, mode = 'primary') => `<button type="button" class="button ${mode}" data-action="${action}">${label}</button>`;
const actionLink = (label, url, mode = 'primary') => `<a class="button ${mode}" href="${url}">${label}</a>`;
const tile = (image, theme) => `<span class="tile-icon ${theme}">${icon(image)}</span>`;
const buddy = mood => `<div class="buddy ${mood}" aria-hidden="true"><span class="buddy-face"><i></i><i></i><b></b></span></div>`;
const confetti = () => `<div class="confetti" aria-hidden="true">${Array.from({ length: 12 }, (_, index) => {
  const angle = (index * 30 + 15) * Math.PI / 180;
  const distance = 76 + index % 3 * 19;
  return `<i style="--x:${Math.round(Math.cos(angle) * distance)}px;--y:${Math.round(Math.sin(angle) * distance)}px;--spin:${135 + index * 61}deg;--color:${['#7354de', '#ed9d2a', '#28a86a', '#e36298'][index % 4]}"></i>`;
}).join('')}</div>`;

function navigation(active) {
  return [['home', 'Today', 'home'], ['courses', 'Lessons', 'book'], ['tools', 'Tools', 'tools'], ['review', 'Review', 'cards'], ['progress', 'Progress', 'chart']]
    .map(([id, label, image]) => `<a class="nav-link" href="#${id}"${active === id ? ' aria-current="page"' : ''}>${icon(image)}${label}</a>`).join('');
}

let headerKey;
function chrome(active) {
  const days = streak();
  const key = active + days;
  if (headerKey === key) return;
  headerKey = key;
  document.querySelector('#header').innerHTML = `<div class="header-inner">
    <a class="brand" href="#home" aria-label="Habla home"><span class="brand-mark">${icon('logo')}</span>Habla</a>
    <nav class="desktop-nav" aria-label="Main navigation">${navigation(active)}</nav>
    <a class="streak" href="#progress" aria-label="${days ? `${days} day streak, view progress` : 'View your progress'}">${icon(days ? 'fire' : 'chart')}${days ? `${days} day${days === 1 ? '' : 's'}` : 'My progress'}</a>
  </div>`;
  document.querySelector('#mobile-nav').innerHTML = navigation(active);
}

function quickCard(url, image, theme, title, description) {
  return `<a class="card quick-card" href="${url}">${tile(image, theme)}<strong>${title}</strong><p class="muted">${description}</p></a>`;
}

function homePractice(today) {
  const inProgress = lessonById.get(state.active?.step ? state.active.id : '');
  if (inProgress && !today.done) {
    return {
      title: inProgress.title, detail: inProgress.goal, label: 'Keep going', url: lessonUrl(inProgress),
      status: inProgress.id === today.task.id ? '' : 'Continue your lesson'
    };
  }
  const task = today.task;
  if (today.done) {
    return { title: 'You did it today!', detail: 'Your next practice will be ready tomorrow.', label: 'See your plan', url: '#plan' };
  }
  if (task.lesson) {
    return { title: task.title, detail: task.detail, label: state.drafts[task.id]?.step ? 'Keep going' : 'Start learning', url: task.url };
  }
  if (task.id === 'checkpoint') {
    return { title: task.title, detail: 'Say a few phrases out loud to see what you remember.', label: 'Open the checkpoint', url: '#plan' };
  }
  return { title: task.title, detail: 'Take a few minutes to practice what you’ve learned.', label: 'Start practice', url: task.url };
}

function dashboard() {
  const today = todaysPlan();
  const practice = homePractice(today);
  const due = dueCards().length;
  return `<div class="page today-page">
    <section class="today-hero" aria-labelledby="today-greeting">
      <div class="today-art">
        <img src="sofia.webp" width="1000" height="500" alt="" fetchpriority="high">
        <span class="today-sparkle" aria-hidden="true">${icon('sparkle')}</span>
      </div>
      <div class="today-copy">
        <h1 id="today-greeting"><span lang="es">¡Hola!</span> I’m Sofía.</h1>
        <div class="today-time">${icon(today.done ? 'check' : 'clock')} ${today.done ? 'Practice complete' : practice.status || 'Today’s practice · 10 min'}</div>
        <h2>${escape(practice.title)}</h2>
        <p>${escape(practice.detail)}</p>
        <div class="today-actions">
          ${actionLink(`${icon(today.done ? 'calendar' : 'play')}${practice.label}`, practice.url)}
          ${!today.done && practice.url !== '#plan' ? '<a class="text-link" href="#plan">Open today’s plan</a>' : ''}
        </div>
      </div>
    </section>
    <section class="block today-shortcuts" aria-labelledby="quick-practice">
      <div class="block-title"><h2 id="quick-practice">What else would you like to practice?</h2></div>
      <div class="quick-grid">
        ${quickCard(levelUrl('Rx'), 'kit', 'mint', 'Pharmacy Spanish', 'Practice for the counter')}
        ${quickCard('#review', 'cards', 'purple', 'Flashcards', due ? `${due} ready to review` : 'See what you remember')}
        ${quickCard('#phrases', 'talk', 'peach', 'Phrasebook', 'Look up a work phrase')}
      </div>
    </section>
  </div>`;
}

function pageHeading(title, description) {
  return `<div class="page-heading"><h1>${title}</h1><p class="muted">${description}</p></div>`;
}

const starterLength = studyWeeks.reduce((total, week) => total + week.days.length, 0);

function planTask(id) {
  const item = lessons.find(lesson => lesson.id === id);
  if (item) return { id, title: item.title, url: lessonUrl(item), detail: item.goal, lesson: true };
  const [title, url] = weekMethods[id];
  return { id, title, url };
}

function todaysPlan() {
  const saved = state.plan[dateKey()];
  const number = Object.keys(state.plan).length + (saved ? 0 : 1);
  const weekNumber = Math.floor((number - 1) / 7);
  const day = (number - 1) % 7;
  const week = studyWeeks[weekNumber];
  const isEligible = lesson => !state.completed[lesson.id] || state.completed[lesson.id].date === dateKey();
  const upcomingEveryday = everyday.flatMap(course => course.lessons).find(isEligible);
  const upcomingPharmacy = pharmacy.lessons.find(isEligible);
  const laterLesson = (day === 4 && upcomingPharmacy) || upcomingEveryday || upcomingPharmacy;
  const laterTask = day === 6 ? 'checkpoint' : day === 5 ? (weekNumber % 2 ? 'review' : 'dictation') : laterLesson?.id || 'review';
  return { done: Boolean(saved), number, weekNumber, day, task: planTask(saved || week?.days[day] || laterTask), check: week?.check || skillChecks[(upcomingEveryday || upcomingPharmacy)?.level || 'C2'] };
}

function planPage() {
  const today = todaysPlan();
  const task = today.task;
  const canFinish = !task.lesson || state.completed[task.id];
  const recording = !today.done && canFinish ? textButton('Mark today complete', 'mark-plan') : '';
  const start = !today.done && task.url ? actionLink(task.lesson && canFinish ? 'Revisit lesson' : task.lesson ? 'Open lesson' : 'Start practice', task.url, recording ? 'secondary' : 'primary') : '';
  return `<div class="page content-width">${pageHeading('Your daily plan', 'Set aside 10 minutes. Each new practice day picks up where you left off.')}
    <section class="card plan-today" aria-labelledby="plan-heading"><div class="prompt-head"><div><div class="eyebrow">Week ${today.weekNumber + 1} · Day ${today.number}</div><h2 id="plan-heading">${today.done ? 'Done for today' : task.title}</h2></div>${buddy(today.done ? 'cheering' : 'curious')}</div>
      ${today.done ? '<p class="muted">You logged today’s session. Your next task will be ready here tomorrow.</p>' : `<p>${task.id === 'checkpoint' ? today.check : task.detail || 'Practice in short rounds. Say the answer out loud before you check it.'}</p>
      ${task.lesson ? '<ol class="plan-routine"><li><strong>2 minutes</strong><span>Recall one phrase from memory.</span></li><li><strong>6 minutes</strong><span>Listen, break down the words, and take the quiz.</span></li><li><strong>2 minutes</strong><span>Say an answer out loud and write one line.</span></li></ol>' : '<ol class="plan-routine"><li><strong>2 minutes</strong><span>Recall two recent phrases.</span></li><li><strong>6 minutes</strong><span>Practice the activity above.</span></li><li><strong>2 minutes</strong><span>Repeat the trickiest part without looking.</span></li></ol>'}
      <div class="session-actions">${start}${recording}</div>`}
    </section>
    <section class="block" aria-labelledby="first-weeks"><div class="block-title"><h2 id="first-weeks">Your first four weeks</h2></div>
      <div class="study-stack">${studyWeeks.map((week, weekIndex) => `<details class="card plan-week"${weekIndex === today.weekNumber ? ' open' : ''}><summary><span class="level-chip ${['mint','purple','peach','blue'][weekIndex]}">${weekIndex + 1}</span><span><strong>${week.title}</strong><small>Five lessons, one practice day, one checkpoint</small></span></summary><ol start="${weekIndex * 7 + 1}">${week.days.map(id => {
        const lesson = planTask(id);
        return `<li>${lesson.url ? `<a href="${lesson.url}">${lesson.title}</a>` : lesson.title}</li>`;
      }).join('')}</ol></details>`).join('')}</div>
    </section>
    <section class="card section-gap"><h2>After day ${starterLength}</h2><p class="muted">Habla keeps serving the next unfinished lesson in your everyday courses and mixes in pharmacy practice. Every week includes a review or dictation day and a speaking checkpoint.</p><a class="text-link" href="#tools/reading">Try a reading at your level</a></section>
  </div>`;
}

const safetyNote = 'Practice with fictional details. For dosage, interactions, or which medicine to use, connect the patient with the pharmacist and use your pharmacy’s approved interpreter service as needed.';

function coursePage(level) {
  const selected = courses.find(item => item.level.toLowerCase() === level?.toLowerCase()) || everyday[0];
  const work = selected === pharmacy;
  return `<div class="page content-width">
    ${pageHeading('Courses', 'Pick a 10-minute lesson. Start with A1 if you’re new to Spanish, or jump straight to pharmacy practice.')}
    <label class="field-label" for="course-search">Search all lessons</label>
    <input class="search-input" id="course-search" type="search" placeholder="Try dates, insurance, or seguro" autocomplete="off">
    <div id="course-matches" hidden></div><div id="course-browse">
    <nav class="tabs" aria-label="Course levels">${courses.map(item => `<a class="tab" href="${levelUrl(item.level)}"${item === selected ? ' aria-current="page"' : ''}>${item === pharmacy ? 'Pharmacy' : item.level}</a>`).join('')}</nav>
    <div class="unit-heading"><span class="level-chip ${selected.theme}">${selected.level}</span><div><h2>${selected.name}</h2><p class="muted">${selected.description}</p></div></div>
    ${work ? `<p class="notice">${safetyNote}</p>` : ''}
    <ol class="lesson-list">${selected.lessons.map((lesson, index) => `<li><a class="card lesson-link" href="${lessonUrl(lesson)}">
      <span class="tile-icon ${selected.theme}">${state.completed[lesson.id] ? icon('check') : index + 1}</span>
      <span class="lesson-detail"><strong>${lesson.title}</strong><small class="muted">${lesson.goal}</small></span>
      <span class="lesson-state">${state.drafts[lesson.id]?.step ? 'Resume' : state.completed[lesson.id] ? 'Done' : '10 min'}</span>
    </a></li>`).join('')}</ol></div>
  </div>`;
}

function meter(value, total, label) {
  return `<div class="meter" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${value}"><div style="width:${value / total * 100}%;--from:${value ? (value - 1) / value : 0}"></div></div>`;
}

function sound(text, label = 'Play Spanish audio') {
  return `<button type="button" class="sound" data-speak="${escape(text)}" aria-label="${label}" title="${label}">${icon('volume')}<span class="sound-wave" aria-hidden="true"><i></i><i></i><i></i></span></button>`;
}

function soundControls(text, { label = 'Play audio', preview = false } = {}) {
  const playback = `data-speak="${escape(text)}"${preview ? ' data-voice-preview' : ''}`;
  return `<div class="audio-actions">
    <button type="button" class="button secondary" ${playback}>${icon('volume')} ${label}</button>
    <button type="button" class="button ghost" ${playback} data-slow>Play slowly</button>
  </div>`;
}

function phrase(pair) {
  return `<div class="phrase-shell"><div class="phrase"><div><strong>${spanish(pair[0])}</strong><small>${escape(pair[1])}</small></div>${sound(pair[0])}</div>
    <details class="word-details" data-phrase="${escape(pair[0])}"><summary>Word breakdown</summary><div class="word-content" aria-live="polite">Loading word notes…</div></details></div>`;
}

function describeForm(code, morphology) {
  const [form, mood, tense, person, number, gender] = morphology.split('|');
  if (code === 'VERB' || code === 'AUX') {
    if (form === 'Inf') return 'Infinitive (dictionary form)';
    if (form === 'Ger') return 'Gerund (often used for an action in progress)';
    if (form === 'Part') return 'Participle (used in compound tenses or like a description)';
    const tenseName = { Pres: 'present', Past: 'preterite', Imp: 'imperfect', Fut: 'future' }[tense];
    const moodName = { Ind: 'indicative', Sub: 'subjunctive', Imp: 'command', Cnd: 'conditional' }[mood];
    const people = number === 'Plur' ? { 1: 'nosotros / nosotras', 2: 'vosotros / vosotras', 3: 'ellos / ellas / ustedes' } : { 1: 'yo', 2: 'tú / vos', 3: 'él / ella / usted' };
    return [moodName === 'command' || moodName === 'conditional' ? moodName : [tenseName, moodName].filter(Boolean).join(' '), people[person]].filter(Boolean).join(' · ');
  }
  if (!['NOUN', 'ADJ', 'ARTICLE', 'DET'].includes(code)) return '';
  return [gender === 'Masc' ? 'masculine' : gender === 'Fem' ? 'feminine' : '', number === 'Plur' ? 'plural' : number === 'Sing' ? 'singular' : ''].filter(Boolean).join(' · ');
}

function wordExplanation([word, lemma, code, morphology], teachingGlosses) {
  const wordType = wordTypes[code];
  const gloss = teachingGlosses[word.toLowerCase()] || teachingGlosses[lemma];
  const form = describeForm(code, morphology);
  return `<div class="word-meta"><strong>${spanish(word)}</strong>${wordType ? `<span>${wordType[0]}</span>` : ''}${form ? `<small>${escape(form)}</small>` : ''}</div>
    ${lemma && lemma !== word.toLowerCase() ? `<p class="word-lemma">Dictionary form ${spanish(lemma)}</p>` : ''}
    ${gloss ? `<p><strong>${escape(gloss[0])}</strong> · ${escape(gloss[1])}</p>` : wordType ? `<p>${wordType[2]}</p>` : '<p>Read the phrase above to see how this word is used.</p>'}`;
}

async function openWordDetails(details) {
  const content = details.querySelector('.word-content');
  if (content.querySelector('.word-tokens')) return;
  try {
    wordLabelRequest ||= Promise.all([import('./word-labels.js'), import('./word-notes.js')]).then(([labels, notes]) => ({ ...labels, ...notes }));
    const { wordLabels, sentenceNotes, teachingGlosses } = await wordLabelRequest;
    const key = details.dataset.phrase;
    const words = wordLabels[key];
    if (!words?.length) { content.textContent = 'Word notes are not available for this phrase yet.'; return; }
    content.innerHTML = `<div class="word-tokens" aria-label="Choose a word">${words.map(([word], index) => `<button type="button" data-word-index="${index}" aria-pressed="${index === 0}">${spanish(word)}</button>`).join('')}</div>
      <div class="word-explanation" aria-live="polite">${wordExplanation(words[0], teachingGlosses)}</div>${sentenceNotes[key] ? `<p class="sentence-note">${escape(sentenceNotes[key])}</p>` : ''}`;
  } catch { wordLabelRequest = null; content.textContent = 'Word notes could not load. Reopen this section to try again.'; }
}

function learnPanel(lesson) {
  const dialogue = dialogues[lesson.id];
  return `<div class="eyebrow">About 4 minutes</div>
    <h1>${lesson.title}</h1><p class="muted">${lesson.goal}</p>
    <div class="coach-tip">
      <div class="coach-portrait" aria-hidden="true"></div>
      <div><h2>Say it with me</h2><p>Tap the speaker. Then say the phrase out loud.</p></div>
    </div>
    <div class="phrases">${lesson.pairs.map(phrase).join('')}</div>
    <details class="lesson-tip"><summary class="text-link">Sofía’s lesson tip</summary><p class="lesson-note">${escape(lesson.note)}</p></details>
    ${dialogue ? `<details class="section-gap"><summary class="text-link">${lesson.level === 'C1' || lesson.level === 'C2' ? 'Read a longer example' : 'Hear a short conversation'}</summary><div class="phrases">${dialogue.map(phrase).join('')}</div></details>` : ''}
    <div class="session-actions">${textButton('Start practice', 'lesson-practice')}</div>`;
}

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

function newQuiz(lesson) {
  const [first, second, third, fourth] = shuffle(lesson.pairs);
  const question = (type, pair) => ({ type, pair, options: shuffle(lesson.pairs) });
  return { index: 0, choice: null, answer: null, showTranscript: false, questions: [
    question('read', first), question('listen', second), question('translate', third), question('write', fourth)
  ] };
}

function practicePanel(lesson) {
  quiz ||= state.active.quiz || newQuiz(lesson);
  const question = quiz.questions[quiz.index];
  const [es, en] = question.pair;
  const result = quiz.answer;
  const translate = question.type === 'translate';
  const write = question.type === 'write';
  const listen = question.type === 'listen';
  const title = ({ read: 'What does this mean?', listen: 'What did you hear?', translate: 'How do you say it?', write: 'Write it in Spanish' })[question.type];
  const prompt = write || translate ? escape(en) : spanish(es);
  const encouragement = ['¡Muy bien!', '¡Eso es!', '¡Exacto!', '¡Así se hace!'];
  return `<div class="prompt-head"><div><div class="eyebrow">Practice · ${quiz.index + 1} of ${quiz.questions.length}</div><h1>${title}</h1></div>${buddy(listen ? 'listening' : 'curious')}</div>
    ${listen ? `<p class="muted">Listen first. Pick the English meaning.</p>${soundControls(es)}
      ${quiz.showTranscript ? `<p class="prompt">${spanish(es)}</p>` : textButton('Show Spanish text', 'show-transcript', 'ghost')}` : `<p class="prompt">${prompt}</p>`}
    ${write ? `<form id="answer-form" autocomplete="off"><label class="field-label" for="answer">Your answer</label>
      <input class="answer-input" id="answer" name="answer" lang="es" autocapitalize="off" spellcheck="false" value="${escape(result ? result.typed : quiz.typed || '')}" ${result ? 'readonly' : ''}>
      ${result ? '' : accentKeys('answer')}
      ${result ? '' : `<div class="session-actions">${textButton('Show me', 'skip-answer', 'ghost')}<button type="submit" class="button primary">Check answer</button></div>`}</form>` : `<div class="choices">${question.options.map((pair, index) => {
      const status = !result ? '' : pair[0] === es ? 'answer-right' : quiz.choice === index ? 'answer-wrong' : '';
      return `<button type="button" class="choice ${status}" data-choice="${index}" ${result ? 'disabled' : ''}>${translate ? spanish(pair[0]) : escape(pair[1])}</button>`;
    }).join('')}</div>`}
    ${result ? `<div class="feedback${result.correct ? '' : ' try'}" role="status" tabindex="-1">${buddy(result.correct ? 'cheering' : 'encouraging')}<div><strong>${result.correct ? `<span lang="es">${encouragement[quiz.index]}</span>` : result.typed || quiz.choice !== null ? 'Almost. Say this one out loud.' : 'Here’s how you say it.'}</strong><p>${spanish(es)} · ${escape(en)}</p>${result.accentHint ? accentFeedback(result.typed, es) : ''}</div>${sound(es, 'Play the answer')}</div>
      <div class="session-actions">${textButton(quiz.index + 1 === quiz.questions.length ? 'Use it in a scenario' : 'Next question', 'next-question')}</div>` : ''}`;
}

function usePanel(lesson) {
  return `<div class="prompt-head"><div><div class="eyebrow">Use it · about 2 minutes</div><h1>Say it yourself</h1></div>${buddy('curious')}</div>
    ${lesson.cue ? `<div class="roleplay-cue"><div><div class="eyebrow">You hear</div><strong>${spanish(lesson.cue[0])}</strong><details><summary>Show meaning</summary><p class="muted">${escape(lesson.cue[1])}</p></details></div>${sound(lesson.cue[0], 'Play the other speaker')}</div>` : ''}
    <p class="prompt">${escape(lesson.prompt)}</p>
    <p class="muted">Say your answer out loud or write it down. Then compare it with the example.</p>
    <details class="section-gap"><summary class="text-link">Reveal an example answer</summary><div class="phrase"><strong>${spanish(lesson.sample)}</strong>${sound(lesson.sample)}</div></details>
    <div class="session-actions">${textButton('Finish lesson', 'finish-lesson')}</div>`;
}

function lessonPage(lesson) {
  if (state.active?.id !== lesson.id) {
    state.active = state.drafts[lesson.id] || { id: lesson.id, step: 0 };
    quiz = null;
    save();
  }
  const step = state.active.step;
  return `<div class="page lesson-page">
    <div class="lesson-top"><a class="back" href="${levelUrl(lesson.level)}">${icon('back')} Save and exit</a>
      <ol class="lesson-steps" aria-label="Lesson steps">${states.map((label, index) => `<li${step === index ? ' aria-current="step"' : ''}><span aria-hidden="true">${index < step ? icon('check') : index + 1}</span>${label}</li>`).join('')}</ol>
    </div>
    <section class="card session">${[learnPanel, practicePanel, usePanel][step](lesson)}</section>
  </div>`;
}

function logPlannedTask(id) {
  const today = todaysPlan();
  if (!today.done && today.task.id === id) {
    state.plan[dateKey()] = id;
    markActivity('plan');
  }
}

function finishLesson(lesson) {
  logPlannedTask(lesson.id);
  state.completed[lesson.id] ||= { date: dateKey() };
  markActivity('lessons');
  lesson.pairs.forEach(([phraseText], index) => {
    const key = `${lesson.id}:${index}`;
    if (state.active.missed?.includes(phraseText)) state.cards[key] = { stage: 0, due: dateKey() };
    else state.cards[key] ||= { stage: 0, due: dateKey(daysFromNow(1)) };
  });
  state.active = null;
  delete state.drafts[lesson.id];
  save();
  celebrationId = lesson.id;
  location.hash = `#done/${lesson.id}`;
}

function donePage(lesson) {
  if (!state.completed[lesson.id]) return lessonPage(lesson);
  const course = courses.find(item => item.level === lesson.level);
  const next = course.lessons[course.lessons.indexOf(lesson) + 1];
  const today = todaysPlan();
  const isPlanned = today.done && today.task.id === lesson.id;
  return `<div class="page lesson-page"><section class="card session result">
    <div class="celebration">${celebrationId === lesson.id ? confetti() : ''}${buddy('victory')}</div><div class="eyebrow">${escape(lesson.title)}</div><h1><span lang="es">¡Muy bien!</span> You finished!</h1>
    <p class="muted">I saved these phrases for you in Flashcards. Come back anytime to practice them.</p>
    <div class="session-actions">${actionLink('Back to Today', '#home', 'secondary')}${isPlanned ? actionLink('View completed plan', '#plan') : next ? actionLink('Next lesson', lessonUrl(next)) : actionLink('See courses', '#courses')}</div>
  </section></div>`;
}

function reviewPage() {
  if (!review) {
    const known = allCards();
    const due = dueCards(known);
    return `<div class="page content-width">
    ${pageHeading('Flashcard review', 'Say the Spanish phrase from memory. Then flip the card and check yourself.')}
    <section class="card empty-card"><h2>${due.length ? `${due.length} ${due.length === 1 ? 'card' : 'cards'} ready` : known.length ? 'You’re caught up' : 'Learn your first phrases'}</h2>
    <p class="muted">${due.length ? 'Spend a few minutes with today’s cards.' : known.length ? 'You can still practice the phrases from your completed lessons.' : 'Finish a lesson to add its phrases to your review deck.'}</p>
    <div class="session-actions">${due.length ? textButton('Start review', 'start-due') : known.length ? textButton('Practice learned phrases', 'start-extra') : actionLink('Start first lesson', lessonUrl(lessons[0]))}</div></section>
  </div>`;
  }
  const card = review.cards[review.index];
  if (!card) return `<div class="page lesson-page"><section class="card session result">
    ${tile('check', 'mint')}<h1>Review complete</h1><p class="muted">You practiced ${review.cards.length} ${review.cards.length === 1 ? 'phrase' : 'phrases'}.</p>
    <div class="session-actions">${textButton('Back to review', 'end-review', 'secondary')}${actionLink('Back to Today', '#home')}</div>
  </section></div>`;
  return `<div class="page lesson-page"><div class="lesson-top">${textButton(`${icon('close')} Exit review`, 'end-review', 'ghost')}<span class="eyebrow">Card ${review.index + 1} of ${review.cards.length}</span>${meter(review.index + 1, review.cards.length, 'Review cards')}</div>
    <section class="card session flashcard${review.flipped ? ' flashcard-revealed' : ''}"><div class="prompt-head"><div><div class="eyebrow">Say it in Spanish</div><h1>${escape(card.pair[1])}</h1></div>${buddy(review.flipped ? 'cheering' : 'curious')}</div>
    ${review.flipped ? `<p class="review-word" tabindex="-1">${spanish(card.pair[0])}</p>${sound(card.pair[0], 'Play answer')}<div class="session-actions">${textButton('Still learning', 'review-again', 'secondary')}${textButton('I knew it', 'review-known')}</div>` : `<div class="session-actions">${textButton('Reveal answer', 'reveal-card')}</div>`}
    </section></div>`;
}

function rateCard(known) {
  const card = review.cards[review.index];
  if (review.scheduled || !known) {
    const stage = known ? Math.min((Number(card.stage) || 0) + 1, reviewIntervals.length - 1) : 0;
    state.cards[card.id] = { stage, due: dateKey(daysFromNow(known ? reviewIntervals[stage] : 1)) };
  }
  if (review.index === 0) markActivity('reviews');
  if (review.index + 1 === review.cards.length) logPlannedTask('review');
  save();
  review.index++;
  review.flipped = false;
  render(true);
}

function matches(text) {
  return text.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
}

const normalizedSpelling = text => text.toLowerCase().normalize('NFC').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
const withoutAcute = text => normalizedSpelling(text).normalize('NFD').replace(/\u0301/g, '').normalize('NFC');

function accentFeedback(typed, expected) {
  const answer = normalizedSpelling(typed).split(' ');
  const model = normalizedSpelling(expected).split(' ');
  if (withoutAcute(typed) !== withoutAcute(expected)) return '';
  const changes = model.flatMap((word, index) => word === answer[index] ? [] : [`${spanish(answer[index])} → ${spanish(word)}`]);
  return changes.length ? `<p>Accent practice: ${changes.join(', ')}.</p>` : '';
}

function phraseResults(query = '') {
  const search = matches(query);
  if (!search) return pharmacy.lessons.map(lesson => `<details class="card grammar-card phrase-topic" data-topic="${lesson.id}"><summary><strong>${lesson.title}</strong></summary><div class="phrases"></div></details>`).join('');
  const result = pharmacy.lessons.map(lesson => ({ lesson, pairs: lesson.pairs.filter(pair => !search || matches(`${lesson.title} ${pair.join(' ')}`).includes(search)) })).filter(item => item.pairs.length);
  return result.length ? result.map(({ lesson, pairs }) => `<section class="section-gap"><div class="block-title"><h2>${lesson.title}</h2></div><div class="phrases">${pairs.map(phrase).join('')}</div></section>`).join('') : `<p class="notice" role="status">No phrases match your search.</p>`;
}

function phrasebook() {
  return `<div class="page content-width">${pageHeading('Pharmacy phrasebook', 'Search in English or Spanish. Tap the speaker to hear a phrase.')}
    <p class="notice">${safetyNote}</p><label for="phrase-search" class="field-label">Find a phrase</label>
    <input class="search-input" id="phrase-search" type="search" placeholder="Try insurance or seguro" autocomplete="off">
    <div id="phrase-results" class="study-stack">${phraseResults()}</div></div>`;
}

const studyTools = [
  ['numbers', 'Numbers', 'Hear numbers from zero through the thousands, then quiz yourself.', 'target', 'purple'],
  ['calendar', 'Calendar', 'Say the days, months, and a full date.', 'calendar', 'mint'],
  ['grammar', 'Grammar and verbs', 'Learn the parts of speech and see how verbs change.', 'book', 'blue'],
  ['sounds', 'Letters and sounds', 'Hear each letter and practice tricky sounds.', 'volume', 'pink'],
  ['dictation', 'Dictation', 'Listen to a Spanish phrase, then type what you heard.', 'talk', 'peach'],
  ['build', 'Sentence builder', 'Put Spanish words in order to express an idea.', 'cards', 'gold'],
  ['reading', 'Short readings', 'Listen, read, and answer in Spanish at your level.', 'book', 'mint']
];

function toolsHome() {
  return `<div class="page content-width">${pageHeading('Study tools', 'Open a reference or try a short exercise to practice one skill.')}
    <div class="tool-grid">${studyTools.map(([id, title, description, image, theme]) => quickCard(`#tools/${id}`, image, theme, title, description)).join('')}</div>
    <section class="block"><div class="block-title"><h2>Six ways to practice</h2></div><ul class="method-list">${methodGuide.map(([title, text]) => `<li class="card"><strong>${title}</strong><p class="muted">${text}</p></li>`).join('')}</ul></section>
    <section class="card section-gap reference-links"><h2>Spanish references</h2><p class="muted">Explore the course framework and look up a grammar rule.</p><a href="https://cvc.cervantes.es/ensenanza/biblioteca_ele/plan_curricular/indice.htm">Instituto Cervantes curriculum</a><a href="https://www.rae.es/gtg/">RAE and ASALE grammar glossary</a></section>
  </div>`;
}

function soundGrid(title, pairs) {
  return `<section class="section-gap"><div class="block-title"><h2>${title}</h2></div><div class="sound-grid">${pairs.map(([label, text]) => `<button class="sound-tile" type="button" data-speak="${escape(text)}" aria-label="${escape(`${label}, ${text}, play audio`)}"><small>${escape(label)}</small><strong>${spanish(text)}</strong>${icon('volume')}</button>`).join('')}</div></section>`;
}

function numberResult(number) {
  const text = numberInSpanish(number);
  return `<div class="phrase number-result"><div><small>${number.toLocaleString('en-US')}</small><strong>${spanish(text)}</strong></div>${sound(text, 'Hear the number')}</div>`;
}

function numbersReference() {
  return `<section class="card section-gap"><h2>Say any whole number</h2><p class="muted">Enter a number between 0 and 999,999. Hear it, then say it from memory.</p>
    <form id="number-form" class="number-form"><label><span class="field-label">Your number</span><input class="answer-input" name="number" inputmode="numeric" type="number" min="0" max="999999" step="1" required value="52"></label><button class="button primary" type="submit">Show number</button></form>
    <div id="number-result" aria-live="polite">${numberResult(52)}</div></section>
    <section class="card section-gap"><h2>Practice listening</h2><p class="muted">Hear five numbers and pick what you heard.</p><div class="number-form"><label for="drill-band">Number range<select id="drill-band">${Object.keys(drillTracks).map(name => `<option>${name}</option>`).join('')}</select></label>${textButton(state.drills.numbers ? 'Start a new number quiz' : 'Start number quiz', 'start-drill')}</div></section>
    <p class="lesson-note">Up to 29, numbers like dieciséis and veintidós are written as one word. For the mixed tens in this course, use y between the tens and ones. Say cien for 100 and ciento with a following number.</p>
    ${numberGroups.map(([name, values]) => soundGrid(name, values.map(value => [String(value), numberInSpanish(value)]))).join('')}
    <p class="reference-links section-gap"><a href="https://www.rae.es/dpd/cardinales">RAE and ASALE number guide</a></p>`;
}

function calendarReference() {
  const now = new Date();
  const example = `${weekdays[(now.getDay() + 6) % 7]} ${numberInSpanish(now.getDate())} de ${months[now.getMonth()]} de ${numberInSpanish(now.getFullYear())}`;
  return `<section class="card section-gap"><h2>Say today’s date</h2><p class="muted">A common order is day, month, then year. Add de between those parts.</p>
    <div class="phrase section-gap"><div><strong>${spanish(example)}</strong><small>${new Intl.DateTimeFormat('en-US', { dateStyle: 'full' }).format(now)}</small></div>${sound(example, 'Hear today’s date')}</div>
    <div class="session-actions">${textButton(state.drills.calendar ? 'Start a new calendar quiz' : 'Start calendar quiz', 'start-drill')}</div></section>
    ${soundGrid('Days of the week', weekdays.map((name, index) => [englishWeekdays[index], name]))}
    ${soundGrid('Months of the year', months.map((name, index) => [englishMonths[index], name]))}
    <p class="reference-links section-gap"><a href="https://www.rae.es/dpd/fecha">RAE and ASALE guide to dates</a></p>`;
}

function grammarReference() {
  return `<section class="section-gap"><div class="block-title"><h2>Parts of speech</h2></div><div class="study-stack">${Object.values(wordTypes).map(([english, es, explanation, example, translation]) => `<details class="card grammar-card"><summary><strong>${english}</strong><small>${spanish(es)}</small></summary><p>${explanation}</p><div class="phrase"><div><strong>${spanish(example)}</strong><small>${translation}</small></div>${sound(example)}</div></details>`).join('')}</div></section>
    <section class="block"><div class="block-title"><h2>Verb charts</h2></div><div class="study-stack">${verbTables.map(({title, note, verbs, forms}) => `<details class="card grammar-card"><summary><strong>${title}</strong></summary><p>${note}</p><div class="verb-scroll" role="region" tabindex="0" aria-label="${title} verb table"><table lang="es"><thead><tr><th scope="col">Persona</th>${verbs.map(verb => `<th scope="col">${verb}</th>`).join('')}</tr></thead><tbody>${subjects.map((subject, index) => `<tr><th scope="row">${subject}</th>${forms.map(list => `<td>${list[index]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`).join('')}</div></section>`;
}

function soundsReference() {
  return `<p class="lesson-note">Say each letter after the audio. Some letter names and sounds vary by region. The alphabet includes ñ. Ch and ll are written with two letters.</p>
    ${soundGrid('The 27 letters', [...'abcdefghijklmnñopqrstuvwxyz'].map((letter, index) => [letter.toUpperCase(), alphabet[index]]))}
    <section class="card section-gap"><h2>Try a pronunciation lesson</h2><div class="reference-links">${['sounds', 'tapping-r', 'stress-rules'].map(id => {
      const lesson = lessons.find(item => item.id === id);
      return `<a href="${lessonUrl(lesson)}">${lesson.title}</a>`;
    }).join('')}</div></section>`;
}

function readingsReference() {
  return `<div class="study-stack">${readings.map(([level, title, text, translation, question, response]) => `<details class="card reading-card"><summary>${level} · ${title}</summary><p class="reading-text">${spanish(text)}</p>${soundControls(text)}<p class="reading-question"><strong>${spanish(question)}</strong></p><details><summary>Show a sample answer</summary><p>${spanish(response)}</p></details><details><summary>Show the English meaning</summary><p>${translation}</p></details></details>`).join('')}</div>`;
}

function startStudyDrill(topic) {
  let questions;
  if (topic === 'numbers') {
    const band = document.querySelector('#drill-band')?.value;
    const pool = drillTracks[band] || drillTracks['0-30'];
    const values = pool.includes(15) ? [15, ...shuffle(pool.filter(value => value !== 15)).slice(0, 4)] : shuffle(pool).slice(0, 5);
    questions = values.map(value => ({ audio: numberInSpanish(value), expected: String(value), choices: (value === 15 ? shuffle([5,15,16,25]) : shuffle([value, ...shuffle(pool.filter(other => other !== value)).slice(0, 3)])).map(String) }));
  } else if (topic === 'calendar') {
    const pool = [...months.map((name, index) => [name, englishMonths[index], englishMonths]), ...weekdays.map((name, index) => [name, englishWeekdays[index], englishWeekdays])];
    questions = shuffle(pool).slice(0, 5).map(([audio, expected, group]) => ({ audio, expected, choices: shuffle([expected, ...shuffle(group.filter(option => option !== expected)).slice(0, 3)]) }));
  } else {
    questions = shuffle(writingPrompts).slice(0, 5).map(([audio, meaning]) => ({ audio, expected: audio, meaning, tokens: shuffle(audio.match(/[\p{L}\p{M}]+/gu)) }));
  }
  drill = { topic, questions, index: 0, answered: null, score: 0, slots: [], hint: false };
  state.drills[topic] = drill;
  save();
  render(true);
}

function drillAnswer(value) {
  if (drill.answered) return;
  const question = drill.questions[drill.index];
  const success = value !== '' && (drill.topic === 'calendar' || drill.topic === 'numbers' ? value === question.expected : withoutAcute(value) === withoutAcute(question.expected));
  drill.answered = { value, success };
  if (success) drill.score++;
  save();
  render();
  document.querySelector('.tool-feedback')?.focus({ preventScroll: true });
}

function studyDrill() {
  const topic = drill.topic;
  const question = drill.questions[drill.index];
  if (!question) return `<section class="card session result">${buddy('cheering')}<h2>Practice complete</h2><p>You got ${drill.score} of ${drill.questions.length} correct.</p><div class="session-actions">${textButton('Back to this tool', 'close-drill', 'secondary')}${actionLink('Back to the daily plan', '#plan')}</div></section>`;
  const build = topic === 'build';
  const dictation = topic === 'dictation';
  const title = build ? 'Build the Spanish sentence' : dictation ? 'Write what you hear' : 'Pick what you hear';
  const feedback = drill.answered;
  return `<section class="card session tool-drill"><div class="prompt-head"><div><div class="eyebrow">Question ${drill.index + 1} of ${drill.questions.length}</div><h2>${title}</h2></div>${buddy(build ? 'curious' : 'listening')}</div>
    ${build ? `<p class="prompt">${escape(question.meaning)}</p>` : `${soundControls(question.audio)}${(feedback || drill.hint) ? `<p class="prompt">${spanish(question.audio)}</p>` : !dictation ? textButton('Show Spanish text', 'drill-hint', 'ghost') : ''}`}
    ${question.choices ? `<div class="choices">${question.choices.map(choice => `<button type="button" data-drill-answer="${escape(choice)}" class="choice${feedback && choice === question.expected ? ' answer-right' : feedback?.value === choice ? ' answer-wrong' : ''}" ${feedback ? 'disabled' : ''}>${escape(choice)}</button>`).join('')}</div>` : ''}
    ${dictation && !feedback ? `<form id="drill-form" class="section-gap"><label for="drill-input" class="field-label">Your Spanish answer</label><input id="drill-input" value="${escape(drill.typed || '')}" class="answer-input" name="answer" lang="es" autocomplete="off" autocapitalize="off" spellcheck="false" required>
      ${accentKeys('drill-input')}<div class="session-actions">${textButton('Show answer', 'skip-drill', 'ghost')}<button class="button primary" type="submit">Check spelling</button></div></form>` : ''}
    ${build && !feedback ? `<p class="builder-slots" lang="es" aria-live="polite">${drill.slots.length ? escape(drill.slots.map(index => question.tokens[index]).join(' ')) : '<span lang="en" class="muted">Tap the words in order.</span>'}</p>
      <div class="word-tokens">${question.tokens.map((word, index) => `<button type="button" data-build-index="${index}" ${drill.slots.includes(index) ? 'disabled' : ''}>${spanish(word)}</button>`).join('')}</div>
      <div class="session-actions">${textButton('Undo last word', 'undo-build', 'ghost')}${textButton('Check sentence', 'check-build')}</div>` : ''}
    ${feedback ? `<div class="feedback tool-feedback${feedback.success ? '' : ' try'}" role="status" tabindex="-1">${buddy(feedback.success ? 'cheering' : 'encouraging')}<div><strong>${feedback.success ? '¡Muy bien!' : 'Try this answer'}</strong><p>${dictation || build ? spanish(question.audio) : `${escape(question.expected)} · ${spanish(question.audio)}`}</p>${dictation && feedback.value && !feedback.success ? `<p>You typed ${spanish(feedback.value)}.</p>` : dictation && feedback.success ? accentFeedback(feedback.value, question.expected) : ''}</div></div>
    <div class="session-actions">${textButton(drill.index + 1 === drill.questions.length ? 'Finish practice' : 'Next question', 'next-drill')}</div>` : ''}
  </section>`;
}

function accentKeys(inputId) {
  return `<div class="keyboard" aria-label="Spanish keyboard">${['á','é','í','ó','ú','ü','ñ','¿','¡'].map(key => `<button type="button" class="key" data-key="${key}" data-input="${inputId}">${key}</button>`).join('')}</div>`;
}

function toolsPage(topic) {
  const tool = studyTools.find(item => item[0] === topic);
  if (!tool) return toolsHome();
  const [, title, description] = tool;
  const saved = state.drills[topic];
  const resume = saved?.questions?.[saved.index] && drill?.topic !== topic
    ? `<section class="card section-gap"><h2>Continue your practice</h2><p>Question ${saved.index + 1} of ${saved.questions.length}</p>${textButton('Resume practice', 'resume-drill')}</section>` : '';
  const reference = { numbers: numbersReference, calendar: calendarReference, grammar: grammarReference, sounds: soundsReference, reading: readingsReference }[topic];
  return `<div class="page content-width"><a class="back" href="#tools">${icon('back')} All study tools</a>${pageHeading(title, description)}${resume}
    ${drill?.topic === topic ? studyDrill() : reference ? reference() : `<section class="card section-gap"><h2>${topic === 'dictation' ? 'Five phrases to write' : 'Five sentences to build'}</h2><p class="muted">${topic === 'dictation' ? 'Play the phrase at normal speed or slowly. Check the model for accents and punctuation.' : 'Read the English meaning and tap the Spanish words in order.'}</p><div class="session-actions">${textButton(resume ? 'Start over' : 'Start practice', 'start-drill')}</div></section>`}
  </div>`;
}

function availableVoices() {
  return globalThis.speechSynthesis?.getVoices().filter(voice => /^es(?:[-_]|$)/i.test(voice.lang)) || [];
}

function voiceOptions(voices) {
  return `<option value="">Sofía · Mexican Spanish</option>` + voices.map(voice => `<option value="${escape(voice.voiceURI)}"${state.voice === voice.voiceURI ? ' selected' : ''}>${escape(`${voice.name} (${voice.lang})`)}</option>`).join('');
}

function voiceSettings() {
  const voices = availableVoices();
  return `<section class="card voice-settings" aria-labelledby="voice-heading">
    <h2 id="voice-heading">Spanish audio voice</h2>
    <div class="voice-feature">
      <div class="coach-portrait" aria-hidden="true"></div>
      <div><strong>Sofía</strong><p class="muted">Mexican Spanish</p></div>
    </div>
    ${soundControls('¡Hola! ¿Cómo está?', { label: 'Hear Sofía', preview: true })}
    <div class="voice-picker" id="voice-picker"${voices.length ? '' : ' hidden'}>
      <label class="field-label" for="voice">Voice for lessons</label>
      <select id="voice">${voiceOptions(voices)}</select>
    </div>
  </section>`;
}

function progressPage() {
  const total = courses.reduce((sum, course) => sum + countCompleted(course), 0);
  const dayFormat = new Intl.DateTimeFormat('en', { weekday: 'short' });
  return `<div class="page content-width">${pageHeading('Your progress', 'See what you’ve practiced and what to pick up next.')}
    ${voiceSettings()}
    <div class="stats-grid section-gap">
      <div class="card stat"><strong>${total}</strong><span>of ${lessons.length} lessons complete</span></div>
      <div class="card stat"><strong>${streak()}</strong><span>day streak</span></div>
      <div class="card stat"><strong>${dueCards().length}</strong><span>flashcards due</span></div>
    </div>
    <section class="card section-gap"><h2>Last 7 days</h2><div class="activity">${Array.from({ length: 7 }, (_, index) => {
      const date = daysFromNow(index - 6);
      const done = state.activity[dateKey(date)];
      return `<span>${dayFormat.format(date)}<b class="${done ? 'done' : ''}" aria-label="${done ? 'Practiced' : 'No practice'}">${done ? icon('check') : '·'}</b></span>`;
    }).join('')}</div></section>
    <section class="card section-gap"><label class="motion-setting" for="motion"><span><strong>Reduce animations</strong><small class="muted">Habla also follows your device’s reduced motion setting.</small></span><input id="motion" type="checkbox" ${state.motionOff ? 'checked' : ''}></label></section>
    <section class="card section-gap"><h2>Study guide</h2><p class="muted">See what to learn first for pharmacy work and how to build a practice routine.</p><a class="text-link" href="research.html">Read Astra’s research guide</a></section>
  </div>`;
}

function currentRoute() {
  const [page, id] = location.hash.slice(1).split('/');
  return { page: page || 'home', id, lesson: lessons.find(lesson => lesson.id === id) };
}

function render(focus = false) {
  const { page, id, lesson } = currentRoute();
  let screen;
  let active = page;
  if (page === 'courses') screen = coursePage(id);
  else if (page === 'lesson' && lesson) { screen = lessonPage(lesson); active = 'courses'; }
  else if (page === 'done' && lesson) { screen = donePage(lesson); active = 'courses'; }
  else if (page === 'review') screen = reviewPage();
  else if (page === 'phrases') { screen = phrasebook(); active = 'courses'; }
  else if (page === 'tools') screen = toolsPage(id);
  else if (page === 'plan') { screen = planPage(); active = 'home'; }
  else if (page === 'progress') screen = progressPage();
  else { screen = dashboard(); active = 'home'; }
  chrome(active);
  if (playback) stopPlayback();
  app.innerHTML = screen;
  celebrationId = null;
  if (focus) {
    app.firstElementChild?.classList.add('scene-enter');
    app.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }
}

function showToast(message) {
  const toast = document.querySelector('#audio-status');
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { toast.hidden = true; }, 5500);
}

function clearPlayback() {
  playingButton?.classList.remove('is-speaking');
  playingButton = null;
  playback = null;
}

function stopPlayback() {
  const previous = playback;
  clearPlayback();
  if (previous instanceof HTMLAudioElement) previous.pause();
  else if (previous) globalThis.speechSynthesis?.cancel();
}

function playDeviceVoice(text, slow) {
  const synth = globalThis.speechSynthesis;
  if (!synth || !globalThis.SpeechSynthesisUtterance) {
    clearPlayback();
    showToast('This phrase couldn’t play. You can read the Spanish text instead.');
    return;
  }
  const voices = availableVoices();
  const mexican = voices.filter(voice => /^es[-_]MX$/i.test(voice.lang));
  const latinAmerican = voices.filter(voice => /^es[-_](US|419)$/i.test(voice.lang));
  const voice = voices.find(item => item.voiceURI === state.voice)
    || mexican.find(item => /premium|enhanced|neural|natural/i.test(item.name))
    || mexican[0] || latinAmerican[0] || voices[0];
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice?.lang || 'es-MX';
  if (voice) utterance.voice = voice;
  utterance.rate = slow ? 0.7 : 0.85;
  playback = utterance;
  utterance.onend = () => { if (playback === utterance) clearPlayback(); };
  utterance.onerror = event => {
    if (playback !== utterance) return;
    clearPlayback();
    if (!['interrupted', 'canceled'].includes(event.error)) showToast('This device couldn’t play Spanish audio. Try another voice in Progress.');
  };
  synth.speak(utterance);
}

function speak(text, slow, button) {
  const preview = 'voicePreview' in button.dataset;
  stopPlayback();
  playingButton = button;
  button.classList.add('is-speaking');
  // Preserve a device voice the learner selected explicitly.
  const hasPreference = !preview && state.voice && availableVoices().some(voice => voice.voiceURI === state.voice);
  const key = Object.hasOwn(spanishAudio, text) && spanishAudio[text];
  const useFallback = () => {
    if (preview) {
      clearPlayback();
      showToast('Sofía’s audio couldn’t load. Tap to try again.');
    } else {
      playDeviceVoice(text, slow);
    }
  };
  if (!key || hasPreference) {
    useFallback();
    return;
  }

  // Start playback inside the tap handler so Safari allows audio.
  const clip = new Audio(new URL(`./audio-mx/${key}.mp3`, import.meta.url));
  playback = clip;
  clip.defaultPlaybackRate = slow ? 0.76 : 1;
  clip.playbackRate = clip.defaultPlaybackRate;
  clip.preservesPitch = true;
  clip.onended = () => { if (playback === clip) clearPlayback(); };
  const fallback = () => { if (playback === clip) useFallback(); };
  clip.onerror = fallback;
  clip.play().catch(fallback);
}

function showAnswer(choice, typed = null) {
  if (quiz.answer) return;
  const question = quiz.questions[quiz.index];
  const expected = question.pair[0];
  const correct = typed === null ? question.options[choice][0] === expected : withoutAcute(typed) === withoutAcute(expected);
  if (!correct) {
    state.active.missed ||= [];
    if (!state.active.missed.includes(expected)) state.active.missed.push(expected);
  }
  quiz.choice = choice;
  quiz.answer = { correct, typed: typed || '', accentHint: typed && correct && normalizedSpelling(typed) !== normalizedSpelling(expected) };
  state.active.quiz = quiz;
  save();
  render();
  const feedback = document.querySelector('.feedback');
  feedback?.classList.add('feedback-pop');
  feedback?.focus();
}

app.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if ('speak' in button.dataset) { speak(button.dataset.speak, 'slow' in button.dataset, button); return; }
  if ('key' in button.dataset) {
    const answer = document.getElementById(button.dataset.input);
    answer.setRangeText(button.dataset.key, answer.selectionStart, answer.selectionEnd, 'end');
    answer.dispatchEvent(new Event('input', { bubbles: true }));
    answer.focus();
    return;
  }
  if ('wordIndex' in button.dataset) {
    const details = button.closest('.word-details');
    const key = details.dataset.phrase;
    wordLabelRequest.then(({ wordLabels, teachingGlosses }) => {
      details.querySelector('[aria-pressed="true"]')?.setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      details.querySelector('.word-explanation').innerHTML = wordExplanation(wordLabels[key][Number(button.dataset.wordIndex)], teachingGlosses);
    });
    return;
  }
  if ('drillAnswer' in button.dataset) { drillAnswer(button.dataset.drillAnswer); return; }
  if ('buildIndex' in button.dataset) {
    const index = Number(button.dataset.buildIndex);
    drill.slots.push(index);
    save();
    render();
    (document.querySelector('[data-build-index]:not(:disabled)') || document.querySelector('[data-action="check-build"]'))?.focus({ preventScroll: true });
    return;
  }
  if ('choice' in button.dataset) { showAnswer(Number(button.dataset.choice)); return; }
  const { lesson, id } = currentRoute();
  switch (button.dataset.action) {
    case 'mark-plan': {
      const today = todaysPlan();
      if (today.done || (today.task.lesson && !state.completed[today.task.id])) return;
      state.plan[dateKey()] = today.task.id;
      markActivity('plan');
      save();
      break;
    }
    case 'resume-drill': drill = state.drills[id]; break;
    case 'start-drill': startStudyDrill(id); return;
    case 'drill-hint': drill.hint = true; save(); render(); document.querySelector('.choices button')?.focus(); return;
    case 'skip-drill': drillAnswer(''); return;
    case 'undo-build': drill.slots.pop(); save(); render(); document.querySelector('[data-action="undo-build"]')?.focus({ preventScroll: true }); return;
    case 'check-build': {
      const question = drill.questions[drill.index];
      if (drill.slots.length !== question.tokens.length) { showToast('Use all the words, then check your sentence.'); return; }
      drillAnswer(drill.slots.map(index => question.tokens[index]).join(' '));
      return;
    }
    case 'next-drill':
      drill.index++;
      if (drill.index === drill.questions.length) {
        logPlannedTask(drill.topic);
        markActivity('drills');
        delete state.drills[drill.topic];
      }
      drill.answered = null;
      drill.slots = [];
      drill.hint = false;
      drill.typed = '';
      save();
      break;
    case 'close-drill': drill = null; break;
    case 'lesson-practice': state.active.step = 1; state.active.quiz = quiz = newQuiz(lesson); save(); break;
    case 'show-transcript': quiz.showTranscript = true; save(); render(); document.querySelector('.choices button')?.focus(); return;
    case 'skip-answer': showAnswer(null, ''); return;
    case 'next-question':
      if (quiz.index + 1 === quiz.questions.length) { state.active.step = 2; delete state.active.quiz; }
      else { quiz.index++; quiz.choice = null; quiz.answer = null; quiz.typed = ''; quiz.showTranscript = false; }
      save();
      break;
    case 'finish-lesson': finishLesson(lesson); return;
    case 'start-due': review = { cards: dueCards().slice(0, 10), index: 0, flipped: false, scheduled: true }; break;
    case 'start-extra': review = { cards: shuffle(allCards()).slice(0, 10), index: 0, flipped: false, scheduled: false }; break;
    case 'end-review': review = null; break;
    case 'reveal-card': review.flipped = true; render(); document.querySelector('.review-word')?.focus({ preventScroll: true }); return;
    case 'review-again': rateCard(false); return;
    case 'review-known': rateCard(true); return;
    default: return;
  }
  render(true);
});

app.addEventListener('submit', event => {
  if (!['answer-form', 'drill-form', 'number-form'].includes(event.target.id)) return;
  event.preventDefault();
  if (event.target.id === 'number-form') {
    const number = event.target.elements.number.valueAsNumber;
    if (numberInSpanish(number)) document.querySelector('#number-result').innerHTML = numberResult(number);
    return;
  }
  const answer = new FormData(event.target).get('answer').trim();
  if (event.target.id === 'drill-form') { if (answer) drillAnswer(answer); return; }
  if (answer) showAnswer(null, answer);
  else document.querySelector('#answer')?.focus();
});

app.addEventListener('toggle', event => {
  const details = event.target;
  if (details.open && details.dataset.topic) {
    const container = details.querySelector('.phrases');
    if (!container.childElementCount) container.innerHTML = lessonById.get(details.dataset.topic).pairs.map(phrase).join('');
  }
  if (details.classList.contains('word-details') && details.open) openWordDetails(details);
}, true);

let lessonIndex;
function filterCourses(value) {
  const query = matches(value);
  const results = document.querySelector('#course-matches');
  results.hidden = !query;
  document.querySelector('#course-browse').hidden = Boolean(query);
  if (!query) { results.replaceChildren(); return; }
  lessonIndex ||= lessons.map(lesson => ({ lesson, text: matches([lesson.title, lesson.goal, lesson.level, ...lesson.pairs.flat()].join(' ')) }));
  const found = lessonIndex.filter(item => query.split(' ').every(word => item.text.includes(word)));
  results.innerHTML = `<p class="muted" role="status">${found.length} matching lessons</p><ol class="lesson-list">${found.map(({lesson}) => `<li><a class="card lesson-link" href="${lessonUrl(lesson)}"><span class="lesson-detail"><strong>${lesson.title}</strong><small>${lesson.goal}</small></span><span class="lesson-state">${lesson.level}</span></a></li>`).join('')}</ol>`;
}

app.addEventListener('input', event => {
  if (['answer', 'drill-input'].includes(event.target.id)) pendingText = true;
  if (event.target.id === 'drill-input') drill.typed = event.target.value;
  if (event.target.id === 'answer') quiz.typed = event.target.value;
  if (event.target.id === 'course-search') filterCourses(event.target.value);
  if (event.target.id === 'phrase-search') document.querySelector('#phrase-results').innerHTML = phraseResults(event.target.value);
});

const savePendingText = () => { if (pendingText) save(); };
window.addEventListener('pagehide', savePendingText);
document.addEventListener('visibilitychange', () => { if (document.hidden) savePendingText(); });

app.addEventListener('change', event => {
  if (['answer', 'drill-input'].includes(event.target.id)) savePendingText();
  if (event.target.id === 'voice') { stopPlayback(); state.voice = event.target.value; save(); }
  if (event.target.id === 'motion') {
    state.motionOff = event.target.checked;
    document.documentElement.classList.toggle('reduce-motion', state.motionOff);
    save();
  }
});

window.addEventListener('hashchange', () => {
  const { page, id } = currentRoute();
  savePendingText();
  if (page !== 'review') review = null;
  if (page !== 'tools' || id !== drill?.topic) drill = null;
  if (page !== 'lesson' || id !== state.active?.id) quiz = null;
  stopPlayback();
  render(true);
});

globalThis.speechSynthesis?.addEventListener('voiceschanged', () => {
  const select = document.querySelector('#voice');
  if (!select) return;
  const voices = availableVoices();
  select.innerHTML = voiceOptions(voices);
  document.querySelector('#voice-picker').hidden = !voices.length;
});

document.documentElement.classList.toggle('reduce-motion', state.motionOff);
render(true);
