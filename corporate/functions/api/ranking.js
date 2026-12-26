/* The ranking of all players. Needs a D1 database bound as DB. Without it the game simply shows no ranking.
   No email, no address, no password: a player is a random code kept in their own browser, and a name they choose. */
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from '../../lib/obscenity.js';
import { HIDDEN } from '../../lib/hidden.js';

const MONTH = 2700, PAGE = 50, STEP = 5000, bad = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
const TABLES = [
  'CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY, started INTEGER NOT NULL, ended INTEGER, months INTEGER, cash INTEGER, top INTEGER, avatar TEXT, fate TEXT)',
  'CREATE TABLE IF NOT EXISTS players (pid TEXT PRIMARY KEY, name TEXT NOT NULL, named INTEGER NOT NULL DEFAULT 0, score INTEGER NOT NULL, step INTEGER NOT NULL, months INTEGER NOT NULL, cash INTEGER NOT NULL, top INTEGER NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS best ON players (score DESC, at)',
  // how many players are in each step of 5,000 points: a place is found without reading everybody
  'CREATE TABLE IF NOT EXISTS tally (step INTEGER PRIMARY KEY, n INTEGER NOT NULL)',
  'CREATE TRIGGER IF NOT EXISTS t_in AFTER INSERT ON players BEGIN INSERT INTO tally VALUES (NEW.step, 1) ON CONFLICT (step) DO UPDATE SET n = n + 1; END',
  'CREATE TRIGGER IF NOT EXISTS t_up AFTER UPDATE OF step ON players WHEN OLD.step <> NEW.step BEGIN UPDATE tally SET n = n - 1 WHERE step = OLD.step; INSERT INTO tally VALUES (NEW.step, 1) ON CONFLICT (step) DO UPDATE SET n = n + 1; END',
  'CREATE TRIGGER IF NOT EXISTS t_del AFTER DELETE ON players BEGIN UPDATE tally SET n = n - 1 WHERE step = OLD.step; END'
];
const AV = ['nephew', 'over', 'mba', 'changer', 'homeless', 'girlie'];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const TITLES = ['Intern', 'Consultant', 'Printer', 'Colleague', 'Badge', 'Plant'];
const alias = pid => TITLES[parseInt(pid.slice(0, 6), 16) % TITLES.length] + ' ' + (1000 + parseInt(pid.slice(6, 12), 16) % 9000);
const clean = s => Array.from(String(s ?? '').normalize('NFKC').replace(/[^\p{L}\p{N} _\-'!@]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 18).join('').trim();
const rude = n => HIDDEN.includes(n.toLowerCase()) || [n, n.replace(/[^\p{L}\p{N}]/gu, '')].some(x => bad.hasMatch(x));
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

const stepOf = n => Math.floor(n / STEP);
async function board(DB, pid, from) {
  const [rows, all] = await DB.batch([
    DB.prepare('SELECT pid, name, score, top FROM players ORDER BY score DESC, at LIMIT ? OFFSET ?').bind(PAGE, from),
    DB.prepare('SELECT step, n FROM tally WHERE n > 0')
  ]);
  const total = all.results.reduce((s, t) => s + t.n, 0);
  const place = async p => 1 + all.results.reduce((s, t) => s + (t.step > stepOf(p) ? t.n : 0), 0) + (await DB.prepare('SELECT COUNT(*) AS n FROM players WHERE score > ? AND score < ?').bind(p, (stepOf(p) + 1) * STEP).first()).n;
  const list = []; let last = null, at = 0;
  for (const [i, r] of rows.results.entries()) { if (r.score !== last) { at = i ? from + i + 1 : await place(r.score); last = r.score; } list.push({ place: at, name: HIDDEN.includes(r.name.toLowerCase()) ? alias(r.pid) : r.name, score: r.score, top: r.top, ...(r.pid === pid ? { me: 1 } : {}) }); }
  return { total, place, list };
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
  if (q.do === 'list') { const { total, list } = await board(DB, pid, whole(q.from, 1e5) ? q.from : 0); return json({ total, list }); }
  if (!pid) return json({ error: 'player' }, 400);
  if (q.do === 'finish') {
    const whom = AV.includes(q.avatar) ? q.avatar : null, fate = q.fate === 'parachute' ? 'parachute' : 'fired';
    if (!Number.isSafeInteger(q.run) || !whole(q.months, 2400) || !whole(q.top, 25) || q.top < 1 || !Number.isInteger(q.cash) || q.cash < -200000 || q.cash > richest(q.months, q.top) || q.top > 2 + q.months / 2) return json({ error: 'numbers' }, 400);
    // a game counts once, and only if that much time has really passed since it started
    const ok = await DB.prepare('UPDATE runs SET ended = ?1, months = ?2, cash = ?3, top = ?6, avatar = ?7, fate = ?8 WHERE id = ?4 AND ended IS NULL AND ?1 - started >= ?5').bind(now, q.months, q.cash, q.run, q.months * MONTH * .95 - 2000, q.top, whom, fate).run();
    if (!ok.meta.changes) return json({ error: 'time' }, 409);
    const score = q.months * 500 + q.cash;
    await DB.prepare('INSERT INTO players (pid, name, score, step, months, cash, top, at) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT (pid) DO UPDATE SET score = excluded.score, step = excluded.step, months = excluded.months, cash = excluded.cash, top = excluded.top, at = excluded.at WHERE excluded.score > score').bind(pid, alias(pid), score, stepOf(score), q.months, q.cash, q.top, now).run();
  } else if (q.do === 'name') {
    const n = clean(q.name); if (n.length < 2) return json({ error: 'short' }, 400); if (rude(n)) return json({ error: 'rude' }, 400);
    await DB.prepare('UPDATE players SET name = ?, named = 1 WHERE pid = ?').bind(n, pid).run();
  } else return json({ error: 'what' }, 400);
  const me = await DB.prepare('SELECT name, named, score, top FROM players WHERE pid = ?').bind(pid).first();
  if (!me) return json({ error: 'player' }, 404);
  const { total, list, place } = await board(DB, pid, 0);
  return json({ total, list, me: { ...me, place: await place(me.score) } });
}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'closed' }, 503);
  let q; try { const t = await request.text(); if (t.length > 600) throw 0; q = JSON.parse(t); if (!q || typeof q !== 'object') throw 0; } catch (e) { return json({ error: 'what' }, 400); }
  try { return await answer(env.DB, q); } catch (e) {
    if (!/no such table/.test(e)) { console.error(e); return json({ error: 'closed' }, 503); }
    try { for (const t of TABLES) await env.DB.prepare(t).run(); return await answer(env.DB, q); } catch (e) { console.error(e); return json({ error: 'closed' }, 503); }
  }
}
