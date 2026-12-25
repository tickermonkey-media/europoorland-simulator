/* The drawing engine of the Europoors videos, ported to the browser canvas.
   Same outlines, faces, hands and poses. Every scene is drawn in a 1920 x 1080 space. */
const W = 1920, H = 1080, INK = '#1c1721', PI = Math.PI;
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
function seeded(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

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
  vg(y0, y1, ...cols) { const g = this.c.createLinearGradient(0, y0, 0, y1); cols.forEach((k, i) => g.addColorStop(i / (cols.length - 1), k)); return g; }
  font(f, size) { this.c.font = `${size}px ${f === 'Nunito' ? "900 " : ''}`.trim(); this.c.font = f === 'Nunito' ? `900 ${size}px Nunito, sans-serif` : `${size}px "${f}", "Arial Black", sans-serif`; }
  tw(t, size, f = 'Lilita One') { this.font(f, size); return this.c.measureText(t).width; }
  txt(t, x, y, size, col = '#ffffff', f = 'Lilita One', al = .5, ow = 0, oc = INK) {
    const c = this.c; this.font(f, size); c.textBaseline = 'alphabetic'; c.textAlign = 'left'; const w = c.measureText(t).width, px = x - w * al, py = y + size * .35;
    if (ow) { c.strokeStyle = oc; c.lineWidth = ow; c.strokeText(t, px, py); } c.fillStyle = col; c.fillText(t, px, py);
  }
  tag(x, y, t, bg = '#d9483b', size = 64, k = 1, r = 0, col = '#ffffff') { if (k <= 0) return; const w = this.tw(t, size) + size * .9; this.at(x, y, k, null, r); this.rr(-w / 2 + 7, -size * .72 + 9, w, size * 1.44, size * .3, 'rgba(0,0,0,.28)', 0); this.rr(-w / 2, -size * .72, w, size * 1.44, size * .3, bg, 6); this.txt(t, 0, 1, size, col); this.rest(); }
  star(x, y, r, col = '#ffd21f', lw = 4, rot = 0) { const p = []; for (let k = 0; k < 10; k++) { const q = k % 2 ? r * .42 : r; p.push([x + Math.sin(k * PI / 5 + rot) * q, y - Math.cos(k * PI / 5 + rot) * q]); } this.poly(p, col, lw); }
}

function ikarm(ax, ay, bx, by, l, side) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy);
  if (d < 30) { const q = 30 / Math.max(d, .01); [dx, dy] = d > .5 ? [dx * q, dy * q] : [side * 20, -22]; d = 30; bx = ax + dx; by = ay + dy; }
  const m = 2 * l - .5; if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; dx = bx - ax; dy = by - ay; d = m; }
  const ux = dx / d, uy = dy / d, h = Math.sqrt(Math.max(0, l * l - d * d / 4)), nx = -uy, ny = ux, k = cl((nx * side * .74 + ny * .67) * 6, -1, 1);
  const ex = ax + dx / 2 + nx * h * k, ey = ay + dy / 2 + ny * h * k, q = ease((l * 1.12 - d) / (l * .5));
  return [[lerp(ex, ax + side * 22, q), lerp(ey, ay + l * .92, q)], [bx, by]];
}
function ik(ax, ay, bx, by, l1, l2, bend) {
  let dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || .01; const m = l1 + l2 - .5;
  if (d > m) { bx = ax + dx / d * m; by = ay + dy / d * m; d = m; dx = bx - ax; dy = by - ay; }
  d = Math.max(d, Math.abs(l1 - l2) + 1); const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
  return [[ax + ux * a - uy * h * bend, ay + uy * a + ux * h * bend], [bx, by]];
}
const GEST = {
  down: [[-72, 157], [82, 153]], hip: [[-84, 112], [96, 112]], shrug: [[-132, 48], [138, 48]], point: [[-74, 146], [152, -6]], wave: [[-74, 146], [124, -88]],
  chest: [[14, 66], [92, 136]], chestf: [[-74, 146], [30, 60]], up: [[-114, -104], [124, -104]], phone: [[-72, 157], [98, -40]], clasp: [[4, 100], [46, 97]], open: [[-108, 76], [126, 40]],
  present: [[-74, 140], [144, 10]], chin: [[-72, 150], [58, 14]], plead: [[22, 56], [62, 50]], hold: [[6, 98], [64, 88]], lap: [[26, 112], [78, 108]], stop: [[-74, 146], [128, 6]], think: [[20, 100], [58, 14]],
  fists: [[-60, 60], [96, 54]], nup: [[-110, -96], [92, 136]], cheer: [[-120, -116], [130, -116]], table: [[-64, 96], [104, 96]], carry: [[-20, 104], [70, 104]]
};
/* blend between two gestures */
const pose = (a, b, k) => { const A = GEST[a], B = GEST[b]; return [0, 1].map(i => [lerp(A[i][0], B[i][0], k), lerp(A[i][1], B[i][1], k)]); };

function hand(g, x, y, sk, ang = 0, kind = 'open', s = 1.12) {
  g.at(x, y, s, null, ang);
  if (kind === 'fist') { g.ell(0, 0, 21, 20, sk, 4); for (let i = 0; i < 3; i++) g.ln([[9, -9 + i * 8], [19, -9 + i * 8]], INK, 3); g.rr(-9, -23, 24, 13, 6.5, sk, 3.5); }
  else if (kind === 'grip') { for (let i = 0; i < 3; i++) g.rr(-3, -18 + i * 11.5, 25, 13, 6.5, sk, 3.5); g.ell(-6, 0, 15, 18, sk, 3.5); g.ell(-2, 0, 12, 14, sk, 0); g.rr(-14, -23, 26, 13, 6.5, sk, 3.5); }
  else if (kind === 'point') { g.rr(-6, -27, 15, 26, 7, sk, 4); g.rr(4, -11, 46, 16, 8, sk, 4); g.ell(0, 0, 20, 18, sk, 4); }
  else if (kind === 'relax') { g.rr(-2, -22, 13, 25, 6.5, sk, 4); for (const [a, l] of [[-.12, 30], [.12, 32], [.36, 28]]) { g.at(0, 0, 1, null, a); g.rr(3, -7, l, 14, 7, sk, 4); g.rest(); } g.ell(0, 0, 17, 17, sk, 4); g.ell(5, 1, 13, 12, sk, 0); }
  else { g.at(0, 0, 1, null, -.75); g.rr(2, -8, 30, 15, 7.5, sk, 4); g.rest(); for (const a of [-.26, .06, .38]) { g.at(0, 0, 1, null, a); g.rr(4, -7.5, 36, 15, 7.5, sk, 4); g.rest(); } g.ell(0, 0, 18, 18, sk, 4); g.ell(5, 0, 14, 13, sk, 0); }
  g.rest();
}
function limb(g, pts, w, cols) { g.ln(pts, INK, w + 9); if (cols.length === 1) g.ln(pts, cols[0], w); else { g.ln(pts.slice(1), cols[1], w - 6); g.ln([pts[0], pts[1]], cols[0], w); } }
function mouth(g, m, a, sm, beard) {
  const LI = beard ? '#ffd2b8' : INK, c = g.c;
  if (a < .12) {
    if (m === 'o') g.ell(0, 4, 11, 13, '#5a1220', 4);
    else if (m === 'grin') { c.beginPath(); c.moveTo(-34, -8); c.bezierCurveTo(-20, 26, 24, 26, 38, -10); c.bezierCurveTo(20, 2, -14, 2, -34, -8); c.closePath(); g.paint('#ffffff', 4); }
    else if (m === 'flat') g.ln([[-24, 2], [26, 2]], LI, 5);
    else if (m === 'wavy') g.ln([[-28, 2], [-14, -4], [0, 4], [14, -4], [28, 3]], LI, 5, true);
    else if (m === 'teeth') { g.rr(-32, -10, 64, 24, 9, '#ffffff', 4); g.ln([[-30, 2], [30, 2]], INK, 2); for (const x of [-16, 0, 16]) g.ln([[x, -8], [x, 12]], INK, 2); }
    else g.ln([[-26, -6 * sm], [0, 8 * sm], [28, -8 * sm]], LI, 5, true);
    return;
  }
  let w = lerp(15, 35, .5), h = lerp(31, 21, .5); h *= .3 + .8 * a; w *= .92 + .12 * a; const y = -6, p = new Path2D();
  p.moveTo(-w, y); p.bezierCurveTo(-w * .5, y - 7, w * .5, y - 7, w, y); p.bezierCurveTo(w * 1.05, y + h * 1.25, -w * 1.05, y + h * 1.25, -w, y); p.closePath();
  c.fillStyle = '#5a1220'; c.fill(p); c.save(); c.clip(p); g.ell(2, y + h * 1.05, w * .62, h * .42, '#e0606a', 0); g.rect(-w, y - 8, 2 * w, 8 + h * .12, '#ffffff'); c.restore(); g.fillPath(p, null, 4);
}
function hairBack(g, ch, w, h) {
  const k = ch.hair, c = ch.hc;
  if (k === 'long') g.blob([[-w * .5, -h * .3], [-w * .1, -h * .62], [w * .42, -h * .35], [w * .5, h * .1], [w * .4, h * .25], [-w * .16, h * .2], [-w * .2, h * .66], [-w * .5, h * .78], [-w * .68, h * .6], [-w * .66, h * .1]], dk(c, .12));
  if (k === 'bun') g.ell(-w * .42, -h * .48, 34, 32, c);
  if (k === 'pony') g.blob([[-w * .4, -h * .3], [-w * .75, -h * .28], [-w * .9, h * .1], [-w * .78, h * .45], [-w * .66, h * .1], [-w * .45, 0]], c);
}
function hairFront(g, ch, w, h) {
  const k = ch.hair, c = ch.hc, hi = lt(c, .16), S = (p) => p.map(q => [w * q[0], h * q[1]]);
  if (k === 'messy') { g.blob(S([[-.54, .02], [-.6, -.3], [-.48, -.5], [-.36, -.62], [-.18, -.58], [-.02, -.72], [.12, -.6], [.32, -.66], [.42, -.5], [.56, -.36], [.5, -.2], [.3, -.32], [.12, -.24], [-.06, -.33], [-.26, -.22], [-.38, -.06]]), c); g.ln(S([[-.3, -.45], [-.1, -.52], [.1, -.47]]), hi, 6, true); }
  else if (k === 'side') { g.blob(S([[-.53, .03], [-.56, -.32], [-.36, -.57], [.05, -.64], [.44, -.52], [.56, -.26], [.44, -.3], [.12, -.36], [-.24, -.32], [-.38, -.12], [-.42, .03]]), c); g.ln(S([[-.2, -.36], [-.1, -.5], [.16, -.55]]), hi, 5, true); }
  else if (k === 'pomp') { g.blob(S([[-.53, .1], [-.57, -.25], [-.42, -.55], [-.12, -.78], [.3, -.84], [.62, -.68], [.66, -.44], [.44, -.34], [.1, -.32], [-.3, -.28], [-.4, 0]]), c); for (let i = 0; i < 4; i++) g.ln([[-w * (.34 - .12 * i), -h * (.36 + .02 * i)], [-w * (.2 - .14 * i), -h * (.58 + .03 * i)], [w * (.14 + .12 * i), -h * (.68 + .005 * i)]], hi, 4, true); }
  else if (k === 'swoop') { g.blob(S([[-.52, .06], [-.57, -.26], [-.42, -.54], [-.1, -.66], [.2, -.72], [.5, -.62], [.66, -.36], [.54, -.3], [.36, -.44], [.16, -.34], [-.12, -.32], [-.3, -.2], [-.4, .05]]), c); g.ln(S([[-.34, -.38], [-.1, -.5], [.22, -.56]]), hi, 5, true); }
  else if (k === 'short') g.blob(S([[-.52, .04], [-.55, -.28], [-.36, -.53], [0, -.6], [.36, -.53], [.53, -.28], [.4, -.34], [0, -.37], [-.32, -.3], [-.4, .02]]), c);
  else if (k === 'curly') { const P = []; for (let i = 0; i < 10; i++) { const a = PI * 1.02 + i / 10 * PI * .98; P.push([Math.cos(a) * w * .55, Math.sin(a) * h * .5 - 6]); } P.forEach(p => g.ell(p[0], p[1], 27, 26, c)); g.blob(S([[-.5, -.02], [-.45, -.42], [0, -.56], [.45, -.42], [.48, -.2], [.2, -.3], [-.25, -.27], [-.4, 0]]), c, 0); P.forEach((p, i) => { if (i % 2 && i < 9) g.ln([[p[0] - 10, p[1] - 4], [p[0], p[1] - 12], [p[0] + 10, p[1] - 4]], hi, 4, true); }); }
  else if (k === 'bald') { g.blob(S([[-.52, .1], [-.58, -.06], [-.5, -.2], [-.42, -.12], [-.4, .08]]), c); g.ln(S([[0, -.46], [.16, -.44], [.26, -.38]]), 'rgba(255,255,255,.6)', 7, true); }
  else if (k === 'long') { g.blob(S([[-.5, .5], [-.62, .1], [-.62, -.25], [-.42, -.55], [0, -.66], [.4, -.56], [.58, -.24], [.6, .12], [.52, .3], [.47, -.05], [.36, -.32], [.12, -.44], [-.12, -.36], [-.34, -.16], [-.42, .12]]), c); g.ln(S([[-.36, -.36], [-.12, -.52], [.2, -.55]]), hi, 5, true); }
  else if (k === 'bun' || k === 'pony') { g.blob(S([[-.5, .08], [-.57, -.2], [-.42, -.52], [0, -.63], [.4, -.54], [.54, -.22], [.48, -.1], [.34, -.36], [0, -.44], [-.3, -.3], [-.42, .06]]), c); for (let i = 0; i < 3; i++) g.ln([[-w * (.44 - .1 * i), -h * (.24 + .09 * i)], [-w * (.24 - .12 * i), -h * (.44 + .05 * i)], [w * (.05 + .1 * i), -h * (.53 + .02 * i)]], hi, 3.5, true); }
}
/* The character rig. o: s scale, f facing, t time, talk 0..1, g gesture, mood, look, brow, ang, lid, sit, walk, hold(g,near,far), over(g,shoulderY) */
function char(g, ch, x, y, o = {}) {
  const c = g.c, { s = 1, f = 1, t = 0, talk = 0, mood = 'smile', look = [0, 0], brow = 0, ang = 0, lid = 0, sit = false, walk = null, wk = 1, lean = 0, rot = 0, kn = 'open', kf = 'open', hold, over, seed = 0, noleg = false, sweat = 0, pn, pf, headRot = 0 } = o;
  const sk = ch.skin, lw0 = g.lw; g.lw = 5; c.save(); c.translate(x, y); c.scale(s * f, s); if (rot) c.rotate(rot);
  const leg = ch.leg ?? 150, th = ch.th ?? 185, bw = ch.bw ?? 130, wa = ch.wa ?? 110, be = ch.be ?? 0, hw = ch.hw ?? 150, hh = ch.hh ?? 178, top = ch.top, tc = ch.tc, pc = ch.pc ?? '#3b4a6b', sc = ch.sc ?? '#2b2b33', sho = ch.short, pw = ch.pw ?? 46;
  const br = Math.sin(t * 2.1 + seed) * 2.2, dy = walk !== null ? -Math.abs(Math.sin(walk)) * 12 * wk : 0, hipy = sit ? -78 : -leg;
  if (!noleg) for (const side of [1, -1]) {
    const hx0 = side * bw * .2; let P, fx, fy, fr;
    if (sit) { P = [[hx0 * .6, hipy + dy - 6], [hx0 * .6 + 96, hipy - 4], [hx0 * .6 + 100, -30]]; fx = P[2][0]; fy = -14; fr = 0; }
    else if (walk !== null) { const ph = walk + (side > 0 ? 0 : PI); fx = lerp(hx0 * 1.15, Math.cos(ph) * 58, wk); fy = -14 - Math.max(0, -Math.sin(ph)) * 34 * wk; fr = -.3 * Math.max(0, -Math.sin(ph)) * wk; const [k, e] = ik(hx0 * .5, hipy + dy, fx, fy, leg * (.47 + .05 * wk), leg * (.47 + .05 * wk), -1); P = [[hx0 * .5, hipy + dy], k, [e[0], e[1] - pw * .4]]; }
    else { fx = hx0 * 1.15; fy = -14; fr = 0; P = [[hx0, hipy], [hx0 * 1.08, hipy / 2], [fx, -pw * .62]]; }
    limb(g, P, pw, ch.shorts ? [pc, sk] : [pc]);
    g.at(fx, fy, 1, null, fr); g.blob([[-pw * .55, -10], [-pw * .6, 8], [-pw * .4, 15], [52, 15], [58, 2], [38, -12], [14, -16]], sc); g.rest();
  }
  c.save(); c.translate(0, hipy + dy); if (lean) c.rotate(lean);
  const sy = -th + 20 + br * .5, G2 = typeof o.g === 'string' || !o.g ? GEST[o.g || 'down'] : o.g; let n0 = G2[0], f0 = G2[1];
  const wob = Math.sin(t * 5.3 + seed) * 8 * talk;
  if (walk !== null && (!o.g || o.g === 'down')) { const sw = Math.cos(walk) * 44 * wk; n0 = [n0[0] - sw, n0[1] - Math.abs(sw) * .22]; f0 = [f0[0] + sw, f0[1] - Math.abs(sw) * .22]; }
  let nh = [n0[0], n0[1] + wob + br], fh = [f0[0], f0[1] - wob + br];
  const edge = Math.max(bw / 2, wa / 2 + be * .8), ex_ = Math.max(0, edge - 66), wd = (x, y) => ease((x - 50) / 24) * ease((y - 15) / 45) * ex_;
  nh = [nh[0] - wd(-nh[0], nh[1]), nh[1]]; fh = [fh[0] + wd(fh[0], fh[1]), fh[1]];
  const farfront = fh[0] < edge + 6 || (fh[1] < 10 && fh[0] < 106), sl = top === 'vest' ? (ch.sh ?? '#ffffff') : tc, aw = ch.aw ?? 38, al = ch.al ?? 84;
  const arm = (side, h, kind, prop) => {
    const ax = side < 0 ? side * (bw * .5 - 14) : bw * .5 - 18, [k, e] = ikarm(ax, sy + 12, h[0], sy + h[1], al, side), a = Math.atan2(e[1] - k[1], e[0] - k[0]);
    limb(g, [[ax, sy + 12], k, e], aw, sho ? [sl, sk] : [sl]);
    if (ch.cuff && !sho) { g.ln([[e[0] - Math.cos(a) * 6, e[1] - Math.sin(a) * 6], [e[0] + Math.cos(a) * 7, e[1] + Math.sin(a) * 7]], INK, aw + 7); g.ln([[e[0] - Math.cos(a) * 2, e[1] - Math.sin(a) * 2], [e[0] + Math.cos(a) * 6, e[1] + Math.sin(a) * 6]], ch.cuff, aw - 2); }
    const ex = e[0] + Math.cos(a) * 20, ey = e[1] + Math.sin(a) * 20;
    if (prop) { c.save(); prop(g, ex, ey, a); c.restore(); if (kind === 'open') kind = 'grip'; }
    if (kind === 'open' && h[1] > 105) kind = 'relax'; hand(g, ex, ey, sk, a, kind); return [ex, ey];
  };
  let fp = [fh[0], sy + fh[1]]; if (!farfront) fp = arm(1, fh, kf, pf);
  const b2 = bw / 2, body = [[-b2 * .55, sy - 14], [-b2, sy + 8], [-wa / 2 - be * .35, -th * .42], [-wa / 2 - 4, 2], [0, 10], [wa / 2 + 4, 2], [wa / 2 + be, -th * .36], [b2, sy + 8], [b2 * .55, sy - 14]];
  if (ch.skirt) { body[3] = [-wa * .72, 46]; body[4] = [0, 54]; body[5] = [wa * .72, 46]; }
  const bp = g.curve(body); c.fillStyle = tc; c.fill(bp); c.save(); c.clip(bp); g.ell(-b2 - 28, -th * .45, 58, th * .8, dk(tc, .16), 0);
  if (top === 'suit' || top === 'jacket') {
    g.poly([[-10, sy - 20], [52, sy - 20], [26, -28]], ch.sh ?? '#f4f4f8', 4);
    if (ch.tie) { g.poly([[16, sy], [28, sy], [33, -52], [23, -34], [13, -52]], ch.tie, 3); g.poly([[13, sy - 12], [31, sy - 12], [27, sy + 8], [17, sy + 8]], ch.tie, 3); }
    g.poly([[-14, sy - 22], [-30, sy + 40], [-10, sy + 52], [24, -24], [14, -60]], lt(tc, .08), 4); g.poly([[54, sy - 22], [64, sy + 36], [46, sy + 50], [26, -24], [33, -60]], lt(tc, .08), 4); g.ell(24, -10, 5, 5, INK, 0);
    if (ch.pocket) g.poly([[44, -th * .62], [66, -th * .66], [64, -th * .5], [46, -th * .5]], ch.pocket, 3);
  } else if (top === 'hoodie') { g.ell(20, sy - 6, 46, 24, dk(tc, .25), 4); g.ln([[6, sy + 14], [4, sy + 52]], '#ffffff', 5); g.ln([[34, sy + 14], [37, sy + 48]], '#ffffff', 5); g.poly([[-26, -22], [-12, -64], [54, -64], [66, -22]], null, 4); }
  else if (top === 'tee') g.blob([[-2, sy - 20], [22, sy + 10], [48, sy - 20]], sk, 4);
  else if (top === 'dress') g.blob([[-6, sy - 20], [24, sy + 22], [54, sy - 20]], sk, 4);
  else if (top === 'gown') { g.poly([[-8, sy - 20], [56, sy - 20], [24, sy + 52]], ch.sh ?? '#f4f4f8', 4); g.ln([[24, sy + 52], [24, 60]], INK, 4); g.ln([[-10, sy - 18], [-22, 60]], ch.trim ?? lt(tc, .14), 20); }
  else if (top === 'sweater') { g.ell(22, sy - 10, 40, 16, lt(tc, .15), 4); for (let i = 0; i < 3; i++) g.ln([[-100, -th * .58 + i * 22], [100, -th * .58 + i * 22]], ch.st ?? lt(tc, .4), 7); }
  if (ch.sash) { g.ln([[-60, sy - 6], [70, -10]], INK, 38); g.ln([[-60, sy - 6], [70, -10]], ch.sash, 28); }
  c.restore(); g.fillPath(bp, null, 5);
  if (over) over(g, sy);
  const hy = sy - hh * .44 - 6 + talk * -5 + br * .4;
  g.ln([[12, sy - 6], [12, sy - 34]], INK, (ch.nw ?? 44) + 8); g.ln([[12, sy - 8], [12, sy - 38]], dk(sk, .12), ch.nw ?? 44);
  if (ch.bib) { g.poly([[-32, sy - 12], [58, sy - 12], [66, sy + 74], [14, sy + 96], [-40, sy + 74]], '#ffffff', 5); lobster(g, 14, sy + 40, .2, 0); }
  c.save(); c.translate(12, hy + hh * .3); c.rotate(headRot + Math.sin(t * 3.1 + seed) * .035 * talk); c.translate(0, -hh * .3);
  hairBack(g, ch, hw, hh); g.ell(-hw * .45, 10, 19, 25, sk); g.ln([[-hw * .47, 2], [-hw * .41, 10], [-hw * .46, 18]], INK, 3, true);
  const jw = ch.jaw ?? .8, cn = ch.chin ?? .5, hp = g.curve([[0, -hh * .5], [hw * .36, -hh * .42], [hw * .5, -hh * .12], [hw * .47 * jw + hw * .05, hh * .22], [hw * .3 * jw + 6, hh * cn * .94], [4, hh * cn + 3], [-hw * .3 * jw, hh * cn * .9], [-hw * .47 * jw - 4, hh * .2], [-hw * .5, -hh * .12], [-hw * .36, -hh * .42]]);
  c.fillStyle = sk; c.fill(hp); c.save(); c.clip(hp); g.ell(-hw * .6, hh * .12, hw * .32, hh * .6, dk(sk, .1), 0);
  const fx = hw * .11 + look[0] * 5, fy = look[1] * 4, blush = o.red ? 'rgba(242,60,50,.55)' : 'rgba(242,89,89,.28)';
  if (o.red) g.rect(-hw, -hh, hw * 2, hh * 2, `rgba(230,50,40,${.34 * o.red})`);
  g.ell(fx - 46, fy + 26, 15, 9, blush, 0); g.ell(fx + 54, fy + 26, 13, 9, blush, 0);
  if (ch.beard === 'full') g.blob([[-.6, -.04], [-.41, 0], [-.33, .2], [-.14, .2], [.06, .14], [.24, .14], [.38, .2], [.5, .14], [.62, .1], [.6, .7], [-.6, .7]].map(q => [q[0] * hw, q[1] * hh]), ch.bc, 0);
  else if (ch.beard === 'stubble') g.blob([[-.6, .06], [-.3, .14], [.05, .13], [.4, .14], [.6, .05], [.6, .7], [-.6, .7]].map(q => [q[0] * hw, q[1] * hh]), mix(sk, ch.bc, .3), 0);
  c.restore(); g.fillPath(hp, null, 5);
  g.at(fx + 8, fy + hh * .27); mouth(g, mood, talk, mood === 'sad' ? -1 : mood === 'smile' ? 1 : .4, ch.beard === 'full'); g.rest();
  const er = ch.er ?? 25, bq = (t + seed * 1.37) % 3.3, bl = bq > .2 ? 0 : (bq < .035 || bq > .165 ? .6 : 1), L = Math.max(lid, bl);
  [fx - 26, fx + 30].forEach((ex, i) => {
    const rx = er * (i ? .92 : 1), ry = er * 1.18, ey = fy - 12; g.ell(ex, ey, rx, ry, '#ffffff', 4);
    c.save(); c.beginPath(); c.ellipse(ex, ey, rx - 1.5, ry - 1.5, 0, 0, 7); c.clip(); const px = ex + 4 + look[0] * 9, py = ey + 2 + look[1] * 10; g.ell(px, py, 9.5, 11, INK, 0); g.ell(px + 3, py - 4, 3, 3, '#ffffff', 0);
    if (L > 0) { const yy = ey - ry + 2 * ry * Math.min(L, 1) * (L >= 1 ? 1 : .95); g.rect(ex - rx, ey - ry - 4, 2 * rx, yy - (ey - ry) + 4, dk(sk, .1)); g.ln([[ex - rx, yy], [ex + rx, yy]], INK, 4); } c.restore();
    if (ch.lash) { g.ln([[ex + rx * .6, ey - ry * .8], [ex + rx * 1.15, ey - ry * 1.15]], INK, 4); g.ln([[ex + rx * .9, ey - ry * .45], [ex + rx * 1.4, ey - ry * .65]], INK, 4); }
    const by = ey - ry - 13 - brow * 9 - talk * 3, ia = ang * (i ? -1 : 1); g.ln([[ex - 20, by - ia * 9 + 3], [ex, by - 4], [ex + 20, by + ia * 9 + 3]], ch.brc ?? dk(ch.hc, .2), ch.brw ?? 9, true);
  });
  if (ch.glasses) { for (const ex of [fx - 26, fx + 32]) g.rr(ex - 31, fy - 42, 62, 58, 16, 'rgba(255,255,255,.12)', 5, ch.glasses); g.ln([[fx - 57, fy - 16], [-hw * .42, fy - 8]], ch.glasses, 5); }
  if (ch.shades || o.shades) { g.rr(fx - 58, fy - 34, 58, 42, 14, '#1c1c28', 5); g.rr(fx + 4, fy - 34, 58, 42, 14, '#1c1c28', 5); g.ln([[fx - 6, fy - 24], [fx + 10, fy - 24]], INK, 7); g.ln([[fx - 44, fy - 24], [fx - 28, fy - 24]], 'rgba(255,255,255,.6)', 5); g.ln([[fx + 18, fy - 24], [fx + 32, fy - 24]], 'rgba(255,255,255,.6)', 5); }
  g.at(fx + 8, fy + 14); const no = ch.nose ?? 'round', ns = lt(sk, .05);
  if (no === 'round') g.ell(6, 2, 17, 14, ns, 4);
  else if (no === 'long') { const p = new Path2D(); p.moveTo(-4, -26); p.bezierCurveTo(6, -10, 36, 2, 34, 14); p.bezierCurveTo(30, 24, 6, 22, -6, 16); g.fillPath(p, ns, 4); }
  else if (no === 'big') g.blob([[-6, -22], [10, -14], [28, 6], [20, 20], [0, 22], [-16, 14], [-10, -2]], ns, 4);
  else g.ln([[4, -10], [13, 6], [-1, 9]], INK, 4, true); g.rest();
  if (ch.must) { g.at(fx + 8, fy + hh * .2); g.blob([[-38, 8], [-22, -8], [0, -6], [22, -8], [40, 8], [20, 8], [0, 3], [-18, 9]], ch.must, 4); g.rest(); }
  hairFront(g, ch, hw, hh); if (ch.hat) ch.hat(g, hw, hh);
  if (sweat) for (let i = 0; i < 2; i++) { const q = (t * 60 + i * 30) % 70; g.blob([[hw * .52 + i * 8, -hh * .3 + q], [hw * .52 + 9 + i * 8, -hh * .3 + 16 + q], [hw * .52 + i * 8, -hh * .3 + 25 + q], [hw * .52 - 9 + i * 8, -hh * .3 + 16 + q]], '#8fd8ff', 3); }
  c.restore();
  if (hold) hold(g, [nh[0], sy + nh[1]], fp);
  if (farfront) arm(1, fh, kf, pf); arm(-1, nh, kn, pn);
  c.restore(); c.restore(); g.lw = lw0;
}
/* the star of the show */
function lobster(g, x, y, s = 1, t = 0, r = 0) {
  const R = '#e23b2e', D = dk(R, .2), wv = Math.sin(t * 5) * .12; g.at(x, y, s, null, r); const lw = g.lw; g.lw = 6;
  for (const f of [-1, 1]) { for (let i = 0; i < 3; i++) g.ln([[f * 34, 6 + i * 26], [f * 78, -4 + i * 30 + Math.sin(t * 9 + i) * 4], [f * 96, 20 + i * 32]], INK, 13); for (let i = 0; i < 3; i++) g.ln([[f * 34, 6 + i * 26], [f * 78, -4 + i * 30 + Math.sin(t * 9 + i) * 4], [f * 96, 20 + i * 32]], R, 6); }
  for (const f of [-1, 1]) { g.at(f * 40, -30, f, 1, 0); g.ln([[0, 0], [52, -34], [70, -84]], INK, 27); g.ln([[0, 0], [52, -34], [70, -84]], R, 17); g.at(70, -96, 1, null, wv); g.blob([[-30, 6], [-40, -44], [-14, -92], [4, -52], [10, -58], [34, -96], [46, -40], [26, 8]], R, 6); g.ln([[4, -52], [2, -24]], INK, 5); g.rest(); g.rest(); }
  g.blob([[-34, 176], [-74, 226], [-30, 234], [0, 214], [30, 234], [74, 226], [34, 176]], D, 6);
  for (let i = 3; i >= 0; i--) g.rr(-44 + i * 3, 70 + i * 30, 88 - i * 6, 44, 18, i % 2 ? D : R, 6);
  g.blob([[-46, -20], [-34, -66], [0, -82], [34, -66], [46, -20], [48, 50], [30, 92], [-30, 92], [-48, 50]], R, 6);
  g.ln([[-12, -74], [-40, -150], [-96, -176 + Math.sin(t * 3) * 10]], INK, 5, true); g.ln([[12, -74], [40, -150], [96, -176 - Math.sin(t * 3) * 10]], INK, 5, true);
  for (const f of [-1, 1]) { g.ell(f * 22, -66, 20, 22, '#ffffff', 5); g.ell(f * 22 + 3, -62, 8, 10, INK, 0); } g.ln([[-16, -14], [0, -6], [16, -14]], INK, 5, true); g.lw = lw; g.rest();
}
function caviar(g, x, y, s = 1) { g.at(x, y, s); g.ell(0, 10, 74, 18, '#ffffff', 5); g.rr(-50, -30, 100, 40, 10, '#3f7fc0', 5); g.ell(0, -30, 50, 16, '#8fd0ea', 5); const r = seeded(3); for (let i = 0; i < 16; i++) g.ell(-34 + r() * 68, -34 + r() * 8, 8, 7, '#23202c', 2.5); g.rest(); }
function banner(g, x, y, w, h, t) { // the flag of Europoorland: a ring of stars, one of them has fallen, and a lobster
  const n = 12, yy = i => Math.sin(t * 2.4 - i * .6) * h * .03 * (i / n), P = []; for (let i = 0; i <= n; i++) P.push([x + w * i / n, y + yy(i)]); for (let i = n; i >= 0; i--) P.push([x + w * i / n, y + h + yy(i)]); g.poly(P, '#1f3fa8', 5);
  for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI; if (i === 4) g.star(x + w * .76, y + h * .87 + yy(8), h * .06, '#ffd21f', 3, .5); else g.star(x + w / 2 + Math.sin(a) * h * .35, y + h * .48 - Math.cos(a) * h * .35 + yy(6), h * .06, '#ffd21f', 3); }
  lobster(g, x + w / 2, y + h * .45 + yy(6), h / 900, 0);
}
function burst(g, x, y, r, t, c0, c1, n = 18) { g.rect(0, 0, W, H, c0); const c = g.c; c.fillStyle = c1; c.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + t * .12; c.moveTo(x, y); c.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r); c.lineTo(x + Math.cos(a + PI / n) * r, y + Math.sin(a + PI / n) * r); c.closePath(); } c.fill(); }
function paper(g, x, y, s = 1, r = 0, stamp) { g.at(x, y, s, null, r); g.rr(-34, -44, 68, 88, 3, '#ffffff', 4); for (let i = 0; i < 4; i++) g.ln([[-23, -28 + i * 13], [23 - (i % 3) * 8, -28 + i * 13]], '#8a90a0', 4); if (stamp) { g.at(8, 26, 1, null, -.2); g.rr(-24, -11, 48, 22, 4, null, 4, '#d9483b'); g.txt('OK', 0, 0, 18, '#d9483b'); g.rest(); } g.rest(); }
function note(g, x, y, s = 1, r = 0, sx = 1) { g.at(x, y, s * sx, s, r); g.rr(-46, -25, 92, 50, 6, '#8fd48a', 5); g.ell(0, 0, 16, 16, '#dff5d8', 3); g.txt('€', 0, 0, 24, '#2f6a3a', 'Nunito'); g.rest(); }
function suitcase(g, x, y, s = 1, c = '#b5733f') { g.at(x, y, s); g.rr(-20, -122, 40, 24, 8, null, 7); g.rr(-66, -102, 132, 100, 12, c, 5); g.rect(-44, -100, 12, 96, dk(c, .25)); g.rect(32, -100, 12, 96, dk(c, .25)); g.rest(); }
function fork(g, x, y, a, s = 1) { g.at(x, y, s, null, a); g.ln([[0, 170], [0, -150]], INK, 22); g.ln([[0, 170], [0, -150]], '#c8ccd8', 12); g.rr(-40, -176, 80, 34, 14, '#c8ccd8', 5); for (const q of [-32, -10, 12]) g.rr(q, -262, 20, 96, 9, '#c8ccd8', 5); g.rr(-38, -186, 76, 26, 8, '#c8ccd8', 0); g.rest(); }

const crown = (g, w, h) => { g.poly([[-w * .3, -h * .5], [-w * .36, -h * .86], [-w * .14, -h * .68], [w * .04, -h * .94], [w * .2, -h * .68], [w * .42, -h * .84], [w * .36, -h * .48]], '#ffcf3a', 5); };
const topHat = (g, w, h) => { g.rr(-w * .34, -h * 1.02, w * .72, h * .56, 8, '#2a2a38', 5); g.rr(-w * .34, -h * .62, w * .72, h * .1, 0, '#d9483b', 4); g.rr(-w * .62, -h * .52, w * 1.28, h * .1, 8, '#2a2a38', 5); };
const beret = (g, w, h) => { g.blob([[-w * .6, -h * .34], [-w * .5, -h * .6], [w * .1, -h * .7], [w * .62, -h * .52], [w * .56, -h * .32], [0, -h * .36]], '#d9483b', 5); g.ln([[w * .04, -h * .68], [w * .08, -h * .78]], INK, 9); };
/* everybody here is invented */
const CAST = {
  MARIO: { skin: '#f0c19a', hair: 'messy', hc: '#3a2620', top: 'hoodie', tc: '#d9483b', pc: '#40557f', sc: '#f2f2f2', nose: 'big', beard: 'stubble', bc: '#3a2620', jaw: .86, bw: 126, wa: 112, be: 10, hw: 152, hh: 176 },
  REMI: { skin: '#f6d3b8', hair: 'side', hc: '#8a5a34', top: 'suit', tc: '#2f4170', tie: '#c23a4e', pc: '#2f4170', sc: '#5b3a26', nose: 'long', glasses: '#2a2a35', jaw: .68, chin: .53, bw: 112, wa: 88, leg: 172, th: 195, hw: 134, hh: 188, pw: 38, aw: 34 },
  PABLO: { skin: '#dba27a', hair: 'pomp', hc: '#1d1a22', top: 'jacket', tc: '#f3ead6', sh: '#7ec3d8', pc: '#efe4cc', sc: '#8a5130', pocket: '#e4574c', nose: 'small', beard: 'full', bc: '#241d22', jaw: .92, chin: .52, bw: 146, wa: 98, leg: 165, hw: 146, hh: 178, brw: 11 },
  JOAO: { skin: '#dfa77c', hair: 'curly', hc: '#2a2024', top: 'sweater', tc: '#2f8f6b', st: '#f3d35c', pc: '#5b4b3f', sc: '#7a4a2e', nose: 'round', must: '#2a2024', jaw: .98, bw: 134, wa: 128, be: 20, hw: 158, hh: 168 },
  AHMED: { skin: '#cf9468', hair: 'short', hc: '#221a1c', top: 'tee', tc: '#f08a24', short: true, pc: '#4a86b8', shorts: true, sc: '#efefef', nose: 'round', beard: 'full', bc: '#2a2022', jaw: .95, bw: 142, wa: 134, be: 28, hw: 154, hh: 170 },
  LUCIA: { skin: '#e2ab82', hair: 'long', hc: '#4a2430', top: 'dress', tc: '#d8375a', skirt: true, pc: '#e2ab82', sc: '#2a1a26', nose: 'small', lash: 1, jaw: .72, bw: 104, wa: 86, leg: 145, th: 168, hw: 138, hh: 166, pw: 28, aw: 28 },
  PRES: { skin: '#f4d0b4', hair: 'curly', hc: '#c8502a', brc: '#8a3a20', top: 'jacket', tc: '#2f8f7f', sh: '#fff2c8', pc: '#2f6a5f', sc: '#222', nose: 'long', glasses: '#ffcf3a', lash: 1, jaw: .82, bw: 122, wa: 108, be: 6, hw: 150, hh: 172, cuff: '#fff2c8', sash: '#ffcf3a' },
  SPK: { skin: '#d9a27a', hair: 'bald', hc: '#8a8a92', top: 'gown', tc: '#6a2f7a', trim: '#ffcf3a', skirt: true, pc: '#2a2a34', sc: '#1c1c22', nose: 'big', must: '#8a8a92', jaw: 1, bw: 146, wa: 140, be: 20, leg: 140, hw: 152, hh: 168 }
};
const LEADERS = [
  { skin: '#f4d0b4', hair: 'swoop', hc: '#e4e2de', brc: '#b0aca4', top: 'suit', tc: '#3a4a7a', tie: '#f3c93a', nose: 'big', jaw: .95, bw: 140, wa: 130, be: 18, cuff: '#fff', bib: 1 },
  { skin: '#e2ab82', hair: 'bun', hc: '#3a2620', top: 'jacket', tc: '#c8385a', sh: '#fff', nose: 'long', lash: 1, jaw: .8, bw: 112, wa: 98, hw: 142, hh: 168, cuff: '#fff', bib: 1 },
  { skin: '#ecc09a', hair: 'short', hc: '#5a3a28', top: 'suit', tc: '#6a6a72', tie: '#d9483b', nose: 'round', beard: 'full', bc: '#5a3a28', jaw: .95, bw: 146, wa: 140, be: 26, cuff: '#fff', bib: 1 },
  { skin: '#f6d8c4', hair: 'long', hc: '#d8b050', brc: '#a88a3a', top: 'jacket', tc: '#7a5ad0', sh: '#fff', nose: 'small', glasses: '#2b2b33', lash: 1, jaw: .76, bw: 110, wa: 92, hw: 140, hh: 166, cuff: '#fff', bib: 1 },
  { skin: '#d9a27a', hair: 'bald', hc: '#2a2024', top: 'suit', tc: '#2f6650', tie: '#fff', nose: 'big', must: '#2a2024', jaw: 1, bw: 146, wa: 150, be: 34, hw: 152, hh: 160, cuff: '#fff', bib: 1 },
  { skin: '#f4cdb0', hair: 'side', hc: '#8a5a34', top: 'suit', tc: '#8a3a3a', tie: '#8fd0ea', nose: 'long', glasses: '#1c1c24', jaw: .8, bw: 122, wa: 104, hw: 138, hh: 180, cuff: '#fff', bib: 1 }
];
const CHAIRS = [
  { n: 'SIR PRINTALOT', ch: { skin: '#f4cdb0', hair: 'side', hc: '#c9c4b8', brc: '#a8a294', top: 'suit', tc: '#2f3a5a', tie: '#58b368', nose: 'long', glasses: '#1c1c24', jaw: .84, bw: 130, wa: 110, hw: 142, hh: 178, cuff: '#fff' } },
  { n: 'MADAME TEMPORARY', ch: { skin: '#f6d6c0', hair: 'bun', hc: '#7a5ad0', brc: '#5a3aa0', top: 'jacket', tc: '#e86a9a', sh: '#fff', nose: 'long', lash: 1, glasses: '#2b2b33', jaw: .8, bw: 112, wa: 98, hw: 144, hh: 168, cuff: '#fff' } },
  { n: 'DON INFLATIO', ch: { skin: '#dfa77c', hair: 'pomp', hc: '#26222a', top: 'suit', tc: '#f3ead6', tie: '#d9483b', nose: 'big', must: '#26222a', jaw: 1, bw: 150, wa: 156, be: 40, hw: 152, hh: 164, cuff: '#fff' } },
  { n: 'KING ZERO PERCENT', ch: { skin: '#ecc09a', hair: 'long', hc: '#e8c85a', brc: '#b89a3a', top: 'gown', tc: '#a83a48', trim: '#ffcf3a', skirt: true, nose: 'round', beard: 'full', bc: '#e8c85a', jaw: .95, bw: 146, wa: 130, be: 14, hat: crown } },
  { n: 'COUNT BAILOUT', ch: { skin: '#e8e4ea', hair: 'swoop', hc: '#26222a', top: 'suit', tc: '#26222e', tie: '#8a2f3a', nose: 'long', jaw: .7, chin: .55, bw: 120, wa: 96, hw: 138, hh: 184, cuff: '#fff', hat: topHat } },
  { n: 'MISTER WHY NOT', ch: { skin: '#cf9468', hair: 'short', hc: '#221a1c', top: 'sweater', tc: '#f08a24', st: '#fff2c8', nose: 'round', must: '#221a1c', jaw: .92, bw: 134, wa: 124, be: 14, hat: beret } }
];
/* the back benches */
const MEMBERS = (() => { const r = seeded(11), P = a => a[Math.floor(r() * a.length)], out = []; for (let i = 0; i < 16; i++) { const w = r() < .45, h = w ? P(['long', 'bun', 'pony', 'curly']) : P(['short', 'bald', 'side', 'curly', 'messy', 'swoop']); out.push({ skin: P(['#f4d0b4', '#e2ab82', '#ecc09a', '#cf9468', '#f6d8c4', '#a8704a']), hair: h, hc: P(['#3a2620', '#c8703a', '#d8b050', '#8a8a92', '#e4e4ea', '#26222a']), top: P(['suit', 'jacket', 'suit']), tc: P(['#2f4170', '#8a3a3a', '#2f6650', '#6a4a8a', '#c8783a', '#4a86b8']), tie: w ? null : P(['#d9483b', '#f3c93a', '#fff']), nose: P(['round', 'big', 'long', 'small']), lash: w ? 1 : 0, glasses: r() < .3 ? '#2b2b33' : null, must: !w && r() < .3 ? '#3a2620' : null, jaw: .75 + r() * .25, bw: 110 + r() * 30, wa: 100 + r() * 30, cuff: '#fff' }); } return out; })();
