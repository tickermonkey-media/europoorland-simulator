/* Places. Each scene has a still part, drawn once and kept, and a moving part. */
const LAYER = {};
let VIEW = { k: 1, ox: 0, oy: 0 }; // scale and crop of the stage, set by the page
function layer(ctx, key, draw) { // draw the still part once per stage size
  const cw = ctx.canvas.width, ch = ctx.canvas.height, k = key.split(':')[0];
  let L = LAYER[k];
  if (!L || L.key !== key || L.w !== cw || L.h !== ch) { const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'); c.setTransform(VIEW.k, 0, 0, VIEW.k, VIEW.ox, VIEW.oy); draw(new Pen(c)); L = LAYER[k] = { key, w: cw, h: ch, cv }; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.cv, 0, 0); ctx.restore();
}
const fmt = n => Math.round(n).toLocaleString('en-US');
/* how long ago an effect started, in seconds; 99 if never */
const ago = (V, k) => V.fx[k] === undefined ? 99 : V.t - V.fx[k];
const bump = (a, d = .4) => a >= 0 && a < d ? Math.sin(a / d * PI) : 0;
const hold = (a, d, q = 6) => a < 0 || a > d ? 0 : cl(a * q) * cl((d - a) * q); // in, stay, out
const chat = (t, on, k = 20) => on ? Math.max(0, .45 + .45 * Math.sin(t * k)) : 0;

/* ---------- things */
function plant(g, x, y, s = 1) { g.at(x, y, s); for (const a of [-2.6, -2, -1.55, -1.1, -.5]) g.blob([[0, -50], [Math.cos(a) * 40, -60 + Math.sin(a) * 50], [Math.cos(a) * 70, -60 + Math.sin(a) * 95], [Math.cos(a) * 30, -60 + Math.sin(a) * 70]], '#4f9a58', 4); g.poly([[-34, -54], [34, -54], [26, 0], [-26, 0]], '#d0704a', 4); g.rest(); }
function cloud(g, x, y, s = 1, c = '#ffffff') { g.at(x, y, s); g.rr(-90, -10, 180, 44, 22, c, 0); g.ell(-30, -14, 42, 40, c, 0); g.ell(26, -6, 34, 32, c, 0); g.rest(); }
function city(g, x, y, w, h, sky, col, seed = 4) { const c = g.c; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); g.rect(x, y, w, h, sky); cloud(g, x + w * .25, y + h * .22, .9, lt(typeof sky === 'string' ? sky : '#ffd89a', .6)); cloud(g, x + w * .72, y + h * .14, .7, lt(typeof sky === 'string' ? sky : '#ffd89a', .6)); const r = seeded(seed); for (let q = x - 20; q < x + w;) { const bw = 80 + r() * 70, bh = h * (.3 + r() * .45), k = mix(col, '#ffffff', r() * .28); g.rr(q, y + h - bh, bw, bh + 20, 2, k, 4); for (let i = 0; i < Math.floor(bw / 30); i++) for (let j = 0; j < Math.floor(bh / 42); j++) if (r() > .25) g.rect(q + 12 + i * 28, y + h - bh + 14 + j * 40, 14, 22, '#fff6c8'); q += bw + 6; } c.restore(); }
function pane(g, x, y, w, h) { g.rr(x, y, w, h, 6, null, 26, '#ffffff'); g.rr(x - 13, y - 13, w + 26, h + 26, 8, null, 5); g.rr(x + 12, y + 12, w - 24, h - 24, 4, null, 5); }
function mug(g, x, y, s = 1, c = '#d9483b', t = 0) { g.at(x, y, s); g.rr(24, -46, 26, 30, 12, null, 8); g.rr(-30, -60, 60, 62, 8, c, 5); if (t) for (const i of [-10, 10]) g.ln([[i, -70], [i + 6 * Math.sin(t * 3 + i), -86], [i, -102]], 'rgba(255,255,255,.75)', 5, true); g.rest(); }
function pile(g, x, y, n) { for (let i = 0; i < n; i++) g.rr(x - 70 + ((i * 7) % 11) - 5, y - i * 13 - 14, 140, 14, 3, i % 5 === 3 ? '#ffe9a8' : '#ffffff', 4); }
function box(g, x, y, s = 1) { g.at(x, y, s); g.rr(16, -196, 14, 100, 4, '#4f9a58', 4); for (const a of [-1, 1]) g.blob([[22, -170], [22 + a * 34, -214], [22 + a * 52, -196], [22 + a * 26, -160]], '#4f9a58', 4); g.rr(-52, -146, 40, 60, 4, '#8fd0ea', 5); g.rr(-86, -108, 172, 108, 5, '#c89a5a', 6); g.ln([[-86, -76], [86, -76]], dk('#c89a5a', .3), 5); g.rr(-26, -62, 52, 16, 8, dk('#c89a5a', .45), 0); g.rest(); }
function pizza(g, x, y, n) { for (let i = 0; i < n; i++) { g.rr(x - 120 + (i % 2) * 8, y - 34 * (i + 1), 240, 34, 4, i % 2 ? '#ffffff' : '#fff0d0', 5); g.txt('PIZZA', x + (i % 2) * 8, y - 34 * i - 17, 26, '#d9483b'); } }
/* ---------- the things you can buy: they stand on the desk and around it */
const THINGS = {
  lamp(g, x, y, s = 1, t = 0) { g.at(x, y, s); g.ell(0, -84, 62, 84, 'rgba(255,120,200,.22)', 0); g.poly([[-32, 0], [32, 0], [20, -46], [-20, -46]], '#c8ccd8', 5); const c = g.c, P = [[-20, -46], [20, -46], [27, -84], [15, -140], [-15, -140], [-27, -84]]; g.poly(P, '#7a3fd0', 5); c.save(); c.beginPath(); P.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.clip(); for (let i = 0; i < 4; i++) { const q = (t * (.09 + i * .02) + i * .27) % 1, up = Math.abs(1 - 2 * q); g.ell(Math.sin(t * .8 + i * 2) * 8, -54 - up * 76, 11 + (i % 2) * 4, 13 + Math.sin(t + i) * 4, i % 2 ? '#ffd21f' : '#ff6aa8', 0); } c.restore(); g.poly(P, null, 5); g.poly([[-15, -140], [15, -140], [8, -166], [-8, -166]], '#c8ccd8', 5); g.rest(); },
  cup(g, x, y, s = 1) { g.at(x, y, s); g.ln([[14, -120], [22, -172], [40, -178]], INK, 15); g.ln([[14, -120], [22, -172], [40, -178]], '#ffffff', 7); g.rr(26, -108, 34, 56, 14, null, 15); g.rr(26, -108, 34, 56, 14, null, 7, '#ff9ab8'); g.poly([[-36, -124], [36, -124], [31, -62], [22, -56], [20, 0], [-20, 0], [-22, -56], [-31, -62]], '#ff9ab8', 5); g.rr(-40, -136, 80, 18, 7, '#ffd0de', 5); g.txt('CRAPLEY', 0, -90, 15, '#ffffff', 'Lilita One', .5, 4); g.rest(); },
  raccoon(g, x, y, s = 1, t = 0) {
    g.at(x, y, s); g.rr(-92, -28, 184, 30, 8, '#8a5a34', 6); g.txt('STEVE', 0, -12, 20, '#ffd98a');
    g.blob([[46, -56], [104, -70], [128, -128], [112, -186], [92, -150], [84, -104], [40, -90]], '#7a7f8c', 6); for (const [a, b] of [[[88, -84], [112, -104]], [[88, -122], [122, -132]], [[96, -156], [118, -166]]]) g.ln([a, b], '#2f323c', 12);
    g.blob([[-54, -32], [-60, -110], [-34, -166], [34, -166], [60, -110], [54, -32], [0, -26]], '#8a909e', 6); g.ell(0, -86, 32, 46, '#c8ccd6', 0); for (const q of [-1, 1]) { g.ln([[q * 44, -136], [q * 84, -172], [q * 78, -206]], INK, 26); g.ln([[q * 44, -136], [q * 84, -172], [q * 78, -206]], '#6a6f7c', 16); g.ell(q * 32, -34, 24, 12, '#4a4e5a', 5); }
    for (const q of [-1, 1]) { g.ell(q * 46, -262, 20, 22, '#8a909e', 6); g.ell(q * 46, -260, 9, 11, '#2f323c', 0); } g.blob([[-66, -214], [-52, -258], [0, -272], [52, -258], [66, -214], [34, -178], [0, -168], [-34, -178]], '#a0a6b4', 6); g.blob([[-60, -222], [-30, -238], [-8, -222], [-16, -200], [-46, -196]], '#2f323c', 0); g.blob([[60, -222], [30, -238], [8, -222], [16, -200], [46, -196]], '#2f323c', 0); g.ell(0, -190, 22, 16, '#e4e6ec', 0);
    g.ell(-28, -218, 14, 15, '#ffffff', 4); g.ell(30, -218, 14, 15, '#ffffff', 4); g.ell(-34, -223, 5, 6, INK, 0); g.ell(37, -212, 5, 6, INK, 0); g.ell(0, -196, 9, 7, INK, 0); g.ln([[-12, -182], [0, -178], [12, -182]], INK, 4, true); g.rr(-7, -181, 6, 9, 1, '#ffffff', 2); g.rr(1, -181, 6, 9, 1, '#ffffff', 2); g.rest();
  },
  golf(g, x, y, s = 1) { g.at(x, y, s, null, .1); for (const [q, h, c] of [[-24, -286, '#c8ccd8'], [4, -310, '#d9483b'], [30, -276, '#c8ccd8']]) { g.ln([[q * .6, -150], [q, h]], INK, 12); g.ln([[q * .6, -150], [q, h]], '#dfe2ea', 5); g.blob([[q - 10, h - 4], [q - 6, h - 26], [q + 30, h - 22], [q + 30, h + 2]], c, 5); } g.poly([[-46, -190], [46, -190], [38, 0], [-38, 0]], '#2f8f6b', 6); g.rr(-52, -204, 104, 26, 10, '#ffcf3a', 6); g.rr(-30, -92, 60, 62, 10, '#267a5a', 5); leaf(g, 0, -134, .3); g.ln([[-46, -170], [-78, -110], [-42, -40]], INK, 14, true); g.ln([[-46, -170], [-78, -110], [-42, -40]], '#ffcf3a', 6, true); g.rest(); },
  watch(g, x, y, s = 1, t = 0) { g.at(x, y, s, null, -.18); g.rr(-24, -170, 48, 170, 12, '#ffcf3a', 6); for (let i = 0; i < 8; i++) if (i < 3 || i > 4) g.ln([[-22, -158 + i * 21], [22, -158 + i * 21]], '#c8901a', 4); g.ell(0, -85, 46, 46, '#ffcf3a', 6); g.ell(0, -85, 33, 33, '#ffffff', 4); g.ln([[0, -85], [0, -108]], INK, 6); g.ln([[0, -85], [16, -80]], INK, 6); g.star(38, -126, 13 + Math.sin(t * 4) * 5, '#ffffff', 3); g.rest(); },
  diary(g, x, y, s = 1) { g.at(x, y, s, null, -.05); g.poly([[24, -8], [40, -8], [40, 14], [32, 7], [24, 14]], '#d9483b', 4); g.rr(-52, -140, 112, 138, 8, '#fff2d0', 5); g.rr(-60, -144, 112, 140, 9, '#3a2430', 6); g.rect(-57, -141, 15, 134, '#271620'); g.rr(-34, -120, 76, 40, 5, '#ffcf3a', 4); g.txt('MontRose', 4, -100, 17, INK); g.ell(4, -46, 17, 17, '#ffcf3a', 4); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI; g.ell(4 + Math.sin(a) * 9, -46 - Math.cos(a) * 9, 6, 6, '#ffffff', 2.5); } g.ell(4, -46, 4, 4, '#d9483b', 0); g.rr(44, -88, 18, 24, 5, '#ffcf3a', 4); g.rest(); },
  pen(g, x, y, s = 1, t = 0) { g.at(x, y, s); g.rr(-40, -22, 80, 22, 6, '#26222e', 5); g.rr(-14, -34, 28, 16, 5, '#ffcf3a', 4); g.at(0, -30, 1, null, .42); g.poly([[-7, 0], [7, 0], [0, 16]], '#ffcf3a', 4); g.rr(-10, -76, 20, 78, 6, '#e6ebf4', 5); g.ln([[-3, -68], [-3, -8]], '#ffffff', 4); g.rr(-12, -88, 24, 14, 4, '#ffcf3a', 4); g.rr(-11, -146, 22, 60, 9, '#c4ccdc', 5); g.ln([[12, -138], [12, -100]], INK, 9); g.ln([[12, -138], [12, -100]], '#ffcf3a', 4); g.rest(); g.star(46, -128, 12 + Math.sin(t * 4) * 5, '#ffffff', 3); g.rest(); },
  card(g, x, y, s = 1, t = 0) { g.at(x, y, s, null, -.14); g.rr(-78, -104, 156, 98, 13, '#26222e', 6); const c = g.c; c.save(); c.beginPath(); c.rect(-74, -100, 148, 90); c.clip(); g.poly([[10, -104], [48, -104], [8, -6], [-30, -6]], 'rgba(255,255,255,.1)', 0); c.restore(); g.rr(-62, -78, 30, 24, 5, '#ffcf3a', 4); g.ln([[-62, -66], [-32, -66]], '#a87410', 2.5); leaf(g, 50, -76, .24, .35, '#b48ae0'); g.txt('BS INC.', -62, -40, 21, '#ffcf3a', 'Lilita One', 0); g.txt('NO LIMIT*', -62, -20, 14, '#ffffff', 'Nunito', 0); g.star(74, -102, 13 + Math.sin(t * 4) * 5, '#ffffff', 3); g.rest(); },
  teeth(g, x, y, s = 1, t = 0) { const o = 6 + Math.abs(Math.sin(t * 3)) * 9; g.at(x, y, s); for (const [y0, d] of [[-78 - o, -1], [-52 + o, 1]]) { g.blob([[-66, y0 + d * 4], [-58, y0 + d * 36], [0, y0 + d * 48], [58, y0 + d * 36], [66, y0 + d * 4], [0, y0 - d * 2]], '#e0606a', 6); for (let i = 0; i < 6; i++) { const q = -46 + i * 18.4, h = 24 - Math.abs(i - 2.5) * 3; g.rr(q - 9, d < 0 ? y0 - h + 12 : y0 - 12, 18, h, 5, '#ffc928', 4); } } g.star(54, -112 - o, 13 + Math.sin(t * 4) * 5, '#ffffff', 3); g.rest(); },
  chain(g, x, y, s = 1, t = 0) { g.at(x, y, s); const p = [[-52, -168], [-58, -100], [0, -66], [58, -100], [52, -168]]; g.ln(p, INK, 22, true); g.ln(p, '#ffc928', 13, true); const c = g.c; c.save(); c.setLineDash([3, 13]); g.ln(p, '#a87410', 13, true); c.restore(); g.rr(-50, -80, 100, 66, 13, '#ffc928', 6); g.txt('BS', 0, -45, 54, '#7a4f08'); g.star(46, -78, 14 + Math.sin(t * 4) * 5, '#ffffff', 3); g.rest(); }
};
/* a line of text in a balloon. side: where the tail goes */
function bubble(g, x, y, text, k = 1, side = -1, size = 50, col = '#ffffff') {
  if (k <= 0) return; const words = text.split(' '), L = []; let q = ''; for (const w of words) { if (q && (q + ' ' + w).length > 21) { L.push(q); q = w; } else q = q ? q + ' ' + w : w; } L.push(q);
  const w = Math.max(...L.map(l => g.tw(l, size))) + 64, h = L.length * size * 1.1 + 40; g.at(x, y, k); g.poly([[side * w * .18, h / 2 - 8], [side * w * .34, h / 2 - 8], [side * w * .36, h / 2 + 52]], col, 6); g.rr(-w / 2, -h / 2, w, h, 28, col, 6); g.poly([[side * w * .18 + side * 5, h / 2 - 12], [side * w * .34 - side * 5, h / 2 - 12], [side * w * .345, h / 2 + 14]], col, 0); L.forEach((l, i) => g.txt(l, 0, (i - (L.length - 1) / 2) * size * 1.1 + 2, size, INK)); g.rest();
}
function wheel(g, x, y, r, V) { // the gossip roulette: green wins, red loses
  const S = V.spin; if (!S) return; const a = V.t - S.t, n = 20, win = Math.round(n * S.luck), k = back(a / .3) * (a > 3 ? cl((3.4 - a) * 3) : 1), red = i => Math.floor((i + 1) * (n - win) / n) > Math.floor(i * (n - win) / n);
  if (S.slot === undefined) { const o = []; for (let i = 0; i < n; i++) if (red(i) !== S.win) o.push(i); S.slot = o[Math.floor(Math.random() * o.length)]; }
  const goal = -(S.slot + .5) / n * 2 * PI - PI / 2 + 10 * PI, e = 1 - (1 - cl(a / 2.1)) ** 3; g.at(x, y, k); g.ell(0, 0, r + 26, r + 26, '#8a5a34', 8); g.at(0, 0, 1, null, goal * e);
  for (let i = 0; i < n; i++) { const c = g.c, p = i / n * 2 * PI, q = (i + 1) / n * 2 * PI; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r, p, q); c.closePath(); g.paint(red(i) ? '#d9483b' : '#58b368', 4); }
  g.rest(); g.ell(0, 0, r * .3, r * .3, '#ffd21f', 7); g.txt('PSST', 0, 0, r * .2, INK); g.poly([[-30, -r - 54], [30, -r - 54], [0, -r + 16]], '#ffffff', 7); g.rest();
}
function lanyard(g, sy) { g.ln([[-2, sy - 14], [24, sy + 62], [48, sy - 14]], LEAF, 8); g.rr(4, sy + 58, 42, 54, 6, '#ffffff', 4); g.ell(25, sy + 76, 9, 10, '#f0c19a', 2.5); g.ln([[13, sy + 98], [37, sy + 98]], INK, 4); }
/* the player */
function hero(g, G, V, x, y, o = {}) {
  const tired = G.years > 12 ? .16 + Math.min(.16, G.years / 200) : 0, bad = G.i < 20;
  char(g, you(G), x, y, { t: V.t, over: lanyard, lid: tired, mood: bad ? 'wavy' : 'smile', ...o });
}
const NOBODY = { mood: 'flat' };

/* the sign of BS Inc.: a purple leaf */
const LEAF = '#8a4fc0';
function leaf(g, x, y, s = 1, r = .5, c = LEAF) { g.at(x, y, s, null, r); g.ln([[0, 78], [0, 30]], INK, 15); g.ln([[0, 78], [0, 30]], c, 6); g.blob([[0, 54], [-34, 26], [-40, -14], [-20, -52], [0, -84], [20, -52], [40, -14], [34, 26]], c, 6); g.ln([[0, 50], [0, -52]], '#ffffff', 5); for (const [y, d] of [[26, 20], [0, 22], [-24, 15]]) { g.ln([[0, y], [-d, y - 18]], '#ffffff', 4); g.ln([[0, y], [d, y - 18]], '#ffffff', 4); } g.rest(); }
function brand(g, x, y, size, col = '#5a2f8a', ow = 0) { const w = g.tw('BS INC.', size), L = size * .95; g.at(x - (w + L) / 2, y); leaf(g, L * .38, 0, size / 125); g.txt('BS INC.', L + size * .05, 1, size, col, 'Lilita One', 0, ow); g.rest(); }
function sign(g, x, y, size, r = 0, k = 1) { const w = g.tw('BS INC.', size) + size * 1.75; g.at(x, y, k, null, r); g.rr(-w / 2, -size * .78, w, size * 1.56, size * .22, '#ffffff', 7); brand(g, 0, 1, size); g.rest(); }
/* ---------- walls: the office gets better with the title */
function wall(g, T, seed = 0) {
  if (T === 0) { g.rect(0, 0, W, 800, '#e6e0d0'); for (let i = 0; i < 6; i++) { g.rr(60 + i * 320, 20, 220, 34, 6, '#ffffff', 5); g.ln([[170 + i * 320, 0], [170 + i * 320, 20]], INK, 5); } }
  if (T === 1) { g.rect(0, 0, W, 800, '#d6dce6'); g.rr(-20, 210, W + 40, 620, 10, '#8a9ab4', 8); for (let i = 0; i < 5; i++) g.ln([[i * 430 + 90, 214], [i * 430 + 90, 800]], dk('#8a9ab4', .3), 7); g.rr(-20, 192, W + 40, 34, 10, '#c8ccd8', 6); }
  if (T === 2) { g.rect(0, 0, W, 800, '#cfe4ea'); for (let i = 0; i < 4; i++) { g.rr(20 + i * 480, 60, 450, 700, 6, '#e2f2f6', 8); g.ln([[80 + i * 480, 640], [330 + i * 480, 160]], '#ffffff', 16); g.ln([[150 + i * 480, 660], [360 + i * 480, 260]], '#ffffff', 8); } }
  if (T === 3) { g.rect(0, 0, W, 800, '#a8714a'); for (let i = 0; i < 12; i++) g.rr(i * 164 + 6, 20, 150, 760, 4, i % 2 ? '#a06a44' : '#b07a52', 4); }
  if (T === 4) { city(g, 0, 0, W, 800, g.vg(0, 700, '#ff9a5a', '#ffd08a', '#fff0c8'), '#5a4a8a', 8); for (let i = 1; i < 4; i++) g.ln([[i * 480, 0], [i * 480, 800]], INK, 24), g.ln([[i * 480, 0], [i * 480, 800]], '#ffcf3a', 12); g.rect(0, 0, W, 26, '#ffcf3a'); }
  const F = ['#8f97a8', '#6f7f9c', '#7a8fa0', '#7a3440', '#5a2f4a'][T]; g.rect(0, 800, W, 280, F); for (let i = 0; i < 40; i++) g.rect((i * 157 + seed * 40) % W, 822 + (i % 6) * 44, 34, 6, lt(F, .1)); g.rr(-10, 784, W + 20, 24, 0, T > 2 ? '#ffcf3a' : '#ffffff', 5);
}
function poster(g, x, y, w, h, a, b, c = '#ffd21f') { g.rr(x, y, w, h, 6, '#ffffff', 7); g.rect(x + 16, y + 16, w - 32, h - 100, c); g.txt(a, x + w / 2, y + h - 58, 44, INK); g.txt(b, x + w / 2, y + h - 22, 26, '#6a5a60'); }

const WHISPER = ['THE CFO HAS A BOAT. A SECOND ONE.', 'THE CEO CANNOT OPEN A PDF.', 'THE STRATEGY IS FROM 2009.', 'THEY FLY TO THE MEETING ABOUT FLIGHTS.', 'THE VISION WAS WRITTEN ON A NAPKIN.', 'THE BOARD MEETS IN A SAUNA.'];
const WEEKEND = ['SHORT.', 'IT HAD TWO DAYS.', 'I HAVE THREE CHILDREN.', 'I WORKED.', 'WHAT WEEKEND?', 'FINE. WHO ARE YOU?'];
const PRAISE = ['WHAT A LEADER!', 'GREAT TIE. GREAT STRATEGY.', 'I LEARN EVERY DAY!', 'VISIONARY LUNCH CHOICE!'];
const SCENES = {
  /* ---------------- your desk */
  desk(g, G, V) {
    const t = V.t, T = tier(G.L), task = ago(V, 'task'), del = ago(V, 'delegate'), busy = !!V.work, el = ago(V, 'elbow');
    layer(g.c, 'desk:' + T, g => {
      wall(g, T);
      if (T === 0) { for (let i = 0; i < 6; i++) { const m = STAFF[[1, 6, 2, 5, 0, 7][i]].ch; char(g, m, 150 + i * 325, 800, { s: .62, noleg: true, g: 'table', mood: 'flat', lid: .3, look: [0, .8], seed: i }); g.rr(40 + i * 325, 690, 220, 130, 4, '#c8b89a', 5); g.rr(60 + i * 325, 610, 110, 84, 6, '#5a6070', 5); } }
      if (T === 1) { poster(g, 180, 280, 300, 330, 'TEAMWORK', 'do it alone, faster', '#8fd0ea'); g.ln([[230, 440], [330, 350], [430, 440]], '#d9483b', 16); g.rr(1480, 290, 240, 270, 6, '#ffffff', 6); g.rect(1484, 294, 232, 60, '#d9483b'); g.txt('MONDAY', 1600, 326, 44); g.txt('AGAIN', 1600, 460, 70, INK); for (const [x, y, c] of [[600, 300, '#ffe9a8'], [700, 380, '#ffb8c8'], [1330, 320, '#bfe8dc']]) g.rr(x, y, 90, 84, 3, c, 4); }
      if (T === 2) { city(g, 80, 110, 700, 480, '#9fd8f0', '#7a98bc'); pane(g, 80, 110, 700, 480); poster(g, 1420, 170, 320, 360, 'SYNERGY', '2 + 2 = 1 team', '#58b368'); for (const [x, y, c] of [[1530, 270, '#ffd21f'], [1630, 270, '#8fd0ea'], [1580, 350, '#ffffff']]) g.ell(x, y, 62, 62, c, 6); }
      if (T === 3) { city(g, 110, 100, 620, 470, '#9fd8f0', '#7a98bc', 9); pane(g, 110, 100, 620, 470); g.rr(1360, 110, 400, 300, 6, '#ffcf3a', 7); g.rect(1388, 138, 344, 244, '#fff6dc'); g.ell(1500, 260, 70, 70, '#d9483b', 0); g.rect(1560, 190, 120, 140, '#1f3fa8'); g.txt('my nephew, 4 years', 1560, 440, 30, '#fff6dc', 'Nunito'); }
      if (T === 4) { g.rr(1500, 520, 300, 290, 6, '#7a4a34', 7); for (let i = 0; i < 3; i++) { g.at(1570 + i * 82, 516, 1); g.rr(-24, -20, 48, 20, 3, '#5a3a26', 4); g.poly([[-20, -20], [20, -20], [30, -92], [-30, -92]], '#ffcf3a', 5); g.rest(); } g.txt('BEST WORKPLACE', 1650, 590, 38, '#ffcf3a'); g.txt('we voted ourselves', 1650, 630, 26, '#fff', 'Nunito'); plant(g, 170, 830, 2.2); g.rr(90, 850, 170, 54, 6, '#ffcf3a', 5); g.txt('its assistant: Tim', 175, 878, 19, INK, 'Nunito'); }
      else plant(g, 110, 840, 1.5);
    });
    const slam = task < .5 ? bump(task, .5) : 0, typing = busy ? Math.sin(t * 22) * 9 : Math.sin(t * 7) * 3;
    hero(g, G, V, 900, 1010, { s: 1.42, g: el < .5 ? [[-20 + Math.sin(t * 40) * 26, 52 + bump(el % .25, .25) * 46], [70 + Math.sin(t * 34) * 26, 52 + bump((el + .12) % .25, .25) * 46]] : del < 2 ? pose('table', 'present', hold(del, 2)) : [[30, 96 + typing - slam * 60], [118, 96 - typing - slam * 60]], look: [busy ? .7 : Math.sin(t * .7) * .8, busy ? .7 : .2], mood: el < .7 ? 'teeth' : task < 1.6 || del < 2 ? 'grin' : G.w < 20 ? 'wavy' : busy ? 'flat' : G.years > 12 ? 'flat' : 'smile', sweat: G.w < 20 ? 1 : 0, brow: G.w < 20 ? 1 : .1, seed: 1 });
    if (del < 2.6) { const k = ease(cl(del / 1.2)), x = del < 1.2 ? lerp(2100, 1480, k) : lerp(1480, 2150, ease(cl((del - 1.4) / 1.2))); char(g, STAFF[6].ch, x, 1010, { s: 1.3, f: del < 1.4 ? -1 : 1, t, walk: t * 10, g: 'carry', mood: 'flat', brow: .8, hold: del > 1.2 ? (g, a) => pile(g, a[0] + 40, a[1] + 10, 7) : null }); }
    const D = ['#b0a48c', '#8a9ab4', '#8a5a34', '#6a3a28', '#4a2a3a'][T]; g.rr(300, 860, 1240, 240, 6, D, 7); g.rr(270, 822, 1300, 48, 10, lt(D, .18), 7);
    /* the laptop, seen from behind */
    g.poly([[1010, 824], [1330, 824], [1306, 600], [1034, 600]], '#c8ccd8', 7); leaf(g, 1170, 712, .62); g.rr(980, 812, 380, 20, 8, '#a8aebc', 5);
    /* what is missing piles up on the left, what is done on the right */
    pile(g, 440, 824, Math.round(lerp(26, 2, G.w / 100))); g.txt('TO DO', 440, 905, 42, '#ffffff', 'Lilita One', .5, 9); pile(g, 1466, 824, Math.round(G.w / 8)); mug(g, 640, 824, 1.1, ['#d9483b', '#3f8fd0', '#58b368', '#7a4fa0', '#ffcf3a'][T], t);
    const ti = G.title.toUpperCase(), sz = Math.min(44, 44 * 500 / g.tw(ti, 44)); g.rr(630, 916, 580, 84, 8, '#ffcf3a', 6); g.txt(ti, 920, 959, sz, INK);
    if (task < 1.4) { const k = cl(task / 1.1); paper(g, lerp(1170, 1720, ease(k)), lerp(690, 760, k) - Math.sin(k * PI) * 330, 1.6, k * 7, true); }
    for (const [id, x, y, s] of [['lamp', 556, 824, 1.12], ['cup', 748, 824, 1], ['diary', 336, 826, .98], ['pen', 1484, 824, .95], ['card', 1420, 996, .95], ['raccoon', 1656, 1012, 1.1], ['golf', 1806, 1030, 1.05]]) if (G.items.includes(id)) { const n = V.fx['buy' + id] === undefined ? 99 : V.t - V.fx['buy' + id]; THINGS[id](g, x, y, s * back(n / .4), t); }
    label(g, V);
  },
  /* ---------------- the boss */
  boss(g, G, V) {
    const t = V.t, B = bossOf(G), T = Math.min(4, tier(G.L) + 1), up = ago(V, 'promo'), no = ago(V, 'refused'), fb = ago(V, 'feedback'), la = ago(V, 'laugh'), ag = ago(V, 'agree'), ra = ago(V, 'raise'), rv = ago(V, 'review');
    layer(g.c, 'boss:' + T, g => {
      wall(g, T, 3); if (T < 4) { city(g, 690, 90, 520, 380, '#9fd8f0', '#7a98bc', 6); pane(g, 690, 90, 520, 380); }
      sign(g, 486, 262, 52); g.at(0, 80); g.rr(1390, 90, 440, 310, 10, '#ffffff', 8); g.txt('GROWTH', 1610, 138, 48, '#2f4170'); g.ln([[1440, 180], [1440, 350], [1790, 350]], INK, 7); g.ln([[1450, 330], [1530, 280], [1600, 300], [1690, 210]], '#2f8f6b', 14); g.ln([[1690, 210], [1780, 330]], '#d9483b', 14); g.txt('ignore this part', 1720, 378, 25, '#d9483b', 'Nunito'); g.rest();
      g.rr(60, 330, 250, 480, 6, '#8a5a34', 7); for (let i = 0; i < 3; i++) { g.rr(82, 354 + i * 150, 206, 128, 4, '#5a3a26', 4); for (let j = 0; j < 6; j++) if ((i * 6 + j) % 5) g.rr(92 + j * 32, 384 + i * 150 + (j % 3) * 8, 27, 96 - (j % 3) * 8, 2, ['#d9483b', '#ffd21f', '#8fd0ea', '#58b368'][(i + j) % 4], 4); } g.txt('unread', 185, 850, 30, '#fff', 'Nunito'); plant(g, 1850, 840, 1.7);
    });
    const newest = Math.min(up, no, fb, la, ag, ra, rv), idle = newest > 3.4, talk = idle && t % 11 > 4 && t % 11 < 7.6, mad = fb < 3.2;
    /* you */
    const Y = up < 3 ? { g: pose('down', 'cheer', cl(up * 6)), mood: 'grin' } : mad ? { g: 'plead', mood: 'wavy', sweat: 1, ang: -1.2, brow: 1.4 } : la < 2.4 ? { g: 'chest', mood: 'grin', talk: chat(t, 1, 26) } : ag < 2.4 ? { g: 'clasp', mood: 'smile', headRot: Math.sin(t * 13) * .13 } : no < 2.6 ? { g: 'down', mood: 'sad', ang: -.8, look: [.2, .8] } : ra < 2.6 ? { g: V.won ? 'cheer' : 'hold', mood: V.won ? 'grin' : 'flat', hold: V.won ? null : (g, a, b) => { g.ell(34, a[1] + 10, 74, 30, '#b57d4a', 5); for (const [x, y, c] of [[0, -18, '#d9483b'], [40, -26, '#58b368'], [74, -14, '#e8792e'], [28, -46, '#ffd21f']]) g.ell(x, a[1] + y, 24, 24, c, 5); } } : { g: rv < 2.6 ? 'clasp' : 'clasp', mood: G.i < 20 ? 'wavy' : 'smile' };
    hero(g, G, V, 500, 1020 - (up < 3 ? Math.abs(Math.sin(t * 9)) * 24 : 0), { s: 1.34, look: [.9, -.1], ...Y });
    /* the boss */
    const say = no < 2.6 ? 'LET\'S CIRCLE BACK ON THAT.' : ag < 2.4 ? 'EXACTLY. WHAT I SAID.' : la < 2.4 ? 'AND THAT WAS THE SHORT VERSION.' : ra < 2.6 ? (V.won ? 'FINE. TELL NOBODY.' : 'BETTER: A FRUIT BASKET.') : mad ? 'FEEDBACK? TO ME?' : rv < 2.6 ? 'YOU MEET EXPECTATIONS. SADLY.' : up < 3 ? '' : talk ? B.say : '';
    char(g, B.ch, 1340, 1010, { s: 1.4, f: -1, t, g: mad ? [[-60, 96 - bump(fb % .5, .5) * 90], [100, 96 - bump(fb % .5, .5) * 90]] : up < 3 ? 'open' : say ? 'present' : 'table', kn: mad ? 'fist' : 'open', kf: mad ? 'fist' : 'open', talk: chat(t, say && newest > .1), mood: mad ? 'teeth' : no < 2.6 ? 'flat' : up < 3 ? 'smile' : la < 2.4 ? 'grin' : 'flat', ang: mad ? 1.4 : 0, red: mad ? .9 : 0, look: [.7, .1], seed: 3 });
    const D = dk('#8a5a34', T * .05); g.rr(960, 860, 830, 240, 6, D, 7); g.rr(930, 822, 890, 48, 10, lt(D, .16), 7); const s = Math.min(48, 48 * 520 / g.tw(B.n.toUpperCase(), 48)); g.rr(1090, 908, 580, 90, 8, '#ffcf3a', 6); g.txt(B.n.toUpperCase(), 1380, 954, s, INK); mug(g, 1050, 822, 1.1, '#ffffff'); leaf(g, 1049, 788, .24); paper(g, 1640, 806, 1.1, 1.5);
    if (say) bubble(g, 930, 270, say, back((talk && idle ? t % 11 - 4 : newest) / .25), 1, 54);
    if (la < 2.4) for (let i = 0; i < 4; i++) { const q = (la + i * .3) % 1.2; g.txt('HA', 330 + i * 110, 470 - q * 190, 70, '#ffd21f', 'Lilita One', .5, 14); }
    if (up < 4) confetti(g, up);
    label(g, V);
  },
  /* ---------------- the common area and the meeting room */
  office(g, G, V) {
    const t = V.t, T = tier(G.L), pr = ago(V, 'printer'), wa = ago(V, 'walk'), ah = ago(V, 'allhands'), me = ago(V, 'meeting'), to = ago(V, 'toilet'), re = ago(V, 'reorg'), hid = to < 7;
    layer(g.c, 'office:' + (T > 2 ? 3 : 0), g => {
      g.rect(0, 0, W, 800, T > 2 ? '#e8dcc8' : '#dfe6ee'); for (let i = 0; i < 7; i++) g.rr(40 + i * 280, 14, 200, 26, 6, '#ffffff', 4); const F = T > 2 ? '#8a4a50' : '#7f8ea8'; g.rect(0, 800, W, 280, F); for (let i = 0; i < 40; i++) g.rect((i * 157) % W, 822 + (i % 6) * 44, 34, 6, lt(F, .1)); g.rr(-10, 784, W + 20, 24, 0, '#ffffff', 5);
      /* glass room */
      g.rr(560, 90, 850, 710, 8, '#c4e2ec', 9); g.rr(820, 130, 430, 230, 8, '#16182a', 7); g.rr(620, 640, 730, 60, 20, '#b57d4a', 7); g.rr(960, 700, 50, 100, 2, '#8a5a34', 6);
      /* toilet */
      g.rr(1530, 210, 290, 590, 6, '#ffffff', 8); g.rr(1552, 232, 246, 566, 4, '#8fb0c8', 6); g.ell(1580, 530, 14, 14, '#ffcf3a', 5); g.rr(1584, 100, 184, 84, 10, '#2f4170', 6); g.txt('WC', 1676, 143, 60);
      plant(g, 1460, 830, 1.5); g.at(0, 110); g.rr(60, 70, 420, 290, 8, '#ffffff', 7); brand(g, 270, 128, 58); g.txt('OUR VALUES', 270, 204, 42, '#2f4170'); g.txt('Trust. Badge in at the gate.', 270, 260, 29, INK, 'Nunito'); g.txt('Courage. Ask first.', 270, 310, 29, INK, 'Nunito'); g.rest();
    });
    /* on the screen: a chart, or the org chart that changes places */
    if (re < 3.4) { const q = ease(cl(re / 1.6)), P = [[1035, 180], [900, 300], [1035, 300], [1170, 300]], N = [[1170, 300], [1035, 180], [900, 300], [1035, 300]]; for (let i = 1; i < 4; i++) g.ln([[1035, 200], [P[i][0], 290]], '#ffffff', 5); P.forEach((p, i) => g.rr(lerp(p[0], N[i][0], q) - 52, lerp(p[1], N[i][1], q) - 24, 104, 48, 6, ['#ffd21f', '#8fd0ea', '#58b368', '#e8792e'][i], 5)); }
    else { g.txt('AGENDA', 1035, 176, 44, '#ffd21f'); g.txt('1. The agenda', 1035, 240, 36, '#fff', 'Nunito'); g.txt('2. The next meeting', 1035, 296, 36, '#fff', 'Nunito'); }
    const M = me < 3.2 ? hold(me, 3.2) : 0; [7, 0, 4, 1].forEach((k, i) => { const talk = (Math.floor(t / 2.2) % 4) === i; char(g, STAFF[k].ch, 690 + i * 185, 830, { s: .74, t: t + i * 3, f: i > 1 ? -1 : 1, noleg: true, g: M ? pose('table', 'nup', M) : talk ? 'present' : 'table', mood: talk ? 'smile' : 'flat', talk: chat(t, talk || M), lid: talk || M ? 0 : .4 + (i % 2) * .3, look: [.4, .2], seed: i * 2 }); }); g.rr(620, 640, 730, 60, 20, '#b57d4a', 7); for (let i = 0; i < 4; i++) g.rr(668 + i * 182, 612, 76, 34, 4, '#c8ccd8', 5);
    g.ln([[700, 760], [900, 130]], 'rgba(255,255,255,.35)', 26); g.rr(560, 90, 850, 710, 8, null, 9); g.ln([[985, 94], [985, 128]], INK, 6);
    /* the printer */
    const shake = pr < 2.4 ? Math.sin(t * 60) * 5 : 0; g.at(250 + shake, 0); g.rr(-170, 560, 340, 330, 14, '#c8ccd8', 8); g.rr(-190, 500, 380, 84, 12, '#e8eaf0', 8); g.rr(-130, 520, 120, 40, 6, pr < 2.4 ? '#58b368' : '#d9483b', 5); g.txt(pr < 2.4 ? 'BRRR' : 'CYAN?', -70, 541, 26); g.rr(-130, 650, 260, 30, 6, '#2b2b33', 5); g.rr(-140, 740, 280, 60, 6, '#a8aebc', 5); g.rr(-140, 815, 280, 50, 6, '#a8aebc', 5); g.rest();
    if (pr < 3) for (let i = 0; i < 9; i++) { const a = pr - i * .22; if (a < 0 || a > 1.8) continue; paper(g, 250 + (i % 2 ? 1 : -.3) * a * 260, 640 - 520 * a + 520 * a * a, 1.3, a * (i % 2 ? 5 : -4)); }
    /* you */
    if (wa < 3) { const x = wa < 1.5 ? lerp(-200, 2150, wa / 1.5) : lerp(2150, -250, (wa - 1.5) / 1.5), f = wa < 1.5 ? 1 : -1; for (let i = 0; i < 4; i++) g.ln([[x - f * (190 + i * 40), 560 + i * 110], [x - f * (380 + i * 60), 560 + i * 110]], '#ffffff', 12); hero(g, G, V, x, 1030, { s: 1.34, f, walk: t * 19, lean: .14, g: 'carry', mood: 'teeth', ang: .8, sweat: 1, hold: (g, a) => { pile(g, a[0] + 44, a[1] + 16, 9); } }); }
    else if (hid) { const k = to < .9 ? to / .9 : 1; if (k < 1) hero(g, G, V, lerp(520, 1670, k), lerp(1030, 860, k), { s: lerp(1.34, .96, k), walk: t * 11, f: 1, mood: 'wavy' }); else { g.rr(1590, 470, 170, 64, 8, '#d9483b', 6); g.txt('OCCUPIED', 1675, 503, 36); const z = (t * .5) % 1; g.txt('Z', 1720 + z * 60, 420 - z * 120, 60 + z * 50, `rgba(255,255,255,${1 - z})`, 'Lilita One', .5, 10, `rgba(40,30,50,${1 - z})`); } }
    else if (pr < 3) hero(g, G, V, 560, 1030, { s: 1.34, f: -1, g: 'hold', mood: 'grin', look: [.6, -.2], brow: .5, hold: (g, a, b) => { paper(g, (a[0] + b[0]) / 2, a[1] - 20, 1.7); } });
    else if (ah < 3.4) { g.rr(840, 960, 260, 100, 6, '#c89a5a', 6); hero(g, G, V, 960, 970, { s: 1.2, g: 'wave', mood: 'grin', talk: chat(t, 1), pf: (g, x, y, a) => { g.at(x, y, 1, null, -.3); g.poly([[-20, -14], [70, -46], [70, 46], [-20, 14]], '#ffd21f', 5); g.rest(); } }); const q = hold(ah, 3.4, 4); [1, 6, 2, 5, 0].forEach((k, i) => char(g, STAFF[k].ch, 170 + i * 395, 1330 - q * 120, { s: 1.06, t: t + i, noleg: true, g: 'down', mood: 'flat', lid: .5, look: [i < 2 ? .8 : -.6, -.7], f: i > 2 ? -1 : 1, seed: i })); bubble(g, 1290, 330, 'THIS COULD HAVE BEEN AN EMAIL!', back(ah / .3) * hold(ah, 3.4, 5), -1, 54); }
    else hero(g, G, V, 520, 1030, { s: 1.34, g: me < 3.2 ? 'chin' : re < 3 ? 'present' : 'hold', mood: me < 3.2 ? 'flat' : 'smile', look: [Math.sin(t * .8) * .8, 0], hold: me < 3.2 || re < 3 ? null : (g, a) => { g.rr(-30, a[1] - 40, 130, 84, 6, '#8a90a0', 5); } });
    label(g, V);
  },
  /* ---------------- the canteen, where careers are made */
  canteen(g, G, V) {
    const t = V.t, T = tier(G.L), hi = ago(V, 'high'), pz = ago(V, 'pizza'), co = ago(V, 'coffee'), pa = ago(V, 'praise'), gs = ago(V, 'gossip'), we = ago(V, 'weekend'), S = V.spin;
    layer(g.c, 'canteen', g => {
      g.rect(0, 0, W, 800, '#f3c98a'); for (let i = 0; i < 20; i++) g.rect(i * 100, 0, 50, 800, '#f0c07a'); g.rect(0, 430, W, 14, '#c8783a'); g.rect(0, 800, W, 280, '#5a8a80'); for (let i = 0; i < 12; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) g.rect(i * 165, 808 + j * 92, 165, 92, '#4f7d74'); g.rr(-10, 784, W + 20, 24, 0, '#ffffff', 5);
      g.rr(470, 150, 530, 246, 10, '#2b3a34', 9); g.txt('MENU', 735, 188, 46, '#ffd21f'); [['Monday', 'Pasta'], ['Tuesday', 'Grated Pasta'], ['Wednesday', 'Pasta salad']].forEach(([d, s], i) => { g.txt(d, 492, 244 + i * 52, 38, '#ffd21f', 'Nunito', 0); g.txt(s, 716, 244 + i * 52, 38, '#ffffff', 'Nunito', 0); });
      city(g, 1240, 80, 560, 330, '#9fd8f0', '#7a98bc', 12); pane(g, 1240, 80, 560, 330);
      g.rr(-20, 640, 500, 260, 6, '#8a5a34', 7); g.rr(-30, 610, 540, 44, 8, '#ffffff', 7); g.rr(70, 330, 270, 284, 14, '#d9483b', 8); g.rr(96, 356, 218, 80, 8, '#16182a', 6); g.txt('COFFEE', 205, 398, 50, '#ffd21f'); g.rr(120, 470, 170, 110, 6, '#8a2a22', 6); g.rr(180, 468, 50, 34, 4, '#c8ccd8', 5); g.rr(370, 520, 90, 94, 8, '#ffffff', 6); g.txt('SUGAR', 415, 568, 24, INK); plant(g, 1840, 830, 1.6);
    });
    mug(g, 205, 578, .8, '#ffffff', t); if (Math.sin(t * .9) > .2) g.ln([[205, 502], [205, 532]], '#5a3a26', 9);
    const cheer = pz < 3 ? hold(pz, 3) : 0, lean = hi < 3 || S || gs < 1.6, P = [[1, 760, 1], [2, 1390, -1], [6, 1640, -1]];
    P.forEach(([k, x, f], i) => { const lost = gs < 2.4 && !V.won && !S, talk = S || (!lean && !cheer && Math.floor(t / 1.7) % 4 === i); char(g, STAFF[k].ch, x, 1000 - cheer * Math.abs(Math.sin(t * 9 + i)) * 20, { s: 1.2, f, t: t + i * 2, g: cheer ? pose('table', 'cheer', cheer) : lost ? 'stop' : pa < 2.6 ? 'chin' : 'table', mood: cheer ? 'grin' : lost ? 'o' : hi < 3 ? 'o' : pa < 2.6 ? 'flat' : talk ? 'smile' : i === 2 ? 'smile' : 'flat', brow: hi < 3 || S ? 1.2 : 0, talk: chat(t, talk), look: [.8, 0], seed: i * 2 }); });
    const drunk = co < 5, y = 1000 - cheer * Math.abs(Math.sin(t * 9)) * 22;
    hero(g, G, V, 1070, y, { s: 1.24, f: 1, g: pa < 2.6 ? pose('table', 'cheer', cl(pa * 6)) : cheer ? pose('table', 'cheer', cheer) : lean ? 'phone' : drunk ? [[20 + Math.sin(t * 50) * 6, 60], [70, 40 + Math.sin(t * 44) * 6]] : 'table', mood: S ? 'grin' : gs < 2.4 && !V.won ? 'wavy' : pa < 2.6 || cheer ? 'grin' : drunk ? 'teeth' : 'smile', talk: chat(t, pa < 2.2 || hi < 2.4 || we < 1.5), look: drunk ? [Math.sin(t * 30) * .3, -.2] : [.8, 0], brow: drunk ? 1.8 : .2, lid: drunk ? 0 : undefined ?? (G.years > 12 ? .2 : 0), red: gs < 2.4 && !V.won ? .5 : 0, seed: 1 });
    g.rr(1110, 880, 60, 210, 4, '#8a5a34', 7); g.rr(560, 838, 1210, 50, 24, '#ffffff', 8);
    for (const [x, c] of [[700, '#8fd0ea'], [1500, '#ffffff'], [1690, '#58b368']]) mug(g, x, 842, .95, c, t); if (drunk) for (let i = 0; i < Math.min(9, Math.ceil(co * 3)); i++) mug(g, 890 + (i % 5) * 74 + (i > 4 ? 36 : 0), 842 - (i > 4 ? 60 : 0), .95, '#ffffff'); else mug(g, 960, 842, .95, '#d9483b', t);
    if (pz < 6) pizza(g, 1290, 842, Math.min(4, Math.ceil(pz * 5)));
    if (drunk) { g.ell(560, 510, 92, 92, '#ffffff', 9); const a = co * 5; g.ln([[560, 510], [560 + Math.sin(a) * 68, 510 - Math.cos(a) * 68]], INK, 9); g.ln([[560, 510], [560 + Math.sin(a / 12) * 42, 510 - Math.cos(a / 12) * 42]], '#d9483b', 11); }
    if (we < 1.7) bubble(g, 900, 300, 'HOW WAS YOUR WEEKEND?', back(we / .25) * hold(we, 1.7, 6), 1, 60); else if (we < 4) bubble(g, 1330, 300, WEEKEND[V.say % WEEKEND.length], back((we - 1.7) / .25) * hold(we - 1.7, 2.3, 6), 1, 60, '#fff6dc');
    if (hi < 3.2) bubble(g, 900, 270, WHISPER[V.say % WHISPER.length], back(hi / .3) * hold(hi, 3.2, 5), 1, 54, '#fff6dc');
    if (pa < 2.8) bubble(g, 900, 290, PRAISE[V.say % PRAISE.length], back(pa / .3) * hold(pa, 2.8, 5), 1, 66);
    if (S) wheel(g, 960, 560, 236, V);
    label(g, V);
  },
  /* ---------------- title */
  title(g, G, V) {
    const t = V.t; burst(g, 960, 470, 1700, t, '#1f3fa8', '#2a4fc0'); rain(g, t, 0, W, H);
g.at(960, 230, back(t / .5)); g.txt('CORPORATE', 0, 0, 262, '#ffd21f', 'Luckiest Guy', .5, 46, INK); g.txt('CORPORATE', 0, -4, 262, '#ffd21f', 'Luckiest Guy'); g.rest(); g.tag(900, 438, 'SIMULATOR', '#d9483b', 124, back((t - .3) / .4), -.03); sign(g, 1500, 450, 64, .04, back((t - .6) / .4)); g.rect(0, 1010, W, 80, '#17307f');
    [[LOOKS.mba, 'chin', 'flat'], [LOOKS.over, 'cheer', 'grin'], [BOSSES[8].ch, 'present', 'grin'], [LOOKS.nephew, 'hip', 'smile'], [BOSSES[1].ch, 'open', 'flat'], [LOOKS.homeless, 'shrug', 'flat'], [LOOKS.girlie, 'phone', 'grin']].forEach(([m, gs, mood], i) => char(g, m, 170 + i * 263, 1030 - (mood === 'grin' ? Math.abs(Math.sin(t * 4 + i)) * 14 : 0), { s: .94, f: i > 3 ? -1 : 1, t: t + i, g: gs, mood, seed: i * 1.7, look: [.4, 0], lid: mood === 'flat' ? .28 : 0, over: BOSSES.some(b => b.ch === m) ? null : lanyard }));
  },
  titleTall(g, G, V) { // drawn in a 1080 wide space, for phones held upright
    const t = V.t, h = V.tall;
    { const c = g.c; c.save(); c.beginPath(); c.rect(-1200, 0, 3480, h); c.clip(); c.fillStyle = '#1f3fa8'; c.fillRect(-1200, 0, 3480, h); c.fillStyle = '#2a4fc0'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + t * .12; c.moveTo(540, h * .4); c.lineTo(540 + Math.cos(a) * 2400, h * .4 + Math.sin(a) * 2400); c.lineTo(540 + Math.cos(a + PI / 18) * 2400, h * .4 + Math.sin(a + PI / 18) * 2400); c.closePath(); } c.fill(); c.restore(); }
    rain(g, t, -1200, 3480, h);
    g.at(540, 170, back(t / .5)); g.txt('CORPORATE', 0, 0, 190, '#ffd21f', 'Luckiest Guy', .5, 40, INK); g.txt('CORPORATE', 0, -4, 190, '#ffd21f', 'Luckiest Guy'); g.rest(); g.tag(540, 345, 'SIMULATOR', '#d9483b', 124, back((t - .3) / .4), -.03); if (h > 1290) sign(g, 540, h > 1420 ? 520 : 482, 62, .03, back((t - .6) / .4));
    const y = h - 40; g.rect(-1200, y - 20, 3480, 80, '#17307f');
    [[BOSSES[8].ch, 'present', 'grin', 330], [BOSSES[1].ch, 'open', 'flat', 750]].forEach(([m, gs, mood, x], i) => char(g, m, x, y - 270 - Math.abs(Math.sin(t * 2 + i)) * 8, { s: .95, f: i ? -1 : 1, t: t + i, g: gs, mood, seed: i, brow: .2, look: [.3, .5] }));
    [[LOOKS.over, 'cheer', 'grin', 150], [LOOKS.nephew, 'hip', 'smile', 410], [LOOKS.homeless, 'shrug', 'flat', 670], [LOOKS.girlie, 'phone', 'grin', 930]].forEach(([m, gs, mood, x], i) => char(g, m, x, y - (mood === 'grin' ? Math.abs(Math.sin(t * 4 + i)) * 12 : 0), { s: .98, f: i > 1 ? -1 : 1, t: t + i * 2, g: gs, mood, seed: i * 1.7, look: [.3, -.3], over: lanyard }));
  },
  /* ---------------- fired: a box, a plant and a very kind guard */
  endFired(g, G, V) {
    const t = V.t - V.end;
    layer(g.c, 'fired', g => {
      g.rect(0, 0, W, 860, g.vg(0, 860, '#ffb35a', '#ffd89a', '#fff0d0')); cloud(g, 1560, 170, 1.2, '#fff4e0'); cloud(g, 1300, 330, .8, '#fff4e0'); g.rect(0, 860, W, 220, '#a8a4b4'); g.rect(0, 880, W, 12, '#8a8698'); g.ln([[0, 860], [W, 860]], INK, 6);
      g.rr(-20, -20, 1000, 884, 0, '#8fa8c4', 9); for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) g.rr(40 + i * 184, 210 + j * 150, 140, 116, 4, '#cfe8f4', 6); sign(g, 600, 104, 84); g.rr(560, 640, 300, 226, 6, '#e8f6fa', 8); g.ln([[710, 640], [710, 860]], INK, 7);
    });
    /* everybody waves. Tim gets your chair */
    [[1, 478, 326], [2, 662, 326], [6, 846, 326], [7, 294, 476], [0, 846, 476]].forEach(([k, x, y], i) => { const c = g.c; c.save(); c.beginPath(); c.rect(x - 66, y - 112, 132, 108); c.clip(); char(g, STAFF[k].ch, x - 6, y + 196, { s: .62, t: t + i, noleg: true, g: 'up', mood: k === 6 ? 'grin' : 'smile', headRot: Math.sin(t * 5 + i) * .05, seed: i }); c.restore(); g.rr(x - 70, y - 116, 140, 116, 4, null, 6); });
    const k = cl(t / 2.6), x = lerp(740, 1420, k), going = k < 1; char(g, GUARD, lerp(560, 1130, k), 1010, { s: 1.24, t, walk: going ? t * 8 : null, g: going ? 'down' : 'wave', mood: 'smile', seed: 2 });
    hero(g, G, V, x, 1020, { s: 1.24, walk: going ? t * 8 + 1 : null, g: 'hold', mood: 'sad', ang: -.9, look: going ? [.4, .3] : [-.6, -.5], hold: (g, a, b) => box(g, 40, a[1] + 72, .98) });
    if (t > 3.2) bubble(g, 1290, 330, 'YOUR BADGE STOPPED WORKING AN HOUR AGO.', back((t - 3.2) / .3), -1, 50);
    if (t > 1) { const q = (t * .25) % 1; paper(g, 1500 + q * 500, 600 - Math.sin(q * 9) * 60, 1, q * 9); }
  },
  /* ---------------- the golden parachute */
  endParachute(g, G, V) {
    const t = V.t - V.end; layer(g.c, 'para', g => { g.rect(0, 0, W, H, g.vg(0, H, '#4aa8e0', '#9fd8f0', '#e8f8ff')); cloud(g, 300, 220, 1.5); cloud(g, 1600, 330, 1.7); cloud(g, 1300, 90, 1); city(g, 0, 780, W, 300, '#bfe8f8', '#7a98bc', 15); });
    const x = 960 + Math.sin(t * .9) * 120, y = lerp(-600, 330, ease(t / 3)) + Math.sin(t * 1.3) * 14, r = Math.sin(t * .9 + .6) * .1; for (let i = 0; i < 34; i++) { const q = (t * .22 + i * .137) % 1; note(g, (i * 263) % W + Math.sin(q * 9 + i) * 60, -60 + q * 1200, 1.1, q * 8 + i, Math.cos(q * 14 + i)); }
    g.at(x, y, 1, null, r); for (const q of [-330, -120, 120, 330]) g.ln([[q, 0], [q * .06, 330]], INK, 6); g.blob([[-370, 10], [-330, -130], [-180, -240], [0, -270], [180, -240], [330, -130], [370, 10], [220, -26], [110, 6], [0, -26], [-110, 6], [-220, -26]], '#ffcf3a', 8); for (const q of [-1, 1]) g.ln([[q * 110, 2], [q * 90, -140], [0, -262]], INK, 6, true); g.txt('$', 0, -130, 130, '#b8860b', 'Nunito');
    hero(g, G, V, 0, 690, { s: 1.05, g: 'up', mood: 'grin', brow: .6, shades: true }); g.rest(); if (t > 3) confetti(g, (t - 3) % 6);
  }
};
/* ---------- small pictures for the pop ups, 708 x 280 */
const PICS = {
  door(g, t) { g.rect(0, 0, 708, 280, '#a8714a'); for (let i = 0; i < 8; i++) g.rect(i * 92, 0, 44, 280, '#a06a44'); g.at(0, 0, .5); g.rr(500, 40, 420, 560, 6, '#7a4a34', 9); g.rr(560, 90, 300, 150, 6, '#ffffff', 7); const b = ease(t / .7); for (let i = 0; i < 9; i++) g.rr(566, 96 + i * 16 * b, 288, 14, 3, '#c8ccd8', 3); g.ell(870, 370, 20, 20, '#ffcf3a', 6); const s = Math.sin(t * 2) * .06; g.at(710, 290, 1, null, s); g.rr(-150, 0, 300, 100, 8, '#d9483b', 7); g.txt('IN A MEETING', 0, 51, 44); g.rest(); g.ell(1180, 250, 130, 130, '#ffffff', 10); const a = Math.min(t, 3) * 1.15 / 3 * 2 * PI * .183 * 5; g.ln([[1180, 250], [1180 + Math.sin(a) * 98, 250 - Math.cos(a) * 98]], INK, 11); g.ln([[1180, 250], [1180 + Math.sin(a / 12 + 2) * 60, 250 - Math.cos(a / 12 + 2) * 60]], INK, 13); plant(g, 250, 560, 2.4); g.rest(); },
  list(g, t, G) { g.rect(0, 0, 708, 280, '#d9483b'); g.at(0, 0, .5); burstSmallAt(g, t); g.at(708, 300, 1, null, -.02); g.rr(-330, -270, 660, 640, 8, '#ffffff', 8); g.txt('THE LIST', 0, -206, 80, '#d9483b'); [['Steve', 1], [V_NAME(), 0], ['The other Steve', 1]].forEach(([n, q], i) => { const y = -106 + i * 96; if (!q) g.rr(-300, y - 44, 600, 88, 10, '#ffd21f', 6); const s = Math.min(60, 60 * 540 / g.tw(n, 60)); g.txt(n, 0, y, s, INK); if (q) g.ln([[-g.tw(n, s) / 2 - 12, y], [g.tw(n, s) / 2 + 12, y]], '#d9483b', 8); }); g.rest(); g.rest(); },
  envelope(g, t) { g.rect(0, 0, 708, 280, '#58b368'); g.at(0, 0, .5); burstSmallAt(g, t, '#6fc47e'); const y = 300 + Math.sin(t * 3) * 10; for (let i = -2; i < 3; i++) note(g, 708 + i * 62, y - 130 - Math.abs(i) * -12, 1.7, i * .2 + PI / 2); g.rr(478, y - 120, 460, 290, 8, '#fff0d0', 8); g.ln([[482, y - 114], [708, y + 40], [934, y - 114]], INK, 8); g.txt('FOR COFFEE', 708, y + 112, 48, INK); g.rest(); },
  mail(g, t) { g.rect(0, 0, 708, 280, '#3f63b8'); g.at(0, 0, .5); burstSmallAt(g, t, '#5276cc'); g.at(708, 290 + Math.sin(t * 3) * 8, back(t / .3), null, Math.sin(t * 22) * .03 * cl(1.2 - t)); g.rr(-280, -170, 560, 350, 12, '#ffffff', 9); g.ln([[-272, -160], [0, 40], [272, -160]], INK, 9); brand(g, 0, 112, 70); g.ell(268, -170, 60, 60, '#d9483b', 8); g.txt('1', 268, -168, 70); g.rest(); g.rest(); },
  mug(g, t) { g.rect(0, 0, 708, 280, '#ffb35a'); g.at(0, 0, .5); burstSmallAt(g, t, '#ffc27a'); mug(g, 690, 480, 5.2, '#ffffff', t); const n = V_NAME().split(' ')[0].slice(0, 12), q = n.length > 2 ? n.slice(0, 1) + n[2] + n[1] + n.slice(3) : n + 'h', s = Math.min(90, 90 * 260 / g.tw(q, 90)); g.txt(q, 690, 370, s, '#d9483b'); leaf(g, 690, 265, .6); g.rest(); },
  cert(g, t) { g.rect(0, 0, 708, 280, '#7a4fa0'); g.at(0, 0, .5); burstSmallAt(g, t, '#8a62ae'); g.at(708, 290, back(t / .35), null, -.02); g.rr(-420, -230, 840, 480, 10, '#fff6dc', 9); g.rr(-394, -204, 788, 428, 6, null, 7, '#ffcf3a'); g.txt('CERTIFICATE', 0, -140, 82, '#5a2f8a'); g.txt('of HR readiness', 0, -78, 42, INK, 'Nunito'); const n = V_NAME(), s = Math.min(74, 74 * 620 / g.tw(n, 74)); g.txt(n, 0, 2, s, '#d9483b'); g.txt('can tell a circle from a square', 0, 76, 38, INK, 'Nunito'); g.star(290, 150, 62, '#ffcf3a', 7); leaf(g, -290, 146, .55); g.txt('Grace, HR', 0, 156, 46, '#2f4170'); g.rest(); g.rest(); },
  star(g, t) { g.rect(0, 0, 708, 280, '#3f63b8'); g.at(0, 0, .5); burstSmallAt(g, t, '#5276cc'); const k = back(t / .35), r = 200 * k; g.star(708, 310, r, '#ffcf3a', 11, Math.sin(t * 2) * .05); for (let i = 0; i < 5; i++) { const a = i / 5 * 2 * PI + Math.sin(t * 2) * .05; g.ell(708 + Math.sin(a) * r, 310 - Math.cos(a) * r, 24 * k, 24 * k, '#ffcf3a', 9); } const s = 40 * k; if (s > 1) { g.txt('INCLUSIVE', 708, 300, s, INK); g.txt('SHERIFF', 708, 344, s * .9, INK); } g.rest(); },
  phone(g, t) { g.rect(0, 0, 708, 280, '#e8792e'); g.at(0, 0, .5); burstSmallAt(g, t, '#f09048'); g.at(708, 300, 1, null, Math.sin(t * 34) * .05 * (Math.sin(t * 3) > 0 ? 1 : 0)); g.rr(-120, -250, 240, 500, 34, '#26222e', 10); g.rr(-98, -206, 196, 380, 10, '#8fd0ea', 5); g.txt('UNKNOWN', 0, -130, 38, INK); g.txt('NUMBER', 0, -90, 38, INK); g.ell(-46, 120, 32, 32, '#58b368', 6); g.ell(46, 120, 32, 32, '#d9483b', 6); g.txt('$$$', 0, 10, 84, '#2f8f6b'); g.rest(); for (const q of [-1, 1]) for (let i = 0; i < 3; i++) g.ln([[708 + q * (190 + i * 46), 230 - i * 14], [708 + q * (206 + i * 50), 300], [708 + q * (190 + i * 46), 370 + i * 14]], '#ffffff', 12, true); g.rest(); },
  pen(g, t) { g.rect(0, 0, 708, 280, '#7a4fa0'); g.at(0, 0, .5); burstSmallAt(g, t, '#8a62ae'); g.at(708, 300, 2.4, null, .5 + Math.sin(t * 2) * .05); g.rr(-150, -16, 220, 32, 10, '#1f3fa8', 5); g.rr(70, -14, 40, 28, 4, '#ffcf3a', 5); g.poly([[110, -12], [150, 0], [110, 12]], '#c8ccd8', 5); g.rest(); g.rest(); }
};
/* the Corporate Agenda: the notebook sold to support the project. 300 x 420, the middle at x, y */
function agenda(g, x, y, s = 1, r = 0) {
  g.at(x, y, s, null, r); g.rr(-138, -196, 300, 420, 16, 'rgba(0,0,0,.25)', 0); g.poly([[62, 200], [104, 200], [104, 262], [83, 244], [62, 262]], '#d9483b', 6); g.rr(-140, -202, 292, 412, 12, '#e8e0cc', 7); for (let i = 0; i < 3; i++) g.ln([[146 - i * 5, -188], [146 - i * 5, 196]], '#b8ad94', 2.5); g.rr(-150, -210, 286, 420, 16, '#6a3fa0', 8);
  g.rect(-146, -200, 34, 400, '#54308a'); g.ln([[-112, -204], [-112, 204]], INK, 4); leaf(g, 12, -112, .78, .35, '#b48ae0'); g.rr(-94, -22, 212, 116, 10, '#fff6dc', 6); g.txt('CORPORATE', 12, 14, 38, INK); g.txt('AGENDA', 12, 58, 50, '#d9483b'); g.txt('This could have', 12, 132, 23, '#ffffff', 'Nunito'); g.txt('been an email', 12, 160, 23, '#ffffff', 'Nunito');
  g.rest();
}
PICS.agenda = (g, t) => { g.rect(0, 0, 708, 280, '#ffd21f'); g.at(0, 0, .5); burstSmallAt(g, t, '#ffdf5a'); char(g, LOOKS.over, 380, 690, { s: 1.12, t, noleg: true, g: 'present', mood: 'grin', talk: t < 1.6 ? Math.max(0, .5 + .5 * Math.sin(t * 18)) : 0 }); agenda(g, 860, 286 + Math.sin(t * 2.4) * 7, 1.12 * back(t / .4), .07); g.rest(); };
let V_NAME = () => 'You';
function burstSmallAt(g, t, c = '#e46a5c') { const x = g.c; x.fillStyle = c; x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + t * .15; x.moveTo(708, 300); x.lineTo(708 + Math.cos(a) * 1200, 300 + Math.sin(a) * 1200); x.lineTo(708 + Math.cos(a + PI / 14) * 1200, 300 + Math.sin(a + PI / 14) * 1200); } x.fill(); }
function rain(g, t, x0, w, h) { const r = seeded(7); for (let i = 0; i < 26; i++) { const x = r() * w, v = 60 + r() * 70, y = (r() * h + t * v) % (h + 200) - 100; paper(g, x0 + x + Math.sin(t + i) * 20, y, .8 + r() * .5, t * (r() - .5) * 2 + i, i % 3 === 0); } }
function confetti(g, a) { const r = seeded(5), C = ['#ffd21f', '#d9483b', '#8fd0ea', '#58b368', '#ffffff']; for (let i = 0; i < 60; i++) { const x = r() * W, v = 260 + r() * 260, y = -80 + a * v - r() * 260; if (y > H) continue; g.at(x + Math.sin(a * 4 + i) * 30, y, 1, null, a * 5 + i); g.rr(-10, -7, 20, 14, 2, C[i % 5], 3); g.rest(); } }
/* the result of the last decision, over the scene */
function label(g, V) { const L = V.label; if (!L) return; const a = V.t - L.t; if (a > 3.2) return; const k = back(a / .28) * (a > 2.95 ? cl((3.2 - a) / .25) : 1); let s = 66; const w = g.tw(L.x, s); if (w > 1700) s *= 1700 / w; g.tag(960, L.y ?? 720, L.x, L.c ?? '#d9483b', s, k, -.015); }
/* a head, centered at x and y, s is the size */
function head(g, ch, x, y, s, o = {}) { const leg = ch.leg ?? 150, th = ch.th ?? 185, hh = ch.hh ?? 178; char(g, ch, x - 8 * s, y + s * (leg + th - 20 + hh * .44 + 6), { s, noleg: true, ...o }); }
/* the face next to the risk bar */
function drawFace(g, G, V) { const r = V.show.risk, t = V.t; g.c.clearRect(0, 0, 162, 162); head(g, you(G), 82, 96, .62, { t, mood: r < 38 ? 'smile' : r < 55 ? 'flat' : r < 72 ? 'wavy' : 'teeth', brow: r > 55 ? 1.1 : .2, ang: r > 55 ? -1 : 0, sweat: r > 65 ? 1 : 0, lid: G.years > 12 ? .2 : 0, look: [.2, .1], g: 'down' }); }
if (typeof document !== 'undefined' && document.fonts) document.fonts.ready.then(() => { for (const k in LAYER) LAYER[k] = null; });
