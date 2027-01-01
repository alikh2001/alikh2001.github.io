'use strict';
/* One loop drives every scene from the scroll position, the pointer and the time.
   Without the class "js" (no script, or less motion asked for) the page is a plain, complete document. */
(() => {
const root = document.documentElement;
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;
const part = (v, a, b) => clamp((v - a) / (b - a));
const smooth = (t) => t * t * (3 - 2 * t);
const moving = root.classList.contains('js');

/* ---- Small things that work in both versions ---- */
{
  const clock = $('#clock'), tag = $('#tag-time'), time = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit' });
  const tick = () => { const now = time.format(new Date()); tag.textContent = now; clock.textContent = `Hubli, India, ${now}`; };
  tick(); setInterval(tick, 20000);

  const copy = $('#copy');
  if (navigator.clipboard) {
    copy.hidden = false;
    copy.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText($('#address').textContent); copy.textContent = 'Copied'; } catch { copy.textContent = 'Could not copy'; }
      setTimeout(() => { copy.textContent = 'Copy'; }, 2000);
    });
  }

  // The letter writes itself from the sentence and the name.
  const reasons = [['a job', 'A job for you'], ['a project', 'A project for you'], ['a question', 'A question for you']];
  const box = $('.pick'), mail = $('#mail'), from = $('#from'); let reason = 0;
  $$('.only').forEach((el) => { el.hidden = false; });
  box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'What you have for me'); box.textContent = '';
  const write = () => {
    const text = `Hi Divansab,\n\nI have ${reasons[reason][0]} for you.`, who = from.value.trim();
    $$('button', box).forEach((b, k) => b.setAttribute('aria-pressed', k === reason));
    $('#subject').textContent = reasons[reason][1]; $('#words').textContent = who ? `${text}\n\n${who}` : text;
    mail.href = `mailto:aliharkuni7@gmail.com?subject=${encodeURIComponent(reasons[reason][1])}&body=${encodeURIComponent(`${text}\n\n\n\n${who}`)}`;
  };
  reasons.forEach(([text], i) => {
    const b = document.createElement('button'); b.type = 'button'; b.textContent = text; b.addEventListener('click', () => { reason = i; write(); });
    box.append(i ? ' ' : '', b);
  });
  from.addEventListener('input', write); write();
}

const tabs = $$('.tabs button'), tour = $('#tour');
function openTab(tab) {
  const old = tour.cloneNode();
  tour.src = `img/${tab.dataset.img}.jpg`; tour.alt = tab.dataset.alt;
  for (const other of tabs) other.setAttribute('aria-pressed', other === tab);
  if (!moving) return;
  old.removeAttribute('id'); old.className = 'old'; old.alt = ''; tour.before(old);
  tour.animate([{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], { duration: 520, easing: 'cubic-bezier(.7,0,.2,1)' }).finished.finally(() => old.remove());
}
tabs.forEach((tab) => tab.addEventListener('click', () => openTab(tab)));
if (!moving) return;

let W = innerWidth, H = innerHeight, narrow = false;
const mouse = { x: 0, y: 0, tx: 0, ty: 0, seen: false };
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

/* ---- The name: sixteen tiles. Both names have eight letters, and every letter turns over to show something I work with. ---- */
const FACE = 'Archivo, "Arial Narrow", sans-serif';
const INK = '#0b1130', RED = '#d81f1a', SKY = '#b9d6ff', BLUE = '#2a5ff0', SUN = '#ffb15c', PLUM = '#3b1c6b', WHITE = '#ffffff';
const me = new Image(); me.src = 'img/profile.webp';
const pen = {
  disc(c, x, y, r, color) { c.fillStyle = color; c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 7); c.fill(); },
  bar(c, x, y, w, h, color, r = 2.5) { c.fillStyle = color; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); },
  line(c, pts, color, w, close) { c.strokeStyle = color; c.lineWidth = w; c.lineJoin = c.lineCap = 'round'; c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); if (close) c.closePath(); c.stroke(); },
  arc(c, x, y, r, a, b, color, w) { c.strokeStyle = color; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.arc(x, y, r, a, b); c.stroke(); },
  tick(c, x, y, s, color, w, k = 1) { const a = clamp(k * 2.4), b = part(k, .4, 1), p = [[x - s, y], [x - s + s * .7 * a, y + s * .7 * a]]; if (b) p.push([x - s * .3 + s * 1.3 * b, y + s * .7 - s * 1.4 * b]); pen.line(c, p, color, w); },
};
/* letter, word, front, letter colour, back, drawing. The drawing gets a field 100 wide with its middle at 0, 0. */
const TILES = [
  ['D', 'Dashboards', RED, WHITE, WHITE, (c, t) => { const k = .62 + Math.sin(t * 1.1) * .26; pen.arc(c, 0, -14, 23, 0, 6.3, '#0b11301f', 9); pen.arc(c, 0, -14, 23, -1.57, -1.57 + 6.28 * k, RED, 9); c.fillStyle = INK; c.font = `900 15px ${FACE}`; c.fillText(`${Math.round(k * 100)}%`, 0, -13); [.5, .9, .65, .8].forEach((v, i) => { const h = 20 * v * (.75 + .25 * Math.sin(t * 2 + i * 1.9)); pen.bar(c, -26 + i * 14, 42 - h, 10, h, i === 1 ? BLUE : SKY); }); }],
  ['I', 'Ideas', SKY, INK, INK, (c, t) => { const k = t % 2.6, on = k < .12 || (k > .2 && k < 2.3) ? 1 : .18, g = on === 1 ? 1 + Math.sin(t * 5) * .05 : .6; c.globalAlpha = .16 * on; pen.disc(c, 0, -14, 40 * g, SUN); c.globalAlpha = 1; for (let i = 0; i < 7; i++) { const a = -Math.PI + i * Math.PI / 6; if (on === 1) pen.line(c, [[Math.cos(a) * 30, -14 + Math.sin(a) * 30], [Math.cos(a) * 37 * g, -14 + Math.sin(a) * 37 * g]], SUN, 3.2); } c.fillStyle = on === 1 ? SUN : '#4a548a'; c.beginPath(); c.arc(0, -14, 22, 2.45, .69); c.quadraticCurveTo(10, 10, 9, 18); c.lineTo(-9, 18); c.quadraticCurveTo(-10, 10, -17, 0); c.fill(); pen.line(c, [[-6, 15], [-7, -8], [0, -2], [7, -8], [6, 15]], on === 1 ? RED : '#8b94c4', 2.4); pen.bar(c, -9, 22, 18, 5, WHITE); pen.bar(c, -9, 29, 18, 5, WHITE); pen.bar(c, -5, 36, 10, 5, WHITE); }],
  ['V', 'Vitals', BLUE, WHITE, WHITE, (c, t) => { const b = t % 1.1, s = 1 + .16 * Math.exp(-b * 7) + .1 * Math.exp(-Math.abs(b - .28) * 12); c.save(); c.translate(0, -16); c.scale(s, s); c.fillStyle = RED; c.beginPath(); c.moveTo(0, 22); c.bezierCurveTo(-34, 0, -24, -24, -9, -20); c.quadraticCurveTo(-2, -18, 0, -10); c.quadraticCurveTo(2, -18, 9, -20); c.bezierCurveTo(24, -24, 34, 0, 0, 22); c.fill(); c.restore(); const pts = []; for (let x = -50; x <= 50; x += 1.6) { const q = ((x / 46 + t / 1.1) % 1 + 1) % 1; pts.push([x, 30 - (q > .42 && q < .5 ? 15 * Math.sin((q - .42) / .08 * 3.14) : q >= .5 && q < .57 ? -9 * Math.sin((q - .5) / .07 * 3.14) : 0)]); } pen.line(c, pts, BLUE, 3); }],
  ['A', 'Attendance', SUN, INK, INK, (c, t) => { c.save(); c.beginPath(); c.arc(0, -6, 27, 0, 7); c.fillStyle = SKY; c.fill(); c.clip(); if (me.naturalWidth) c.drawImage(me, -27, -33, 54, 54); c.restore(); const k = t % 3, r = 35; for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) pen.line(c, [[x * r, -6 + y * (r - 11)], [x * r, -6 + y * r], [x * (r - 11), -6 + y * r]], k > 1.5 ? '#3ddc84' : WHITE, 3.4); if (k < 1.5) pen.bar(c, -33, -6 + Math.sin(k * 4.2) * 29, 66, 2.4, SUN, 1); else { pen.disc(c, 22, 18, 11 * Math.min(1, (k - 1.5) * 6), '#3ddc84'); pen.tick(c, 21, 18, 5, INK, 3.2, part(k, 1.65, 2)); } }],
  ['N', 'Node.js', WHITE, BLUE, BLUE, (c, t) => { const hex = (r, a = 0) => [0, 1, 2, 3, 4, 5].map((i) => [Math.sin(i * 1.0472 + a) * r, -4 + Math.cos(i * 1.0472 + a) * r]); pen.line(c, hex(32), WHITE, 4.5, true); const p = hex(32), s = Math.floor(t * 1.6) % 6, f = smooth((t * 1.6) % 1), a = p[s], b = p[(s + 1) % 6]; for (const [x, y] of p) { pen.line(c, [[0, -4], [x, y]], '#ffffff55', 1.8); pen.disc(c, x, y, 4.4, WHITE); } pen.disc(c, 0, -4, 9 + Math.sin(t * 5) * 1.2, SUN); pen.disc(c, mix(a[0], b[0], f), mix(a[1], b[1], f), 5.4, SUN); }],
  ['S', 'SOS', RED, WHITE, SUN, (c, t) => { const k = t % 1, n = 3 - Math.floor(t) % 3; for (const o of [0, .5]) { const q = (k + o) % 1; c.globalAlpha = 1 - q; pen.arc(c, 0, -6, 24 + q * 24, 0, 6.3, RED, 3.5); } c.globalAlpha = 1; pen.disc(c, 0, -6, 26 - Math.exp(-k * 9) * 3, RED); c.fillStyle = WHITE; c.font = `900 ${34 + Math.exp(-k * 9) * 9}px ${FACE}`; c.fillText(n, 0, -4); }],
  ['A', 'Approvals', PLUM, SUN, SUN, (c, t) => { const k = t % 2.2, f = part(k, 1.5, 2.1) ** 2; pen.bar(c, -24, -34, 56, 64, '#0b113022', 5); c.save(); c.translate(f * 110, 0); c.rotate(f * .35); pen.bar(c, -29, -39, 56, 66, WHITE, 5); [0, 1, 2].forEach((i) => pen.bar(c, -21, -29 + i * 9, [30, 38, 24][i], 4, i ? '#0b113040' : INK, 2)); pen.disc(c, 9, 10, 13 * Math.min(1, part(k, .45, .62) * 1.1), RED); pen.tick(c, 8, 10, 6, WHITE, 3.6, part(k, .62, .95)); c.restore(); }],
  ['B', 'Backend', BLUE, WHITE, INK, (c, t) => { for (let i = 0; i < 4; i++) { const y = -40 + i * 21; pen.bar(c, -32, y, 64, 17, i === Math.floor(t * 1.5) % 4 ? BLUE : '#27346f', 4); for (let j = 0; j < 3; j++) pen.disc(c, -24 + j * 8, y + 8.5, 2.5, Math.sin(t * (5 + i) + j * 2 + i) > 0 ? '#3ddc84' : '#ffffff40'); const w = 12 + 14 * (Math.sin(t * 3 + i * 1.7) + 1) / 2; pen.bar(c, 0, y + 6.5, 26, 4, '#ffffff30', 2); pen.bar(c, 0, y + 6.5, w, 4, SUN, 2); } }],
  ['H', 'Hubli', SUN, INK, SKY, (c, t) => { const k = t % 1.5, up = Math.abs(Math.sin(Math.min(k, 1) * Math.PI)) * 16; pen.line(c, [[-60, 20], [-18, 30], [12, 24], [60, 38]], WHITE, 7); pen.line(c, [[-30, 60], [-18, 30], [-26, -50]], WHITE, 5); pen.line(c, [[30, 60], [12, 24], [34, -50]], WHITE, 5); c.fillStyle = '#0b113033'; c.beginPath(); c.ellipse(0, 28, 12 - up * .3, 4 - up * .1, 0, 0, 7); c.fill(); c.save(); c.translate(0, -up); c.fillStyle = RED; c.beginPath(); c.moveTo(0, 27); c.bezierCurveTo(-8, 10, -22, 2, -22, -14); c.arc(0, -14, 22, Math.PI, 0); c.bezierCurveTo(22, 2, 8, 10, 0, 27); c.fill(); pen.disc(c, 0, -14, 9, WHITE); c.restore(); }],
  ['A', 'Android apps', BLUE, WHITE, SKY, (c, t) => { const s = Math.floor(t / 1.1), f = smooth(clamp((t / 1.1 - s) * 2)); pen.bar(c, -23, -44, 46, 84, INK, 8); c.save(); c.beginPath(); c.rect(-19, -38, 38, 72); c.clip(); for (const o of [0, 1]) { const x = (o - f) * 40, n = s + o; pen.bar(c, -19 + x, -38, 38, 72, [WHITE, RED, SUN, BLUE][n % 4], 3); const dark = n % 4 === 0 ? '#0b113030' : '#ffffff80'; pen.bar(c, -14 + x, -31, 20, 5, n % 4 ? WHITE : INK, 2); for (let i = 0; i < 3; i++) pen.bar(c, -14 + x, -19 + i * 16, 28, 12, dark, 3); } c.restore(); }],
  ['R', 'React', RED, WHITE, INK, (c, t) => { for (let i = 0; i < 3; i++) { c.save(); c.translate(0, -5); c.rotate(i * 1.0472 + t * .35); c.strokeStyle = SKY; c.lineWidth = 3.4; c.beginPath(); c.ellipse(0, 0, 36, 13.5, 0, 0, 7); c.stroke(); const a = t * 2.4 + i * 2.1; pen.disc(c, Math.cos(a) * 36, Math.sin(a) * 13.5, 4.4, SUN); c.restore(); } pen.disc(c, 0, -5, 6.5, SKY); }],
  ['A', 'APIs', SKY, INK, PLUM, (c, t) => { c.fillStyle = WHITE; c.font = `800 62px ${FACE}`; c.fillText('{', -32, -7); c.fillText('}', 32, -7); for (let i = 0; i < 3; i++) { const q = (t * .9 + i / 3) % 1; pen.disc(c, -17 + q * 34, -14, 4 * Math.sin(q * 3.14), SUN); pen.disc(c, 17 - q * 34, 2, 4 * Math.sin(q * 3.14), SKY); } }],
  ['K', 'Kotlin', PLUM, SUN, WHITE, (c, t) => { const rows = [[0, 14, 22], [8, 20, 12], [8, 10, 26], [16, 24, 8], [8, 16, 14], [0, 10, 0]], k = (t * 15 + 34) % 92; let left = k; rows.forEach(([x, a, b], i) => { const y = -40 + i * 14, n = clamp(left, 0, a), m = clamp(left - a, 0, b) * 1.15; left -= a + b * .6; if (n) pen.bar(c, -34 + x, y, n * 1.15, 6, i % 2 ? BLUE : PLUM, 3); if (m > 1) pen.bar(c, -34 + x + a * 1.15 + 4, y, m, 6, i % 3 ? SUN : RED, 3); if (left < 0 && left > -(a + b * .6) && Math.sin(t * 9) > -.3) pen.bar(c, -34 + x + n * 1.15 + (m > 1 ? m + 4 : 0) + 3, y - 2, 2.6, 10, INK, 1); }); }],
  ['U', 'UI design', WHITE, RED, RED, (c, t) => { const on = smooth(clamp(Math.sin(t * 1.9) * 3 + .5)), v = .5 + Math.sin(t * 1.2) * .4; pen.bar(c, -24, -41, 48, 25, on > .5 ? SUN : '#ffffff55', 12.5); pen.disc(c, mix(-11.5, 11.5, on), -28.5, 9.5, WHITE); pen.bar(c, -34, -2, 68, 5, '#ffffff55', 2.5); pen.bar(c, -34, -2, 68 * v, 5, WHITE, 2.5); pen.disc(c, -34 + 68 * v, .5, 7, WHITE); const p = Math.max(0, Math.sin(t * 2.6)) ** 8 * 2.4; pen.bar(c, -28 + p, 18 + p * .5, 56 - p * 2, 20 - p, WHITE, 10); pen.bar(c, -13, 26, 26, 4.5, RED, 2); }],
  ['N', 'Notifications', BLUE, WHITE, WHITE, (c, t) => { const k = t % 2, a = Math.sin(k * 17) * Math.exp(-k * 2.3) * .42; c.save(); c.translate(0, -38); c.rotate(a); c.fillStyle = BLUE; c.beginPath(); c.moveTo(-27, 54); c.quadraticCurveTo(-19, 44, -19, 26); c.arc(0, 23, 19, Math.PI, 0); c.quadraticCurveTo(19, 44, 27, 54); c.closePath(); c.fill(); pen.disc(c, 0, 2, 4.5, BLUE); pen.disc(c, -Math.sin(a) * 20, 60, 6, BLUE); c.restore(); const s = 1 + Math.exp(-k * 6) * .35; pen.disc(c, 19, -28, 11 * s, RED); c.fillStyle = WHITE; c.font = `900 ${15 * s}px ${FACE}`; c.fillText(1 + Math.floor(t / 2) % 9, 19, -27); }],
  ['I', 'Internship', RED, WHITE, SKY, (c, t) => { const k = (t * 1.3) % 6; pen.bar(c, -34, -42, 68, 78, WHITE, 6); pen.bar(c, -34, -42, 68, 15, RED, 5); for (const x of [-17, 17]) pen.bar(c, x - 2.5, -48, 5, 12, INK, 2); ['FEB', 'MAR', 'APR', 'MAY'].forEach((m, i) => { const x = i % 2 ? 2.5 : -29, y = i < 2 ? -21 : 6, f = part(k, i + .2, i + .7); pen.bar(c, x, y, 26.5, 23, f ? BLUE : '#0b113014', 4); if (f) pen.tick(c, x + 13, y + 11.5, 6, WHITE, 3.4, f); else { c.fillStyle = INK; c.font = `800 10px ${FACE}`; c.fillText(m, x + 13.2, y + 12); } }); }],
];
const quilt = $('.quilt'), dive = $('.dive'), tiles = TILES.map(([ch, word, front, letter, back, draw], i) => {
  const el = document.createElement('div'), flip = document.createElement('div'), a = document.createElement('div'), b = document.createElement('div'), big = document.createElement('b'), canvas = document.createElement('canvas'), label = document.createElement('span');
  el.className = `tile s${i % 5}`; flip.className = 'flip'; a.className = 'front'; b.className = 'back'; big.textContent = ch; label.textContent = word; a.style.background = front; a.style.color = letter; b.style.background = back; label.style.color = [INK, BLUE, RED, PLUM].includes(back) ? WHITE : INK;
  a.append(big); b.append(canvas, label); flip.append(a, b); el.append(flip); quilt.append(el);
  const tile = { el, big, ch, draw, ink: canvas.getContext('2d'), until: 0, on: false, held: false, moved: -9, phase: i * .37 };
  el.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { tile.held = true; turnTile(tile, true); } });
  el.addEventListener('pointerleave', () => { if (tile.held) { tile.held = false; tile.until = performance.now() / 1000 + .6; } });
  el.addEventListener('click', () => { turnTile(tile, true); tile.until = performance.now() / 1000 + 3; }); return tile;
});
function turnTile(tile, on) { if (tile.on === on) return; tile.on = on; tile.moved = performance.now() / 1000; tile.el.classList.toggle('on', on); }
const deck = { order: [5, 11, 3, 14, 9, 2, 12, 6, 15, 1, 10, 4, 0, 13, 7, 8], next: 0, wait: 1.2 };
function quiltLayout(from, to) {
  const cols = W < H ? 4 : 8, rows = 16 / cols, d = Math.min(2, devicePixelRatio || 1); quilt.style.setProperty('--cols', cols); Object.assign(quilt.style, { top: `${from}px`, height: `${to - from}px` });
  const r = tiles[0].el, w = r.offsetWidth, h = r.offsetHeight, pad = 26 * w / 160, probe = document.createElement('canvas').getContext('2d'); Object.assign(deck, { w, h, x: quilt.offsetLeft + r.offsetLeft + w / 2, y: from + r.offsetTop + h / 2, top: from, rows });
  deck.word = Math.min(w * .125, 21); deck.cx = quilt.offsetWidth / 2 - (deck.x - quilt.offsetLeft); deck.cy = (to - from) / 2 - (deck.y - from); quilt.style.setProperty('--word', `${deck.word}px`); probe.font = `900 100px ${FACE}`; const cap = probe.measureText('H').actualBoundingBoxAscent / 100, size = Math.min(h * .74 / cap, w * 1.72);
  for (const tile of tiles) { // every letter takes the width of the typeface that fills its tile
    const wide = probe.measureText(tile.ch).width / 100 * size, k = (w - pad) / wide, st = clamp(k * 100, 62, tile.ch === 'I' ? 118 : 125); tile.big.style.font = `900 ${size}px/1 ${FACE}`; tile.big.style.fontStretch = `${st}%`; tile.big.style.transform = `translateY(${size * (.5 - (1 - cap) / 2 - .5) * 0 + size * .02}px) scaleX(${clamp(k / (st / 100), .74, 1.16)})`;
    const c = tile.ink.canvas; c.width = Math.round(w * d); c.height = Math.round(h * d);
  }
}
function paint(tile, t) { const c = tile.ink, W0 = c.canvas.width, H0 = c.canvas.height, free = H0 * .93 - deck.word * W0 / deck.w * 1.2, s = Math.min(W0 / 100, free / 98); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W0, H0); c.setTransform(s, 0, 0, s, W0 / 2, free * .52); c.textAlign = 'center'; c.textBaseline = 'middle'; tile.draw(c, t + tile.phase); }
function quiltFrame(z, t) {
  const now = performance.now() / 1000;
  if (intro === 0 && z < .02 && now > deck.wait) { const tile = tiles[deck.order[deck.next++ % 16]]; deck.wait = now + 1.7; if (!tile.on) { turnTile(tile, true); tile.until = now + 2.9; } }
  for (const tile of tiles) { if (intro === 0 && tile.on && !tile.held && now > tile.until) turnTile(tile, false); if (tile.on || now - tile.moved < .8) paint(tile, t); }
  // The camera goes into the first tile, which is the dashboard of the app
  const e = z * z * (3 - 2 * z), q = (Math.max(W / deck.w, H / deck.h) * 1.03) ** z, wide = deck.w * q, tall = deck.h * q, cx = mix(deck.x, W / 2, e), cy = mix(deck.y, H / 2, 1 - (1 - z) ** 3), s = mix(Math.min(1, Math.max(wide / W, tall / H)), 1, part(z, .55, 1)), calm = 1 - part(z, 0, .1);
  quilt.style.transformOrigin = `${deck.x - quilt.offsetLeft}px ${deck.y - deck.top}px`;
  quilt.style.transform = `translate(${cx - deck.x}px, ${cy - deck.y}px) scale(${q})${calm ? ` translate(${deck.cx}px, ${deck.cy}px) perspective(1500px) rotateX(${-mouse.y * 4 * calm}deg) rotateY(${mouse.x * 4 * calm}deg) translate(${-deck.cx}px, ${-deck.cy}px)` : ''}`;
  dive.style.opacity = part(z, .01, .09); dive.style.visibility = z > .01 ? '' : 'hidden'; tiles[0].el.style.visibility = z > .09 ? "hidden" : "";
  dive.style.transform = `translate(${cx - W / 2}px, ${cy - H / 2}px) scale(${s})`; dive.style.clipPath = `inset(${Math.max(0, (H - tall / s) / 2)}px ${Math.max(0, (W - wide / s) / 2)}px round ${(1 - z) * 14 / s}px)`;
}

/* ---- 1 and 2. The film: name, letter, app, layers, app ---- */
const stage = $('.stage'), hero = $('.hero'), heroText = $('.hero-text'), top = $('.top'), slot = $('.slot'), rig = $('.rig');
const told = $('.told'), tabBox = $('.tabs'), steps = $$('.steps li');
const plates = ['screen', 'app', 'api', 'data', 'server'].map((n) => $(`.plate.${n}`));
const PACE = 1.2; // film time per screen of scrolling
let box = { w: 1, h: 1, cx: 0, cy: 0 }, intro = 1, locked = false, jolt = -9999, ready = false;

function filmLayout() {
  const style = getComputedStyle(heroText), head = top.offsetTop + top.offsetHeight;
  quiltLayout(head + H * .022, H - heroText.offsetHeight - parseFloat(style.bottom) - H * .026);
  rig.style.transform = 'none';
  const s = slot.getBoundingClientRect(), g = stage.getBoundingClientRect();
  box = { w: s.width, h: s.height, cx: s.left + s.width / 2 - g.left, cy: s.top + s.height / 2 - g.top };
  rig.style.setProperty('--w', `${s.width}px`);
}
function film(y, t) {
  const zoom = part(y, 0, 1) ** 1.15;
  hero.style.visibility = y < 1.14 ? 'visible' : 'hidden';
  if (y < 1.14) {
    hero.style.opacity = 1 - part(y, 1.02, 1.12);
    quiltFrame(zoom, t);
    if (!root.classList.contains('opening')) { heroText.style.opacity = 1 - part(zoom, 0, .03); heroText.style.pointerEvents = y > .1 ? 'none' : ''; }
  }
  // The app fills the window, comes apart, and closes again.
  const open = smooth(part(y, 1.14, 2.05)) * (1 - part(y, 3.95, 4.6) ** 2.2), away = smooth(part(y, 1.14, 1.8));
  const full = Math.max(W / box.w, H / box.h), scale = mix(full, 1, away) * mix(1, narrow ? .6 : .68, open);
  const step = (y - 2.05) / .45, go = clamp(step / 4);
  const x = mix(W / 2 - box.cx, 0, away) + (narrow ? 20 : box.w * .09) * open;
  const lift = mix(H / 2 - box.cy, 0, away) + (narrow ? 20 : box.h * .03) * open - box.h * .3 * go * open;
  const gap = mix(2, box.w * .24, open), age = (performance.now() - jolt) / 420, shake = age < 1 ? (1 - age) ** 2 * 11 : 0, tilt = away * (1 - open * .6);
  rig.style.transform = `translate(${x + shake * Math.sin(age * 40)}px, ${lift + shake * Math.cos(age * 34)}px) perspective(${mix(2000, 1500, away)}px) scale(${scale}) rotateX(${56 * open - mouse.y * 7 * tilt}deg) rotateY(${mouse.x * 9 * tilt}deg) rotateZ(${-36 * open}deg) translateZ(${gap * 2 * open}px)`;
  const active = step >= 0 && step < 4 ? Math.floor(step) : -1;
  plates.forEach((plate, i) => {
    const k = step - (i - 1), out = i === 0 ? 0 : smooth(part(k, 0, .3)) * (1 - smooth(part(k, .85, 1.15)));
    plate.style.transform = `translate3d(${(narrow ? -40 : -31) * out}%, 0, ${-gap * i}px)`;
    plate.style.visibility = i === 0 || open > .01 ? 'visible' : 'hidden';
    plate.classList.toggle('hit', open > .5 && (i === 0 ? step > -.6 && step < 0 : i - 1 === active));
  });
  steps.forEach((li, i) => { li.classList.toggle('on', i === active); li.style.opacity = active < 0 || active === i ? 1 : .42; });
  const text = smooth(part(y, 1.55, 1.95)); told.style.opacity = text; told.style.transform = `translateY(${(1 - text) * 40}px)`;
  const together = y >= 4.6; if (together && !locked && y < 5) { jolt = performance.now(); burst(); } locked = together;
  const done = part(y, 4.62, 4.75); tabBox.style.opacity = done; tabBox.style.visibility = done ? 'visible' : 'hidden';
}
/* Sparks when the layers lock together */
const sparkBox = document.createElement('canvas'), spark = sparkBox.getContext('2d'); let sparks = [];
sparkBox.className = 'sparks'; sparkBox.setAttribute('aria-hidden', 'true'); $('.anvm').append(sparkBox);
function burst() {
  sparkBox.width = W; sparkBox.height = H;
  for (let i = narrow ? 110 : 240; i--;) {
    const a = Math.random() * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), reach = Math.min(box.w / 2 / Math.abs(c), box.h / 2 / Math.abs(s)), v = 160 + Math.random() ** 2 * 900;
    sparks.push({ x: box.cx + c * reach, y: box.cy + s * reach, vx: c * v, vy: s * v - 120, life: .45 + Math.random() * .8, age: 0, color: ['255,255,255', '255,90,79', '185,214,255'][i % 3] });
  }
}
function fly(dt) {
  if (!sparks.length) return;
  spark.clearRect(0, 0, W, H); spark.lineCap = 'round';
  sparks = sparks.filter((s) => (s.age += dt) < s.life);
  for (const s of sparks) {
    s.vy += 900 * dt; s.vx *= 1 - 1.4 * dt; s.x += s.vx * dt; s.y += s.vy * dt; const left = 1 - s.age / s.life;
    spark.strokeStyle = `rgba(${s.color},${left})`; spark.lineWidth = 1.2 + 2.2 * left; spark.beginPath(); spark.moveTo(s.x, s.y); spark.lineTo(s.x - s.vx * .028, s.y - s.vy * .028); spark.stroke();
  }
}
let handsOff = true;
for (const type of ['click', 'focusin', 'pointerenter']) tabBox.addEventListener(type, () => { handsOff = false; });
setInterval(() => { const y = scrollY / H * PACE; if (handsOff && !document.hidden && y > 4.75 && y < 5.9) openTab(tabs[(tabs.findIndex((t) => t.getAttribute('aria-pressed') === 'true') + 1) % tabs.length]); }, 2600);

/* ---- 3. About: the words light up, the badge swings, the numbers count ---- */
const aboutBox = $('.about'), state = $('.state'), hang = $('.hang'), tag = $('.tag'), stats = $$('.stats dd');
state.setAttribute('aria-label', state.textContent);
(function wrap(el) {
  for (const node of [...el.childNodes]) {
    if (node.nodeType !== 3) { wrap(node); continue; }
    node.replaceWith(...node.textContent.split(/(\s+)/).filter(Boolean).map((w) => { if (!w.trim()) return w; const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = w; return s; }));
  }
})(state);
const words = $$('.w', state); let sway = .42, swing = 0, grab = null, counted = -1;
stats.forEach((dd) => { dd.dataset.end = dd.textContent; });
function about(p, dt, rush) {
  const lit = part(p, -.5, .3) * words.length * 1.04;
  words.forEach((w, i) => w.classList.toggle('on', i < lit));
  // The badge is a pendulum: scrolling pushes it, and it can be pulled.
  if (grab) { const r = aboutBox.getBoundingClientRect(), x = hang.offsetLeft + hang.offsetWidth / 2 + r.left; const goal = clamp(-Math.atan2(grab.x - x, Math.max(60, grab.y - $('.about .sheet').getBoundingClientRect().top)) + grab.off, -1, 1); swing = (goal - sway) / Math.max(dt, .008) * .5; sway = mix(sway, goal, .35); }
  else { swing += (-15 * Math.sin(sway) - .9 * swing + clamp(rush * .0011, -3.4, 3.4) + (fine ? mouse.x * .25 : 0)) * dt; sway = clamp(sway + swing * dt, -1, 1); }
  hang.style.transform = `rotate(${sway * 57.3}deg)`; tag.style.transform = `perspective(900px) rotateY(${clamp(swing * 7, -24, 24)}deg)`;
  if (counted < 0 && p > -.25) counted = 0;
  if (counted >= 0 && counted < 1.5) {
    counted += dt; const k = 1 - (1 - part(counted, 0, 1.4)) ** 4;
    for (const dd of stats) { const to = +dd.dataset.to, fix = +(dd.dataset.fix || 0); dd.textContent = k >= 1 ? dd.dataset.end : mix(+(dd.dataset.from || 0), to, k).toFixed(fix); }
  }
}
tag.addEventListener('pointerdown', (e) => {
  const r = aboutBox.getBoundingClientRect(), x = hang.offsetLeft + hang.offsetWidth / 2 + r.left;
  grab = { x: e.clientX, y: e.clientY, off: sway + Math.atan2(e.clientX - x, Math.max(60, e.clientY - $('.about .sheet').getBoundingClientRect().top)) }; if (e.pointerType === 'mouse') { tag.setPointerCapture(e.pointerId); e.preventDefault(); }
});
tag.addEventListener('pointermove', (e) => { if (grab) { grab.x = e.clientX; grab.y = e.clientY; } });
for (const type of ['pointerup', 'pointercancel']) addEventListener(type, () => { grab = null; });

/* ---- 4. The board: rows of turning tiles on the left, a scene for the chosen project on the right ---- */
const works = $('.works'), rowBox = $('.rows'), articles = $$('.works article'), sos = $('#sos'), SIZE = 15, LETTERS = 'ABCDEFGHIJKLMNOPRSTUVWY';
class Flap {
  constructor(text) {
    this.el = document.createElement('span'); this.el.className = 'tiles'; this.el.setAttribute('aria-hidden', 'true'); this.text = [...text.toUpperCase().padEnd(SIZE)];
    this.cells = this.text.map(() => { const i = document.createElement('i'); this.el.append(i); return i; }); this.left = this.text.map(() => 0); this.wait = 0;
  }
  spin(all) { this.left = this.text.map((ch, i) => (ch === ' ' && !all ? 0 : 3 + Math.floor(i * .55 + Math.random() * 4))); }
  tick(dt) {
    if (!this.left.some(Boolean) || (this.wait += dt) < .055) return; this.wait = 0;
    this.cells.forEach((cell, i) => {
      if (!this.left[i]) return; this.left[i]--;
      cell.textContent = this.left[i] ? LETTERS[Math.random() * LETTERS.length | 0] : this.text[i].trim();
      cell.animate([{ transform: 'rotateX(-75deg)' }, { transform: 'none' }], { duration: 75 });
    });
  }
}
const flaps = [], rowButtons = articles.map((article, i) => {
  const b = document.createElement('button'), f = new Flap(article.dataset.short), g = new Flap(article.dataset.short), word = document.createElement('span');
  b.type = 'button'; b.setAttribute('aria-label', `See details of ${article.dataset.short}`); word.textContent = article.dataset.state; word.className = 'status'; b.append(f.el, word); rowBox.append(b);
  const head = $('h3', article); head.setAttribute('aria-label', article.dataset.short); head.textContent = ''; head.append(g.el);
  flaps.push([f, g]); b.addEventListener('click', () => { scrollTo({ top: at.works.top + (i + .5) / articles.length * (at.works.h - H), behavior: 'instant' }); choose(i); cases.open(i, $('figure', article)); }); return b;
});
let chosen = -1, seenBoard = false; const shown = articles.map(() => 0), headSeen = articles.map(() => false);
function choose(i) { if (i === chosen) return; chosen = i; rowButtons.forEach((b, k) => { b.classList.toggle('on', k === i); b.lastChild.textContent = k === i ? 'See details' : articles[k].dataset.state; }); articles.forEach((a, k) => a.classList.toggle('on', k === i)); flaps[i][0].spin(true); for (let k = 0; k < 4; k++) works.classList.toggle(`w${k}`, k === i); menu(true); }

// Scene one: the screens of the ANVM app on a ring, with their reflections
const ring = $('.scene.ring'), cards = $$('img', ring).map((pic) => {
  const card = document.createElement('div'), twin = pic.cloneNode(), shade = document.createElement('i');
  card.className = 'card'; twin.className = 'mirror'; twin.alt = ''; twin.setAttribute('aria-hidden', 'true'); card.append(pic, twin, shade); ring.append(card); return card;
});
let spin = 0, goal = 0, beat = 0;
function turn(dt, k) {
  beat += dt; if (beat > 2.3) { beat = 0; goal += 1; }
  spin = mix(spin, goal, 1 - Math.exp(-dt * 4.5));
  const n = cards.length, w = ring.clientWidth, h = ring.clientHeight, cw = Math.min(w * .74, h * 1.34), angle = 46, R = cw / 2 / Math.tan(angle / 2 * Math.PI / 180) * 1.05;
  cards.forEach((card, i) => {
    let d = ((i - spin + (1 - k) * 1.2) % n + n) % n; if (d > n / 2) d -= n;
    const a = d * angle * Math.PI / 180, far = Math.abs(d);
    Object.assign(card.style, { width: `${cw}px`, height: `${cw / 1.6}px`, marginLeft: `${-cw / 2}px`, opacity: 1 - part(far, 1.3, 1.9), visibility: far < 1.9 ? '' : 'hidden', zIndex: far < .5 ? 3 : 1 });
    card.style.transform = `perspective(${w * 1.25}px) translate3d(${Math.sin(a) * R}px, 0, ${R * (1 - Math.cos(a)) * .9}px) rotateY(${-d * angle + mouse.x * 6 * (1 - clamp(far))}deg) rotateX(${-mouse.y * 4 * (1 - clamp(far))}deg)`;
    card.lastElementChild.style.opacity = clamp(far * .6, 0, .68);
  });
}
// Scene two: three phones open like a fan. Three: the page swings in and is read. Four: the picture opens wide.
const phoneBox = $('.scene.phones'), phones = $$('span', phoneBox), paper = $('.scene.paper > div'), wide = $('.scene.wide');
const sosFiles = ['sos-3', 'sos-2', 'sos-1', 'sos-ready']; sosFiles.forEach((n) => { new Image().src = `img/${n}.jpg`; }); let sosTime = 0, sosAt = 0;
function scene(i, k, dt) {
  if (i === 0) turn(dt, k);
  if (i === 1) {
    phoneBox.style.transform = `perspective(1400px) rotateY(${mouse.x * 12}deg) rotateX(${-mouse.y * 9}deg)`;
    phones.forEach((phone, n) => { const side = n - 1; phone.style.transform = `translateX(${-side * mix(104, narrow ? 40 : 6, k)}%) translateY(${Math.abs(side) * mix(0, 5, k)}%) translateZ(${side ? 0 : 60}px) rotate(${side * mix(0, 6, k)}deg) scale(${side ? .9 : .96})`; });
    sosTime += dt; const f = Math.floor(sosTime / .95) % 4; if (f !== sosAt) { sosAt = f; sos.src = `img/${sosFiles[f]}.jpg`; }
  }
  if (i === 2) paper.style.transform = `perspective(1400px) rotateY(${mix(-72, -15, k) + mouse.x * 11}deg) rotateX(${mix(16, 4, k) - mouse.y * 8}deg) scale(${mix(.74, 1, k)})`;
  if (i === 3) { wide.style.clipPath = `inset(${mix(42, 0, k)}% ${mix(20, 0, k)}% round 10px)`; wide.firstElementChild.style.transform = `scale(${mix(1.5, 1.08, k)}) translate(${-mouse.x * 1.6}%, ${-mouse.y * 1.6}%)`; }
}
function board(y, dt) {
  const { top: from, h } = at.works;
  if (!seenBoard && y + H * .55 > from) { seenBoard = true; flaps.forEach(([f]) => f.spin(true)); }
  if (!narrow) choose(clamp(Math.floor((y - from) / Math.max(1, h - H) * articles.length), 0, articles.length - 1)); else if (chosen < 0) choose(0);
  articles.forEach((a, i) => {
    const near = !narrow || (y + H > tops[i].top && y < tops[i].top + tops[i].h), want = narrow ? +(y + H * .72 > tops[i].top + tops[i].fig) : +(i === chosen && seenBoard);
    shown[i] = mix(shown[i], want, 1 - Math.exp(-dt * (want ? 4.2 : 9))); if (narrow && near && !headSeen[i] && y + H * .8 > tops[i].top) { headSeen[i] = true; flaps[i][1].spin(true); }
    if (near && (narrow || want || shown[i] > .02)) scene(i, smooth(clamp(shown[i])), dt);
  });
  for (const pair of flaps) pair[narrow ? 1 : 0].tick(dt);
}
let tops = [];

/* Earlier projects: four panels, each with a small moving drawing of what the project does */
const earlier = $('.earlier'), panels = $$('.shelf li'), hash = (n) => { const v = Math.sin(n * 127.1) * 43758.5453; return v - Math.floor(v); };
let openPanel = -1, panelTime = 0, touchedPanel = false, PAPER = { w: 1, h: 1 };
function showPanel(i) { if (i === openPanel) return; openPanel = i; panelTime = 0; panels.forEach((li, k) => li.classList.toggle('open', k === i)); }
panels.forEach((li, i) => { li.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') { touchedPanel = true; showPanel(i); } }); li.addEventListener('click', () => showPanel(i)); });
$('.shelf').addEventListener('pointerleave', () => { touchedPanel = false; panelTime = 0; });
const inks = panels.map((li) => $('canvas', li).getContext('2d'));
function shelfLayout() {
  const d = Math.min(1.5, devicePixelRatio || 1), li = panels[0], all = $('.shelf').clientWidth; PAPER = { w: narrow ? all : all * .52, h: $('canvas', li).clientHeight, d };
  for (const c of inks) { c.canvas.width = Math.round(PAPER.w * d); c.canvas.height = Math.round(PAPER.h * d); c.canvas.style.width = `${PAPER.w}px`; }
}
const bar = (c, color, x, y, w, h, r = 5) => { c.fillStyle = color; c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fill(); };
const drawings = [
  (c, t) => { // a cart rolls in, is filled, and rolls on
    const k = t % 5.2, x = k < 1 ? mix(-330, 0, 1 - (1 - k) ** 3) : k > 4.1 ? mix(0, 330, ((k - 4.1) / 1.1) ** 2) : 0, roll = x / 11;
    c.strokeStyle = '#ffffff55'; c.lineWidth = 3; c.setLineDash([16, 14]); c.beginPath(); c.moveTo(-400, 188); c.lineTo(400, 188); c.stroke(); c.setLineDash([]);
    c.save(); c.translate(x, 0);
    [['#0b1130', -30, 84, 42, 1.1], ['#ffb15c', 16, 92, 34, 1.5], ['#b9d6ff', -14, 46, 38, 1.95], ['#ffffff', 27, 60, 30, 2.4]].forEach(([color, bx, by, s, at]) => {
      const f = part(k, at, at + .62); if (!f) return; const fall = f < .62 ? (f / .62) ** 2 : 1 - Math.sin((f - .62) / .38 * Math.PI) * .07; bar(c, color, bx, mix(-90, by, fall), s, s, 5);
    });
    c.strokeStyle = '#fff'; c.lineWidth = 8; c.lineJoin = c.lineCap = 'round'; c.beginPath(); c.moveTo(-84, 48); c.lineTo(-62, 48); c.lineTo(-36, 138); c.lineTo(60, 138); c.lineTo(78, 74); c.lineTo(-54, 74); c.stroke();
    for (const wx of [-22, 46]) { c.save(); c.translate(wx, 170); c.rotate(roll); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 13, 0, 7); c.fill(); c.fillStyle = '#d81f1a'; c.fillRect(-2, -9, 4, 18); c.restore(); } c.restore();
  },
  (c, t) => { // cards move from column to column
    const s = Math.floor(t / 1.25), f = smooth(clamp((t / 1.25 - s) * 1.7)), N = 7, col = (i, n) => (i + Math.floor((n + N - 1 - i) / N)) % 3;
    const spot = (i, n) => { const k = col(i, n); let row = 0; for (let j = 0; j < i; j++) if (col(j, n) === k) row++; return [-144 + k * 100, 28 + row * 44, k]; };
    for (let k = 0; k < 3; k++) { bar(c, '#0b11301c', -150 + k * 100, 0, 92, 196, 10); bar(c, ['#0b113070', '#2a5ff0', '#d81f1a'][k], -144 + k * 100, 10, 34, 7, 4); }
    const order = [...Array(N).keys()].sort((a, b) => (col(a, s) !== col(a, s + 1)) - (col(b, s) !== col(b, s + 1)));
    for (const i of order) {
      const a = spot(i, s), b = spot(i, s + 1), hop = a[2] !== b[2], x = mix(a[0], b[0], f), y = mix(a[1], b[1], f) - (hop ? Math.sin(f * Math.PI) * 20 : 0), done = (f > .5 ? b : a)[2] === 2;
      c.save(); c.translate(x + 40, y + 18); if (hop) c.rotate(Math.sin(f * Math.PI) * .13); bar(c, '#fff', -40, -18, 80, 36, 7); bar(c, '#0b1130', -12, -9, 40, 6, 3); bar(c, '#0b113055', -12, 3, 27, 6, 3);
      bar(c, done ? '#d81f1a' : '#b9c7ee', -32, -7, 14, 14, 4); if (done) { c.strokeStyle = '#fff'; c.lineWidth = 2.6; c.beginPath(); c.moveTo(-29, 0); c.lineTo(-26, 3); c.lineTo(-21, -3); c.stroke(); } c.restore();
    }
  },
  (c, t) => { // bars and a line that find new values
    const s = Math.floor(t / 1.9), f = 1 - (1 - clamp((t / 1.9 - s) * 1.6)) ** 3, v = (i, n) => .22 + hash(i * 3.7 + n * 11.3) * .7, pts = [];
    c.strokeStyle = '#0b113022'; c.lineWidth = 2; for (let y = 20; y <= 188; y += 42) { c.beginPath(); c.moveTo(-150, y); c.lineTo(150, y); c.stroke(); }
    for (let i = 0; i < 8; i++) { const h = mix(v(i, s), v(i, s + 1), f) * 160, x = -146 + i * 37.5; bar(c, i === (s * 3) % 8 ? '#d81f1a' : '#b9d6ff', x, 188 - h, 28, h, 5); pts.push([x + 14, 176 - mix(v(i + 9, s), v(i + 9, s + 1), f) * 150]); }
    c.strokeStyle = '#2a5ff0'; c.lineWidth = 6; c.lineJoin = c.lineCap = 'round'; c.beginPath(); pts.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.stroke();
    for (const p of pts) { c.fillStyle = '#fff'; c.strokeStyle = '#2a5ff0'; c.lineWidth = 4; c.beginPath(); c.arc(p[0], p[1], 6, 0, 7); c.fill(); c.stroke(); }
  },
  (c, t) => { // three signals run across the screen
    c.strokeStyle = '#ffffff24'; c.lineWidth = 1.5; for (let x = -400 - (t * 60) % 40; x < 400; x += 40) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, 196); c.stroke(); }
    const waves = [['#ffffff', 34, (q) => Math.abs(Math.sin(q * 1.3)) ** 9 * 46 + hash(Math.floor(q * 9)) * 7], ['#ffc078', 112, (q) => 15 + Math.sin(q * .9) * 9 + Math.sin(q * 2.3) * 5], ['#b9d6ff', 184, (q) => (hash(Math.floor(q * 2.4)) > .45 ? 30 : 5) + Math.sin(q * 11) * 3]];
    const end = 128; c.lineJoin = 'round';
    for (const [color, base, f] of waves) { c.strokeStyle = color; c.lineWidth = 5; c.beginPath(); for (let x = -400; x <= end; x += 4) { const y = base - f((x + t * 60) / 60) + 12; if (x > -400) c.lineTo(x, y); else c.moveTo(x, y); } c.stroke(); const y = base - f((end + t * 60) / 60) + 12; c.fillStyle = color; c.beginPath(); c.arc(end, y, 8 + Math.sin(t * 7) * 1.2, 0, 7); c.fill(); }
  },
];
function shelf(dt, t) {
  const p = clamp((cur + H - at.earlier.top) / (H * .9)); panels.forEach((li, i) => { const k = 1 - (1 - part(p, .18 + i * .1, .68 + i * .1)) ** 3; li.style.transform = narrow ? '' : `translateY(${(1 - k) * 60}vh)`; });
  if (p > .75 && openPanel < 0) showPanel(0); if (!touchedPanel && !narrow && openPanel >= 0 && (panelTime += dt) > 3.8) showPanel((openPanel + 1) % panels.length);
  inks.forEach((c, i) => { const s = PAPER.h / 204 * PAPER.d; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, c.canvas.width, c.canvas.height); c.setTransform(s, 0, 0, s, c.canvas.width / 2, 4 * s); drawings[i](c, t + i * 1.7); });
}

/* ---- 4. Skills: balls that fall and collide; a project calls its own ---- */
const pit = $('.balls'), sheet = $('.skills .sheet'), plugBox = $('.plugs'), wires = $('.wires'), wire = wires.getContext('2d'), said = $('#said');
const balls = $$('.balls li').map((el) => ({ el, uses: el.dataset.in.split(' ').map(Number), x: 0, y: 0, vx: 0, vy: 0, r: 40, a: 0, up: 0 }));
const plugs = articles.map((article, i) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = article.dataset.short; b.setAttribute('aria-pressed', 'false'); b.addEventListener('click', () => { touched = true; call(called === i ? -1 : i); }); plugBox.append(b); return b; });
let called = -1, picked = null, held = null, dropped = 0, touched = false, PW = 1, PH = 1, seat = { x: 0, y: 0 }, dash = 0, pressAt = null;
const poke = { x: -999, y: -999, vx: 0, vy: 0 };
function mark() {
  plugs.forEach((b, i) => { b.setAttribute('aria-pressed', i === called); b.classList.toggle('lit', !!picked && picked.uses.includes(i)); });
  balls.forEach((b) => b.el.classList.toggle('picked', b === picked));
}
function call(i) { called = i; picked = null; mark(); said.textContent = i < 0 ? '' : `${articles[i].dataset.short}: ${balls.filter((b) => b.uses.includes(i)).map((b) => b.el.textContent).join(', ')}`; }
function pickBall(b) { called = -1; picked = picked === b ? null : b; mark(); said.textContent = picked ? `${b.el.textContent}: ${b.uses.map((i) => articles[i].dataset.short).join(', ')}` : ''; }
function layBalls() {
  PW = sheet.clientWidth; PH = sheet.clientHeight; wires.width = PW; wires.height = PH;
  const base = narrow ? clamp(Math.sqrt(PW * PH) * .061, 30, 60) : clamp(Math.sqrt(PW * PH) * .05, 40, 84);
  for (const b of balls) {
    const long = Math.max(...b.el.textContent.split(' ').map((w) => w.length));
    b.r = base * (long > 8 ? 1.16 : long > 6 ? 1.04 : long < 4 ? .84 : .94);
    Object.assign(b.el.style, { width: `${b.r * 2}px`, height: `${b.r * 2}px`, fontSize: `${Math.min(b.r * .36, b.r * 1.72 / (long * .58))}px` });
  }
  const low = plugBox.offsetTop + plugBox.offsetHeight; seat = { x: PW / 2, y: low + (PH - low) * (narrow ? .41 : .4) };
}
function drop() { balls.forEach((b, i) => { b.x = mix(b.r, PW - b.r, Math.random()); b.y = -b.r - i * PH * .07; b.vx = (Math.random() - .5) * 300; b.vy = 0; }); }
function skills(dt) {
  if (!dropped) drop(); dropped += dt;
  if (dropped > 2.6 && !touched) { touched = true; call(0); } // shows once how it works
  const n = 3, h = Math.min(dt, .033) / n, flat = narrow ? 30 : 7;
  for (const b of balls) b.up = called >= 0 && b.uses.includes(called) && b !== held;
  for (let s = 0; s < n; s++) {
    for (const b of balls) {
      if (b === held) { b.vx = (poke.x - b.x) * 14; b.vy = (poke.y - b.y) * 14; }
      else if (b.up) { b.vx += (seat.x - b.x) * flat * h; b.vy += (seat.y - b.y) * (narrow ? 26 : 90) * h; b.vx *= 1 - 4.5 * h; b.vy *= 1 - 4.5 * h; }
      else b.vy += PH * 2.4 * h;
      b.x += b.vx * h; b.y += b.vy * h; b.vx *= 1 - .5 * h; b.vy *= 1 - .1 * h;
      if (!held && fine) { const dx = b.x - poke.x, dy = b.y - poke.y, d = Math.hypot(dx, dy), reach = b.r + 8; if (d < reach && d > .1 && !b.up && Math.hypot(poke.vx, poke.vy) > 260) { b.vx += dx / d * 60 + poke.vx * .1; b.vy += dy / d * 60 + poke.vy * .1; } }
    }
    for (let i = 0; i < balls.length; i++) for (let k = i + 1; k < balls.length; k++) {
      const a = balls[i], b = balls[k]; if (a.up !== b.up && a !== held && b !== held) continue; // the called ones pass through
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || .01, over = a.r + b.r + (a.up ? 5 : 0) - d; if (over <= 0) continue;
      const nx = dx / d, ny = dy / d, ma = a === held ? 0 : b === held ? 1 : .5;
      a.x -= nx * over * ma; a.y -= ny * over * ma; b.x += nx * over * (1 - ma); b.y += ny * over * (1 - ma);
      const v = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny; if (v < 0) { const j = -v * (a.up ? .5 : .66); a.vx -= nx * j; a.vy -= ny * j; b.vx += nx * j; b.vy += ny * j; }
    }
    for (const b of balls) {
      if (b.x < b.r) { b.x = b.r; b.vx = Math.abs(b.vx) * .45; } else if (b.x > PW - b.r) { b.x = PW - b.r; b.vx = -Math.abs(b.vx) * .45; }
      if (b.y > PH - b.r) { b.y = PH - b.r; b.vy = -Math.abs(b.vy) * .34; b.vx *= .985; if (Math.abs(b.vy) < 26) b.vy = 0; }
    }
  }
  poke.vx *= .8; poke.vy *= .8;
  for (const b of balls) { b.a = b.up ? mix(b.a, 0, .1) : clamp(mix(b.a, b.vx * .05, .12), -28, 28); b.el.style.transform = `translate(${b.x - b.r}px, ${b.y - b.r}px) rotate(${Math.abs(b.a) < .1 ? 0 : b.a}deg)`; b.el.style.opacity = called >= 0 && !b.up ? .55 : picked && b !== picked ? .55 : 1; }
  // Wires: from the project to its balls, or from a ball to its projects
  wire.clearRect(0, 0, PW, PH); dash -= dt * 42;
  const ends = called >= 0 ? balls.filter((b) => b.up).map((b) => [plugs[called], b]) : picked ? picked.uses.map((i) => [plugs[i], picked]) : [];
  for (const [plug, b] of ends) {
    const x = plugBox.offsetLeft + plug.offsetLeft - (plugBox.contains(plug.offsetParent) ? 0 : plugBox.offsetLeft) + plug.offsetWidth / 2, y = (plug.offsetParent === plugBox ? plugBox.offsetTop : 0) + plug.offsetTop + plug.offsetHeight, my = (y + b.y) / 2;
    wire.beginPath(); wire.moveTo(x, y); wire.bezierCurveTo(x, my, b.x, my - 10, b.x, b.y);
    wire.setLineDash([]); wire.lineWidth = 2; wire.strokeStyle = '#0b113040'; wire.stroke();
    wire.setLineDash([10, 26]); wire.lineDashOffset = dash; wire.lineWidth = 3.5; wire.strokeStyle = called >= 0 ? '#d81f1a' : '#0b1130'; wire.stroke();
  }
}
const where = (e) => { const r = pit.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; if (poke.x > -900) { poke.vx = (x - poke.x) * 30; poke.vy = (y - poke.y) * 30; } poke.x = x; poke.y = y; };
pit.addEventListener('pointermove', where);
pit.addEventListener('pointerdown', (e) => { where(e); held = balls.find((b) => b.el === e.target) || null; pressAt = held && { b: held, x: e.clientX, y: e.clientY }; if (held && e.pointerType === 'mouse') pit.setPointerCapture(e.pointerId); });
for (const type of ['pointerup', 'pointercancel', 'pointerleave']) pit.addEventListener(type, (e) => {
  if (type === 'pointerup' && pressAt && Math.hypot(e.clientX - pressAt.x, e.clientY - pressAt.y) < 7) { touched = true; pressAt.b.vx = pressAt.b.vy = 0; pickBall(pressAt.b); }
  held = null; pressAt = null; if (type !== 'pointerup' || e.pointerType !== 'mouse') poke.x = poke.y = -999;
});

/* ---- 6. The ride ---- */
const world = $('.world'), rideName = $("#journey-name"), stops = $$('.stops li'), WINDOWS = [[.1, .33], [.4, .61], [.77, 2]];
let ride = null, asked = false;
function startRide() { // built when the page is calm, or at the latest just before it is seen
  if (asked) return; asked = true; ride = window.Ride ? Ride.on(world) : null;
  root.classList.toggle('flat', !ride); if (ride) ride.fit(world.clientWidth, world.clientHeight); measure();
}
/* The dial of the bike: the needle shows the year, the number in the middle the speed */
const gaugeBox = $('.gauge'), dial = gaugeBox.getContext('2d'), YEARS = [[0, 2023], [.2, 2023.25], [.33, 2023.7], [.46, 2026.12], [.6, 2026.2], [.78, 2026.47], [1, 2027]];
let went = 0, speed = 0;
function gauge(p, dt) {
  const s = gaugeBox.clientWidth; if (!s) return; const d = Math.min(2, devicePixelRatio || 1), px = Math.round(s * d); if (gaugeBox.width !== px) gaugeBox.width = gaugeBox.height = px;
  const now = Ride.way(clamp(p)); speed = mix(speed, Math.min(180, Math.abs(now - went) / Math.max(dt, .004) * 1.5), 1 - Math.exp(-dt * 5)); went = now;
  let year = 2027; for (let i = 1; i < YEARS.length; i++) if (p <= YEARS[i][0]) { year = mix(YEARS[i - 1][1], YEARS[i][1], part(p, YEARS[i - 1][0], YEARS[i][0])); break; }
  const turn = (y) => (.75 + (y - 2023) / 4 * 1.5) * Math.PI, c = dial; c.setTransform(px / 200, 0, 0, px / 200, px / 2, px / 2); c.clearRect(-100, -100, 200, 200);
  c.fillStyle = '#0b1130ee'; c.beginPath(); c.arc(0, 0, 98, 0, 7); c.fill(); c.lineCap = 'round'; c.lineWidth = 7;
  c.strokeStyle = '#ffffff2b'; c.beginPath(); c.arc(0, 0, 86, turn(2023), turn(2027)); c.stroke(); c.strokeStyle = '#ff3b33'; c.beginPath(); c.arc(0, 0, 86, turn(2023), turn(Math.max(2023.001, year))); c.stroke();
  c.textAlign = 'center'; c.textBaseline = 'middle'; c.strokeStyle = '#ffffff99'; c.lineWidth = 2;
  for (let q = 0; q <= 16; q++) { const a = turn(2023 + q / 4), big = q % 4 === 0; c.beginPath(); c.moveTo(Math.cos(a) * 77, Math.sin(a) * 77); c.lineTo(Math.cos(a) * (big ? 68 : 73), Math.sin(a) * (big ? 68 : 73)); c.stroke(); if (big) { c.fillStyle = Math.abs(year - 2023 - q / 4) < .5 ? '#fff' : '#aebbe6'; c.font = '700 15px Archivo, sans-serif'; c.fillText(2023 + q / 4, Math.cos(a) * 50, Math.sin(a) * 53); } }
  const a = turn(year); c.strokeStyle = '#fff'; c.lineWidth = 5; c.beginPath(); c.moveTo(Math.cos(a) * 29, Math.sin(a) * 29); c.lineTo(Math.cos(a) * 80, Math.sin(a) * 80); c.stroke();
  c.fillStyle = '#fff'; c.font = '900 30px Archivo, sans-serif'; c.fillText(Math.round(speed), 0, -2); c.fillStyle = '#aebbe6'; c.font = '600 13px Archivo, sans-serif'; c.fillText('km/h', 0, 19);
}
function journey(p, t, dt) {
  if (!ride) return;
  ride.draw(clamp(p), t, mouse); gauge(p, dt); rideName.style.opacity = 1 - (narrow ? part(p, .05, .12) : part(p, .3, .38));
  stops.forEach((li, i) => li.classList.toggle('on', p > WINDOWS[i][0] && p < WINDOWS[i][1]));
}

/* ---- 7. The end: the name stands as a town at dusk. Its windows light up, the water mirrors it, the boat goes and returns. ---- */
const last = $('.last'), lastCanvas = $('.last canvas'), sky = lastCanvas.getContext('2d'), wallBox = document.createElement('canvas'), wall = wallBox.getContext('2d', { willReadFrequently: true }), townBox = document.createElement('canvas'), town = townBox.getContext('2d');
const SKYLINE = { D: .9, I: .85, V: .97, A: .87, N: 1, S: .9, B: .94, H: .92, R: .86, K: .88, U: .98 };
let dusk = null, sailing = 0;
function lastLayout() {
  const w = last.clientWidth, h = last.clientHeight, d = Math.min(1.5, devicePixelRatio || 1), two = w < h, sea = Math.round(h * .57), edge = parseFloat(getComputedStyle($('.contact')).paddingLeft);
  for (const c of [lastCanvas, wallBox, townBox]) { c.width = Math.round(w * d); c.height = Math.round((c === lastCanvas ? h : sea) * d); }
  const font = (px) => `900 extra-condensed ${px}px ${FACE}`; wall.font = font(100);
  const look = (ch) => { const m = wall.measureText(ch); return { left: m.actualBoundingBoxLeft / 100, wide: (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) / 100 }; }, cap = wall.measureText('H').actualBoundingBoxAscent / 100, stem = look('I').wide;
  const rows = two ? ['DIVANSAB', 'HARAKUNI'] : ['DIVANSAB HARAKUNI'], letters = [], air = .028, free = sea - top.offsetHeight - h * .05;
  rows.forEach((text, r) => {
    const set = [...text].map((ch) => (ch === ' ' ? { wide: .24 } : { ch, ...look(ch) })), size = (w - edge * 2) / (set.reduce((s, l) => s + l.wide, 0) + air * (set.length - 1));
    const most = Math.min(size * cap * 2.9, two ? free * .485 : free), base = r === rows.length - 1 ? sea : sea - most - free * .03; let x = edge;
    set.forEach((l, i) => { if (l.ch) letters.push({ ...l, x, size, base, back: r < rows.length - 1, tall: most * (SKYLINE[l.ch] + ((i * 7) % 5 - 2) * .022) / 1.044, w: l.wide * size }); x += (l.wide + air) * size; });
  });
  wall.clearRect(0, 0, wallBox.width, wallBox.height);
  for (const l of letters) { const s = l.tall / (l.size * cap); wall.font = font(l.size); wall.setTransform(d, 0, 0, d * s, d * (l.x + l.left * l.size), d * l.base); wall.fillStyle = l.back ? '#1d1444' : '#0b1130'; wall.fillText(l.ch, 0, 0); }
  wall.setTransform(1, 0, 0, 1, 0, 0);
  // Windows only where a whole one fits into the letter
  const ink = wall.getImageData(0, 0, wallBox.width, wallBox.height).data, solid = (x, y) => ink[(Math.round(y * d) * wallBox.width + Math.round(x * d)) * 4 + 3] > 200, panes = [];
  letters.forEach((l, n) => {
    const cols = l.size * stem > 26 ? 3 : 2, cw = l.size * stem / cols, ch = cw * 1.42, ww = cw * .5, wh = ch * .52, pad = cw * .14;
    for (let c = 0; c * cw < l.w; c++) for (let y = l.base - l.tall + ch * .5; y < l.base - ch * .6; y += ch) {
      const x = l.x + c * cw + (cw - ww) / 2, x1 = x - pad, x2 = x + ww + pad, y1 = y - pad, y2 = y + wh + pad;
      if (solid(x1, y1) && solid(x2, y1) && solid(x1, y2) && solid(x2, y2) && solid(x + ww / 2, y1) && solid(x + ww / 2, y2)) panes.push({ n, x, y, w: ww, h: wh, mood: Math.random(), warm: Math.random() < .68, glow: 0 });
    }
  });
  const air1 = sky.createLinearGradient(0, 0, 0, sea); air1.addColorStop(0, '#d81f1a'); air1.addColorStop(.5, '#e23a25'); air1.addColorStop(1, '#ffa469');
  const deep = sky.createLinearGradient(0, sea, 0, h); deep.addColorStop(0, '#e0563a'); deep.addColorStop(.24, '#8a2444'); deep.addColorStop(.58, '#2a1448'); deep.addColorStop(1, '#0b1130');
  dusk = { w, h, d, two, sea, letters, panes, air: air1, deep };
}
function finish(t, dt) {
  const { w, h, d, two, sea, letters, panes } = dusk, p = clamp((cur + H - at.last.top) / at.last.h), up = letters.map((l, i) => { const k = part(p, .34 + i / letters.length * .22, .7 + i / letters.length * .22); return 1 - (1 - k) ** 3; });
  const r = last.getBoundingClientRect(), auto = !(fine && mouse.seen), hx = auto ? w * (.5 + Math.sin(t * .55) * .5) : (mouse.x + 1) / 2 * W - r.left, hy = auto ? sea - h * .2 : (mouse.y + 1) / 2 * H - r.top, reach = w * (two ? .3 : .15);
  // The town on its own sheet: letters rise out of the water, then the lights
  town.setTransform(1, 0, 0, 1, 0, 0); town.clearRect(0, 0, townBox.width, townBox.height); town.globalAlpha = 1;
  letters.forEach((l, i) => { const seen = Math.round(l.tall * up[i] * d); if (seen > 1) town.drawImage(wallBox, Math.floor(l.x * d) - 1, Math.floor((l.base - l.tall) * d), Math.ceil(l.w * d) + 2, seen, Math.floor(l.x * d) - 1, Math.round(l.base * d) - seen, Math.ceil(l.w * d) + 2, seen); });
  town.setTransform(d, 0, 0, d, 0, 0);
  for (const warm of [true, false]) {
    town.fillStyle = warm ? '#ffd08a' : '#cfe0ff';
    for (const q of panes) {
      if (q.warm !== warm) continue; const l = letters[q.n], y = q.y + l.tall * (1 - up[q.n]); if (y + q.h > l.base) continue;
      const near = Math.hypot(q.x - hx, (q.y - hy) * .8) < reach * (.55 + q.mood * .6), on = near || Math.sin(t * .22 + q.mood * 40) > .32;
      q.glow += ((on ? 1 : .1) - q.glow) * Math.min(1, dt * (on ? 9 : 1.6)); town.globalAlpha = q.glow; town.fillRect(q.x, y, q.w, q.h);
    }
  }
  sky.setTransform(d, 0, 0, d, 0, 0); sky.globalAlpha = 1; sky.fillStyle = dusk.air; sky.fillRect(0, 0, w, sea + 1);
  const big = Math.min(h * .25, w * .34), sx = w / 2 - mouse.x * 14, sy = sea - big * .74 + (1 - smooth(part(p, .3, 1))) * big * 1.5 - mouse.y * 6;
  const halo = sky.createRadialGradient(sx, sy, big * .9, sx, sy, big * 2.5); halo.addColorStop(0, '#ffd9a070'); halo.addColorStop(1, '#ffb07000'); sky.fillStyle = halo; sky.fillRect(0, 0, w, sea);
  sky.save(); sky.beginPath(); sky.rect(0, 0, w, sea); sky.clip(); sky.fillStyle = '#fff3dc'; sky.beginPath(); sky.arc(sx, sy, big, 0, 7); sky.fill(); sky.restore();
  sky.drawImage(townBox, 0, 0, w, sea);
  // Water: the path of the sun, then the mirrored town, broken into moving lines
  sky.fillStyle = dusk.deep; sky.fillRect(0, sea, w, h - sea); const deep = h - sea;
  sky.fillStyle = '#ffe2b4'; for (let y = 2; y < deep * .8; y += 5 + y * .035) { const k = y / deep, wide = big * (1.5 - k * .9) * (.55 + .45 * Math.sin(y * 1.7 + t * 1.9)); sky.globalAlpha = .5 * (1 - k) ** 1.5; sky.fillRect(sx - wide / 2 + Math.sin(y * .6 - t * 1.4) * 9, sea + y, wide, 1.6 + k * 2.4); }
  const long = Math.min(deep * .72, sea * .8), cut = 3; for (let y = 0; y < long; y += cut) { const from = sea - y * 1.22 - cut * 1.22; if (from < 0) break; sky.globalAlpha = .62 * (1 - y / long); sky.drawImage(townBox, 0, from * d, townBox.width, cut * 1.22 * d, Math.sin(y * .17 - t * 2.1) * (1 + y * .045), sea + y, w, cut); }
  sky.globalAlpha = .5; sky.fillStyle = '#ffd9ae'; sky.fillRect(0, sea, w, 1.2); sky.globalAlpha = 1;
  // The boat crosses, leaves, and returns
  sailing += p > .7 ? dt : 0; const lap = (sailing * .052 + .1) % 2, there = lap < 1, x = mix(-.1, 1.1, there ? lap : 2 - lap) * w, size = clamp(w / 1150, .62, 1.5);
  sky.save(); sky.translate(x, sea + deep * .16 + Math.sin(t * 2.1) * 1.6); sky.scale(there ? size : -size, size); sky.rotate(-.05 + Math.sin(t * 1.7) * .018);
  const shape = (color, ...pts) => { sky.fillStyle = color; sky.beginPath(); pts.forEach(([a, b], i) => (i ? sky.lineTo(a, b) : sky.moveTo(a, b))); sky.fill(); };
  sky.globalAlpha = .55; for (let i = 0; i < 3; i++) shape('#ffe9cf', [-34, 2 + i * 3], [-95 - i * 34 - Math.sin(t * 6 + i) * 9, 4 + i * 4], [-34, 4 + i * 3]); sky.globalAlpha = 1;
  shape('#ffffff', [-38, -13], [30, -13], [53, -18], [40, 0], [26, 6], [-34, 6]); shape('#d81f1a', [-37, -5], [44, -5], [40, 0], [26, 6], [-34, 6]); shape('#0b1130', [-44, -12], [-37, -12], [-36, 5], [-42, 5]);
  sky.strokeStyle = '#cfe0ff'; sky.lineWidth = 2.4; sky.beginPath(); sky.moveTo(14, -13); sky.lineTo(6, -25); sky.stroke();
  shape('#27335f', [-16, -13], [-14, -19], [4, -19], [6, -13]); shape('#e6efff', [-15, -18], [-11, -37], [-1, -37], [-3, -18]); sky.strokeStyle = '#e6efff'; sky.lineWidth = 4; sky.beginPath(); sky.moveTo(-5, -34); sky.lineTo(3, -27); sky.lineTo(9, -23); sky.stroke();
  sky.fillStyle = '#d81f1a'; sky.beginPath(); sky.arc(-5, -43, 6.6, 0, 7); sky.fill(); shape('#0b1130', [-3, -45], [2, -45], [2, -41], [-2, -41]); sky.restore();
}
new IntersectionObserver(([e], self) => { if (e.isIntersecting) { $('.return').classList.add('in'); self.disconnect(); } }, { threshold: .9 }).observe($('.return'));

/* ---- The menu: the white mark moves to the part you are in ---- */
const rider = $('.rider'), pill = $('.pill');
const links = $$('.top nav a'), slide = $('.slide'), parts = links.map((a) => $(a.getAttribute('href'))); let here = -2, inShell = false; const shellBox = $('.shell');
function menu(force) {
  let now = -1; parts.forEach((el, i) => { if (links[i].offsetWidth && el.getBoundingClientRect().top < H * .5) now = i; });
  const dark = shellBox.getBoundingClientRect().top < 20; if (now === here && dark === inShell && !force) return; here = now; inShell = dark;
  links.forEach((a, i) => { a.classList.toggle('now', i === now); if (i === now) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  slide.style.opacity = now < 0 ? 0 : 1; if (now >= 0) Object.assign(slide.style, { width: `${links[now].offsetWidth}px`, transform: `translateX(${links[now].offsetLeft}px)` }); slide.classList.toggle('red', now === links.length - 1); rider.classList.toggle('dark', now === 0 || (now === 2 && !dark) || (now === 1 && !narrow && chosen === 2));
}

/* ---- The loop ---- */
const spots = { about: aboutBox, works, earlier, skills: $(".skills"), journey: $('.journey'), contact: $('.contact'), last }, at = {}, live = {};
const films = $('.film'); let cur = scrollY, snap = true, before = performance.now();
function measure() {
  W = root.clientWidth; H = stage.clientHeight || innerHeight; narrow = matchMedia('(max-width: 860px), (max-aspect-ratio: 1/1)').matches;
  for (const [key, el] of Object.entries(spots)) { const r = el.getBoundingClientRect(); at[key] = { top: r.top + scrollY, h: r.height }; }
  tops = articles.map((a) => { const r = a.getBoundingClientRect(); return { top: r.top + scrollY, h: r.height, fig: $('figure', a).offsetTop - a.offsetTop + $('figure', a).offsetHeight * .4 }; });
  at.film = films.offsetHeight; snap = true;
}
function relayout() { measure(); filmLayout(); shelfLayout(); layBalls(); lastLayout(); if (ride) ride.fit(world.clientWidth, world.clientHeight); menu(true); ready = true; }
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - before) / 1000, .1), t = now / 1000; before = now;
  if (!ready || $('dialog[open]')) return;
  const was = cur, jump = snap;
  cur = snap || Math.abs(scrollY - cur) < .3 ? scrollY : mix(cur, scrollY, 1 - Math.exp(-dt * 10)); snap = false;
  mouse.x = mix(mouse.x, mouse.tx, 1 - Math.exp(-dt * 6)); mouse.y = mix(mouse.y, mouse.ty, 1 - Math.exp(-dt * 6));
  for (const key in spots) live[key] = cur + H > at[key].top && cur < at[key].top + at[key].h;
  if (cur < at.film) { film(cur / H * PACE, t); fly(dt); }
  if (live.about) about((cur - at.about.top) / Math.max(H * .6, at.about.h - H), dt, jump || !dt ? 0 : (cur - was) / dt);
  if (live.works) board(cur, dt);
  if (live.earlier) shelf(dt, t);
  if (live.skills) { const enter = clamp((cur + H - at.skills.top) / H); sheet.style.setProperty('--dome', `${(1 - enter) * 30}vh`); if (enter > .4) skills(dt); }
  if (!asked && cur + H * 2.5 > at.journey.top) startRide();
  if (live.journey) journey((cur - at.journey.top) / Math.max(1, at.journey.h - H), t, dt);
  if (live.contact) spots.contact.style.setProperty('--slant', `${(1 - part(cur + H - at.contact.top, 0, H * .9)) * 24}vh`);
  if (live.last) finish(t, dt);
  const gone = clamp(cur / Math.max(1, root.scrollHeight - H)), way = pill.offsetWidth - 110; rider.style.transform = `translate(${34 + gone * way}px, ${Math.abs(cur - was) > .5 ? Math.sin(t * 34) * .7 : 0}px) scaleX(${cur < was - .5 ? -1 : 1})`; rider.classList.toggle('sea', cur > at.journey.top + (at.journey.h - H) * .7);
}
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; mouse.seen = true; mouse.tx = e.clientX / W * 2 - 1; mouse.ty = e.clientY / H * 2 - 1; }, { passive: true });
addEventListener('scroll', () => menu(), { passive: true });
document.addEventListener('click', (e) => { if (e.target.closest('a[href^="#"]')) requestAnimationFrame(() => { snap = true; }); });

/* Headings open to their full width */
const watch = new IntersectionObserver((list) => { for (const e of list) if (e.isIntersecting) { e.target.classList.add('wide-open'); watch.unobserve(e.target); } }, { rootMargin: '0px 0px -12% 0px' });
$$(".works h2, .earlier h2, .skills h2, .cv-part h2, .contact h2").forEach((h) => { h.classList.add('widen'); watch.observe(h); });

let lastW = innerWidth;
addEventListener('resize', () => { if (innerWidth === lastW && matchMedia('(pointer: coarse)').matches) return; lastW = innerWidth; if (ready) relayout(); });
new ResizeObserver(() => { if (ready) measure(); }).observe(document.body);

/* ---- The opening: out of the letter, until the name stands ---- */
let ended = false;
function end() { if (ended) return; ended = true; intro = 0; deck.wait = performance.now() / 1000 + 2.4; tiles.forEach((tile) => turnTile(tile, false)); root.classList.remove('opening'); try { sessionStorage.setItem('opening', 'seen'); } catch { /* private window */ } }
function play() {
  const start = performance.now(), middle = (i) => { const cols = W < H ? 4 : 8; return Math.hypot(i % cols - (cols - 1) / 2, Math.floor(i / cols) * .7); };
  tiles.forEach((tile, i) => { turnTile(tile, true); tile.el.style.setProperty('--wait', `${middle(i) * .07}s`); }); quilt.classList.add('arrive');
  for (const type of ['wheel', 'touchmove', 'keydown']) addEventListener(type, end, { once: true, passive: true });
  $('.skip').addEventListener('click', end);
  (function go(now) {
    if (ended) return;
    const t = (now - start) / 1000; intro = Math.max(.0001, 1 - t / 3); tiles.forEach((tile, i) => { if (t > 1.5 + middle(i) * .2) turnTile(tile, false); });
    if (t >= 2.7) end(); else requestAnimationFrame(go);
  })(start);
}
const wait = (ms) => new Promise((done) => setTimeout(done, ms));
let seen = location.hash.length > 1; try { seen ||= sessionStorage.getItem('opening') === 'seen'; } catch { /* private window */ }
const font = Promise.all([document.fonts.load('900 condensed 100px Archivo', 'DIVANSABHRKU'), document.fonts.load('600 50px Archivo')]).catch(() => {});
Promise.race([Promise.all([font, document.fonts.ready]), wait(2500)]).then(async () => {
  if (!seen) await Promise.race([me.decode().catch(() => {}), wait(2000)]);
  relayout(); if (seen || scrollY > 10) end(); else play();
  requestAnimationFrame(frame);
  font.then(() => { relayout(); setTimeout(() => (window.requestIdleCallback || setTimeout)(startRide), 4500); });
});
addEventListener('load', async () => { if (ready) measure(); for (const img of $$('.works img')) { try { await img.decode(); } catch { /* it loads later */ } } });
window.site = { at, balls, call, choose, state: () => ({ cur, called, chosen, intro, W, H, narrow, ride: !!ride }) };
})();
