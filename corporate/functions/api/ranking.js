/* The ranking of all players. Needs a D1 database bound as DB. Without it the game simply shows no ranking.
   No email, no address, no password: a player is a random code kept in their own browser, and a name they choose. */
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from '../../lib/obscenity.js';
import { HIDDEN } from '../../lib/hidden.js';

const MONTH = 2700, PAGE = 50, STEP = 5000, bad = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
/* Two rankings: the longest career and the richest player. Each keeps the player's own best, also from different games */
const TABLES = [
  'CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY, started INTEGER NOT NULL, ended INTEGER, months INTEGER, cash INTEGER, top INTEGER, avatar TEXT, fate TEXT)',
  // the first version of the ranking, kept so that nobody loses a result
  'CREATE TABLE IF NOT EXISTS players (pid TEXT PRIMARY KEY, name TEXT NOT NULL, named INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL, step INTEGER NOT NULL, months INTEGER NOT NULL, cash INTEGER NOT NULL, top INTEGER NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS people (pid TEXT PRIMARY KEY, name TEXT NOT NULL, named INTEGER NOT NULL DEFAULT 0, months INTEGER NOT NULL, mtop INTEGER NOT NULL, mat INTEGER NOT NULL, cash INTEGER NOT NULL, step INTEGER NOT NULL, ctop INTEGER NOT NULL, cat INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS longest ON people (months DESC, mat)', 'CREATE INDEX IF NOT EXISTS richest ON people (cash DESC, cat)',
  // how many players are in each month and in each step of 5,000 euros: a place is found without reading everybody
  'CREATE TABLE IF NOT EXISTS crowd (kind TEXT NOT NULL, step INTEGER NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (kind, step)) WITHOUT ROWID',
  "CREATE TRIGGER IF NOT EXISTS p_in AFTER INSERT ON people BEGIN INSERT INTO crowd VALUES ('time', NEW.months, 1) ON CONFLICT (kind, step) DO UPDATE SET n = n + 1; INSERT INTO crowd VALUES ('money', NEW.step, 1) ON CONFLICT (kind, step) DO UPDATE SET n = n + 1; END",
  "CREATE TRIGGER IF NOT EXISTS p_time AFTER UPDATE OF months ON people WHEN OLD.months <> NEW.months BEGIN UPDATE crowd SET n = n - 1 WHERE kind = 'time' AND step = OLD.months; INSERT INTO crowd VALUES ('time', NEW.months, 1) ON CONFLICT (kind, step) DO UPDATE SET n = n + 1; END",
  "CREATE TRIGGER IF NOT EXISTS p_money AFTER UPDATE OF step ON people WHEN OLD.step <> NEW.step BEGIN UPDATE crowd SET n = n - 1 WHERE kind = 'money' AND step = OLD.step; INSERT INTO crowd VALUES ('money', NEW.step, 1) ON CONFLICT (kind, step) DO UPDATE SET n = n + 1; END",
  "CREATE TRIGGER IF NOT EXISTS p_out AFTER DELETE ON people BEGIN UPDATE crowd SET n = n - 1 WHERE kind = 'time' AND step = OLD.months; UPDATE crowd SET n = n - 1 WHERE kind = 'money' AND step = OLD.step; END",
  'INSERT OR IGNORE INTO people SELECT pid, name, named, months, top, at, cash, CAST(floor(cash / 5000.0) AS INTEGER), top, at FROM players',
  // how many games were finished: counted as they end, so that nobody has to read them all
  'CREATE TABLE IF NOT EXISTS counts (k TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID',
  "INSERT OR IGNORE INTO counts SELECT 'games', COUNT(ended) FROM runs",
  "CREATE TRIGGER IF NOT EXISTS g_end AFTER UPDATE OF ended ON runs WHEN OLD.ended IS NULL AND NEW.ended IS NOT NULL BEGIN UPDATE counts SET n = n + 1 WHERE k = 'games'; END"
];
const AV = ['nephew', 'over', 'mba', 'changer', 'homeless', 'girlie'];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const TITLES = ['Intern', 'Consultant', 'Printer', 'Colleague', 'Badge', 'Plant'];
const alias = pid => TITLES[parseInt(pid.slice(0, 6), 16) % TITLES.length] + ' ' + (1000 + parseInt(pid.slice(6, 12), 16) % 9000);
const clean = s => Array.from(String(s ?? '').normalize('NFKC').replace(/[^\p{L}\p{N} _\-'!@]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 18).join('').trim();
const rude = n => HIDDEN.includes(n.toLowerCase()) || [n, n.replace(/[^\p{L}\p{N}]/gu, '')].some(x => bad.hasMatch(x));
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

const stepOf = n => Math.floor(n / STEP);
const show = (r, pid) => ({ name: HIDDEN.includes(r.name.toLowerCase()) ? alias(r.pid) : r.name, top: r.top, months: r.months, cash: r.cash, score: r.months * 500 + r.cash, ...(r.pid === pid ? { me: 1 } : {}) });
async function boards(DB, pid, kinds, from = 0) {
  const [crowd, games, ...rows] = await DB.batch([DB.prepare('SELECT kind, step, n FROM crowd WHERE n > 0'), DB.prepare("SELECT n FROM counts WHERE k = 'games'"), ...kinds.map(k => DB.prepare(k === 'time' ? 'SELECT pid, name, months, cash, mtop AS top FROM people ORDER BY months DESC, mat LIMIT ? OFFSET ?' : 'SELECT pid, name, months, cash, ctop AS top FROM people ORDER BY cash DESC, cat LIMIT ? OFFSET ?').bind(PAGE, from))]);
  const above = (k, step) => crowd.results.reduce((s, c) => s + (c.kind === k && c.step > step ? c.n : 0), 0), total = crowd.results.reduce((s, c) => s + (c.kind === 'time' ? c.n : 0), 0);
  const place = async (k, r) => k === 'time' ? 1 + above(k, r.months) : 1 + above(k, stepOf(r.cash)) + (await DB.prepare('SELECT COUNT(*) AS n FROM people WHERE cash > ? AND cash < ?').bind(r.cash, (stepOf(r.cash) + 1) * STEP).first()).n;
  const out = {};
  for (const [i, k] of kinds.entries()) { const v = k === 'time' ? 'months' : 'cash', list = out[k] = []; let last = null, at = 0; for (const [j, r] of rows[i].results.entries()) { if (r[v] !== last) { at = j ? from + j + 1 : await place(k, r); last = r[v]; } list.push({ place: at, ...show(r, pid) }); } }
  return { total, games: games.results[0]?.n || 0, place, ...out };
}
// the most money a career of that length and that title could ever collect, with room to spare
const richest = (months, top) => 40000 + months * 150 * 1.23 ** (top - 1) * 4;
async function answer(DB, q) {
  const now = Date.now(), pid = /^[0-9a-f]{32}$/.test(q.pid) ? q.pid : null;
  if (q.do === 'start') {
    const id = crypto.getRandomValues(new Uint32Array(2)).reduce((a, b) => a * 1048576 + b % 1048576, 0);
    await DB.prepare('INSERT INTO runs (id, started) VALUES (?, ?)').bind(id, now).run();
    return json({ run: id });
  }
  if (q.do === 'list' && q.by === 'both') { const { place, ...b } = await boards(DB, pid, ['time', 'money']); return json(b); }
  if (q.do === 'list') { const k = q.by === 'money' ? 'money' : 'time', b = await boards(DB, pid, [k], whole(q.from, 1e5) ? q.from : 0); return json({ total: b.total, games: b.games, list: b[k] }); }
  if (!pid) return json({ error: 'player' }, 400);
  if (q.do === 'finish') {
    const whom = AV.includes(q.avatar) ? q.avatar : null, fate = q.fate === 'parachute' ? 'parachute' : 'fired';
    if (!Number.isSafeInteger(q.run) || !whole(q.months, 2400) || !whole(q.top, 25) || q.top < 1 || !Number.isInteger(q.cash) || q.cash < -200000 || q.cash > richest(q.months, q.top) || q.top > 2 + q.months / 2) return json({ error: 'numbers' }, 400);
    // a game counts once, and only if that much time has really passed since it started
    const ok = await DB.prepare('UPDATE runs SET ended = ?1, months = ?2, cash = ?3, top = ?6, avatar = ?7, fate = ?8 WHERE id = ?4 AND ended IS NULL AND ?1 - started >= ?5').bind(now, q.months, q.cash, q.run, q.months * MONTH * .95 - 2000, q.top, whom, fate).run();
    if (!ok.meta.changes) return json({ error: 'time' }, 409);
    await DB.prepare(`INSERT INTO people (pid, name, months, mtop, mat, cash, step, ctop, cat) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?4, ?5) ON CONFLICT (pid) DO UPDATE SET
      mtop = CASE WHEN ?3 > months THEN ?4 ELSE mtop END, mat = CASE WHEN ?3 > months THEN ?5 ELSE mat END, months = MAX(months, ?3),
      ctop = CASE WHEN ?6 > cash THEN ?4 ELSE ctop END, cat = CASE WHEN ?6 > cash THEN ?5 ELSE cat END, step = MAX(step, ?7), cash = MAX(cash, ?6)`).bind(pid, alias(pid), q.months, q.top, now, q.cash, stepOf(q.cash)).run();
  } else if (q.do === 'name') {
    const n = clean(q.name); if (n.length < 2) return json({ error: 'short' }, 400); if (rude(n)) return json({ error: 'rude' }, 400);
    await DB.prepare('UPDATE people SET name = ?, named = 1 WHERE pid = ?').bind(n, pid).run();
  } else return json({ error: 'what' }, 400);
  const me = await DB.prepare('SELECT pid, name, named, months, mtop AS top, cash FROM people WHERE pid = ?').bind(pid).first();
  if (!me) return json({ error: 'player' }, 404);
  const b = await boards(DB, pid, ['time', 'money']), time = await b.place('time', me), money = await b.place('money', me);
  // list and me.place are for pages that were opened before there were two rankings
  return json({ total: b.total, games: b.games, time: b.time, money: b.money, list: b.time, me: { ...show(me, null), named: me.named, time, money, place: time } });
}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'closed' }, 503);
  let q; try { const t = await request.text(); if (t.length > 600) throw 0; q = JSON.parse(t); if (!q || typeof q !== 'object') throw 0; } catch (e) { return json({ error: 'what' }, 400); }
  try { return await answer(env.DB, q); } catch (e) {
    if (!/no such table/.test(e)) { console.error(e); return json({ error: 'closed' }, 503); }
    try { await env.DB.batch(TABLES.map(t => env.DB.prepare(t))); return await answer(env.DB, q); } catch (e) { console.error(e); return json({ error: 'closed' }, 503); }
  }
}
