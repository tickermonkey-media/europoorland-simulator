/* Garibaldi prova a sbarcare: si toccano le barche giuste prima che arrivino al molo. */
const Golfo = {
  s: null, POSTI: [[66, 236], [180, 222], [294, 236], [66, 330], [180, 316], [294, 330], [66, 424], [180, 410], [294, 424]],
  async gioca(aiuto) {
    const s = this.s = { mille: aiuto ? Math.min(800, this.resta + 100) : 1000, sbarchi: 0, max: 6 + aiuto * 4, barche: [], tiri: [], t: 0, prox: .7, presi: 0, colpi: 0, fine: null, ciro: 0, via: 0, lento: 1 + aiuto * .4 }; UI.scena = 'golfo'; $('#golfo').hidden = false; $('#gAvviso').textContent = 'Tirate la mozzarella a Garibaldi!'; this.conta(); Suono.musica('duello');
    const r = await new Promise(k => s.fine = k); this.resta = s.mille; await attesa(1); $('#golfo').hidden = true; this.s = null; UI.scena = 'mappa'; Suono.musica(Mondo.nome); return r;
  },
  conta() { const s = this.s; $('#gMille').textContent = s.mille; $('#gSb').textContent = s.sbarchi + ' su ' + s.max; $('#gBarra').style.width = s.mille / 10 + '%'; },
  tocca(x, y) { // coordinate della scena, 360 di larghezza
    const s = this.s; if (!s || s.chiuso) return; let m = null; for (const b of s.barche) if (b.st === 0 && Math.abs(x - b.x) < 56 && y > b.y - 92 && y < b.y + 22 && (!m || b.y > m.y)) m = b; s.tiri.push({ x0: 180, y0: 520, x: m ? m.x : x, y: m ? m.y - 40 : y, t: 0, b: m }); if (m) m.st = 1; else Suono.fx('tocco');
  },
  colpito(b) {
    const s = this.s; b.t = 0; b.st = 2; Suono.fx('splash'); if (b.ciro) { s.ciro++; $('#gAvviso').textContent = 'Era Ciro \'O Piscatore! Cinquanta garibaldini ne approfittano.'; s.mille = Math.min(1000, s.mille + 50); Suono.fx('male'); }
    else { s.presi++; s.mille = Math.max(0, s.mille - 50); $('#gAvviso').textContent = ['Colpito! Altri cinquanta tornano a Genova.', 'Mozzarella a segno. Era pure fresca.', 'Se la mangiano e se ne vanno.', 'Una camicia rossa è diventata bianca.'][s.presi % 4]; }
    this.conta(); if (s.mille <= 0) this.chiudi(true);
  },
  chiudi(v) { const s = this.s; if (s.chiuso) return; s.chiuso = 1; Suono.fx(v ? 'vinci' : 'male'); $('#gAvviso').textContent = v ? 'Ritirata! Garibaldi non è mai sbarcato.' : 'Sono sbarcati in troppi!'; s.fine(v); },
  passo(dt) {
    const s = this.s; if (!s) return; s.t += dt; for (const q of s.tiri) { q.t += dt * 4.6; if (q.t >= 1 && !q.f) { q.f = 1; if (q.b) this.colpito(q.b); } } s.tiri = s.tiri.filter(q => q.t < 1);
    for (const b of s.barche) { b.t += dt; if (b.st === 0 && b.t > b.vita) { b.st = 3; b.t = 0; if (!b.ciro && !s.chiuso) { s.sbarchi++; $('#gAvviso').textContent = 'Uno è passato! Chiede dove si mangia.'; Suono.fx('male'); this.conta(); if (s.sbarchi >= s.max) this.chiudi(false); } } }
    s.barche = s.barche.filter(b => b.st < 2 || b.t < (b.st === 2 ? .7 : .35)); if (s.chiuso) return; s.prox -= dt;
    if (s.prox <= 0) { const k = 1 - s.mille / 1000, liberi = this.POSTI.filter(p => !s.barche.some(b => b.x === p[0] && b.y === p[1])); if (liberi.length && s.barche.length < 2 + k * 2.4) { const p = liberi[Math.random() * liberi.length | 0]; s.barche.push({ x: p[0], y: p[1], t: 0, st: 0, ciro: s.presi > 2 && Math.random() < .2, vita: (2.35 - k * .75) * s.lento }); if (s.barche.length === 1 && s.t < 2) Suono.fx('allarme'); else Suono.fx('pop'); } s.prox = (1.05 - k * .42) * s.lento * (.8 + Math.random() * .4); }
  },
  disegna(c) {
    const s = this.s; if (!s) return; c.imageSmoothingEnabled = false; c.drawImage(IMG.golfo, 0, 0); for (const b of [...s.barche].sort((a, q) => a.y - q.y)) { const e = b.st === 0 || b.st === 1 ? Math.min(1, b.t * 5) : b.st === 2 ? 1 - Math.max(0, b.t - .45) * 4 : 1 - b.t / .35, on = Math.round(Math.sin(Tempo.t * 4 + b.x) * 2), h = Math.round((1 - e) * 96); c.save(); c.beginPath(); c.rect(0, 0, 360, b.y + 6); c.clip(); figura(c, b.ciro ? 'b_pescatore' : b.st === 2 ? 'b_garibaldi2' : 'b_garibaldi', b.x, b.y + on + h + (b.st === 3 ? 0 : 0)); c.restore(); c.fillStyle = '#9fd0e4'; const l = 38 + (Tempo.t * 6 + b.x) % 6 | 0; if (e > .2) { c.fillRect(b.x - l, b.y + 4, l * 2, 2); c.fillRect(b.x - l + 12, b.y + 9, l * 2 - 24, 2); } }
    for (const q of s.tiri) { const t = q.t, x = q.x0 + (q.x - q.x0) * t, y = q.y0 + (q.y - q.y0) * t - Math.sin(t * Math.PI) * 60; figura(c, 'mozz', x, y + 8, 4, t < .5 ? 2 : 1.5); }
  }
};
