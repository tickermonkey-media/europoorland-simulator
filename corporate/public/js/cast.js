/* Everybody here is invented, and everybody here is an adult. */
const LOOKS = {
  nephew: { skin: '#f6d3b8', hair: 'swoop', hc: '#d8a850', brc: '#a87a30', top: 'jacket', tc: '#2f5fa8', sh: '#ffb8c8', pocket: '#ffd21f', pc: '#e8dcc0', sc: '#8a5130', nose: 'small', jaw: .84, bw: 126, wa: 104, hw: 144, hh: 174, cuff: '#ffb8c8' },
  over: { skin: '#b9794f', hair: 'bun', hc: '#2a1c20', top: 'jacket', tc: '#7a4fa0', sh: '#ffffff', pc: '#3a2f55', sc: '#2a1a26', nose: 'round', glasses: '#2b2b33', lash: 1, jaw: .78, bw: 110, wa: 94, hw: 142, hh: 168, pw: 38, aw: 32, cuff: '#ffffff' },
  mba: { skin: '#e2ab82', hair: 'side', hc: '#26222a', top: 'suit', tc: '#2f6650', tie: '#ffd21f', pc: '#2f6650', sc: '#3a2620', nose: 'long', jaw: .8, chin: .53, bw: 128, wa: 100, leg: 160, th: 190, hw: 140, hh: 184, cuff: '#ffffff' },
  changer: { skin: '#f4d0b4', hair: 'long', hc: '#a8584a', brc: '#7a3a30', top: 'sweater', tc: '#2f8f8a', st: '#bfe8dc', pc: '#4a4458', sc: '#5b3a26', nose: 'long', glasses: '#8a2f3a', lash: 1, jaw: .8, bw: 118, wa: 106, be: 6, hw: 144, hh: 170, pw: 40, aw: 34 },
  homeless: { skin: '#dfa77c', hair: 'messy', hc: '#6a5a50', brc: '#4a3c36', top: 'jacket', tc: '#6a7a4a', sh: '#c8583a', pc: '#5b4b3f', sc: '#4a3a30', nose: 'big', beard: 'full', bc: '#7a6a60', jaw: .92, bw: 132, wa: 116, be: 6, hw: 152, hh: 176, hat: (g, w, h) => { g.blob([[-w * .56, -h * .2], [-w * .54, -h * .5], [-w * .2, -h * .72], [w * .22, -h * .72], [w * .54, -h * .48], [w * .56, -h * .2], [0, -h * .27]], '#3f7fb0', 5); for (let i = -2; i < 3; i++) g.ln([[i * w * .17, -h * .3], [i * w * .14, -h * .62]], '#5a96c4', 5); g.rr(-w * .6, -h * .34, w * 1.2, h * .16, 12, '#2f6690', 5); } },
  girlie: { skin: '#f6d6c0', hair: 'long', hc: '#e8c060', brc: '#b08a30', top: 'jacket', tc: '#f078a8', sh: '#ffffff', pocket: '#ffd21f', pc: '#f078a8', sc: '#ffffff', nose: 'small', lash: 1, jaw: .74, bw: 108, wa: 90, th: 172, hw: 140, hh: 166, pw: 36, aw: 30, cuff: '#ffffff' }
};
/* the avatar gets older: grey hair after the first years, and better clothes near the top */
const agedCache = {};
function aged(id, years, tier) {
  const g = Math.round(cl((years - 7) / 30) * 8) / 10, k = id + g + (tier > 2); if (agedCache[k]) return agedCache[k];
  const L = LOOKS[id], o = { ...L, hc: mix(L.hc, '#d6d4da', g), brc: mix(L.brc || dk(L.hc, .2), '#a8a4ac', g) }; if (L.bc) o.bc = mix(L.bc, '#d6d4da', g);
  if (tier > 2) Object.assign(o, L.lash ? { top: 'jacket', tc: id === 'girlie' ? '#d83a7a' : dk(L.tc, .25), sh: '#ffffff', pocket: '#ffd21f', short: false, cuff: '#ffffff' } : { top: 'suit', tc: dk(L.tc, .25), tie: L.tie || '#d9483b', pocket: '#ffd21f', pc: dk(L.tc, .3), cuff: '#ffffff' });
  return agedCache[k] = o;
}
const STAFF = [
  { n: 'Brian from Legal', ch: { skin: '#f4cdb0', hair: 'bald', hc: '#8a6a4a', top: 'suit', tc: '#5a6070', tie: '#8fd0ea', nose: 'big', must: '#8a6a4a', jaw: 1, bw: 146, wa: 146, be: 30, hw: 152, hh: 162, cuff: '#fff' } },
  { n: 'Sandra from Accounting', ch: { skin: '#f6d6c0', hair: 'curly', hc: '#c8702a', brc: '#8a4a1a', top: 'sweater', tc: '#a83a64', st: '#ffb8c8', nose: 'round', glasses: '#2b2b33', lash: 1, jaw: .86, bw: 118, wa: 116, be: 12, hw: 148, hh: 166 } },
  { n: 'Kevin from IT', ch: { skin: '#e8d0b8', hair: 'messy', hc: '#5a4a3a', top: 'hoodie', tc: '#4a4f63', pc: '#2a2a34', sc: '#d9483b', nose: 'long', beard: 'full', bc: '#5a4a3a', glasses: '#1c1c24', jaw: .8, bw: 116, wa: 100, hw: 142, hh: 182 } },
  { n: 'Victoria, senior manager', ch: { skin: '#cf9468', hair: 'long', hc: '#221a1c', top: 'jacket', tc: '#d9483b', sh: '#fff', nose: 'small', lash: 1, jaw: .76, bw: 112, wa: 94, hw: 140, hh: 168, cuff: '#fff' } },
  { n: 'Philippe, consultant', ch: { skin: '#f0c19a', hair: 'pomp', hc: '#3a2620', top: 'suit', tc: '#2b2f55', tie: '#e8792e', nose: 'long', jaw: .78, chin: .54, bw: 122, wa: 96, leg: 168, th: 192, hw: 138, hh: 186, cuff: '#fff' } },
  { n: 'Olga from Facilities', ch: { skin: '#f4d0b4', hair: 'bun', hc: '#e4e2de', brc: '#a8a4ac', top: 'jacket', tc: '#3f7f5f', sh: '#ffe9a8', nose: 'big', lash: 1, jaw: .92, bw: 124, wa: 124, be: 16, hw: 150, hh: 166 } },
  { n: 'Tim. Nobody knows what Tim does', ch: { skin: '#f6d8c4', hair: 'short', hc: '#b8905a', top: 'tee', tc: '#8fb8a0', short: true, pc: '#8a7a5a', nose: 'round', jaw: .92, bw: 122, wa: 118, be: 12, hw: 152, hh: 166 } },
  { n: 'Grace from HR', ch: { skin: '#8a5a3c', hair: 'pony', hc: '#1d1a22', top: 'jacket', tc: '#e8792e', sh: '#fff2c8', nose: 'round', lash: 1, jaw: .8, bw: 110, wa: 98, hw: 144, hh: 168, cuff: '#fff2c8' } }
];
/* f: a woman */
const BOSSES = [
  { n: 'Bob Bandwidth', say: 'LET\'S TAKE THIS OFFLINE.', ch: { skin: '#f4cdb0', hair: 'side', hc: '#8a8a92', brc: '#5a5a62', top: 'suit', tc: '#2f4170', tie: '#d9483b', nose: 'big', jaw: 1, bw: 150, wa: 152, be: 36, hw: 154, hh: 170, cuff: '#fff' } },
  { n: 'Linda Loop', f: 1, say: 'LET\'S CIRCLE BACK.', ch: { skin: '#f6d6c0', hair: 'bun', hc: '#c8502a', brc: '#8a3a20', top: 'jacket', tc: '#2f8f7f', sh: '#fff', nose: 'long', glasses: '#ffcf3a', lash: 1, jaw: .8, bw: 114, wa: 100, hw: 144, hh: 170, cuff: '#fff' } },
  { n: 'Doug Deck', say: 'WHERE IS THE SLIDE?', ch: { skin: '#dfa77c', hair: 'pomp', hc: '#26222a', top: 'suit', tc: '#6a6a72', tie: '#ffd21f', nose: 'round', must: '#26222a', jaw: .95, bw: 144, wa: 130, be: 18, hw: 150, hh: 172, cuff: '#fff' } },
  { n: 'Patricia Pipeline', f: 1, say: 'WHAT IS THE TIMELINE FOR THE TIMELINE?', ch: { skin: '#a8704a', hair: 'long', hc: '#26222a', top: 'jacket', tc: '#c8385a', sh: '#ffe9a8', nose: 'round', lash: 1, jaw: .8, bw: 114, wa: 98, hw: 142, hh: 168, cuff: '#ffe9a8' } },
  { n: 'Chad Quarter', say: 'BIG QUARTER, TEAM.', ch: { skin: '#ecc09a', hair: 'swoop', hc: '#c8903a', brc: '#8a6020', top: 'suit', tc: '#4a86b8', tie: '#ffffff', nose: 'small', jaw: 1.02, bw: 152, wa: 112, hw: 150, hh: 178, cuff: '#fff' } },
  { n: 'Margaret Metrics', f: 1, say: 'I DON\'T SEE IT IN THE DASHBOARD.', ch: { skin: '#f4d0b4', hair: 'curly', hc: '#e4e4ea', brc: '#a8a4ac', top: 'jacket', tc: '#5a4a8a', sh: '#fff', nose: 'long', glasses: '#d9483b', lash: 1, jaw: .84, bw: 116, wa: 108, be: 8, hw: 146, hh: 170, cuff: '#fff' } },
  { n: 'Nigel Next', say: 'GREAT QUESTION. NEXT QUESTION.', ch: { skin: '#f6d8c4', hair: 'bald', hc: '#c8703a', top: 'suit', tc: '#8a3a3a', tie: '#8fd0ea', nose: 'long', glasses: '#1c1c24', jaw: .8, bw: 122, wa: 108, hw: 138, hh: 184, cuff: '#fff' } },
  { n: 'Priscilla Pivot', f: 1, say: 'WE ARE PIVOTING BACK.', ch: { skin: '#e2ab82', hair: 'pony', hc: '#5a3a28', top: 'jacket', tc: '#e8792e', sh: '#fff', nose: 'small', lash: 1, jaw: .76, bw: 110, wa: 92, hw: 140, hh: 166, cuff: '#fff' } },
  { n: 'Umberto Urgent', say: 'I NEEDED IT YESTERDAY.', ch: { skin: '#cf9468', hair: 'curly', hc: '#3a2620', top: 'suit', tc: '#2b2b33', tie: '#d9483b', nose: 'big', beard: 'full', bc: '#3a2620', jaw: .95, bw: 146, wa: 140, be: 26, hw: 154, hh: 170, cuff: '#fff' } },
  { n: 'Helga Headcount', f: 1, say: 'WE ARE A FAMILY. A SMALLER ONE.', ch: { skin: '#f6d8c4', hair: 'bun', hc: '#d8b050', brc: '#a88a3a', top: 'jacket', tc: '#3a4a5a', sh: '#8fd0ea', nose: 'big', lash: 1, jaw: .95, bw: 130, wa: 122, be: 12, hw: 150, hh: 168, cuff: '#8fd0ea' } },
  { n: 'Reginald Budget', say: 'THERE IS NO BUDGET. THERE IS CAKE.', ch: { skin: '#ecc09a', hair: 'side', hc: '#e4e2de', brc: '#b0aca4', top: 'suit', tc: '#4a6a3a', tie: '#e8792e', nose: 'round', must: '#e4e2de', jaw: .96, bw: 146, wa: 156, be: 40, hw: 154, hh: 166, cuff: '#fff' } },
  { n: 'Vivian Vision', f: 1, say: 'THINK BIGGER. SPEND LESS.', ch: { skin: '#f0c19a', hair: 'long', hc: '#7a5ad0', brc: '#5a3aa0', top: 'jacket', tc: '#26222e', sh: '#ffd21f', nose: 'long', lash: 1, glasses: '#ffd21f', jaw: .78, bw: 112, wa: 96, hw: 142, hh: 172, cuff: '#ffd21f' } }
];
const BOARD = { n: 'The Board', say: 'WHO ARE YOU AGAIN?', ch: { skin: '#e8e4ea', hair: 'swoop', hc: '#f4f4f8', brc: '#a8a4ac', top: 'suit', tc: '#26222e', tie: '#ffcf3a', nose: 'long', glasses: '#ffcf3a', jaw: .72, chin: .55, bw: 124, wa: 100, hw: 140, hh: 186, cuff: '#fff', hat: (g, w, h) => { g.rr(-w * .34, -h * 1.02, w * .72, h * .56, 8, '#2a2a38', 5); g.rr(-w * .34, -h * .62, w * .72, h * .1, 0, '#ffcf3a', 4); g.rr(-w * .62, -h * .52, w * 1.28, h * .1, 8, '#2a2a38', 5); } } };
const GUARD = { skin: '#cf9468', hair: 'short', hc: '#221a1c', top: 'jacket', tc: '#2b3a5a', sh: '#8fb8e0', pocket: '#ffcf3a', pc: '#22304a', nose: 'big', must: '#221a1c', jaw: 1.05, bw: 170, wa: 150, be: 14, hw: 146, hh: 164, hat: (g, w, h) => { g.rr(-w * .5, -h * .72, w * 1.02, h * .3, 12, '#22304a', 5); g.rr(-w * .1, -h * .46, w * .74, h * .09, 6, '#16182a', 5); g.star(8, -h * .57, 15, '#ffcf3a', 4); } };
const bossOf = G => G.L >= TITLES.length ? BOARD : BOSSES[G.order[G.boss % BOSSES.length]];
