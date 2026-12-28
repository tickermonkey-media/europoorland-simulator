/* The sums. No drawing here. Everything runs on the visitor's device. */
const AGES = ['Under 35', '35 to 44', '45 to 54', '55 to 64', '65 or more'];
const NEWWORLD = ['US', 'CA', 'AU', 'NZ'], EUROPE = Object.keys(COUNTRY).filter(c => !NEWWORLD.includes(c));
const Z9 = 1.2815515655;
/* share of a normal curve below z */
function norm(z) { const t = 1 / (1 + .2316419 * Math.abs(z)), d = .3989422804 * Math.exp(-z * z / 2), p = d * t * (.31938153 + t * (-.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429)))); return z > 0 ? 1 - p : p; }
/* a wage curve through the three official points: lowest 10%, median, top 10% */
function wageZ(c, local, f = 1) { const [a, m, b] = COUNTRY[c].w, x = Math.log(Math.max(local, 1) / f / m); return x < 0 ? x / (Math.log(m / a) / Z9) : x / (Math.log(b / m) / Z9); }
const wagePct = (c, eur, f = 1) => 100 * norm(wageZ(c, eur * RATE[COUNTRY[c].cur], f));
function wageDensity(c, eur, f) { const [a, m, b] = COUNTRY[c].w, z = wageZ(c, eur * RATE[COUNTRY[c].cur], f), s = Math.log(z < 0 ? m / a : b / m) / Z9; return Math.exp(-z * z / 2) / s; }
const europePct = eur => { let s = 0, n = 0; for (const c of EUROPE) { s += COUNTRY[c].e * wagePct(c, eur); n += COUNTRY[c].e; } return s / n; };
const median = (c, f = 1) => COUNTRY[c].w[1] * f / RATE[COUNTRY[c].cur];
/* share of households with less than this in savings. a: age band, or null for everybody */
function savedPct(d, eur, a = null) {
  if (eur <= 0) return 0;
  const k = a === null ? 1 : d.fam[a] / d.fa[4], x = d.fa.map(v => Math.log(v * k * 1000)), l = Math.log(eur);
  if (l < x[0]) return 10 * Math.exp(l - x[0]);
  if (l >= x[8]) return 100 - 10 * Math.exp(-1.5 * (l - x[8]));
  let i = 0; while (l >= x[i + 1]) i++;
  return 10 * (i + 1 + (l - x[i]) / (x[i + 1] - x[i]));
}
/* savings buttons: round numbers in the visitor's own money */
function nice(v) { const p = 10 ** Math.floor(Math.log10(v)), S = [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10]; return p * S.reduce((a, b) => Math.abs(Math.log(b * p / v)) < Math.abs(Math.log(a * p / v)) ? b : a); }
const steps = cur => [2000, 10000, 30000, 80000, 160000].map(v => nice(v * RATE[cur]));
const band = (d, A, a) => { const e = [0, ...steps(A.cur).map(v => v / RATE[A.cur]), Infinity], g = v => v === Infinity ? 100 : savedPct(d, v, a); return [g(e[A.saved]), g(e[A.saved + 1])]; };
const logit = p => Math.log(p / (1 - p)), un = x => 1 / (1 + Math.exp(-x));
/* chance that somebody in this country and of this age gives this answer about the home */
function homeChance(c, A) {
  const d = COUNTRY[c], o = d.oa ? d.oa[A.age] / 100 : un(logit(d.own / 100) + logit(EURO.oa[A.age] / 100) - logit(EURO.own / 100)), m = d.mo / d.own;
  return A.home === 0 ? 1 - o : o * (A.home === 1 ? m : 1 - m);
}
const WITH = EUROPE.filter(c => COUNTRY[c].fa);
const savedChance = (c, A) => { const p = k => { const [a, b] = band(COUNTRY[k], A, A.age); return Math.max((b - a) / 100, .002); }; return COUNTRY[c].fa ? p(c) : WITH.reduce((s, k) => s + p(k), 0) / WITH.length; };
/* the three cities, each from a different country. A.eur: wage in euros */
function matches(A) {
  const L = CITY.map(([n, c, f]) => ({ n, c, f, s: (A.eur > 0 ? wageDensity(c, A.eur, f) : 1 / (1 + median(c, f) / 2e4)) * savedChance(c, A) * homeChance(c, A) })).sort((a, b) => b.s - a.s), out = [];
  for (const x of L) if (out.length < 3 && !out.some(y => y.c === x.c)) out.push(x);
  return out;
}
/* yearly money in international dollars, with the prices of country c */
const buys = (eur, c) => eur * RATE[COUNTRY[c].cur] / COUNTRY[c].p;
/* USA, Canada, Australia, New Zealand: same shopping, so local prices are taken out on both sides */
const farPct = (to, eur, c) => 100 * norm(wageZ(to, buys(eur, c) * COUNTRY[to].p));
/* the world: a curve through the four published points */
const ZW = [0, 1.2815515655, 2.3263478740, 3.0902323062];
function worldPct(dollars) { const l = Math.log(Math.max(dollars, 1)), x = WORLD.map(w => Math.log(w[1])); let i = 0; while (i < 2 && l > x[i + 1]) i++; return 100 * norm(ZW[i] + (l - x[i]) * (ZW[i + 1] - ZW[i]) / (x[i + 1] - x[i])); }
/* the US state where the typical full time worker makes the closest amount */
function stateOf(dollars) { const L = Object.entries(STATE).map(([n, v]) => ({ n, v })).sort((a, b) => a.v - b.v), s = L.reduce((a, b) => Math.abs(Math.log(b.v / dollars)) < Math.abs(Math.log(a.v / dollars)) ? b : a); return { ...s, low: s === L[0], high: s === L[50], gap: Math.round((dollars / s.v - 1) * 100) }; }
/* 0 to 100: 60% wage, 40% savings for the age. No wage: savings only */
function score(A) { const [a, b] = band(EURO, A, A.age), s = (a + b) / 2; return A.eur > 0 ? .6 * europePct(A.eur) + .4 * s : s; }
