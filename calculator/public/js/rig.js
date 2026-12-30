/* The people of the calculator: same faces, outlines and poses as the Europoors videos, with more detail.
   Eyes with a color, hair with strands and light, shaded skin and fabric. Only head, arms and chest are drawn. */
const INK = '#1c1721', PI = Math.PI;
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const ease = x => (x = cl(x), x * x * (3 - 2 * x));
const back = x => (x = cl(x), 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2);
const lerp = (a, b, t) => a + (b - a) * t;
const hexCache = {};
function rgb(c) {
  if (Array.isArray(c)) return c;
  if (hexCache[c]) return hexCache[c];
  let s = c.slice(1); if (s.length === 3) s = [...s].map(q => q + q).join('');
  return hexCache[c] = [0, 2, 4].map(i => parseInt(s.slice(i, i + 2), 16) / 255);
}
const mixCache = {};
function mix(a, b, t) {
  const k = a + b + t; if (mixCache[k]) return mixCache[k];
  const A = rgb(a), B = rgb(b);
  return mixCache[k] = '#' + A.map((x, i) => Math.round(255 * cl(x + (B[i] - x) * t)).toString(16).padStart(2, '0')).join('');
}
const dk = (c, t = .15) => mix(c, '#1a0d33', t), lt = (c, t = .2) => mix(c, '#ffffff', t);

class Pen {
  constructor(ctx) { this.c = ctx; ctx.lineJoin = ctx.lineCap = 'round'; this.lw = 5; }
  at(x, y, sx = 1, sy = null, r = 0) { const c = this.c; c.save(); c.translate(x, y); if (r) c.rotate(r); c.scale(Math.abs(sx) > .002 ? sx : .002, Math.abs(sy ?? sx) > .002 ? (sy ?? sx) : .002); }
  rest() { this.c.restore(); }
  paint(col, lw = null, ink = INK) { const c = this.c; lw = lw ?? this.lw; if (col) { c.fillStyle = col; c.fill(); } if (lw) { c.strokeStyle = ink; c.lineWidth = lw; c.stroke(); } }
  ell(x, y, rx, ry, col, lw = null, r = 0) { const c = this.c; c.beginPath(); c.ellipse(x, y, Math.max(rx, .01), Math.max(ry, .01), r, 0, 2 * PI); this.paint(col, lw); }
  rr(x, y, w, h, r, col, lw = null, ink = INK) { const c = this.c; c.beginPath(); r = Math.max(0, Math.min(r, w / 2, h / 2)); if (r) { c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); } else c.rect(x, y, w, h); this.paint(col, lw, ink); }
  poly(p, col, lw = null, close = true) { const c = this.c; c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); if (close) c.closePath(); this.paint(col, lw); }
  curve(p, close = true, k = .5) {
    const t = new Path2D(), n = p.length, q = k / 3 * 2 / 2; t.moveTo(p[0][0], p[0][1]);
    const g = close ? j => p[(j + n) % n] : j => p[Math.max(0, Math.min(n - 1, j))];
    for (let i = 0; i < (close ? n : n - 1); i++) { const a = g(i - 1), b = g(i), d = g(i + 1), e = g(i + 2); t.bezierCurveTo(b[0] + (d[0] - a[0]) * q, b[1] + (d[1] - a[1]) * q, d[0] - (e[0] - b[0]) * q, d[1] - (e[1] - b[1]) * q, d[0], d[1]); }
    if (close) t.closePath(); return t;
  }
  fillPath(t, col, lw = null) { const c = this.c; lw = lw ?? this.lw; if (col) { c.fillStyle = col; c.fill(t); } if (lw) { c.strokeStyle = INK; c.lineWidth = lw; c.stroke(t); } }
  blob(p, col, lw = null, close = true) { this.fillPath(this.curve(p, close), col, lw); }
  ln(p, col = INK, w = 5, curve = false) { const c = this.c; c.strokeStyle = col; c.lineWidth = w; if (curve) c.stroke(this.curve(p, false)); else { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.stroke(); } }
  rect(x, y, w, h, col) { this.c.fillStyle = col; this.c.fillRect(x, y, w, h); }
  star(x, y, r, col = '#ffd21f', lw = 4, rot = 0) { const p = []; for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .42 : r; p.push([x + Math.sin(k * PI / 5 + rot) * q, y - Math.cos(k * PI / 5 + rot) * q]); } this.poly(p, col, lw); }
  /* soft light or shade: strong in the middle, nothing at the edge */
  soft(x, y, rx, ry, col, a = .3) { const c = this.c; c.save(); c.translate(x, y); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), k = rgb(col).map(q => Math.round(q * 255)).join(','); g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(.55, `rgba(${k},${a * .6})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); }
  inside(path, draw) { const c = this.c; c.save(); c.clip(path); draw(); c.restore(); }
  oval(x, y, rx, ry) { const p = new Path2D(); p.ellipse(x, y, rx, ry, 0, 0, 2 * PI); return p; }
}

function ikarm(ax, ay, bx, by, l, side) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if (d < 30) { const q = 30 / Math.max(d, .01); [dx, dy] = d > .5 ? [dx * q, dy * q] : [side * 20, -22]; d = 30; bx = ax + dx; by = ay + dy; }
  const m = 2 * l - .5; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const ux = dx / d, uy = dy / d, h = Math.sqrt(Math.max(0, l * l - d * d / 4)), nx = -uy, ny = ux, k = cl((nx * side * .74 + ny * .67) * 6, -1, 1);
  const ex = ax + dx / 2 + nx * h * k, ey = ay + dy / 2 + ny * h * k, q = ease((l * 1.12 - d) / (l * .5));
  return [[lerp(ex, ax + side * 22, q), lerp(ey, ay + l * .92, q)], [bx, by]];
}
const GEST = {
  down: [[-72, 157], [82, 153]], hip: [[-84, 112], [96, 112]], shrug: [[-132, 48], [138, 48]], point: [[-74, 146], [152, -6]], wave: [[-74, 146], [124, -88]],
  chest: [[14, 66], [92, 136]], chestf: [[-74, 146], [30, 60]], up: [[-114, -104], [124, -104]], phone: [[-72, 157], [98, -40]], clasp: [[4, 100], [46, 97]], open: [[-108, 76], [126, 40]],
  present: [[-74, 140], [144, 10]], chin: [[-72, 150], [58, 14]], plead: [[22, 56], [62, 50]], hold: [[6, 98], [64, 88]], lap: [[26, 112], [78, 108]], stop: [[-74, 146], [128, 6]], think: [[20, 100], [58, 14]],
  fists: [[-60, 60], [96, 54]], nup: [[-110, -96], [92, 136]], cheer: [[-120, -116], [130, -116]], table: [[-64, 96], [104, 96]], carry: [[-20, 104], [70, 104]]
};
function hand(g, x, y, sk, ang = 0, kind = 'open', s = 1.12) {
  const D = dk(sk, .16), L = lt(sk, .3), finger = (a, x0, y0, l, w) => { g.at(0, 0, 1, null, a); g.rr(x0, y0, l, w, w / 2, sk, 4); g.ln([[x0 + 7, y0 + w - 3.5], [x0 + l - 8, y0 + w - 3.5]], D, 3); g.rr(x0 + l - 10, y0 + 3, 7, w - 8, 3, L, 0); g.rest(); };
  g.at(x, y, s, null, ang);
  if (kind === 'relax') { g.rr(-2, -22, 13, 25, 6.5, sk, 4); for (const [a, l] of [[-.12, 30], [.12, 32], [.36, 28]]) finger(a, 3, -7, l, 14); g.ell(0, 0, 17, 17, sk, 4); g.ell(5, 1, 13, 12, sk, 0); }
  else { finger(-.75, 2, -8, 30, 15); for (const a of [-.26, .06, .38]) finger(a, 4, -7.5, 36, 15); g.ell(0, 0, 18, 18, sk, 4); g.ell(5, 0, 14, 13, sk, 0); g.ln([[-4, 9], [4, 3], [5, -6]], D, 3, true); }
  g.rest();
}
/* sleeve and forearm, with shade below, light above and folds at the elbow */
function limb(g, [a, k, e], w, col, bare, knit) {
  g.ln([a, k, e], INK, w + 9); if (bare) { g.ln([k, e], bare, w - 6); g.ln([a, k], col, w); } else g.ln([a, k, e], col, w);
  const off = (p, q, d) => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, x = -(q[1] - p[1]) / n, y = (q[0] - p[0]) / n, r = y > 0 || (y === 0 && x > 0) ? 1 : -1; return [[p[0] + x * d * r, p[1] + y * d * r], [q[0] + x * d * r, q[1] + y * d * r]]; };
  const w2 = bare ? w - 6 : w, pale = rgb(col).every(q => q > .8); g.ln(off(a, k, w * .3), dk(col, pale ? .11 : .18), w * .28); g.ln(off(k, e, w2 * .3), dk(bare || col, pale ? .1 : .16), w2 * .26); g.ln(off(a, k, -w * .3), lt(col, .22), 4); g.ln(off(k, e, -w2 * .3), lt(bare || col, .25), 4);
  const m = Math.atan2(e[1] - a[1], e[0] - a[0]) + PI / 2, at = (q, l, r) => g.ln([[q[0] - Math.cos(m + r) * l, q[1] - Math.sin(m + r) * l], [q[0] + Math.cos(m + r) * l * .1, q[1] + Math.sin(m + r) * l * .1]], dk(col, .42), 3);
  if (bare) { const n = Math.atan2(k[1] - a[1], k[0] - a[0]) + PI / 2, q = [k[0] - Math.cos(n - PI / 2) * 3, k[1] - Math.sin(n - PI / 2) * 3], c = Math.cos(n) * w * .5, z = Math.sin(n) * w * .5; g.ln([[q[0] - c, q[1] - z], [q[0] + c, q[1] + z]], INK, 4); }
  else { at(k, w * .42, .25); at(k, w * .34, -.35); }
}
function mouth(g, m, sm, beard, lips, sk) {
  const LI = beard ? '#ffd2b8' : INK, D = beard ? null : dk(sk, .2);
  if (lips && m !== 'teeth') { g.c.scale(.88, .92); const u = m === 'flat' ? 0 : 4 * sm; g.blob([[-23, -u], [-8, -5], [1, -2], [10, -5], [25, -u - 1], [12, 8 + u], [-10, 8 + u]], lips, 3); g.ln([[-22, -u], [1, 1 + u * .8], [24, -u - 1]], dk(lips, .5), 3, true); g.ln([[-5, 6 + u], [8, 6 + u]], lt(lips, .4), 3); return; }
  if (m === 'flat') { g.ln([[-24, 2], [26, 2]], LI, 5); g.ln([[-28, -2], [-24, 3]], LI, 4); if (D) g.ln([[-9, 13], [12, 13]], D, 4, true); }
  else if (m === 'wavy') { g.ln([[-28, 2], [-14, -4], [0, 4], [14, -4], [28, 3]], LI, 5, true); if (D) g.ln([[-8, 14], [9, 14]], D, 4, true); }
  else if (m === 'teeth') { g.c.scale(.86, .86); const p = new Path2D(); p.moveTo(-35, -11); p.quadraticCurveTo(2, -3, 38, -13); p.bezierCurveTo(34, 26, -28, 27, -35, -11); p.closePath(); g.fillPath(p, '#ffffff', 0); g.inside(p, () => { g.rect(-40, 5, 84, 30, '#dfe6f2'); g.ln([[-36, 4], [38, 3]], '#8d93a8', 2.5); for (const x of [-22, -11, 1, 13, 24]) g.ln([[x, -12], [x, 20]], '#b9bfce', 2); }); if (lips) { const c = g.c; c.strokeStyle = lips; c.lineWidth = 9; c.stroke(p); } g.fillPath(p, null, 4); g.star(27, -7, 9, '#ffffff', 0); }
  else { g.ln([[-28, -7 * sm], [0, 9 * sm], [31, -9 * sm]], LI, 5, true); g.ln([[-33, -5 * sm], [-26, -11 * sm]], LI, 4); g.ln([[29, -13 * sm], [35, -6 * sm]], LI, 4); if (D) g.ln([[-9, 17], [10, 17]], D, 4, true); }
}
/* hair: outer edge from left to right, then the edge on the forehead from right to left */
const HAIR = {
  messy: [[[-.54, .02], [-.6, -.3], [-.48, -.5], [-.36, -.62], [-.18, -.58], [-.02, -.72], [.12, -.6], [.32, -.66], [.42, -.5], [.56, -.36], [.5, -.2]], [[.3, -.32], [.12, -.24], [-.06, -.33], [-.26, -.22], [-.38, -.06]]],
  side: [[[-.53, .03], [-.56, -.32], [-.36, -.57], [.05, -.64], [.44, -.52], [.56, -.26]], [[.44, -.3], [.12, -.36], [-.24, -.32], [-.38, -.12], [-.42, .03]]],
  pomp: [[[-.53, .1], [-.57, -.25], [-.42, -.55], [-.12, -.78], [.3, -.84], [.62, -.68], [.66, -.44]], [[.44, -.34], [.1, -.32], [-.3, -.28], [-.4, 0]]],
  swoop: [[[-.52, .06], [-.57, -.26], [-.42, -.54], [-.1, -.66], [.2, -.72], [.5, -.62], [.66, -.36]], [[.54, -.3], [.36, -.44], [.16, -.34], [-.12, -.32], [-.3, -.2], [-.4, .05]]],
  short: [[[-.52, .04], [-.55, -.28], [-.36, -.53], [0, -.6], [.36, -.53], [.53, -.28]], [[.4, -.34], [0, -.37], [-.32, -.3], [-.4, .02]]],
  curly: [[[-.5, -.02], [-.52, -.3], [-.4, -.48], [0, -.58], [.4, -.48], [.52, -.24]], [[.46, -.2], [.2, -.3], [-.25, -.27], [-.4, 0]]],
  long: [[[-.5, .5], [-.62, .1], [-.62, -.25], [-.42, -.55], [0, -.66], [.4, -.56], [.58, -.24], [.6, .12], [.52, .3]], [[.47, -.05], [.36, -.32], [.12, -.44], [-.12, -.36], [-.34, -.16], [-.42, .12]]],
  bun: [[[-.5, .08], [-.57, -.2], [-.42, -.52], [0, -.63], [.4, -.54], [.54, -.22], [.48, -.1]], [[.34, -.36], [0, -.44], [-.3, -.3], [-.42, .06]]]
};
const along = (p, t) => { const q = cl(t) * (p.length - 1), i = Math.min(Math.floor(q), p.length - 2), f = q - i; return [lerp(p[i][0], p[i + 1][0], f), lerp(p[i][1], p[i + 1][1], f)]; };
/* one lock of hair: depth k between the outer edge (0) and the forehead (1), from t0 to t1 */
const lock = (H, k, t0, t1, w, h) => { const inn = [...H[1]].reverse(), p = []; for (let i = 0; i <= 4; i++) { const t = lerp(t0, t1, i / 4), a = along(H[0], t), b = along(inn, t); p.push([lerp(a[0], b[0], k) * w, lerp(a[1], b[1], k) * h]); } return p; };
function shine(g, c, x, y, r) { g.ln([[x - r * .5, y - r * .1], [x - r * .1, y - r * .55], [x + r * .4, y - r * .5]], lt(c, .32), 4, true); }
function hairBack(g, ch, w, h) {
  const k = ch.hair, c = ch.hc, D = dk(c, .22);
  if (k === 'long') { const p = g.curve([[-w * .5, -h * .3], [-w * .1, -h * .62], [w * .42, -h * .35], [w * .5, h * .1], [w * .54, h * .5], [w * .4, h * .66], [-w * .16, h * .5], [-w * .2, h * .74], [-w * .5, h * .84], [-w * .7, h * .62], [-w * .66, h * .1]]); g.fillPath(p, D, 5); g.inside(p, () => { for (let i = 0; i < 6; i++) g.ln([[-w * (.6 - i * .07), -h * .1], [-w * (.62 - i * .075), h * .3], [-w * (.55 - i * .07), h * .8]], i % 2 ? dk(c, .4) : lt(c, .06), 4, true); for (let i = 0; i < 3; i++) g.ln([[w * (.5 - i * .06), 0], [w * (.52 - i * .06), h * .3], [w * (.46 - i * .05), h * .66]], i % 2 ? lt(c, .06) : dk(c, .4), 4, true); }); }
  if (k === 'bun') { const x = -w * .42, y = -h * .48, p = g.oval(x, y, 36, 34); g.fillPath(p, c, 5); g.inside(p, () => { g.soft(x - 14, y + 18, 40, 30, dk(c, .5), .7); for (let i = 0; i < 4; i++) g.ln([[x - 34 + i * 13, y - 26], [x - 14 + i * 12, y - 2], [x - 22 + i * 15, y + 32]], dk(c, .28), 3, true); shine(g, c, x + 2, y - 4, 26); }); g.ln([[x + 14, y + 26], [x + 30, y + 8]], ch.band ?? dk(c, .4), 8); }
}
function hairFront(g, ch, w, h, face) {
  const k = ch.hair, c = ch.hc, H = k === 'messy' || k === 'swoop' ? HAIR[k] : [HAIR[k][0], HAIR[k][1].map((q, i, l) => [q[0], q[1] - (i < l.length - 1 ? .05 : 0)])], S = p => p.map(q => [w * q[0], h * q[1]]), D = dk(c, .32), L = lt(c, ch.hl ?? .2), path = g.curve(S([...H[0], ...H[1]]));
  /* the shade that the hair throws on the face */
  g.inside(face, () => { g.c.save(); g.c.translate(4, 11); g.c.globalAlpha *= .75; g.fillPath(path, dk(ch.skin, .24), 0); g.c.restore(); });
  if (k === 'curly') {
    const P = []; for (let i = 0; i < 11; i++) { const a = PI * 1.0 + i / 10 * PI * .93; P.push([Math.cos(a) * w * .56, Math.sin(a) * h * .53 - 8, i > 8 ? 22 : 27]); } for (let i = 0; i < 5; i++) { const a = PI * 1.2 + i / 4 * PI * .6; P.push([Math.cos(a) * w * .36, Math.sin(a) * h * .42 - 20, 22]); }
    P.forEach(p => g.ell(p[0], p[1], p[2], p[2] - 1, c, 5)); g.fillPath(path, c, 0); P.forEach(p => g.ell(p[0], p[1], p[2] - 3, p[2] - 4, c, 0));
    P.forEach((p, i) => { const q = p[2]; { const c2 = g.c, r0 = i * 1.7; c2.strokeStyle = D; c2.lineWidth = 3.5; c2.beginPath(); c2.arc(p[0], p[1] + 2, q * .58, r0, r0 + 3.6); c2.stroke(); c2.beginPath(); c2.arc(p[0], p[1] + 2, q * .24, r0 + 2, r0 + 5); c2.stroke(); } if (i < 11 ? i > 1 && i < 9 : true) shine(g, c, p[0] + 1, p[1] - 5, q * .8); }); return;
  }
  g.fillPath(path, c, 0);
  g.inside(path, () => {
    g.soft(-w * .5, -h * .05, w * .4, h * .42, D, .9); g.soft(w * .56, -h * .16, w * .22, h * .3, D, .7); g.soft(w * .08, -h * .62, w * .46, h * .2, L, .55);
    const swept = k !== 'messy' && k !== 'short';
    if (swept) { [[.9, .06, .94, D, 5], [.72, .1, .9, D, 3.5], [.52, .08, .96, D, 3.5], [.3, .12, .9, D, 3], [.14, .2, .84, D, 3]].forEach(q => g.ln(lock(H, q[0], q[1], q[2], w, h), q[3], q[4], true)); g.ln(lock(H, .4, .32, .66, w, h), L, 9, true); g.ln(lock(H, .24, .36, .58, w, h), L, 5, true); g.ln(lock(H, .62, .5, .74, w, h), L, 4, true); }
    else { const n = k === 'short' ? 15 : 12; for (let i = 1; i < n; i++) { const t = i / n, a = lock(H, .12, t, t, w, h)[0], b = lock(H, 1.05, cl(t + .05), cl(t + .05), w, h)[0], m = [lerp(a[0], b[0], .5) + 7, lerp(a[1], b[1], .5) - 3]; g.ln([[lerp(a[0], b[0], i % 2 ? .3 : .05), lerp(a[1], b[1], i % 2 ? .3 : .05)], m, b], D, 3.5, true); } g.ln(lock(H, .38, .34, .46, w, h), L, 8, true); g.ln(lock(H, .34, .52, .66, w, h), L, 6, true); g.ln(lock(H, .6, .4, .5, w, h), L, 4, true); }
  });
  g.fillPath(path, null, 5);
}
/* a person, from the head to the belt. o: f facing, t time, g gesture, mood, look, brow, lid, shades, sweat, headRot */
function char(g, ch, x, y, o = {}) {
  const c = g.c, { f = 1, t = 0, mood = 'smile', look = [0, 0], brow = 0, lid = 0, seed = 0, sweat = 0, headRot = 0 } = o, sk = ch.skin, SD = dk(sk, .17), SL = lt(sk, .34); g.lw = 5; c.save(); c.translate(x, y); c.scale(f, 1);
  const leg = ch.leg ?? 150, th = ch.th ?? 185, bw = ch.bw ?? 130, wa = ch.wa ?? 110, be = ch.be ?? 0, hw = ch.hw ?? 150, hh = ch.hh ?? 178, top = ch.top, tc = ch.tc, pale = rgb(tc).every(q => q > .8), TD = dk(tc, pale ? .11 : .2), TL = lt(tc, .28);
  const br = Math.sin(t * 2.1 + seed) * 2.2; c.translate(0, -leg);
  const sy = -th + 20 + br * .5, [n0, f0] = o.g, edge = Math.max(bw / 2, wa / 2 + be * .8), out = Math.max(0, edge - 66), wd = (x, y) => ease((x - 50) / 24) * ease((y - 15) / 45) * out;
  const nh = [n0[0] - wd(-n0[0], n0[1]), n0[1] + br], fh = [f0[0] + wd(f0[0], f0[1]), f0[1] + br], front = fh[0] < edge + 6 || (fh[1] < 10 && fh[0] < 106), aw = ch.aw ?? 38, al = ch.al ?? 84;
  const arm = (side, h) => {
    const ax = side < 0 ? side * (bw * .5 - 14) : bw * .5 - 18, [k, e] = ikarm(ax, sy + 12, h[0], sy + h[1], al, side), a = Math.atan2(e[1] - k[1], e[0] - k[0]), at = d => [e[0] + Math.cos(a) * d, e[1] + Math.sin(a) * d];
    limb(g, [[ax, sy + 12], k, e], aw, tc, ch.short ? sk : null);
    if (ch.cuff) { g.ln([at(-5), at(8)], INK, aw + 7); g.ln([at(-2), at(6)], ch.cuff, aw - 2); g.ln([at(-3), at(-3.1)], INK, 4); }
    if (ch.watch && side > 0) { g.ln([at(ch.short ? 2 : 11), at(ch.short ? 9 : 17)], INK, aw - 2); g.ln([at(ch.short ? 3 : 12), at(ch.short ? 8 : 16)], ch.watch, aw - 9); g.ell(...at(ch.short ? 5 : 14), 9, 9, '#ffffff', 3); }
    hand(g, ...at(ch.watch && side > 0 ? 26 : 20), sk, a, h[1] > 105 ? 'relax' : 'open');
  };
  if (top === 'hoodie') { const p = g.curve([[-58, sy + 12], [-62, sy - 26], [-30, sy - 52], [14, sy - 58], [58, sy - 50], [80, sy - 22], [70, sy + 14]]); g.fillPath(p, TD, 5); g.inside(p, () => g.soft(14, sy - 20, 62, 34, INK, .55)); }
  if (!front) arm(1, fh);
  const b2 = bw / 2, bp = g.curve([[-b2 * .55, sy - 14], [-b2, sy + 8], [-wa / 2 - be * .35, -th * .42], [-wa / 2 - 4, 2], [0, 10], [wa / 2 + 4, 2], [wa / 2 + be, -th * .36], [b2, sy + 8], [b2 * .55, sy - 14]]);
  g.fillPath(bp, tc, 0);
  g.inside(bp, () => {
    g.ell(-b2 - 28, -th * .45, 58, th * .8, TD, 0); g.soft(b2 * .55, sy + 34, b2 * .8, 62, TL, .7); g.soft(12, sy - 4, 66, 36, dk(tc, .5), .5);
    const V = (p, q) => g.blob(p, sk, q);
    if (top === 'suit' || top === 'jacket') {
      const sh = ch.sh ?? '#f4f4f8'; g.poly([[-10, sy - 20], [52, sy - 20], [26, -28]], sh, 4); if (!ch.tie) { V([[4, sy - 22], [22, sy + 24], [42, sy - 22]], 4); g.soft(22, sy - 8, 26, 20, dk(sk, .4), .6); for (const q of [44, 66]) g.ell(23, sy + q, 3.5, 3.5, dk(sh, .4), 0); }
      g.poly([[8, sy - 24], [22, sy + 6], [2, sy + 18], [-12, sy - 16]], lt(sh, .3), 3.5); g.poly([[38, sy - 24], [24, sy + 6], [44, sy + 18], [56, sy - 16]], lt(sh, .3), 3.5);
      if (ch.tie) { g.poly([[16, sy + 6], [30, sy + 6], [35, -52], [23, -34], [12, -52]], ch.tie, 3.5); for (let i = 0; i < 6; i++) g.ln([[10, sy + 34 + i * 17], [36, sy + 20 + i * 17]], lt(ch.tie, .4), 4); g.poly([[12, sy - 8], [34, sy - 8], [29, sy + 12], [17, sy + 12]], ch.tie, 3.5); g.ln([[17, sy - 3], [21, sy + 7]], lt(ch.tie, .45), 3); }
      for (const p of [[[-14, sy - 22], [-34, sy + 36], [-14, sy + 40], [-20, sy + 52], [24, -24], [12, -60]], [[54, sy - 22], [68, sy + 32], [50, sy + 38], [56, sy + 50], [26, -24], [35, -60]]]) { g.poly(p, lt(tc, .1), 4); }
      g.ln([[-12, sy - 8], [-28, sy + 33]], lt(tc, .4), 2.5); g.ln([[55, sy - 8], [63, sy + 29]], lt(tc, .4), 2.5);
      if (ch.pin) g.ell(-14, sy + 24, 5.5, 5.5, ch.pin, 3); if (ch.pocket) { g.ln([[50, sy + 72], [74, sy + 68]], INK, 4); g.poly([[50, sy + 70], [54, sy + 52], [61, sy + 62], [69, sy + 50], [73, sy + 67]], ch.pocket, 3.5); }
      if (ch.chain) g.ln([[8, sy - 6], [22, sy + 14], [38, sy - 6]], ch.chain, 4.5, true);
    } else if (top === 'hoodie') {
      g.blob([[-34, sy - 18], [-20, sy + 16], [18, sy + 30], [58, sy + 14], [68, sy - 20]], TD, 4); V([[-6, sy - 24], [18, sy + 8], [44, sy - 24]], 4); g.soft(18, sy - 8, 26, 18, dk(sk, .4), .6);
      for (const [q, l] of [[2, 56], [36, 50]]) { g.ln([[q, sy + 22], [q - 3, sy + l]], INK, 9); g.ln([[q, sy + 22], [q - 3, sy + l]], '#ffffff', 5); g.ln([[q - 3, sy + l], [q - 3, sy + l + 8]], '#c9ced8', 7); } g.ell(2, sy + 20, 4, 4, '#c9ced8', 2.5); g.ell(36, sy + 19, 4, 4, '#c9ced8', 2.5);
    } else if (top === 'tee') { V([[-4, sy - 20], [22, sy + 12], [50, sy - 20]], 4); g.soft(20, sy - 8, 30, 20, dk(sk, .4), .6); g.ln([[-10, sy - 16], [22, sy + 20], [56, sy - 16]], INK, 4, true); g.ln([[-12, sy - 12], [22, sy + 26], [58, sy - 12]], TD, 3, true); g.star(24, sy + 66, 26, lt(tc, .75), 4); }
    else if (top === 'dress') { V([[-10, sy - 20], [6, sy + 14], [26, sy + 26], [46, sy + 12], [58, sy - 20]], 4); g.soft(18, sy - 8, 34, 22, dk(sk, .4), .6); g.ln([[-14, sy - 14], [4, sy + 20], [26, sy + 33], [49, sy + 18], [62, sy - 14]], TL, 4, true); g.ln([[-4, sy - 4], [8, sy + 9], [25, sy + 16], [40, sy + 8], [50, sy - 4]], '#ffcf3a', 3.5, true); g.ell(25, sy + 19, 6, 7, ch.gem ?? '#ffffff', 3); for (const [a, b] of [[-30, 46], [-12, 62], [44, 60]]) g.ln([[a, sy + b], [a + 5, sy + b + 34]], TD, 4); }
    else if (top === 'sweater') {
      for (let i = 0; i < 4; i++) { const q = sy + 46 + i * 24; g.ln([[-110, q - 6], [0, q + 4], [110, q - 6]], ch.st, 10, true); for (let j = -9; j < 10; j++) g.ln([[j * 12, q + 1], [j * 12 + 5, q + 7]], dk(ch.st, .25), 2.5); }
      for (let i = -6; i < 8; i++) for (let j = 0; j < 2; j++) g.ln([[i * 14 + j * 7, sy + 24 + j * 9], [i * 14 + 4 + j * 7, sy + 29 + j * 9], [i * 14 + 8 + j * 7, sy + 24 + j * 9]], TD, 2.5);
      const p = g.curve([[-26, sy - 26], [20, sy - 18], [68, sy - 28], [72, sy - 4], [22, sy + 13], [-30, sy - 2]]); g.fillPath(p, lt(tc, .14), 4); g.inside(p, () => { for (let i = -3; i < 9; i++) g.ln([[i * 11 - 2, sy - 30], [i * 11, sy + 14]], dk(tc, .24), 3); g.soft(20, sy - 24, 46, 16, INK, .4); });
      if (ch.pearls) for (let i = 0; i < 9; i++) { const u = i / 8; g.ell(lerp(-24, 66, u), sy + 4 + Math.sin(u * PI) * 24, 7.5, 7.5, '#fffaf0', 3); g.ell(lerp(-24, 66, u) + 2, sy + 1 + Math.sin(u * PI) * 24, 2, 2, '#ffffff', 0); }
    }
    g.ln([[-b2 + 24, sy - 4], [-b2 + 20, sy + 30], [-b2 + 26, sy + 60]], dk(tc, .4), 3.5, true);
  });
  g.fillPath(bp, null, 5);
  const hy = sy - hh * .44 - 6 + br * .4, nw = ch.nw ?? 44;
  if (top !== 'sweater') { g.ln([[12, sy - 6], [12, sy - 34]], INK, nw + 8); g.ln([[12, sy - 4], [12, sy - 38]], sk, nw); g.ell(12, sy - 22, nw * .5, 17, dk(sk, .24), 0); } else { g.ln([[12, sy - 18], [12, sy - 34]], INK, nw + 8); g.ln([[12, sy - 18], [12, sy - 38]], dk(sk, .24), nw); }
  /* head */
  c.save(); c.translate(12, hy + hh * .3); c.rotate(headRot); c.translate(0, -hh * .3); hairBack(g, ch, hw, hh);
  g.ell(-hw * .45, 10, 20, 26, sk); g.ell(-hw * .44, 12, 12, 17, SD, 0); g.ln([[-hw * .5, 0], [-hw * .42, 2], [-hw * .43, 14], [-hw * .47, 22]], INK, 3, true);
  if (ch.ring) { g.ell(-hw * .46, 42, ch.pearls ? 9 : 10, ch.pearls ? 9 : 12, ch.pearls ? '#fffaf0' : null, ch.pearls ? 3.5 : 9); if (!ch.pearls) { c.beginPath(); c.ellipse(-hw * .46, 42, 10, 12, 0, 0, 7); c.strokeStyle = ch.ring; c.lineWidth = 4; c.stroke(); } }
  const jw = ch.jaw ?? .8, cn = ch.chin ?? .5, Q = p => p.map(q => [q[0] * hw, q[1] * hh]), hp = g.curve([[0, -hh * .5], [hw * .36, -hh * .42], [hw * .5, -hh * .12], [hw * .47 * jw + hw * .05, hh * .22], [hw * .3 * jw + 6, hh * cn * .94], [4, hh * cn + 3], [-hw * .3 * jw, hh * cn * .9], [-hw * .47 * jw - 4, hh * .2], [-hw * .5, -hh * .12], [-hw * .36, -hh * .42]]);
  const fx = hw * .11 + look[0] * 5, fy = look[1] * 4; g.fillPath(hp, sk, 0);
  g.inside(hp, () => {
    g.ell(-hw * .6, hh * .12, hw * .32, hh * .6, SD, 0); g.soft(-hw * .24, hh * .2, hw * .26, hh * .42, SD, .7); g.soft(6, hh * cn + 4, hw * .42, hh * .15, SD, .9); g.soft(hw * .3, hh * .06, hw * .2, hh * .2, SL, .75); g.soft(fx + 4, -hh * .24, hw * .3, hh * .12, SL, .6);
    g.soft(fx - 46, fy + 27, 25, 17, '#f0483c', .38); g.soft(fx + 54, fy + 27, 22, 17, '#f0483c', .38); g.ln([[fx - 52, fy + 23], [fx - 46, fy + 21]], SL, 4);
    if (ch.beard === 'full') {
      const p = g.curve(Q([[-.6, -.04], [-.41, 0], [-.33, .2], [-.14, .2], [.06, .14], [.24, .14], [.38, .2], [.5, .14], [.62, .1], [.6, .7], [-.6, .7]])); g.fillPath(p, ch.bc, 0);
      g.inside(p, () => { g.soft(hw * .2, hh * .36, hw * .26, hh * .16, lt(ch.bc, .4), .6); for (let i = 0; i < 26; i++) { const u = i / 25, a = lerp(-.46, .5, u), l = i % 3 * .035, d = Math.abs(a - .06), y0 = .2 + l - (d > .32 ? (d - .32) * .9 : 0) + (d < .16 ? .13 : 0); g.ln([[a * hw, y0 * hh], [(a * .97 + .012) * hw, (y0 + .07) * hh], [a * .9 * hw, (y0 + .13) * hh]], i % 2 ? lt(ch.bc, .26) : dk(ch.bc, .4), 3, true); } });
      g.ln(Q([[-.41, 0], [-.33, .2], [-.14, .2], [.06, .14], [.24, .14], [.38, .2], [.5, .14]]), dk(ch.bc, .3), 4, true);
    } else if (ch.beard === 'stubble') { const p = g.curve(Q([[-.6, .06], [-.3, .14], [.05, .13], [.4, .14], [.6, .05], [.6, .7], [-.6, .7]])); g.fillPath(p, mix(sk, ch.bc, .22), 0); g.inside(p, () => { for (let i = 0; i < 90; i++) { const a = (i * .7548777 % 1 - .5) * .94, b = .17 + (i * .5698403 % 1) * .34; if (Math.abs(a - .13) < .2 && b < .33) continue; g.ln([[a * hw, b * hh], [a * hw + 1.5, b * hh + 4]], mix(sk, ch.bc, .5), 2.4); } }); }
    if (ch.freckles) for (const [a, b] of [[-54, 20], [-44, 30], [-36, 19], [-58, 32], [46, 20], [56, 29], [64, 19], [50, 34]]) g.ell(fx + a, fy + b, 2.6, 2.4, mix(sk, '#a8512a', .55), 0);
    if (ch.old) { g.ln([[fx - 24, fy + 34], [fx - 32, fy + 46], [fx - 32, fy + 56]], SD, 4, true); g.ln([[fx + 44, fy + 32], [fx + 51, fy + 45], [fx + 50, fy + 55]], SD, 4, true); for (const q of [-64, -72]) g.ln([[-hw * .33, q], [hw * .3, q - 2]], SD, 3.5, true); }
  });
  g.fillPath(hp, null, 5);
  if (ch.mole) g.ell(fx + 40, fy + hh * .2, 3.4, 3.4, '#5a2a22', 0);
  g.at(fx + 8, fy + hh * .27); mouth(g, mood, mood === 'smile' ? 1 : .4, ch.beard === 'full', ch.lips, sk); g.rest();
  const er = 25, bq = (t + seed * 1.37) % 3.3, bl = bq > .2 ? 0 : (bq < .035 || bq > .165 ? .6 : 1), L = Math.max(lid, bl), dark = ch.shades || o.shades;
  [fx - 26, fx + 30].forEach((ex, i) => {
    const rx = er * (i ? .92 : 1), ry = er * 1.18, ey = fy - 12, eye = g.oval(ex, ey, rx, ry), IR = ch.eye ?? '#7a4a2a';
    if (!dark) {
      g.inside(hp, () => g.soft(ex, ey + 6, rx * 1.5, ry * 1.4, SD, .75)); g.fillPath(eye, '#ffffff', 0);
      g.inside(eye, () => {
        g.ell(ex, ey - ry * .95, rx * 1.2, ry * .62, '#cdd3e6', 0); const px = ex + 4 + look[0] * 9, py = ey + 2 + look[1] * 10;
        g.ell(px, py, 13.5, 15, IR, 3); g.inside(g.oval(px, py, 12.5, 14), () => { g.ell(px, py + 9, 11, 8, lt(IR, .42), 0); g.ell(px, py - 12, 14, 7, dk(IR, .5), 0); }); g.ell(px, py, 7.4, 8.6, INK, 0); g.ell(px + 5, py - 5.5, 4.4, 4.6, '#ffffff', 0); g.ell(px - 5, py + 6, 2.1, 2.1, '#ffffff', 0);
        if (L > 0) { const yy = ey - ry + 2 * ry * Math.min(L, 1) * (L >= 1 ? 1 : .95); g.rect(ex - rx, ey - ry - 4, 2 * rx, yy - (ey - ry) + 4, dk(sk, .12)); g.ln([[ex - rx, yy - 5], [ex + rx, yy - 5]], SD, 3); g.ln([[ex - rx, yy], [ex + rx, yy]], INK, 5); }
      });
      g.fillPath(eye, null, 3.5); c.beginPath(); c.ellipse(ex, ey, rx, ry, 0, PI * 1.08, PI * 1.92); c.strokeStyle = INK; c.lineWidth = 6.5; c.stroke();
      if (!ch.beard || ch.old) g.ln([[ex - rx * .6, ey + ry + 6], [ex, ey + ry + 9], [ex + rx * .6, ey + ry + 5]], SD, 3.5, true);
      if (ch.lash) for (const [a, b, d, e] of [[.45, .92, .85, 1.32], [.74, .7, 1.25, 1.0], [.94, .4, 1.5, .6]]) g.ln([[ex + rx * a, ey - ry * b], [ex + rx * d, ey - ry * e]], INK, 4);
    }
  });
  const frame = (x, y, w, h, r) => { const p = new Path2D(), [q, z] = Array.isArray(r) ? [r[0], r[2]] : [r, r]; p.moveTo(x + q, y); p.arcTo(x + w, y, x + w, y + q, q); p.lineTo(x + w, y + h - z); p.arcTo(x + w, y + h, x + w - z, y + h, z); p.lineTo(x + z, y + h); p.arcTo(x, y + h, x, y + h - z, z); p.lineTo(x, y + q); p.arcTo(x, y, x + q, y, q); p.closePath(); return p; };
  if (ch.glasses) { for (const ex of [fx - 26, fx + 32]) { const p = frame(ex - 31, fy - 42, 62, 58, 17); g.c.save(); g.c.translate(0, 5); c.strokeStyle = SD; c.lineWidth = 6; c.stroke(p); g.c.restore(); g.inside(p, () => { g.ln([[ex - 26, fy + 14], [ex + 6, fy - 44]], 'rgba(255,255,255,.34)', 11); g.ln([[ex - 6, fy + 14], [ex + 22, fy - 40]], 'rgba(255,255,255,.28)', 5); }); c.strokeStyle = INK; c.lineWidth = 9; c.stroke(p); c.strokeStyle = ch.glasses; c.lineWidth = 5; c.stroke(p); g.ln([[ex - 20, fy - 43.5], [ex + 2, fy - 43.5]], lt(ch.glasses, .55), 2.5); } g.ln([[fx - 57, fy - 16], [-hw * .42, fy - 8]], INK, 8); g.ln([[fx - 57, fy - 16], [-hw * .42, fy - 8]], ch.glasses, 4); }
  if (dark) {
    g.inside(hp, () => g.soft(fx + 2, fy + 6, 74, 22, SD, .9)); g.ln([[fx - 56, fy - 22], [-hw * .44, fy - 10]], INK, 8);
    for (const ex of [fx - 58, fx + 4]) { const p = frame(ex, fy - 35, 58, 44, [10, 10, 20, 20]), q = c.createLinearGradient(0, fy - 35, 0, fy + 9), T = ch.lens ?? '#5a4a7a'; q.addColorStop(0, '#12121c'); q.addColorStop(.55, '#1f1f30'); q.addColorStop(1, T); c.fillStyle = q; c.fill(p); g.inside(p, () => { g.ln([[ex + 8, fy + 10], [ex + 30, fy - 38]], 'rgba(255,255,255,.3)', 10); g.ln([[ex + 25, fy + 10], [ex + 45, fy - 36]], 'rgba(255,255,255,.2)', 5); }); g.fillPath(p, null, 5.5); g.ln([[ex + 9, fy - 33], [ex + 48, fy - 33]], ch.trim ?? '#8a8aa0', 3); } g.ln([[fx - 4, fy - 26], [fx + 8, fy - 26]], INK, 8); g.ln([[fx - 3, fy - 27], [fx + 7, fy - 27]], ch.trim ?? '#8a8aa0', 3);
  }
  /* nose */
  g.at(fx + 8, fy + 14); const no = ch.nose ?? 'round', ns = lt(sk, .06); let np = null;
  if (no === 'round') np = g.oval(6, 2, 17, 14); else if (no === 'long') { np = new Path2D(); np.moveTo(-4, -26); np.bezierCurveTo(6, -10, 36, 2, 34, 14); np.bezierCurveTo(30, 24, 6, 22, -6, 16); } else if (no === 'big') np = g.curve([[-6, -22], [10, -14], [28, 6], [20, 20], [0, 22], [-16, 14], [-10, -2]]);
  if (np) { g.soft(-4, 16, 32, 16, SD, .9); g.fillPath(np, ns, 0); g.inside(np, () => { g.soft(4, 20, 34, 17, '#d8503a', .42); g.soft(-12, 8, 16, 24, SD, .8); g.ell(no === 'round' ? 11 : 14, no === 'round' ? -4 : 1, 5, 3.6, 'rgba(255,255,255,.75)', 0); }); g.fillPath(np, null, 4); g.ln([[no === 'round' ? 0 : 2, 13], [no === 'round' ? 6 : 9, 15]], dk(sk, .5), 3.5); }
  else { g.soft(2, 4, 16, 18, SD, .8); g.ln([[4, -10], [13, 6], [8, 11], [-1, 9]], INK, 4, true); g.ln([[7, -4], [10, 3]], SL, 3); } g.rest();
  if (ch.must) { g.at(fx + 8, fy + hh * .2); const p = g.curve([[-40, 8], [-24, -9], [0, -7], [24, -9], [42, 8], [21, 11], [0, 4], [-19, 12]]); g.fillPath(p, ch.must, 0); g.inside(p, () => { for (let i = -5; i < 6; i++) g.ln([[i * 4, -7], [i * 7, 0], [i * 9, 11]], i % 2 ? lt(ch.must, .3) : dk(ch.must, .4), 2.8, true); }); g.fillPath(p, null, 4); g.rest(); }
  hairFront(g, ch, hw, hh, hp);
  [fx - 26, fx + 30].forEach((ex, i) => {
    const by = fy - 12 - er * 1.18 - (ch.glasses || dark ? 13 : 9) - brow * 7;
    /* eyebrow: thick near the nose, thin at the end */
    const B = ch.brc ?? dk(ch.hc, .2), q = (ch.brw ?? 9) / 9, m = i ? 1 : -1; g.at(ex - (i ? 3 : 0), by, m, 1, 0); g.blob([[-21, 5], [-19, -5 * q], [0, -8 * q - 1], [23, 1], [2, 1 * q], [-14, 6 * q]], B, 0); g.ln([[-13, 1], [-9, -4]], lt(B, .3), 2.5); g.ln([[-4, -1], [1, -5]], lt(B, .3), 2.5); g.ln([[6, -2], [11, -4]], lt(B, .3), 2.5); g.rest();
  });
  if (sweat) for (let i = 0; i < 2; i++) { const q = (t * 60 + i * 30) % 70, x = hw * .52 + i * 8, y = -hh * .3 + q; g.blob([[x, y], [x + 9, y + 16], [x, y + 25], [x - 9, y + 16]], '#8fd8ff', 3); g.ell(x + 2, y + 13, 2.4, 3.4, '#ffffff', 0); }
  c.restore(); if (front) arm(1, fh); arm(-1, nh); c.restore();
}
/* everybody here is invented */
const CAST = {
  MARIO: { skin: '#f0c19a', hair: 'messy', hc: '#4a2f26', eye: '#8a5a30', top: 'hoodie', tc: '#d9483b', nose: 'big', beard: 'stubble', bc: '#3a2620', jaw: .86, bw: 126, wa: 112, be: 10, hw: 152, hh: 176 },
  REMI: { skin: '#f6d3b8', hair: 'side', hc: '#9a6238', eye: '#4a8a6a', top: 'suit', tc: '#2f4170', tie: '#c23a4e', cuff: '#ffffff', freckles: 1, nose: 'long', glasses: '#4a4a5c', jaw: .68, chin: .53, bw: 112, wa: 88, leg: 172, th: 195, hw: 134, hh: 188, aw: 34 },
  PABLO: { skin: '#dba27a', hair: 'pomp', hc: '#2a2430', hl: .28, eye: '#5a3a24', top: 'jacket', tc: '#f3ead6', sh: '#7ec3d8', cuff: '#7ec3d8', watch: '#c9ced8', pocket: '#e4574c', nose: 'small', beard: 'full', bc: '#2b232b', jaw: .92, chin: .52, bw: 146, wa: 98, leg: 165, hw: 146, hh: 178, brw: 11 },
  JOAO: { skin: '#dfa77c', hair: 'curly', hc: '#33272b', eye: '#6a4228', top: 'sweater', tc: '#2f8f6b', st: '#f3d35c', nose: 'round', must: '#33272b', jaw: .98, bw: 134, wa: 128, be: 20, hw: 158, hh: 168 },
  AHMED: { skin: '#cf9468', hair: 'short', hc: '#2c2224', eye: '#5a3822', top: 'tee', tc: '#f08a24', short: true, watch: '#3a3a4a', nose: 'round', beard: 'full', bc: '#30262a', jaw: .95, bw: 142, wa: 134, be: 28, hw: 154, hh: 170 },
  LUCIA: { skin: '#e2ab82', hair: 'long', hc: '#5c2c3a', eye: '#6a8a3a', top: 'dress', tc: '#d8375a', nose: 'small', lash: 1, lips: '#c23a4e', mole: 1, ring: '#ffcf3a', jaw: .72, bw: 104, wa: 86, leg: 145, th: 168, hw: 138, hh: 166, aw: 28 }
};
