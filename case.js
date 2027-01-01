'use strict';
/* Project details: one full-screen dialog, filled for the project that was opened.
   The code it shows is copied from the public repositories and sits in index.html as plain text. */
window.cases = (() => {
const still = matchMedia('(prefers-reduced-motion: reduce)').matches, G = 'https://github.com/alikh2001/';
const CASES = [
  {
    path: 'anvm-app', name: 'ANVM app', what: 'One app for the office and every project site of a power infrastructure company.',
    facts: [['Runs on', 'Android, and as a web app on iPhone and computers'], ['Working on it since', 'June 2026'], ['Built with', 'Flutter, Dart, Django REST Framework, PostgreSQL, Redis, Firebase, Docker'], ['Code', 'Private, it belongs to the company']],
    shots: [['web-dashboard', 'Dashboard', 'the day in numbers, and all modules'], ['web-report', 'Executive report', 'the whole company on one page'], ['web-attendance', 'Attendance', 'who checked in, with photo'], ['web-tasks', 'Tasks', 'every task with its owner and due date'], ['web-approvals', 'Approvals', 'requests waiting for a yes or no']], size: [1800, 1125], phone: 'anvm-home', note: 'Screens show sample data.',
    does: [['Attendance', 'People check in with a photo and a location, from the office or from a site.'], ['Tasks', 'Work is assigned with a due date, and late tasks stand out.'], ['Daily reports', 'Site engineers send the progress of the day, the head office sends its work report.'], ['Leave and holidays', 'Ask for leave, see who is away, and look up the holiday calendar.'], ['Approvals', 'Expense requests go to the right person, and lists can be saved as Excel files.'], ['Executive report', 'Blockers and crossed deadlines, gathered for the management.']],
    flow: [['Flutter', 'Someone checks in with a photo and a location.'], ['Django', 'The API checks who it is, and what that role may do.'], ['PostgreSQL and Redis', 'The record is stored, and the cache keeps it quick.'], ['Docker and Caddy', 'The server keeps all of it online.']],
  },
  {
    path: 'arogya-sahaya', name: 'Arogya Sahaya', what: 'An Android health app for older people and rural users. Its records open without internet.', repo: 'Arogya_Sahaya_Local',
    facts: [['Runs on', 'Android'], ['Built', 'During my internship at MindMatrix, 2026'], ['Built with', 'Kotlin, Jetpack Compose, Room, Hilt, Firebase Auth, MPAndroidChart'], ['Code', 'Open, on GitHub']],
    shots: [['arogya-medicines', 'Medicines', 'with the times to take them'], ['sos-ready', 'SOS', 'one button, half the screen'], ['sos-2', 'Countdown', 'three seconds to cancel'], ['arogya-vitals', 'Vitals', 'readings and a seven-day chart']], size: [720, 1600], phones: true,
    does: [['Medicine reminders', 'Morning, afternoon or night, at the time you set. A restart of the phone does not lose them.'], ['SOS', 'Counts down from three, then opens the dialer with the saved number.'], ['Vitals', 'Blood pressure, heart rate and glucose, drawn as a seven-day trend.'], ['Health camps', 'A calendar of camps and ASHA worker visits, with a reminder one day before.'], ['Three languages', 'The profile reads in English, Hindi or Kannada.'], ['Sign-in', 'With an email address or a Google account.']],
    flow: [['Compose screen', 'Large buttons and short forms take the input.'], ['ViewModel', 'Keeps the state of the screen and talks to the data.'], ['Repository', 'One place that all reads and writes go through.'], ['Room', 'Stores the records on the phone and tells the screen when they change.']],
    files: [
      { id: 'sos', name: 'EmergencyScreen.kt', notes: [[3, 3, 'Each second takes one off the count. Cancel clears it, and nothing is dialled.'], [5, 5, 'If the number is empty, 108 takes its place: the ambulance.'], [6, 8, 'Opens the dialer with the number filled in. The person presses call, not the app.']] },
      { id: 'alarm', name: 'AlarmScheduler.kt', notes: [[1, 2, 'Only the times of day that are switched on get an alarm.'], [5, 5, 'Every medicine and time has its own number, so one alarm never replaces another.'], [16, 16, 'Is that time already over today? Then the alarm is set for tomorrow.']] },
    ],
  },
  {
    path: 'resume-analyzer', name: 'Resume Analyzer', what: 'Builds a resume, then checks it against the job you want.', repo: 'Resume-Builder-and-Analyzer',
    facts: [['Runs on', 'Web'], ['Reads', 'PDF, Word and text files'], ['Built with', 'React, Node.js, Express, pdf.js, Ollama'], ['Code', 'Open, on GitHub']],
    shots: [['resume-score', 'Score', 'a sample resume, with the points for each part']], size: [1400, 1148],
    does: [['Resume builder', 'Fill in a form and save the result as a Word or PDF file.'], ['Quality score', 'Points for length and sections, minus points for grammar mistakes.'], ['Job match', 'Compares the resume with the keywords of 25 engineering roles.'], ['Missing skills', 'Lists what the chosen role asks for and the resume does not say.'], ['AI review', 'A Gemma model writes strengths, weaknesses and tips.'], ['Next on my list', 'Real accounts with a database, and a history of past checks.']],
    flow: [['File', 'You drop a PDF, Word or text file on the page.'], ['Browser', 'The page pulls out the text and counts the score.'], ['Express', 'A small server adds the branch and the role to the question.'], ['Gemma on Ollama', 'The model runs on the same computer and sends back its review.']],
    files: [
      { id: 'match', name: 'Analyze.js', notes: [[4, 8, 'Every keyword of the role that appears in the resume is one hit.'], [9, 9, 'Hits divided by keywords: the match in percent.'], [12, 15, 'The same list, turned around: what is still missing.']] },
      { id: 'gemma', name: 'ai-proxy-server/index.js', notes: [[1, 1, 'Ollama listens on this computer. No paid AI service is used.'], [5, 5, 'Gemma 2B is small enough for a normal laptop.'], [6, 6, 'The question: the resume, the branch and the role.']] },
    ],
  },
  {
    path: 'gym-website', name: 'Gym website', what: 'A front-end website for joining a gym, up to the payment screen.', repo: 'Gym-membership-website',
    facts: [['Runs on', 'Web, laptop and phone'], ['Made without', 'A framework'], ['Built with', 'HTML, CSS, JavaScript, AOS, Typed.js'], ['Code', 'Open, on GitHub']],
    shots: [['gym-home', 'Home page', 'with the changing headline']], size: [1400, 875],
    does: [['Services', 'Six kinds of training, each with its own picture.'], ['Three plans', 'For one, three or six months, side by side.'], ['Registration', 'A form that leads on to the payment.'], ['Payment screens', 'UPI or card. These are demo screens, no money moves.'], ['Phone menu', 'Folds away by itself as soon as you scroll.'], ['Next on my list', 'A backend with accounts and a real payment gateway.']],
    flow: [['Home', 'The visitor looks at the services and the plans.'], ['Join now', 'Each plan leads to the registration form.'], ['Register', 'Name, email, phone and date of birth.'], ['Pay', 'A choice between UPI and card, as a demo.']],
    files: [{ id: 'menu', name: 'back.js', notes: [[3, 6, 'The same button opens the menu, closes it, and changes its own icon.'], [7, 10, 'Scrolling means the visitor is done with the menu, so it closes.']] }],
  },
];

const box = document.createElement('dialog'); box.id = 'case'; box.setAttribute('aria-labelledby', 'case-name');
if (!box.showModal) return { open() {}, list: [] };
document.body.append(box);
function h(tag, set = {}, ...kids) { const el = document.createElement(tag); for (const [k, v] of Object.entries(set)) { if (k === 'on') for (const [type, run] of Object.entries(v)) el.addEventListener(type, run); else if (v !== undefined && v !== false) el.setAttribute(k, v === true ? '' : v); } el.append(...kids.flat().filter((k) => k !== undefined && k !== false)); return el; }
const pic = ([file, title, text], [w, hgt], set = {}) => h('img', { src: `img/${file}.jpg`, width: w, height: hgt, alt: `${title}: ${text}`, ...set });

/* ---- Letters that settle into a word ---- */
const NOISE = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789#/<>{}';
function decode(el, text, ms = 750) {
  if (still) { el.textContent = text; return; }
  const from = performance.now();
  (function go(now) { const k = Math.min(1, (now - from) / ms), done = Math.floor(k * text.length); el.textContent = [...text].map((ch, i) => (i < done || ch === ' ' ? ch : NOISE[Math.random() * NOISE.length | 0])).join(''); if (k < 1 && el.isConnected) requestAnimationFrame(go); else el.textContent = text; })(from);
}

/* ---- The code window ---- */
const WORDS = 'val|var|fun|if|else|null|return|const|let|function|async|await|new|import|export|private|object|class|true|false|try|catch|for|in|it';
const TOKEN = new RegExp(`(\\/\\/.*|"(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(${WORDS})\\b|\\b(\\d+(?:\\.\\d+)?)\\b|([A-Za-z_]\\w*)(?=\\s?[({])`, 'g');
function source(id) { const lines = document.getElementById(`code-${id}`).textContent.replace(/^\n|\s+$/g, '').split('\n'), cut = Math.min(...lines.filter((l) => l.trim()).map((l) => l.search(/\S/))); return lines.map((l) => l.slice(cut)); }
function paintLine(text) {
  const deep = Math.max(0, text.search(/\S/)), out = deep ? [h('i', {}, text.slice(0, deep))] : []; let last = 0; text = text.slice(deep); const put = (s, kind) => { if (s) out.push(h('span', { class: kind }, s)); };
  for (const m of text.matchAll(TOKEN)) { put(text.slice(last, m.index)); put(m[0], m[1] ? (m[0].startsWith('//') ? 't-rem' : 't-str') : m[2] ? 't-key' : m[3] ? 't-num' : 't-fn'); last = m.index + m[0].length; }
  put(text.slice(last)); return h('li', { style: `--in:${deep}ch` }, out.length ? out : ' ');
}
let typing = 0;
function type(list) {
  const bits = [...list.querySelectorAll('span')], run = ++typing; list.classList.add('typing'); bits.forEach((b) => b.classList.add('off')); let i = 0, mark;
  const pace = Math.max(1, bits.length / 150);
  (function go() { if (run !== typing) return; for (let n = 0; n < pace && i < bits.length; n++) bits[i++].classList.remove('off'); mark?.classList.remove('caret'); mark = bits[i - 1]; if (i < bits.length) { mark?.classList.add('caret'); setTimeout(go, 15); } else list.classList.remove('typing'); })();
}
function codePart(c) {
  const list = h('ol', { class: 'lines' }), notes = h('ul', { class: 'notes' }), tabs = h('div', { class: 'files', role: 'group', 'aria-label': 'Files' }); let started = still;
  const light = (from, to) => { [...list.children].forEach((li, i) => li.classList.toggle('lit', i + 1 >= from && i + 1 <= to)); list.classList.toggle('some', !!from); };
  function show(n) {
    const f = c.files[n]; [...tabs.children].forEach((b, i) => b.setAttribute('aria-pressed', i === n)); list.replaceChildren(...source(f.id).map(paintLine)); list.classList.remove('some');
    notes.replaceChildren(...f.notes.map(([from, to, text]) => { const b = h('button', { type: 'button', 'aria-pressed': 'false' }, h('b', {}, from === to ? `Line ${from}` : `Lines ${from} to ${to}`), text); const pick = () => { [...notes.querySelectorAll('button')].forEach((o) => o.setAttribute('aria-pressed', o === b)); light(from, to); }; b.addEventListener('click', pick); b.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') pick(); }); return h('li', {}, b); }));
    if (started && !still) type(list);
  }
  c.files.forEach((f, i) => tabs.append(h('button', { type: 'button', on: { click: () => show(i) } }, f.name)));
  const view = h('div', { class: 'editor' }, tabs, list); show(0);
  if (!still) { [...list.querySelectorAll('span')].forEach((b) => b.classList.add('off')); new IntersectionObserver(([e], self) => { if (e.isIntersecting) { self.disconnect(); started = true; type(list); } }, { root: box, threshold: .25 }).observe(view); }
  return h('section', { class: 'case-code' }, h('div', {}, h('h3', {}, 'Inside the code'), h('p', {}, 'Copied from the repository as it is. Pick a note to see its lines.'), notes), view);
}
/* Company code is not public: the window tries to read it and fails */
let vaultTimer = 0;
function vault() {
  const list = h('ol', { class: 'lines', 'aria-hidden': 'true' }), widths = [22, 34, 41, 30, 12, 38, 46, 27, 33, 8, 29, 36]; widths.forEach((w, i) => list.append(h('li', { style: `--in:${[0, 2, 2, 4, 2, 4, 6, 6, 4, 2, 2, 0][i]}ch` }, h('span', { class: ['t-key', '', 't-str', 't-fn'][i % 4] }, '█'.repeat(w)))));
  const stamp = h('p', { class: 'stamp' }, 'Access denied'), view = h('div', { class: 'editor vault' }, h('div', { class: 'files' }, h('button', { type: 'button', disabled: true, 'aria-pressed': 'true' }, 'private')), list, stamp);
  if (!still) new IntersectionObserver(([e]) => { clearInterval(vaultTimer); if (!e.isIntersecting) return; const bits = [...list.querySelectorAll('span')], from = performance.now(); vaultTimer = setInterval(() => { const t = (performance.now() - from) % 7000; view.classList.toggle('shut', t > 2400); bits.forEach((b, i) => { const w = widths[i], tried = t < 2400 ? Math.floor(w * Math.min(1, t / 2000)) : 0; b.textContent = Array.from({ length: w }, (_, n) => (n < tried ? NOISE[Math.random() * NOISE.length | 0] : '█')).join(''); }); }, 90); }, { root: box, threshold: .3 }).observe(view); else view.classList.add('shut');
  return h('section', { class: 'case-code' }, h('div', {}, h('h3', {}, 'Inside the code'), h('p', {}, 'This one is company code, so it stays locked. The other three projects are open, and you can read their code here.')), view);
}

/* ---- The page of one project ---- */
let now = -1;
function pictures(c) {
  if (c.phones) return h('ul', { class: 'handsets', tabindex: '0', 'aria-label': 'Screens' }, c.shots.map((s) => h('li', {}, h('div', {}, pic(s, c.size)), h('p', {}, h('b', {}, s[1]), ` ${s[2]}`))));
  const big = pic(c.shots[0], c.size), words = h('p', { class: 'caption', 'aria-live': 'polite' }), say = (s) => words.replaceChildren(h('b', {}, s[1]), ` ${s[2]}. `, c.note || ''); say(c.shots[0]);
  const thumbs = c.shots.length > 1 && h('div', { class: 'thumbs' }, c.shots.map((s, i) => h('button', { type: 'button', 'aria-pressed': i === 0 ? 'true' : 'false', 'aria-label': s[1], on: { click: (e) => { [...thumbs.children].forEach((b) => b.setAttribute('aria-pressed', b === e.currentTarget)); big.src = `img/${s[0]}.jpg`; big.alt = `${s[1]}: ${s[2]}`; say(s); if (!still) big.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 480, easing: 'cubic-bezier(.7,0,.2,1)' }); } } }, pic(s, c.size, { alt: '' }))));
  return h('div', { class: `screens${c.phone ? ' both' : ''}` }, h('div', { class: 'big' }, h('div', { class: 'glass' }, big), c.phone && h('div', { class: 'hand' }, h('img', { src: `img/${c.phone}.jpg`, width: 720, height: 1558, alt: 'The same app on an Android phone' }))), thumbs, words);
}
function fill(i) {
  const c = CASES[i], next = (i + 1) % CASES.length, name = h('h2', { id: 'case-name', 'aria-label': c.name }); now = i; clearInterval(vaultTimer); typing++;
  box.className = `w${i}`;
  box.replaceChildren(
    h('header', { class: 'case-bar' }, h('p', {}, `~/projects/${c.path}`), h('button', { type: 'button', class: 'shut-it', on: { click: () => shut() } }, 'Close')),
    h('section', { class: 'case-top' }, h('div', { class: 'case-text' }, name, h('p', { class: 'what' }, c.what), h('dl', {}, c.facts.map(([a, b]) => h('div', {}, h('dt', {}, a), h('dd', {}, b)))), c.repo && h('a', { class: 'btn', href: G + c.repo, target: '_blank', rel: 'noopener' }, 'Code on GitHub')), pictures(c)),
    h('section', { class: 'case-does' }, h('h3', {}, 'What it does'), h('ul', {}, c.does.map(([a, b]) => h('li', {}, h('b', {}, a), b)))),
    h('section', { class: 'case-flow' }, h('h3', {}, 'How it works'), h('ol', {}, c.flow.map(([a, b]) => h('li', {}, h('b', {}, a), b)))),
    c.files ? codePart(c) : vault(),
    h('button', { type: 'button', class: `case-next w${next}`, on: { click: () => { fill(next); if (!still) box.animate([{ opacity: .2 }, { opacity: 1 }], { duration: 350 }); } } }, h('span', {}, 'Next project'), h('b', {}, CASES[next].name)));
  box.scrollTop = 0; decode(name, c.name);
}
const edges = (el) => { const r = el?.getBoundingClientRect(); return r && r.width && r.bottom > 0 && r.top < innerHeight ? `inset(${Math.max(0, r.top)}px ${Math.max(0, innerWidth - r.right)}px ${Math.max(0, innerHeight - r.bottom)}px ${Math.max(0, r.left)}px round 18px)` : 'inset(48% 48% 48% 48% round 18px)'; };
let origin = null, closing = false;
function open(i, from) {
  origin = from; fill(i); if (box.open) return;
  history.pushState({ project: i }, ''); box.showModal(); box.scrollTop = 0;
  if (!still) box.animate([{ clipPath: edges(from) }, { clipPath: 'inset(0 0 0 0 round 0)' }], { duration: 620, easing: 'cubic-bezier(.75,0,.15,1)' });
}
function shut(back = true) {
  if (!box.open || closing) return; closing = true; typing++; clearInterval(vaultTimer);
  const end = () => { closing = false; box.close(); if (back && history.state?.project !== undefined) history.back(); };
  if (still) end(); else box.animate([{ clipPath: 'inset(0 0 0 0 round 0)' }, { clipPath: edges(origin) }], { duration: 380, easing: 'cubic-bezier(.6,0,.2,1)' }).finished.then(end, end);
}
box.addEventListener('cancel', (e) => { e.preventDefault(); shut(); });
addEventListener('popstate', () => shut(false));

/* Every project on the board opens from its picture and from a button */
document.querySelectorAll('.works article').forEach((article, i) => {
  const figure = article.querySelector('figure'), line = article.querySelector('.end'), inside = line.querySelector('a[href="#anvm"]');
  figure.classList.add('opens'); figure.addEventListener('click', () => open(i, figure)); inside?.remove();
  line.querySelector('span').after(h('button', { type: 'button', class: 'more-btn', 'aria-label': `See details of ${CASES[i].name}`, on: { click: () => open(i, figure) } }, 'See details'));
});
return { open, decode, list: CASES.map(({ path, name, what }) => ({ path, name, what })), state: () => ({ open: box.open, now }) };
})();
