'use strict';
/* The terminal: a few real commands that open parts of this page. Everything happens in the browser, nothing is sent anywhere.
   Behind it the names of my tools fall down the screen, letter by letter. */
(() => {
const room = document.querySelector('.shell'), log = room?.querySelector('.log'); if (!log) return; room.hidden = false;
const form = room.querySelector('form'), input = room.querySelector('input'), still = matchMedia('(prefers-reduced-motion: reduce)').matches, list = window.cases?.list ?? [];
const wait = (ms) => new Promise((done) => setTimeout(done, still ? 0 : ms));
const go = (id) => { document.getElementById(id).scrollIntoView({ behavior: still ? 'auto' : 'smooth' }); };
let busy = false, past = [], spot = 0, mood = 'calm';

function line(kind, ...kids) { const p = document.createElement('p'); p.className = kind; p.append(...kids); log.append(p); while (log.children.length > 160) log.firstChild.remove(); log.scrollTop = log.scrollHeight; return p; }
const say = (...kids) => line('out', ...kids), key = (text) => { const b = document.createElement('b'); b.textContent = text; return b; };
const link = (text, run) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', run); return b; };
const row = (name, text, run) => { const p = line('pair'); p.append(run ? link(name, run) : key(name), ` ${text}`); log.scrollTop = log.scrollHeight; };
const find = (word) => { const w = word.toLowerCase().replace(/[^a-z0-9]/g, ''); return !w ? -1 : /^[1-9]$/.test(w) ? (list[w - 1] ? w - 1 : -1) : list.findIndex((p) => `${p.path}${p.name}`.toLowerCase().replace(/[^a-z0-9]/g, '').includes(w)); };

const does = {
  help: ['what you can type', () => Object.entries(does).filter(([, v]) => v[0]).forEach(([name, v]) => row(name, v[0], name === 'open' ? null : () => run(name)))],
  whoami: ['who built this', () => { say('Divansab Harakuni, Software Engineer at ANVM Power Infra, Hubli.'); say('Android and web apps, from the first screen to the server behind it.'); }],
  projects: ['the four projects', () => { list.forEach((p, i) => row(`${i + 1}  ${p.path}`, p.what, () => run(`open ${i + 1}`))); say('Type open and a number, like open 2.'); }],
  open: ['a project, like: open arogya', (word) => { const i = find(word); if (i < 0) { say(word ? `There is no project called ${word}.` : 'Which one? Try open 2.'); return does.projects[1](); } say(`Opening ${list[i].name} ...`); return wait(350).then(() => window.cases.open(i, form.parentElement)); }],
  skills: ['what I work with', () => { const names = (c) => [...document.querySelectorAll(`.balls .${c}`)].map((li) => li.textContent).join(', '); row('apps', names('a')); row('backend', names('b')); row('languages', names('c')); row('tools', names('d')); row('also', document.getElementById('also').textContent); }],
  journey: ['how I got here', () => { document.querySelectorAll('.stops li').forEach((li) => row(li.querySelector('.year').textContent, li.querySelector('h3').textContent)); }],
  resume: ['my resume, on a screen', () => { const a = document.createElement('a'); a.href = 'Divansab_Harakuni_Resume.pdf'; a.download = ''; a.textContent = 'download the PDF'; say('Opening it. You can also ', a, '.'); return wait(450).then(() => window.cv?.open()); }],
  hire: ['the shortest way to my inbox', async () => { say('Permission granted. Taking you to the letter ...'); await wait(900); document.querySelector('.pick button')?.click(); go('contact'); }],
  hack: ['try to break in', hack],
  clear: ['wipe the screen', () => log.replaceChildren()],
  game: ['', async () => { say('Loading Stack the skills ...'); await wait(500); document.getElementById('play').click(); }],
  sudo: ['', (word) => (/hire/.test(word) ? does.hire[1]() : say('Nice try. The only thing you may do as root here is: sudo hire divansab'))],
  rm: ['', () => say('This site is read-only. Even for you.')], exit: ['', () => { say('Leaving by bike.'); go('journey'); }],
  date: ['', () => say(`${new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', dateStyle: 'full', timeStyle: 'short' }).format(new Date())}, in Hubli`)], echo: ['', (word) => say(word)],
};
const also = { ls: 'projects', about: 'whoami', contact: 'hire', email: 'hire', cat: 'open', cd: 'open', cls: 'clear', '?': 'help', man: 'help', history: 'journey', play: 'game', cv: 'resume', hi: 'whoami', hello: 'whoami' };

async function hack() {
  mood = 'alarm'; room.classList.add('alarm');
  for (const text of ['Looking for an open door ...', 'Door 22 is locked. Door 443 is open, like on every website.', 'Guessing the password ...']) { say(text); await wait(520); }
  const bar = say(''); for (let i = 0; i <= 24; i++) { bar.textContent = `[${'#'.repeat(i)}${'.'.repeat(24 - i)}] ${String(Math.round(i / 24 * 100)).padStart(3)}%`; await wait(48 + Math.random() * 50); }
  mood = 'won'; room.classList.remove('alarm'); room.classList.add('won'); const big = line('granted'); if (window.cases) window.cases.decode(big, 'Access granted', 900); else big.textContent = 'Access granted'; await wait(1100);
  say('There was nothing to steal: everything here is public.'); say('But you did find something hidden. Type ', link('game', () => run('game')), '.'); room.classList.remove('won'); mood = 'calm';
}

async function run(text, slow = true) {
  text = text.trim(); if (busy || !text) return; busy = true;
  const typed = line('in', ''); if (slow && !still) for (const ch of text) { typed.append(ch); log.scrollTop = log.scrollHeight; await wait(26); } else typed.textContent = text;
  past.push(text); spot = past.length; const [first, ...rest] = text.split(/\s+/), name = first.toLowerCase(), job = does[name] || does[also[name]];
  try { if (Object.hasOwn(does, name) || Object.hasOwn(also, name)) await job[1](rest.join(' ')); else { say(`${first}: command not found. Type `, link('help', () => run('help')), ' to see what works.'); } } finally { busy = false; log.scrollTop = log.scrollHeight; }
}
form.addEventListener('submit', (e) => { e.preventDefault(); const text = input.value; if (busy) return; input.value = ''; run(text, false); });
input.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowUp' || e.key === 'ArrowDown') { if (!past.length) return; e.preventDefault(); spot = Math.min(past.length, Math.max(0, spot + (e.key === 'ArrowUp' ? -1 : 1))); input.value = past[spot] ?? ''; }
  if (e.key === 'Tab' && input.value.trim() && !e.shiftKey) { const word = input.value.trim().toLowerCase(), names = [...Object.keys(does), ...list.map((p) => `open ${p.path}`)], hit = names.find((n) => n.startsWith(word) && n !== word); if (hit) { e.preventDefault(); input.value = hit; } }
});
room.querySelectorAll('.try button').forEach((b) => b.addEventListener('click', () => run(b.textContent)));
log.addEventListener('click', () => { if (matchMedia('(hover: hover)').matches && !getSelection().toString()) input.focus({ preventScroll: true }); });
new IntersectionObserver(async ([e], self) => { if (!e.isIntersecting) return; self.disconnect(); await run('whoami'); say('Type ', link('help', () => run('help')), ', or press one of the commands below.'); }, { threshold: .35 }).observe(log);

/* ---- The falling names ---- */
if (still) return;
const canvas = room.querySelector('canvas'), c = canvas.getContext('2d'), names = [...document.querySelectorAll('.balls li')].map((li) => li.textContent.toUpperCase().replace(/[^A-Z]/g, '')); let w = 0, h = 0, cols = [], on = false, last = 0;
const COLORS = { calm: ['#e2fff0', '#35c97c'], alarm: ['#ffd9d4', '#e0362c'], won: ['#ffffff', '#3ddc84'] }, STEP = 19;
const drop = (fresh) => ({ y: fresh ? -Math.random() * 30 | 0 : Math.random() * h / STEP | 0, name: names[Math.random() * names.length | 0], n: 0, pace: 1 + (Math.random() * 3 | 0) });
function fit() { w = canvas.width = canvas.offsetWidth; h = canvas.height = canvas.offsetHeight; cols = Array.from({ length: Math.ceil(w / STEP) }, () => drop(false)); c.textAlign = 'center'; c.font = '600 15px "JetBrains Mono", monospace'; }
let beat = 0;
function rain(t) {
  if (!on) return; requestAnimationFrame(rain); if (t - last < 55 || document.querySelector('dialog[open]')) return; last = t; beat++;
  c.fillStyle = '#040a14'; c.globalAlpha = .07; c.fillRect(0, 0, w, h); c.globalAlpha = 1; const [head, body] = COLORS[mood];
  cols.forEach((d, i) => { if (beat % d.pace) return; const x = i * STEP + STEP / 2, put = (n, color) => { const ch = d.name[n % (d.name.length + 2)]; if (!ch) return; c.fillStyle = '#040a14'; c.fillRect(x - STEP / 2, (d.y - d.n + n) * STEP - 15, STEP, STEP); c.fillStyle = color; c.fillText(ch, x, (d.y - d.n + n) * STEP); }; if (d.n) put(d.n - 1, body); put(d.n, head); d.y++; d.n++; if (d.y * STEP > h + 40) cols[i] = drop(true); });
}
new ResizeObserver(fit).observe(canvas); document.fonts?.ready.then(fit);
new IntersectionObserver(([e]) => { const was = on; on = e.isIntersecting; if (on && !was) requestAnimationFrame(rain); }).observe(room);
window.term = { run };
})();
