/* The characters who pop up now and then, from behind the curve and from behind the cards. They never speak. */
const FOLK = {
  neet: [{ ...CAST.MARIO }, { mood: 'flat', lid: .45 }],
  intern: [{ ...CAST.REMI }, { mood: 'wavy', sweat: 1, brow: .6 }],
  poor: [{ ...CAST.MARIO, tc: '#58708f' }, { mood: 'flat', brow: .3 }],
  flat: [{ ...CAST.AHMED }, { mood: 'smile', look: [.7, .1] }],
  bag: [{ ...CAST.JOAO }, { mood: 'smile', brow: .5 }],
  mid: [{ ...CAST.LUCIA }, { mood: 'flat' }],
  eat: [{ ...CAST.REMI, tc: '#2f8f6b', tie: null, sh: '#ffffff', top: 'jacket', pin: '#ffcf3a' }, { mood: 'smile' }],
  oil: [{ ...CAST.JOAO, tc: '#7a4fa0', st: '#d8c8ee', hc: '#9a9aa4', must: '#8a8a94', eye: '#4a6a8a', old: 1 }, { mood: 'smile', brow: .4 }],
  teeth: [{ ...CAST.LUCIA, hair: 'bun', tc: '#2f8f9f', band: '#ffcf3a', gem: '#8fe0ea' }, { mood: 'teeth', brow: .5 }],
  rich: [{ ...CAST.PABLO }, { mood: 'smile', shades: true }],
  boomer: [{ skin: '#f3cfb6', hair: 'bun', hc: '#c0b0d8', eye: '#4a80b8', old: 1, lips: '#d9486a', pearls: 1, ring: 1, brc: '#8a7aa8', top: 'sweater', tc: '#ffffff', st: '#2f4170', nose: 'round', glasses: '#d9483b', lash: 1, jaw: .86, bw: 120, wa: 116, hw: 146, hh: 166 }, { mood: 'smile', brow: .6 }],
  monaco: [{ skin: '#d99a70', hair: 'swoop', hc: '#f0eee8', brc: '#c8c4ba', top: 'jacket', tc: '#f6f2e6', sh: '#8fd0ea', nose: 'big', jaw: .95, bw: 142, wa: 124, pocket: '#d9483b', cuff: '#8fd0ea', watch: '#ffcf3a', chain: '#ffcf3a', lens: '#8a5a3a', trim: '#ffcf3a', old: 1 }, { mood: 'smile', shades: true }]
};
/* how much of a person shows, from the hair to the chest */
const TALL = 312;
const LADDER = Object.keys(FOLK), MOVES = ['wave', 'down', 'point', 'down', 'chin', 'wave', 'think'], peeks = [], still = matchMedia('(prefers-reduced-motion:reduce)').matches;
let lastFace = '';
const someone = not => { let k; do k = LADDER[Math.floor(Math.random() * 12)]; while (k === lastFace || not.includes(k)); return lastFace = k; };
/* one visitor of the edge: up, a look around, down */
const guest = (o, now, wait) => ({ who: o.who || someone(o.busy || []), x: o.x ?? .16 + Math.random() * .68, f: o.f || (Math.random() < .5 ? 1 : -1), g: MOVES[Math.floor(Math.random() * MOVES.length)], t0: now + wait, stay: o.who ? 1e9 : 2.6 + Math.random() * 2.4, seed: Math.random() * 6 });
const high = (p, now) => { const a = now - p.t0; return still ? 1 : a < 0 ? 0 : a < .45 ? back(a / .45) : a < p.stay ? 1 : 1 - ease((a - p.stay) / .35); };
const gone = (p, now) => !still && now - p.t0 > p.stay + .4;
/* head and shoulders of p, cut at (x, y); s is the size */
function bust(g, p, x, y, s, now, rot = 0) {
  const h = high(p, now); if (h <= 0) return; const [ch, o] = FOLK[p.who], a = now - p.t0, base = (ch.leg ?? 150) + (ch.th ?? 185) - 80, G = GEST[p.g].map(q => [...q]);
  if (p.g === 'wave') G[1][0] += Math.sin(a * 9) * 20;
  g.at(x, y, s, null, rot); char(g, ch, 0, base + TALL * (1 - h), { f: p.f, t: now, seed: p.seed, g: G, headRot: Math.sin(now * 1.3 + p.seed) * .05, ...o, brow: (o.brow || 0) + .9 * Math.exp(-Math.max(0, a - .3) * 2), look: o.look || [Math.sin(now * .9 + p.seed) * .8, 0] }); g.rest();
}
function size(c) { const d = Math.min(devicePixelRatio || 1, 2.5), w = c.clientWidth, h = c.clientHeight; if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const x = c.getContext('2d'); x.setTransform(d, 0, 0, d, 0, 0); x.clearRect(0, 0, w, h); return [x, w, h]; }
/* a strip above a card. who: always the same person. Without it, different people come and go */
function peek(canvas, who, x) {
  let p = guest({ who, x }, performance.now() / 1000, who ? .3 : .5);
  peeks.push({ canvas, draw(now) { const [c, w, h] = size(canvas), g = new Pen(c); if (gone(p, now)) p = guest({}, now, .8 + Math.random() * 1.6); const m = h * .75; bust(g, p, Math.max(m, Math.min(w - m, w * p.x)), h, h / TALL, now); } });
}
/* the start screen: people behind the bell curve */
function hill(canvas) {
  const slots = [.15, .5, .85], P = slots.map((x, i) => guest({ x, busy: [], f: [1, 0, -1][i] }, performance.now() / 1000, [.4, 1.5, .9][i]));
  peeks.push({ canvas, draw(now) {
    const [c, w, h] = size(canvas), g = new Pen(c), s = Math.min(h * .5, w * .34, 210) / TALL, top = Math.min(h * .52, TALL * s + 8), sd = Math.min(w * .21, 260), y = x => h + 6 - (h - top) * (.12 + .88 * Math.exp(-(((x - w / 2) / sd) ** 2) / 2));
    P.forEach((p, i) => { if (gone(p, now)) P[i] = p = guest({ x: slots[i] + (Math.random() - .5) * .1, busy: P.map(q => q.who), f: [1, 0, -1][i] }, now, .7 + Math.random() * 2.5); const e = 98 * s, x = Math.max(e, Math.min(w - e, w * p.x)), k = (y(x + 8) - y(x - 8)) / 16; bust(g, p, x, y(x) + 14, s, now, Math.atan(k) * .35); });
    c.beginPath(); c.moveTo(-10, h + 10); for (let x = -10; x <= w + 10; x += 4) c.lineTo(x, y(x)); c.lineTo(w + 10, h + 10); c.closePath(); c.fillStyle = '#4a6fd0'; c.fill(); c.strokeStyle = INK; c.lineWidth = 5; c.stroke();
  } });
}
let drawn = 0;
(function loop(ms) {
  requestAnimationFrame(loop); if (ms - drawn < 30 || still && ms - drawn < 400) return; drawn = ms;
  for (let i = peeks.length; i--;) { const p = peeks[i], c = p.canvas; if (!c.isConnected) { peeks.splice(i, 1); continue; } if (!c.offsetWidth) continue; const r = c.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) p.draw(ms / 1000); }
})(0);
