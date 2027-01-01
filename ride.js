'use strict';
/* The ride: a small 3D town at dusk, drawn with plain WebGL. A motorbike follows the road, jumps off the pier
   and goes on as a boat. Boards beside the way show the three stops. app.js asks for a picture with draw(). */
window.Ride = (() => {
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (t) => t * t * (3 - 2 * t), part = (v, a, b) => clamp((v - a) / (b - a));
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const C = { road: hex('#1a2148'), walk: hex('#3a4688'), ground: hex('#10173a'), house: hex('#1b2558'), house2: hex('#27347a'), house3: hex('#3b2a63'), pole: hex('#0c1230'), red: hex('#e0261f'), deepred: hex('#8f1411'), white: hex('#ffffff'), shirt: hex('#dbe7ff'), skin: hex('#8a5a3c'), jeans: hex('#232a44'), black: hex('#0a0d1c'), lamp: hex('#ffe3b0'), dash: hex('#dfe8ff'), steel: hex('#8fa0d8'), wood: hex('#4a3d6b') };

/* ---- Small matrix kit (column major) ---- */
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
const size = (s) => new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1]);
const turnX = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]); };
const turnY = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]); };
const turnZ = (a) => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]); };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = (a) => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/* ---- Shapes: every vertex has place, normal, colour, kind and a place on its wall or picture ---- */
class Shape {
  constructor() { this.data = []; }
  tri(a, b, c, color, kind = 0, ua = [0, 0], ub = [0, 0], uc = [0, 0], seed = 0) { const n = unit(cross(sub(b, a), sub(c, a))); for (const [p, u] of [[a, ua], [b, ub], [c, uc]]) this.data.push(...p, ...n, ...color, kind, u[0], u[1] + seed * 1000); }
  quad(a, b, c, d, color, kind, uv, seed) { const u = uv || [[0, 0], [0, 0], [0, 0], [0, 0]]; this.tri(a, b, c, color, kind, u[0], u[1], u[2], seed); this.tri(a, c, d, color, kind, u[0], u[2], u[3], seed); }
  box(x, y, z, w, h, d, color, kind = 0, seed = 0) { // y is the bottom
    const a = w / 2, b = d / 2, p = (i, j, k) => [x + i * a, y + j * h, z + k * b], side = (s) => [[0, 0], [s, 0], [s, h], [0, h]];
    this.quad(p(-1, 0, 1), p(1, 0, 1), p(1, 1, 1), p(-1, 1, 1), color, kind, side(w), seed); this.quad(p(1, 0, -1), p(-1, 0, -1), p(-1, 1, -1), p(1, 1, -1), color, kind, side(w), seed);
    this.quad(p(1, 0, 1), p(1, 0, -1), p(1, 1, -1), p(1, 1, 1), color, kind, side(d), seed); this.quad(p(-1, 0, -1), p(-1, 0, 1), p(-1, 1, 1), p(-1, 1, -1), color, kind, side(d), seed);
    this.quad(p(-1, 1, 1), p(1, 1, 1), p(1, 1, -1), p(-1, 1, -1), color, kind === 1 ? 0 : kind);
  }
  beam(a, b, t, color, kind = 0, t2 = t) { // a bar from a to b
    const f = unit(sub(b, a)), r = unit(cross(f, Math.abs(f[1]) > .9 ? [1, 0, 0] : [0, 1, 0])), u = cross(r, f), at = (p, i, j, s) => [0, 1, 2].map((k) => p[k] + r[k] * i * s / 2 + u[k] * j * s / 2), c = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
    for (let i = 0; i < 4; i++) { const [m, n] = [c[i], c[(i + 1) % 4]]; this.quad(at(a, ...n, t), at(a, ...m, t), at(b, ...m, t2), at(b, ...n, t2), color, kind); }
    this.quad(at(a, ...c[3], t), at(a, ...c[2], t), at(a, ...c[1], t), at(a, ...c[0], t), color, kind); this.quad(at(b, ...c[0], t2), at(b, ...c[1], t2), at(b, ...c[2], t2), at(b, ...c[3], t2), color, kind);
  }
  ball(x, y, z, r, color, kind = 0) { const n = 10, m = 7, p = (i, j) => { const a = i / n * TAU, b = j / m * Math.PI; return [x + Math.sin(b) * Math.cos(a) * r, y + Math.cos(b) * r, z + Math.sin(b) * Math.sin(a) * r]; }; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) this.quad(p(i, j), p(i + 1, j), p(i + 1, j + 1), p(i, j + 1), color, kind); }
  wheel(r, w) { const n = 20, p = (i, q, s) => [s * w / 2, Math.cos(i / n * TAU) * q, Math.sin(i / n * TAU) * q]; for (let i = 0; i < n; i++) { this.quad(p(i, r, -1), p(i, r, 1), p(i + 1, r, 1), p(i + 1, r, -1), C.black); for (const s of [-1, 1]) { const q = [p(i, r, s), p(i + 1, r, s), p(i + 1, r * .68, s), p(i, r * .68, s)]; if (s > 0) q.reverse(); this.quad(...q, C.black); } } for (let i = 0; i < 5; i++) this.beam(p(i * 4, r * .1, 0), p(i * 4, r * .72, 0), .07, C.steel); }
}

/* ---- The way: world z runs against the distance travelled ---- */
const PIER = 250, WATER = 262, LAND = 288;
const bend = (s) => 15 * Math.sin(s * .019) * (1 - part(s, 215, 262));
const heading = (s) => Math.atan((bend(s + .5) - bend(s - .5)));
const ramp = (s) => s < 232 ? 0 : 2.6 * part(s, 232, PIER) ** 2;
const STOPS = [{ s: 84, side: 1, off: 14.5, y: 5.2, w: 19 }, { s: 184, side: -1, off: 14.5, y: 5.2, w: 19 }, { s: 408, side: 0, off: 0, y: 5.4, w: 36 }];

function town() {
  const m = new Shape(); let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const at = (s, o, y = 0) => { const a = heading(s); return [bend(s) + Math.cos(a) * o, y, -s + Math.sin(a) * o]; };
  m.quad([-260, -.08, 60], [260, -.08, 60], [260, -.08, -PIER - 4], [-260, -.08, -PIER - 4], C.ground);
  m.quad([-260, -3, -PIER - 4], [260, -3, -PIER - 4], [260, -.08, -PIER - 4], [-260, -.08, -PIER - 4], C.pole);
  for (let s = -44; s < PIER; s += 3) {
    const e = Math.min(PIER, s + 3), strip = (o1, o2, y, color, kind) => m.quad(at(s, o1, y + ramp(s)), at(s, o2, y + ramp(s)), at(e, o2, y + ramp(e)), at(e, o1, y + ramp(e)), color, kind);
    strip(-6, 6, 0, C.road); strip(-5.7, -5.5, .03, C.dash, 4); strip(5.5, 5.7, .03, C.dash, 4);
    if (s < 230) { strip(-9.4, -6, .16, C.walk); strip(6, 9.4, .16, C.walk); }
    if (((s + 44) / 3) % 3 === 0) strip(-.16, .16, .03, C.dash, 4);
  }
  for (const o of [-6, 6]) m.beam(at(226, o, 0), at(PIER, o, 2.9), .35, C.red);
  const near = (s, side) => STOPS.some((b) => b.side === side && s > b.s - 24 && s < b.s + 12);
  for (const side of [-1, 1]) { // houses along the road, taller ones behind them
    for (let s = -30; s < 222;) { const w = 11 + rnd() * 9, h = near(s, side) ? 2 + rnd() * 2 : 12 + rnd() * 26; const p = at(s, side * (13 + w / 2 + rnd() * 2)); m.box(p[0], 0, p[2], w, h, w, [C.house, C.house2, C.house3][rnd() * 3 | 0], h > 6 ? 1 : 0, 1 + rnd() * 60 | 0); if (h > 22) m.box(p[0], h, p[2], w * .5, 3, w * .5, C.pole); s += w + 2 + rnd() * 4; }
    for (let s = -30; s < 236;) { const w = 15 + rnd() * 12, h = 26 + rnd() * 46, p = at(s, side * (46 + rnd() * 26)); m.box(p[0], 0, p[2], w, h, w, [C.house, C.house2, C.house3][rnd() * 3 | 0], 1, 1 + rnd() * 60 | 0); s += w + 5; }
    for (let s = -24; s < 226; s += 25) { if (STOPS.some((b) => b.side === side && s > b.s - 46 && s < b.s + 6)) continue; const a = at(s, side * 7.2), b = at(s, side * 4.6, 7.4); m.beam([a[0], 0, a[2]], [a[0], 7.2, a[2]], .2, C.pole); m.beam([a[0], 7.2, a[2]], b, .16, C.pole); m.box(b[0], 7.15, b[2], .9, .2, .5, C.lamp, 4); }
  }
  // The far shore
  for (let i = 0; i < 46; i++) { const x = (i - 23) * 17 + rnd() * 9, h = 14 + rnd() * 62 * (Math.abs(i - 23) / 23 * .7 + .3); m.box(x, -2, -690 - rnd() * 70, 12 + rnd() * 9, h, 12, C.house2, 1, 1 + rnd() * 60 | 0); }
  // Boards
  STOPS.forEach((b, i) => {
    const [x, , z] = b.side ? at(b.s, b.side * b.off) : [0, 0, -b.s], h = b.w * 9 / 16, a = b.side * -.24, r = [Math.cos(a), 0, -Math.sin(a)], p = (u, y, o = 0) => [x + r[0] * u + Math.sin(a) * o, y, z + r[2] * u + Math.cos(a) * o], v0 = i * .3125, v1 = v0 + .28125, y = b.y;
    m.quad(p(-b.w / 2, y, .3), p(b.w / 2, y, .3), p(b.w / 2, y + h, .3), p(-b.w / 2, y + h, .3), C.white, 3, [[0, v1], [1, v1], [1, v0], [0, v0]]);
    for (const [u, k] of [[-1, 1], [1, 1]]) m.beam(p(u * b.w * .36, b.side ? 0 : -1.5, -.2), p(u * b.w * .36, y + h * .6, -.2), .55 * k, C.pole);
    m.beam(p(-b.w / 2 - .25, y - .2), p(b.w / 2 + .25, y - .2), .55, C.pole); m.beam(p(-b.w / 2 - .25, y + h + .2), p(b.w / 2 + .25, y + h + .2), .55, C.pole); for (const u of [-1, 1]) m.beam(p(u * (b.w / 2 + .2), y - .2), p(u * (b.w / 2 + .2), y + h + .2), .55, C.pole);
    for (let k = -2; k <= 2; k++) m.box(...p(k * b.w * .2, y - .9, 1.1), .8, .25, .4, C.lamp, 4);
  });
  m.box(0, -1.6, -STOPS[2].s - 2, 46, 1.9, 13, C.wood); m.box(0, .3, -STOPS[2].s - 2, 46.4, .25, 13.4, C.red);
  // Power lines over the water, the company's own trade
  const tower = (x, z, k) => { const q = (i, j, y) => [x + i * k, y * k, z + j * k]; for (const i of [-1, 1]) { for (const j of [-1, 1]) m.beam(q(i * 3.6, j * 3.6, -.4), q(i * .8, j * .8, 30), .42 * k, C.pole); m.beam(q(-3.6 * i, 3.6, 0), q(2.1 * i, 2.1, 16), .22 * k, C.pole); m.beam(q(-2.1 * i, 2.1, 16), q(.8 * i, .8, 30), .2 * k, C.pole); } for (const y of [20, 25, 30]) { m.beam(q(-8 + (y - 20) * .25, 0, y), q(8 - (y - 20) * .25, 0, y), .34 * k, C.pole); } return [[-7.6, 20], [7.6, 20], [-6.4, 25], [6.4, 25]].map(([a, y]) => [x + a * k, y * k, z]); };
  for (const side of [-1, 1]) { const line = [0, 1, 2, 3].map((i) => tower(side * (44 + i * 6), -318 - i * 82, 1.05)); for (let i = 0; i < 3; i++) line[i].forEach((a, w) => { const b = line[i + 1][w]; let was = a; for (let k = 1; k <= 7; k++) { const t = k / 7, now = [mix(a[0], b[0], t), mix(a[1], b[1], t) - Math.sin(Math.PI * t) * 4.5, mix(a[2], b[2], t)]; m.beam(was, now, .12, C.pole); was = now; } }); }
  return m;
}
function rider(m, y, z, arms) {
  m.beam([0, y, z + .1], [0, y + .66, z - .12], .46, C.shirt, 5, .5); m.ball(0, y + .98, z - .17, .23, C.red); m.box(0, y + .9, z - .34, .3, .13, .12, C.black);
  for (const s of [-1, 1]) { m.beam([s * .25, y + .55, z - .1], [s * .4, y + .28, z - .42], .15, C.shirt, 5); m.beam([s * .4, y + .28, z - .42], [s * arms[0], arms[1], arms[2]], .12, C.skin); }
}
function bike() {
  const m = new Shape();
  m.box(0, .62, -.16, .36, .34, .72, C.red); m.box(0, .84, .5, .34, .14, .82, C.black); m.box(0, .3, .04, .36, .4, .52, C.steel); m.box(0, .86, .98, .26, .12, .22, C.red); m.box(0, .8, 1.06, .24, .1, .06, hex('#ff4a42'), 4);
  for (const s of [-1, 1]) { m.beam([s * .15, .42, -.94], [s * .15, 1.06, -.62], .08, C.steel); m.beam([s * .16, .42, .82], [s * .16, .66, .2], .1, C.pole); m.beam([s * .24, .36, .2], [s * .26, .42, 1.1], .13, C.steel); m.beam([s * .18, .84, .42], [s * .33, .78, -.16], .2, C.jeans); m.beam([s * .33, .78, -.16], [s * .29, .3, .16], .17, C.jeans); m.box(s * .29, .2, .06, .15, .12, .34, C.black); }
  m.beam([-.44, 1.1, -.5], [.44, 1.1, -.5], .07, C.black); m.box(0, .92, -.86, .24, .22, .14, C.lamp, 4);
  rider(m, .94, .4, [.42, 1.12, -.48]); return m;
}
function boat() {
  const m = new Shape(), L = [[2.2, 1], [.6, 1.08], [-1, .86], [-2.3, .36], [-3, .02]], top = (i, s) => [s * L[i][1], .78 + i * .07, L[i][0]], low = (i, s) => [s * L[i][1] * .62, -.25 + (i > 2 ? (i - 2) * .22 : 0), L[i][0]];
  for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { const q = [low(i, s), low(i + 1, s), top(i + 1, s), top(i, s)]; if (s < 0) q.reverse(); m.quad(...q, C.red); const d = [top(i, s), top(i + 1, s), [0, top(i + 1, 1)[1], L[i + 1][0]], [0, top(i, 1)[1], L[i][0]]]; if (s < 0) d.reverse(); m.quad(...d, C.white); }
  m.quad([-.62, -.25, 2.2], [.62, -.25, 2.2], [1, .78, 2.2], [-1, .78, 2.2], C.deepred); m.box(0, .2, 2.4, .42, .9, .36, C.black);
  m.box(0, .84, .2, 1.3, .5, .3, C.pole); m.beam([-.6, 1.34, .1], [-.46, 1.8, .4], .07, C.steel); m.beam([.6, 1.34, .1], [.46, 1.8, .4], .07, C.steel); m.beam([-.46, 1.8, .4], [.46, 1.8, .4], .07, C.steel);
  m.box(0, .84, 1.35, .7, .42, .6, C.black); for (const s of [-1, 1]) m.beam([s * .16, 1.28, 1.2], [s * .2, 1, .55], .2, C.jeans); rider(m, 1.26, 1.25, [.26, 1.44, .5]);
  for (const s of [-1, 1]) m.tri(...(s > 0 ? [[s * .7, -.16, 2.3], [s * 4.6, -.2, 15], [s * 3.1, -.2, 15]] : [[s * .7, -.16, 2.3], [s * 3.1, -.2, 15], [s * 4.6, -.2, 15]]), hex('#dbe7ff'), 6);
  m.tri([-.5, -.15, 2.4], [-.9, -.18, 9], [.9, -.18, 9], hex('#dbe7ff'), 6); return m;
}

const VERTEX = 'attribute vec3 p,n,c;attribute float k;attribute vec2 u;uniform mat4 vp,m;varying vec3 P,N,K;varying float kind;varying vec2 U;void main(){vec4 w=m*vec4(p,1.);P=w.xyz;N=mat3(m[0].xyz,m[1].xyz,m[2].xyz)*n;K=c;kind=k;U=u;gl_Position=vp*w;}';
const SKY = `precision highp float;uniform vec3 eye;uniform float t;
vec3 sky(vec3 d){float h=max(d.y,0.);vec3 c=mix(vec3(1.,.56,.36),vec3(.87,.17,.13),smoothstep(0.,.13,h));c=mix(c,vec3(.34,.10,.34),smoothstep(.09,.33,h));c=mix(c,vec3(.045,.07,.2),smoothstep(.27,.72,h));
float s=dot(d,normalize(vec3(.1,.115,-1.)));c=mix(c,vec3(1.,.95,.86),smoothstep(.9952,.9956,s));c+=vec3(1.,.5,.28)*.34*pow(max(s,0.),18.);return c;}`;
const FRAGMENT = `${SKY}uniform sampler2D pic;varying vec3 P,N,K;varying float kind;varying vec2 U;
float hash(vec2 v){return fract(sin(dot(v,vec2(41.3,289.1)))*43758.5453);}
void main(){vec3 v=P-eye;float far=length(v);vec3 d=v/far,n=normalize(N);if(dot(n,d)>0.)n=-n;vec3 c=K;
float key=max(dot(n,normalize(vec3(-.45,.75,.55))),0.),rim=max(dot(n,normalize(vec3(.1,.25,-1.))),0.);
vec3 lit=K*(.5+.72*key)+K*vec3(1.,.42,.3)*rim*.9;
if(kind<.5)c=lit;
else if(kind<1.5){float seed=floor(U.y/1000.);vec2 q=vec2(U.x,mod(U.y,1000.))/vec2(1.9,2.7),f=fract(q);float w=step(.2,f.x)*step(f.x,.8)*step(.28,f.y)*step(f.y,.74),on=step(.58,hash(floor(q)+seed*3.7));vec3 glow=mix(vec3(.72,.84,1.),vec3(1.,.78,.5),step(.5,hash(floor(q)+seed)));c=mix(lit,mix(lit*.62,glow,on*.92),w*smoothstep(230.,60.,far)+w*.22*smoothstep(60.,230.,far));}
else if(kind<2.5){vec2 w=P.xz;float e=1./(1.+far*.03);vec3 q=normalize(vec3((sin(w.x*.7+t*1.3)+sin(w.y*.9+w.x*.35+t*1.9)+sin(w.y*2.3-t*2.6)*.5)*.05*e+.0,1.,(sin(w.y*.8+t*1.6)+sin(w.x*1.3-w.y*.6+t*2.2)*.7)*.075*e));vec3 r=reflect(d,q);r.y=abs(r.y);float fr=.2+.8*pow(1.-max(dot(-d,q),0.),4.);c=mix(vec3(.05,.1,.3),sky(normalize(r)),fr*.88);}
else if(kind<3.5)c=texture2D(pic,U).rgb;
else if(kind<4.5)c=K;
else if(kind<5.5)c=lit*(.86+.14*step(.5,fract(P.x*9.)));
else c=mix(K,vec3(.5,.62,.95),.35+.3*sin(P.z*2.+t*6.));
float fog=kind>2.5&&kind<3.5?0.:1.-exp(-pow(far*.0031,1.5));c=mix(c,sky(normalize(vec3(d.x,max(d.y,.015),d.z))),fog);gl_FragColor=vec4(c,1.);}`;

return class Ride {
  static on(canvas) { const gl = canvas.getContext('webgl', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null; try { return new Ride(canvas, gl); } catch { return null; } }
  constructor(canvas, gl) {
    this.canvas = canvas; this.gl = gl;
    const build = (v, f) => { const p = gl.createProgram(); for (const [type, text] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const s = gl.createShader(type); gl.shaderSource(s, text); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); } ['p', 'n', 'c', 'k', 'u'].forEach((a, i) => gl.bindAttribLocation(p, i, a)); gl.linkProgram(p); const at = {}; for (let i = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i--;) { const n = gl.getActiveUniform(p, i).name; at[n] = gl.getUniformLocation(p, n); } return { p, at }; };
    this.main = build(VERTEX, FRAGMENT);
    this.back = build('attribute vec3 p;varying vec2 q;void main(){q=p.xy;gl_Position=vec4(p.xy,.9999,1.);}', `${SKY}uniform vec3 f,r,o;varying vec2 q;void main(){gl_FragColor=vec4(sky(normalize(f+r*q.x+o*q.y)),1.);}`);
    const sea = new Shape(); sea.quad([-700, -1.4, -PIER + 2], [700, -1.4, -PIER + 2], [700, -1.4, -1000], [-700, -1.4, -1000], C.ground, 2);
    const wheel = new Shape(); wheel.wheel(.43, .17); const full = new Shape(); full.tri([-1, -1, 0], [3, -1, 0], [-1, 3, 0], C.white);
    this.parts = Object.fromEntries(Object.entries({ town: town(), sea, bike: bike(), boat: boat(), wheel, full }).map(([name, s]) => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s.data), gl.STATIC_DRAW); return [name, { b, n: s.data.length / 12 }]; }));
    this.pic = gl.createTexture(); this.boards(); gl.enable(gl.DEPTH_TEST); this.lean = 0;
  }
  boards() { // the three pictures share one texture
    const gl = this.gl, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = 1024; c.height = 2048;
    [['2023', 'B.E. Computer Science', '#ffffff', '#0b1130'], ['FEB 2026', 'Android intern, MindMatrix', '#0b1130', '#ffffff'], ['NOW', 'Software Engineer, ANVM', '#d81f1a', '#ffffff']].forEach(([big, small, back, ink], i) => {
      const y = i * 640; x.fillStyle = back; x.fillRect(0, y, 1024, 640); x.fillStyle = ink; x.textBaseline = 'alphabetic';
      const fit = (text, font, px, wide) => { x.font = font(px); const w = x.measureText(text).width; if (w > wide) x.font = font(px * wide / w); };
      fit(big, (p) => `900 normal ${p}px Archivo, sans-serif`, 340, 900); x.fillText(big, 58, y + 350); fit(small, (p) => `600 ${p}px Archivo, sans-serif`, 78, 900); x.fillText(small, 62, y + 480);
    });
    gl.bindTexture(gl.TEXTURE_2D, this.pic); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    const more = gl.getExtension('EXT_texture_filter_anisotropic'); if (more) gl.texParameterf(gl.TEXTURE_2D, more.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  }
  fit(w, h) { const d = Math.min(1.5, devicePixelRatio || 1); this.canvas.width = Math.round(w * d); this.canvas.height = Math.round(h * d); this.w = w; this.h = h; }
  /* p: how far along the ride, 0 to 1. The ride slows down at every board. */
  static way(p) { const k = [[0, 4], [.17, 50], [.29, 58], [.45, 147], [.57, 156], [.82, 356], [1, 367]]; for (let i = 1; i < k.length; i++) if (p <= k[i][0]) return mix(k[i - 1][1], k[i][1], smooth(part(p, k[i - 1][0], k[i][0])) * .55 + part(p, k[i - 1][0], k[i][0]) * .45); return 366; }
  put(name, m) { const gl = this.gl, { b, n } = this.parts[name]; gl.bindBuffer(gl.ARRAY_BUFFER, b); [[3, 0], [3, 12], [3, 24], [1, 36], [2, 40]].forEach(([c, o], i) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, c, gl.FLOAT, false, 48, o); }); if (m) gl.uniformMatrix4fv(this.main.at.m, false, m); gl.drawArrays(gl.TRIANGLES, 0, n); }
  draw(p, t, mouse) {
    const { gl, w, h } = this, s = Ride.way(p), tall = h > w, sea = part(s, 268, 275);
    // The jump off the pier, then the swell of the water
    const jump = s > PIER && s < LAND ? part(s, PIER, LAND) : 0, rest = s <= PIER ? ramp(s) : s >= LAND ? -1.15 + Math.sin(t * 1.7) * .13 : 0;
    const y = jump ? mix(ramp(PIER), -1.15, jump) + Math.sin(Math.PI * jump) * 6.2 : rest, pitch = jump ? mix(.24, -.3, jump) : s > 232 && s <= PIER ? .2 * part(s, 232, 246) : s >= LAND ? .05 + Math.sin(t * 1.5) * .025 : 0;
    const x = bend(s), a = -heading(s), curve = (heading(s + 3) - heading(s - 3)) * 2.1; this.lean += (-curve - this.lean) * .12;
    // The camera follows behind and looks a little towards the next board
    const back = mix(8.6, 11, sea) + (tall ? 2.5 : 0), look = STOPS.reduce((v, b) => v + (b.side ? b.side * 4.6 * (1 - Math.abs(clamp((s - b.s + 30) / 34, -1, 1))) : 0), 0), eye = [bend(s - back) * .75 + x * .25 + mouse.x * 1.6, Math.max(y, -1) * .72 + 3.7 + sea * .9 - mouse.y * .7, -(s - back)], aim = [bend(s + 15) * .7 + x * .3 + look * (tall ? 1.35 : 1), y * .5 + 3.1 + sea * 1.5, -(s + 15)];
    const f = unit(sub(aim, eye)), r = unit(cross(f, [0, 1, 0])), o = cross(r, f), lens = Math.tan((tall ? 74 : 56) / 2 * Math.PI / 180), ar = w / h, N = .3, F = 1100, lift = tall ? .3 : 0;
    const view = new Float32Array([r[0], o[0], -f[0], 0, r[1], o[1], -f[1], 0, r[2], o[2], -f[2], 0, -dot(r, eye), -dot(o, eye), dot(f, eye), 1]), proj = new Float32Array([1 / lens / ar, 0, 0, 0, 0, 1 / lens, 0, 0, 0, -lift, (F + N) / (N - F), -1, 0, 0, 2 * F * N / (N - F), 0]);
    gl.viewport(0, 0, this.canvas.width, this.canvas.height); gl.clear(gl.DEPTH_BUFFER_BIT); gl.depthMask(false);
    const set = (q) => { gl.useProgram(q.p); gl.uniform3fv(q.at.eye, eye); gl.uniform1f(q.at.t, t); }; gl.useProgram(this.back.p); gl.uniform3fv(this.back.at.f, f.map((v, i) => v - o[i] * lens * lift)); gl.uniform3fv(this.back.at.r, r.map((v) => v * lens * ar)); gl.uniform3fv(this.back.at.o, o.map((v) => v * lens)); this.put('full'); gl.depthMask(true);
    set(this.main); gl.uniformMatrix4fv(this.main.at.vp, false, mul(proj, view)); const one = move(0, 0, 0);
    if (s < 300) this.put('town', one); else this.put('town', one); this.put('sea', one);
    const place = mul(mul(mul(move(x, y, -s), turnY(a)), turnX(pitch)), turnZ(this.lean));
    if (sea < 1) { const m = mul(place, size(1.22 * (1 - sea) + .001)), spin = -s / .52; this.put('bike', m); for (const z of [-.95, .82]) this.put('wheel', mul(m, mul(move(0, .43, z), turnX(spin)))); }
    if (sea > 0) this.put('boat', mul(place, size(1.15 * sea)));
  }
};
})();
