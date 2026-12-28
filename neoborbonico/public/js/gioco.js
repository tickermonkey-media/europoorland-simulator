/* Neoborbonico Simulator: trama, missioni e schermate. */
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const el = (t, p = {}, ...f) => { const e = Object.assign(document.createElement(t), p); e.append(...f); return e; };
const mischia = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0;[a[i], a[j]] = [a[j], a[i]]; } return a; };
const SALVA = 'neoborbonico.partita3', TOT = LUOGHI.napoli.length + LUOGHI.luna.length, SERVONO = 8, LUNARI = 4;
let ST = null;
const nuovo = (sesso, nome) => ({ v: 1, sesso, nome, mappa: 'napoli', x: 12.6, z: 54.4, primati: [], re: 0, fri: 0, friT: 0, ing: [0, 0, 0], golfo: 0, scu: 0, pap: 0, mass: 0, volo: 0, luna: 0, papL: 0, fine: 0, t: 0, errori: 0, persi: 0, letti: {} });
const UI = { scena: 'titolo', occupato: false, joy: { x: 0, y: 0 }, tasti: {}, bussola: null, punta: null };
const salva = () => { if (!ST) return; ST.x = Mondo.G.x; ST.z = Mondo.G.z; ST.mappa = Mondo.nome || ST.mappa; try { localStorage.setItem(SALVA, JSON.stringify(ST)); } catch (e) {} };
const legge = () => { try { const s = JSON.parse(localStorage.getItem(SALVA)); return s && s.v === 1 && MAPPE[s.mappa] ? s : null; } catch (e) { return null; } };
const conta = n => LUOGHI[n].filter(l => ST.primati.includes(l.k)).length;

/* ---------- testo che si scrive da solo */
const Scrivi = { e: null, t: '', n: 0, finito: true, f: null, via(e, t) { this.e = e; this.t = t; this.n = 0; this.finito = !t; e.textContent = t; if (t) { e.innerHTML = ''; this.a = el('span'); this.b = el('span', { className: 'poi', textContent: t }); e.append(this.a, this.b); } const f = this.f; this.f = null; if (f) f(); }, poi(f) { if (this.finito) f(); else this.f = f; }, tutto() { this.n = 1e6; this.passo(0); }, passo(dt) { if (this.finito) return; const p = this.n | 0; this.n += dt * 62; const n = Math.min(this.t.length, this.n | 0); if (n !== p) { this.a.textContent = this.t.slice(0, n); this.b.textContent = this.t.slice(n); if (n % 3 === 0) Suono.fx('lettera'); } if (n >= this.t.length) { this.finito = true; const f = this.f; this.f = null; f && f(); } } };
const riempi = t => t.replace(/\{N\}/g, ST.nome).replace(/\{L\}/g, conta('luna'));
/* ---------- riquadro dei dialoghi */
let avanti = null;
function pagina(chi, t, o = {}) {
  const v = VOLTI[chi] || VOLTI.ness, box = $('#dlg'), r = $('#dRit'), n = o.nome || (chi === 'io' ? ST.nome : v[0]); box.hidden = false; r.replaceChildren(); const f = v[1] === 'io' ? ST.sesso : v[1]; if (f && ATLANTE['r_' + f]) r.append(ritratto(f)); r.hidden = !f; $('#qNome').textContent = n; $('#qNome').hidden = !n; box.classList.toggle('luogo', !!o.luogo); $('#scelte').replaceChildren(); $('#qAvanti').hidden = true; Scrivi.via($('#qTesto'), riempi(t));
  return new Promise(k => Scrivi.poi(() => {
    if (o.scelte) { $('#scelte').replaceChildren(...o.scelte.map((s, i) => el('button', { type: 'button', textContent: s, onclick: e => { e.stopPropagation(); Suono.fx('tocco'); avanti = null; k(i); } }))); return; }
    $('#qAvanti').hidden = false; avanti = () => { avanti = null; Suono.fx('tocco'); k(0); };
  }));
}
async function parla(d) { for (const [c, t] of d) await pagina(c, t); $('#dlg').hidden = true; }
const toccaDlg = () => { if ($('#dlg').hidden) return; if (!Scrivi.finito) Scrivi.tutto(); else if (avanti) avanti(); };
/* una cosa alla volta */
async function scena(f) { if (UI.occupato) return; UI.occupato = true; Mondo.G.via = null; Mondo.G.mov = 0; Mondo.G.salto = 0; UI.joy.x = UI.joy.y = 0; joyFermo(); $('#comandi').classList.add('via'); try { await f(); } catch (e) { console.error(e); } $('#dlg').hidden = true; UI.occupato = false; $('#comandi').classList.remove('via'); stato(); salva(); }
const avviso = t => { const e = $('#avviso'); e.textContent = t; e.hidden = false; e.classList.remove('su'); void e.offsetWidth; e.classList.add('su'); const n = UI.av = (UI.av || 0) + 1; attesa(2.8).then(() => { if (UI.av === n) e.hidden = true; }); };

/* ---------- figurine */
function fotina(mappa, l, w = 116, h = 92) { const c = tela(w, h), x = c.getContext('2d'), M = MAPPE[mappa], o = M.oggetti.find(q => q[3] === l.k) || [0, ...l.p], k = (l.k === 'reggia' ? 330 : 236) / w, X = Math.max(0, Math.min(M.w - w * k, o[1] * PX - w * k / 2)), Y = Math.max(0, Math.min(M.h - h * k, o[2] * PY - h * k * .86)); x.imageSmoothingEnabled = k > 1.6; x.drawImage(IMG[mappa], X | 0, Y | 0, w * k | 0, h * k | 0, 0, 0, w, h); return c; }
async function timbra(mappa, l) { ST.primati.push(l.k); const b = $('#figurina'); $('#fFoto').replaceChildren(fotina(mappa, l, 200, 132)); $('#fTesto').textContent = l.f; $('#fNum').textContent = ST.primati.length + ' su ' + TOT; b.hidden = false; b.classList.remove('su'); void b.offsetWidth; b.classList.add('su'); $('#dlg').hidden = true; await attesa(.3); Suono.fx('timbro'); await attesa(.45); await new Promise(r => { UI.figAvanti = r; }); UI.figAvanti = null; b.hidden = true; Suono.fx('tocco'); stato(); }
async function visita(l) {
  const m = Mondo.nome, nuovoP = !ST.primati.includes(l.k); if (ST.primati.length === 4) UI.papT = Tempo.t + 9;
  if (l.k === 'base') return base(l);
  if (!nuovoP) { if (l.k === 'spazioporto') return decolla(); await (l.chi ? pagina(l.chi, l.t[0]) : pagina('ness', l.t[l.t.length - 1], { nome: l.n, luogo: 1 })); return; }
  for (const t of l.t) await (l.chi ? pagina(l.chi, t) : pagina('ness', t, { nome: l.n, luogo: 1 })); await timbra(m, l);
  if (m === 'napoli') { const n = conta('napoli'); if (n === SERVONO) { await parla([['re', '{N}! Otto primati timbrati. Il Regno vi deve un caffè. Pagato da voi, ma con stima.']]); } }
  else if (conta('luna') === LUNARI && !ST.papL) avviso('4 primati lunari: la Base Sabauda vi aspetta');
}
/* ---------- missioni */
const pronto = () => conta('napoli') >= SERVONO && ST.fri === 2 && ST.ing.every(q => q) && ST.golfo;
const LISTA = () => ST.mappa === 'luna' || Mondo.nome === 'luna' ? [[conta('luna') >= LUNARI, 'Timbrate 4 primati lunari', Math.min(LUNARI, conta('luna')) + ' su 4', 'primati'], [ST.papL, 'Entrate nella Base Sabauda', '', 'base'], [ST.fine, 'Riprendete l\'oro arrubbato', '', 'base']]
  : [[ST.re, 'Parlate col Re', 'davanti alla Reggia', 're'], [conta('napoli') >= SERVONO, 'Timbrate 8 primati', Math.min(SERVONO, conta('napoli')) + ' su 8', 'primati'], [ST.fri === 2, 'Friarielli per il razzo', ['da Nonna Concetta', 'portateli al Generale', ''][ST.fri], ST.fri ? 'generale' : 'nonna'], [ST.ing.every(q => q), 'Guarite 3 ingegneri', ST.ing.filter(q => q).length + ' su 3', 'ing'], [ST.golfo, 'Fermate Garibaldi', 'in fondo al molo di legno', 'golfo'], [ST.volo, 'Volate sulla Luna', 'dal Generale', 'generale']];
const vicinoA = (L, f) => { let m = null, d = 1e9; for (const l of L) { const [x, z] = f(l), e = Math.hypot(x - Mondo.G.x, z - Mondo.G.z); if (e < d) { d = e; m = l; } } return m; };
function dove(k) { // il punto della mappa per una missione
  if (k === 'primati') { const l = vicinoA(LUOGHI[Mondo.nome].filter(q => !ST.primati.includes(q.k) && q.k !== 'base'), q => q.p); return l && l.p; }
  if (k === 'ing') { const p = vicinoA(Mondo.gente.filter(q => q.ing !== undefined && !ST.ing[q.ing]), q => [q.x, q.z]); return p && [p.x, p.z]; }
  if (k === 'golfo') return [98, 111.8]; const l = LUOGHI[Mondo.nome].find(q => q.k === k); if (l) return l.p; const p = Mondo.gente.find(q => q.id === k); return p ? [p.x, p.z] : null;
}
function scopo() { if (UI.bussola) { const l = LUOGHI[Mondo.nome].find(q => q.k === UI.bussola); if (l && !ST.primati.includes(l.k)) return ['Andate: ' + l.n, l.k]; UI.bussola = null; } if (Mondo.nome === 'napoli' && ST.volo) return [ST.fine ? 'Regno esplorato: ' + ST.primati.length + ' primati su ' + TOT : 'Tornate sulla Luna', ST.fine ? 'primati' : 'generale']; const L = LISTA(); let q = L.find((r, i) => !r[0] && (i || r[3] !== 're' || !ST.primati.length)); if (Mondo.nome === 'napoli' && ST.fri === 1) q = L[2]; if (!q) return ['Regno esplorato: ' + ST.primati.length + ' primati su ' + TOT, 'primati']; return [q[1] + (q[2] ? ': ' + q[2] : ''), q[3]]; }
function stato() { if (!ST || !Mondo.M) return; const s = scopo(); $('#sTesto').textContent = s[0]; $('#nPrim').textContent = ST.primati.length; UI.punta = dove(s[1]); }

/* ---------- gente */
const P = (id, fig, x, z, chi, f, o = {}) => ({ id, fig: 'n_' + fig, x, z, chi, f, sfasa: x * .37 % 1, ...o });
const unaVolta = (k, a, b) => () => { if (!ST.letti[k]) { ST.letti[k] = 1; return parla(D[a]); } return parla(D[b || a]); };
function popola(n) {
  if (n === 'napoli') Mondo.gente = [
    P('re', 're', 10, 50.6, 're', async () => { if (!ST.re) { await parla(D.re1); ST.re = 1; if (!ST.primati.length) UI.bussola = 'reggia'; } else await parla(ST.fine ? D.re4 : conta('napoli') >= 6 && !ST.letti.re3 ? (ST.letti.re3 = 1, D.re3) : D.re2); }),
    P('nonna', 'nonna', 98.8, 46.6, 'nonna', async () => { if (!ST.fri) { await parla(D.nonna1); ST.fri = 1; ST.friT = ST.t; Suono.fx('bene'); avviso('Friarielli caldi! Portateli al Generale'); } else await parla(ST.fri === 1 ? D.nonna2 : D.nonna3); }),
    P('generale', 'generale', 55.2, 114, 'generale', decolla),
    P('ing0', 'ing1', 48.4, 99.4, 'ing', () => cura(0), { ing: 0 }), P('ing1', 'ing2', 31.6, 25, 'ing', () => cura(1), { ing: 1 }), P('ing2', 'ing3', 97.2, 22, 'ing', () => cura(2), { ing: 2 }),
    P('droide', 'droide', 38.4, 50, 'droide', () => parla(D.droide)), P('scimmia', 'scimmia', 69.4, 47.6, 'scimmia', () => parla(D.scimmia)),
    P('p1', 'p1', 72.6, 24, 'gente', () => parla(D.p1)), P('p2', 'p2', 92, 71, 'gente', () => parla(D.p2)), P('p3', 'p3', 71, 70.6, 'gente', () => parla(D.p3)), P('p4', 'p4', 31.6, 48.8, 'gente', () => parla(D.p4)), P('p5', 'p5', 96.4, 73.4, 'gente', () => parla(D.p5)), P('carr', 'carrettiere', 22.2, 85.2, 'carr', () => visita(LUOGHI.napoli.find(l => l.k === 'parmigiano'))),
    papCittadino(), P('mass', 'massoni', 50.4, 119.6, 'mass', async () => { if (ST.mass) return parla(D.mass2); await parla(D.mass0); await contro('massoni'); ST.mass = 1; await parla(D.massVinti); }, { largo: 26 }), scugnizzo()
  ];
  else Mondo.gente = [
    P('cacatua', 'cacatua', 24.8, 68.4, 'cacatua', async () => { await parla(D.luna1); }), P('scimmia', 'scimmia', 15, 58.4, 'scimmia', () => parla(D.scimmiaL)), P('amer', 'americano', 35.4, 63.4, 'amer', () => parla(D.amer)), P('pizza', 'pizzaiolo', 34.8, 48.6, 'pizza', () => parla(D.pizza)), P('nonnaL', 'nonnaL', 14.8, 56.2, 'nonna', () => parla(D.nonnaL)), ...(ST.papL ? [P('papL', 'pappapperoL', 24, 23.4, 'pap', () => parla(D.pap3))] : [P('guardia', 'guardia', 22.8, 23, 'guardia', () => base())])
  ];
}
/* chi sfida: si puo affrontare quando si vuole. Il primo duello della partita spiega le risposte */
const contro = id => Duello.sfida(id, !ST.pap && !ST.mass);
const vinciPap = async () => { await parla(D.pap0); await contro('pappappero'); ST.pap = 1; await parla(D.papVinto); };
const vinciScu = async () => { await parla(D.scu0); await contro('scugnizzo'); ST.scu = 1; await parla(D.scuVinto); };
const papCittadino = () => { const dopo = unaVolta('pap2', 'pap2', 'pap3'); return P('pap', 'pappappero', 67.6, 23, 'pap', () => ST.pap ? dopo() : vinciPap()); };
const scugnizzo = () => P('scu', 'scugnizzo', 111.4, 69, 'scu', () => ST.scu ? parla(D.scu2) : vinciScu());
const togli = id => { Mondo.gente = Mondo.gente.filter(q => q.id !== id); };
async function cura(i) {
  const g = INGEGNERI[i]; if (ST.ing[i]) { await pagina('ing', ['Sto benissimo. Domani però ho una visita.', 'Il cappello mi sta bene? Allora sono guarito.', 'Il parente vi saluta. Chiunque sia.'][i]); return; }
  const k = await pagina('ing', g.t[0], { scelte: g.a.map(a => a[0]) }); await pagina('ing', g.a[k][2]);
  if (g.a[k][1]) { ST.ing[i] = 1; Suono.fx('combo'); const n = ST.ing.filter(q => q).length; avviso('Ingegnere guarito: ' + n + ' su 3'); } else { ST.errori++; Suono.fx('male'); avviso('Resta in malattia. Riprovate'); }
}
async function decolla() {
  if (ST.fri === 1) { ST.fri = 2; const caldi = ST.t - ST.friT < 75; ST.caldi = caldi ? 1 : 0; await parla(caldi ? D.genFri : D.genFriF); Suono.fx('bene'); stato(); }
  if (ST.volo) { await parla(D.genTorna); const k = await pagina('generale', 'Volete tornare sulla Luna?', { scelte: ['Si parte', 'Ancora un caffè'] }); $('#dlg').hidden = true; if (!k) await volo('luna'); return; }
  if (!pronto()) { const m = []; const n = SERVONO - conta('napoli'); if (n > 0) m.push(n === 1 ? '1 primato' : n + ' primati'); if (ST.fri < 2) m.push('i friarielli, da Nonna Concetta, accanto a Pietrarsa'); const g = 3 - ST.ing.filter(q => q).length; if (g) m.push(g === 1 ? '1 ingegnere' : g + ' ingegneri'); if (!ST.golfo) m.push('il golfo sgombro: andate in fondo al molo di legno'); await parla([['generale', 'Il razzo non parte. Mancano: ' + m.join('; ') + '.']]); return; }
  if (!ST.mass) { await parla(D.genOk); await contro('massoni'); ST.mass = 1; await parla(D.massVinti); }
  const k = await pagina('generale', D.genVia[0][1], { scelte: ['Si parte!', 'Un momento'] }); $('#dlg').hidden = true; if (!k) await volo('luna');
}
/* ---------- volo */
const Volo = { s: null, passo(dt) { if (this.s) this.s.t += dt; }, disegna(c) {
  const s = this.s; if (!s) return; const su = s.verso > 0, t = Math.max(0, s.t - (su ? 1.7 : 0)), k = Math.min(1, t / 4), q = su ? k : 1 - k, m = (a, b) => a.map((v, i) => Math.round(v + (b[i] - v) * q)); const A = m([143, 192, 220], [11, 16, 54]), B = m([239, 230, 214], [33, 25, 80]); for (let y = 0; y < 640; y += 20) { const f = y / 640; c.fillStyle = `rgb(${A.map((v, i) => Math.round((v + (B[i] - v) * f) / 6) * 6)})`; c.fillRect(0, y, 360, 20); }
  if (q > .35) { c.fillStyle = '#fff'; c.globalAlpha = (q - .35) / .65; for (let i = 0; i < 60; i++) c.fillRect(i * 97 % 360, (i * 53 % 640 + t * (30 + i % 4 * 25) * s.verso + 6400) % 640, i % 5 ? 2 : 3, 2); c.globalAlpha = 1; }
  if (q < .75) { c.fillStyle = `rgba(255,255,255,${.8 * (1 - q / .75)})`; for (let i = 0; i < 8; i++) { const y = ((i * 131 % 640) + t * 240 * s.verso + 6400) % 760 - 60, x = i * 83 % 330 - 20; c.fillRect(x, y, 70, 12); c.fillRect(x + 12, y - 8, 40, 8); } }
  const tr = s.t > (su ? 1.5 : 0) ? Math.round(Math.sin(Tempo.t * 50) * 1.6) : 0, y = su ? 470 - k * k * 130 : 340 + k * k * 120, x = 180 + tr; if (s.t > (su ? 1.5 : 0)) for (let i = 0; i < 9; i++) { const r = 4 + Math.random() * 7 | 0; c.fillStyle = ['#ffe14a', '#2ff3ff', '#fff', '#ff7ccb'][i % 4]; c.fillRect(x - r + (Math.random() * 18 - 9 | 0), y - 6 + i * 6, r * 2, 6); }
  figura(c, 'razzo', x, y, 10);
} };
async function volo(dest) {
  $('#dlg').hidden = true; const prima = dest === 'luna' && !ST.volo; Volo.s = { t: 0, verso: dest === 'luna' ? 1 : -1 }; UI.scena = 'volo'; $('#volo').hidden = false; const dico = t => $('#vTesto').textContent = t; let salta = false; const o = s => Promise.race([attesa(s), new Promise(r => UI.salta = () => { salta = true; r(); })]);
  if (dest === 'luna') { dico('Tre...'); Suono.fx('conta'); await o(.8); if (!salta) { dico(prima ? 'Il due e l\'uno sono in malattia.' : 'Via!'); Suono.fx('razzo'); await o(2.6); } if (!salta) { dico(prima ? 'La stratosfera era chiusa per ferie. Passaste dal retro.' : 'La strada ormai la sa.'); await o(prima ? 3 : 1.4); } } else { dico('In discesa, a motore spento, per risparmiare sui friarielli.'); await o(2.8); }
  UI.salta = null; $('#volo').hidden = true; Volo.s = null; UI.scena = 'mappa'; ST.volo = 1; UI.bussola = null; entra(dest, ...(dest === 'luna' ? [23, 68.2] : [55.4, 116.4])); if (dest === 'luna' && !ST.luna) { ST.luna = 1; await parla(D.luna0); }
}
function entra(n, x, z) { ST.mappa = n; popola(n); Mondo.vai(n, x, z); const p = Mondo.piuVicina(x, z); if (p) { Mondo.G.x = p[0]; Mondo.G.z = p[1]; } Mondo.camera(1); Suono.musica(n); $('#gioco').classList.toggle('lunare', n === 'luna'); stato(); }
/* ---------- base e finale */
async function base(l = LUOGHI.luna.find(q => q.k === 'base')) {
  if (ST.papL) { if (!ST.fine) return caveau(l); await pagina('ness', l.t[1], { nome: l.n, luogo: 1 }); return; }
  if (conta('luna') < LUNARI) return parla(D.guardia0); await parla(D.base0); await Duello.sfida('pappapperoL'); ST.papL = 1; salva(); await parla(D.baseVinta); Mondo.gente = Mondo.gente.filter(q => q.id !== 'guardia'); Mondo.gente.push(P('papL', 'pappapperoL', 24, 23.4, 'pap', () => parla(D.pap3))); await caveau(l);
}
async function caveau(l) { if (!ST.primati.includes('base')) { for (const t of l.t) await pagina('ness', t, { nome: l.n, luogo: 1 }); await timbra('luna', l); } await parla(D.oro); ST.fine = 1; ST.tFine = ST.t; Suono.fx('vinci'); salva(); finale(); }
const minuti = t => { const m = t / 60 | 0, s = Math.round(t % 60); return m ? m + ' min ' + s + ' s' : s + ' s'; };
const grado = () => GRADI.find(g => ST.primati.length >= g[0])[1];
function finale() { const b = $('#finale'); $('#zGrado').textContent = grado(); $('#zNome').textContent = ST.nome; $('#zRit').replaceChildren(ritratto(ST.sesso)); $('#zDati').replaceChildren(...[[ST.primati.length + ' su ' + TOT, 'primati'], [minuti(ST.tFine || ST.t), 'tempo'], ['0', 'fonti'], [ST.caldi ? 'Caldi' : 'Freddi', 'friarielli']].map(q => el('div', {}, el('b', { textContent: q[0] }), q[1]))); $('#zCosa').textContent = ST.primati.length < TOT ? 'Mancano ' + (TOT - ST.primati.length) + ' primati: il razzo riporta a Napoli quando volete.' : 'Tutti i primati timbrati. A Torino non dormono più.'; b.hidden = false; }
/* ---------- incontri che capitano da soli */
function incontri() {
  const G = Mondo.G; if (UI.occupato || Mondo.nome !== 'napoli') return;
  if (!ST.golfo && G.x > 90 && G.z > 109.6) return scena(async () => { await parla(ST.letti.golfo ? D.golfo0.slice(1, 2) : D.golfo0); ST.letti.golfo = 1; for (let i = 0; ; i++) { if (await Golfo.gioca(i)) break; ST.persi++; await parla(D.golfoPerso); } ST.golfo = 1; await parla(D.golfoVinto); });
  if (ST.golfo && G.x > 90 && G.z > 111 && !UI.molo) { UI.molo = 1; return scena(() => parla(D.golfo2)); } if (G.z < 105) UI.molo = 0;
  if (!ST.scu) for (const o of Mondo.M.oggetti) if (o[3] === 'calesse' && o[1] > 100 && Math.hypot(o[1] - G.x, o[2] - G.z) < 3.6) return scena(async () => { const p = Mondo.piuVicina(G.x + (G.x > o[1] ? -1.9 : 1.9), G.z + .2) || [G.x + 2, G.z], q = P('scu', 'scugnizzo', p[0], p[1], 'scu', () => {}); togli('scu'); Mondo.gente.push(q); Suono.fx('allarme'); UI.esclama = q; await attesa(.8); UI.esclama = null; await vinciScu(); togli('scu'); Mondo.gente.push(scugnizzo()); });
  if (!ST.pap && ST.primati.length >= 5 && Tempo.t > (UI.papT || 0)) return scena(async () => { const a = Mondo.piuVicina(G.x + 1.9, G.z + .3) || [G.x + 2, G.z], q = P('pap', 'pappappero', a[0] + (a[0] < 100 ? 9 : -9), a[1], 'pap', () => {}); togli('pap'); q.via = 1; Mondo.gente.push(q); Suono.fx('allarme'); UI.esclama = q; const x0 = q.x, t0 = Tempo.t; while (Tempo.t - t0 < 1.3) { q.x = x0 + (a[0] - x0) * (Tempo.t - t0) / 1.3; await attesa(.01); } q.x = a[0]; q.via = 0; UI.esclama = null; await vinciPap(); togli('pap'); Mondo.gente.push(papCittadino()); });
}
/* ---------- cosa si puo fare qui */
function vicino() { const G = Mondo.G; let m = null, d = 2.7; for (const p of Mondo.gente) { if (p.nascosto) continue; const e = Math.hypot(p.x - G.x, (p.z - G.z) * 1.1) + .1; if (e < d) { d = e; m = p; } } for (const l of LUOGHI[Mondo.nome]) { const e = Math.hypot(l.p[0] - G.x, (l.p[1] - G.z) * 1.1); if (e < d) { d = e; m = l; } } if (Mondo.nome === 'luna' && Math.hypot(20.4 - G.x, 67.6 - G.z) < Math.min(d, 2.4)) m = RITORNO; return m; }
const RITORNO = { razzo: 1 };
function indaga(q = vicino()) { if (UI.occupato || UI.scena !== 'mappa' || !q) return; scena(async () => { if (q.razzo) { const k = await pagina('cacatua', D.razzo[0][1], { scelte: ['Torno a Napoli', 'Resto sulla Luna'] }); $('#dlg').hidden = true; if (!k) await volo('napoli'); } else if (q.t) await visita(q); else await q.f(); }); }
/* ---------- tocco sulla mappa: si cammina li, e se c'e qualcosa si indaga */
function cammina(px, py) {
  if (UI.occupato || UI.scena !== 'mappa') return; const X = px + Math.round(Mondo.cam.x), Y = py + Math.round(Mondo.cam.y), M = Mondo.M; let q = null;
  for (const p of Mondo.gente) if (!p.nascosto && Math.abs(p.x * PX - X) < (p.largo || 15) + 3 && Y < p.z * PY + 8 && Y > p.z * PY - 58) q = p;
  if (!q && X >= 0 && Y >= 0 && X < M.w && Y < M.h) { const n = M.id[(Y | 0) * M.w + (X | 0)], o = M.oggetti.find(r => r[0] === n), l = o && o[3] && LUOGHI[Mondo.nome].find(r => r.k === o[3]); if (l) q = l; else if (o && o[3] === 'razzo') q = RITORNO; else if (o && o[3] === 'friarielli') q = Mondo.gente.find(p => p.id === 'nonna'); else if (o && o[3] === 'nave') q = LUOGHI.napoli.find(p => p.k === 'porto'); }
  return versoDi(q, X / PX, Y / PY);
}
function versoDi(q, x, z) {
  const G = Mondo.G; if (q) { if (q.t) [x, z] = q.p; else if (q.razzo) { x = 20.4; z = 67.8; } else { x = q.x; z = q.z + 1.5; } if (vicino() === q) { indaga(q); return true; } }
  const v = Mondo.strada(G.x, G.z, x, z); if (!v) return false; G.via = v; G.arrivo = q ? () => { G.arrivo = null; if (!q.t && !q.razzo) G.dir = Math.abs(q.x - G.x) > Math.abs(q.z - G.z) ? (q.x > G.x ? 'dx' : 'sx') : q.z < G.z ? 'su' : 'giu'; else G.dir = 'su'; indaga(q); } : null; UI.meta = [...v[v.length - 1], Tempo.t]; Suono.fx('tocco'); return true;
}
/* ---------- disegno */
const pix = (c, col, ...r) => { c.fillStyle = col; r.forEach(q => c.fillRect(...q)); };
const punte = {}; function freccia(c, x, y, col) { if (!punte[col]) { const t = tela(24, 20), k = t.getContext('2d'); for (const [e, f] of [[3, '#1b1430'], [0, col]]) for (let r = -e; r < 11 + e; r++) { const w = Math.max(e ? 2 : 1, Math.round(8 + e * 1.1 - Math.max(0, r) * .75)); k.fillStyle = f; k.fillRect(12 - w, 4 + r, w * 2, 1); } k.fillStyle = 'rgba(255,255,255,.6)'; k.fillRect(5, 4, 14, 2); punte[col] = t; } c.drawImage(punte[col], Math.round(x) - 12, Math.round(y) - 16); }
function sopra(c, cx, cy) {
  const W = Mondo.W, H = Mondo.H, b = Math.round(Math.sin(Tempo.t * 4) * 3);
  if (!UI.occupato) { for (const l of LUOGHI[Mondo.nome]) if (!ST.primati.includes(l.k)) freccia(c, l.p[0] * PX - cx, l.p[1] * PY - cy + b - 4, '#ffe14a'); for (const p of Mondo.gente) if ((p.id === 're' && !ST.re) || (p.id === 'pap' && !ST.pap) || (p.id === 'scu' && !ST.scu) || (p.id === 'mass' && !ST.mass) || (p.id === 'nonna' && !ST.fri) || (p.ing !== undefined && !ST.ing[p.ing]) || (p.id === 'generale' && (ST.fri === 1 || (pronto() && !ST.volo)))) freccia(c, p.x * PX - cx, p.z * PY - cy - 62 + b, '#2ff3ff'); }
  if (ST.golfo && Mondo.nome === 'napoli') { const a = Tempo.t * .5, x = Math.round(106.4 * PX + Math.cos(a) * 22 - cx), y = Math.round(112 * PY + Math.sin(a) * 8 - cy); pix(c, '#1b1430', [x - 9, y - 1, 18, 4], [x - 7, y - 7, 14, 7]); pix(c, '#3a3f6a', [x - 6, y - 6, 12, 5]); pix(c, '#e0a243', [x - 6, y - 2, 12, 2]); pix(c, '#9fd0e4', [x - 14, y + 5, 28, 1]); }
  { const T = Mondo.nome === 'luna' ? 9 : 34, u = (Tempo.t % T) / T, x = u * (W + 160) - 80, y = 90 + Math.sin(Tempo.t * 1.3) * 10; if (Mondo.nome === 'luna') { const p = 32.6 * PX - cx, o = Tempo.t * .7; figura(c, 'pizza', p + Math.cos(o) * 60, 41 * PY - cy - 40 + Math.sin(o) * 16, 17); } else figura(c, 'pizza', x, y, 17); }
  if (UI.meta && Mondo.G.via) { const [x, z] = UI.meta, r = 5 + ((Tempo.t * 3) % 1) * 3 | 0, X = Math.round(x * PX - cx), Y = Math.round(z * PY - cy); pix(c, '#ffe14a', [X - r - 3, Y, 4, 2], [X + r, Y, 4, 2], [X - 1, Y - r, 2, 3], [X - 1, Y + r - 2, 2, 3]); }
  if (ultimo && ultimo.chi && ultimo.fig && !UI.occupato) { const n = VOLTI[ultimo.chi][0]; c.font = '15px Gioco'; c.textAlign = 'center'; c.textBaseline = 'middle'; const l = Math.ceil(c.measureText(n).width / 2) + 6, x = Math.round(Math.max(l + 4, Math.min(W - l - 4, ultimo.x * PX - cx))), y = Math.round(ultimo.z * PY - cy + 13); pix(c, '#1746b4', [x - l - 2, y - 10, l * 2 + 4, 20]); pix(c, '#f4eddc', [x - l, y - 8, l * 2, 16]); c.fillStyle = '#2a1f33'; c.fillText(n, x, y + 1); }
  if (UI.esclama) { const p = UI.esclama, x = Math.round(p.x * PX - cx), y = Math.round(p.z * PY - cy - 66); pix(c, '#1b1430', [x - 6, y - 16, 12, 20]); pix(c, '#ff3fb4', [x - 4, y - 14, 8, 16]); pix(c, '#fff', [x - 1, y - 12, 3, 7], [x - 1, y - 3, 3, 3]); }
  if (UI.punta && !UI.occupato) { const x = UI.punta[0] * PX - cx, y = UI.punta[1] * PY - cy - 20, m = 26, giu = H - 26; if (x < 0 || x > W || y < 46 || y > giu) { const gx = Mondo.G.x * PX - cx, gy = Mondo.G.z * PY - cy - 24, a = Math.atan2(y - gy, x - gx), dx = Math.cos(a), dy = Math.sin(a), k = Math.min(dx > 0 ? (W - m - gx) / dx : dx < 0 ? (m - gx) / dx : 1e9, dy > 0 ? (giu - gy) / dy : dy < 0 ? (72 - gy) / dy : 1e9), X = gx + dx * Math.max(30, k), Y = gy + dy * Math.max(30, k); bussolina(c, X, Y, a); } }
}
const ruote = {}; function bussolina(c, x, y, a) { const n = Math.round(a / (Math.PI / 8)) & 15; if (!ruote[n]) { const t = tela(30, 30), k = t.getContext('2d'), v = n * Math.PI / 8; for (let j = 0; j < 30; j++) for (let i = 0; i < 30; i++) { const u = i - 14.5, w = j - 14.5, p = u * Math.cos(v) + w * Math.sin(v), q = -u * Math.sin(v) + w * Math.cos(v), dentro = (e) => p > -7 - e && p < 10 + e && Math.abs(q) < (10 + e - p) * .55 + e * .3 && Math.abs(q) < 9 + e; if (dentro(0)) { k.fillStyle = '#ffe14a'; k.fillRect(i, j, 1, 1); } else if (dentro(2.2)) { k.fillStyle = '#1b1430'; k.fillRect(i, j, 1, 1); } } ruote[n] = t; } const o = Math.round(Math.sin(Tempo.t * 6) * 2); c.drawImage(ruote[n], Math.round(x - 15 + Math.cos(a) * o), Math.round(y - 15 + Math.sin(a) * o)); }
let ctx, sctx;
/* si adatta a ogni schermo: telefono dritto o coricato, tablet, computer */
function misura() {
  const g = $('#area'), w = g.clientWidth, h = g.clientHeight, d = window.devicePixelRatio || 1; if (!w || !h) return; const S = Math.max(1, Math.ceil(d * .8), Math.round(Math.min(w * d / 360, h * d / 360))), c = $('#mappa'), W = Math.ceil(w * d / S), H = Math.ceil(h * d / S); if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
  c.style.width = W * S / d + 'px'; c.style.height = H * S / d + 'px'; Mondo.W = W; Mondo.H = H; UI.S = S / d; UI.oriz = w > h * 1.15; $('#gioco').classList.toggle('oriz', UI.oriz); $('#titolo').classList.toggle('oriz', UI.oriz); if (Mondo.M) Mondo.camera(1);
  const s = $('#scena'), duello = UI.scena === 'duello', l = Math.round(duello ? (UI.oriz ? Math.min(w * .5, Math.max(w * .44, h * .9)) : w) : Math.min(w, h * .75)); s.style.width = l + 'px'; s.style.left = duello ? 0 : (w - l) / 2 + 'px'; UI.K = 360 / l; g.style.setProperty('--sx', l + 'px');
}
function disegna() {
  if (!ST || UI.scena === 'titolo') return; if (UI.vista !== UI.scena) { $('#gioco').dataset.s = UI.vista = UI.scena; misura(); } if (UI.scena === 'mappa') { const G = Mondo.G, f = G.mov ? [1, 0, 2, 0][(G.fase | 0) % 4] : 0; Mondo.disegna(ctx, ST.sesso + (Mondo.nome === 'luna' ? 'L_' : '_') + G.dir + '_' + f, sopra); $('#scena').hidden = true; } else { $('#scena').hidden = false; if (UI.scena === 'duello') Duello.disegna(sctx); else if (UI.scena === 'golfo') Golfo.disegna(sctx); else if (UI.scena === 'volo') Volo.disegna(sctx); }
}
let ultimo = null, ultimoSalva = 0;
function passo(dt) {
  Tempo.avanza(dt); Scrivi.passo(dt); if (!ST || UI.scena === 'titolo') return; if (!ferma()) ST.t += dt; Duello.passo(dt); Golfo.passo(dt); Volo.passo(dt);
  if (UI.scena === 'mappa' && !UI.occupato && !ferma()) { const T = UI.tasti; Mondo.muovi(dt, UI.joy.x + (T.dx ? 1 : 0) - (T.sx ? 1 : 0), UI.joy.y + (T.giu ? 1 : 0) - (T.su ? 1 : 0)); incontri(); const v = vicino(); if (v !== ultimo) { ultimo = v; const b = $('#indaga'); b.disabled = !v; $('#iTesto').textContent = !v ? 'Indaga' : v.razzo ? 'Parti' : v.t ? (ST.primati.includes(v.k) ? 'Rileggi' : 'Indaga') : 'Parla'; } if (Tempo.t - ultimoSalva > 5) { ultimoSalva = Tempo.t; salva(); stato(); } }
  if (Mondo.M) Mondo.camera(0, dt);
}
const ferma = () => !$('#avvio').hidden || !$('#carta').hidden || !$('#album').hidden || !$('#sup').hidden || !$('#miss').hidden || !$('#finale').hidden;
let prec = 0; function giro(t) { if (!window.ROBOT) { const dt = Math.min(.05, (t - prec) / 1000 || 0); prec = t; passo(dt); disegna(); } requestAnimationFrame(giro); }

/* ---------- comandi */
function joyFermo() { UI.joy.x = UI.joy.y = 0; $('#pomo').style.transform = ''; UI.joyId = null; }
function comandi() {
  $('#joy').hidden = !navigator.maxTouchPoints; // al computer bastano mouse e tastiera
  const j = $('#joy'), muovi = e => { const r = j.getBoundingClientRect(), R = r.width / 2; let x = (e.clientX - r.left - R) / R, y = (e.clientY - r.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } $('#pomo').style.transform = `translate(${x * R * .5}px,${y * R * .5}px)`; UI.joy.x = l > .22 ? x : 0; UI.joy.y = l > .22 ? y : 0; };
  j.addEventListener('pointerdown', e => { e.preventDefault(); Suono.parti(); UI.joyId = e.pointerId; try { j.setPointerCapture(e.pointerId); } catch (q) {} muovi(e); }); j.addEventListener('pointermove', e => { if (UI.joyId === e.pointerId) muovi(e); }); for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) j.addEventListener(n, joyFermo);
  $('#mappa').addEventListener('pointerdown', e => { Suono.parti(); const r = $('#mappa').getBoundingClientRect(); cammina((e.clientX - r.left) / UI.S, (e.clientY - r.top) / UI.S); });
  $('#scena').addEventListener('pointerdown', e => { Suono.parti(); const r = $('#scena').getBoundingClientRect(); if (UI.scena === 'golfo') Golfo.tocca((e.clientX - r.left) * UI.K, (e.clientY - r.top) * UI.K); else if (UI.scena === 'duello') Duello.tap(); });
  $('#indaga').onclick = () => { Suono.parti(); indaga(); }; $('#dlg').onclick = toccaDlg; $('#dBox').onclick = () => Duello.tap(); $('#ago').addEventListener('pointerdown', e => { e.preventDefault(); Duello.ferma(); }); { const c = $('#mini'); let u = null; const ang = e => { const r = $('#mTela').getBoundingClientRect(); return Math.atan2(e.clientY - r.top - r.height / 2, e.clientX - r.left - r.width / 2); }; c.addEventListener('pointerdown', e => { e.preventDefault(); Suono.parti(); u = ang(e); try { c.setPointerCapture(e.pointerId); } catch (q) {} Duello.colpo(); }); c.addEventListener('pointermove', e => { if (u === null) return; const a = ang(e); let d = a - u; if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; u = a; Duello.gira(d); }); for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => u = null); }
  $$('#mosse button').forEach((b, i) => b.onclick = () => Duello.mossa(i)); $('#figurina').onclick = () => UI.figAvanti && UI.figAvanti(); $('#vSalta').onclick = () => UI.salta && UI.salta();
  const K = { ArrowUp: 'su', KeyW: 'su', ArrowDown: 'giu', KeyS: 'giu', ArrowLeft: 'sx', KeyA: 'sx', ArrowRight: 'dx', KeyD: 'dx' };
  addEventListener('keydown', e => { if (e.target.tagName === 'INPUT') return; const k = K[e.code]; if (k) { UI.tasti[k] = 1; if (UI.scena !== 'titolo') e.preventDefault(); return; } if (e.repeat) return; if (e.code === 'Escape') { chiudi(); return; } if (e.target.tagName === 'BUTTON' || e.target.tagName === 'A') return; if (e.code === 'Space' || e.code === 'Enter') { if (UI.scena === 'titolo' || ferma()) return; e.preventDefault(); Suono.parti(); if (UI.scena === 'duello') Duello.tap(); else if (UI.figAvanti) UI.figAvanti(); else if (!$('#dlg').hidden) toccaDlg(); else if (UI.salta) UI.salta(); else indaga(); } if (UI.scena === 'duello' && /^Digit[1-4]$/.test(e.code)) Duello.mossa(+e.code[5] - 1); });
  addEventListener('keyup', e => { const k = K[e.code]; if (k) UI.tasti[k] = 0; }); addEventListener('blur', () => { UI.tasti = {}; joyFermo(); });
  document.addEventListener('visibilitychange', () => { Suono.zitto(document.hidden); if (document.hidden) salva(); }); addEventListener('pagehide', salva); new ResizeObserver(misura).observe($('#area'));
}
/* ---------- finestre */
const chiudi = () => { for (const q of ['#carta', '#album', '#miss', '#sup', '#finale']) $(q).hidden = true; };
const apri = q => { Suono.parti(); Suono.fx('tocco'); const era = !$(q).hidden; chiudi(); if (!era) { $(q).hidden = false; const s = $(q + ' .corpo'); if (s) s.scrollTop = 0; } return !era; };
function album() {
  if (!ST || UI.scena !== 'mappa' || UI.occupato || !apri('#album')) return; const c = $('#aLista'); c.replaceChildren(); $('#aNum').textContent = ST.primati.length + ' su ' + TOT;
  for (const m of ['napoli', 'luna']) { c.append(el('h3', { textContent: m === 'napoli' ? 'Napoli 1840' : 'La Luna borbonica' })); const g = el('div', { className: 'griglia' }); for (const l of LUOGHI[m]) { const s = ST.primati.includes(l.k), b = el('button', { type: 'button', className: s ? 'fig si' : 'fig' }, fotina(m, l), el('span', { textContent: s ? l.f : l.n })); if (s) b.append(el('i', { textContent: 'PRIMATO' })); b.onclick = () => { if (s) { $('#aLeggi').hidden = false; $('#aLeggi').textContent = l.t.join(' '); $$('#aLista .scelta').forEach(q => q.classList.remove('scelta')); b.classList.add('scelta'); Suono.fx('tocco'); } else if (m === Mondo.nome) { UI.bussola = l.k; chiudi(); stato(); avviso('La freccia gialla vi porta lì'); } else { $('#aLeggi').hidden = false; $('#aLeggi').textContent = m === 'luna' ? 'Questo sta sulla Luna. Serve il razzo.' : 'Questo sta a Napoli. Il razzo riporta indietro.'; } }; g.append(b); } c.append(g); } $('#aLeggi').hidden = true;
}
function missioni() { if (!ST || UI.scena !== 'mappa' || UI.occupato || !apri('#miss')) return; $('#mTitolo').textContent = Mondo.nome === 'luna' ? 'Missione lunare' : 'Cosa manca al lancio'; $('#mLista').replaceChildren(...LISTA().map(q => { const b = el('button', { type: 'button', className: q[0] ? 'fatta' : '' }, el('i', { textContent: q[0] ? '✓' : '' }), el('span', { textContent: q[1] }), el('small', { textContent: q[0] ? '' : q[2] })); b.onclick = () => { chiudi(); Suono.fx('tocco'); const d = dove(q[3]); if (!q[0] && d) { UI.bussola = null; UI.punta = d; avviso('La freccia gialla vi porta lì'); } }; return b; })); }
/* la carta: tutta la mappa in uno schermo, con luoghi e persone */
function carta() {
  if (!ST || UI.scena !== 'mappa' || UI.occupato || !apri('#carta')) return; const M = Mondo.M, box = $('#cFoglio'), qui = (x, z) => ({ left: x * PX / M.w * 100 + '%', top: z * PY / M.h * 100 + '%' }), nome = $('#cNome'), vai = $('#cVai'); $('#cTitolo').textContent = Mondo.nome === 'luna' ? 'La Luna borbonica' : 'Napoli e campagna'; box.style.aspectRatio = M.w + '/' + M.h; box.style.width = `max(100%, calc((100dvh - 236px) * ${M.w / M.h}))`; box.replaceChildren(el('img', { src: 'img/' + Mondo.nome + '.png', alt: '' })); nome.textContent = 'Toccate un punto per sapere cosa c\'è.'; vai.hidden = true;
  const punto = (x, z, cls, t, q) => { const b = el('button', { type: 'button', className: cls }); b.setAttribute('aria-label', t); Object.assign(b.style, qui(x, z)); b.onclick = () => { Suono.fx('tocco'); [...box.children].forEach(e => e.classList.remove('scelto')); b.classList.add('scelto'); nome.textContent = t; vai.hidden = false; vai.onclick = () => { chiudi(); Suono.fx('tocco'); versoDi(q, x, z); }; }; box.append(b); };
  for (const l of LUOGHI[Mondo.nome]) { const o = M.oggetti.find(e => e[3] === l.k), s = ST.primati.includes(l.k); punto(l.p[0], (o ? o[2] : l.p[1]) - 1.5, s ? 'fatto' : 'da', l.n + (s ? ', timbrato' : ''), l); }
  for (const p of Mondo.gente) if (p.id !== 'carr' && !/^p\d/.test(p.id)) punto(p.x, p.z - 1, 'pers', VOLTI[p.chi][0] + (p.ing !== undefined && ST.ing[p.ing] ? ', guarito' : ''), p);
  if (Mondo.nome === 'napoli') punto(98, 110.4, 'pers', ST.golfo ? 'Molo: Garibaldi non è mai sbarcato' : 'Molo, in fondo si muove qualcosa', null); box.append(Object.assign(el('span', { className: 'io' }), {})); Object.assign(box.lastChild.style, qui(Mondo.G.x, Mondo.G.z - 1)); const sc = box.parentNode; sc.scrollLeft = Mondo.G.x * PX / M.w * box.offsetWidth - sc.clientWidth / 2; sc.scrollTop = Mondo.G.z * PY / M.h * box.offsetHeight - sc.clientHeight / 2;
}
/* la finestra del libro */
function libro() {
  if (!apri('#sup')) return; $('#supT').textContent = 'Sostenete la Ricerca'; const p = t => el('p', { textContent: t });
  $('#supCorpo').replaceChildren(el('div', { className: 'opera' }, el('div', { className: 'cop' }, el('i', { textContent: 'Dott. Ciro Panzana' }), el('b', { textContent: 'Quando Napoli era più forte di Gran Bretagna, Francia e Spagna' }), el('span', { className: 'ic libro' })), el('div', { className: 'txt' }, p('I ricercatori borbonici lavorano di notte, senza fondi e senza fonti. Ogni giorno la massoneria sabauda nasconde un primato in più.'), p('Chi vuole sostenerli, e conoscere la reale Verità, può farlo comprando questa monumentale opera storica del Dott. Ciro Panzana.'), p('Dopo la lettura, conservatela lontano dai Savoia.'))), link(LIBRO, 'oro grande', 'Sostenete i ricercatori su Amazon'), el('p', { className: 'nota', textContent: 'Opera satirica. A Torino negano tutto.' }));
}
/* sostegno: prima il libro del Dott. Ciro Panzana */
const link = (h, c, t) => el('a', { href: h, target: '_blank', rel: 'noopener', className: c, textContent: t });
function sostieni() {
  if (!apri('#sup')) return; const riga = (ic, b, i, k, cls = '') => el('div', { className: 'riga ' + cls }, el('div', { className: 'ic ' + ic }), el('div', { className: 'tx' }, el('b', { textContent: b }), el('span', { textContent: i })), k); $('#supT').textContent = 'Sostenete il Regno';
  $('#supCorpo').replaceChildren(riga('libro', 'Quando Napoli era più forte di Gran Bretagna, Francia e Spagna', 'Il libro del Dott. Ciro Panzana. Le fonti sono dentro, dice lui.', link(LIBRO, 'oro', 'Su Amazon'), 'prima'), riga('caffe', 'Un caffè sospeso', 'Con la carta, su Ko-fi. Lo beve la scimmia.', link(KOFI, '', 'Offri')), riga('corp', 'Corporate Simulator', 'L\'altro gioco: la vita in ufficio, in inglese.', link(CORPORATE, '', 'Gioca')), el('p', { className: 'ed' }, 'Published by ', link(EDITORE, '', 'T-Monkey Media')));
}
async function condividi(b) { Suono.parti(); Suono.fx('tocco'); const t = ST && ST.fine ? `Ho riscoperto ${ST.primati.length} primati napoletani su ${TOT} in ${minuti(ST.tFine)}, senza nemmeno una fonte. Grado raggiunto: ${grado()}. Neoborbonico Simulator: ${GIOCO}` : `Sto riscrivendo la vera storia del Regno delle Due Sicilie, senza fonti. Neoborbonico Simulator: ${GIOCO}`; const era = b.textContent; let ok = false; if (navigator.share && matchMedia('(pointer: coarse)').matches) try { await navigator.share({ text: t }); ok = true; } catch (e) { if (e && e.name === 'AbortError') return; } if (!ok) try { await navigator.clipboard.writeText(t); ok = true; b.textContent = 'COPIATO!'; } catch (e) { b.textContent = 'RIPROVA'; } attesa(2).then(() => b.textContent = era); }
/* ---------- la missione, spiegata una volta sola: poi si gira liberi */
function accetta() { $('#avvio').hidden = true; ST.letti.via = 1; Suono.parti(); Suono.fx('bene'); salva(); attesa(.3).then(() => { if (!UI.occupato) avviso(navigator.maxTouchPoints ? 'Toccate dove volete andare, o usate la leva' : 'Cliccate dove volete andare, o usate le frecce e la barra spaziatrice'); }); }
/* ---------- titolo e scelta */
function inizia(s) { ST = s; $('#titolo').hidden = true; $('#gioco').hidden = false; UI.scena = 'mappa'; misura(); entra(ST.mappa, ST.x, ST.z); if (!ST.letti.via) { $('#avvio').hidden = false; $('#avvio .corpo').scrollTop = 0; } salva(); }
function titolo() {
  const s = legge(); $('#tContinua').hidden = !s; if (s) $('#tContinua').textContent = 'Continua, ' + s.nome; $('#tNuova').textContent = s ? 'Nuova partita' : 'Entra nel Regno'; $('#tNuova').className = s ? '' : 'oro';
  let sesso = 'ciro'; const scegli = k => { sesso = k; $$('#chi button').forEach(b => b.setAttribute('aria-pressed', b.dataset.k === k)); const i = $('#nome'); i.placeholder = k === 'ciro' ? 'Ciro' : 'Assunta'; };
  $$('#chi button').forEach(b => { const n = b.dataset.k, a = ATLANTE['g_' + n], c = tela(a[2], a[3]); c.getContext('2d').drawImage(IMG.figure, a[0], a[1], a[2], a[3], 0, 0, a[2], a[3]); b.prepend(c); b.onclick = () => { Suono.fx('tocco'); scegli(n); }; }); scegli('ciro');
  $('#tContinua').onclick = () => { Suono.parti(); Suono.fx('bene'); inizia(legge() || s); }; $('#tNuova').onclick = () => { Suono.parti(); Suono.musica('napoli'); Suono.fx('tocco'); $('#tMenu').hidden = true; $('#scegli').hidden = false; $('#titolo').classList.add('scelta'); };
  $('#scegli').onsubmit = e => { e.preventDefault(); Suono.fx('bene'); document.activeElement && document.activeElement.blur(); const n = $('#nome').value.replace(/\s+/g, ' ').trim().slice(0, 14) || (sesso === 'ciro' ? 'Ciro' : 'Assunta'); inizia(nuovo(sesso, n)); };
}
async function avvio(stato0) {
  ctx = $('#mappa').getContext('2d', { alpha: false }); sctx = $('#scena').getContext('2d', { alpha: false }); await Promise.all(['napoli', 'luna', 'napoli_id', 'luna_id', 'figure', 'golfo', 'duello_napoli', 'duello_luna'].map(n => carica(n, 'img/' + n + '.png'))); Mondo.prepara(); comandi(); titolo();
  const suono = () => { $('#bSuono').setAttribute('aria-pressed', Suono.on); $('#bSuono').classList.toggle('muto', !Suono.on); }; suono(); $('#bSuono').onclick = () => { Suono.parti(); Suono.cambia(); suono(); };
  $('#bAlbum').onclick = album; $('#bCarta').onclick = carta; $('#libro').onclick = libro; $('#bScopo').onclick = missioni; $$('.chiudi').forEach(b => b.onclick = () => { Suono.fx('tocco'); chiudi(); }); $('#support').onclick = () => sostieni(); $('#share').onclick = () => condividi($('#share b')); $('#vAccetto').onclick = accetta; $('#zShare').onclick = () => condividi($('#zShare')); $('#zResta').onclick = () => { chiudi(); stato(); }; $('#zNuova').onclick = () => { try { localStorage.removeItem(SALVA); } catch (e) {} ST = null; chiudi(); $('#gioco').hidden = true; $('#titolo').hidden = false; $('#tMenu').hidden = true; $('#scegli').hidden = false; UI.scena = 'titolo'; };
  $$('#avvio canvas').forEach(c => c.getContext('2d').drawImage(ritratto(c.dataset.r), 0, 0)); $('#carico').hidden = true; if (stato0 && stato0.v === 1 && MAPPE[stato0.mappa]) inizia(stato0); requestAnimationFrame(giro); window.PRONTO = true;
}
{ // se la pagina si aggiorna mentre si gioca, la partita riparte da dove stava
  const hot = window.claude && window.claude.hot, via = d => avvio(d && d.partita).catch(e => { console.error(e); $('#carico').textContent = 'Il Regno non si carica. Ricaricate la pagina.'; });
  if (hot && hot.snapshot) hot.snapshot(() => { salva(); return { partita: ST }; });
  if (hot && hot.ready) hot.ready(via); else via(hot && hot.data);
}
