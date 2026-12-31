'use strict';
/* Stack the skills: a block slides over the tower, the player drops it, what hangs over is cut off.
   Runs only while its dialog is open. */
(() => {
const box = document.getElementById('game'), play = document.getElementById('play');
if (!box?.showModal) return;
play.hidden = false;

const canvas = box.querySelector('canvas'), c = canvas.getContext('2d');
const scoreText = box.querySelector('.score b'), bestText = box.querySelector('.best');
const board = box.querySelector('.board'), title = board.querySelector('h3'), text = board.querySelector('p'), start = board.querySelector('.pill i');
const mute = document.getElementById('mute');
const names = ['Git', 'HTML', 'CSS', 'JavaScript', 'React', 'Node.js', 'Express', 'SQL', 'Python', 'Django', 'PostgreSQL', 'Redis', 'Docker', 'GitHub Actions', 'Kotlin', 'Room', 'Jetpack Compose', 'Android Studio', 'Dart', 'Flutter', 'Firebase'];
const colors = ['#7fb4ff', '#f5efe1', '#ffcf7d', '#4f7cff', '#b9d5ff'];
const TALL = 40, DEEP = 13;

const memory = { get: () => { try { return +localStorage.getItem('stack-best') || 0; } catch { return 0; } }, set: (v) => { try { localStorage.setItem('stack-best', v); } catch { /* private window */ } } };
let W = 0, H = 0, base = 0, mode = 'ready', tower = [], block = null, falling = [], rings = [], cam = 0, shake = 0, combo = 0, note = { text: '', life: 0 }, best = memory.get(), last = 0, loop = 0;

/* ---- Sound ---- */
let audio = null, quiet = false;
function tone(freq, length = .16, type = 'triangle', loud = .12) {
  if (quiet) return;
  try {
    audio ||= new AudioContext();
    if (audio.state === 'suspended') audio.resume();
    const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(loud, t); g.gain.exponentialRampToValueAtTime(.0001, t + length);
    o.connect(g).connect(audio.destination); o.start(t); o.stop(t + length);
  } catch { /* no sound on this device */ }
}
const scale = [0, 2, 4, 7, 9];
const pitch = (n) => 262 * 2 ** ((scale[n % 5] + 12 * Math.floor(n / 5) % 36) / 12);

/* ---- Rules ---- */
function size() {
  const r = canvas.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
  const before = W;
  W = r.width; H = r.height; canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (before && before !== W) { const move = (W - before) / 2; for (const b of tower) b.x += move; if (block) block.x += move; }
  base = Math.min(W * .56, 250);
}
function begin() {
  tower = [{ x: (W - base) / 2, w: base, name: 'Divansab', color: '#dfe8ff' }];
  falling = []; rings = []; cam = 0; combo = 0; shake = 0; note.life = 0; mode = 'play';
  board.classList.add('off'); scoreText.textContent = '0'; best = memory.get(); bestText.textContent = best ? `Best ${best}` : '';
  next(); canvas.focus({ preventScroll: true });
}
function next() {
  const n = tower.length - 1, w = tower[n].w, left = n % 2 === 0;
  block = { w, x: left ? -w * .6 : W - w * .4, dir: left ? 1 : -1, speed: Math.min(W * (.5 + n * .034), W * 1.15), name: names[n], color: colors[n % colors.length] };
}
function drop() {
  if (mode !== 'play' || !block) return;
  const under = tower[tower.length - 1], b = block, n = tower.length, off = b.x - under.x, level = n;
  const lap = under.w - Math.abs(off);
  if (lap <= 0) {
    falling.push({ x: b.x, w: b.w, y: level * TALL, v: 0, spin: 0, turn: Math.sign(off) * 1.4, vx: b.dir * 60, color: b.color });
    block = null; shake = 9; tone(150, .45, 'sawtooth', .09); finish(false); return;
  }
  if (Math.abs(off) < 7) { // close enough counts as exact, and wins back some width
    combo += 1; b.x = under.x; b.w = under.w;
    if (combo > 1) { const more = Math.min(12, base - b.w); b.w += more; b.x -= more / 2; }
    rings.push({ level, x: b.x, w: b.w, life: 1 }); note = { text: combo > 1 ? `Exact, ${combo} in a row` : 'Exact', life: 1 };
    tone(pitch(n), .3); tone(pitch(n) * 1.5, .34, 'sine', .08);
  } else {
    combo = 0;
    const x = Math.max(b.x, under.x), cut = b.w - lap;
    falling.push({ x: off > 0 ? x + lap : b.x, w: cut, y: level * TALL, v: 0, spin: 0, turn: Math.sign(off) * 2, vx: Math.sign(off) * 70, color: b.color });
    b.x = x; b.w = lap; shake = 3; tone(pitch(n), .2);
  }
  tower.push({ x: b.x, w: b.w, name: b.name, color: b.color, land: 1 });
  scoreText.textContent = String(n);
  if (n === names.length) { block = null; finish(true); } else next();
}
function finish(won) {
  mode = 'over';
  const n = tower.length - 1, record = n > best;
  if (record) { best = n; memory.set(n); bestText.textContent = `Best ${n}`; }
  title.textContent = won ? 'The whole stack stands' : n === 0 ? 'Missed the first one' : `${n} of ${names.length} stacked`;
  text.textContent = won ? 'All 21 skills, one on top of the other. Well played.' : n < 7 ? 'Watch the block for one pass, then drop it.' : record ? 'That is your best tower so far.' : 'Close. An exact drop wins back some width.';
  start.textContent = 'Play again';
  if (won) [0, 2, 4, 7, 9, 12].forEach((s, i) => setTimeout(() => tone(523 * 2 ** (s / 12), .4), i * 110));
  setTimeout(() => { if (mode === 'over') board.classList.remove('off'); }, won ? 1500 : 750);
}

/* ---- Picture ---- */
const tint = (hex, k) => { const n = parseInt(hex.slice(1), 16); return `rgb(${[n >> 16, n >> 8 & 255, n & 255].map((v) => Math.round(k > 0 ? v + (255 - v) * k : v * (1 + k))).join(',')})`; };
function slab(x, y, w, color, name) {
  c.fillStyle = tint(color, .45); c.beginPath(); c.moveTo(x, y); c.lineTo(x + DEEP, y - DEEP * .7); c.lineTo(x + w + DEEP, y - DEEP * .7); c.lineTo(x + w, y); c.fill();
  c.fillStyle = tint(color, -.38); c.beginPath(); c.moveTo(x + w, y); c.lineTo(x + w + DEEP, y - DEEP * .7); c.lineTo(x + w + DEEP, y + TALL - DEEP * .7); c.lineTo(x + w, y + TALL); c.fill();
  c.fillStyle = color; c.fillRect(x, y, w, TALL);
  if (!name) return;
  c.font = '600 16px "Schibsted Grotesk", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
  if (c.measureText(name).width < w - 12) { c.fillStyle = '#10142b'; c.fillText(name, x + w / 2, y + TALL / 2 + 1); }
}
function draw() {
  const rise = Math.min(1, (tower.length - 1) / names.length);
  const sky = c.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, `rgb(${12 + rise * 40},${17 + rise * 74},${40 + rise * 150})`); sky.addColorStop(1, `rgb(${30 + rise * 90},${39 + rise * 120},${88 + rise * 150})`);
  c.fillStyle = sky; c.fillRect(0, 0, W, H);
  const floor = H - 118, at = (level) => floor - level * TALL + cam;
  c.save(); c.translate((Math.random() - .5) * shake, (Math.random() - .5) * shake);
  c.strokeStyle = '#ffffff14'; c.lineWidth = 1; // a faint rule for every fifth floor
  for (let i = 0; i <= 25; i += 5) { const y = at(i) + TALL; if (y > -20 && y < H + 20) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); } }
  c.fillStyle = '#080b1a'; c.fillRect(0, at(0) + TALL, W, H);
  tower.forEach((b, i) => { const y = at(i); if (y < H + TALL && y > -TALL * 2) slab(b.x, y + (b.land || 0) * 4, b.w, b.color, b.name); });
  for (const r of rings) { const g = (1 - r.life) * 34, y = at(r.level); c.globalAlpha = r.life; c.strokeStyle = '#fff'; c.lineWidth = 2; c.strokeRect(r.x - g, y - g * .5, r.w + g * 2, TALL + g); c.globalAlpha = 1; }
  if (block) slab(block.x, at(tower.length) - 10, block.w, block.color, block.name);
  for (const f of falling) { c.save(); c.translate(f.x + f.w / 2, at(0) - f.y + TALL / 2); c.rotate(f.spin); slab(-f.w / 2, -TALL / 2, f.w, f.color); c.restore(); }
  c.restore();
  if (note.life > 0) { c.globalAlpha = Math.min(1, note.life * 2); c.fillStyle = '#fff'; c.font = '400 26px Newsreader, Georgia, serif'; c.textAlign = 'center'; c.fillText(note.text, W / 2, Math.max(96, at(tower.length) - 70) - (1 - note.life) * 14); c.globalAlpha = 1; }
}
function frame(t) {
  loop = requestAnimationFrame(frame);
  const dt = Math.min((t - last) / 1000, .04); last = t;
  if (mode === 'play' && block) {
    block.x += block.dir * block.speed * dt;
    if (block.x > W - block.w * .4) block.dir = -1; else if (block.x < -block.w * .6) block.dir = 1;
  }
  // Up and out of the way while the text is shown
  const want = Math.max(0, tower.length * TALL - (H - 118) * .56) - (mode === 'play' ? 0 : Math.min(185, H * .34));
  cam += (want - cam) * (1 - Math.exp(-dt * 6)); shake *= Math.exp(-dt * 12);
  for (const f of falling) { f.v += 1500 * dt; f.y -= f.v * dt; f.x += f.vx * dt; f.spin += f.turn * dt; }
  falling = falling.filter((f) => f.y > -900);
  for (const r of rings) r.life -= dt * 2; rings = rings.filter((r) => r.life > 0);
  for (const b of tower) if (b.land) b.land = Math.max(0, b.land - dt * 9);
  note.life -= dt * 1.1;
  draw();
}

/* ---- Controls ---- */
play.addEventListener('click', () => {
  box.showModal(); size();
  mode = 'ready'; tower = [{ x: (W - base) / 2, w: base, name: 'Divansab', color: '#dfe8ff' }]; block = null; falling = []; rings = []; cam = -Math.min(185, H * .34);
  title.textContent = 'Build the whole stack'; text.textContent = 'A block slides across. Drop it on the one below. What hangs over is cut off. Click, tap or press space.'; start.textContent = 'Start';
  board.classList.remove('off'); scoreText.textContent = '0'; bestText.textContent = best ? `Best ${best}` : '';
  board.querySelector('button').focus();
  last = performance.now(); cancelAnimationFrame(loop); loop = requestAnimationFrame(frame);
});
board.querySelector('button').addEventListener('click', begin);
canvas.addEventListener('pointerdown', (e) => { e.preventDefault(); drop(); });
box.addEventListener('keydown', (e) => { if ((e.code === 'Space' || e.code === 'Enter') && e.target === canvas) { e.preventDefault(); if (!e.repeat) drop(); } });
document.getElementById('leave').addEventListener('click', () => box.close());
box.addEventListener('click', (e) => { if (e.target === box) { const r = box.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) box.close(); } });
box.addEventListener('close', () => { cancelAnimationFrame(loop); mode = 'ready'; play.focus({ preventScroll: true }); });
box.addEventListener('wheel', (e) => e.preventDefault(), { passive: false });
mute.addEventListener('click', () => { quiet = !quiet; mute.textContent = quiet ? 'Sound off' : 'Sound on'; mute.setAttribute('aria-pressed', quiet); if (mode === 'play') canvas.focus(); });
addEventListener('resize', () => { if (box.open) size(); });
window.stack = { state: () => ({ mode, n: tower.length - 1, block, under: tower[tower.length - 1], best, combo, W }), drop };
})();
