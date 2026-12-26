/* Corporate Simulator: the rules. No drawing here, so the balance can be tested on its own. */
const RULES = {
  monthSeconds: 2.7, every: 36, calm: 36,           // no surprises before month 36, about a minute and a half
                      // a restructuring every 3 years
  risk: 33, riskStep: 8, riskImage: .3, riskManage: .08, riskStuck: 8, riskComplaint: 2, riskUnder: 6, riskIntern: -10, riskMin: 8, riskMax: 95,
  drift: { w: .7, i: 1, n: .5 }, driftNet: .02,   // work, image and networking fade every month
  manage: .3, manageTitle: .085,                    // management fades faster with every title
  contact: [0, 5, 4.8, 4.6], contactFrom: 4.4, contactFade: .94, // how much one contact is worth, title by title
  keep: 30, stuck: 42, stuckTitle: 2, stuckAgain: 18,
  lowWork: 12, lowMonths: 9, underWarn: 6, underDrop: 14,
  favor: 30, favorStep: 15, bribeMonths: 8, bribeStep: 10, bribeImage: 20, // every new favor and bribe costs more: word gets around
  badges: 3, empty: 25, idleMonths: 16
};
const TITLES = ['Intern', 'Senior Intern', 'Junior Assistant to the Assistant Manager', 'Assistant to the Assistant Manager', 'Junior Assistant Manager', 'Assistant Manager', 'Sr. Assistant Manager', 'Jr. Manager', 'Manager', 'First Among Managers', 'Almost Sr. Manager', 'Sr. Manager', 'Very Sr. Manager', 'Associate Director', 'Director Without a Team', 'Director of Something', 'Director', 'Sr. Director', 'Director of Directors', 'Assistant Vice President', 'Vice President (one of 400)', 'Sr. Vice President', 'Executive Sr. Vice President', 'Chief Something Officer', 'Interim CEO'];
const pay = L => Math.round(150 * Math.pow(1.23, L - 1));            // what is left at the end of the month
const line = L => L < 4 ? 0 : 12 + 2 * L;                            // the management this title needs
const tier = L => L < 4 ? 0 : L < 9 ? 1 : L < 14 ? 2 : L < 20 ? 3 : 4; // the office gets better
/* w work, i image, n networking, m management, c money in months of pay */
const ACTIONS = {
  task: { eff: { w: 13 } }, training: { eff: { m: 11 }, wait: 5 }, it: { eff: {}, wait: 5 }, delegate: { eff: {}, wait: 4, from: 9 },
  promo: { eff: {}, wait: 3 }, review: { eff: { i: 1 }, wait: 12 }, feedback: { eff: { w: -30, i: -30, n: -30, m: -30 }, wait: 1 }, laugh: { eff: { i: 5 }, wait: 4 }, agree: { eff: { i: 9, m: -4 }, wait: 6 }, raise: { eff: { i: -6 }, wait: 18 },
  printer: { eff: { i: 8 }, wait: 4 }, walk: { eff: { i: 6 }, wait: 3 }, allhands: { eff: { n: 14, i: -8 }, wait: 12 }, meeting: { eff: { m: 7, w: -5 }, wait: 6 }, toilet: { eff: { w: -3 }, wait: 6 }, reorg: { eff: { m: 13, n: -8 }, wait: 12, from: 14 },
  gossip: { eff: {}, wait: 4 }, weekend: { eff: { i: 7 }, wait: 5 }, high: { eff: { n: 8 }, wait: 5 }, praise: { eff: { n: 6 }, wait: 5 }, coffee: { eff: { m: 11, w: -10 }, wait: 12 }, pizza: { eff: { n: 12, c: -3 }, wait: 12 }
};
/* start: work, image, networking, management, money. Everybody is 25 or older */
const AVATARS = [
  { id: 'nephew', n: 'The Nephew', age: 26, x: 'His uncle is on the board.', s: [35, 35, 50, 5, 0], up: 'The first time he is on the list, somebody crosses him out.', dn: 'Desk tasks give 25% less.', half: 1, uncle: 1 },
  { id: 'over', n: 'The Overachiever', age: 25, x: 'She believes in hard work. Poor thing.', s: [70, 25, 10, 10, 0], up: 'Desk tasks give 25% more.', dn: 'Twice as many people ask her for more work.', extra: 1 },
  { id: 'mba', n: 'The MBA', age: 31, x: 'He has a framework. And a loan.', s: [40, 55, 20, 50, -100000], up: 'Performance reviews never go down.', dn: 'Starts 100,000 € in debt. That was the MBA.', sure: 1 },
  { id: 'changer', n: 'The Career Changer', age: 47, x: 'She has seen three of these companies die.', s: [45, 30, 15, 45, 15000], up: 'Can stay a year longer without a promotion.', dn: '5% more restructuring risk.', calm: 1 },
  { id: 'homeless', n: 'The Homeless Guy', age: 44, x: 'He came in to get warm. HR gave him a badge.', s: [60, 60, 60, 60, 0], up: 'Good at everything. He has survived worse: 6% less risk.', dn: 'None. Nobody has noticed.', street: 1 },
  { id: 'girlie', n: 'The Corporate Girlie', age: 28, x: 'She films her morning at 5 am. Then she works.', s: [35, 60, 25, 10, 0], up: 'Wins 70% of new gossip.', dn: 'Saying no costs double image.', brand: 1 }
];
/* "Can you take on more work?" Always somebody else. who: index in STAFF */
const ASKS = [
  { who: 0, x: 'It is a small thing. It has 14 attachments.' }, { who: 1, x: 'I would do it myself, but I would rather not.' }, { who: 2, x: 'You are so good at it. I have never checked, but still.' }, { who: 3, x: 'It is a growth opportunity. For me.' },
  { who: 4, x: 'I am on holiday from tomorrow. Since last month.' }, { who: 5, x: 'It was due in March. We do not know which March.' }, { who: 6, x: 'Only five minutes. I have been saying that for a week.' }, { who: 7, x: 'My cat is moving house.' },
  { who: 2, x: 'I promised the client that you would.' }, { who: 4, x: 'You looked free. You blinked.' }, { who: 1, x: 'It is not in your job description. That is why I am asking.' }, { who: 6, x: 'I already told everybody that you said yes.' }
];
/* Situations. a and b are the two answers. who: number in STAFF, or 'boss' */
const EVENTS = [
  { t: 'Convert this to PDF', x: 'A senior manager needs it today.\nIt is already a PDF.', who: 3, a: ['Convert it again', { w: 5, i: 4, n: -2 }], b: ['Explain what a PDF is', { m: 4, i: -6 }] },
  { t: 'Presentation tomorrow at 6 am', x: 'Topic: work life balance.', who: 'boss', a: ['Work all night', { w: 9, i: 5, n: -6 }], b: ['Reuse last year\'s slides', { w: -4, i: -4, n: 3 }] },
  { t: 'You were on mute', x: 'For 40 minutes.\nEverybody agreed with you.', who: 5, a: ['Say it all again', { i: -6, m: 3 }], b: ['Thank them for the input', { i: 5, m: -2 }] },
  { t: 'Somebody replied to all', x: 'Now 900 people are asking to be removed.\nThey are replying to all.', who: 6, a: ['Ask to be removed too', { n: 6, i: -5 }], b: ['Delete everything', { w: -6, i: 3 }] },
  { t: 'The company has new values', x: 'They are the old values. In blue.', who: 7, a: ['Wear the T shirt', { i: 6, n: -3 }], b: ['Ask what was wrong with the green', { n: 5, i: -6 }] },
  { t: 'Mandatory fun', x: 'Friday, 7 pm. Attendance is optional.\nAttendance is being recorded.', who: 7, a: ['Go and have fun', { n: 8, w: -5 }], b: ['Have a doctor\'s note', { n: -6, i: -3, w: 4 }] },
  { t: 'Your camera was on', x: 'The whole time.', who: 2, a: ['Call it a wellness break', { i: -5, m: 5 }], b: ['Blame IT', { i: 2, n: -6 }] },
  { t: 'A consultant asks what you do', x: 'He writes for a very long time.', who: 4, a: ['Use the word strategic', { i: 6, m: 2, w: -3 }], b: ['Tell the truth', { i: -8, w: 5 }] },
  { t: 'Somebody microwaved fish', x: 'It was you.', who: 1, a: ['Blame Tim', { n: -5, i: 3 }], b: ['Offer everybody some', { n: 5, i: -6 }] },
  { t: 'Hot desking starts today', x: '200 people. 140 desks.\nOne chair with a story.', who: 5, a: ['Arrive at 5 am', { w: 5, i: 4, n: -4 }], b: ['Work from the stairs', { n: 5, i: -4 }] },
  { t: 'Anonymous survey', x: 'Dear player, your opinion is anonymous.\nIt starts with your name.', who: 7, a: ['Everything is perfect', { i: 5, m: -2 }], b: ['Be honest', { i: -9, n: 4 }] },
  { t: 'The boss used your slide', x: 'Your name is gone.\nThe typo is still there.', who: 'boss', a: ['Say nothing', { n: 4, i: -3 }], b: ['Applaud the slide', { i: 5, m: -4 }] },
  { t: 'A birthday card is going around', x: 'For somebody called Steve.\nNobody has met Steve.', who: 5, a: ['Write "Miss you already"', { n: 5, w: -2 }], b: ['Sign as Tim', { n: -3, i: 3 }] },
  { t: 'An AI does your job in 4 seconds', x: 'It would like your feedback.', who: 2, a: ['Rate it one star', { i: -4, w: 4 }], b: ['Say it was you', { w: 10, m: -5 }] },
  { t: 'Your out of office got promoted', x: 'It answers fast and never complains.', who: 7, a: ['Ask it for advice', { m: 5, i: -4 }], b: ['Turn it off', { w: -4, i: 3 }] },
  { t: 'Back to the office', x: 'Five days a week, to join the same video call.', who: 'boss', a: ['Love the energy here', { i: 6, w: -4 }], b: ['Send your jacket', { i: -5, n: 5 }] },
  { t: 'Team building', x: 'A rope, a forest, and Brian from Legal.', who: 0, a: ['Hold the rope', { n: 7, w: -5 }], b: ['Let go of the rope', { n: -8, m: 6 }] },
  { t: 'The printer needs cyan', x: 'You are printing in black.', who: 5, a: ['Buy cyan yourself', { c: -.5, i: 5 }], b: ['Hit it', { i: -4, n: 5 }] },
  { t: 'Budget cuts', x: 'The coffee machine now accepts cards.', who: 1, a: ['Pay for everybody', { c: -1, n: 9 }], b: ['Bring a thermos', { n: -5, m: 3 }] },
  { t: 'The CEO visits your floor', x: 'Everybody walks very fast.\nThere is a traffic jam.', who: 'boss', a: ['Carry a laptop, open', { i: 8, w: -4 }], b: ['Hide in the toilet', { i: -5, w: 3 }] },
  { t: 'Meeting at noon', x: 'Lunch is not included.\nIt is mentioned, though.', who: 3, a: ['Eat a banana on camera', { i: -5, n: 5 }], b: ['Starve professionally', { i: 5, m: -3 }] },
  { t: 'The good meeting room', x: 'You booked it.\nSomebody is crying in it.', who: 4, a: ['Sit down and listen', { n: 7, w: -5 }], b: ['Point at your watch', { m: 5, n: -7 }] },
  { t: 'You found an error', x: 'In the big number.\nThe boss presented it this morning.', who: 1, a: ['Tell the boss', { i: -8, w: 6 }], b: ['It is a rounding thing', { i: 3, m: -4 }] },
  { t: 'Name the project', x: 'Two hours, twelve people, one whiteboard.\nThe project was canceled on Monday.', who: 6, a: ['Project Phoenix', { n: 5, w: -5 }], b: ['Leave after ten minutes', { n: -5, w: 5 }] },
  { t: 'The team needs a hero', x: 'It is about the dishwasher.', who: 6, a: ['Empty it', { n: 7, i: -5 }], b: ['Write a dishwasher policy', { m: 7, n: -6 }] },
  { t: 'New software', x: 'It replaces the old software.\nYou will use both.', who: 2, a: ['Join the 9 hour training', { m: 6, w: -7 }], b: ['Keep using a notebook', { w: 4, i: -5 }] },
  { t: 'You are the face of the campaign', x: 'The campaign is about mental health.\nIt launches on Sunday night.', who: 7, a: ['Smile', { i: 9, n: -4, w: -3 }], b: ['Send Tim', { i: -4, n: 3 }] },
  { t: 'Quarterly results', x: 'Best year ever.\nThere will be no bonus.', who: 'boss', a: ['Clap', { i: 6, n: -3 }], b: ['Ask why', { i: -9, n: 7 }] },
  { t: 'The elevator', x: 'You, the CEO and 14 floors.', who: 3, a: ['Talk about synergies', { i: 8, m: -3 }], b: ['Look at the numbers', { i: -3, m: 4 }] },
  { t: 'A headhunter called', x: 'Same job, same pay, different carpet.', who: 4, a: ['Mention it loudly', { i: 6, n: -7 }], b: ['Hang up', { n: 4, w: 2 }] }
];
const EARLY = ['Somebody replied to all', 'Mandatory fun', 'A consultant asks what you do', 'The good meeting room', 'Your camera was on', 'You were on mute']; // the funniest ones come first, in a random order
class Game {
  constructor(av, rnd) {
    this.av = av || AVATARS[0]; const s = this.av.s; [this.w, this.i, this.n, this.m, this.cash] = s; this.rnd = rnd || Math.random;
    this.L = 1; this.top = 1; this.mo = 0; this.ready = {}; this.since = 0; this.stuck = 0; this.low = 0; this.complaints = 0; this.under = 0; this.nr = 0; this.list = false; this.saved = false;
    this.favored = this.bribed = false; this.badges = RULES.badges; this.boss = 0; this.order = [...Array(12).keys()].sort(() => this.rnd() - .5); this.dead = null; this.last = ''; this.safe = 0; this.nextEvent = 30; this.nextPass = 23 + Math.floor(this.rnd() * 3); // the password is always the first event
    this.nextAsk = RULES.calm + 9; this.hush = 0; this.asks = []; const mix = EVENTS.map((_, k) => k).sort(() => this.rnd() - .5), soon = k => EARLY.includes(EVENTS[k].t); this.deck = [...mix.filter(k => !soon(k)), ...mix.filter(soon)]; // taken from the end
    this.idle = 0; this.idles = 0; this.ways = { demote: 0, favor: 0, bribe: 0 }; this.retire = 40;
  }
  get title() { return TITLES[this.L - 1]; }
  get years() { return Math.floor(this.mo / 12); }
  get date() { const y = Math.floor(this.mo / 12), k = this.mo % 12 + 1; return y ? `Year ${y}, month ${k}` : `Month ${k}`; }
  get left() { return RULES.every - this.mo % RULES.every; }
  get score() { return Math.round(this.mo * 500 + this.cash); }
  get isUnder() { return this.m < line(this.L); }
  contact() { const K = RULES; return this.L <= 3 ? K.contact[this.L] : K.contactFrom * Math.pow(K.contactFade, this.L - 4); }
  limit() { return RULES.stuck + RULES.stuckTitle * this.L + (this.av.calm ? 12 : 0) + RULES.stuckAgain * this.stuck; }
  /* the chance in the bar is the chance of the draw. The first round never touches a new intern, so the bar says 0 until then */
  risk() { const K = RULES; if (!this.nr) return 0;
    const base = K.risk + K.riskStep * this.nr + (50 - this.i) * K.riskImage - this.m * K.riskManage + K.riskStuck * this.stuck + K.riskComplaint * this.complaints + (this.isUnder ? K.riskUnder : 0) + (this.L < 3 ? K.riskIntern : 0) + (this.av.calm ? 5 : 0) - (this.av.street ? 6 : 0);
    // the emptier the four meters, the closer to the maximum: one empty meter hardly counts, four mean 95%
    const gap = [this.w, this.i, this.n, this.m].reduce((t, v) => t + Math.max(0, 1 - v / K.empty), 0) / 4;
    return Math.round(Math.max(K.riskMin, Math.min(K.riskMax, base + Math.max(0, K.riskMax - base) * gap * gap))); }
  /* why an action cannot be used right now, or '' */
  blocked(a) {
    const A = ACTIONS[a]; if (this.dead || this.list) return 'over';
    if (A.from && this.L < A.from) return 'title';
    if ((this.ready[a] || 0) > this.mo) return 'wait';
    if (A.eff.c && this.cash < -A.eff.c * pay(this.L)) return 'cash';
    return '';
  }
  apply(e) { for (const x of ['w', 'i', 'n', 'm']) if (e[x]) this[x] = Math.max(0, Math.min(100, this[x] + e[x])); if (e.c) this.cash += Math.round(e.c * pay(this.L)); if (e.cash) this.cash += e.cash; }
  luck() { return this.av.brand ? .7 : .55; }
  act(a, arg) {
    if (this.blocked(a)) return null; this.idle = 0; const A = ACTIONS[a], e = { ...A.eff }, r = { a, arg, e };
    if (e.n > 0) e.n = Math.round(e.n * this.contact());
    if (a === 'task') { if (arg === this.last) { e.w = Math.round(e.w / 2); r.again = true; } this.last = arg; if (this.av.half) e.w = Math.round(e.w * .75); if (this.av.extra) e.w = Math.round(e.w * 1.25); }
    if (a === 'delegate') e.w = Math.round(8 + this.m * .14);
    if (a === 'review') { e.m = Math.round(-6 + this.rnd() * 20); if (this.av.sure) e.m = Math.max(2, e.m); }
    if (a === 'raise') { r.win = this.rnd() < .15; if (r.win) { e.c = 6; e.i = 2; } }
    if (a === 'gossip') { r.win = arg === undefined ? this.rnd() < this.luck() : arg; e.i = r.win ? 12 : -12; }
    if (a === 'it') Object.assign(e, { good: { m: 5 }, soso: { w: 4 }, bad: { i: -6 } }[arg]);
    if (a === 'toilet') this.safe = this.mo + 4;
    if (a === 'promo') { if (this.n >= 100 && this.L < TITLES.length) { r.win = true; this.promote(1); } else { r.win = false; e.i = -3; } }
    if (A.wait) this.ready[a] = this.mo + A.wait;
    this.apply(e); return r;
  }
  promote(d) { this.L = Math.max(1, this.L + d); this.top = Math.max(this.top, this.L); this.since = this.mo; this.stuck = 0; this.under = 0; if (d > 0) { this.n = RULES.keep; this.boss++; this.favored = this.bribed = false; } }
  /* the ways out of the list: [id, possible, why not] */
  outs() {
    const K = RULES, bribe = (K.bribeMonths + K.bribeStep * this.ways.bribe) * pay(this.L), fav = Math.min(90, K.favor + K.favorStep * this.ways.favor), o = [
      ['demote', this.L > 1 && this.badges > 0, this.L < 2 ? 'You are already an intern.' : 'HR has run out of intern badges.'],
      ['favor', !this.favored && this.i >= fav && this.n >= fav, this.favored ? 'Once per boss.' : `Needs image ${fav} and network ${fav}.`],
      ['bribe', !this.bribed && this.i >= K.bribeImage && this.cash >= bribe, this.bribed ? 'Once per boss.' : `Needs ${bribe.toLocaleString('en-US')} € and image ${K.bribeImage}.`]];
    if (this.L === TITLES.length) o.push(['parachute', true, '']); return o;
  }
  resolve(id) {
    if (!this.list) return null; const e = {}; this.list = false; this.complaints = 0; this.idle = 0;
    if (id === 'favor') { e.i = -Math.round(this.i); e.n = -Math.round(this.n); this.favored = true; }
    else if (id === 'bribe') { e.i = -Math.round(this.i); e.cash = -this.cash; this.bribed = true; }
    else if (id === 'demote') { this.badges--; this.promote(1 - this.L); this.boss++; this.favored = this.bribed = false; e.n = 20 - Math.round(this.n); if (this.i < 30) e.i = 30 - Math.round(this.i); }
    else if (id === 'parachute') { this.cash = Math.round(this.cash > 0 ? this.cash * 2 : this.cash); this.dead = 'parachute'; }
    else this.dead = 'fired';
    if (this.ways[id] !== undefined) this.ways[id]++; this.apply(e); return e;
  }
  /* one month passes; returns what happened */
  tick() {
    const out = [], K = RULES; if (this.dead || this.list) return out; const bar = this.risk(); this.mo++; const D = K.drift;
    this.cash += pay(this.L); this.w -= D.w; this.i -= D.i; if (this.n < 100) this.n -= D.n + K.driftNet * this.L; this.m -= K.manage + K.manageTitle * this.L; this.apply({ w: 1e-9, i: 1e-9, n: 1e-9, m: 1e-9 });
    const early = this.mo < K.calm; this.low = this.w < K.lowWork && !early ? this.low + 1 : 0; if (this.low >= K.lowMonths) { this.low = 0; this.complaints++; this.apply({ i: -5 }); out.push({ complaint: { i: -5 } }); }
    this.under = this.isUnder && !early ? this.under + 1 : 0; if (this.under === K.underWarn) out.push({ warn: 1 }); if (this.under >= K.underDrop) { const from = this.title; this.promote(-1); this.m = Math.max(this.m, line(this.L) + 10); this.apply({ i: -5 }); out.push({ drop: { from, to: this.title } }); }
    if (!early && this.L < TITLES.length && this.mo - this.since > this.limit()) { this.stuck++; this.apply({ i: -6 }); out.push({ stuck: this.stuck }); }
    if (early) this.idle = 0; else if (++this.idle >= K.idleMonths) { this.idle = 0; this.idles++; this.apply({ i: -6 }); out.push({ idle: this.idles }); }
    if (this.mo === 60 || this.mo === 120 || this.mo === 240) out.push({ gift: this.mo / 12 }); if (this.mo === this.retire * 12) { out.push({ retire: this.retire }); this.retire += 10; }
    if (this.mo % K.every === 0) {
      const p = bar; this.nr++; const hit = this.rnd() * 100 < p;
      if (this.nr === 1) out.push({ list: 'first', p }); else if (!hit) { out.push({ list: 'safe', p }); this.complaints = 0; } else if (this.av.uncle && !this.saved) { this.saved = true; out.push({ list: 'uncle', p }); } else { this.list = true; out.push({ list: 'hit', p }); }
      this.hush = this.mo; return out;
    }
    if (out.length) this.hush = this.mo; if (early && this.mo >= this.nextPass && !out.length && this.safe <= this.mo && this.left > 2) { this.nextPass = this.mo + 62 + Math.floor(this.rnd() * 30); this.nextEvent = this.mo + 6 + Math.floor(this.rnd() * 3); this.hush = this.mo; return [{ password: 1 }]; }
    if (early && this.nextPass > 36 && !out.length && this.safe <= this.mo && this.left > 2 && this.mo >= this.nextEvent) { this.nextEvent = this.mo + 7 + Math.floor(this.rnd() * 3); this.hush = this.mo; if (!this.deck.length) this.deck = EVENTS.map((_, k) => k).sort(() => this.rnd() - .5); return [{ event: this.deck.pop() }]; } // nothing in the first minute, then one or two situations before the first restructuring
    if (out.length || early || this.safe > this.mo || this.left < 3 || this.mo - this.hush < 3) return out;
    const ramp = Math.max(0, 4 - 3 * (this.mo - K.calm) / 12); // a little calmer in year 3, full speed soon after year 4
    if (this.mo >= this.nextPass) { this.nextPass = this.mo + 62 + Math.floor(this.rnd() * 30); this.hush = this.mo; return [{ password: 1 }]; } // the password expires every 5 to 8 years
    if (this.mo >= this.nextAsk) {
      this.nextAsk = this.mo + (this.w > 80 || this.av.extra ? 7 : 9) + Math.round(ramp) + Math.floor(this.rnd() * 4); this.hush = this.mo; if (!this.asks.length) this.asks = ASKS.map((_, k) => k).sort(() => this.rnd() - .5); out.push({ ask: this.asks.pop() });
    } else if (this.mo >= this.nextEvent) {
      this.nextEvent = this.mo + 6 + Math.round(ramp) + Math.floor(this.rnd() * 3); this.hush = this.mo; if (!this.deck.length) this.deck = EVENTS.map((_, k) => k).sort(() => this.rnd() - .5); out.push({ event: this.deck.pop() });
    }
    return out;
  }
  answer(e) { this.idle = 0; this.apply(e); return e; }
  askEff(yes) { return yes ? { w: 4, i: 1, n: -5 } : { i: this.av.brand ? -10 : -5 }; }
}
if (typeof module !== 'undefined') module.exports = { RULES, TITLES, ACTIONS, AVATARS, ASKS, EVENTS, Game, pay, line, tier };
