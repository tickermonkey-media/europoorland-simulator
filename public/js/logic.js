/* Europoorland Simulator: the rules. No drawing here, so the balance can be tested on its own. */
const RULES = {
  monthSeconds: 2.2,
  start: { v: 58, c: 50, l: 62, o: 15, i: 2 },
  lobsterEat: 0.5, lobsterEatYear: [0.022, 8, 0.008],     // leaders eat every month, and more each year: a lot more for 8 years, then only a little
  outrageBase: -0.5, outragePer1000: [0.01, 10, 0.004],   // every regulation makes citizens angrier for good. After 10,000 they get used to it
  inflationOutrage: 0.36, votesDrift: 0.28, capitalDrift: 0.35, regulationsMonth: 104,
  electionNeed: 50, lostElection: 8, eventMonths: [7, 12],
  per1000: .5,                                // and each new thousand is felt at once
  idleMonths: 8, idleOutrage: 5               // a player who does nothing gets a warning and angrier citizens
};
/* grows fast up to a point, then slowly */
const grow = ([fast, until, slow], x) => fast * Math.min(x, until) + slow * Math.max(0, x - until);
const CITIES = ['Paris', 'Rome', 'Berlin', 'Madrid', 'Lisbon', 'Athens', 'Vienna', 'Amsterdam'];
/* v votes, c political capital, l lobsters, o outrage, i inflation (arrives slowly), R regulations */
const ACTIONS = {
  regulate: { eff: { c: -6, l: 6, o: 3, i: .1, R: 50 }, wait: 1 },
  simplify: { eff: { v: -15, c: -40, l: -25, o: -30, i: -1.5, R: 1 }, wait: 24, need: 40 },
  yes: { eff: { v: -3, c: 6, l: 6, o: 3, R: 200 } },
  no: { eff: { v: 5, c: -3, l: -6, o: -4 } },
  draft: { eff: { v: 12, c: -20, l: -15, o: -8 }, wait: 12, need: 20 },
  banquet: { eff: { c: 8, l: 5, o: 2 }, wait: 4 },
  condemn: { eff: { c: 3, l: 2, o: 1 }, wait: 6 },
  paris: { eff: { c: 4, l: 3, o: 2 }, wait: 6 },
  chair: { eff: { c: -15, l: 4, o: 1 }, wait: 24, need: 15 },
  print: { eff: { v: 4, c: 5, l: 5, o: -5, i: 1.5 }, wait: 3 },
  hike: { eff: { v: -4, c: -4, l: -4, o: 5, i: -1.5 }, wait: 3 },
  whatever: { eff: { v: 8, c: 10, l: 10, o: -10, i: .5 }, wait: 60 }
};
/* Situations. a and b are the two answers: text, then what it does. who: face on the card. big: a crisis, never in the first year. */
const EVENTS = [
  { t: 'A start up was found', x: 'It has nine employees and an idea.', who: 'PRES', a: ['Regulate it', { l: 5, o: 3, R: 50 }], b: ['Wait until it leaves', { v: -4, o: 1 }] },
  { t: '400 tractors outside', x: 'The farmers would like a word.', who: 'JOAO', a: ['Apologize', { c: -8, o: -6 }], b: ['Parking fines', { l: 3, o: 6 }] },
  { t: 'A citizen understood a form', x: 'All of it. On the first try.', who: 'REMI', a: ['Change the form', { R: 100, l: 4, o: 3 }], b: ['Give him a medal', { v: 5, c: -4 }] },
  { t: 'It is August', x: 'The building is empty. So is the fridge.', who: 4, a: ['Go to the beach', { o: -5, l: -6 }], b: ['Meeting anyway', { c: 6, o: 3 }] },
  { t: 'The translators are on strike', x: 'Nobody knows what they want.', who: 1, a: ['Speak slowly', { c: -6 }], b: ['Pay in shrimp', { l: -8, c: 4 }] },
  { t: 'A journalist saw the caviar', x: 'He has a photo.', who: 'LUCIA', a: ['Say it is jam', { o: 5 }], b: ['Offer him some', { l: -8, v: 3 }] },
  { t: 'A small country wants to join', x: 'It brought its own chair.', who: 0, a: ['Welcome!', { c: 8, l: -7 }], b: ['Wait here 20 years', { v: 3, o: 2 }] },
  { t: 'One leader will not sign', x: 'He has not read it. He just won\'t.', who: 2, a: ['Extra lobster', { l: -9, c: 8 }], b: ['A very firm letter', { c: -6, v: 2 }] },
  { t: 'Where did the money go?', x: 'Somebody asked. In public.', who: 'PABLO', a: ['Form a committee', { R: 80, c: 3, o: 4 }], b: ['Look for it', { c: -7, o: -5 }] },
  { t: 'Nobody can afford a home', x: 'Average buyer: 61, with help from mamma.', who: 'MARIO', a: ['Free train ticket', { v: 3, o: 5 }], b: ['Build homes', { c: -14, o: -9 }] },
  { t: 'The pension fund is empty', x: 'There was a sandwich in it. It is gone too.', who: 'AHMED', a: ['Print a little', { i: 1.4, o: -4 }], b: ['Retire at 75', { c: 6, o: 8 }] },
  { t: 'Invited to the G7', x: 'Seven leaders. Nineteen courses. One group photo.', who: 0, mood: 'grin', a: ['Go, with a big bag', { l: 14, o: 7 }], b: ['Send a postcard', { l: -5, o: -4, v: 3 }] },
  { t: 'Europoor debt crisis', x: 'Somebody finally added up the bills.', who: 5, big: 1, a: ['Cut everything', { l: -16, o: 12, i: -1 }], b: ['Borrow to pay the debt', { l: -12, o: 8, i: 1.8, c: -6 }] },
  { t: 'Financial crisis from America', x: 'A bank you never heard of owned your bank.', who: 'REMI', big: 1, a: ['Save the banks', { l: -10, o: 14, c: 8 }], b: ['Let them fall', { l: -16, o: 8, c: -8 }] },
  { t: 'War at the doorstep', x: 'Very close. Prices react before the leaders do.', who: 1, big: 1, a: ['Send help', { i: 2, o: 6, c: -8, v: 4 }], b: ['Send a statement', { i: 2.4, o: 11, c: 4 }] },
  { t: 'Energy crisis', x: 'The gas has left. The bills have arrived.', who: 'AHMED', big: 1, a: ['Buy gas at any price', { i: 2.8, o: 4 }], b: ['Suggest sweaters', { i: 1.2, o: 12 }] },
  { t: 'Germany wants to close its nuclear plants', x: 'They work. That made everybody suspicious.\nDoes the Commission support it?', who: 'PRES', a: ['Yes, close them', { i: 2.8, o: -10, v: 4 }], b: ['No, keep them', { i: -1.4, o: 9, v: -4 }] },
  { t: 'America caught a rocket', x: 'With giant chopsticks. It landed standing up.', who: 0, a: ['Not impressed', { l: 3, o: 4 }], b: ['Call it a toy', { l: 3, o: 4 }] },
  { t: 'America built AGI', x: 'It read all our regulations in one second. Then it cried.', who: 3, a: ['Ours will have a stamp', { c: 4, o: 5 }], b: ['Can it make cheese?', { c: 4, o: 5 }] },
  { t: 'China built a city last week', x: 'We are still choosing the font for the sign.', who: 5, a: ['Too fast. Not serious', { c: 3, o: 4 }], b: ['Check the font again', { R: 100, o: 4 }] },
  { t: 'The rich are leaving', x: 'They took the taxes with them.', who: 4, a: ['Tax whoever stays', { l: 7, o: 8 }], b: ['Ask them nicely', { c: -6, l: -4 }] },
  { t: 'The trains are late', x: 'All of them. Even the one that never left.', who: 'REMI', a: ['Redefine late', { R: 80, l: 3, o: 4 }], b: ['Fix the tracks', { c: -10, o: -7 }] },
  { t: 'Tourists everywhere', x: 'There are nine citizens left in the center.', who: 'JOAO', a: ['More tourists', { l: 8, o: 7 }], b: ['Homes for locals', { l: -7, o: -6, v: 3 }] },
  { t: 'Football final tonight', x: 'Nobody will notice anything until midnight.', who: 'AHMED', mood: 'grin', a: ['Pass 5 laws at halftime', { R: 500, l: 8, o: 2 }], b: ['Watch the game', { o: -6, l: -2 }] },
  { t: 'Butter is a luxury now', x: 'It has its own security guard.', who: 'LUCIA', a: ['Recommend dry bread', { l: 2, o: 8 }], b: ['Pay for the butter', { i: 1.2, o: -6 }] },
  { t: 'The website crashed', x: 'It cost 40 million and opens on Tuesdays.', who: 'PRES', a: ['Buy a second one', { c: -6, l: 5, o: 3 }], b: ['Go back to paper', { R: 100, v: 2, o: 2 }] },
  { t: 'It is 42 degrees', x: 'The air conditioner needs a permit. It arrives in winter.', who: 'MARIO', a: ['Allow fans on Sundays', { R: 50, l: 2, o: 7 }], b: ['Cool rooms for all', { c: -9, o: -7 }] },
  { t: 'Young people move to Australia', x: 'They pour coffee there for three times the money.', who: 'LUCIA', a: ['Ask them to call more', { v: -2, o: 5 }], b: ['Better wages here', { i: 1.3, c: -5, o: -8 }] },
  { t: 'Cyber attack', x: 'The password was password.', who: 3, big: 1, a: ['Change it to password1', { c: 3, l: -6, o: 7 }], b: ['Hire somebody young', { c: -8, l: -4, v: 3 }] },
  { t: 'The Vikings found oil', x: 'They saved the money. All of it. For later.', who: 2, a: ['Laugh at them', { l: 4, o: 5 }], b: ['Ask for a loan', { c: -7, l: 5, o: -2 }] }
];
class Game {
  constructor(rnd) {
    Object.assign(this, RULES.start); this.rnd = rnd || Math.random;
    this.m = 0; this.R = 0; this.desk = []; this.queue = []; this.ready = {}; this.cities = [];
    this.offended = 0; this.hostile = 0; this.dead = null; this.lost = 0; this.won = 0; this.deck = []; this.nextEvent = 5; this.idle = 0; this.idles = 0;
    this.log = [];
  }
  /* the first year is counted in months, then year 1 month 1 and so on */
  get date() { const y = Math.floor(this.m / 12), k = this.m % 12 + 1; return y ? `Year ${y}, month ${k}` : `Month ${k}`; }
  get years() { return Math.floor(this.m / 12); }
  lawCost() { return (this.offended > this.m || this.hostile > this.m) ? 2 : 1; }
  /* why an action cannot be used right now, or '' */
  blocked(a) {
    const A = ACTIONS[a], w = (this.ready[a] || 0) - this.m;
    if (this.dead) return 'over';
    if (w > 0) return 'wait';
    if (a === 'regulate') { if (this.desk.length >= 3) return 'desk'; if (this.c < 6 * this.lawCost()) return 'capital'; }
    if ((a === 'yes' || a === 'no') && !this.desk.length) return 'nolaw';
    if (A.need && this.c < A.need) return 'capital';
    return '';
  }
  apply(e, k = 1) {
    for (const x of ['v', 'c', 'l', 'o']) if (e[x]) this[x] += e[x];
    if (e.R) this.R += e.R;
    if (e.i) for (let j = 1; j <= 6; j++) this.queue.push([this.m + j, e.i / 6]);
    this.clamp();
  }
  clamp() { for (const x of ['v', 'c', 'l', 'o']) this[x] = Math.max(0, Math.min(100, this[x])); }
  act(a, arg) {
    if (this.blocked(a)) return null; this.idle = 0;
    const A = ACTIONS[a]; let e = { ...A.eff }, info = { a, arg };
    if (a === 'regulate') { e.c *= this.lawCost(); this.desk.push(arg || 'LAW'); }
    if (a === 'yes' || a === 'no') info.law = this.desk.shift();
    if (a === 'banquet') { if (this.cities.slice(-3).includes(arg)) { e = { c: -5, l: -8, o: 2 }; info.again = true; } this.cities.push(arg); }
    if (a === 'draft') this.offended = this.m + 12;
    if (a === 'chair') this.ready.whatever = Math.max(this.m, (this.ready.whatever || 0) - 12);
    if (A.wait) this.ready[a] = this.m + A.wait;
    this.apply(e); info.e = e; this.check(); return info;
  }
  check() { if (!this.dead) { if (this.o >= 100) this.dead = 'outrage'; else if (this.l <= 0) this.dead = 'lobster'; } }
  /* one month passes; returns what happened */
  tick() {
    const out = []; if (this.dead) return out;
    const K = RULES; this.m++; const y = this.m / 12;
    let di = 0; this.queue = this.queue.filter(q => q[0] <= this.m ? (di += q[1], false) : true);
    this.i += di + (2 - this.i) * .05 + (this.rnd() + this.rnd() + this.rnd() - 1.5) * .22;
    this.R += K.regulationsMonth;
    if (Math.floor(this.R / 1000) > Math.floor((this.felt || 0) / 1000)) { const n = Math.floor(this.R / 1000) - Math.floor((this.felt || 0) / 1000); this.o += n * K.per1000; out.push({ thousand: n * K.per1000 }); } this.felt = this.R;
    if (++this.idle >= K.idleMonths) { this.idle = 0; this.idles++; const n = K.idleOutrage + 3 * (this.idles - 1); this.o += n; out.push({ idle: n }); }
    const gap = Math.max(0, Math.abs(this.i - 2) - 1);
    this.o += K.outrageBase + grow(K.outragePer1000, this.R / 1000) + K.inflationOutrage * gap + (this.l > 80 ? .5 : 0) + (this.c < 10 ? .5 : 0) + (this.v < 30 ? .5 : 0);
    this.l -= K.lobsterEat + grow(K.lobsterEatYear, y);
    this.v -= K.votesDrift + .02 * Math.max(0, this.o - 40);
    this.c += K.capitalDrift; this.clamp();
    if (this.m % 60 === 0) {
      const win = this.v >= K.electionNeed, had = Math.round(this.v);
      if (win) this.won++; else { this.lost++; this.o += K.lostElection; this.hostile = this.m + 60; }
      const before = Math.round(this.c), v0 = this.v, o0 = win ? 0 : K.lostElection; this.c = 20 + Math.floor(this.rnd() * 56); // a new parliament, a new pile of political capital
      this.v = this.v * .6 + 20; this.clamp(); out.push({ election: true, win, had, e: { c: Math.round(this.c) - before, v: Math.round(this.v - v0), o: o0 } });
    }
    this.check();
    if (!this.dead && this.m >= this.nextEvent && this.m % 60 !== 0) {
      if (!this.deck.length) this.deck = EVENTS.map((_, n) => n).sort(() => this.rnd() - .5);
      this.nextEvent = this.m + K.eventMonths[0] + Math.floor(this.rnd() * (K.eventMonths[1] - K.eventMonths[0]));
      let n = this.deck.pop(); if (EVENTS[n].big && this.m < 13) { const k = this.deck.findIndex(q => !EVENTS[q].big); [n, this.deck[k]] = [this.deck[k], n]; }
      out.push({ event: n });
    }
    return out;
  }
  choose(n, side) { const e = EVENTS[n][side][1]; this.idle = 0; this.apply(e); this.check(); return e; }
}
if (typeof module !== 'undefined') module.exports = { RULES, CITIES, ACTIONS, EVENTS, Game };
