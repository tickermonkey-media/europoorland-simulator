/* The ranking of all players. Needs a D1 database bound as DB. Without it the game simply shows no ranking.
   No email, no address, no password: a player is a random code kept in their own browser, and a name they choose. */
import { RegExpMatcher, englishDataset, englishRecommendedTransformers } from '../../lib/obscenity.js';
import { HIDDEN } from '../../lib/hidden.js';

const MONTH = 2200, PAGE = 50, bad = new RegExpMatcher({ ...englishDataset.build(), ...englishRecommendedTransformers });
const TABLES = [
  'CREATE TABLE IF NOT EXISTS runs (id INTEGER PRIMARY KEY, started INTEGER NOT NULL, ended INTEGER, months INTEGER, regs INTEGER)',
  'CREATE TABLE IF NOT EXISTS players (pid TEXT PRIMARY KEY, name TEXT NOT NULL, named INTEGER NOT NULL DEFAULT 0, months INTEGER NOT NULL, regs INTEGER NOT NULL, at INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS best ON players (months DESC, at)',
  // how many players lasted each number of months: a place is found without reading everybody
  'CREATE TABLE IF NOT EXISTS tally (months INTEGER PRIMARY KEY, n INTEGER NOT NULL)',
  'CREATE TRIGGER IF NOT EXISTS t_in AFTER INSERT ON players BEGIN INSERT INTO tally VALUES (NEW.months, 1) ON CONFLICT (months) DO UPDATE SET n = n + 1; END',
  'CREATE TRIGGER IF NOT EXISTS t_up AFTER UPDATE OF months ON players WHEN OLD.months <> NEW.months BEGIN UPDATE tally SET n = n - 1 WHERE months = OLD.months; INSERT INTO tally VALUES (NEW.months, 1) ON CONFLICT (months) DO UPDATE SET n = n + 1; END',
  'CREATE TRIGGER IF NOT EXISTS t_del AFTER DELETE ON players BEGIN UPDATE tally SET n = n - 1 WHERE months = OLD.months; END',
  // how many games were finished: counted as they end, so that nobody has to read them all
  'CREATE TABLE IF NOT EXISTS counts (k TEXT PRIMARY KEY, n INTEGER NOT NULL) WITHOUT ROWID',
  "INSERT OR IGNORE INTO counts SELECT 'games', COUNT(ended) FROM runs",
  "CREATE TRIGGER IF NOT EXISTS g_end AFTER UPDATE OF ended ON runs WHEN OLD.ended IS NULL AND NEW.ended IS NOT NULL BEGIN UPDATE counts SET n = n + 1 WHERE k = 'games'; END"
];
const json = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });
const TITLES = ['Deputy', 'Intern', 'Minister', 'Lobster', 'Lobbyist', 'Chairman'];
const alias = pid => TITLES[parseInt(pid.slice(0, 6), 16) % TITLES.length] + ' ' + (1000 + parseInt(pid.slice(6, 12), 16) % 9000);
const clean = s => Array.from(String(s ?? '').normalize('NFKC').replace(/[^\p{L}\p{N} _\-'!@]/gu, '').replace(/\s+/g, ' ').trim()).slice(0, 18).join('').trim();
const rude = n => HIDDEN.includes(n.toLowerCase()) || [n, n.replace(/[^\p{L}\p{N}]/gu, '')].some(x => bad.hasMatch(x));
const whole = (n, max) => Number.isInteger(n) && n >= 0 && n <= max;

async function board(DB, pid, from) {
  const [rows, all, games] = await DB.batch([
    DB.prepare('SELECT pid, name, months FROM players ORDER BY months DESC, at LIMIT ? OFFSET ?').bind(PAGE, from),
    DB.prepare('SELECT months, n FROM tally WHERE n > 0'),
    DB.prepare("SELECT n FROM counts WHERE k = 'games'")
  ]);
  const place = m => 1 + all.results.reduce((s, t) => s + (t.months > m ? t.n : 0), 0), total = all.results.reduce((s, t) => s + t.n, 0);
  return { total, games: games.results[0]?.n || 0, place, list: rows.results.map(r => ({ place: place(r.months), name: HIDDEN.includes(r.name.toLowerCase()) ? alias(r.pid) : r.name, months: r.months, ...(r.pid === pid ? { me: 1 } : {}) })) };
}
async function answer(DB, q) {
  const now = Date.now(), pid = /^[0-9a-f]{32}$/.test(q.pid) ? q.pid : null;
  if (q.do === 'start') {
    const id = crypto.getRandomValues(new Uint32Array(2)).reduce((a, b) => a * 1048576 + b % 1048576, 0);
    await DB.prepare('INSERT INTO runs (id, started) VALUES (?, ?)').bind(id, now).run();
    return json({ run: id });
  }
  if (q.do === 'list') { const { total, games, list } = await board(DB, pid, whole(q.from, 1e5) ? q.from : 0); return json({ total, games, list }); }
  if (!pid) return json({ error: 'player' }, 400);
  if (q.do === 'finish') {
    if (!Number.isSafeInteger(q.run) || !whole(q.months, 2400) || !whole(q.regs, 1e6)) return json({ error: 'numbers' }, 400);
    // a game counts once, and only if that much time has really passed since it started
    const ok = await DB.prepare('UPDATE runs SET ended = ?1, months = ?2, regs = ?3 WHERE id = ?4 AND ended IS NULL AND ?1 - started >= ?5').bind(now, q.months, q.regs, q.run, q.months * MONTH * .95 - 2000).run();
    if (!ok.meta.changes) return json({ error: 'time' }, 409);
    await DB.prepare('INSERT INTO players (pid, name, months, regs, at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (pid) DO UPDATE SET months = excluded.months, regs = excluded.regs, at = excluded.at WHERE excluded.months > months').bind(pid, alias(pid), q.months, q.regs, now).run();
  } else if (q.do === 'name') {
    const n = clean(q.name); if (n.length < 2) return json({ error: 'short' }, 400); if (rude(n)) return json({ error: 'rude' }, 400);
    await DB.prepare('UPDATE players SET name = ?, named = 1 WHERE pid = ?').bind(n, pid).run();
  } else return json({ error: 'what' }, 400);
  const me = await DB.prepare('SELECT name, named, months FROM players WHERE pid = ?').bind(pid).first();
  if (!me) return json({ error: 'player' }, 404);
  const { total, games, list, place } = await board(DB, pid, 0);
  return json({ total, games, list, me: { ...me, place: place(me.months) } });
}
export async function onRequestPost({ request, env }) {
  if (!env.DB) return json({ error: 'closed' }, 503);
  let q; try { const t = await request.text(); if (t.length > 600) throw 0; q = JSON.parse(t); if (!q || typeof q !== 'object') throw 0; } catch (e) { return json({ error: 'what' }, 400); }
  try { return await answer(env.DB, q); } catch (e) {
    if (!/no such table/.test(e)) { console.error(e); return json({ error: 'closed' }, 503); }
    try { await env.DB.batch(TABLES.map(t => env.DB.prepare(t))); return await answer(env.DB, q); } catch (e) { console.error(e); return json({ error: 'closed' }, 503); }
  }
}
