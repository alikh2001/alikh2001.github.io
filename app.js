'use strict';
/* Every scene is a tall section with a pinned view. The scroll position inside the section
   (0 to 1) is smoothed and drives the scene. Without the class "js" the page is a plain document. */
(() => {
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const part = (p, a, b) => clamp((p - a) / (b - a));
const ease = (t) => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
const out = (t) => 1 - (1 - t) ** 3;

{ // Local time beside the town
  const clock = $('#clock');
  const time = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  const tick = () => { clock.textContent = `Hubli, India, ${time.format(new Date())}`; };
  tick(); setInterval(tick, 20000);
}
if (!root.classList.contains('js')) return;

let W = innerWidth, H = innerHeight, narrow = false;
const view = { x: 0, y: 0 };

/* ---- 1. First screen: the screens pass by ---- */
const reel = $('.reel');
reel.append(...$$('.tile').map((t) => t.cloneNode(true)));
const tiles = $$('.tile');
let slide = 0;
function hero(dt, gone) {
  const w = tiles[0].offsetWidth, step = w * 1.09, all = step * tiles.length;
  slide = (slide + dt * W * 0.045) % all;
  tiles.forEach((tile, i) => {
    let x = (i * step - slide + all * 2) % all; // 0 to all
    x -= all / 2;
    const k = x / W;
    tile.style.visibility = Math.abs(k) > .85 ? 'hidden' : '';
    tile.style.transform = `translate3d(${x - w / 2}px, ${gone * -H * .12}px, ${Math.abs(k) ** 2 * W * .3 - W * .05}px) rotateY(${-k * 48}deg)`;
  });
}

/* ---- 2. About: read out word by word, then the numbers ---- */
const stats = $$('.stats dd');
{ // Screen readers get the statement as one sentence.
  const state = $('.state');
  state.setAttribute('aria-label', state.textContent);
  const wrap = (node) => {
    for (const child of [...node.childNodes]) {
      if (child.nodeType !== 3) { wrap(child); continue; }
      child.replaceWith(...child.textContent.split(/(\s+)/).filter(Boolean).map((bit) => {
        if (/^\s+$/.test(bit)) return ' ';
        const s = document.createElement('span');
        s.className = 'w'; s.textContent = bit; s.setAttribute('aria-hidden', 'true');
        return s;
      }));
    }
  };
  wrap(state);
}
const words = $$('.state .w');
let told = 0;
function about(dt, p, near) {
  const read = Math.max(part(near, .55, 1) * .45, part(p, 0, .45)) * words.length;
  words.forEach((w, i) => w.classList.toggle('on', i < read || p > .45));
  told = near > .7 ? Math.min(1, told + dt / 1.4) : 0;
  for (const dd of stats) {
    const text = mix(+(dd.dataset.from || 0), +dd.dataset.to, out(told)).toFixed(+(dd.dataset.fix || 0));
    if (dd.textContent !== text) dd.textContent = text;
  }
}

/* ---- 3. The screens, on the inside of a cylinder ---- */
const shots = $$('.work figure'), count = $('.count b');
for (const shot of shots) {
  const face = $('.face', shot), mirror = face.cloneNode(true), shade = document.createElement('div');
  mirror.classList.add('mirror'); mirror.setAttribute('aria-hidden', 'true'); $$('img', mirror).forEach((i) => { i.alt = ''; });
  shade.className = 'shade'; face.after(mirror, shade);
}
function work(p, near) {
  const f = part(p, .04, .96) * (shots.length - 1), w = $('.card').offsetWidth, step = narrow ? 48 : 41;
  const R = w / 2 / Math.tan(step / 2 * Math.PI / 180) * 1.05, now = Math.round(f);
  // The scroll rests a little on every screen.
  const base = Math.floor(f), at = base + ease(part(f - base, .16, .84));
  shots.forEach((shot, i) => {
    const d = i - at, a = d * step * Math.PI / 180, card = shot.firstElementChild;
    const seen = Math.abs(d) < 2.1;
    card.style.visibility = seen ? '' : 'hidden';
    shot.classList.toggle('on', i === now && near > .75);
    if (!seen) return;
    card.style.transform = `perspective(${W * 1.1}px) translate3d(${Math.sin(a) * R}px, ${(1 - near) * H * .18}px, ${R * (1 - Math.cos(a)) - (1 - near) * W * .35}px) rotateY(${-d * step}deg)`;
    card.lastElementChild.style.opacity = clamp(Math.abs(d) * .62, 0, .75);
    card.style.setProperty('--pan', `${clamp(.5 - d * .9) * 100}%`);
    shot.style.zIndex = Math.abs(d) < .5 ? 2 : 1;
  });
  const text = String(now + 1);
  if (count.textContent !== text) count.textContent = text;
}

/* ---- 4. The projects: four, with three steps each ---- */
const items = $$('.projects article'), picks = $$('.pick button'), sos = $('#sos');
for (const item of items) { const dash = document.createElement('div'); dash.className = 'dash'; dash.setAttribute('aria-hidden', 'true'); dash.innerHTML = '<i></i><i></i><i></i>'; $('ol', item).after(dash); }
let countdown = 0, sosAt = -1;
const sosFiles = ['sos-3', 'sos-2', 'sos-1', 'sos-ready'];
sosFiles.forEach((name) => { const i = new Image(); i.src = `img/${name}.jpg`; });
function projects(p, dt, near) {
  const f = clamp(p * items.length, 0, items.length - .001), now = Math.floor(f), local = f - now, step = Math.floor(local * 3);
  items.forEach((item, i) => {
    const on = i === now && near > .35;
    item.classList.toggle('on', on);
    if (i !== now) return;
    $$('li', item).forEach((li, k) => li.classList.toggle('on', k === step));
    $$('.dash i', item).forEach((d, k) => d.style.setProperty('--f', clamp(local * 3 - k)));
    const pics = $$('.view img', item), box = $('.view', item);
    box.style.setProperty('--step', step);
    if (box.classList.contains('phones')) pics.forEach((pic, k) => pic.classList.toggle('on', step === 0 ? k === 0 : step === 1 ? k === 1 : k === 2));
    else pics.forEach((pic, k) => pic.classList.toggle('on', k <= step));
  });
  picks.forEach((b, i) => b.setAttribute('aria-pressed', i === now));
  if (now === 1 && step === 2) { countdown += dt; } else countdown = 0;
  const frame = now === 1 && step === 2 ? Math.floor(countdown / .9) % 4 : 0;
  if (frame !== sosAt) { sosAt = frame; sos.src = `img/${sosFiles[frame]}.jpg`; }
}

/* ---- 5. The skills: balls that fall, collide and can be thrown ---- */
const pit = $('.balls'), balls = $$('.balls li').map((el) => ({ el, x: 0, y: 0, vx: 0, vy: 0, r: 40, a: 0 }));
let held = null, dropped = false;
const poke = { x: -999, y: -999, vx: 0, vy: 0 };
function layBalls() {
  const base = narrow ? clamp(Math.sqrt(W * H) * .072, 34, 62) : clamp(Math.sqrt(W * H) * .06, 44, 92);
  for (const ball of balls) {
    const longest = Math.max(...ball.el.textContent.split(' ').map((w) => w.length));
    ball.r = base * (longest > 8 ? 1.16 : longest > 6 ? 1.04 : longest < 4 ? .82 : .94);
    Object.assign(ball.el.style, { width: `${ball.r * 2}px`, height: `${ball.r * 2}px`, fontSize: `${Math.min(ball.r * .36, ball.r * 1.72 / (longest * .56))}px` });
  }
}
function drop() { balls.forEach((b, i) => { b.x = mix(b.r, W - b.r, Math.random()); b.y = -b.r - i * H * .07; b.vx = (Math.random() - .5) * 300; b.vy = 0; }); dropped = true; }
function throwUp() { for (const b of balls) { b.vy = -H * (1.3 + Math.random() * 1.1); b.vx += (Math.random() - .5) * W * .9; } }
function skills(dt) {
  if (!dropped) drop();
  const n = 3, h = Math.min(dt, .033) / n;
  for (let s = 0; s < n; s++) {
    for (const b of balls) {
      if (b === held) { b.vx = (poke.x - b.x) * 14; b.vy = (poke.y - b.y) * 14; } else b.vy += H * 2.4 * h;
      b.x += b.vx * h; b.y += b.vy * h; b.vx *= 1 - .5 * h; b.vy *= 1 - .1 * h;
      if (b !== held && !held) { // the pointer pushes
        const dx = b.x - poke.x, dy = b.y - poke.y, d = Math.hypot(dx, dy), reach = b.r + 34;
        if (d < reach && d > .1) { const push = (reach - d) / d; b.x += dx * push * .5; b.y += dy * push * .5; b.vx += dx / d * 90 + poke.vx * .12; b.vy += dy / d * 90 + poke.vy * .12; }
      }
    }
    for (let i = 0; i < balls.length; i++) for (let k = i + 1; k < balls.length; k++) {
      const a = balls[i], b = balls[k], dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, over = a.r + b.r - d;
      if (over <= 0) continue;
      const nx = dx / d, ny = dy / d, ma = a === held ? 0 : b === held ? 1 : .5;
      a.x -= nx * over * ma; a.y -= ny * over * ma; b.x += nx * over * (1 - ma); b.y += ny * over * (1 - ma);
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (v < 0) { const j = -v * .66; a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; }
    }
    for (const b of balls) {
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .45; } else if (b.x > W - b.r) { b.x = W - b.r; b.vx = -Math.abs(b.vx) * .45; }
      if (b.y > H - b.r) { b.y = H - b.r; b.vy = -Math.abs(b.vy) * .34; b.vx *= .985; if (Math.abs(b.vy) < 26) b.vy = 0; }
    }
  }
  poke.vx *= .8; poke.vy *= .8;
  for (const b of balls) { b.a = clamp(mix(b.a, b.vx * .05, .12), -28, 28); b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${Math.abs(b.a) < .1 ? 0 : b.a}deg)`; }
}
const place = (e) => { const box = pit.getBoundingClientRect(); const x = e.clientX - box.left, y = e.clientY - box.top; if (poke.x > -900) { poke.vx = (x - poke.x) * 30; poke.vy = (y - poke.y) * 30; } poke.x = x; poke.y = y; };
pit.addEventListener('pointermove', place);
pit.addEventListener('pointerdown', (e) => { place(e); held = balls.find((b) => b.el === e.target) || null; if (held && e.pointerType === 'mouse') { pit.setPointerCapture(e.pointerId); held.el.style.cursor = 'grabbing'; } });
const letGo = () => { if (held) held.el.style.cursor = ''; held = null; };
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) pit.addEventListener(type, (e) => { letGo(); if (type !== 'pointerup' || e.pointerType !== 'mouse') poke.x = poke.y = -999; });
$('.again').addEventListener('click', throwUp);

/* ---- 6. The journey: a dial of years ---- */
const tales = $$('.tale li'), run = $('.run'), hand = $('.hand'), big = $('.dial b');
const first = 2023, last = 2027, turn = (year) => mix(-225, 45, (year - first) / (last - first));
const dot = (deg, r) => [Math.cos(deg * Math.PI / 180) * r, Math.sin(deg * Math.PI / 180) * r];
{
  const line = (deg, a, b) => { const [x, y] = dot(deg, a), [u, v] = dot(deg, b); return `<line x1="${x}" y1="${y}" x2="${u}" y2="${v}"/>`; };
  let html = '';
  for (let m = 0; m <= (last - first) * 12; m++) {
    const deg = turn(first + m / 12), year = m % 12 === 0;
    html += line(deg, 200, year ? 216 : 206);
    if (year) { const [x, y] = dot(deg, 238); html += `<text x="${x}" y="${y}">${first + m / 12}</text>`; }
  }
  $('.ticks').innerHTML = html;
  const [ax, ay] = dot(-225, 180), [bx, by] = dot(45, 180), d = `M${ax} ${ay} A180 180 0 1 1 ${bx} ${by}`;
  for (const el of [$('.ring'), run]) { el.setAttribute('d', d); el.setAttribute('pathLength', 1); }
  run.style.strokeDasharray = '1 2';
  $('.dots').innerHTML = tales.map((li) => { const [x, y] = dot(turn(+li.dataset.at), 180); return `<circle cx="${x}" cy="${y}" r="7"/>`; }).join('');
}
function journey(p) {
  const f = part(p, .04, .58) * (tales.length - 1), base = Math.min(Math.floor(f), tales.length - 2), k = ease(part(f - base, .2, .8));
  const year = mix(+tales[base].dataset.at, +tales[base + 1].dataset.at, k), now = k > .5 ? base + 1 : base;
  hand.setAttribute('transform', `rotate(${turn(year)})`);
  run.style.strokeDashoffset = 1 - (year - first) / (last - first);
  run.style.opacity = year > first + .01 ? 1 : 0;
  tales.forEach((li, i) => li.classList.toggle('on', i === now));
  if (big.textContent !== tales[now].dataset.big) big.textContent = tales[now].dataset.big;
}

/* ---- The loop ---- */
const parts = $$('main > section').map((el) => ({ el, id: el.id, p: 0, enter: 0, top: 0, h: 0 }));
const by = Object.fromEntries(parts.map((s) => [s.id, s]));
const links = $$('.top nav a');
let snap = true;
function measure() {
  W = root.clientWidth; H = innerHeight; narrow = matchMedia('(max-width: 900px), (max-aspect-ratio: 1/1)').matches;
  for (const s of parts) { s.top = s.el.offsetTop; s.h = s.el.offsetHeight; }
  layBalls(); snap = true;
}
let last0 = performance.now();
function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min((t - last0) / 1000, .1); last0 = t;
  if (document.querySelector('dialog[open]')) return; // the game has the screen
  const y = scrollY, k = snap ? 1 : 1 - Math.exp(-dt * 9);
  for (const s of parts) {
    s.p = mix(s.p, clamp((y - s.top) / Math.max(1, s.h - H)), k);
    if (Math.abs(s.p - clamp((y - s.top) / Math.max(1, s.h - H))) < .00005) s.p = clamp((y - s.top) / Math.max(1, s.h - H));
    s.enter = clamp(1 - (s.top - y) / H);
    s.live = y + H > s.top && y < s.top + s.h;
  }
  snap = false;
  if (by.home.live && by.about.enter < 1) hero(dt, by.about.enter);
  if (by.about.live && by.work.enter < 1) about(dt, by.about.p, by.about.enter);
  if (by.work.live) work(by.work.p, by.work.enter);
  by.work.el.style.setProperty('--end', part(by.work.p, .965, 1));
  if (by.projects.live) projects(by.projects.p, dt, by.projects.enter);
  if (by.skills.live && by.skills.enter > .45 && by.journey.enter < 1) skills(dt);
  if (by.journey.live) journey(by.journey.p);
  for (const id of ['skills', 'journey', 'contact']) by[id].el.style.setProperty('--dome', `${(1 - by[id].enter) * 34}vh`);
  // Which scene lies under the menu
  let here = 'home';
  for (const s of parts) if (y >= s.top - 40) here = s.id;
  root.classList.toggle('light', here === 'skills' || here === 'journey' || here === 'about');
  links.forEach((a) => a.toggleAttribute('aria-current', a.hash === `#${here}`));
}

/* ---- Jumps: a short curtain, so that no scene flashes by ---- */
const veil = $('.veil');
function goTo(id, extra = 0) {
  const s = by[id]; if (!s) return;
  const inner = { about: .3, projects: extra }[id] || 0;
  veil.classList.add('on');
  setTimeout(() => {
    scrollTo({ top: s.top + inner * (s.h - H) + (id === 'home' ? 0 : 2), behavior: 'instant' });
    snap = true;
    setTimeout(() => veil.classList.remove('on'), 90);
  }, 280);
}
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  e.preventDefault();
  const id = a.hash.slice(1);
  goTo(id, a.dataset.go ? +a.dataset.go / items.length + .01 : 0);
  history.replaceState(null, '', a.hash);
});
picks.forEach((b, i) => b.addEventListener('click', () => goTo('projects', i / items.length + .01)));

addEventListener('pointermove', (e) => {
  view.x = e.clientX / W * 2 - 1; view.y = e.clientY / H * 2 - 1;
  const c = by.contact.el; if (by.contact.live) { c.style.setProperty('--gx', `${e.clientX}px`); c.style.setProperty('--gy', `${e.clientY - (by.contact.top - scrollY)}px`); }
}, { passive: true });

let lastW = 0;
addEventListener('resize', () => { if (innerWidth === lastW && matchMedia('(pointer: coarse)').matches) return; lastW = innerWidth; measure(); });
measure(); lastW = innerWidth;
document.fonts?.ready.then(measure);
addEventListener('load', () => { measure(); if (location.hash.length > 1 && by[location.hash.slice(1)]) goTo(location.hash.slice(1)); });
const face = $('.card-me img');
(face.decode ? face.decode() : Promise.resolve()).catch(() => {}).then(() => root.classList.add('on'));
requestAnimationFrame(frame);
addEventListener('load', async () => { // pictures are made ready early, so none holds up a scene
  for (const img of $$('.work img, .projects img')) { try { await img.decode(); } catch {} }
});
window.site = { by, goTo, balls };
})();
