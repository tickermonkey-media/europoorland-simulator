/* The page: tabs, buttons, meters, pop ups. The rules are in logic.js, the drawings in rig.js and scenes.js. */
{
const SITE = 'https://t-monkey.com/europoor-simulator'; // address of the game, added to the shared text
const $ = s => document.querySelector(s), el = (t, p = {}, ...k) => { const e = Object.assign(document.createElement(t), p); e.append(...k); return e; };
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const LAWS = [
  ['TECH', 'PHONES MAY RING TWICE', 'EVERY BUTTON NEEDS A MANUAL'], ['AI', 'ROBOTS GET A LUNCH BREAK', 'AI MUST ASK BEFORE THINKING'], ['MILITARY', 'TANKS MUST PARK QUIETLY', 'HELMETS IN 24 LANGUAGES'],
  ['CARS', 'CARS MUST APOLOGIZE TO BIKES', 'HORNS ONLY AFTER 9 AM'], ['AGRICULTURE', 'CARROTS: 14 CM AND STRAIGHT', 'COWS MUST BURP POLITELY'], ['ENERGY', 'WIND ONLY ON WEEKDAYS', 'SUNLIGHT NEEDS A LICENSE'],
  ['BANKS', 'BANKS MUST SMILE ONCE A YEAR', 'PENS MUST BE CHAINED TWICE'], ['CHEESE', 'MAXIMUM 12 HOLES PER CHEESE', 'NO SMELL AFTER 8 PM'], ['BANANAS', 'CURVED, BUT NOT TOO MUCH', 'BANANAS MUST CARRY ID'],
  ['BOTTLE CAPS', 'A SECOND CAP FOR THE CAP', 'CAP NOW ATTACHED TO DRINKER'], ['TOASTERS', 'TOAST: MEDIUM ONLY', 'ONE SLICE AT A TIME'], ['MEMES', 'MEMES NEED A SOURCE', 'LAUGH IN WRITING'],
  ['NAPS', 'NAPS: 19 MINUTES, LEFT SIDE', 'SNORING PERMIT REQUIRED'], ['FUN', 'FUN: TUESDAYS, 4 TO 5 PM', 'DANCING ONLY WITH A HELMET'], ['REGULATIONS', 'THIS ONE REGULATES ITSELF', 'RULES NOW HAVE RULES']
];
const TABS = [['commission', 'Commission'], ['parliament', 'Parliament'], ['council', 'Council'], ['bank', 'Bank']];
const RANK = [[0, 'Unpaid intern'], [5, 'Deputy of something'], [10, 'Minister without a desk'], [18, 'Senior commissioner'], [28, 'President for life'], [40, 'Emperor of lobsters'], [60, 'Older than the building']];
let G = null, V = null, mode = 'title', tab = 'commission', paused = false, acc = 0, queue = [], open_ = null, seen = {}, best = 0, ui = {};
try { best = +localStorage.getItem('europoorland.record') || 12 * localStorage.getItem('europoorland.best') || 0; } catch (e) {} // in months
const view = () => ({ t: 0, fx: {}, papers: [], notes: [], show: { i: 2, v: 58, c: 50, l: 62, o: 15 }, count: 0, city: 'Rome', chair: 0, label: null, sulk: 0, lawPop: 0, end: 0 });
V = view(); G = new Game();

/* ---------- drawing */
const cv = $('#cv'), ctx = cv.getContext('2d'), pen = new Pen(ctx), stage = $('#stage'), app = $('#app');
let sharp = 2, late = .033; // on a slow phone the picture gets a little softer, so that it stays smooth
const wide = () => innerWidth / innerHeight >= 1.25;
function size() {
  const solo = mode !== 'play'; app.classList.toggle('solo', solo); app.classList.toggle('fin', mode === 'end'); let w = stage.clientWidth;
  if (!wide()) { const room = $('#home') ? $('#app').clientHeight - $('#banner').offsetHeight - $('#home').scrollHeight - 30 : 1e4, max = mode === 'title' ? Math.max(230, Math.min(room, innerHeight * .72)) : innerHeight * (solo ? (innerHeight < 600 ? .24 : innerHeight < 720 ? .29 : .34) : innerHeight < 700 ? .26 : innerHeight < 760 ? .285 : .36); stage.style.height = Math.round(mode === 'title' ? max : Math.min(max, solo ? w : w * 9 / 16)) + 'px'; } else stage.style.height = '';
  const h = stage.clientHeight, d = Math.min(devicePixelRatio || 1, sharp), cw = Math.max(2, Math.round(w * d)), ch = Math.max(2, Math.round(h * d)); if (cv.width !== cw || cv.height !== ch) { cv.width = cw; cv.height = ch; ctx.lineJoin = ctx.lineCap = 'round'; }
  V.tall = 0; let k, ox;
  if (mode === 'title' && w / h < 1.7) { k = cw / 1080; ox = 0; V.tall = ch / k; if (V.tall < 1430) { k = ch / 1430; ox = (cw - 1080 * k) / 2; V.tall = 1430; } }
  else { k = ch / H; const full = W * k; if (full < cw) { k = cw / W; ox = 0; } else ox = (cw - full) / 2; }
  VIEW = { k, ox, oy: V.tall ? 0 : (ch - H * k) * (mode === "play" ? .3 : .5) };
}
new ResizeObserver(() => { size(); names(); }).observe(app);
function draw() {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.fillStyle = '#1f3fa8'; ctx.fillRect(0, 0, cv.width, cv.height); ctx.setTransform(VIEW.k, 0, 0, VIEW.k, VIEW.ox, VIEW.oy);
  const s = mode === 'title' ? (V.tall ? 'titleTall' : 'title') : mode === 'end' ? (G.dead === 'lobster' ? 'endLobster' : 'endOutrage') : tab;
  SCENES[s](pen, G, V); if (mode !== 'title') { ctx.setTransform(VIEW.k, 0, 0, VIEW.k, 0, VIEW.oy); pen.txt('@genevainvestor', cv.width / VIEW.k - 26, 1046, 30, 'rgba(255,255,255,.95)', 'Nunito', 1, 7, 'rgba(18,13,26,.6)'); }
}
const icon = (c, f) => { const x = c.getContext('2d'), g = new Pen(x); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); f(g); };
const ICON = {
  v: g => { g.at(45, 56, .62); g.rr(-58, -20, 116, 84, 8, '#ffffff', 7); g.rr(-66, -36, 132, 26, 6, '#8fd0ea', 7); g.rr(-26, -31, 52, 11, 3, INK, 0); g.at(0, -52, 1, null, .12); g.rr(-24, -28, 48, 50, 3, '#ffd21f', 6); g.ln([[-11, -6], [-2, 5], [13, -16]], INK, 7); g.rest(); g.rest(); },
  c: g => { g.at(45, 54, .66); g.rr(-22, -44, 44, 28, 8, null, 9); g.rr(-60, -24, 120, 80, 10, '#c8783a', 7); g.rect(-56, 8, 112, 8, '#8a4a20'); g.rr(-12, 0, 24, 24, 4, '#ffd21f', 6); g.rest(); },
  l: g => lobster(g, 45, 50, .235, 0), i: g => { g.at(45, 54, .86); g.rr(-46, -16, 92, 50, 6, '#6fbf6a', 6); g.rr(-46, -30, 92, 50, 6, '#8fd48a', 6); g.ell(0, -5, 16, 16, '#dff5d8', 4); g.txt('€', 0, -5, 25, '#2f6a3a', 'Nunito'); g.rest(); }
};
const TABICON = {
  commission: g => { stamp(g, 62, 62, 1.02); }, parliament: g => { g.at(60, 60, 1, null, .9); g.ln([[0, 52], [0, -16]], INK, 19); g.ln([[0, 52], [0, -16]], '#b57d4a', 9); g.rr(-40, -46, 80, 40, 8, '#8a5a34', 6); g.rest(); },
  council: g => lobster(g, 60, 42, .27, 0), bank: g => { g.at(60, 52); g.poly([[-52, -12], [0, -44], [52, -12]], '#ffffff', 6); for (const x of [-32, 0, 32]) g.rr(x - 7, -10, 14, 38, 2, '#ffffff', 5); g.rr(-52, 27, 104, 14, 3, '#ffffff', 6); g.rest(); }
};
function icons() { for (const k in ICON) icon($('#m' + k + ' canvas'), ICON[k]); document.querySelectorAll('#tabs button').forEach(b => icon(b.querySelector('canvas'), TABICON[b.dataset.t])); }

/* ---------- helpers */
const say = t => $('#say').textContent = t;
const label = (x, c, y) => { V.label = { x, c, y, t: V.t }; say(x); };
const TIP = { capital: 'NOT ENOUGH POLITICAL CAPITAL', desk: 'PARLIAMENT DESK IS FULL. GO VOTE!', nolaw: 'NO LAWS TO VOTE ON. REGULATE!' };
function floatIt(e) { // small arrows over the meters
  for (const k of ['v', 'c', 'l', 'o', 'i']) { const d = e[k]; if (!d) continue; const good = k === 'o' ? d < 0 : k === 'i' ? false : d > 0, m = k === 'o' ? $('#outbar').parentNode : $('#m' + k); m.style.position = 'relative'; const f = el('b', { className: 'fl', textContent: (d > 0 ? '▲' : '▼') + (k === 'i' ? '' : Math.abs(Math.round(d))) }); f.style.color = good ? '#8df0a8' : k === 'i' ? '#ffd21f' : '#ff9a8c'; if (k === 'o') { f.style.left = -$('#face').offsetWidth + 4 + 'px'; f.style.top = '14px'; } m.append(f); setTimeout(() => f.remove(), 1500); }
}
/* what an answer does, in words, shown on every situation */
const NAMES = { o: 'Outrage', v: 'Votes', c: 'Capital', l: 'Lobsters', i: 'Inflation', R: 'Regulations' };
const chips = e => { const d = el('span', { className: 'chips' }); for (const k in NAMES) { const n = e[k]; if (!n) continue; const good = k === 'o' ? n < 0 : k === 'i' || k === 'R' ? null : n > 0; const s = el('span', {}, NAMES[k] + ' ', el('i', { className: good === null ? 'mid' : good ? 'up' : 'dn', textContent: (n > 0 ? '▲' : '▼') + (k === 'i' ? Math.abs(n) + '%' : Math.abs(n)) })); d.append(s); } return d; };
const face = w => typeof w === 'number' ? LEADERS[w] : CAST[w];
const howLong = m => { const y = Math.floor(m / 12), k = m % 12, p = (n, w) => n + ' ' + w + (n === 1 ? '' : 's'); return y ? p(y, 'year') + (k ? ' and ' + p(k, 'month') : '') : p(k, 'month'); }, shortLong = m => m < 12 ? m + 'm' : Math.floor(m / 12) + 'y ' + m % 12 + 'm';
/* ---------- decisions */
function act(a, arg, btn) {
  if (mode !== 'play' || open_ || paused) return; const why = G.blocked(a);
  if (why) { Snd.fx('nope'); btn?.classList.remove('shake'); void btn?.offsetWidth; btn?.classList.add('shake'); if (TIP[why]) label(TIP[why], '#2b2b33'); else label('NOT YET', '#2b2b33'); return; }
  const r = G.act(a, arg), t = V.t; floatIt(r.e);
  if (a === 'regulate') { const L = LAWS.find(l => l[0] === arg); V.fx.stamp = V.fx.count = t; V.papers.push({ t: t + .15, r: Math.random() }); if (V.papers.length > 8) V.papers.shift(); seen['L' + arg] = (seen['L' + arg] || 0) + 1; label(L[1 + (seen['L' + arg] - 1) % 2], '#d9483b'); Snd.fx('stamp'); }
  if (a === 'simplify') { V.fx.simplify = V.fx.count = t; label('1 NEW REGULATION: HOW TO SIMPLIFY', '#7a4fa0'); Snd.fx('win'); first('simplify', 'Everything is simpler!', 'It only took one new regulation.\nIt has 900 pages.', CAST.PRES, 'grin'); }
  if (a === 'yes') { V.fx.yes = t; Snd.fx('yes'); label('THE ' + r.law + ' ACT IS LAW', '#2f8f6b'); }
  if (a === 'no') { V.fx.no = t; Snd.fx('no'); label('THE ' + r.law + ' ACT IS GONE', '#d9483b'); }
  if (a === 'draft') { V.fx.draft = t; Snd.fx('win'); first('draft', 'The Parliament wrote a law!', 'By itself. Without asking.\nThe Commission had to sit down. Laws cost double for a year.', CAST.PRES, 'teeth'); }
  if (a === 'banquet') { V.city = arg; V.fx.city = t; if (r.again) { V.sulk = t; Snd.fx('womp'); first('again', arg + ' again?', 'The other leaders are eating at home tonight.\nRotate the city, or they sulk.', LEADERS[2], 'teeth'); } else Snd.fx('dinner'); }
  if (a === 'condemn') { V.fx.condemn = t; Snd.fx('condemn'); }
  if (a === 'paris') { V.fx.paris = t; Snd.fx('dinner'); }
  if (a === 'chair') { V.chair++; tab = 'bank'; V.fx.chair = t; Snd.music('bank'); Snd.fx('yes'); panel(); }
  if (a === 'print' || a === 'whatever') { V.fx[a] = t; const n = a === 'print' ? 16 : 60; for (let i = 0; i < n; i++) V.notes.push({ t: t + i * (a === 'print' ? .07 : .055), vx: (Math.random() - .72) * 900, vy: 500 + Math.random() * 520, w: (Math.random() - .5) * 9 }); V.notes = V.notes.slice(-110); Snd.fx(a); }
  if (a === 'hike') { V.fx.hike = t; Snd.fx('hike'); }
  if (G.dead) finish(); refresh();
}
/* ---------- pop ups: they stop the clock */
function pop(o) { queue.push(o); if (!open_) next(); }
function first(k, title, text, ch, mood, delay = 1.5) { if (seen[k]) return; seen[k] = 1; const run = G; setTimeout(() => { if (G === run && mode === 'play') pop({ title, text, ch, mood }); }, delay * 1000); }
function next() {
  open_ = queue.shift() || null; const P = $('#pop'); P.hidden = !open_; if (!open_) return; const o = open_; $('#ptitle').textContent = o.title; $('#ptext').textContent = o.text || ''; $('#ptext').hidden = !o.text; $('#card').className = o.list ? 'slim list' : o.sup && !o.draw ? 'slim' : o.step !== undefined ? 'step' : ''; $('#px').hidden = !o.sup; $('#by').hidden = o.own !== 'support'; $('#ptag').hidden = !o.tag; $('#ptag').textContent = o.tag || ''; $('#pbody').replaceChildren(...(o.body ? [o.body()] : [])); if (o.code) $('#pbody').append(el('code', { textContent: o.code }));
  const bt = $('#card .bt'); bt.replaceChildren(...(o.a || [['OK', () => {}, 'gr']]).map(([x, f, c, e, note, off]) => { const b = el('button', { textContent: x, className: c || '', disabled: !!off }); if (note) b.append(el('small', { textContent: note })); if (e) b.append(chips(e)); b.style.background = { gr: 'var(--green)', bl: '#3f63b8', y: 'var(--yellow)' }[c] || 'var(--red)'; if (c === 'y') b.style.color = 'var(--ink)'; if (c === 'plain') b.className = 'plain', b.style.background = 'none'; b.onclick = () => { Snd.start(); Snd.fx('tap'); if (o.keep && f(b) !== 'close') return; if (!o.keep) f(b); open_ = null; next(); refresh(); if (mode === 'play' && G.dead) finish(); }; return b; }));
  const c = $('#card'); c.style.animation = 'none'; fit(); c.style.animation = ''; if (mode === 'play') Snd.fx(o.sfx || 'pop'); $('#card').scrollTop = 0; face2(0); bt.querySelector('button:not(:disabled)')?.focus({ preventScroll: true });
}
const fit = () => { const c = $('#card'); c.classList.remove('tight', 'tiny'); for (const k of ['tight', 'tiny']) if (c.scrollHeight > c.clientHeight + 1) c.classList.add(k); }; // a pop up that does not fit gets smaller
addEventListener('resize', () => { if (open_) fit(); });
function face2(t) { // the head in the pop up
  if (!open_) return; const x = $('#pcv').getContext('2d'), g = new Pen(x), o = open_; x.setTransform(1, 0, 0, 1, 0, 0); x.fillStyle = o.bg || '#8fd0ea'; x.fillRect(0, 0, 708, 280); x.save(); x.scale(.42, .42); burstSmall(g, t, o.bg || '#8fd0ea'); x.restore();
  if (o.draw) o.draw(g, t); else if (o.lob) lobster(g, 354, 160, .72, t); else char(g, o.ch || CAST.MARIO, 344, 640 + (((o.ch || CAST.MARIO).leg ?? 150) - 150 + ((o.ch || CAST.MARIO).th ?? 185) - 185) * 1.16 + (o.ch && o.ch.hat ? 50 : 0), { s: 1.16, t, noleg: true, g: o.pose || 'chest', mood: o.mood || 'smile', talk: t < 1.6 ? Math.max(0, .5 + .5 * Math.sin(t * 18)) : 0, ang: o.mood === 'teeth' ? 1 : 0, brow: .3, sweat: o.mood === 'wavy' ? 1 : 0 });
}
function burstSmall(g, t, c) { const x = g.c; x.fillStyle = lt(c, .22); x.beginPath(); for (let i = 0; i < 14; i++) { const a = i / 14 * 2 * PI + t * .15; x.moveTo(843, 380); x.lineTo(843 + Math.cos(a) * 1200, 380 + Math.sin(a) * 1200); x.lineTo(843 + Math.cos(a + PI / 14) * 1200, 380 + Math.sin(a + PI / 14) * 1200); } x.fill(); }
/* ---------- one month */
const MILE = [[5000, '5,000 regulations!', 'Nobody has read them.\nNot even the man who wrote them.'], [10000, '10,000 regulations!', 'To celebrate, we regulated the party.'], [20000, '20,000 regulations!', 'The shelf collapsed.\nThe shelf was not compliant.'], [30000, '30,000 regulations!', 'The printer has asked for asylum.'], [42000, '42,000 regulations!', 'Breathing is now covered on both sides.'], [60000, '60,000 regulations!', 'We have run out of numbers.\nA committee is looking for new ones.'], [80000, '80,000 regulations!', 'The archive has applied for its own country.\nIt meets every requirement.']];
function month() {
  for (const e of G.tick()) {
    if (e.thousand) floatIt({ o: e.thousand });
    if (e.idle && !G.dead) { const I = [['Do something!', 'Citizens are outraged.\nYou have been staring at the wall for months.', CAST.MARIO], ['Are you still there?', 'The citizens can see you through the window.\nThey are not waving.', CAST.LUCIA], ['The plant is in charge now', 'It is doing well.\nThe citizens would still prefer a human.', CAST.JOAO]][(G.idles - 1) % 3]; pop({ title: I[0], text: I[1], ch: I[2], mood: 'teeth', bg: '#d9483b', sfx: 'womp', body: () => chips({ o: e.idle }) }); }
    if (e.election) { if (G.dead) continue; const re = '\nNew parliament: your political capital has been reshuffled.'; pop({ tag: 'SITUATION', sfx: e.win ? 'win' : 'womp', body: () => chips(e.e), ch: CAST.SPK, ...(e.win ? { title: 'You won the election!', text: `${e.had} percent. ${e.had < 60 ? 'The others did not find the polling station.' : 'It was raining.'}` + re, mood: 'grin', pose: 'cheer', bg: '#58b368' } : { title: 'You lost the election', text: `Only ${e.had} percent, and you needed 50. Laws cost double for 5 years.` + re, mood: 'sad', bg: '#d9483b' }) }); }
    if ('event' in e) { const E = EVENTS[e.event]; pop({ tag: 'SITUATION', title: E.t, text: E.x, ch: face(E.who), mood: E.mood || (E.big ? 'wavy' : 'flat'), bg: E.big ? '#d9483b' : '#ffb35a', sfx: E.big ? 'womp' : 'pop', a: ['a', 'b'].map((s, i) => [E[s][0], () => { const d = G.choose(e.event, s); floatIt(d); if (d.R) V.fx.count = V.t; }, i ? 'bl' : '', E[s][1]]) }); }
  }
  for (const m of MILE) if (G.R >= m[0] && !seen['M' + m[0]]) { seen['M' + m[0]] = 1; pop({ title: m[1], text: m[2], ch: CAST.PRES, mood: 'grin', pose: 'cheer', bg: '#ffd21f' }); }
  if (!G.dead) {
    if (G.l < 15) first('lob', 'One lobster left', 'Two leaders are looking at it.\nFeed them: regulate, print or book a banquet.', null, null, 0); if (G.l < 15 && queue.length + !!open_) { const o = open_?.title === 'One lobster left' ? open_ : queue.find(q => q.title === 'One lobster left'); if (o) o.lob = 1; }
    if (G.o > 75) first('fork', 'Forks are sold out', 'Every shop. Every size.\nThe citizens say it is for dinner.', CAST.MARIO, 'teeth', 0);
    if (G.i > 6) first('coffee', 'Coffee costs 9 euros', 'The Central Bank says it is temporary.\nIt said that about the last price too.', CAST.REMI, 'wavy', 0);
    if (G.i < -.5) first('zero', 'Prices are falling', 'Nobody buys anything. It could be cheaper tomorrow.\nMaybe print a little.', CAST.AHMED, 'flat', 0);
  } else if (!open_) finish();
  refresh();
}
/* ---------- the end */
function finish() {
  if (mode !== 'play' || open_) return; mode = 'end'; V.end = V.t; V.label = null; queue = []; const yrs = G.years, rec = G.m > best; if (rec) { best = G.m; try { localStorage.setItem('europoorland.record', best); } catch (e) {} }
  $('#hud').hidden = $('#tabs').hidden = true; const lob = G.dead === 'lobster', rank = RANK.filter(r => yrs >= r[0]).pop()[1]; Snd.fx(lob ? 'crash' : 'womp'); Snd.music('title');
  const txt = `I ran Europoorland for ${howLong(G.m)} and adopted ${fmt(G.R)} regulations. ${lob ? 'Then we ran out of lobsters.' : 'Then the citizens came for dinner.'} Final title: ${rank}`; const link = '. ' + SITE;
  const share = el('button', { className: 'bl', textContent: 'SHARE' }); result = txt + link; share.onclick = () => shareIt(share);
  const p = $('#panel'); p.className = 'end'; p.id = 'panel';
  p.replaceChildren(el('h1', { textContent: lob ? 'NO LOBSTERS. NO CAVIAR.' : 'THE CITIZENS CAME FOR DINNER' }), el('p', { className: 'msg', textContent: lob ? 'The Euro leaders are furious, so they are dismantling the Europoor institutions. Now.' : 'They brought their own forks.' }),
    el('div', { className: 'stats' }, el('div', {}, el('b', { textContent: shortLong(G.m) }), 'in power'), el('div', {}, el('b', { textContent: fmt(G.R) }), 'regulations'), el('div', {}, el('b', { textContent: shortLong(best) }), rec ? 'new record!' : 'your record')),
    el('p', { textContent: 'You leave as: ' + rank }), invite(), ranking(p => { result = txt + `, ${nth(p.me.place)} of ${fmt(p.total)} players` + link; }), el('div', { className: 'g2 go' }, el('button', { className: 'gr big', textContent: 'GOVERN AGAIN', onclick: () => { Snd.fx('tap'); play(); } }), share));
  p.scrollTop = 0; size(); say('Game over. ' + p.querySelector('.msg').textContent);
}
/* the invitation to the sister game */
function invite() { const a = away(CORPORATE, 'inv', '', 'Play Corporate Simulator, our other game'); a.append(small(96, 108, g => bsleaf(g, 46, 56, .58)), el('span', {}, el('b', { textContent: 'Enjoyed Europoorland?' }), el('i', { textContent: 'Now survive a real job: try Corporate Simulator.' })), el('u', { textContent: 'PLAY' })); return a; }
/* ---------- ranking of all players. The server is in functions/api/ranking.js. No server, no ranking: the game goes on */
let run = null, pid = '';
try { pid = localStorage.getItem('europoorland.player') || ''; } catch (e) {}
if (!/^[0-9a-f]{32}$/.test(pid)) { pid = [...crypto.getRandomValues(new Uint8Array(16))].map(b => b.toString(16).padStart(2, '0')).join(''); try { localStorage.setItem('europoorland.player', pid); } catch (e) {} }
const api = async o => { const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000); try { return await (await fetch('api/ranking', { method: 'POST', body: JSON.stringify({ pid, ...o }), signal: stop.signal })).json(); } catch (e) { return null; } finally { clearTimeout(t); } };
const enter = () => run = api({ do: 'start' }).then(r => r && r.run || null);
const nth = n => fmt(n) + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const line = r => el('li', { className: r.me ? 'me' : '' }, el('i', { textContent: r.place }), el('span', { textContent: r.name }), el('b', { textContent: shortLong(r.months) }));
const close = () => { open_ = null; next(); };
const many = (n, w) => fmt(n) + ' ' + w + (n === 1 ? '' : 's');
const played = r => r.games ? el('p', { className: 'played', textContent: `${many(r.games, 'completed game')} by ${many(r.total, 'player')}` }) : '';
const tally2 = r => el('div', { id: 'played' }, ...[[r.games || 0, r.games === 1 ? 'completed game' : 'completed games'], [r.total, r.total === 1 ? 'player' : 'players']].map(([n, w]) => el('div', {}, el('b', { textContent: fmt(n) }), w)));
/* the button on the first screen */
async function look(b) {
  Snd.start(); Snd.fx('tap'); if (b.disabled) return; b.disabled = true; const r = await api({ do: 'list' }); b.disabled = false; if (mode !== 'title' || open_) return;
  if (r && r.list) everybody(r); else pop({ title: 'The ranking is out for lunch', text: 'Try again in a moment.', ch: CAST.PRES, mood: 'smile' });
}
function ranking(done) {
  const box = el('div', { id: 'rank', hidden: true }), mine = run, end = { do: 'finish', months: G.m, regs: Math.round(G.R) }; run = null;
  const show = r => {
    const top = r.list.slice(0, 3), me = r.list.find(x => x.me) || { ...r.me, me: 1 }; if (!top.some(x => x.me)) top.push(me); done(r);
    box.replaceChildren(el('h2', {}, nth(r.me.place), el('small', { textContent: ` of ${fmt(r.total)} player${r.total === 1 ? '' : 's'}` })), el('ol', {}, ...top.map(line)), played(r),
      el('div', { className: 'g2' }, el('button', { className: 'y', textContent: r.me.named ? 'CHANGE NAME' : 'PUT YOUR NAME', onclick: () => { Snd.fx('tap'); askName(r, show); } }), el('button', { className: 'bl', textContent: 'ALL PLAYERS', onclick: () => { Snd.fx('tap'); everybody(r); } })));
  };
  if (mine) mine.then(async id => { if (!id) return; box.hidden = false; box.replaceChildren(el('p', { textContent: 'Counting the other players...' })); const r = await api({ ...end, run: id }); if (r && r.me) show(r); else box.replaceChildren(el('p', { textContent: 'The ranking is out for lunch.' })); });
  return box;
}
function askName(r, show) {
  const input = el('input', { maxLength: 18, value: r.me.named ? r.me.name : '', placeholder: r.me.name, autocomplete: 'nickname', enterKeyHint: 'done', spellcheck: false }), note = el('p', { textContent: 'Every player will see it.' });
  input.setAttribute('aria-label', 'Your name'); let busy = false;
  const save = async () => { if (busy) return; busy = true; note.textContent = 'Stamping...'; const a = await api({ do: 'name', name: input.value }); busy = false; if (a && a.me) { Snd.fx('stamp'); show(a); close(); } else { Snd.fx('nope'); note.textContent = a && a.error === 'short' ? 'Too short. Use 2 letters or more.' : a && a.error === 'rude' ? 'The Commission has regulated that name.' : 'The office is closed. Try again.'; } };
  input.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') save(); };
  pop({ sup: 1, title: 'Your name', ch: CAST.PRES, mood: 'grin', bg: '#ffd21f', keep: 1, body: () => el('div', { id: 'who' }, input, note), a: [['SAVE', save, 'gr'], ['Not now', () => 'close', 'plain']] }); setTimeout(() => input.focus(), 60);
}
function everybody(r) {
  const ol = el('ol', { id: 'all', tabIndex: 0 }), more = el('button', { className: 'bl', textContent: 'SHOW MORE' }); let n = 0;
  const add = l => { more.remove(); ol.append(...l.map(line)); n += l.length; if (l.length && n < r.total) ol.append(more); };
  more.onclick = async () => { Snd.fx('tap'); more.textContent = 'LOADING...'; more.disabled = true; const a = await api({ do: 'list', from: n }); more.textContent = 'SHOW MORE'; more.disabled = false; if (a && a.list) add(a.list); };
  add(r.list); pop({ sup: 1, list: 1, title: 'Longest in power', body: () => el('div', {}, tally2(r), ol), a: [['CLOSE', () => {}, 'gr']] });
}
/* ---------- share: the phone's own menu, or a copy on a computer */
let result = '', sharing = false;
const shareText = () => mode === 'end' ? result : mode === 'play' && G.m > 11 ? `I have run Europoorland for ${howLong(G.m)} and adopted ${fmt(G.R)} regulations. The citizens are still outside. ${SITE}` : `Can you run Europoorland without running out of lobsters? Nobody has ever won. ${SITE}`;
async function shareIt(b) {
  if (sharing) return; sharing = true; Snd.start(); Snd.fx('tap'); const txt = shareText(), was = paused, back = () => { if (sharing) { sharing = false; if (!open_) paused = was; } }; let done = false; paused = true; setTimeout(() => addEventListener('pointerdown', back, { once: true, capture: true }), 300); // the first touch after the menu restarts the clock, whatever the phone answers
  if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: txt }); done = true; } catch (e) { done = e.name === 'AbortError'; }
  if (!done) try { await navigator.clipboard.writeText(txt); b.textContent = 'COPIED!'; say('Copied. Paste it anywhere.'); setTimeout(() => b.textContent = 'SHARE', 2200); } catch (e) { pop({ title: 'Copy this', text: 'Press and hold to copy.', code: txt, ch: CAST.PABLO, mood: 'grin' }); }
  back();
}
$('#share').onclick = () => shareIt($('#share b'));
/* ---------- support window */
let coin = 0;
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
const buy = () => window.open(AGENDA.link, '_blank', 'noopener'), hard = () => window.open(AGENDA.hard, '_blank', 'noopener');
function europoorize() {
  extra({ sup: 1, own: 'agenda', keep: 1, title: 'Europoorize yourself', text: 'The Europoor Agenda, on paper.\nIt complies with everything.\nEvery copy supports the project.', bg: '#ffd21f', draw: (g, t) => { g.at(0, 0, .5); char(g, CAST.JOAO, 380, 680, { s: 1.12, t, noleg: true, g: 'present', mood: 'grin', talk: t < 1.6 ? Math.max(0, .5 + .5 * Math.sin(t * 18)) : 0 }); agenda(g, 860, 286 + Math.sin(t * 2.4) * 7, 1.12 * back(t / .4), .07); g.rest(); },
    a: [...(AGENDA.link ? [[AGENDA.hard ? 'GET THE PAPERBACK' : 'GET IT ON AMAZON', buy, 'y', null, AGENDA.hard ? 'On Amazon' : 'Paperback'], ...(AGENDA.hard ? [['GET THE HARDCOVER', hard, 'bl', null, 'It stops a fork.']] : [])] : [['COMING SOON ON AMAZON', () => {}, 'y', null, 'Waiting for 14 permits.', true]]), ['BACK TO POWER', () => 'close', 'gr']] });
}
/* Support Us: a short list. Crypto opens the addresses in the same window. Ko-fi shows up when KOFI has a link */
function support(view = 'list') {
  extra({ sup: 1, own: 'support', title: 'Support us', text: 'Ways to pay for the lobsters:', lob: 1, bg: '#ffd21f', a: [['CLOSE', () => {}, 'gr']],
    body: () => {
      const line = (c, b, i, k) => el('div', { className: 'item' }, c, el('span', {}, el('b', { textContent: b }), el('i', { textContent: i })), k), get = el('button', { className: 'gr', textContent: AGENDA.link ? 'GET IT' : 'COMING SOON', disabled: !AGENDA.link, onclick: buy }), more = el('button', { className: 'gr', textContent: 'SHOW', onclick: () => { Snd.fx('tap'); show('crypto'); } });
      get.setAttribute('aria-label', AGENDA.link ? 'Get the Europoor Agenda on Amazon' : 'The Europoor Agenda is coming soon on Amazon'); more.setAttribute('aria-label', 'Show the crypto addresses');
      const box = el('div'), rows = [line(small(120, 144, g => agenda(g, 58, 66, .285, .05)), 'Europoor Agenda', 'On real paper.', get), ...(KOFI.link ? [line(small(120, 144, cupPic), 'Buy us a coffee', 'With a card.', away(KOFI.link, 'gr', 'COFFEE', 'Buy us a coffee on Ko-fi'))] : []), line(small(120, 144, coinPic), 'Donate crypto', 'Bitcoin, Ethereum or Solana.', more), line(small(120, 144, g => bsleaf(g, 58, 74, .72)), 'Corporate Simulator', 'Our other game. Also free.', away(CORPORATE, 'gr', 'PLAY', 'Play Corporate Simulator'))];
      const show = v => { box.replaceChildren(...(v === 'crypto' ? [wallet(), el('button', { className: 'plain2', textContent: 'Other ways to support us', onclick: () => { Snd.fx('tap'); show('list'); } })] : rows)); if (box.isConnected) { fit(); $('#card').scrollTop = 0; } }; show(view); return box;
    } });
}
$('#by').append('Published by ', el('a', { href: PUBLISHER.link, target: '_blank', rel: 'noopener', textContent: PUBLISHER.name })); $('#support').onclick = () => support(); $('#agenda').onclick = europoorize; $('#px').onclick = () => $('#card .bt button:last-child').click();
/* ---------- guide */
const row = (draw, b, t) => { const c = el('canvas', { width: 100, height: 100 }), g = new Pen(c.getContext('2d')); draw(g, c.getContext('2d')); return el('li', {}, c, el('div', {}, el('b', { textContent: b }), t)); };
const ic = k => (g, x) => { x.translate(5, 0); ICON[k](g); }, tc = k => (g, x) => { x.scale(.84, .84); x.translate(0, 8); TABICON[k](g); }, mad = o => (g, x) => { x.setTransform(.062, 0, 0, .062, -9, 0); drawFace(g, o, 1); };
const GUIDE = [
  { title: 'Watch 5 meters', ch: CAST.PRES, mood: 'grin', pose: 'present', body: () => el('ul', { className: 'gl' }, row(mad(90), 'Citizens outrage', 'Regulations push it up.'), row(ic('v'), 'Votes', 'Win 50% every 5 years.'), row(ic('c'), 'Political capital', 'Pays for new laws.'), row(ic('l'), 'Lobsters', 'Never let them run out.'), row(ic('i'), 'Inflation', 'Keep it near 2%.')) },
  { title: 'Run 4 institutions', ch: CAST.SPK, mood: 'smile', pose: 'nup', bg: '#ffb35a', body: () => el('ul', { className: 'gl' }, row(tc('commission'), 'Europoor Commission', 'Makes rules and lobsters.'), row(tc('parliament'), 'Europoorparliament', 'Votes on every new law.'), row(tc('council'), 'Europoor Council', 'Has dinner in new cities.'), row(tc('bank'), 'Europoor Central Bank', 'Cash now, inflation later.')) },
  { title: 'Last as long as you can', ch: CAST.MARIO, mood: 'teeth', pose: 'fists', bg: '#d9483b', text: 'Nobody has ever won. The game is over when:', body: () => el('ul', { className: 'gl' }, row(mad(100), 'Outrage reaches 100', 'Citizens come for dinner.'), row(ic('l'), 'Lobsters reach 0', 'Leaders take it all apart.')) }
];
function guide(done = 'GOT IT') { GUIDE.forEach((s, i) => pop({ ...s, step: i, a: i < 2 ? [[`NEXT (${i + 1} OF 3)`, () => {}, 'gr'], ['Skip', () => { queue = queue.filter(q => q.step === undefined); }, 'plain']] : [[done, () => {}, 'gr']] })); try { localStorage.setItem('europoorland.guide', 1); } catch (e) {} }
/* ---------- panels */
function names() { for (const b of document.querySelectorAll('#panel .g3 button, #panel .g4 button')) { b.style.fontSize = ''; for (let i = 0, s = parseFloat(getComputedStyle(b).fontSize); i < 10 && b.scrollWidth > b.clientWidth; i++) b.style.fontSize = (s -= .6) + 'px'; } } // long names get smaller, never cut
const B = (cls, a, arg, main, sub, up) => { const b = el('button', { className: cls }); if (up) b.append(el('em', { textContent: up })); b.append(main); if (sub) b.append(el('small', { textContent: sub })); b.append(el('span', { className: 'cd' }), el('span', { className: 'left' })); b.onclick = () => act(a, arg, b); ui.b.push([b, a, arg]); return b; };
function panel() {
  const p = $('#panel'); p.className = ''; ui = { b: [] }; p.scrollTop = 0; let k = [];
  if (tab === 'commission') k = [el('div', { className: 'g3' }, ...LAWS.map(l => B('', 'regulate', l[0], l[0], '', 'REGULATE'))), B('y wide', 'simplify', null, 'SIMPLIFY EUROPE', 'Citizens love it. It costs you everything else.'), ui.note = el('p')];
  if (tab === 'parliament') k = [ui.law = el('div', { id: 'law' }), el('div', { className: 'g2' }, B('gr big', 'yes', null, 'VOTE YES', 'to the Commission'), B('big', 'no', null, 'VOTE NO', 'to the Commission')), B('vi wide', 'draft', null, 'DRAFT YOUR OWN LAWS', 'Voters cheer. The Commission does not.'), ui.note = el('p')];
  if (tab === 'council') k = [el('p', { textContent: 'Tonight we eat in' }), el('div', { className: 'g4' }, ...CITIES.map(c => B('or', 'banquet', c, c.toUpperCase()))), B('bl wide', 'condemn', null, 'CONDEMN A WAR', 'With a very serious face.'), el('div', { className: 'g2' }, B('vi', 'paris', null, 'SPECIAL MEETING IN PARIS', 'About the next meeting.'), B('', 'chair', null, 'CHANGE THE ECB CHAIR', 'Costs 15 capital.'))];
  if (tab === 'bank') k = [B('gr big', 'print', null, 'PRINT MONEY', 'Everybody is happy. Prices go up later.'), B('big', 'hike', null, 'INCREASE INTEREST RATES', 'Prices calm down. Nobody else does.'), B('bl big', 'whatever', null, 'WHATEVER IT TAKES', 'Double the money. Once every 5 years.')];
  p.replaceChildren(...k.filter(Boolean)); document.querySelectorAll('#tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.t === tab)); refresh(); names();
}
const span = m => m >= 12 ? Math.ceil(m / 12) + (Math.ceil(m / 12) > 1 ? ' years' : ' year') : m + (m > 1 ? ' months' : ' month');
function refresh() {
  if (mode !== 'play') return; const law2 = G.lawCost() > 1;
  for (const [b, a, arg] of ui.b || []) { const why = G.blocked(a), again = a === 'banquet' && G.cities.slice(-3).includes(arg); b.classList.toggle('no', !!why && why !== 'wait' || again); }
  if (ui.law) { const n = G.desk.length; ui.law.replaceChildren(el('b', { textContent: n ? 'THE ' + G.desk[0] + ' ACT' : 'NOTHING TO VOTE ON' }), el('span', { textContent: n ? (n > 1 ? `${n - 1} more on the desk` : 'Last one on the desk') : 'The Commission writes the laws.' })); }
  if (ui.note) ui.note.textContent = tab === 'commission' ? (law2 ? 'Every law costs 12 capital for now, not 6.' : 'Every law costs 6 capital. Then Parliament votes.') : (G.offended > G.m ? 'The Commission is still offended for ' + span(G.offended - G.m) + '.' : '');
  const q = 60 - G.m % 60; $('#year').textContent = G.date; const n = q > 12 ? Math.ceil(q / 12) : q, u = q > 12 ? 'year' : 'month'; $('#vote').textContent = innerWidth < 620 || innerHeight < 460 ? `Vote: ${n} ${q > 12 ? 'yrs' : 'mo'}` : `Election in ${n} ${u}${n > 1 ? 's' : ''}`;
  const bad = { commission: G.l < 25 && G.desk.length < 3 ? '!' : '', parliament: G.desk.length || '', council: G.l < 25 ? '!' : '', bank: Math.abs(G.i - 2) > 2.4 ? '!' : '' }; document.querySelectorAll('#tabs button').forEach(b => b.querySelector('u').textContent = b.dataset.t === tab && b.dataset.t !== 'parliament' ? '' : bad[b.dataset.t]);
}
function meters() {
  const s = V.show, set = (id, v, low) => { const m = $('#m' + id); m.querySelector('i').style.width = v + '%'; m.querySelector('i').style.background = v < low ? '#d9483b' : v < low + 18 ? '#e8a02e' : '#58b368'; m.classList.toggle('low', v < low); };
  set('v', s.v, G.m % 60 > 42 ? 50 : 30); set('c', s.c, 10); set('l', s.l, 20); const x = v => cl((v + 2) / 12) * 100, m = $('#mi'); m.querySelector('.mark').style.left = x(s.i) + '%'; const z = m.querySelector('.zone'); z.style.left = x(1) + '%'; z.style.width = x(3) - x(1) + '%'; z.style.right = 'auto'; m.classList.toggle('low', Math.abs(s.i - 2) > 2.4);
  const o = $('#outbar i'); o.style.width = s.o + '%'; o.style.background = s.o > 75 ? '#d9483b' : s.o > 50 ? '#e8792e' : s.o > 30 ? '#e8a02e' : '#58b368';
  for (const [b, a] of ui.b || []) { const w = (G.ready[a] || 0) - G.m, tot = ACTIONS[a].wait || 1, left = w > 0 ? cl((w - acc / RULES.monthSeconds) / tot) : 0; b.querySelector('.cd').style.width = left * 100 + '%'; b.querySelector('.left').textContent = w > 1 && tot > 4 ? span(w) : ''; }
}
/* ---------- start */
function play() {
  Snd.start(); enter(); G = new Game(); const c = V.chair; V = view(); V.chair = c + 1; mode = 'play'; tab = 'commission'; acc = 0; paused = false; queue = []; open_ = null; let intro = !seen.intro; seen = { intro: 1 }; $('#pop').hidden = true; $('#hud').hidden = $('#tabs').hidden = false; CITIES.forEach(cityImage); panel(); size(); names(); Snd.music(tab);
  if (intro) guide('LET ME GOVERN');
}
function home() {
  mode = 'title'; const p = $('#panel'); p.className = ''; p.replaceChildren(el('div', { id: 'home', style: 'display:grid' }, el('button', { className: 'play gr', textContent: 'PLAY', onclick: play }), el('div', { className: 'two' }, el('button', { className: 'how bl', textContent: 'HOW TO PLAY', onclick: () => { Snd.start(); guide(); seen.intro = 1; } }), el('button', { className: 'how y', textContent: 'RANKING', onclick: e => look(e.currentTarget) })), best ? el('p', { textContent: `Your record: ${howLong(best)} in power` }) : '', away('https://x.com/GenevaInvestor', 'by', '@genevainvestor', 'GenevaInvestor on X'))); size();
}
$('#tabs').append(...TABS.map(([t, n]) => { const b = el('button', { textContent: '' }); b.dataset.t = t; b.setAttribute('role', 'tab'); b.append(el('canvas', { width: 120, height: 100 }), n, el('u')); b.onclick = () => go(t); return b; }));
function go(t) { if (mode !== 'play' || open_) return; tab = t; if (t === 'parliament') V.lawPop = G.desk.length ? V.t : 0; V.label = null; Snd.fx('tap'); Snd.music(t); panel(); }
const setPause = p => { paused = p; if (p && mode === 'play' && !open_) pop({ title: 'Lunch break', text: 'Everything has stopped.\nNobody noticed.', ch: LEADERS[5], mood: 'smile', a: [['BACK TO WORK', () => { paused = false; }, 'gr'], ['HOW TO PLAY', () => { paused = false; guide(); }, 'bl']] }); };
$('#bpause').onclick = () => { Snd.fx('tap'); setPause(true); };
const sndIcon = () => { $('#bsound .on').style.display = Snd.on ? '' : 'none'; $('#bsound .off').style.display = Snd.on ? 'none' : ''; }; sndIcon(); $('#bsound').onclick = () => { Snd.start(); Snd.toggle(); sndIcon(); };
document.addEventListener('visibilitychange', () => { Snd.hush(document.hidden); if (document.hidden && mode === 'play' && !open_) setPause(true); });
addEventListener('keydown', e => { const n = +e.key; if (n >= 1 && n <= 4) go(TABS[n - 1][0]); if (e.key === 'p') setPause(true); });

let last = 0, slow = 0, ft = 0, popT = 0, popO = null;
function frame(now) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (now - last) / 1000); if (dt < .030 && last) return; last = now; late += (dt - late) * .04; if (late > .048 && sharp > 1.2 && V.t > 3) { sharp = Math.max(1.2, sharp - .4); late = .033; size(); } const still = calm.matches; V.t += dt;
  if (mode === 'play' && !open_ && !paused) { acc += dt; if (acc >= RULES.monthSeconds) { acc -= RULES.monthSeconds; month(); } }
  for (const k in V.show) V.show[k] += (G[k] - V.show[k]) * Math.min(1, dt * 6); V.count += (G.R + (mode === 'play' ? RULES.regulationsMonth * acc / RULES.monthSeconds : 0) - V.count) * Math.min(1, dt * 7);
  if (still && (slow += dt) < .5 && mode !== 'end') { if (mode === 'play') meters(); return; } slow = 0;
  draw(); if (mode === 'play') { meters(); if ((ft += dt) > .08) { ft = 0; const f = $('#face'), x = f.getContext('2d'); x.setTransform(.1, 0, 0, .1, -15, 0); const g = new Pen(x); drawFace(g, V.show.o, V.t); } }
  if (open_) { if (popO !== open_) { popO = open_; popT = 0; } popT += dt; face2(popT); }
}
/* keep a running game when a new version of the page arrives */
const hot = window.claude?.hot; try { hot?.snapshot(() => mode === 'play' ? { g: { ...G, rnd: 0 }, tab, seen, chair: V.chair, city: V.city } : {}); } catch (e) {}
document.fonts?.ready.then(() => { if (mode === 'title') size(); });
function boot(d) { home(); if (d && d.g) { seen = d.seen || {}; seen.intro = 1; play(); const s = d.seen; Object.assign(G, d.g, { rnd: Math.random }); seen = s || seen; V.chair = d.chair; V.city = d.city; V.count = G.R; tab = d.tab; panel(); } }
hot?.ready ? hot.ready(boot) : boot(hot?.data);
icons(); Promise.all(['64px "Lilita One"', '64px "Luckiest Guy"', '900 64px Nunito'].map(f => document.fonts.load(f))).then(() => { icons(); for (const k in LAYER) LAYER[k] = null; names(); if (open_) fit(); }, () => {});
requestAnimationFrame(frame);
if (location.hash === '#dev') window.__game = { pop, support, europoorize, guide, EV(n) { G.nextEvent = 0; G.deck = [n]; G.m = Math.max(G.m, 13); month(); }, get G() { return G; }, get V() { return V; }, get mode() { return mode; }, act, go, month, get open() { return open_; }, step(s) { V.t += s; }, setTab(t) { tab = t; panel(); }, finish };
}
