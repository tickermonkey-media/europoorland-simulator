/* Questions, result and windows */
const SITE = 'https://t-monkey.com/europoor-calculator/';
const $ = id => document.getElementById(id), show = id => { for (const s of ['start', 'quiz', 'res']) $(s).hidden = s !== id; scrollTo(0, 0); };

/* the visitor's answers. cur: currency, wage: yearly, age, saved: button number. home: 0 no, 1 mortgage, 2 paid. parents: lives with them, for the numbers the same as rent */
let A = { cur: 'EUR', wage: null, age: null, home: null, saved: null }, step = 0, M = [], all = false;
{ let z = ''; try { z = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
A.cur = { 'Europe/Zurich': 'CHF', 'Europe/London': 'GBP', 'Europe/Belfast': 'GBP', 'Asia/Tokyo': 'JPY' }[z] || (!z || /^(Europe|Africa|Atlantic|Arctic)\//.test(z) ? 'EUR' : 'USD'); }


const money = eur => plain(eur * RATE[A.cur]);
function plain(v) { const p = v >= 1e5 ? 1e3 : v >= 1e4 ? 100 : v >= 1e3 ? 10 : 1; return new Intl.NumberFormat('en-US', { style: 'currency', currency: A.cur, maximumFractionDigits: 0 }).format(Math.round(v / p) * p).replace(/\u00a0/g, ' '); }
const short = v => { const f = (o) => new Intl.NumberFormat('en-US', { notation: 'compact', ...o }).format(v), t = f({ style: 'currency', currency: A.cur }); return /^[A-Z]{3}/.test(t) ? f() : t; };
/* whose prices: the country of the currency (dollars: USA, francs: Switzerland), or for euros and the rest the country of the city */
const home = () => A.cur !== 'EUR' && Object.keys(COUNTRY).find(c => COUNTRY[c].cur === A.cur) || M[0].c;
const pc = p => Math.max(1, Math.min(99, Math.round(p)));
const th = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
const place = x => `${x.n}, ${COUNTRY[x.c].n}`;

/* the titles, from the bottom to the top: score below, name, line */
const LEVEL = [
  [0, 'The Neet', 'No job, no school, no alarm clock.'],
  [10, 'The Unpaid Intern', 'Paid in experience. The bakery does not accept it.'],
  [22, 'The Europoor', 'Two degrees, one radiator.'],
  [34, 'The Eternal Flatmate', 'Knows whose yogurt that is.'],
  [46, 'The Hand Luggage Traveler', 'Two weeks away, one small bag, three sweaters worn at the gate.'],
  [57, 'The Perfectly Average European', 'Statistically, you are everybody.'],
  [67, 'The One Who Orders Starters', 'And looks at the price only once.'],
  [77, 'The Good Olive Oil Buyer', 'It has a harvest date. You checked.'],
  [86, 'The Dentist\u2019s Favorite', 'You go twice a year, on purpose.'],
  [92, 'The Rich, But Only in Europe', 'When politicians say they will tax the rich, they mean you.'],
  [96, 'The Honorary Euroboomer', 'You own things. You do not remember all of them.'],
  [101, 'The Monaco Resident', 'On paper, at least 183 days a year.']
];
/* the Neet has no wage, little saved and is under 65 */
const levelOf = A => !A.eur && A.saved < 3 && A.age < 4 ? 0 : Math.max(1, LEVEL.findIndex((l, i) => i && score(A) < l[0]));

/* questions */
const Q = [
  { t: 'What do you make in a year?', p: 'Full time, before tax, bonus included.' },
  { t: 'How old are you?', o: AGES },
  { t: 'Do you own your home?', o: ['No, I live with my parents', 'No, I rent', 'Yes, with a mortgage', 'Yes, and it is paid'] },
  { t: 'How much do you have in the bank and in investments?', p: 'With your partner, if you share money. Without your home and your work pension.' }
], KEY = ['wage', 'age', 'home', 'saved'];
function ask() {
  const q = Q[step], box = $('quiz'); show('quiz');
  box.innerHTML = `<div class="top"><button id="back">BACK</button><div class="bar" role="img" aria-label="Question ${step + 1} of 4">${[0, 1, 2, 3].map(i => `<i${i <= step ? ' class="on"' : ''}></i>`).join('')}</div></div><canvas class="peek" aria-hidden="true"></canvas><div class="card"><h2 tabindex="-1">${q.t}</h2>${q.p ? `<p class="soft">${q.p}</p>` : ''}<div class="opt" id="ans"></div></div>`;
  peek(box.querySelector('canvas'));
  $('back').onclick = () => step ? (step--, ask()) : show('start');
  const ans = $('ans'), pick = (k, v) => { if (k === 'home') { A.parents = !v; v = Math.max(0, v - 1); } A[k] = v; step < 3 ? (step++, ask()) : result(); };
  if (!step) {
    const ph = () => Math.round(nice(38000 * RATE[A.cur])).toLocaleString('en-US'), top = ['EUR', 'USD', 'GBP', 'CHF', 'JPY'];
    ans.innerHTML = `<div class="money"><input id="w" inputmode="numeric" autocomplete="off" aria-label="Yearly wage" placeholder="${ph()}"><select id="cur" aria-label="Currency">${top.map(c => `<option${c === A.cur ? ' selected' : ''}>${c}</option>`).join('')}</select></div><p id="hint" aria-live="polite"></p><button class="k" id="next">NEXT</button><button class="t" id="none">I have no wage right now</button>`;
    const w = $('w'), read = () => +w.value.replace(/\D/g, '').slice(0, 12), upd = () => { const v = read(); w.value = v ? v.toLocaleString('en-US') : ''; $('hint').textContent = !v ? 'Your answers stay on your device.' : v / RATE[A.cur] < 4000 ? `That is ${plain(v / 12)} a month. Is it the whole year?` : `About ${plain(v / 12)} a month.`; };
    if (A.wage) w.value = A.wage; upd(); w.oninput = upd; $('cur').onchange = e => { A.cur = e.target.value; w.placeholder = ph(); upd(); };
    const next = () => { const v = read(); if (!v) { $('hint').textContent = 'Type your yearly wage first.'; w.focus(); return; } pick('wage', v); };
    $('next').onclick = next; w.onkeydown = e => { if (e.key === 'Enter') next(); }; $('none').onclick = () => pick('wage', 0);
  } else {
    const o = step === 3 ? (s => s.map((v, i) => i ? `${plain(s[i - 1])} to ${plain(v)}` : `Less than ${plain(v)}`).concat(`More than ${plain(s[4])}`))(steps(A.cur)) : q.o;
    ans.innerHTML = o.map((t, i) => `<button data-i="${i}">${t}</button>`).join('');
    ans.onclick = e => { const b = e.target.closest('button'); if (b) pick(KEY[step], +b.dataset.i); };
    box.querySelector('h2').focus({ preventScroll: true });
  }
}

/* three pay curves on one money axis, with the visitor's line through all of them */
function map() {
  const v = $('map'), W = v.clientWidth || 340, RH = 104, H = RH * 3 + 26, lo = Math.log(1500), hi = Math.log(4e5), c = home(), x = e => (Math.log(e) - lo) / (hi - lo) * W, n = 120;
  const me = Math.max(5, Math.min(W - 5, x(Math.max(A.eur, 1500)))), R = [['Europe', europePct], ['USA', e => farPct('US', e, c)], ['World', e => worldPct(buys(e, c))]];
  const P = R.map(([, f]) => { const d = []; for (let i = 0; i <= n; i++) { const e = Math.exp(lo + (hi - lo) * i / n); d.push([W * i / n, f(e * 1.04) - f(e / 1.04)]); } const q = d.map((v, i) => { let t = 0, k = 0; for (let j = -10; j <= 10; j++) { const u = d[i + j]; if (u) { const g = Math.exp(-j * j / 32); t += u[1] * g; k += g; } } return t / k; }), m = Math.max(...q); return d.map((v, i) => [v[0], q[i] / m]); });
  const poly = (d, y) => d.map(q => `${q[0].toFixed(1)},${(y - q[1] * 58).toFixed(1)}`).join(' ');
  let s = ''; R.forEach(([nm], i) => { const y = RH * (i + 1), d = P[i]; s += `<polygon points="0,${y} ${poly(d, y)} ${W},${y}" fill="#eadfbf"/><clipPath id="cp${i}"><rect x="0" y="0" width="${me}" height="${H}"/></clipPath><polygon clip-path="url(#cp${i})" points="0,${y} ${poly(d, y)} ${W},${y}" fill="#4a6fd0"/><polyline points="${poly(d, y)}" fill="none" stroke="#1c1721" stroke-width="2.5"/><line x1="0" x2="${W}" y1="${y}" y2="${y}" stroke="#1c1721" stroke-width="2.5"/>`; });
  R.forEach(([nm, f], i) => { const y = RH * i + 26; s += `<line x1="${me}" x2="${me}" y1="${y + 12}" y2="${RH * (i + 1)}" stroke="#d9483b" stroke-width="4"/><text x="0" y="${y}" font-size="19" font-family="Lilita One" fill="#1c1721">${nm}</text><text x="${W}" y="${y}" text-anchor="end" font-size="22" font-family="Lilita One" fill="#d9483b">${th(pc(f(A.eur)))} percentile</text>`; });
  for (const e of [5e3, 2e4, 6e4, 2e5]) { const t = nice(e * RATE[A.cur]); s += `<text x="${x(t / RATE[A.cur])}" y="${H - 4}" text-anchor="middle" font-size="14" font-weight="700" fill="#64566a">${short(t)}</text>`; }
  v.setAttribute('viewBox', `0 0 ${W} ${H}`); v.style.height = H + 'px'; v.innerHTML = s;
}
const row = (n, p) => `<div class="row"><span>${n}</span><u><s style="width:${Math.max(1, Math.min(100, p))}%"></s></u><b>${pc(p)}%</b></div>`;
function countries() {
  const some = ['CH', 'UK', 'DE', 'NL', 'FR', 'IT', 'ES', 'PL', 'PT', 'RO'];
  $('cl').innerHTML = (all ? EUROPE : some).map(c => ({ c, p: wagePct(c, A.eur) })).sort((a, b) => a.p - b.p).map(x => row(COUNTRY[x.c].n, x.p)).join(''); $('cm').textContent = all ? 'SHOW FEWER' : 'SHOW ALL 30 COUNTRIES';
}
function result() {
  A.eur = A.wage / RATE[A.cur]; M = matches(A); all = false;
  const m = M[0], L = levelOf(A), ew = europePct(A.eur), hc = home(), d = hc === 'US' ? A.wage : buys(A.eur, hc), S = stateOf(d), [sa, sb] = band(EURO, A, null), age = AGES[A.age].toLowerCase();
  const usd = v => '$' + (Math.round(v / 100) * 100).toLocaleString('en-US'), worth = hc === 'US' ? '' : `At US prices, your wage is worth about ${usd(d)} a year.`;
  const state = !A.eur ? '' : S.low && S.gap < -4 ? `<p class="big">Below Mississippi</p><p class="soft">${worth} Mississippi has the lowest pay in the USA: the typical full time worker makes ${usd(S.v)}.</p>` : S.high && S.gap > 4 ? `<p class="big">Above Washington, DC</p><p class="soft">${worth} Washington, DC has the best pay in the USA: the typical full time worker makes ${usd(S.v)}.</p>` : `<p class="big">${S.n}</p><p class="soft">${worth} The typical full time worker there makes ${usd(S.v)}.</p>`;
  const saved = sb >= 99.5 ? `You are in the top ${Math.max(1, Math.round(100 - sa))}% of euro area households.` : sa < 1 ? `You are in the bottom ${Math.round(sb)}% of euro area households.` : `Between ${Math.round(sa)}% and ${Math.round(sb)}% of euro area households have less than you.`;
  const sav = `<div class="up"><canvas class="peek" aria-hidden="true"></canvas><section class="card"><h2>Your savings and your home</h2><div class="two"><div><p>${saved}</p><p class="soft">The typical euro area household aged ${age} has ${money(EURO.fam[A.age] * 1000)}.</p></div><div><p>${A.home ? 'You own your home.' : A.parents ? 'You live with your parents.' : 'You rent your home.'}</p><p class="soft">${Math.round(EURO.oa[A.age])}% of euro area households aged ${age} own their home.</p></div></div></section></div>`;
  $('res').innerHTML = `
${A.eur ? `<section class="card"><h1 class="h">You make more than ${pc(ew)}% of workers in Europe</h1><svg id="map" role="img" aria-label="Your place on the pay curves of Europe, the USA and the world"></svg><small>Full time workers in Europe and the USA, all adults in the world. ${hc === 'US' ? 'The world is' : 'The USA and the world are'} adjusted for prices.</small></section>` : sav}
<div class="up"><canvas class="peek" id="me" aria-hidden="true"></canvas><section class="card gold"><p class="soft">Your title</p><h1>${LEVEL[L][1]}</h1><p>${LEVEL[L][2]}</p><button id="lb" aria-expanded="false" aria-controls="lv">SEE ALL LEVELS</button><ol id="lv" hidden>${LEVEL.map((l, i) => `<li${i === L ? ' class="on" aria-current="true"' : ''}><span>${i + 1}</span><b>${l[1]}${i === L ? ' (you)' : ''}</b><p>${l[2]}</p></li>`).reverse().join('')}</ol></section></div>
<div class="up"><canvas class="peek" aria-hidden="true"></canvas><section class="card"><h2>You have the finances of someone in</h2><div class="two"><div><p class="big">${place(m)}</p><p class="soft">Also close: ${place(M[1])} and ${place(M[2])}.</p></div>${state ? `<div><p class="soft">In the USA, that is</p>${state}</div>` : ''}</div></section></div>
${A.eur ? `<section class="card"><h2>Your wage across Europe</h2><p class="soft">Share of full time workers who make less than you.</p><div class="list" id="cl"></div><button id="cm"></button><p class="soft">And across the ocean, adjusted for prices:</p><div class="list">${['CA', 'AU', 'NZ'].map(c => row(COUNTRY[c].n, farPct(c, A.eur, hc))).join('')}</div></section>` : ''}
${A.eur ? sav : ''}
<button id="again">START AGAIN</button>
<details><summary>Where the numbers come from</summary>
<p><b>Wages.</b> Eurostat Structure of Earnings Survey 2022, full time, companies with 10 people or more, brought to 2025 with Eurostat average salaries. Newer national figures for Switzerland, Norway, the UK, the USA, Canada, Australia and New Zealand, with OECD figures for the lowest and top 10%. Between the official points we draw a curve, so read every percentage as "about".</p>
<p><b>World.</b> World Inequality Report 2026: income before tax per adult. Your wage is compared with all adults, also those without a job.</p>
<p><b>US states.</b> Bureau of Labor Statistics, typical full time pay by state 2023, brought to 2026 with the national figure.</p>
<p><b>Savings and homes.</b> European Central Bank household survey 2023, 22 countries. Eurostat 2025 for homes by country.</p>
<p><b>Prices and exchange rates.</b> World Bank price levels 2025, European Central Bank rates of 24 December 2026. We do not know where you live, so we use the prices of ${COUNTRY[hc].n}, the country of your ${hc === m.c && A.cur === 'EUR' ? 'city' : COUNTRY[hc].cur === A.cur ? 'currency' : 'city'}.</p>
<p><b>Your city.</b> Nobody publishes savings by city. We mix regional wages with the savings and homes of the country. Your title is 60% wage and 40% savings for your age.</p><p>Satire with real data. Not financial advice.</p></details>`;
  show('res'); for (const c of $('res').querySelectorAll('.peek')) c.id === 'me' ? peek(c, LADDER[L], .5) : peek(c); if (A.eur) { map(); countries(); $('cm').onclick = () => { all = !all; countries(); }; }
  $('lb').onclick = () => { const h = $('lv').hidden = !$('lv').hidden; $('lb').textContent = h ? 'SEE ALL LEVELS' : 'HIDE THE LEVELS'; $('lb').setAttribute('aria-expanded', !h); };
  $('again').onclick = () => { A = { ...A, wage: null, age: null, home: null, saved: null }; step = 0; M = []; show('start'); };
}
let rw = innerWidth; addEventListener('resize', () => { if (innerWidth !== rw && !$('res').hidden && A.eur) map(); rw = innerWidth; });

/* share and windows */
let tt; function toast(t) { $('toast').textContent = t; $('toast').hidden = false; clearTimeout(tt); tt = setTimeout(() => $('toast').hidden = true, 2600); }
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); toast(ok); } catch (e) { win('<h2>Copy this</h2><code></code>'); $('box').querySelector('code').textContent = t; } }
async function share() {
  const t = $('res').hidden ? `How much of a Europoor are you? ${SITE}` : `My title: ${LEVEL[levelOf(A)][1]}. My finances: someone in ${place(M[0])}. How much of a Europoor are you? ${SITE}`;
  if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: t }); return; } catch (e) { if (e.name === 'AbortError') return; }
  copy(t, 'Copied. Paste it anywhere.');
}
let last; function win(h) { if ($('pop').hidden) last = document.activeElement; $('box').innerHTML = h + '<button id="x">CLOSE</button>'; $('pop').hidden = false; $('x').onclick = shut; $('x').focus({ preventScroll: true }); $('box').scrollTop = 0; }
function shut() { $('pop').hidden = true; last?.focus?.({ preventScroll: true }); }
$('pop').onclick = e => { if (e.target.id === 'pop') shut(); }; addEventListener('keydown', e => { if (e.key === 'Escape' && !$('pop').hidden) shut(); });
/* the small i: only these three things */
$('info').onclick = () => win('<p>Published by <a href="https://t-monkey.com/" target="_blank" rel="noopener">T-Monkey Media</a></p><a class="btn" href="https://t-monkey.com/europoor-simulator/" target="_blank" rel="noopener">EUROPOOR SIMULATOR</a><a class="btn k" href="https://ko-fi.com/tipthemonkey" target="_blank" rel="noopener">BUY ME A COFFEE</a>');
$('share').onclick = share; hill($('hill'));
$('go').onclick = () => { step = 0; ask(); };
/* a new version of the page keeps the answers */
const hot = window.claude?.hot; hot?.snapshot(() => ({ A, step, on: ['start', 'quiz', 'res'].find(s => !$(s).hidden) }));
const boot = d => { if (d?.A && !('live' in d.A)) { A = d.A; step = d.step; if (d.on === 'quiz') ask(); else if (d.on === 'res') result(); } };
hot?.ready ? hot.ready(boot) : boot(hot?.data);
