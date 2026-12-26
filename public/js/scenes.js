/* Places. Each scene has a still part, drawn once and kept, and a moving part. */
const LAYER = {};
let VIEW = { k: 1, ox: 0, oy: 0 }; // scale and crop of the stage, set by the page
function layer(ctx, key, draw) { // draw the still part once per stage size
  const cw = ctx.canvas.width, ch = ctx.canvas.height, k = key.split(':')[0];
  let L = LAYER[k];
  if (!L || L.key !== key || L.w !== cw || L.h !== ch) { const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch; const c = cv.getContext('2d'); c.setTransform(VIEW.k, 0, 0, VIEW.k, VIEW.ox, VIEW.oy); draw(new Pen(c)); L = LAYER[k] = { key, w: cw, h: ch, cv }; }
  ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.drawImage(L.cv, 0, 0); ctx.restore();
}
const CROWD = { t: -9 };
const CITYIMG = {};
function cityImage(n) { if (!CITYIMG[n]) { const i = new Image(); i.src = 'img/' + n.toLowerCase() + '.webp'; CITYIMG[n] = i; } return CITYIMG[n]; }
function floorWood(g, y, c) { g.rect(0, y, W, H - y, c); for (let i = 0; i < 5; i++) g.ln([[0, y + 18 + i * i * 13 + i * 26], [W, y + 18 + i * i * 13 + i * 26]], dk(c, .14), 3); }
function plant(g, x, y, s = 1) { g.at(x, y, s); for (const a of [-2.6, -2, -1.55, -1.1, -.5]) g.blob([[0, -50], [Math.cos(a) * 40, -60 + Math.sin(a) * 50], [Math.cos(a) * 70, -60 + Math.sin(a) * 95], [Math.cos(a) * 30, -60 + Math.sin(a) * 70]], '#4f9a58', 4); g.poly([[-34, -54], [34, -54], [26, 0], [-26, 0]], '#d0704a', 4); g.rest(); }
function cloud(g, x, y, s = 1, c = '#ffffff') { g.at(x, y, s); g.rr(-90, -10, 180, 44, 22, c, 0); g.ell(-30, -14, 42, 40, c, 0); g.ell(26, -6, 34, 32, c, 0); g.rest(); }
const fmt = n => Math.round(n).toLocaleString('en-US');
/* how long ago an effect started, in seconds; 99 if never */
const ago = (V, k) => V.fx[k] === undefined ? 99 : V.t - V.fx[k];
const bump = (a, d = .4) => a < d ? Math.sin(a / d * PI) : 0;

const SCENES = {
  /* ---------------- the Commission: a desk, a stamp and a lot of paper */
  commission(g, G, V) {
    const t = V.t;
    layer(g.c, 'com', g => {
      g.rect(0, 0, W, 800, '#dbe6f2'); for (let i = 0; i < 9; i++) g.rr(20 + i * 214, 40, 196, 690, 6, '#cfdcec', 0);
      g.rect(0, 800, W, 280, '#3f63b8'); for (let i = 0; i < 24; i++) g.star(60 + (i * 173) % W, 850 + (i % 4) * 62, 11, '#5a7cc8', 0); g.rr(-10, 780, W + 20, 24, 0, '#ffffff', 5);
      g.rr(70, 90, 420, 470, 8, '#ffffff', 8); g.rect(92, 112, 376, 426, '#9fd8f0'); cloud(g, 200, 200, .7);
      for (const [x, h, c] of [[110, 180, '#8aa8c8'], [220, 270, '#a8bcd4'], [345, 220, '#7a98bc']]) { g.rr(x, 538 - h, 104, h, 2, c, 4); for (let i = 0; i < 3; i++) for (let j = 0; j < Math.floor(h / 44); j++) g.rect(x + 13 + i * 29, 538 - h + 16 + j * 42, 18, 24, '#e4f4ff'); }
      g.ln([[280, 90], [280, 560]], INK, 7); g.rr(92, 112, 376, 426, 2, null, 5); plant(g, 60, 830, 1.6);
      g.rr(1290, 70, 560, 250, 18, '#16182a', 8); g.rr(1306, 86, 528, 218, 12, null, 3, '#3a3f5c'); g.txt('REGULATIONS ADOPTED', 1570, 128, 40, '#8fd0ea');
    });
    banner(g, 560, 90, 300, 220, t); g.ln([[552, 78], [872, 78]], '#a8743f', 14);
    const cb = bump(ago(V, 'count'), .35); g.at(1570, 222, 1 + cb * .12); g.txt(fmt(V.count), 0, 0, 118, '#ffd21f', 'Lilita One'); g.rest();
    /* paper: one sheet on the pile for every 500 regulations */
    const n = Math.min(66, Math.floor(V.count / 500)), slots = [[1500, 0], [1650, 1], [1790, 2]], c = g.c;
    for (const [x, k] of slots) { const h = Math.max(0, Math.min(22, n - k * 22)); for (let i = 0; i < h; i++) g.rr(x - 66 + ((i * 7 + k * 5) % 9) - 4, 960 - i * 17 - 16, 128, 17, 3, i % 5 === 3 ? '#ffe9a8' : '#ffffff', 4); }
    /* the president */
    const st = ago(V, 'stamp'), offended = G.offended > G.m, mad = offended || G.l < 25, down = st < .16 ? st / .16 : st < .5 ? 1 - (st - .16) / .34 : 0, simp = ago(V, 'simplify') < 2.5;
    const talking = st < 1 ? .4 + .4 * Math.sin(t * 22) : 0;
    char(g, CAST.PRES, 960, 1010, { s: 1.42, t, g: [[-64, 96], [120, lerp(-60, 118, back(down))]], talk: Math.max(0, talking), mood: simp ? 'o' : mad ? 'teeth' : 'grin', ang: mad ? 1 : -.2, brow: simp ? 1.4 : .4, look: [st < 1 ? .6 : Math.sin(t * .7) * .7, st < 1 ? .8 : 0], red: offended ? .6 : 0, seed: 2, kn: 'open', pf: (g, x, y) => stamp(g, x, y + 22, 1.1) });
    /* the desk */
    g.rr(500, 850, 900, 240, 6, '#8a5a34', 7); for (let i = 0; i < 3; i++) g.rr(530 + i * 286, 884, 262, 200, 5, '#9a6a40', 5); g.rr(470, 812, 960, 48, 10, '#b57d4a', 7);
    paper(g, 1165, 806, 1.15, 1.45, st < 3); paper(g, 700, 800, .9, 1.7); g.rr(580, 744, 60, 70, 8, '#3f8fd0', 5); g.ln([[596, 744], [588, 700]], '#d9483b', 9); g.ln([[616, 744], [626, 696]], '#ffcf3a', 9);
    /* papers fly to the pile */
    for (const p of V.papers) { const k = (t - p.t) / .7; if (k < 0 || k > 1) continue; const e = ease(k), tx = slots[Math.min(2, Math.floor(n / 22))][0], ty = 940 - (n % 22) * 17; paper(g, lerp(1165, tx, e), lerp(800, ty, e) - Math.sin(e * PI) * 330, 1.2, e * 7 + p.r, true); }
    if (simp) { const a = ago(V, 'simplify'); for (let i = 0; i < 26; i++) { const q = a + i * .02; paper(g, 200 + (i * 337) % 1560 + Math.sin(q * 3 + i) * 60, -100 + q * 640 - (i % 5) * 90, .9, q * 3 + i); } }
    label(g, V);
  },
  /* ---------------- the Parliament: many chairs, some of them awake */
  parliament(g, G, V) {
    const t = V.t;
    layer(g.c, 'par', g => {
      g.rect(0, 0, W, H, '#e8d3a8'); for (let i = 0; i < 16; i++) g.rr(i * 122 + 4, 0, 114, 420, 0, i % 2 ? '#d9bd88' : '#e0c896', 0); g.rect(0, 400, W, 24, '#a8743f'); g.rect(0, 424, W, 660, '#7a4a34');
    });
    banner(g, 830, 40, 290, 200, t);
    const y = ago(V, 'yes'), n = ago(V, 'no'), d = ago(V, 'draft'), row = (g, y0, s, k, cnt, off, col) => {
      for (let i = 0; i < cnt; i++) {
        const m = MEMBERS[(k * 5 + i) % 16], x = off + i * (1500 / cnt), sd = k * 3 + i * 1.7, dl = (i * 37 % 10) / 28, asleep = (k * 5 + i) % 6 === 2 && Math.min(y, n, d) > 2.4;
        const Y = y < 2.2 ? cl((y - dl) * 6) * cl((2.2 - y) * 6) : 0, N = n < 2.2 ? cl((n - dl) * 6) * cl((2.2 - n) * 6) : 0, D = d < 3 ? cl((d - dl) * 6) * cl((3 - d) * 6) : 0;
        const gs = D ? pose('table', 'cheer', D) : N ? pose('table', 'stop', N) : Y ? pose('table', 'nup', Y) : 'table';
        char(g, m, x, y0 + (D ? -Math.abs(Math.sin(t * 9 + i)) * 26 : 0), { s, t: t + sd, g: gs, seed: sd, mood: D ? 'grin' : N ? 'teeth' : Y ? 'smile' : (G.v < 30 ? 'sad' : (i + k) % 3 ? 'smile' : 'flat'), talk: D ? .5 + .4 * Math.sin(t * 17 + i) : 0, ang: N ? 1 : 0, lid: asleep ? 1 : 0, headRot: asleep ? .16 : 0, noleg: true, look: [.8, .1] });
        if (asleep) { const z = (t * .6 + i) % 1; g.txt('Z', x + 70 * s + z * 40, y0 - 480 * s - z * 70, 54 * s * (1 + z), `rgba(255,255,255,${1 - z})`, 'Lilita One', .5, 8, `rgba(40,30,50,${1 - z})`); }
      }
      g.rr(-40, y0 - 150 * s, 1590, 420 * s, 14, col, 7); for (let i = 0; i < cnt; i++) g.rr(off - 60 * s + i * (1500 / cnt), y0 - 90 * s, 130 * s, 46 * s, 5, '#ffffff', 4);
    };
    /* the back rows are redrawn less often, to stay smooth on slower phones */
    const C = CROWD, cw = g.c.canvas.width, ch = g.c.canvas.height; if (!C.cv) C.cv = document.createElement('canvas');
    if (C.cv.width !== cw || C.cv.height !== ch) { C.cv.width = cw; C.cv.height = ch; C.t = -9; } if (t < C.t || t - C.t > .13) { C.t = t; const c = C.cv.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cw, ch); c.setTransform(VIEW.k, 0, 0, VIEW.k, VIEW.ox, VIEW.oy); const q = new Pen(c); row(q, 560, .62, 0, 7, 110, '#a86a40'); row(q, 790, .8, 1, 5, 170, '#955a38'); }
    g.c.save(); g.c.setTransform(1, 0, 0, 1, 0, 0); g.c.drawImage(C.cv, 0, 0); g.c.restore(); row(g, 1050, 1, 2, 4, 200, '#84492f');
    /* the speaker, with the laws that wait for a vote */
    const sp = Math.min(y, n), talk = V.lawPop && t - V.lawPop < 1.4 ? Math.max(0, .45 + .4 * Math.sin(t * 20)) : 0;
    char(g, CAST.SPK, 1690, 1010, { s: 1.3, f: -1, t, g: sp < .5 ? pose('present', 'nup', bump(sp, .5)) : talk ? 'present' : 'table', talk, mood: d < 3 ? 'o' : 'smile', brow: d < 3 ? 1.5 : 0, look: [.5, 0], seed: 5, pn: gavel });
    g.poly([[1480, 860], [1900, 860], [1860, 1090], [1520, 1090]], '#6a3a28', 7); g.rr(1456, 822, 470, 48, 10, '#a8683f', 7); g.ell(1690, 975, 58, 58, '#1f3fa8', 6); lobster(g, 1690, 960, .32, 0);
    for (let i = 0; i < G.desk.length; i++) g.rr(1500 + i * 5, 790 - i * 26, 150, 28, 4, ['#ffffff', '#ffe9a8', '#ffffff'][i], 5);
    if (Math.min(y, n) < 2 || d < 2.4) { const a = Math.min(y, n, d), w = d < 2.4 ? ['OUR OWN LAW!', '#7a4fa0'] : y < n ? ['YES', '#2f8f6b'] : ['NO', '#d9483b']; g.tag(770, 330, w[0], w[1], d < 2.4 ? 120 : 190, back(a / .3), -.05); }
    if (d < 4) confetti(g, d);
    label(g, V);
  },
  /* ---------------- the Council: dinner */
  council(g, G, V) {
    const t = V.t, ci = ago(V, 'city'), pa = ago(V, 'paris'), co = ago(V, 'condemn'), city = pa < 4 ? 'Paris' : V.city, im = cityImage(city), c = g.c;
    layer(g.c, 'cou:' + city + (im.complete && im.naturalWidth ? 1 : 0), g => {
      g.rect(0, 0, W, H, '#8a2f3a'); for (let i = 0; i < 13; i++) g.rect(i * 160, 0, 60, 800, '#943642');
      for (const x of [70, 690, 1310]) { const p = new Path2D(); p.moveTo(x, 720); p.lineTo(x, 240); p.arc(x + 270, 240, 270, PI, 0); p.lineTo(x + 540, 720); p.closePath(); g.c.save(); g.c.clip(p); if (im.complete && im.naturalWidth) g.c.drawImage(im, 0, -40, W, H * .87); else g.rect(x, 0, 540, 720, '#9fd8f0'); g.c.restore(); g.c.strokeStyle = INK; g.c.lineWidth = 34; g.c.stroke(p); g.c.strokeStyle = '#ffcf3a'; g.c.lineWidth = 22; g.c.stroke(p); g.ln([[x + 270, -30], [x + 270, 720]], INK, 15); g.ln([[x + 270, -30], [x + 270, 720]], '#ffcf3a', 7); }
      g.rect(0, 740, W, 340, '#5a2430');
    });
    if (!im.complete) im.onload = () => { LAYER.cou = null; };
    const l = G.l, angry = V.sulk && t - V.sulk < 3 || l < 24, hungry = l < 45, N = LEADERS.length;
    LEADERS.forEach((m, i) => {
      const x = 180 + i * 305, sd = i * 2.3, eat = !hungry && !angry && ((t * .42 + i * .37) % 1) < .45, ph = ((t * .42 + i * .37) % 1) / .45, up = eat ? Math.sin(ph * PI) : 0, con = co < 2.6 ? cl(co * 5) * cl((2.6 - co) * 5) : 0, cheer = Math.min(ci, pa) < 1.6 && !(V.sulk && t - V.sulk < 3) ? cl(Math.min(ci, pa) * 5) : 0;
      const bang = angry ? Math.abs(Math.sin(t * 8 + i)) : 0;
      const gs = con ? pose('table', 'stop', con) : cheer ? pose('table', 'cheer', cheer) : angry ? [[-60, 96 - bang * 70], [100, 96 - bang * 70]] : [[-64, 96], [lerp(104, 44, up), lerp(96, -8, up)]];
      char(g, m, x, 1010, { s: 1.08, f: i > 2 ? -1 : 1, t: t + sd, g: gs, seed: sd, noleg: true, mood: con ? 'flat' : angry ? 'teeth' : cheer ? 'grin' : hungry ? 'sad' : up > .75 ? 'o' : 'grin', ang: angry || con ? 1.1 : hungry ? -.8 : -.1, red: angry ? .8 : 0, kn: angry ? 'fist' : 'open', kf: angry ? 'fist' : 'open', look: [hungry ? .4 : Math.sin(t * .8 + i) * .8, hungry ? .9 : up * .4], brow: con ? -.6 : .2, pf: con || angry ? null : (g, x, y, a) => fork(g, x, y, a + PI / 2 + .3, .3) });
    });
    /* the table: what is on it is what is left */
    g.poly([[-40, 850], [W + 40, 850], [W + 40, 1100], [-40, 1100]], '#ffffff', 7); g.rect(-40, 905, W + 80, 14, '#ffcf3a'); for (let i = 0; i < 14; i++) g.ln([[60 + i * 140, 925], [40 + i * 140, 1080]], '#e4e0ec', 8);
    const left = Math.ceil(l / 9); for (let i = 0; i < N; i++) { const x = 180 + i * 305; g.ell(x, 874, 118, 22, '#f4f6fa', 6); g.ell(x, 871, 82, 13, null, 3); }
    const order = [2, 4, 0, 5, 1, 3]; for (let k = 0; k < Math.min(6, left); k++) lobster(g, 190 + order[k] * 305, 838, .42, t + k, PI / 2 + .1);
    for (let k = 0; k < Math.min(5, left - 6); k++) caviar(g, 332 + [2, 0, 4, 1, 3][k] * 305, 868, .82);
    if (l < 14) g.txt('one lobster left', 960, 1010, 44, '#8a8094');
    if ((ci < 2.6 || pa < 2.6) && co > Math.min(ci, pa)) { const a = Math.min(ci, pa); g.tag(960, 170, pa < ci ? 'SPECIAL MEETING: PARIS' : city.toUpperCase() + (V.sulk && t - V.sulk < 3 ? ' AGAIN?' : ''), pa < ci ? '#7a4fa0' : V.sulk && t - V.sulk < 3 ? '#d9483b' : '#2f8f6b', pa < ci ? 110 : 150, back(a / .35), -.03); }
    if (co < 2.8 && co <= Math.min(ci, pa)) g.tag(960, 170, 'WE STRONGLY CONDEMN IT', '#2f4170', 116, back(co / .3), .02);
    label(g, V);
  },
  /* ---------------- the Central Bank: a machine */
  bank(g, G, V) {
    const t = V.t, pr = ago(V, 'print'), wh = ago(V, 'whatever'), hk = ago(V, 'hike'), sw = ago(V, 'chair');
    if (wh < 4.2) burst(g, 960, 480, 1600, t * 5, '#2f8f6b', '#58b368'); else layer(g.c, 'ban', g => {
      g.rect(0, 0, W, 800, '#cfd8c4'); for (let i = 0; i < 7; i++) { g.rr(20 + i * 300, 60, 84, 740, 4, '#e8eee0', 6); g.rr(4 + i * 300, 40, 116, 34, 4, '#dfe6d4', 6); g.rr(4 + i * 300, 760, 116, 40, 4, '#dfe6d4', 6); }
      g.ell(800, 420, 270, 270, '#9aa4b0', 9); g.ell(800, 420, 214, 214, '#b8c0ca', 7); for (let i = 0; i < 12; i++) g.ell(800 + Math.cos(i / 6 * PI) * 242, 420 + Math.sin(i / 6 * PI) * 242, 13, 13, '#7a8490', 4); g.txt('EUROPOOR', 800, 250, 32, '#5a6470'); g.txt('CENTRAL BANK', 800, 286, 32, '#5a6470');
      floorWood(g, 800, '#8a6a4a'); g.rr(-10, 784, W + 20, 22, 0, '#f4f6ee', 4);
    });
    if (wh >= 4.2) { const a = (hk < 1.5 ? hk * 3 : 0) + G.m * .02; for (let i = 0; i < 4; i++) { const q = a + i * PI / 4; g.ln([[800 - Math.cos(q) * 110, 420 - Math.sin(q) * 110], [800 + Math.cos(q) * 110, 420 + Math.sin(q) * 110]], INK, 26); g.ln([[800 - Math.cos(q) * 110, 420 - Math.sin(q) * 110], [800 + Math.cos(q) * 110, 420 + Math.sin(q) * 110]], '#ffcf3a', 14); } g.ell(800, 420, 36, 36, '#ffcf3a', 6); }
    /* inflation gauge */
    const inf = V.show.i; g.rr(60, 90, 330, 560, 20, '#ffffff', 8); g.txt('INFLATION', 225, 140, 46, '#2f4170'); const yy = v => 590 - cl((v + 2) / 14) * 380; g.rr(118, 200, 56, 400, 26, '#eef0f4', 6); g.rect(121, yy(3), 50, yy(1) - yy(3), '#9fe0a8');
    const hot = Math.abs(inf - 2) > 1; g.rr(128, yy(inf), 36, 596 - yy(inf), 14, hot ? '#d9483b' : '#2f8f6b', 0); g.rr(118, 200, 56, 400, 26, null, 6); for (const v of [0, 2, 4, 6, 8, 10]) { g.ln([[180, yy(v)], [196, yy(v)]], INK, 5); g.txt(String(v), 206, yy(v), 30, '#2b2b33', 'Nunito', 0); }
    g.txt(inf.toFixed(1) + '%', 314, 400, 58, hot ? '#d9483b' : '#2f8f6b');
    /* chair of the bank */
    const cur = CHAIRS[V.chair % CHAIRS.length], prev = CHAIRS[(V.chair + CHAIRS.length - 1) % CHAIRS.length], going = sw < 1.8, k = going ? ease(sw / 1.8) : 1;
    if (going) { const px = lerp(800, -260, k); char(g, prev.ch, px, 1000, { s: 1.32, f: -1, t, walk: t * 9, g: 'carry', mood: 'sad', ang: -.8, noleg: false, hold: (g, a, b) => { g.rr(-26, a[1] - 60, 130, 92, 5, '#c89a5a', 5); g.ln([[-26, a[1] - 30], [104, a[1] - 30]], dk('#c89a5a', .3), 4); } }); }
    const rich = pr < 1.6 || wh < 4.2, cx = going ? lerp(2150, 800, k) : 800;
    char(g, cur.ch, cx, 1000, { s: 1.32, f: going ? -1 : 1, t, walk: going ? t * 9 : null, g: going ? 'down' : wh < 4.2 ? pose('table', 'cheer', cl(wh * 5)) : hk < 1.4 ? pose('table', 'up', cl(hk * 5) * cl((1.4 - hk) * 5)) : pr < 1.6 ? pose('table', 'present', cl(pr * 6) * cl((1.6 - pr) * 6)) : 'table', talk: rich ? .5 + .4 * Math.sin(t * 19) : 0, mood: hk < 1.4 ? 'teeth' : inf > 5 ? 'wavy' : 'smile', sweat: inf > 5 ? 1 : 0, shades: wh < 4.2 && wh > .35, brow: inf > 5 ? 1.3 : .2, ang: inf > 5 ? -1 : 0, look: [rich ? .8 : Math.sin(t * .6) * .8, 0], seed: V.chair * 1.3 });
    g.rr(480, 850, 640, 240, 6, '#5a6e5a', 7); g.rr(456, 814, 690, 46, 10, '#7a927a', 7); if (!going) { const s = Math.min(46, 46 * 560 / g.tw(cur.n, 46)); g.rr(510, 900, 580, 88, 8, '#ffcf3a', 6); g.txt(cur.n, 800, 945, s, '#2b2b33'); }
    /* money machine */
    const shake = pr < 1.6 || wh < 4 ? Math.sin(t * 70) * 7 : 0; g.at(1530 + shake, 0, 1); g.rr(-250, 520, 500, 420, 20, '#d9483b', 8); g.rr(-250, 520, 60, 420, 16, '#b83a30', 0); g.rr(-250, 520, 500, 420, 20, null, 8); g.rr(-190, 566, 380, 130, 12, '#16182a', 7); g.txt('BRRRRR', 0, 632, 84, rich ? '#ffd21f' : '#3f4460'); g.rr(-170, 750, 340, 40, 10, '#2a1a20', 6); for (let i = 0; i < 3; i++) g.ell(-130 + i * 70, 860, 22, 22, ['#58b368', '#ffcf3a', '#8fd0ea'][i], 5); g.ln([[250, 760], [320, hk < 1.4 ? 820 : 640]], INK, 26); g.ln([[250, 760], [320, hk < 1.4 ? 820 : 640]], '#c8ccd8', 14); g.ell(320, hk < 1.4 ? 820 : 640, 32, 32, '#ffcf3a', 6); g.rest();
    /* the notes on the floor show how much is around */
    const pile = Math.round(cl((inf - .5) / 9) * 40), r = seeded(9); for (let i = 0; i < pile; i++) { const lv = Math.floor(i / 9); note(g, 1330 + r() * 470 * (1 - lv * .12) + lv * 26, 1046 - lv * 34 - r() * 14, 1.05, (r() - .5) * .8); }
    for (const p of V.notes) { const a = t - p.t; if (a < 0 || a > 2.2) continue; note(g, 1530 + p.vx * a, 770 - p.vy * a + 620 * a * a, 1.15, a * p.w, Math.cos(a * p.w * 1.4) * .9 + .1); }
    const newest = Math.min(wh, hk, sw); if (wh < 3.4 && wh === newest) g.tag(960, 190, 'WHATEVER IT TAKES!', '#1f3fa8', 170, back(wh / .4), -.04); else if (hk < 1.9 && hk === newest) g.tag(960, 180, 'RATES GO UP', '#d9483b', 130, back(hk / .3), .03); else if (sw > 1.5 && sw < 3.6) g.tag(960, 180, 'NEW CHAIR, SAME PRINTER', '#2f4170', 110, back((sw - 1.5) / .3), -.02);
    label(g, V);
  },
  /* ---------------- title */
  title(g, G, V) {
    const t = V.t; burst(g, 960, 470, 1700, t, '#1f3fa8', '#2a4fc0'); for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .3; g.star(960 + Math.sin(a) * 850, 330 - Math.cos(a) * 270, 30 + Math.sin(t * 2 + i) * 4, '#ffd21f', 6, Math.sin(t + i) * .2); }
    g.at(960, 250, back(t / .5)); g.txt('EUROPOORLAND', 0, 0, 236, '#ffd21f', 'Luckiest Guy', .5, 44, INK); g.txt('EUROPOORLAND', 0, -4, 236, '#ffd21f', 'Luckiest Guy'); g.rest(); g.tag(960, 440, 'SIMULATOR', '#d9483b', 92, back((t - .3) / .4), -.03);
    g.rect(0, 1010, W, 80, '#17307f');
    const P = [[CAST.MARIO, 'shrug', 'flat'], [CAST.LUCIA, 'hip', 'flat'], [CAST.PRES, 'cheer', 'grin'], [LEADERS[0], 'open', 'grin'], [CHAIRS[3].ch, 'cheer', 'grin'], [CAST.JOAO, 'chin', 'flat'], [CAST.AHMED, 'hip', 'smile']];
    P.forEach(([m, gs, mood], i) => { const c = i > 1 && i < 5; char(g, m, 170 + i * 263, 1030 + (c ? -Math.abs(Math.sin(t * 4 + i)) * 14 : 0), { s: .94, f: i > 3 ? -1 : 1, t: t + i, g: gs, mood, seed: i * 1.7, look: c ? [.3, 0] : [.9, -.1], lid: c ? 0 : .28, brow: c ? .4 : -.3 }); });
    lobster(g, 960, 985, .62, t, Math.sin(t * 2) * .08);
  },
  titleTall(g, G, V) { // drawn in a 1080 wide space, for phones held upright
    const t = V.t; const h = V.tall;
    { const c = g.c; c.save(); c.beginPath(); c.rect(-1200, 0, 3480, h); c.clip(); c.fillStyle = '#1f3fa8'; c.fillRect(-1200, 0, 3480, h); c.fillStyle = '#2a4fc0'; c.beginPath(); for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI + t * .12; c.moveTo(540, h * .4); c.lineTo(540 + Math.cos(a) * 2400, h * .4 + Math.sin(a) * 2400); c.lineTo(540 + Math.cos(a + PI / 18) * 2400, h * .4 + Math.sin(a + PI / 18) * 2400); c.closePath(); } c.fill(); c.restore(); }
    for (let i = 0; i < 9; i++) { const a = i / 9 * 2 * PI + .3; g.star(540 + Math.sin(a) * 455, 330 - Math.cos(a) * 270, 28 + Math.sin(t * 2 + i) * 4, '#ffd21f', 6, Math.sin(t + i) * .2); }
    g.at(540, 300, back(t / .5)); for (const [w, y, s] of [['EUROPOOR', -95, 206], ['LAND', 95, 236]]) { g.txt(w, 0, y, s, '#ffd21f', 'Luckiest Guy', .5, 40, INK); g.txt(w, 0, y - 4, s, '#ffd21f', 'Luckiest Guy'); } g.rest(); g.tag(540, 545, 'SIMULATOR', '#d9483b', 80, back((t - .3) / .4), -.03);
    const y = h - 40; g.rect(-1200, y - 20, 3480, 80, '#17307f');
    [[LEADERS[0], 'open', 'grin', 330, y - 330], [CAST.PRES, 'cheer', 'grin', 750, y - 330]].forEach(([m, gs, mood, x, yy], i) => char(g, m, x, yy + 60 - Math.abs(Math.sin(t * 4 + i)) * 14, { s: .95, f: i ? -1 : 1, t: t + i, g: gs, mood, seed: i, brow: .4 }));
    [[CAST.MARIO, 'shrug', 150], [CAST.LUCIA, 'hip', 410], [CAST.JOAO, 'chin', 670], [CAST.AHMED, 'hip', 930]].forEach(([m, gs, x], i) => char(g, m, x, y, { s: .98, f: i > 1 ? -1 : 1, t: t + i * 2, g: gs, mood: 'flat', seed: i * 1.7, look: [.4, -.9], lid: .1, brow: -.3 }));
    lobster(g, 540, y - 560, .55, t, Math.sin(t * 2) * .08);
  },
  /* ---------------- the leaders are hungry: everything is taken apart */
  endLobster(g, G, V) {
    const t = V.t - V.end; g.rect(0, 0, W, H, g.vg(0, 860, '#ffb35a', '#ffd89a', '#fff0d0')); cloud(g, 320, 150, 1.2, '#fff4e0'); cloud(g, 1560, 210, 1, '#fff4e0'); g.rect(0, 860, W, 220, '#d8c8a8'); g.ln([[0, 860], [W, 860]], INK, 6);
    const fall = (a, x, y, vx, spin, f) => { const q = t - a, z = q < 0 ? 0 : q; const yy = Math.min(y + 520 * z * z, 900 + Math.abs(vx) * .1); g.at(x + (yy < 900 ? vx * z : vx * Math.sqrt((900 - y) / 520)), yy, 1, null, (yy < 900 + Math.abs(vx) * .1 ? z : 1) * spin * (z > 0 ? 1 : 0) + (q > -.5 && q < 0 ? Math.sin(t * 50) * .02 : 0)); f(); g.rest(); };
    const c = '#e8eee0'; g.rr(420, 780, 1080, 90, 4, dk(c, .08), 7); g.rr(480, 730, 960, 60, 4, c, 7);
    [3.6, 2.6, 4.4, 3.1, 4.9, 2.2].forEach((a, i) => fall(a, 560 + i * 160, 600, (i - 2.5) * 46, (i % 2 ? 1 : -1) * 1.5, () => { g.rr(-36, -130, 72, 270, 4, c, 6); for (let k = -1; k < 2; k++) g.ln([[k * 18, -116], [k * 18, 126]], dk(c, .16), 4); g.rr(-48, -146, 96, 24, 3, c, 6); }));
    fall(1.7, 960, 420, 30, .5, () => { g.rr(-500, -36, 1000, 76, 4, c, 7); const s = 'EUROPOOR INSTITUTIONS'; g.txt(s, 0, 2, 56, '#2f4170'); });
    fall(1.1, 960, 300, -120, -1.1, () => { g.poly([[-530, 78], [0, -120], [530, 78]], c, 7); g.star(0, 10, 44, '#ffd21f', 6); });
    /* crane */
    g.ln([[1700, 860], [1700, 90]], INK, 40); g.ln([[1700, 860], [1700, 90]], '#ffcf3a', 26); for (let i = 0; i < 10; i++) g.ln([[1688, 130 + i * 74], [1712, 190 + i * 74]], INK, 5); g.ln([[1800, 110], [820, 110]], INK, 34); g.ln([[1800, 110], [820, 110]], '#ffcf3a', 20); const sw = Math.sin(t * 2.2) * .35, bx = 960 + Math.sin(sw) * 260, by = 120 + Math.cos(sw) * 210; g.ln([[960, 118], [bx, by]], INK, 9); g.ell(bx, by + 40, 54, 54, '#4a4f63', 7);
    LEADERS.forEach((m, i) => { const x = 300 + i * 250 - t * 118; if (x < -260) return; char(g, m, x + 240, 1050, { s: .86, f: -1, t: t + i, walk: t * 8 + i, g: 'down', mood: 'teeth', ang: 1.2, red: .7, seed: i, pn: (g, x, y) => suitcase(g, x, y + 104, .8, ['#b5733f', '#3f7fc0', '#d9483b'][i % 3]) }); });
    const dust = t > 2 && t < 7; if (dust) for (let i = 0; i < 14; i++) { const q = (t * .5 + i * .13) % 1; g.ell(520 + i * 70, 850 - q * 110, 50 + q * 60, 36 + q * 40, `rgba(230,220,200,${.7 * (1 - q)})`, 0); }
    if (t > 5.5) lobster(g, lerp(-160, 700, ease((t - 5.5) / 3)), 985, .7, t * 1.6, PI / 2 + Math.sin(t * 8) * .05);
  },
  /* ---------------- the citizens come for dinner */
  endOutrage(g, G, V) {
    const t = V.t - V.end;
    layer(g.c, 'out', g => { g.rect(0, 0, W, 800, '#8a2f3a'); for (let i = 0; i < 13; i++) g.rect(i * 160, 0, 60, 800, '#943642'); g.rr(660, 90, 600, 740, 10, '#ffcf3a', 8); g.rect(690, 120, 540, 700, '#ffb35a'); floorWood(g, 800, '#a86a40'); });
    g.poly([[690, 120], [600, 60], [600, 900], [690, 820]], '#6a3a28', 7); g.poly([[1230, 120], [1320, 60], [1320, 900], [1230, 820]], '#6a3a28', 7);
    const C = [[CAST.MARIO, 520], [CAST.REMI, 760], [CAST.PABLO, 990], [CAST.JOAO, 1220], [CAST.AHMED, 1450], [CAST.LUCIA, 300]];
    C.forEach(([m, x], i) => { const a = cl((t - .3 - i * .28) / 1.4), k = ease(a), walking = a > 0 && a < 1; if (a <= 0) return; const jump = a >= 1 ? Math.abs(Math.sin(t * 7 + i)) * 22 : 0; char(g, m, lerp(960, x, k), lerp(800, 1000, k) - jump, { s: lerp(.4, 1.08, k), f: i > 2 && i < 5 ? -1 : 1, t: t + i, walk: walking ? t * 10 : null, g: 'nup', talk: Math.max(0, .5 + .5 * Math.sin(t * 16 + i * 2)), mood: 'teeth', ang: 1.3, red: .5, seed: i, kn: 'grip', pn: (g, x, y) => fork(g, x, y - 30, .06, .95) }); });
    /* the leaders hide under the table */
    const h = back((t - 1.2) / .6); if (t > 1.2) { g.at(980, 1090 + (1 - Math.min(1, h)) * 260, .74); g.rect(-300, -300, 600, 320, '#3a1c22'); LEADERS.slice(0, 3).forEach((m, i) => char(g, m, -190 + i * 180, 74, { s: .74, t, noleg: true, g: 'plead', mood: 'wavy', ang: -1.2, brow: 1.4, sweat: 1, seed: i })); for (const x of [-318, 290]) g.rr(x, -330, 28, 360, 4, '#8a5a34', 6); g.rr(-350, -372, 700, 40, 8, '#ffffff', 7); g.poly([[-350, -334], [350, -334], [350, -262], [280, -286], [210, -262], [140, -286], [70, -262], [0, -286], [-70, -262], [-140, -286], [-210, -262], [-280, -286], [-350, -262]], '#ffffff', 7); lobster(g, 30, -392, .46, t, PI / 2); g.rest(); }
  }
};
function stamp(g, x, y, s = 1) { g.at(x, y, s); g.ell(0, -44, 24, 22, '#8a4f35', 5); g.rr(-11, -30, 22, 46, 6, '#8a4f35', 5); g.rr(-46, 14, 92, 26, 6, '#5a3a26', 5); g.rr(-42, 38, 84, 12, 2, '#d9483b', 4); g.rest(); }
function gavel(g, x, y, a) { g.at(x, y, 1, null, a + PI / 2); g.ln([[0, 24], [0, -84]], INK, 18); g.ln([[0, 24], [0, -84]], '#b57d4a', 9); g.rr(-44, -118, 88, 44, 8, '#8a5a34', 5); g.rest(); }
function confetti(g, a) { const r = seeded(5), C = ['#ffd21f', '#d9483b', '#8fd0ea', '#58b368', '#ffffff']; for (let i = 0; i < 60; i++) { const x = r() * W, v = 260 + r() * 260, y = -80 + a * v - r() * 260; if (y > H) continue; g.at(x + Math.sin(a * 4 + i) * 30, y, 1, null, a * 5 + i); g.rr(-10, -7, 20, 14, 2, C[i % 5], 3); g.rest(); } }
/* the result of the last decision, over the scene */
function label(g, V) { const L = V.label; if (!L) return; const a = V.t - L.t; if (a > 3.2) return; const k = back(a / .28) * (a > 2.95 ? cl((3.2 - a) / .25) : 1); let s = 66; const w = g.tw(L.x, s); if (w > 1640) s *= 1640 / w; g.tag(960, L.y ?? 700, L.x, L.c ?? '#d9483b', s, k, -.015); }
/* the face next to the outrage meter */
function drawFace(g, o, t) {
  g.c.clearRect(0, 0, W, H); const m = o < 35 ? 'smile' : o < 60 ? 'flat' : o < 80 ? 'wavy' : 'teeth';
  g.at(890, 3330, 6); char(g, CAST.MARIO, 0, 0, { t, mood: m, ang: o > 60 ? (o - 60) / 32 : 0, brow: o < 35 ? .5 : o > 60 ? -.5 : 0, lid: o > 35 && o < 60 ? .25 : 0, red: o > 55 ? cl((o - 55) / 45) : 0, noleg: true, talk: o > 80 ? .5 + .5 * Math.sin(t * 15) : 0, look: [.2, .1] }); g.rest();
}
if (typeof document !== 'undefined' && document.fonts) document.fonts.ready.then(() => { for (const k in LAYER) LAYER[k] = null; });

/* the Europoor Agenda: the notebook sold to support the project. 300 x 420, the middle at x, y */
function agenda(g, x, y, s = 1, r = 0) {
  g.at(x, y, s, null, r); g.rr(-138, -196, 300, 420, 16, 'rgba(0,0,0,.25)', 0); g.poly([[62, 200], [104, 200], [104, 262], [83, 244], [62, 262]], '#d9483b', 6); g.rr(-140, -202, 292, 412, 12, '#e8e0cc', 7); for (let i = 0; i < 3; i++) g.ln([[146 - i * 5, -188], [146 - i * 5, 196]], '#b8ad94', 2.5); g.rr(-150, -210, 286, 420, 16, '#2f55b8', 8);
  g.rect(-146, -200, 34, 400, '#1f3fa8'); g.ln([[-112, -204], [-112, 204]], INK, 4); lobster(g, 12, -116, .5, 0); g.rr(-94, -22, 212, 116, 10, '#fff6dc', 6); g.txt('EUROPOOR', 12, 14, 40, INK); g.txt('AGENDA', 12, 58, 50, '#d9483b'); g.txt('Page 1', 12, 132, 24, '#ffffff', 'Nunito'); g.txt('of 42,000', 12, 160, 24, '#ffffff', 'Nunito');
  g.rest();
}
/* the leaf of BS Inc., the company in the sister game */
function bsleaf(g, x, y, s = 1, r = .35, c = '#8a4fc0') { g.at(x, y, s, null, r); g.ln([[0, 78], [0, 30]], INK, 15); g.ln([[0, 78], [0, 30]], c, 6); g.blob([[0, 54], [-34, 26], [-40, -14], [-20, -52], [0, -84], [20, -52], [40, -14], [34, 26]], c, 6); g.ln([[0, 50], [0, -52]], '#ffffff', 5); for (const [y, d] of [[26, 20], [0, 22], [-24, 15]]) { g.ln([[0, y], [-d, y - 18]], '#ffffff', 4); g.ln([[0, y], [d, y - 18]], '#ffffff', 4); } g.rest(); }
