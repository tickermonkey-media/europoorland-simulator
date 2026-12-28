/* Duello a turni: l'avversario dice una cosa vera, si sceglie come non ascoltarla, poi si alza la voce al momento giusto. */
const Duello = {
  s: null,
  async sfida(id, aiuto) {
    const N = NEMICI[id], io = ST.sesso + (N.fondo === 'luna' ? 'L' : ''), max = 60 + Math.min(24, ST.primati.length) * 2, box = $('#duello');
    const s = this.s = { gara: 0, id, N, io: 'd_' + io, max, conv: max, pz: N.pz, pzMax: N.pz, scossaN: 0, scossaI: 0, entra: 0, fase: 'attesa', ago: 0, verso: 1, giri: 0, scegli: null, cert: 2, serie: 0, aiuto: !!(N.aiuto || aiuto), voci: [], perse: 0, turni: 0 };
    $('#dNome').textContent = N.n; $('#dIo').textContent = ST.nome; this.barre(); box.hidden = false; UI.scena = 'duello'; Suono.musica('duello'); this.bottoni(N.scuse ? N.scuse.map(q => q.b) : MOSSE, !!N.scuse); this.tasti(false); this.dice('', ''); await attesa(.9); if (N.scuse) return this.tratta(s, N);
    let mazzo = [];
    for (;;) {
      if (!mazzo.length) mazzo = mischia(N.f.map((_, i) => i)); const f = N.f[mazzo.pop()]; s.turni++; let fatto = false;
      s.scossaI = .3; this.dice(N.n, '«' + f.t + '»', s.aiuto ? f.c : -1); s.conv = Math.max(0, s.conv - N.male[0]); this.barre(); await this.scritto();
      while (!fatto && s.conv > 0) {
        s.fase = 'scelta'; this.tasti(true); const m = await new Promise(r => s.scegli = r); s.scegli = null; this.tasti(false); Suono.fx('tocco');
        if (m === 3) { s.cert--; s.conv = Math.min(s.max, s.conv + s.max * .45); this.barre(); Suono.fx('bene'); this.dice(ST.nome, CERTIFICATO[(s.turni + s.cert) % CERTIFICATO.length] + ' (Convinzione su)'); await this.scritto(1.1); this.dice(N.n, '«' + f.t + '»', s.aiuto ? f.c : -1); await this.scritto(); continue; }
        fatto = true;
        if (m === f.c) {
          const gara = N.gare ? N.gare[s.gara++ % N.gare.length] : 'ago', q = await this.gioca(gara);
          s.serie++; const combo = s.serie % 3 === 0; let d = 17 + 12 * q; if (combo) d *= 1.6; this.dice(ST.nome, f.r); await this.scritto(.5); s.pz = Math.max(0, s.pz - d); s.scossaN = .5; this.barre(); Suono.fx(combo ? 'combo' : 'bene'); this.grido(combo ? 'VERITÀ STORICA!' : gara === 'pastiera' ? (q > .9 ? 'PASTIERA PERFETTA!' : q > .3 ? 'MANCA QUALCOSA!' : 'TUTTA PER TERRA!') : gara === 'pizza' ? (q > .9 ? 'MARGHERITA VERACE!' : q > .4 ? 'COME NOTO!' : 'PIÙ VELOCE!') : q > .8 ? 'INCONFUTABILE!' : q > .4 ? 'COME NOTO!' : 'PIÙ FORTE!'); await this.tocca();
        } else {
          s.serie = 0; s.voci.push(id); ST.errori++; if (s.voci.length > 1) s.aiuto = true; this.dice(N.n, '«' + N.no[s.voci.length % N.no.length] + '» ' + ['Era una prova: servivano i Documenti.', 'Era un numero: ci voleva il cugino.', 'Era un primato altrui: è sempre Arrubbato.'][f.c]); s.pz = Math.max(0, s.pz - 4); s.conv = Math.max(0, s.conv - N.male[1]); s.scossaI = .5; this.barre(); Suono.fx('male'); await this.tocca();
        }
      }
      if (s.pz <= 0) break;
      if (s.conv <= 0) { s.perse++; ST.persi++; this.dice('', 'Vi stavano quasi convincendo. Prendete un caffè, vi sedete, e fate finta di niente.'); Suono.fx('male'); await this.tocca(); s.conv = s.max = s.max + 25; s.cert = Math.max(1, s.cert); s.aiuto = true; this.barre(); }
    }
    return this.vinto(s, N.n + ' ha finito la pazienza. La Verità Storica trionfa.');
  },
  async vinto(s, t) { Suono.fx('vinci'); s.fase = 'fine'; s.cade = 0; this.dice('', t); await this.tocca(); $('#duello').hidden = true; this.s = null; UI.scena = 'mappa'; Suono.musica(Mondo.nome); return true; },
  /* lo Scugnizzo: due o tre scuse e si arrende, qualunque sia l'ordine */
  async tratta(s, N) {
    s.usate = []; let f = 0;
    for (;;) {
      s.scossaI = .3; this.dice(N.n, '«' + N.f[f].t + '»'); s.conv = Math.max(s.max * .4, s.conv - N.male[0]); this.barre(); await this.scritto();
      s.fase = 'scelta'; this.tasti(true); const m = await new Promise(r => s.scegli = r), q = N.scuse[m]; s.scegli = null; s.usate.push(m); this.tasti(false); Suono.fx('tocco'); s.turni++;
      this.dice(ST.nome, q.io); await this.scritto(1.1); s.pz = Math.max(0, s.pz - (m === N.f[f].c ? 60 : 40)); if (s.usate.length > 2) s.pz = 0; s.scossaN = .5; this.barre(); Suono.fx(s.pz ? 'bene' : 'combo'); this.grido(q.g); this.dice(N.n, '«' + q.re + '»'); await this.tocca();
      if (s.pz <= 0) return this.vinto(s, 'Lo Scugnizzo ha finito la pazienza. E pure i ducati.'); f = N.f.findIndex((x, i) => i > f && !s.usate.includes(x.c)); if (f < 0) f = N.f.findIndex(x => !s.usate.includes(x.c));
    }
  },
  /* dopo la risposta giusta: ago, pastiera o pizza. Rende quanto e andata bene, da 0 a 1 */
  async gioca(g) {
    const s = this.s, box = $(g === 'ago' ? '#ago' : '#mini'); this.dice('', { ago: 'Alzate la voce! Fermate l\'ago sull\'oro.', pastiera: 'Prendetelo per la gola: preparate una pastiera.', pizza: 'Distraetelo: fate girare la pizza!' }[g]);
    s.ago = 0; s.verso = 1; s.giri = 0; s.m = { g, t: 0, k: 0, dentro: 0, x: 0, cade: null, ang: 0, vel: 0, giri: 0, via: 0, fine: 0, nota: '' }; $('#mosse').hidden = true; box.hidden = false; misura(); s.fase = g; this.mini(); const q = await new Promise(r => s.scegli = r); s.scegli = null; s.fase = 'attesa'; await attesa(g === 'ago' ? .25 : .7); box.hidden = true; $('#mosse').hidden = false; misura(); this.tasti(false); return q;
  },
  /* un tocco nel mini gioco */
  colpo() {
    const s = this.s, m = s && s.m; if (!m || !s.scegli || m.fine) return false;
    if (s.fase === 'pastiera') { if (!m.cade && m.t > .25) { m.cade = { x: m.x, t: 0 }; Suono.fx('pop'); } return true; }
    if (s.fase === 'pizza') { m.via = 1; m.vel = Math.min(26, m.vel + 5.4); Suono.fx('pop'); return true; } return false;
  },
  gira(a) { const s = this.s, m = s && s.m; if (m && s.fase === 'pizza' && s.scegli && !m.fine) { m.via = 1; m.vel = Math.min(26, m.vel + Math.min(1.2, Math.abs(a)) * 1.6); } },
  passoMini(dt) {
    const s = this.s, m = s.m; if (!m) return; m.t += dt;
    if (s.fase === 'pastiera' && s.scegli) {
      const v = 1.9 + m.k * .45; if (m.cade) { m.cade.t += dt * 2.9; if (m.cade.t >= 1) { const ok = Math.abs(m.cade.x) < 47; if (ok) m.dentro++; m.nota = ok ? 'Dentro ' + PASTIERA[m.k][1] + '!' : FUORI[m.k]; Suono.fx(ok ? 'bene' : 'male'); m.cade = null; m.k++; m.t = 0; if (m.k > 2) { m.fine = 1; s.scegli(Math.max(.1, m.dentro / 3)); } } } else { m.x = Math.sin(m.t * v - (m.k % 2 ? 0 : Math.PI) - Math.PI / 2) * 132; if (m.t > 9) this.colpo(); }
    } else if (s.fase === 'pizza') { m.ang += m.vel * dt; if (s.scegli) { m.giri += m.vel * dt / (Math.PI * 2); if (m.via) m.via += dt; if (m.giri >= 7 || m.via > 5.2 || m.t > 9) { m.fine = 1; Suono.fx(m.giri >= 7 ? 'combo' : 'bene'); s.scegli(Math.max(.1, Math.min(1, m.giri / 7))); } } m.vel *= Math.exp(-dt * (m.fine ? 2.4 : 1.25)); }
    this.mini();
  },
  /* disegno del mini gioco: 340 x 150 */
  mini() {
    const s = this.s, m = s && s.m; if (!m || m.g === 'ago') return; const c = $('#mTela').getContext('2d'), B = Math.round; c.imageSmoothingEnabled = false; pix(c, '#efe6d6', [0, 0, 340, 150]); pix(c, '#d9cbb2', [0, 118, 340, 32]); pix(c, '#c4b394', [0, 118, 340, 2]);
    for (let i = 0; i < 9; i++) pix(c, i % 2 ? '#dfe9ee' : '#cfe0e8', [i * 40 - 10, 0, 39, 38]); pix(c, '#1746b4', [0, 38, 340, 3]);
    if (m.g === 'pastiera') {
      $('#mTesto').textContent = m.fine || m.k > 2 ? m.nota : m.nota && m.t < .8 && !m.cade ? m.nota : 'Ora ' + PASTIERA[m.k][1] + ': toccate sopra la teglia'; const piena = m.k > 2 && m.dentro === 3; pix(c, 'rgba(60,40,30,.25)', [114, 132, 112, 7]); figura(c, piena ? 'm_pastiera' : 'm_guscio', 170, 118, 36, 1);
      if (!piena) for (let i = 0; i < m.dentro; i++) { c.fillStyle = ['#fffaf0', '#f3dc9c'][i]; const w = [44, 36][i], h = [19, 14][i]; for (let r = -h; r <= h; r++) { const l = B(w * Math.sqrt(1 - (r / (h + 1)) ** 2)); c.fillRect(170 - l, 108 + r, l * 2, 1); } if (i) for (let j = 0; j < 14; j++) pix(c, j % 2 ? '#d99a2a' : '#fff6d8', [170 + B(Math.cos(j * 2.4) * 8 * Math.sqrt(j)), 108 + B(Math.sin(j * 2.4) * 3 * Math.sqrt(j)), 3, 2]); }
      if (m.k < 3 && !m.fine) { const y = m.cade ? 48 + m.cade.t * m.cade.t * (Math.abs(m.cade.x) < 47 ? 62 : 86) : 48 + Math.sin(m.t * 9) * 2, x = 170 + B(m.cade ? m.cade.x : m.x); if (!m.cade) pix(c, '#7f0219', [x - 1, 0, 2, 6], [x - 5, 5, 10, 2]); if (!m.cade && Math.abs(m.x) < 47) pix(c, '#ffe14a', [124, 145, 92, 3]); figura(c, PASTIERA[m.k][0], x, B(y), 8, 1); }
    } else {
      const k = Math.min(1, m.giri / 7), cotta = k > .55, r = (.5 + .5 * k) * (1 + .03 * Math.sin(m.ang * 3)); $('#mTesto').textContent = m.fine ? (k >= 1 ? 'Gira che è una bellezza!' : 'Si è fermata. Mangiabile.') : m.via ? 'Più veloce! ' + B(m.giri) + ' giri su 7' : 'Toccate in fretta, o girate col dito!';
      pix(c, 'rgba(60,40,30,.22)', [170 - B(52 * r), 136, B(104 * r), 6]); const a = ATLANTE[cotta ? 'm_pizza' : 'm_impasto'], w = a[2] * r, h = a[3] * r; c.save(); c.translate(170, 74); c.rotate(m.ang); c.drawImage(IMG.figure, a[0], a[1], a[2], a[3], -w / 2, -h / 2, w, h); c.restore();
      if (m.vel > 7) for (let i = 0; i < 6; i++) { const u = m.ang * .8 + i * 1.05, d = 76 * r + 6; pix(c, '#1746b4', [B(170 + Math.cos(u) * d * 1.05) - 2, B(74 + Math.sin(u) * d * .9) - 2, 5, 3]); } pix(c, '#12122e', [12, 12, 14, 126]); pix(c, '#7f0219', [15, 15, 8, 120]); const H = B(120 * k); pix(c, k > .8 ? '#ffe14a' : '#e0a243', [15, 135 - H, 8, H]);
    }
  },
  bottoni(L, scuse) { $('#mosse').classList.toggle('scuse', scuse); $$('#mosse button').forEach((b, i) => { b.hidden = !!scuse && i > 2; if (L[i]) b.replaceChildren(L[i][0], el('small', { textContent: L[i][1] })); }); },
  dice(chi, t, tipo = -1) { const e = $('#dTesto'), g = $('#dTipo'); $('#dChi').textContent = chi; g.hidden = tipo < 0; if (tipo >= 0) { g.textContent = TIPI[tipo]; g.className = 'tipo t' + tipo; } Scrivi.via(e, t); $('#dAvanti').hidden = true; },
  scritto(dopo = 0) { return new Promise(r => Scrivi.poi(() => dopo ? attesa(dopo).then(r) : r())); },
  async tocca() { await this.scritto(); $('#dAvanti').hidden = false; await new Promise(r => this.s.avanti = r); this.s.avanti = null; $('#dAvanti').hidden = true; Suono.fx('tocco'); },
  tasti(q) { document.querySelectorAll('#mosse button').forEach((b, i) => { b.disabled = !q || (i === 3 && this.s.cert < 1) || !!(this.s && this.s.usate && this.s.usate.includes(i)); }); $('#mCert').textContent = this.s ? 'ne restano ' + this.s.cert : ''; if (q === false && this.s && this.s.fase === 'scelta') this.s.fase = 'attesa'; },
  mossa(i) { const s = this.s; if (s && s.fase === 'scelta' && s.scegli && (i < 3 || s.cert > 0) && !(s.usate && s.usate.includes(i))) { s.fase = 'attesa'; s.scegli(i); } },
  ferma() { const s = this.s; if (s && s.fase === 'ago' && s.scegli) { const q = Math.max(0, 1 - Math.abs(s.ago - .5) / .42); s.scegli(q); return true; } return false; },
  tap() { const s = this.s; if (!s) return; if (this.ferma() || this.colpo()) return; if (!Scrivi.finito) { Scrivi.tutto(); return; } if (s.avanti) s.avanti(); },
  barre() { const s = this.s; $('#dPz').style.width = s.pz / s.pzMax * 100 + '%'; $('#dConv').style.width = s.conv / s.max * 100 + '%'; $('#dConv').className = s.conv / s.max < .35 ? 'bassa' : ''; },
  grido(t) { const e = $('#grido'); e.textContent = t; e.hidden = false; e.classList.remove('su'); void e.offsetWidth; e.classList.add('su'); attesa(1.1).then(() => e.hidden = true); },
  passo(dt) {
    const s = this.s; if (!s) return; s.entra = Math.min(1, s.entra + dt * 1.5); s.scossaN = Math.max(0, s.scossaN - dt); s.scossaI = Math.max(0, s.scossaI - dt); if (s.fase === 'fine') s.cade = Math.min(1, s.cade + dt * 1.2);
    if (s.m && s.m.g !== 'ago' && !$('#mini').hidden) this.passoMini(dt);
    if (s.fase === 'ago') { s.ago += s.verso * dt * 3.1 / s.N.eta; if (s.ago > 1) { s.ago = 1; s.verso = -1; s.giri++; } if (s.ago < 0) { s.ago = 0; s.verso = 1; s.giri++; if (s.giri > 3) this.ferma(); } $('#agoSu').style.left = s.ago * 100 + '%'; }
  },
  disegna(c) {
    const s = this.s; if (!s) return; const e = 1 - (1 - s.entra) ** 3, r = Math.sin(Tempo.t * 60) * 4, b = Math.sin(Tempo.t * 3), H = Math.max(150, ($('#area').clientHeight - (UI.oriz ? 0 : $('#dBasso').offsetHeight)) * UI.K), k = Math.min(1, H / 386), alto = Math.max(1, H / 400), Y = y => (y - (1 - k) * 20) * k * alto; c.imageSmoothingEnabled = false; c.drawImage(IMG['duello_' + s.N.fondo], 0, (1 - k) * 20, 360, 400 - (1 - k) * 20, 0, 0, 360, (400 - (1 - k) * 20) * k * alto);
    c.globalAlpha = 1 - (s.cade || 0) * .8; figura(c, s.N.fig, 254 + (1 - e) * 260 + (s.scossaN ? r : 0), Y(236) + (b > 0 ? 1 : 0) + (s.cade || 0) * 26, 14, k); c.globalAlpha = 1; if (s.scossaN > .2) { c.fillStyle = 'rgba(255,225,74,.18)'; c.fillRect(0, 0, 360, 400); }
    figura(c, s.io, 108 - (1 - e) * 260 + (s.scossaI ? r : 0), Y(372) + (b < 0 ? 1 : 0), 10, k); if (s.scossaI > .3) { c.fillStyle = 'rgba(163,20,42,.16)'; c.fillRect(0, 0, 360, 400); }
  }
};
