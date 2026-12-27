/* The page: tabs, buttons, meters, desk tasks, pop ups. The rules are in logic.js, the drawings in rig.js, cast.js and scenes.js. */
{
const SITE = 'https://t-monkey.com/corporate-simulator'; // address of the game, added to the shared text once it has its own page
const HANDLE = ''; // the small name in the corner of the picture. Empty: no name, as the user asked for now
const $ = s => document.querySelector(s), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)'), store = { get(k) { try { return localStorage.getItem('corporateland.' + k); } catch (e) { return null; } }, set(k, v) { try { localStorage.setItem('corporateland.' + k, v); } catch (e) {} } };
const TABS = [['desk', 'Desk'], ['boss', 'Boss'], ['office', 'Office'], ['canteen', 'Canteen']];
let G = null, V = null, mode = 'title', tab = 'desk', paused = false, acc = 0, queue = [], open_ = null, seen = {}, best = { time: +store.get('time') || 0, cash: store.get('cash') === null ? null : +store.get('cash') }, ui = {}, who = store.get('name') || '', av = Math.max(0, AVATARS.findIndex(a => a.id === store.get('avatar')));
V_NAME = () => who || 'You';
const view = () => ({ t: 0, fx: {}, show: { w: 0, i: 0, n: 0, m: 0, risk: 33, cash: 0 }, label: null, end: 0, say: Math.floor(Math.random() * 6), won: false, spin: null, work: null });
V = view(); G = new Game(AVATARS[av]);

/* ---------- drawing */
const cv = $('#cv'), ctx = cv.getContext('2d'), pen = new Pen(ctx), stage = $('#stage'), app = $('#app');
let sharp = 2, late = .033; // on a slow phone the picture gets a little softer, so that it stays smooth
let short_ = 0; // the height the picture gives up so that every button fits
const wide = () => innerWidth / innerHeight >= 1.25;
/* the tallest of the three button panels, measured once per screen size */
let needKey = '', needH = 0;
function need() {
  const w = stage.clientWidth, key = w + 'x' + innerHeight + document.fonts.status; if (key === needKey) return needH; const p = $('#panel'), was = tab; needKey = key;
  const all = () => { needH = 0; for (const t of ['boss', 'office', 'canteen']) { tab = t; panel(); if (ui.note) { ui.note.textContent = 'Management is below the white line: training, meetings, coffee.'; ui.note.classList.add('now'); } const o = p.style.cssText; p.style.cssText = 'height:max-content;align-self:start'; needH = Math.max(needH, p.offsetHeight); p.style.cssText = o; } };
  const room = app.clientHeight - $('#banner').offsetHeight - $('#hud').offsetHeight - $('#tabs').offsetHeight - 8; p.classList.remove('small'); app.classList.remove('small'); all(); if (room - needH < Math.min(w * .43, 175)) { app.classList.add('small'); all(); }
  tab = was; panel(); return needH;
}
function size() {
  const solo = mode !== 'play'; app.classList.toggle('solo', solo); app.classList.toggle('fin', mode === 'end'); const w = stage.clientWidth;
  if (!wide()) { // on a phone the picture takes what the buttons leave
    const free = app.clientHeight - $('#banner').offsetHeight - 8; let hh;
    if (mode === 'title') { const m = $('#home'); hh = Math.max(230, free - (m ? m.scrollHeight : 170) - 26); }
    else if (solo) hh = Math.min(w, innerHeight * (innerHeight < 600 ? .24 : innerHeight < 780 ? .29 : .34));
    else hh = Math.max(118, Math.min(w * 9 / 16, free - $('#hud').offsetHeight - $('#tabs').offsetHeight - need()));
    stage.style.height = Math.round(hh) + 'px';
  } else stage.style.height = '';
  const h = stage.clientHeight, d = Math.min(devicePixelRatio || 1, sharp), cw = Math.max(2, Math.round(w * d)), ch = Math.max(2, Math.round(h * d)); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; ctx.lineJoin = ctx.lineCap = 'round'; }
  V.tall = 0; let k, ox;
  if (mode === 'title' && w / h < 1.7) { k = cw / 1080; ox = 0; V.tall = ch / k; if (V.tall < 1270) { k = ch / 1270; ox = (cw - 1080 * k) / 2; V.tall = 1270; } }
  else { k = ch / H; const full = W * k; if (full < cw) { k = cw / W; ox = 0; } else ox = (cw - full) / 2; }
  VIEW = { k, ox, oy: V.tall ? 0 : (ch - H * k) * (mode === 'play' ? .8 : .5) };
}
{ const ro = new ResizeObserver(() => { size(); if (V) draw(); }); ro.observe(app); ro.observe($('#hud')); }
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1f3fa8'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(VIEW.k, 0, 0, VIEW.k, VIEW.ox, VIEW.oy);
  SCENES[mode === 'title' ? (V.tall ? 'titleTall' : 'title') : mode === 'end' ? (G.dead === 'parachute' ? 'endParachute' : 'endFired') : tab](pen, G, V);
  if (HANDLE && mode !== 'title') { ctx.setTransform(VIEW.k, 0, 0, VIEW.k, 0, VIEW.oy); pen.txt(HANDLE, cv.width / VIEW.k - 26, 1046, 30, 'rgba(255,255,255,.95)', 'Nunito', 1, 7, 'rgba(18,13,26,.6)'); }
}
const icon = (c, f) => { const x = c.getContext('2d'), g = new Pen(x); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); f(g); };
const ICON = { // 90 x 102
  w: g => { g.at(45, 54); g.at(0, 0, 1, null, -.12); g.rr(-30, -36, 60, 74, 4, '#ffffff', 6); for (let i = 0; i < 3; i++) g.ln([[-17, -18 + i * 17], [17, -18 + i * 17]], '#8a90a0', 6); g.rest(); g.ell(22, 28, 20, 20, '#58b368', 6); g.ln([[13, 28], [20, 36], [32, 20]], '#ffffff', 6); g.rest(); },
  i: g => { g.at(45, 52); g.ell(0, -8, 32, 38, '#c8783a', 6); g.ell(0, -8, 23, 29, '#bfe8f8', 5); g.rr(-7, 30, 14, 20, 4, '#c8783a', 5); g.star(2, -10, 15, '#ffd21f', 4); g.rest(); },
  n: g => { g.at(45, 52); for (const [x, y] of [[-26, -24], [26, -24], [0, 28]]) g.ln([[0, -4], [x, y]], INK, 8); g.ell(0, -4, 12, 12, '#ffffff', 5); g.ell(-27, -26, 15, 15, '#ffd21f', 5); g.ell(27, -26, 15, 15, '#8fd0ea', 5); g.ell(0, 30, 15, 15, '#e8586a', 5); g.rest(); },
  m: g => { g.at(45, 54); g.ln([[-26, 36], [18, -14]], INK, 13); g.ln([[-26, 36], [18, -14]], '#8a5a34', 6); g.ell(0, 0, 0, 0, null, 0); g.poly([[-6, -30], [30, 0], [36, -38]], '#ffd21f', 6); g.rest(); }
};
const TABICON = { // 120 x 100
  desk: g => { g.at(60, 48); g.rr(-40, -36, 80, 54, 6, '#2b8f8a', 6); g.rr(-29, -26, 20, 16, 2, '#ffffff', 3); g.rr(-29, -4, 20, 12, 2, '#ffd21f', 3); g.rr(-52, 18, 104, 14, 6, '#c8ccd8', 6); g.rest(); },
  boss: g => { g.at(60, 48); g.poly([[-12, -40], [12, -40], [7, -22], [-7, -22]], '#d9483b', 6); g.poly([[-7, -22], [7, -22], [18, 22], [0, 42], [-18, 22]], '#d9483b', 6); g.rest(); },
  office: g => { g.at(60, 50); g.rr(-24, -44, 48, 34, 4, '#ffffff', 5); g.rr(-46, -14, 92, 44, 8, '#c8ccd8', 6); g.rr(-26, 12, 52, 30, 3, '#ffffff', 5); g.ell(32, -1, 5, 5, '#58b368', 3); g.rest(); },
  canteen: g => mug(g, 54, 76, 1.05, '#d9483b', 1)
};
const FILE = { // 116 x 108, the icons on the computer
  num: g => { g.rr(18, 8, 80, 90, 6, '#ffffff', 6); g.rect(21, 11, 74, 18, '#2f8f6b'); for (let i = 0; i < 3; i++) g.ln([[22, 46 + i * 17], [94, 46 + i * 17]], '#c8ccd8', 4); g.ln([[58, 30], [58, 94]], '#c8ccd8', 4); g.txt('47', 58, 64, 44, INK); },
  mail: g => { g.rr(8, 24, 100, 66, 6, '#ffffff', 6); g.ln([[11, 27], [58, 64], [105, 27]], INK, 6); g.ln([[104, 10], [62, 60]], INK, 21); g.ln([[104, 10], [66, 55]], '#ffd21f', 11); g.poly([[52, 74], [57, 56], [69, 66]], '#f0c19a', 4); },
  ppt: g => { g.rr(10, 16, 96, 70, 6, '#ffffff', 6); g.ell(74, 50, 19, 19, '#d9483b', 5); for (let i = 0; i < 3; i++) g.ln([[24, 38 + i * 14], [46, 38 + i * 14]], '#8a90a0', 6); g.ln([[58, 86], [58, 102]], INK, 7); },
  pdf: g => { g.poly([[22, 8], [74, 8], [96, 30], [96, 100], [22, 100]], '#ffffff', 6); g.rr(8, 48, 84, 34, 6, '#d9483b', 6); g.txt('PDF', 50, 66, 30); },
  dot: g => { g.blob([[34, 12], [90, 62], [64, 66], [76, 92], [62, 98], [50, 72], [34, 88]], '#ffffff', 6); g.ell(88, 24, 17, 17, '#58b368', 6); },
  give: g => { paper(g, 72, 46, .92, .15); g.ln([[4, 92], [46, 78]], INK, 30); g.ln([[4, 92], [46, 78]], '#4a4f63', 20); hand(g, 58, 74, '#f0c19a', -.3, 'open', 1.2); }
};
function icons() { for (const k in ICON) icon($('#m' + k + ' canvas'), ICON[k]); document.querySelectorAll('#tabs button').forEach(b => icon(b.querySelector('canvas'), TABICON[b.dataset.t])); }

/* ---------- helpers */
const say = t => $('#say').textContent = t;
const label = (x, c, y) => { V.label = { x, c, y, t: V.t }; say(x); };
const euro = n => (n < 0 ? 'minus ' : '') + fmt(Math.abs(n)) + ' €', short = n => { const a = Math.abs(n); return (n < 0 ? '\u2193 ' : '') + (a >= 1e6 ? (a / 1e6).toFixed(2) + 'M' : fmt(a)) + ' €'; };
function floatIt(e) { // small arrows over the meters
  const put = (m, x, good) => { m.style.position = 'relative'; const f = el('b', { className: 'fl', textContent: x }); f.style.color = good ? '#8df0a8' : '#ff9a8c'; m.append(f); setTimeout(() => f.remove(), 1500); };
  for (const k of ['w', 'i', 'n', 'm']) { const d = Math.round(e[k] || 0); if (d) put($('#m' + k), (d > 0 ? '▲' : '▼') + Math.abs(d), d > 0); }
  const c = Math.round((e.c || 0) * pay(G.L) + (e.cash || 0)); if (c) put($('#bank'), (c > 0 ? '▲' : '▼') + short(Math.abs(c)), c > 0);
}
const NAMES = { w: 'Work', i: 'Image', n: 'Network', m: 'Management' };
const chips = e => { const d = el('span', { className: 'chips' }), add = (n, x, up) => d.append(el('span', {}, n + ' ', el('i', { className: up ? 'up' : 'dn', textContent: (up ? '▲' : '▼') + x }))); for (const k in NAMES) if (e[k]) add(NAMES[k], Math.abs(e[k]), e[k] > 0); const c = Math.round((e.c || 0) * pay(G.L) + (e.cash || 0)); if (c) add('Money', fmt(Math.abs(c)) + ' €', c > 0); return d; };
const howLong = m => { const y = Math.floor(m / 12), k = m % 12, p = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return y ? p(y, 'year') + (k ? ' and ' + p(k, 'month') : '') : p(k, 'month'); }, shortLong = m => m < 12 ? m + 'm' : Math.floor(m / 12) + 'y ' + m % 12 + 'm';
const span = m => m >= 12 ? Math.ceil(m / 12) + (Math.ceil(m / 12) > 1 ? ' years' : ' year') : m + (m > 1 ? ' months' : ' month');
const pick = a => a[Math.floor(Math.random() * a.length)], me = () => you(G), boss = () => bossOf(G);
const later = (s, f) => { const run = G; setTimeout(() => { if (G === run && mode === 'play') f(); }, s * 1000); };

/* ---------- decisions */
const SAID = {
  task: ['DELIVERED. NOBODY WILL OPEN IT.', 'DONE! IT WAS NOT NEEDED.', 'SENT. THE BOSS SIGNED IT.', 'FINISHED. THE PROJECT IS CANCELED.', 'EXCELLENT WORK. WHO ARE YOU?'], delegate: ['TIM WILL DO IT. PROBABLY.'], review: ['MEETS EXPECTATIONS'], agree: ['YES. EXACTLY. YES.'],
  printer: ['SEEN HOLDING PAPER!', '94 PAGES. ALL BLANK.', 'WHAT A HARD WORKER!'], walk: ['SO BUSY! SO IMPORTANT!', 'WHERE IS HE GOING? NOBODY KNOWS.', 'NO TIME TO TALK!'], allhands: ['900 PEOPLE. ONE SLIDE.'], meeting: ['NEXT MEETING: BOOKED'], toilet: ['NOBODY CAN ASK YOU ANYTHING HERE'], reorg: ['NEW STRUCTURE. SAME PEOPLE.'],
  weekend: ['NOBODY WAITED FOR THE ANSWER', 'SO MUCH TEAM SPIRIT'], high: ['EVERYBODY LEANS IN'], praise: ['THE BOSS HEARD ABOUT IT'], coffee: ['4 HOURS OF LEADERSHIP'], pizza: ['FREE PIZZA. INSTANT FRIENDS.']
};
const COLOR = { task: '#2f8f6b', delegate: '#2f8f6b', review: '#2f4170', agree: '#3f63b8', printer: '#2f8f6b', walk: '#e8792e', allhands: '#7a4fa0', meeting: '#3f63b8', toilet: '#2f4170', reorg: '#7a4fa0', weekend: '#e8792e', high: '#7a4fa0', praise: '#2f8f6b', coffee: '#8a5a34', pizza: '#e8792e' };
function act(a, arg, btn) {
  if (mode !== 'play' || open_ || paused || V.spin) return false; const why = G.blocked(a);
  if (why) { Snd.fx('nope'); btn?.classList.remove('shake'); void btn?.offsetWidth; btn?.classList.add('shake'); label(why === 'cash' ? 'NOT ENOUGH MONEY' : why === 'title' ? `FROM ${TITLES[ACTIONS[a].from - 1].toUpperCase()} UP` : 'TOO SOON. TRY LATER.', '#2b2b33'); return false; }
  if (a === 'promo') { ladder(); return true; } if (a === 'training') { training(); return true; } if (a === 'it') { callIT(); return true; } if (a === 'hr') { talkHR(); return true; }
  if (a === 'gossip') { V.spin = { t: V.t, luck: G.luck(), win: Math.random() < G.luck() }; V.label = null; Snd.fx('psst'); later(.35, () => Snd.fx('spin')); return true; }
  const r = G.act(a, arg); V.fx[a] = V.t; V.say++; V.won = !!r.win; floatIt(r.e);
  if (SAID[a]) { let x = SAID[a][V.say % SAID[a].length]; if (a === 'walk' && LOOKS[G.av.id].lash) x = x.replace(' HE ', ' SHE '); if (a === 'task' && r.again) x = 'SAME TASK AGAIN: HALF THE POINTS'; label(x, COLOR[a]); }
  Snd.fx({ task: 'done', delegate: 'yes', review: 'stamp', laugh: 'haha', agree: 'yes', raise: r.win ? 'cash' : 'no', printer: 'print', walk: 'run', allhands: 'condemn', meeting: 'stamp', toilet: 'flush', reorg: 'drum', weekend: 'yes', high: 'psst', praise: 'yes', coffee: 'dinner', pizza: 'win', feedback: 'womp' }[a]);
  if (a === 'feedback') later(1.6, () => pop({ title: 'A horrible idea', text: 'Giving feedback to your boss is a horrible idea.\nYour boss thanked you for your courage.\nThen wrote down your name.', ch: boss().ch, mood: 'teeth', bg: '#d9483b', body: () => chips(r.e), a: [['NEVER AGAIN', () => {}, 'gr']] }));
  if (a === 'review') { const m = r.e.m; later(1.7, () => first('rev', 'Performance review', m > 0 ? 'You manage very well.\nNobody could say what.' : 'You need to grow.\nNobody could say where.', boss().ch, 'flat', 0)); }
  refresh(); return true;
}
function gossipDone() {
  const win = V.spin.win; V.spin = null; const r = G.act('gossip', win); if (!r) return; V.fx.gossip = V.t; V.won = win; floatIt(r.e); Snd.fx(win ? 'win' : 'womp');
  label(win ? pick(['EVERYBODY LOVES IT!', 'IT WAS EVEN TRUE!', 'YOU ARE SO WELL INFORMED!']) : pick(['IT WAS ABOUT THE PERSON BEHIND YOU', 'THAT WAS THE BOSS\'S WIFE', 'IT CAME BACK. ABOUT YOU.']), win ? '#2f8f6b' : '#d9483b'); refresh();
}
/* the ladder: the only place where the titles are shown */
function ladder() {
  const full = G.n >= 100, wild = full && G.isUnder, top = G.L >= TITLES.length;
  const list = () => { const ol = el('ol', { id: 'lad', tabIndex: 0 }, ...TITLES.map((t, i) => el('li', { className: i === G.L - 1 ? 'me' : i === G.L ? 'nx' : '' }, el('i', { textContent: i + 1 }), t + (i === G.L - 1 ? ' (you)' : '')))); requestAnimationFrame(() => { const m = ol.children[G.L - 1]; ol.scrollTop = m.offsetTop - ol.offsetTop - ol.clientHeight * .35; }); return ol; };
  pop({ list: 1, title: 'The career ladder', text: top ? 'There is nothing above you.\nOnly Mr. Business McBusy.' : wild ? 'Your network is full, but your team runs itself.\nFirst get management above the white line.' : full ? 'Your network is full. It is time.' : `Your network is at ${Math.floor(G.n)} of 100.\nIt must be full. Nothing else matters.`, body: list,
    a: top || wild ? [['CLOSE', () => {}, 'gr']] : [[full ? 'ASK FOR THE PROMOTION' : 'ASK ANYWAY', ask, full ? 'gr' : ''], ['Not now', () => {}, 'plain']] });
}
function ask() {
  const r = G.act('promo'); if (!r) return; V.label = null;
  if (!r.win) { V.fx.refused = V.t; floatIt(r.e); Snd.fx('no'); return; }
  V.fx.promo = V.t; floatIt({ n: RULES.keep - 100 }); Snd.fx('win'); label(G.title.toUpperCase() + '!', '#2f8f6b'); const n = G.L;
  const more = { 4: 'You have a team now: keep management above the white line, or you lose the title.', 5: 'You can delegate now: there is a new icon on your computer.', 8: 'You can reorganize people now: new button in the office.', [TITLES.length]: 'He is the chair of the board. If you are on his list, you can leave with a golden parachute.' }[n] || 'The work is the same.';
  later(2.3, () => { const B = boss(); pop({ title: 'You got promoted!', text: `New title: ${G.title}.\nNew boss: ${B.n}.\n${more}`, ch: B.ch, mood: 'grin', pose: 'present', bg: '#58b368', a: [['THANK YOU', () => {}, 'gr']] }); });
  refresh();
}
/* ---------- pop ups: they stop the clock */
function pop(o) { queue.push(o); if (!open_) next(); }
function first(k, title, text, ch, mood, delay = 1.5, more = {}) { if (seen[k]) return; seen[k] = 1; const go = () => pop({ title, text, ch, mood, ...more }); delay ? later(delay, go) : go(); }
function next() {
  open_ = queue.shift() || null; const P = $('#pop'); P.hidden = !open_; if (!open_) return; const o = open_; $('#ptitle').textContent = o.title; $('#ptext').textContent = o.text || ''; $('#ptext').hidden = !o.text; $('#card').className = o.list ? 'slim list' : o.sup && !o.draw ? 'slim' : o.step !== undefined ? 'step' : ''; $('#card .hd').classList.toggle('pic', !!o.draw); $('#px').hidden = !o.sup; $('#by').hidden = o.own !== 'support'; $('#ptag').hidden = !o.tag; $('#ptag').textContent = o.tag || ''; $('#pbody').replaceChildren(...(o.body ? [o.body()] : [])); if (o.code) $('#pbody').append(el('code', { textContent: o.code }));
  const bt = $('#card .bt'); bt.replaceChildren(...(o.a || [['OK', () => {}, 'gr']]).map(([x, f, c, e, note, off]) => { const b = el('button', { textContent: x, className: c || '', disabled: !!off }); if (note) b.append(el('small', { textContent: note })); if (e) b.append(chips(e)); b.style.background = { gr: 'var(--green)', bl: '#3f63b8', y: 'var(--yellow)', vi: 'var(--violet)' }[c] || 'var(--red)'; if (c === 'y') b.style.color = 'var(--ink)'; if (c === 'plain') b.className = 'plain', b.style.background = 'none'; b.onclick = () => { if (open_ !== o) return; Snd.start(); Snd.fx('tap'); if (o.keep && f() !== 'close') return; if (o.keep) return close(); open_ = null; f(b); if (!open_) next(); refresh(); if (mode === 'play' && G.dead) finish(); }; return b; }));
  const c = $('#card'); c.style.animation = 'none'; fit(); c.style.animation = ''; if (mode === 'play') Snd.fx(o.sfx || 'pop'); c.scrollTop = 0; face2(0); bt.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
const fit = () => { const c = $('#card'); c.classList.remove('tight', 'tiny'); for (const k of ['tight', 'tiny']) if (c.scrollHeight > c.clientHeight + 1) c.classList.add(k); }; // a pop up that does not fit gets smaller
addEventListener('resize', () => { if (open_) fit(); });
function face2(t) { // the picture in the pop up
  if (!open_) return; const x = $('#pcv').getContext('2d'), g = new Pen(x), o = open_, bg = o.bg || '#8fd0ea'; x.setTransform(1, 0, 0, 1, 0, 0); if (o.draw) { x.save(); o.draw(g, t); x.restore(); return; }
  x.fillStyle = bg; x.fillRect(0, 0, 708, 280); x.save(); x.scale(.5, .5); burstSmallAt(g, t, lt(bg, .22)); x.restore(); const c = o.ch || me();
  char(g, c, 344, 640 + ((c.leg ?? 150) - 150 + (c.th ?? 185) - 185) * 1.16 + (c.hat ? 50 : 0), { s: 1.16, t, noleg: true, g: o.pose || 'chest', mood: o.mood || 'smile', talk: t < 1.6 ? Math.max(0, .5 + .5 * Math.sin(t * 18)) : 0, ang: o.mood === 'teeth' ? 1 : 0, brow: .3, sweat: o.mood === 'wavy' ? 1 : 0 });
  if (o.logo) { sign(g, 572, 64, 40, .05, back(t / .35)); }
}
/* ---------- one month */
const face = w => w === 'boss' ? boss().ch : STAFF[w].ch;
function month() {
  const news = G.tick(); if (G.perk) floatIt(G.perk);
  for (const e of news) {
    if (e.complaint) { floatIt(e.complaint); pop({ title: 'Your boss noticed', text: pick(['Your work is too low.\nNobody uses it, but somebody counts it.', 'You have delivered nothing for months.\nIt took them months to find out.']), ch: boss().ch, mood: 'teeth', bg: '#d9483b', sfx: 'womp', body: () => chips(e.complaint) }); }
    if (e.warn) pop({ title: 'Who is in charge here?', text: 'Your team has started to ask.\nNo promotions below the white line, and soon you lose your title. There is a training on your computer.', ch: STAFF[2].ch, mood: 'flat', bg: '#ffb35a', sfx: 'womp' });
    if (e.drop) pop({ title: 'You lost a title', text: `Your team was managing itself, and better.\nYou are ${e.drop.to} again.`, ch: STAFF[7].ch, mood: 'smile', bg: '#d9483b', sfx: 'womp', body: () => chips({ i: -5 }) });
    if (e.stuck) { floatIt({ i: -6 }); const S = [['You should do something', 'You have had the same title for too long.\nPeople think you like it here.'], ['Still the same title?', 'Your mother asked.\nThe company asked too.'], ['You are part of the furniture', 'Facilities put a sticker on you.\nIt has a number.']][Math.min(2, e.stuck - 1)]; pop({ title: S[0], text: S[1], ch: e.stuck === 3 ? STAFF[5].ch : boss().ch, mood: 'flat', bg: '#ffb35a', sfx: 'womp', body: () => chips({ i: -6 }) }); }
    if (e.idle) { floatIt({ i: -6 }); pop({ title: 'Are you still there?', text: 'You have not moved for months.\nThe lights went off. They have a sensor.', ch: STAFF[5].ch, mood: 'flat', bg: '#ffb35a', sfx: 'womp', body: () => chips({ i: -6 }) }); }
    if (e.gift) pop(e.gift === 5 ? { title: '5 years! You get a mug', text: 'It has your name on it.\nAlmost.', draw: PICS.mug, sfx: 'win' } : e.gift === 10 ? { title: '10 years! You get a pen', text: 'It is a very good pen.\nIt does not write.', draw: PICS.pen, sfx: 'win' } : { title: '20 years! There is cake', text: 'It was for somebody else.\nYou may have the corner.', ch: STAFF[7].ch, mood: 'grin', bg: '#ffd21f', sfx: 'win' });
    if (e.gift === 20) coffee();
    if (e.retire) pop({ title: 'You can retire!', text: `The retirement age has just moved to year ${e.retire + 10}.\nThe cake has been canceled.`, ch: STAFF[7].ch, mood: 'smile', bg: '#7a4fa0', sfx: 'womp' });
    if ('ask' in e) { const A = ASKS[e.ask], S = STAFF[A.who], y = G.askEff(true), n = G.askEff(false); pop({ tag: 'A SMALL FAVOR', title: 'Can you take on more work?', text: `${A.x}\n${S.n}.`, ch: S.ch, mood: 'grin', pose: 'hold', bg: '#8fd0ea', a: [['Of course!', () => floatIt(G.answer(y)), '', y], ['Sorry, I am full', () => floatIt(G.answer(n)), 'bl', n]] }); }
    if ('event' in e) { const E = EVENTS[e.event]; pop({ tag: 'SITUATION', title: E.t, text: E.x.replace('Dear player', 'Dear ' + V_NAME()), ch: face(E.who), mood: 'flat', bg: '#ffb35a', a: ['a', 'b'].map((s, i) => [E[s][0], () => { floatIt(G.answer(E[s][1])); if (E[s][2] === 'star' && !G.star) badge(); }, i ? 'bl' : '', E[s][1]]) }); }
    if (e.offer) headhunter(e.offer);
    if (e.password) password();
    if (e.list) restructuring(e);
  }
  if (!G.dead) {
    if (G.canRise) first('full', 'You can ask for a promotion!', 'Your network is full: everybody knows you.\nEvery time it is full, your boss can promote you.\nNothing else matters.', boss().ch, 'grin', 0, { bg: '#ffd21f', sfx: 'win', a: [['GO TO MY BOSS', () => { tab = 'boss'; V.work = null; V.label = null; Snd.music('boss'); panel(); }, 'gr'], ['Later', () => {}, 'plain']] });
    rich();
    if (G.left === 6 && G.nr === 1) first('soon', 'It smells like a restructuring', 'Six months left. A good image keeps you off the list.\nImage, network or money can still save you.', STAFF[4].ch, 'grin', 0);
    if (G.w > 80 && G.mo > 44) first('work', 'You work too well', 'Now everybody will ask you for more.\nNobody gets promoted for this.', STAFF[3].ch, 'grin', 0);
    if (G.m < line(G.L) && G.L > 3 && G.mo > RULES.calm) first('line', 'Below the white line', 'Your management is too low for your title.\nTake a training at your desk, hold meetings, drink coffee.', STAFF[7].ch, 'smile', 0, { bg: '#ffb35a' });
  }
  refresh();
}
/* ---------- the password: a small labyrinth, to prove that you are not a robot */
function closeWith(f) { open_ = null; f(); if (!open_) next(); refresh(); if (mode === 'play' && G.dead) finish(); }
function labyrinth(done) {
  const X = 8, Y = 6, C = 44, P = 7, cv = el('canvas', { width: (X * C + 2 * P) * 2, height: (Y * C + 2 * P) * 2, id: 'maze', tabIndex: 0 }), g = new Pen(cv.getContext('2d')), open = {}, seen = { '0,0': 1 }, st = [[0, 0]], key = (a, b) => a[0] + a[1] * 99 < b[0] + b[1] * 99 ? a + '|' + b : b + '|' + a;
  while (st.length) { const c = st[st.length - 1], n = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(d => [c[0] + d[0], c[1] + d[1]]).filter(q => q[0] >= 0 && q[1] >= 0 && q[0] < X && q[1] < Y && !seen[q]); if (!n.length) { st.pop(); continue; } const q = pick(n); seen[q] = 1; open[key(c, q)] = 1; st.push(q); }
  let me_ = [0, 0], trail = [[0, 0]], over = false; const mid = c => [P + c[0] * C + C / 2, P + c[1] * C + C / 2], face = document.createElement('canvas'); face.width = face.height = 80; head(new Pen(face.getContext('2d')), me(), 40, 46, .3, { t: 1, mood: 'smile', g: 'down' });
  const draw = () => {
    g.c.setTransform(2, 0, 0, 2, 0, 0); g.rect(0, 0, 999, 999, '#ffffff'); const e = mid([X - 1, Y - 1]); g.rect(e[0] - C / 2, e[1] - C / 2, C, C, '#bfe8c8'); if (trail.length > 1) g.ln(trail.map(mid), '#ffd21f', 11);
    g.at(e[0], e[1], .3); g.rr(-40, -6, 80, 60, 10, '#58b368', 12); g.ln([[-24, -6], [-24, -34], [0, -54], [24, -34], [24, -20]], INK, 13); g.rest();
    for (let x = 0; x < X; x++) for (let y = 0; y < Y; y++) { const l = P + x * C, t = P + y * C; if (x < X - 1 && !open[key([x, y], [x + 1, y])]) g.ln([[l + C, t], [l + C, t + C]], INK, 5); if (y < Y - 1 && !open[key([x, y], [x, y + 1])]) g.ln([[l, t + C], [l + C, t + C]], INK, 5); }
    g.rr(P - 1, P - 1, X * C + 2, Y * C + 2, 6, null, 6); const m = mid(me_); g.c.save(); g.c.beginPath(); g.c.arc(m[0], m[1], 16, 0, 7); g.c.clip(); g.rect(m[0] - 20, m[1] - 20, 40, 40, '#8fd0ea'); g.c.drawImage(face, m[0] - 18, m[1] - 19, 38, 38); g.c.restore(); g.ell(m[0], m[1], 16, 16, null, 3);
  };
  const step = q => { if (over || q[0] < 0 || q[1] < 0 || q[0] >= X || q[1] >= Y || !open[key(me_, q)]) return false; me_ = q; const i = trail.findIndex(c => c[0] === q[0] && c[1] === q[1]); if (i >= 0) trail.length = i + 1; else trail.push(q); Snd.fx('tick'); draw(); if (q[0] === X - 1 && q[1] === Y - 1) { over = true; Snd.fx('win'); setTimeout(done, 350); } return true; };
  const to = e => { const r = cv.getBoundingClientRect(), k = (X * C + 2 * P) / r.width, q = [Math.floor(((e.clientX - r.left) * k - P) / C), Math.floor(((e.clientY - r.top) * k - P) / C)]; for (let n = 0; n < 9; n++) { const dx = q[0] - me_[0], dy = q[1] - me_[1]; if (!dx && !dy) return; const A = [me_[0] + Math.sign(dx), me_[1]], B = [me_[0], me_[1] + Math.sign(dy)]; if (dy && !dx ? !step(B) : dx && !dy ? !step(A) : !step(Math.abs(dx) >= Math.abs(dy) ? A : B) && !step(Math.abs(dx) >= Math.abs(dy) ? B : A)) return; } }; // it follows the finger, never through a wall
  cv.onpointerdown = e => { try { cv.setPointerCapture(e.pointerId); } catch (x) {} to(e); }; cv.onpointermove = e => { if (e.buttons || e.pointerType === 'touch') to(e); };
  cv.onkeydown = e => { const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (d) { e.preventDefault(); step([me_[0] + d[0], me_[1] + d[1]]); } }; cv.solve = () => { const seen = { [me_]: null }, q = [me_]; while (q.length) { const c = q.shift(); if (c[0] === X - 1 && c[1] === Y - 1) { const p = []; let k = c; while (k) { p.unshift(k); k = seen[k]; } p.slice(1).forEach(step); return; } for (const d of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = [c[0] + d[0], c[1] + d[1]]; if (open[key(c, n)] && !(n in seen) && n[0] >= 0 && n[1] >= 0 && n[0] < X && n[1] < Y) { seen[n] = c; q.push(n); } } } };
  draw(); return cv;
}
function password() {
  V.work = null; if (tab === 'desk') panel(); const good = { w: 6, i: 4 }, bad = { w: -8, i: -4 };
  pop({ tag: 'LOCKED OUT', title: 'You forgot your password', text: 'Prove that you are not a robot.\nDrag yourself to the lock.', ch: STAFF[2].ch, mood: 'flat', bg: '#7a4fa0', sfx: 'nope', body: () => labyrinth(() => closeWith(() => { floatIt(G.answer(good)); pop({ title: 'You are human. Probably', text: pick(['Your new password needs 14 letters, 2 numbers\nand one Greek god.', 'Your new password is the old one, but sadder.', 'Your new password expires on Thursday.']), ch: STAFF[2].ch, mood: 'smile', bg: '#58b368', body: () => chips(good), a: [['BACK TO WORK', () => {}, 'gr']] }); })),
    a: [['I AM A ROBOT', () => { floatIt(G.answer(bad)); pop({ title: 'Thank you for your honesty', text: 'Robots get a new password too.\nThey also get less respect.', ch: STAFF[2].ch, mood: 'flat', bg: '#ffb35a', sfx: 'womp', body: () => chips(bad) }); }, 'plain']] });
}
/* ---------- management training: two or three slides of terrible advice */
let slides = [];
function training() {
  const r = G.act('training'); if (!r) return; const n = Math.random() < .5 ? 2 : 3, L = []; for (let i = 0; i < n; i++) { if (!slides.length) slides = TRAINING.map((_, k) => k).filter(k => !L.includes(k)).sort(() => Math.random() - .5); L.push(slides.pop()); }
  Snd.fx('yes'); L.forEach((k, i) => { const T = TRAINING[k], end = i === n - 1; pop({ title: T.t, text: T.x, draw: T.d, a: [[end ? pick(['I AM A LEADER NOW', 'I FEEL SO INSPIRED', 'GIVE ME A TEAM']) : 'NEXT SLIDE', () => { if (end) { floatIt(r.e); Snd.fx('win'); label('CERTIFIED LEADER!', '#7a4fa0'); } }, end ? 'gr' : 'bl', 0, `Slide ${i + 1} of ${n}`]] }); });
}
/* ---------- IT */
let calls = 0;
function callIT() {
  const f = !calls++, A = [['good', f ? ITCALL.good[0] : pick(ITCALL.good), 'gr'], ['soso', f ? ITCALL.soso[0] : pick(ITCALL.soso), 'bl'], ['bad', f ? ITCALL.bad[0] : pick(ITCALL.bad), 'vi']]; if (!f) A.sort(() => Math.random() - .5);
  pop({ tag: 'CALLING IT', title: 'Have you tried switching it off and on again?', text: 'Kevin from IT. He has not asked what "it" is.', ch: STAFF[2].ch, mood: 'flat', pose: 'phone', bg: '#8fd0ea', sfx: 'mail', a: A.map(([k, x, c]) => [x.toUpperCase(), () => { const r = G.act('it', k); if (!r) return; floatIt(r.e); pop({ title: { good: 'Problem solved', soso: 'Please hold', bad: 'Oh no' }[k], text: pick(ITCALL.after[k]), ch: STAFF[2].ch, mood: { good: 'smile', soso: 'flat', bad: 'teeth' }[k], pose: 'phone', bg: { good: '#58b368', soso: '#ffb35a', bad: '#d9483b' }[k], sfx: { good: 'win', soso: 'pop', bad: 'womp' }[k], body: () => chips(r.e) }); }, c]) });
}
/* ---------- the shop: tap the money or your own face */
const LONG = { w: 'Work', i: 'Image', n: 'Network', m: 'Mgmt' };
/* each thing in its small picture: size, height of its feet, shift */
const SHOT = { lamp: [.66, 122], cup: [.62, 122], watch: [.66, 122], raccoon: [.4, 118, -6], golf: [.34, 122, -6], diary: [.78, 123], pen: [.78, 124], card: [.74, 104], teeth: [.76, 122], chain: [.66, 123] };
const reach = () => ITEMS.filter(t => !G.items.includes(t.id) && t.p <= G.cash), saw = () => { G.saw = Math.max(0, ...reach().map(t => t.p)); }; // the BUY! tag comes back when something new is in reach
function rich() { // the first time there is money for something
  if (G.told || G.mo < 4 || !reach().length) return; G.told = 1;
  pop({ tag: 'YOU HAVE MONEY', title: 'You can buy something!', text: `You have ${euro(G.cash)}.\nIt will not make you happy, but people will see it.\nTap your money any time to open the shop.`, sfx: 'cash', a: [['GO SHOPPING', () => shop(), 'gr'], ['Later', () => {}, 'plain']],
    draw: (g, t) => { g.rect(0, 0, 708, 280, '#58b368'); g.at(0, 0, .5); burstSmallAt(g, t, '#6fc47e'); [['cup', 190, 1.35], ['lamp', 430, 1.5], ['watch', 690, 1.6], ['diary', 940, 1.6], ['chain', 1215, 1.5]].forEach(([id, x, k], i) => THINGS[id](g, x, 500 - Math.abs(Math.sin(t * 3 + i * .9)) * 26, k, t)); g.rest(); } });
}
function shop() {
  if (mode !== 'play' || open_ || paused || V.spin) return; if (reach().length) G.told = 1; saw(); Snd.start(); Snd.fx('tap'); const had = G.items.length;
  const wallet = () => `You have ${euro(G.cash)}. One of each.\nThey work every ${RULES.itemMonths} months, for life.`;
  const box = el('div', { id: 'shop', tabIndex: 0 }), mine = t => G.items.includes(t.id), draw = () => box.replaceChildren(...[...ITEMS].sort((a, b) => mine(a) - mine(b)).map(t => {
    const own = mine(t), c = el('canvas', { width: 132, height: 132 }), g = new Pen(c.getContext('2d')), [k, y, x = 0] = SHOT[t.id]; g.ell(66, 66, 62, 62, '#d8e4f8', 0); THINGS[t.id](g, 66 + x, y, k, 1);
    const b = el('button', { className: own ? 'own' : 'gr', disabled: own || G.cash < t.p, textContent: own ? 'YOURS' : fmt(t.p) + ' €' }); b.setAttribute('aria-label', own ? t.n + ', yours' : `Buy ${t.n} for ${t.p} euros`);
    b.onclick = () => { if (!G.buy(t.id)) return; V.fx['buy' + t.id] = V.t + .2; Snd.fx('cash'); floatIt({ cash: -t.p }); saw(); const y = box.scrollTop; draw(); box.scrollTop = y; $('#ptext').textContent = wallet(); refresh(); };
    return el('div', { className: own ? 'own' : '' }, c, el('span', {}, el('b', { textContent: t.n }), el('i', { textContent: t.x }), el('u', {}, ...Object.entries(t.eff).map(([k, v]) => el('em', { className: v > 0 ? 'up' : 'dn', textContent: `${LONG[k]} ${v > 0 ? '▲' : '▼'}${Math.abs(v)}` })))), b);
  }));
  draw(); pop({ list: 1, title: 'Treat yourself', text: wallet(), body: () => box, a: [['BACK TO WORK', () => { if (G.items.length > had) label('EVERYBODY NOTICED', '#7a4fa0'); }, 'gr']] });
}
/* ---------- Human Resources */
const grace = () => STAFF[7].ch;
function badge() { G.star = true; pop({ title: 'You are an inclusivity champion', text: 'HR gives you a star. Wear it at all times.\nIt does nothing.', draw: PICS.star, sfx: 'win', a: [['I FEEL INCLUDED', () => {}, 'gr']] }); }
function talkHR() {
  pop({ tag: 'HR', title: 'How can we help the company?', text: 'Everything you say is confidential.\nGrace is typing.', ch: grace(), mood: 'grin', pose: 'present', bg: '#ffd98a', sfx: 'mail', a: [
    ['COMPLAIN ABOUT WORK', () => complain(), '', null, G.nags ? 'Again? They kept your last one.' : 'They are here to listen.'],
    ['BECOME AN INCLUSIVITY CHAMPION', () => { if (G.act('hr', 'champion')) badge(); }, 'vi', null, G.star ? 'You already have the star.' : 'There is a star in it.', G.star],
    ['TRAIN ME AS A SENIOR MANAGER', () => exam(), 'bl', null, 'There is a test. Few people pass.'],
    ['TAKE AN INNOVATION COURSE', () => course(), 'or', null, 'It is about animals.'],
    ['Never mind', () => {}, 'plain']] });
}
function complain() {
  const r = G.act('hr', 'complain'); if (!r) return; floatIt(r.e);
  pop(r.marked ? { title: 'HR remembers you', text: `This is your complaint number ${G.nags}.\nYour name is now on a short list. In pen.`, ch: grace(), mood: 'flat', bg: '#d9483b', sfx: 'womp', body: () => { const c = chips(r.e); c.append(el('span', {}, 'Layoff risk ', el('i', { className: 'dn', textContent: `${G.risk()}%` }))); return c; }, a: [['I LOVE IT HERE', () => {}, 'gr']] }
    : { title: 'Thank you for your honesty', text: 'HR told your boss, your team and the canteen.\nPlease never do this again.', ch: grace(), mood: 'grin', bg: '#d9483b', sfx: 'womp', body: () => chips(r.e), a: [['NEVER AGAIN', () => {}, 'gr']] });
}
/* put every piece in its hole. The same puzzle for shapes and for animals */
function puzzle(list, done) {
  const n = list.length, w = 88 * n + 8, h = 214, all = [...list.keys()], mixd = a => { const o = [...a]; do o.sort(() => Math.random() - .5); while (o.every((x, i) => x === a[i])); return o; };
  const holes = mixd(all), start = mixd(holes), cv = el('canvas', { id: 'puzzle', width: w * 2, height: h * 2, tabIndex: 0 }), g = new Pen(cv.getContext('2d')), hx = k => 48 + holes.indexOf(k) * 88, sx = k => 48 + start.indexOf(k) * 88, at = all.map(k => [sx(k), 162]), ok = all.map(() => false); let drag = null, over = false;
  const dark = list.map(d => { const c = document.createElement('canvas'); c.width = c.height = 168; const x = c.getContext('2d'), q = new Pen(x); q.at(84, 84, 2); d(q); q.rest(); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#4a2e1e'; x.fillRect(0, 0, 168, 168); return c; });
  const top = k => drag && drag[0] === k ? 1 : 0, draw = () => {
    g.c.setTransform(2, 0, 0, 2, 0, 0); g.c.clearRect(0, 0, w, h); g.rr(3, 3, w - 6, 98, 14, '#d8a86a', 5); all.forEach(k => g.c.drawImage(dark[k], hx(k) - 42, 10, 84, 84));
    [...all].sort((a, b) => top(a) - top(b)).forEach(k => { g.at(at[k][0], at[k][1], top(k) ? 1.12 : 1); list[k](g); g.rest(); });
  };
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * w / r.width, (e.clientY - r.top) * h / r.height]; };
  const put = (k, to) => { if (to === k) { ok[k] = true; at[k] = [hx(k), 52]; Snd.fx('stamp'); if (ok.every(Boolean) && !over) { over = true; Snd.fx('win'); setTimeout(done, 550); } } else { if (to >= 0) Snd.fx('nope'); at[k] = [sx(k), 162]; } draw(); };
  cv.onpointerdown = e => { const p = pos(e), k = at.findIndex((q, i) => !ok[i] && Math.hypot(q[0] - p[0], q[1] - p[1]) < 46); if (k < 0) return; try { cv.setPointerCapture(e.pointerId); } catch (x) {} drag = [k, at[k][0] - p[0], at[k][1] - p[1]]; Snd.fx('tick'); draw(); };
  cv.onpointermove = e => { if (!drag) return; const p = pos(e); at[drag[0]] = [cl((p[0] + drag[1]) / w) * w, cl((p[1] + drag[2]) / h) * h]; draw(); };
  cv.onpointerup = cv.onpointercancel = () => { if (!drag) return; const k = drag[0], q = at[k]; drag = null; put(k, q[1] < 118 ? all.findIndex(i => !ok[i] && Math.abs(hx(i) - q[0]) < 44) : -1); };
  cv.onkeydown = e => { const i = +e.key - 1, k = all.find(j => !ok[j]); if (i >= 0 && i < n && k !== undefined) { e.preventDefault(); e.stopPropagation(); put(k, holes[i]); } }; // keyboard: the number of the hole for the first loose piece
  cv.solve = () => all.forEach(k => ok[k] || put(k, k)); draw(); return cv;
}
const SHAPES = [g => g.ell(0, 0, 30, 30, '#d9483b', 5), g => g.rr(-28, -28, 56, 56, 5, '#3f8fd0', 5), g => g.poly([[0, -32], [33, 27], [-33, 27]], '#58b368', 5), g => g.star(0, 2, 36, '#ffd21f', 5)];
const ANIMALS = [
  g => { g.poly([[-20, 2], [-40, -16], [-38, 20]], '#e8792e', 4); g.blob([[-28, 4], [-12, -16], [16, -16], [34, 2], [16, 18], [-12, 18]], '#e8792e', 4); g.ell(20, -3, 3.5, 4, INK, 0); g.ln([[4, -12], [0, 2], [4, 14]], INK, 3, true); },
  g => { g.ell(-13, -25, 7, 16, '#d8d4dc', 4); g.ell(9, -25, 7, 16, '#d8d4dc', 4); g.ell(-2, 20, 24, 18, '#d8d4dc', 4); g.ell(-2, -4, 20, 18, '#d8d4dc', 4); g.ell(-9, -6, 3, 4, INK, 0); g.ell(6, -6, 3, 4, INK, 0); g.ell(-2, 2, 3.5, 2.5, '#ff9ab8', 0); g.ell(25, 23, 7, 7, '#ffffff', 3.5); },
  g => { g.rr(-26, 8, 13, 26, 4, '#8fa8c4', 4); g.rr(4, 8, 13, 26, 4, '#8fa8c4', 4); g.ell(-6, 0, 29, 21, '#8fa8c4', 4); g.ln([[26, -6], [37, 8], [33, 28]], INK, 14, true); g.ln([[26, -6], [37, 8], [33, 28]], '#8fa8c4', 7, true); g.ell(20, -13, 17, 16, '#8fa8c4', 4); g.ell(8, -13, 10, 14, '#a8bed6', 4); g.ell(26, -16, 3, 3.5, INK, 0); }
];
function exam() {
  pop({ tag: 'FINAL EXAM', title: 'The senior manager test', text: 'Put every shape in its hole.\nYou have 4 hours. No internet.', ch: grace(), mood: 'flat', bg: '#3f63b8', body: () => puzzle(SHAPES, () => closeWith(() => { const r = G.act('hr', 'senior'); if (!r) return; floatIt(r.e); pop({ title: 'You passed the hardest test', text: 'HR declares you ready. For what, they will tell you.\nEverybody saw you play with blocks.', draw: PICS.cert, sfx: 'win', body: () => chips(r.e), a: [['HANG IT ON THE WALL', () => {}, 'gr']] }); })), a: [['THIS IS TOO HARD', () => {}, 'plain']] });
}
function course() {
  pop({ tag: 'INNOVATION COURSE', title: 'Think outside the box', text: 'Then put every animal back in its shape.', ch: STAFF[4].ch, mood: 'grin', pose: 'present', bg: '#58b368', body: () => puzzle(ANIMALS, () => closeWith(() => { const r = G.act('hr', 'innovation'); if (!r) return; floatIt(r.e); pop({ title: 'You are innovative now', text: 'Three days, 9,000 € per animal.\nNobody noticed you were gone.', ch: me(), mood: 'grin', pose: 'cheer', bg: '#58b368', sfx: 'win', body: () => chips(r.e), a: [['DISRUPT SOMETHING', () => {}, 'gr']] }); })), a: [['I PREFER THE BOX', () => {}, 'plain']] });
}
/* ---------- a phone call for new directors and new CEOs */
function headhunter(n) {
  pop({ tag: 'PHONE CALL', title: n > 1 ? 'Another headhunter calls' : 'A headhunter calls', text: n > 1 ? 'A CEO job. A real one, without "interim".\nHe needs an answer now, and your bank details.' : 'Director at a bigger company. Double the pay.\nHe needs an answer now, and your bank details.', draw: PICS.phone, sfx: 'mail', a: [
    ['NO, IT IS A FAMILY HERE', () => { floatIt(G.answer({ i: 3 })); label('LOYAL. FOR NOW.', '#2f8f6b'); }, 'gr'],
    ['YES!', () => { const e = { cash: -RULES.scam }; floatIt(G.answer(e)); pop({ title: 'It was a scam', text: n > 1 ? 'There was no job. Again.\nHe remembered you from last time.' : 'There was no job. There was no company.\nThere was only your bank account.', ch: me(), mood: 'wavy', bg: '#d9483b', sfx: 'womp', body: () => chips(e), a: [['TELL NOBODY', () => {}, 'gr']] }); }, '']] });
}
/* ---------- every 3 years */
function restructuring(e) {
  const B = boss(), n = 20 + Math.floor(Math.random() * 9) * 10; V.work = null;
  pop({ tag: 'RESTRUCTURING', title: 'An email from HR', text: 'Subject: exciting changes.\n' + `The chance that it is about you: ${e.p}%.` + (e.list === 'first' ? '\nHR is still looking for your file.' : ''), draw: PICS.mail, sfx: 'mail', a: [['OPEN IT', () => {
    if (e.list === 'first') return pop({ title: 'Nobody knew you worked here', text: `${n} people have to go.\nYou were not on the list. You were not on any list.\nNow you are: look at your risk.`, ch: STAFF[7].ch, mood: 'smile', bg: '#58b368', sfx: 'win', a: [['GOOD', () => {}, 'gr']] });
    if (e.list === 'safe') return pop({ title: 'You are safe!', text: pick([`${n} people are gone.\nTheir work is now yours. Congratulations.`, `${n} people are gone.\nThe consultants stay.`, 'Steve is gone.\nNobody had met Steve.', `${n} people are gone.\nThe rest of you get a webinar about change.`]), ch: STAFF[7].ch, mood: 'grin', bg: '#58b368', sfx: 'win', a: [['BACK TO WORK', () => {}, 'gr']] });
    if (e.list === 'uncle') return pop({ title: 'Your name was crossed out', text: 'You were on the list.\nThen your uncle had lunch with somebody.\nThis works once.', ch: me(), mood: 'grin', bg: '#ffd21f', sfx: 'win', a: [['THANK YOU, UNCLE', () => {}, 'gr']] });
    onTheList();
  }, '']] });
}
function onTheList() {
  const B = boss(), O = G.outs(), some = O.some(o => o[1]), T = {
    demote: ['TAKE A DEMOTION', `${G.L === TITLES.length ? 'Back to First Among Managers' : 'All the way back to intern'}. ${G.badges} left.`, 'bl'], favor: [B.f ? 'SEXUAL FAVOR' : 'GIVE YOUR BOSS A BLOWJOB', 'You lose all image and all network.', 'vi'], bribe: ['BRIBE YOUR BOSS', 'You lose all money and all image.', 'gr'], parachute: ['GOLDEN PARACHUTE', 'You leave. Your money doubles.', 'y'] };
  pop({ title: some ? 'You are on the list' : 'You are on the list. Nobody can help', text: some ? 'Your boss is very sorry.\nIs there anything you could do?' : 'No image, no friends, no luck.', draw: (g, t) => PICS.list(g, t), sfx: 'womp',
    a: [...O.map(([id, ok, why]) => [T[id][0], () => out(id), T[id][2], null, ok ? T[id][1] : why, !ok]), ...(some ? [] : [['TAKE THE BOX', () => out('none'), '']])] });
}
function out(id) {
  const B = boss(), e = G.resolve(id); if (!e) return; floatIt(e);
  if (id === 'favor') pop({ title: 'You still work here', text: `The door closes. The blinds drop.\nEleven minutes later, ${B.n} takes your name off the list.`, draw: PICS.door, sfx: 'door', body: () => chips(e), a: [['WE NEVER TALK ABOUT IT', () => {}, 'gr']] });
  if (id === 'bribe') pop({ title: 'The envelope is gone', text: `So is your name on the list.\n${B.n} has a new boat. It is called Integrity.`, draw: PICS.envelope, sfx: 'cash', body: () => chips(e), a: [['WORTH IT', () => {}, 'gr']] });
  if (id === 'demote' && G.chair) pop({ title: 'First Among Managers, again', text: 'Your new office is a cupboard.\nYou still report to Mr. Business McBusy, chair of the board.', ch: boss().ch, mood: 'grin', pose: 'present', bg: '#ffb35a', sfx: 'womp', a: [['HAPPY TO BE HERE', () => {}, 'gr']] });
  else if (id === 'demote') pop({ title: 'Welcome, new intern!', text: 'HR takes your photo for the badge.\nYou trained the photographer.', ch: STAFF[7].ch, mood: 'grin', pose: 'present', bg: '#ffb35a', sfx: 'womp', a: [['HAPPY TO BE HERE', () => {}, 'gr']] });
}
/* ---------- the end */
function finish() {
  if (mode !== 'play' || open_) return; mode = 'end'; V.end = V.t; V.label = null; V.work = V.spin = null; queue = []; const recT = G.mo > best.time, recC = best.cash === null || G.cash > best.cash; if (recT) store.set('time', best.time = G.mo); if (recC) store.set('cash', best.cash = G.cash);
  $('#hud').hidden = $('#tabs').hidden = true; const gold = G.dead === 'parachute', top = TITLES[G.top - 1]; Snd.fx(gold ? 'whatever' : 'womp'); Snd.music('title');
  const txt = `I survived ${howLong(G.mo)} at BS Inc. and became ${top}. ${gold ? 'Then I left with a golden parachute.' : 'Then I got a cardboard box.'} In the bank: ${euro(G.cash)}`; result = txt + (SITE ? '. ' + SITE : '');
  const share = el('button', { className: 'bl', textContent: 'SHARE' }); share.onclick = () => shareIt(share); const w = G.ways, used = [w.demote && `${w.demote} demotion${w.demote > 1 ? 's' : ''}`, w.favor && `${w.favor} favor${w.favor > 1 ? 's' : ''}`, w.bribe && `${w.bribe} bribe${w.bribe > 1 ? 's' : ''}`].filter(Boolean).join(', ');
  const p = $('#panel'); p.className = 'end'; p.replaceChildren(el('h1', { textContent: gold ? 'YOU FAILED UPWARDS' : 'YOU HAVE BEEN LET GO' }), el('p', { className: 'msg', textContent: gold ? 'The company is worse than before. You are much better.' : pick(['We are a family. You are a cousin now.', 'Thank you for everything. We are checking what it was.', 'Your chair already belongs to Tim.']) }),
    el('div', { className: 'stats two' }, el('div', {}, el('b', { textContent: shortLong(G.mo) }), recT ? 'employed: record!' : 'employed'), el('div', {}, el('b', { textContent: short(G.cash) }), recC ? 'in the bank: record!' : 'in the bank')),
    el('p', {}, 'Highest title: ' + top, el('br'), used ? 'Survived with ' + used + '.' : 'Survived with nothing but charm.'), ranking(p => { result = txt + `. ${nth(p.me.time)} longest career and ${nth(p.me.money)} richest of ${fmt(p.total)} player${p.total === 1 ? '' : 's'}` + (SITE ? '. ' + SITE : ''); }), el('div', { className: 'g2 go' }, el('button', { className: 'gr big', textContent: 'APPLY AGAIN', onclick: () => { Snd.fx('tap'); choose(); } }), share));
  p.scrollTop = 0; size(); say('Game over. ' + p.querySelector('.msg').textContent);
}
/* ---------- ranking of all players. The server is in functions/api/ranking.js. No server, no ranking: the game goes on */
let run = null, pid = '';
try { pid = localStorage.getItem('corporateland.player') || ''; } catch (e) {}
if (!/^[0-9a-f]{32}$/.test(pid)) { pid = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('corporateland.player', pid); } catch (e) {} }
const api = async o => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000); try { return await (await fetch('api/ranking', { method: 'POST', body: JSON.stringify({ pid, ...o }), signal: stop.signal })).json(); } catch (e) { return null; } finally { clearTimeout(t); } };
const enter = () => run = api({ do: 'start' }).then(r => r && r.run || null);
const nth = n => fmt(n) + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const row_ = by => r => el('li', { className: r.me ? 'me' : '' }, el('i', { textContent: r.place }), el('span', {}, r.name + ' ', el('small', { textContent: TITLES[r.top - 1] })), el('b', { textContent: by === 'time' ? shortLong(r.months) : short(r.cash) }));
const tabs2 = (now, sub, f) => el('div', { className: 'by' }, ...[['time', 'LONGEST CAREER'], ['money', 'RICHEST']].map(([k, n]) => { const b = el('button', { onclick: () => { Snd.fx('tap'); f(k); } }, n, ...(sub ? [el('small', { textContent: sub(k) })] : [])); b.setAttribute('aria-pressed', k === now); return b; }));
const close = () => { open_ = null; next(); };
const many = (n, w) => fmt(n) + ' ' + w + (n === 1 ? '' : 's');
const played = r => r.games ? el('p', { className: 'played', textContent: `${many(r.games, 'completed game')} by ${many(r.total, 'player')}` }) : '';
const tally2 = r => el('div', { id: 'played' }, ...[[r.games || 0, r.games === 1 ? 'completed game' : 'completed games'], [r.total, r.total === 1 ? 'player' : 'players']].map(([n, w]) => el('div', {}, el('b', { textContent: fmt(n) }), w)));
/* the button on the first screen */
async function look(b) {
  Snd.start(); Snd.fx('tap'); if (b.disabled) return; b.disabled = true; const r = await api({ do: 'list', by: 'both' }); b.disabled = false; if (mode !== 'title' || open_) return;
  if (r && r.time) everybody(r, 'time'); else pop({ title: 'The ranking is in a meeting', text: 'Try again in a moment.', ch: STAFF[7].ch, mood: 'smile' });
}
function ranking(done) {
  const box = el('div', { id: 'rank', hidden: true }), mine = run, end = { do: 'finish', months: G.mo, cash: G.cash, top: G.top, avatar: G.av.id, fate: G.dead }; run = null;
  let by = 'time';
  const show = r => { done(r); const draw = () => { const top = r[by].slice(0, 3); if (!top.some(x => x.me)) top.push({ ...(r[by].find(x => x.me) || { ...r.me, place: r.me[by] }), me: 1 });
    box.replaceChildren(tabs2(by, k => `${nth(r.me[k])} of ${fmt(r.total)}`, k => { by = k; draw(); }), el('ol', {}, ...top.map(row_(by))), played(r), el('div', { className: 'g2' }, el('button', { className: 'y', textContent: r.me.named ? 'CHANGE NAME' : 'PUT YOUR NAME', onclick: () => { Snd.fx('tap'); askName(r, show); } }), el('button', { className: 'bl', textContent: 'ALL PLAYERS', onclick: () => { Snd.fx('tap'); everybody(r, by); } }))); }; draw(); };
  if (mine) mine.then(async id => { if (!id) return; box.hidden = false; box.replaceChildren(el('p', { textContent: 'Comparing you with your colleagues...' })); const r = await api({ ...end, run: id }); if (r && r.time) show(r); else box.replaceChildren(el('p', { textContent: 'The ranking is out for lunch. Four hours.' })); });
  return box;
}
function askName(r, show) {
  const input = el('input', { maxLength: 18, value: r.me.named ? r.me.name : who === 'New Person' ? '' : who, placeholder: r.me.name, autocomplete: 'nickname', enterKeyHint: 'done', spellcheck: false }), note = el('p', { textContent: 'Every player will see it.' });
  input.setAttribute('aria-label', 'Your name'); let busy = false;
  const save = async () => { if (busy) return; busy = true; note.textContent = 'Printing your badge...'; const a = await api({ do: 'name', name: input.value }); busy = false; if (a && a.time) { Snd.fx('stamp'); show(a); close(); } else { Snd.fx('nope'); note.textContent = a && a.error === 'short' ? 'Too short. Use 2 letters or more.' : a && a.error === 'rude' ? 'HR has opened a case about that name.' : 'The server is in a meeting. Try again.'; } };
  input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') save(); };
  pop({ sup: 1, title: 'Your name', ch: STAFF[7].ch, mood: 'grin', bg: '#ffd21f', keep: 1, body: () => el('div', { id: 'badge' }, input, note), a: [['SAVE', save, 'gr'], ['Not now', () => 'close', 'plain']] }); setTimeout(() => input.focus(), 60);
}
function everybody(r, by) {
  const box = el('div'), draw = k => { const ol = el('ol', { id: 'all', tabIndex: 0 }), more = el('button', { className: 'bl', textContent: 'SHOW MORE' }); let n = 0;
    const add = l => { more.remove(); ol.append(...l.map(row_(k))); n += l.length; if (l.length && n < r.total) ol.append(more); };
    more.onclick = async () => { Snd.fx('tap'); more.textContent = 'LOADING...'; more.disabled = true; const a = await api({ do: 'list', by: k, from: n }); more.textContent = 'SHOW MORE'; more.disabled = false; if (a && a.list) add(a.list); };
    add(r[k]); box.replaceChildren(tabs2(k, null, draw), ol); };
  draw(by); pop({ sup: 1, list: 1, title: 'Best careers at BS Inc.', body: () => el('div', {}, tally2(r), box), a: [['CLOSE', () => {}, 'gr']] });
}
/* ---------- share: the phone's own menu, or a copy on a computer */
let result = '', sharing = false;
const link = SITE ? ' ' + SITE : '', shareText = () => mode === 'end' ? result : mode === 'play' && G.mo > 11 ? `I have survived ${howLong(G.mo)} at BS Inc. Current title: ${G.title}.${link}` : `Can you survive the next restructuring? Work will not help you.${link}`;
async function shareIt(b) {
  if (sharing) return; sharing = true; Snd.start(); Snd.fx('tap'); const txt = shareText(), was = paused, back = () => { if (sharing) { sharing = false; if (!open_) paused = was; } }; let done = false; paused = true; setTimeout(() => addEventListener('pointerdown', back, { once: true, capture: true }), 300); // the first touch after the menu restarts the clock, whatever the phone answers
  if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: txt }); done = true; } catch (e) { done = e.name === 'AbortError'; }
  if (!done) try { await navigator.clipboard.writeText(txt); b.textContent = 'COPIED!'; say('Copied. Paste it anywhere.'); setTimeout(() => b.textContent = 'SHARE', 2200); } catch (e) { pop({ title: 'Copy this', text: 'Press and hold to copy.', code: txt, ch: STAFF[7].ch, mood: 'grin' }); }
  back();
}
$('#share').onclick = () => shareIt($('#share b'));
/* ---------- the two windows of the black banner: Support Us and Corporatize Yourself */
function extra(o) { // over anything that is open, which comes back after
  Snd.start(); Snd.fx('tap'); if (open_ && open_.sup) { if (!open_.own || open_.own === o.own) return; open_ = null; queue.unshift(o); return next(); }
  if (open_) queue.unshift(o, open_); else queue.unshift(o); open_ = null; next();
}
/* the crypto addresses */
function wallet() {
  const box = el('div', { id: 'sup' }), draw = () => {
    const w = WALLETS[coin], copy = el('button', { className: 'y', textContent: `COPY ${w.id} ADDRESS` }), code = el('code', { textContent: w.addr });
    copy.onclick = async () => { let ok = false; try { await navigator.clipboard.writeText(w.addr); ok = true; } catch (e) { const s = getSelection(), g = document.createRange(); g.selectNodeContents(code); s.removeAllRanges(); s.addRange(g); try { ok = document.execCommand('copy'); } catch (e) {} } copy.textContent = ok ? 'COPIED! THANK YOU' : 'PRESS AND HOLD THE ADDRESS'; say(ok ? w.name + ' address copied' : ''); if (ok) Snd.fx('win'); setTimeout(() => copy.textContent = `COPY ${w.id} ADDRESS`, 2200); };
    const tabs = el('div', { className: 'coins' }, ...WALLETS.map((x, i) => { const b = el('button', { textContent: x.name }); b.setAttribute('aria-pressed', i === coin); b.onclick = () => { coin = i; Snd.fx('tap'); draw(); }; return b; }));
    const qr = el('div', { className: 'qr' }); qr.innerHTML = `<svg viewBox="-3 -3 ${w.n + 6} ${w.n + 6}" role="img" aria-label="${w.name} address as a square code" shape-rendering="crispEdges"><path fill="#fff" d="M-3-3h${w.n + 6}v${w.n + 6}h-${w.n + 6}z"/><path d="${w.qr}"/></svg>`;
    box.replaceChildren(tabs, code, copy, qr, el('small', { textContent: `${w.note}. Other coins sent here will be lost.` }));
  }; draw(); return box;
}
const away = (href, cls, text, label) => { const a = el('a', { className: 'btn ' + cls, href, target: '_blank', rel: 'noopener', textContent: text }); a.setAttribute('aria-label', label); return a; };
const small = (w, h, f) => { const c = el('canvas', { width: w, height: h }); f(new Pen(c.getContext('2d'))); return c; };
const cupPic = g => { g.ln([[42, 38], [36, 24], [44, 10]], '#c8b8a8', 6, true); g.ln([[66, 38], [60, 24], [68, 10]], '#c8b8a8', 6, true); g.rr(74, 62, 32, 38, 14, null, 15); g.rr(74, 62, 32, 38, 14, null, 6, '#d9483b'); g.rr(16, 48, 72, 74, 14, '#d9483b', 6); g.blob([[52, 104], [32, 84], [36, 70], [52, 76], [68, 70], [72, 84]], '#ffffff', 0); };
const coinPic = g => { g.ell(60, 72, 44, 44, '#ffd21f', 7); g.ell(60, 72, 31, 31, null, 4); g.txt('B', 60, 73, 46, INK); };
const buy = () => window.open(AGENDA.link, '_blank', 'noopener');
function corporatize() {
  extra({ sup: 1, own: 'agenda', keep: 1, title: 'Corporatize yourself', text: 'The Corporate Agenda, on paper.\nFor meetings about meetings.\nEvery copy supports the project.', draw: PICS.agenda, a: [AGENDA.link ? ['GET IT ON AMAZON', buy, 'y'] : ['COMING SOON ON AMAZON', () => {}, 'y', null, 'The printer needs cyan.', true], ['BACK TO WORK', () => 'close', 'gr']] });
}
let coin = 0;
/* Support Us: a short list. Crypto opens the addresses in the same window. Ko-fi shows up when KOFI has a link */
function support(view = 'list') {
  extra({ sup: 1, own: 'support', title: 'Support us', text: 'Ways to keep BS Inc. in business:', ch: LOOKS.nephew, mood: 'grin', bg: '#ffd21f', a: [['CLOSE', () => {}, 'gr']],
    body: () => {
      const line = (c, b, i, k) => el('div', { className: 'item' }, c, el('span', {}, el('b', { textContent: b }), el('i', { textContent: i })), k), get = el('button', { className: 'gr', textContent: AGENDA.link ? 'GET IT' : 'COMING SOON', disabled: !AGENDA.link, onclick: buy }), more = el('button', { className: 'gr', textContent: 'SHOW', onclick: () => { Snd.fx('tap'); show('crypto'); } });
      get.setAttribute('aria-label', AGENDA.link ? 'Get the Corporate Agenda on Amazon' : 'The Corporate Agenda is coming soon on Amazon'); more.setAttribute('aria-label', 'Show the crypto addresses');
      const box = el('div'), rows = [line(small(120, 144, g => agenda(g, 58, 66, .285, .05)), 'Corporate Agenda', 'On real paper.', get), ...(KOFI.link ? [line(small(120, 144, cupPic), 'Buy us a coffee', 'With a card.', away(KOFI.link, 'gr', 'COFFEE', 'Buy us a coffee on Ko-fi'))] : []), line(small(120, 144, coinPic), 'Donate crypto', 'Bitcoin, Ethereum or Solana.', more)];
      const show = v => { box.replaceChildren(...(v === 'crypto' ? [wallet(), el('button', { className: 'plain2', textContent: 'Other ways to support us', onclick: () => { Snd.fx('tap'); show('list'); } })] : rows)); if (box.isConnected) { fit(); $('#card').scrollTop = 0; } }; show(view); return box;
    } });
}
/* after 20 years at BS Inc. */
function coffee() {
  const crypto = () => support('crypto'), page = () => { window.open(KOFI.link, '_blank', 'noopener'); pop({ title: 'The coffee is in the other tab', text: 'The meeting about the coffee is here.', ch: STAFF[5].ch, mood: 'smile', bg: '#ffd21f', a: [['BACK TO WORK', () => {}, 'gr']] }); };
  pop({ title: 'Buy us a coffee?', text: `20 years here, and you never paid for one.\nThe machine accepts ${KOFI.link ? 'cards and crypto' : 'crypto'}.`, draw: (g, t) => { g.rect(0, 0, 708, 280, '#ffb35a'); g.at(0, 0, .5); burstSmallAt(g, t, '#ffc27a'); mug(g, 690, 490, 4.6, '#d9483b', t); g.blob([[690, 420], [630, 362], [642, 316], [690, 336], [738, 316], [750, 362]], '#ffffff', 7); g.rest(); }, sfx: 'cash',
    a: [['BUY US A COFFEE', KOFI.link ? page : crypto, 'y'], ...(KOFI.link ? [['PAY WITH CRYPTO', crypto, 'bl']] : []), ['I HAVE A THERMOS', () => {}, 'plain']] });
}
$('#by').append('Published by ', el('a', { href: PUBLISHER.link, target: '_blank', rel: 'noopener', textContent: PUBLISHER.name })); $('#support').onclick = () => support(); $('#agenda').onclick = corporatize; $('#px').onclick = () => $('#card .bt button:last-child').click();
/* ---------- guide */
const row = (draw, b, t) => { const c = el('canvas', { width: 100, height: 100 }), g = new Pen(c.getContext('2d')); draw(g, c.getContext('2d')); return el('li', {}, c, el('div', {}, el('b', { textContent: b }), t)); };
const ic = k => (g, x) => { x.translate(5, 0); ICON[k](g); }, tc = k => (g, x) => { x.scale(.84, .84); x.translate(0, 8); TABICON[k](g); }, coinIcon = g => { g.ell(50, 50, 34, 34, '#ffd21f', 6); g.txt('€', 50, 50, 46, INK, 'Nunito'); };
const GUIDE = [
  { tag: 'NEW HIRES', title: 'Welcome to BS Inc.', text: 'We are happy to have you. Watch your career:', ch: STAFF[7].ch, mood: 'grin', pose: 'present', logo: 1, body: () => el('ul', { className: 'gl' }, row(ic('n'), 'Network', 'Fill it to get promoted. Only this.'), row(ic('i'), 'Image', 'Keeps you off the list.'), row(ic('m'), 'Management', 'Drops faster as you climb.'), row(ic('w'), 'Work', 'Nobody cares, until it is empty.'), row(coinIcon, 'Bank account', 'Tap it to go shopping. Also for bribes.')) },
  { tag: 'WELCOME TO BS INC.', title: 'Your four places', ch: BOSSES[1].ch, mood: 'flat', pose: 'present', bg: '#ffb35a', body: () => el('ul', { className: 'gl' }, row(tc('desk'), 'Desk', 'Useless tasks. They take time.'), row(tc('boss'), 'Boss', 'Promotions and reviews.'), row(tc('office'), 'Office', 'Look busy. Hold meetings.'), row(tc('canteen'), 'Canteen', 'Gossip. Careers are made here.')) },
  { tag: 'WELCOME TO BS INC.', title: 'Survive as long as you can', ch: STAFF[4].ch, mood: 'grin', pose: 'fists', bg: '#d9483b', text: 'Every 3 years there is a restructuring. If you are on the list, you need a way out:', body: () => el('ul', { className: 'gl' }, row(g => { g.rr(18, 26, 64, 54, 8, '#8fd0ea', 6); g.txt('INTERN', 50, 54, 18, INK); g.ln([[50, 6], [50, 26]], INK, 6); }, 'A demotion', 'Down to intern. 3 times at most.'), row(g => { g.rr(26, 12, 48, 80, 4, '#8a5a34', 6); g.ell(64, 54, 5, 5, '#ffcf3a', 3); }, 'A favor for your boss', 'Costs all image and network. Twice.'), row(g => { note(g, 50, 40, .8, -.2); note(g, 50, 60, .8, .15); }, 'A bribe', 'Costs all money and image. Twice.')) }
];
function guide(done = 'GOT IT') { GUIDE.forEach((s, i) => pop({ ...s, step: i, a: i < 2 ? [[`NEXT (${i + 1} OF 3)`, () => {}, 'gr'], ['Skip', () => { queue = queue.filter(q => q.step === undefined); }, 'plain']] : [[done, () => {}, 'gr']] })); }
/* ---------- the computer: five useless tasks. step() runs with the clock, so pop ups stop them too */
const FILES = [['num', 'MOVE_NUMBER.xls'], ['mail', 'WRITE AN EMAIL'], ['ppt', 'FINAL_v7_FINAL.ppt'], ['pdf', 'CONVERT.pdf'], ['dot', 'STATUS.exe'], ['give', 'DELEGATE.exe']];
const LETTERS = ['Dear all,\nas discussed in the meeting about the meeting, please find attached nothing.\nKind regards', 'Hi team,\njust circling back on my email about your email.\nAny updates on the update?\nBest', 'Dear colleagues,\nI hope this email finds you before I do.\nAs per my last email: see my last email.\nWarm regards'];
const between = (a, b) => a + Math.random() * (b - a);
const WORKS = {
  num(box, done) {
    let n = 0, dir = 1, drag = null; const tile = el('button'), A = el('div', {}, 'BOX A'), Z = el('div', {}, 'BOX B'), pad = el('div', { id: 'num' }, A, Z, tile); pad.firstChild.removeAttribute('id');
    const put = () => { tile.textContent = fmt(between(10000, 99999)); tile.style.left = dir > 0 ? '25%' : '75%'; tile.style.top = between(42, 74) + '%'; A.className = dir > 0 ? '' : 'to'; Z.className = dir > 0 ? 'to' : ''; };
    const drop = () => { n++; dir = -dir; Snd.fx('stamp'); if (n > 2) { tile.textContent = 'SAVED'; tile.style.pointerEvents = 'none'; done(); } else { msg.textContent = n === 1 ? 'Very good. Now move the next one back.' : 'And one more. This one is important.'; put(); } };
    tile.onpointerdown = e => { try { tile.setPointerCapture(e.pointerId); } catch (x) {} const r = pad.getBoundingClientRect(); drag = [r, 0]; tile.classList.remove('go'); };
    tile.onpointermove = e => { if (!drag) return; const r = drag[0]; drag[1] = 1; tile.style.left = cl((e.clientX - r.left) / r.width, .12, .88) * 100 + '%'; tile.style.top = cl((e.clientY - r.top) / r.height, .2, .85) * 100 + '%'; };
    tile.onpointerup = tile.onpointercancel = () => { if (!drag) return; drag = null; const x = parseFloat(tile.style.left); tile.classList.add('go'); if (dir > 0 ? x > 52 : x < 48) drop(); else tile.style.left = dir > 0 ? '25%' : '75%'; };
    tile.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); drop(); } };
    const msg = el('p', { textContent: 'Drag the number to the other box.' }); put(); box.append(msg, pad);
  },
  mail(box, done) { // slow and correct, or fast with the elbows and full of mistakes
    const txt = LETTERS[V.say++ % LETTERS.length], body = el('span'), page = el('div', { id: 'mail' }, el('i', { textContent: 'To: everybody' }), body, el('u')), KEYS = 'asdfghjklqwertyuiopzxcvbnm'; page.style.whiteSpace = 'pre-wrap'; let n = 0, acc = 0, bad = 0, over = false, k = 0;
    const type = (q, elbows) => { for (; q > 0 && n < txt.length; q--) { const c = txt[n++], miss = elbows && /[a-z]/.test(c) && Math.random() < .36; if (miss) { bad++; body.append(el('s', { textContent: Math.random() < .3 ? c + pick([...KEYS]) : pick([...KEYS]) })); } else body.append(c); } page.scrollTop = 999; if (++k % 2 || elbows) Snd.fx('key'); if (n >= txt.length && !over) { over = true; b.replaceChildren('SENT TO 4,812 PEOPLE', el('small', { textContent: bad ? `${bad} mistake${bad > 1 ? 's' : ''}. Nobody will notice.` : 'No mistakes. Nobody will notice.' })); b.disabled = true; done(); } };
    const b = el('button', { className: 'or big' }, 'WRITE WITH YOUR ELBOWS', el('small', { textContent: 'to look more busy' })); b.onclick = () => { if (over) return; V.fx.elbow = V.t; type(9, true); Snd.fx('stamp'); }; box.append(page, b); return dt => { acc += dt * 8; const q = Math.floor(acc); if (q) { acc -= q; type(q); } };
  },
  ppt(box, done) {
    let n = 0, x = 50, want = Math.random() < .5 ? -1 : 1, busy = 0; const logo = el('b', { className: 'lf' }), s = el('div', { id: 'slide' }, logo), p = el('p'), W = ['A little to the ', 'No. A little to the ', 'Hmm. Back to the ', 'Almost. More to the ', 'One last time, to the '];
    const msg = () => { p.textContent = ''; p.append(el('b', { textContent: W[n] + (want < 0 ? 'left' : 'right') + '.' })); };
    const go = d => { if (n > 4) return; x += d * 5; logo.style.left = x + '%'; if (d !== want) { Snd.fx('nope'); s.classList.remove('shake'); void s.offsetWidth; s.classList.add('shake'); return; } Snd.fx('tick'); n++; if (n > 4) { p.firstChild.textContent = 'Perfect. Like yesterday.'; done(); return; } want = Math.random() < .3 ? want : -want; msg(); };
    msg(); box.append(p, s, el('div', { className: 'g2' }, el('button', { className: 'bl', textContent: '\u25C0\uFE0E LEFT', onclick: () => go(-1) }), el('button', { className: 'bl', textContent: 'RIGHT \u25B6\uFE0E', onclick: () => go(1) })));
  },
  pdf(box, done) {
    let v = 0, wait = 0, trap = true, over = false; const i = el('i'), t = el('b'), bar = el('div', { className: 'prog' }, i, t), p = el('p', { textContent: 'Converting a PDF to PDF.' }), b = el('button', { className: 'or big', textContent: 'WAIT HARDER' });
    b.onclick = () => { if (over) return; if (v < 99) { v = Math.min(99, v + 4); Snd.fx('tick'); return; } Snd.fx('key'); if (++wait < 3) return; wait = 0; if (trap) { trap = false; v = 58; p.textContent = 'Almost there. Starting again.'; Snd.fx('nope'); } else { over = true; v = 100; p.textContent = 'Done. It looks the same.'; b.textContent = 'CONVERTED'; b.disabled = true; done(); } };
    box.append(p, bar, b); return dt => { if (!over) v = Math.min(99, v + dt * 34); i.style.width = v + '%'; t.textContent = v === 99 ? '99%. Thinking...' : Math.floor(v) + '%'; };
  },
  dot(box, done) {
    let v = 0, last = null, over = false, still = 9, k = 0; const pad = el('div', { id: 'pad', tabIndex: 0 }, el('span', { textContent: 'Rub here' })), i = el('i'), t = el('b'), p = el('p', { textContent: 'Keep moving. They can see your dot.' });
    pad.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 24 24"><path d="M4 2l15 12h-8l5 8-3 1-5-8-4 5z" fill="#fff" stroke="#1c1721" stroke-width="2" stroke-linejoin="round"/></svg>'); const arrow = pad.querySelector('svg'); arrow.style.opacity = 0;
    const add = d => { v = Math.min(100, v + d); still = 0; if (++k % 9 === 0) Snd.fx('tick'); if (v >= 100 && !over) { over = true; pad.firstChild.textContent = 'You worked all day!'; done(); } };
    pad.onpointermove = pad.onpointerdown = e => { const r = pad.getBoundingClientRect(), q = [e.clientX - r.left, e.clientY - r.top]; arrow.style.opacity = 1; arrow.style.transform = `translate(${q[0]}px,${q[1]}px)`; if (last) add(Math.min(9, Math.hypot(q[0] - last[0], q[1] - last[1]) / 17)); last = q; }; pad.onpointerleave = () => last = null; pad.onkeydown = e => { if (e.key.startsWith('Arrow')) { e.preventDefault(); add(5); } };
    box.append(p, pad, el('div', { className: 'prog' }, i, t)); return dt => { still += dt; if (!over && still > .35) v = Math.max(0, v - dt * 14); pad.style.setProperty('--dot', still < .5 || over ? '#58b368' : '#ffb03a'); i.style.width = v + '%'; t.textContent = over ? '8 HOURS OF WORK' : still < .5 ? 'Active' : 'Away'; };
  }
};
function openFile(id, b) {
  if (mode !== 'play' || open_ || paused || V.spin) return; if (id === 'give') return act('delegate', null, b);
  Snd.fx('tap'); const box = el('div', { className: 'in' }), x = el('button', { textContent: 'X', ariaLabel: 'Close' }), win = el('div', { id: 'win' }, el('header', {}, FILES.find(f => f[0] === id)[1], x), box), job = V.work = { id, over: false }; V.label = null;
  const close = () => { if (V.work === job) V.work = null; if (tab === 'desk' && mode === 'play') panel(); }; x.onclick = () => { Snd.fx('tap'); close(); };
  job.step = WORKS[id](box, () => { if (job.over) return; job.over = true; act('task', id); setTimeout(close, 800); }); $('#icons').replaceWith(win); $('#panel').classList.add('work');
}
/* ---------- panels */
const B = (cls, a, main, sub) => { const b = el('button', { className: cls }, main); if (sub) b.append(el('small', { textContent: sub })); b.append(el('span', { className: 'cd' }), el('span', { className: 'left' })); b.onclick = () => act(a, null, b); ui.b.push([b, a]); return b; };
function panel() {
  const p = $('#panel'); p.className = tab === 'desk' ? 'pc' : ''; ui = { b: [] }; p.scrollTop = 0; let k = []; const L = G.L;
  if (tab === 'desk') {
    V.work = null; const make = ([id, n]) => { const c = el('canvas', { width: 116, height: 108 }), b = el('button', { className: 'ico' }, c, n); icon(c, FILE[id]); b.onclick = () => openFile(id, b); if (id === 'give') { b.append(el('span', { className: 'cd' }), el('span', { className: 'left' })); ui.b.push([b, 'delegate']); } return b; };
    k = [el('div', { id: 'icons' }, ...FILES.map(make), ui.note = el('p')), el('div', { id: 'bar' }, B('vi', 'training', 'TAKE A MANAGEMENT TRAINING', 'Mgmt ▲'), B('or', 'it', 'Call IT', 'Kevin, again'))];
  }
  if (tab === 'boss') k = [B('gr big', 'promo', 'ASK FOR A PROMOTION', ' '), el('div', { className: 'g2' }, B('bl', 'review', 'PERFORMANCE REVIEW', 'Management ▲ or ▼'), B('or', 'laugh', 'LAUGH AT THE JOKE', 'Image ▲')), el('div', { className: 'g2' }, B('bl', 'agree', 'AGREE WITH EVERYTHING', 'Image ▲  Mgmt ▼'), B('vi', 'raise', 'ASK FOR A RAISE', 'Money? Image ▼')), B('wide', 'feedback', 'GIVE FEEDBACK TO YOUR BOSS', 'They always say they want it.'), ui.note = el('p')];
  if (tab === 'office') k = [el('div', { className: 'g2' }, B('gr', 'printer', 'USE THE PRINTER', 'Image ▲'), B('or', 'walk', 'WALK VERY FAST LOOKING BUSY', 'Image ▲')), B('vi wide', 'allhands', 'CALL AN ALL HANDS MEETING', 'Network ▲  Image ▼'), el('div', { className: 'g2' }, B('bl', 'meeting', 'MEETING ABOUT THE NEXT MEETING', 'Mgmt ▲  Work ▼'), B('bl', 'toilet', 'GO TO THE TOILET', 'Nobody asks you anything')), el('div', { className: 'g2' }, B(L < ACTIONS.reorg.from ? 'lock' : 'y', 'reorg', 'REORGANIZE YOUR TEAM', L < ACTIONS.reorg.from ? `From ${TITLES[ACTIONS.reorg.from - 1]} up` : 'Mgmt ▲  Network ▼'), B('or', 'hr', 'TALK WITH HR', 'They are here to help')), ui.note = el('p')];
  if (tab === 'canteen') k = [el('div', { className: 'g2' }, B('', 'gossip', 'START A NEW GOSSIP', 'Spin the wheel. Image ▲ ▼'), B('y', 'weekend', 'HOW WAS YOUR WEEKEND?', 'Image ▲')), el('div', { className: 'g2' }, B('vi', 'high', 'GOSSIP ABOUT THE HIGH UPS', 'Network ▲'), B('gr', 'praise', 'PRAISE YOUR MANAGER IN PUBLIC', 'Network ▲')), el('div', { className: 'g2' }, B('bl', 'coffee', '4 HOURS AT THE CAFETERIA', 'Mgmt ▲  Work ▼'), B('or', 'pizza', 'PIZZA FOR EVERYBODY', `Network ▲  ${fmt(3 * pay(L))} €`)), ui.note = el('p')];
  p.replaceChildren(...k); document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); refresh();
}
function tip() {
  if (G.canRise) return tab === 'boss' ? 'It works every time your network is full.' : 'Network full: ask your boss for a promotion!';
  if (G.n >= 100 && G.L < TITLES.length) return 'Network full! Now get management above the white line.';
  if (G.isUnder) return tab === 'desk' ? 'Management is below the white line: take a training!' : 'Management is below the white line: training, meetings, coffee.'; if (G.w < 16) return tab === 'desk' ? 'Your work is low. Do two or three tasks.' : 'Your work is low. Go to your desk.';
  if (G.i < 28) return tab === 'office' ? 'Your image is low. Be seen!' : 'Your image is low. Walk fast in the office.'; return tab === 'canteen' ? 'A full network means a promotion.' : tab === 'desk' ? 'Two different tasks are better than one twice.' : tab === 'office' ? 'Being seen is what counts.' : boss().n + ' is your boss. For now.';
}
function refresh() {
  if (mode !== 'play') return; const full = G.canRise;
  for (const [b, a] of ui.b || []) { const w = G.blocked(a); b.classList.toggle('no', w === 'cash'); b.classList.toggle('off', w === 'title'); b.classList.toggle('hotty', a === 'promo' && full); }
  if (ui.note) { ui.note.textContent = V.work ? '' : tip(); ui.note.classList.toggle('now', full && !V.work); } if (tab === 'boss') { const z = ui.b[0][0].querySelector('small'), x = G.L >= TITLES.length ? '' : full ? 'Your network is full. Ask now!' : G.n >= 100 ? 'First get your management in order.' : 'You need a full network.'; z.textContent = x; z.hidden = !x; } if (tab === 'canteen') { const z = ui.b.find(x => x[1] === 'pizza'); if (z) z[0].querySelector('small').textContent = `Network ▲  ${fmt(3 * pay(G.L))} €`; }
  { const n = $('#name'), x = V_NAME(); n.textContent = x; n.style.fontSize = ''; const k = n.clientWidth / n.scrollWidth; if (k < 1) n.style.fontSize = Math.max(11, parseFloat(getComputedStyle(n).fontSize) * k - .3) + 'px'; } $('#date').textContent = G.date; $('#title1').textContent = G.title;
  const bad = { desk: G.w < 16 || G.isUnder && !G.blocked('training') ? '!' : '', boss: full ? 'ASK!' : '', office: G.i < 28 ? '!' : '', canteen: G.isUnder ? '!' : '' }; document.querySelectorAll('#tabs button').forEach(b => b.querySelector('u').textContent = b.dataset.t === tab && b.dataset.t !== 'boss' ? '' : bad[b.dataset.t]); document.querySelector('#tabs [data-t=boss]').classList.toggle('ask', full); $('#panel').classList.toggle('ready', full);
}
function meters() {
  const s = V.show, set = (id, v, low) => { const m = $('#m' + id), i = m.querySelector('i'); i.style.width = v + '%'; i.style.background = v < low ? '#d9483b' : v < low + 15 ? '#e8a02e' : '#58b368'; m.classList.toggle('low', v < low); return i; };
  set('w', s.w, 12); set('i', s.i, 22); const n = set('n', s.n, -99); if (G.n >= 100) n.style.background = '#ffd21f'; $('#mn').classList.toggle('full', G.canRise); set('m', s.m, line(G.L)); const nd = $('#mm .need'); nd.style.left = line(G.L) + '%'; nd.hidden = G.L < 4;
  const o = $('#outbar'), r = Math.round(s.risk), oi = o.querySelector('i'); oi.style.width = s.risk + '%'; oi.style.background = r > 65 ? '#d9483b' : r > 48 ? '#e8792e' : r > 34 ? '#e8a02e' : '#58b368'; const tx = `LAYOFF RISK ${r}% IN ${G.left} MO`, ob = o.querySelector('b'); if (ob.textContent !== tx) ob.textContent = tx; o.classList.toggle('soon', G.left <= 6);
  const bk = $('#bank'), bs = bk.firstChild, bt = short(Math.round(s.cash)); if (bs.textContent !== bt) bs.textContent = bt; bk.classList.toggle('debt', s.cash < 0); bk.lastElementChild.hidden = !reach().some(t => t.p > (G.saw || 0));
  for (const [b, a] of ui.b || []) { const w = (G.ready[a] || 0) - G.mo, tot = ACTIONS[a].wait || 1, left = w > 0 ? cl((w - acc / RULES.monthSeconds) / tot) : 0; b.querySelector('.cd').style.width = left * 100 + '%'; const l = b.querySelector('.left'), t = w > 0 && tot > 1 ? span(w) : a === 'delegate' && G.L < ACTIONS.delegate.from ? 'for managers' : ''; if (l.textContent !== t) { l.textContent = t; b.classList.toggle('waits', !!t && a !== 'delegate'); } }
}
/* ---------- start */
function choose() { // name and avatar
  Snd.start(); Snd.music('title'); const P = $('#pick'); P.hidden = false; const input = el('input', { maxLength: 18, value: who, placeholder: 'Your name', autocomplete: 'given-name', enterKeyHint: 'done', spellcheck: false, id: 'myname' }); input.setAttribute('aria-label', 'Your name'); input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') input.blur(); };
  const card = el('div', { id: 'cv1' }), six = el('div', { id: 'six' }), pct = v => { const b = el('div', { className: 'bar' }, el('i')); b.firstChild.style.width = v + '%'; b.firstChild.style.background = v < 20 ? '#d9483b' : v < 40 ? '#e8a02e' : '#58b368'; return b; };
  const show = () => { const A = AVATARS[av]; [...six.children].forEach((b, i) => b.setAttribute('aria-pressed', i === av)); card.replaceChildren(el('h3', {}, A.n + ' ', el('small', { textContent: `age ${A.age}. ${A.x}` })), el('div', { className: 's' }, ...['Work', 'Image', 'Network', 'Mgmt'].map((n, i) => el('div', {}, n, pct(A.s[i]))), ...(A.s[4] ? [el('div', { style: 'grid-column:1/3;grid-template-columns:66px auto;justify-content:start' }, 'Bank', el('b', { textContent: euro(A.s[4]) }))] : [])), el('p', { className: 'g', textContent: '▲ ' + A.up }), el('p', { className: 'b', textContent: '▼ ' + A.dn })); };
  AVATARS.forEach((A, i) => { const c = el('canvas', { width: 200, height: 168 }), b = el('button', {}, c, A.n.replace('The ', '')); const g = new Pen(c.getContext('2d')); g.rect(0, 0, 200, 168, ['#8fd0ea', '#ffb8c8', '#ffd98a', '#bfe8dc', '#d8c8f0', '#ffcfa0'][i]); head(g, LOOKS[A.id], 100, 86, .6, { t: 1, mood: ['smile', 'grin', 'smile', 'flat', 'flat', 'grin'][i], lid: i === 4 ? .3 : 0, over: lanyard, g: 'down', seed: i }); b.onclick = () => { av = i; Snd.fx('tap'); show(); }; six.append(b); });
  P.replaceChildren(el('h2', {}, el('i', { className: 'lf' }), 'Join BS Inc.'), input, six, card, el('button', { className: 'sign gr', textContent: 'SIGN THE CONTRACT', onclick: () => { who = input.value.trim().slice(0, 18) || 'New Person'; store.set('name', who); store.set('avatar', AVATARS[av].id); P.hidden = true; Snd.fx('stamp'); play(); } })); show(); P.scrollTop = 0;
}
function play() {
  enter(); Snd.start(); G = new Game(AVATARS[av]); V = view(); Object.assign(V.show, { w: G.w, i: G.i, n: G.n, m: G.m, risk: G.risk(), cash: G.cash }); mode = 'play'; tab = 'desk'; acc = 0; paused = false; queue = []; open_ = null; const intro = !seen.intro; seen = { intro: 1 }; $('#pop').hidden = true; $('#hud').hidden = $('#tabs').hidden = false; panel(); size(); Snd.music(tab);
  if (intro) guide('START WORKING'); else pop({ logo: 1, title: `Welcome to BS Inc., ${V_NAME()}!`, text: `You are our new intern.\nYour boss is ${boss().n}. Your laptop comes in March.`, ch: boss().ch, mood: 'smile', pose: 'present', a: [['START WORKING', () => {}, 'gr']] });
}
function home() {
  mode = 'title'; const p = $('#panel'); p.className = ''; p.replaceChildren(el('div', { id: 'home', style: 'display:grid' }, el('button', { className: 'play gr', textContent: 'PLAY', onclick: choose }), el('div', { className: 'two' }, el('button', { className: 'how bl', textContent: 'HOW TO PLAY', onclick: () => { Snd.start(); guide(); seen.intro = 1; } }), el('button', { className: 'how y', textContent: 'RANKING', onclick: e => look(e.currentTarget) })), best.time ? el('p', { textContent: `Your records: ${howLong(best.time)}, ${euro(best.cash || 0)}` }) : el('p', { textContent: 'For adults. And for colleagues.' }))); size();
}
$('#tabs').append(...TABS.map(([t, n]) => { const b = el('button', { textContent: '' }); b.dataset.t = t; b.setAttribute('role', 'tab'); b.append(el('canvas', { width: 120, height: 100 }), n, el('u')); b.onclick = () => go(t); return b; }));
function go(t) { if (mode !== 'play' || open_ || V.spin) return; tab = t; V.label = null; Snd.fx('tap'); Snd.music(t); panel(); }
const setPause = p => { paused = p; if (p && mode === 'play' && !open_) pop({ title: 'Coffee break', text: 'Everything has stopped.\nProductivity went up.', ch: STAFF[6].ch, mood: 'smile', a: [['BACK TO WORK', () => { paused = false; }, 'gr'], ['HOW TO PLAY', () => { paused = false; guide(); }, 'bl']] }); };
for (const q of ['#bank', '#face']) { const b = $(q); b.onclick = shop; b.onkeydown = e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); shop(); } }; }
$('#bpause').onclick = () => { Snd.fx('tap'); setPause(true); };
const sndIcon = () => { $('#bsound .on').style.display = Snd.on ? '' : 'none'; $('#bsound .off').style.display = Snd.on ? 'none' : ''; }; sndIcon(); $('#bsound').onclick = () => { Snd.start(); Snd.toggle(); sndIcon(); };
document.addEventListener('visibilitychange', () => { Snd.hush(document.hidden); if (document.hidden && mode === 'play' && !open_) setPause(true); });
addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const n = +e.key; if (n >= 1 && n <= 4) go(TABS[n - 1][0]); if (e.key === 'p' && mode === 'play') setPause(true); });

let last = 0, slow = 0, ft = 0, popT = 0, popO = null;
function advance(dt) { // one step of the clock
  V.t += dt; const live = mode === 'play' && !open_ && !paused; if (V.spin && live && V.t - V.spin.t > 2.7) gossipDone();
  if (live && !V.spin) { V.work?.step?.(dt); acc += dt; if (acc >= RULES.monthSeconds) { acc -= RULES.monthSeconds; month(); } }
  if (mode === 'play') for (const k in V.show) V.show[k] += ((k === 'risk' ? G.risk() : G[k]) - V.show[k]) * Math.min(1, dt * 6);
}
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); if (dt < .030 && last) return; last = now; late += (dt - late) * .04; if (late > .048 && sharp > 1.2 && V.t > 3) { sharp = Math.max(1.2, sharp - .4); late = .033; size(); }
  advance(dt); if (calm.matches && (slow += dt) < .5 && mode !== 'end' && !V.spin) { if (mode === 'play') meters(); return; } slow = 0;
  if ($('#pick').hidden) draw(); if (mode === 'play') { meters(); if ((ft += dt) > .08) { ft = 0; const x = $('#face').getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); drawFace(new Pen(x), G, V); } }
  if (open_) { if (popO !== open_) { popO = open_; popT = 0; } popT += dt; face2(popT); }
}
/* keep a running game when a new version of the page arrives */
const hot = window.claude?.hot; try { hot?.snapshot(() => mode === 'play' ? { g: { ...G, rnd: 0, av: G.av.id }, tab, seen, who } : {}); } catch (e) {}
function boot(d) { home(); if (d && d.g) { who = d.who; av = Math.max(0, AVATARS.findIndex(a => a.id === d.g.av)); seen = { intro: 1 }; play(); queue = []; open_ = null; $('#pop').hidden = true; Object.assign(G, d.g, { rnd: Math.random, av: AVATARS[av] }); seen = d.seen || seen; tab = d.tab; panel(); Snd.music(tab); if (G.list) onTheList(); } }
hot?.ready ? hot.ready(boot) : boot(hot?.data);
icons(); Promise.all(['64px "Lilita One"', '64px "Luckiest Guy"', '900 64px Nunito'].map(f => document.fonts.load(f))).then(() => { icons(); for (const k in LAYER) LAYER[k] = null; if (open_) fit(); if (mode === 'play') panel(); }, () => {});
requestAnimationFrame(frame);
if (location.hash === '#dev') window.__game = { pop, support, corporatize, coffee, guide, choose, play, get G() { return G; }, get V() { return V; }, get mode() { return mode; }, act, go, month, restructuring, onTheList, out, finish, advance, draw, meters, openFile, shop, talkHR, exam, course, headhunter, badge, get open() { return open_; }, get tab() { return tab; }, set who(x) { who = x; }, set av(x) { av = x; } };
}
