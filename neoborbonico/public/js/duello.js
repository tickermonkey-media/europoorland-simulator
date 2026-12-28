/* Duello a turni: l'avversario dice una cosa vera, si sceglie come non ascoltarla, poi si alza la voce al momento giusto. */
const Duello = {
  s: null,
  async sfida(id, aiuto) {
    const N = NEMICI[id], io = ST.sesso + (N.fondo === 'luna' ? 'L' : ''), max = 60 + Math.min(24, ST.primati.length) * 2, box = $('#duello');
    const s = this.s = { id, N, io: 'd_' + io, max, conv: max, pz: N.pz, pzMax: N.pz, scossaN: 0, scossaI: 0, entra: 0, fase: 'attesa', ago: 0, verso: 1, giri: 0, scegli: null, cert: 2, serie: 0, aiuto: !!(N.aiuto || aiuto), voci: [], perse: 0, turni: 0 };
    $('#dNome').textContent = N.n; $('#dIo').textContent = ST.nome; this.barre(); box.hidden = false; UI.scena = 'duello'; Suono.musica('duello'); this.tasti(false); this.dice('', ''); await attesa(.9);
    let mazzo = [];
    for (;;) {
      if (!mazzo.length) mazzo = mischia(N.f.map((_, i) => i)); const f = N.f[mazzo.pop()]; s.turni++; let fatto = false;
      s.scossaI = .3; this.dice(N.n, '«' + f.t + '»', s.aiuto ? f.c : -1); s.conv = Math.max(0, s.conv - N.male[0]); this.barre(); await this.scritto();
      while (!fatto && s.conv > 0) {
        s.fase = 'scelta'; this.tasti(true); const m = await new Promise(r => s.scegli = r); s.scegli = null; this.tasti(false); Suono.fx('tocco');
        if (m === 3) { s.cert--; s.conv = Math.min(s.max, s.conv + s.max * .45); this.barre(); Suono.fx('bene'); this.dice(ST.nome, CERTIFICATO[(s.turni + s.cert) % CERTIFICATO.length] + ' (Convinzione su)'); await this.scritto(1.1); this.dice(N.n, '«' + f.t + '»', s.aiuto ? f.c : -1); await this.scritto(); continue; }
        fatto = true;
        if (m === f.c) {
          this.dice('', 'Alzate la voce! Fermate l\'ago sull\'oro.'); s.fase = 'ago'; s.ago = 0; s.verso = 1; s.giri = 0; $('#ago').hidden = false; $('#mosse').hidden = true; const q = await new Promise(r => s.scegli = r); s.scegli = null; s.fase = 'attesa'; await attesa(.25); $('#ago').hidden = true; $('#mosse').hidden = false; this.tasti(false);
          s.serie++; const combo = s.serie % 3 === 0; let d = 17 + 12 * q; if (combo) d *= 1.6; this.dice(ST.nome, f.r); await this.scritto(.5); s.pz = Math.max(0, s.pz - d); s.scossaN = .5; this.barre(); Suono.fx(combo ? 'combo' : 'bene'); this.grido(combo ? 'VERITÀ STORICA!' : q > .8 ? 'INCONFUTABILE!' : q > .4 ? 'COME NOTO!' : 'PIÙ FORTE!'); await this.tocca();
        } else {
          s.serie = 0; s.voci.push(id); ST.errori++; if (s.voci.length > 1) s.aiuto = true; this.dice(N.n, '«' + N.no[s.voci.length % N.no.length] + '» ' + ['Era una prova: servivano i Documenti.', 'Era un numero: ci voleva il cugino.', 'Era un primato altrui: è sempre Arrubbato.'][f.c]); s.pz = Math.max(0, s.pz - 4); s.conv = Math.max(0, s.conv - N.male[1]); s.scossaI = .5; this.barre(); Suono.fx('male'); await this.tocca();
        }
      }
      if (s.pz <= 0) break;
      if (s.conv <= 0) { s.perse++; ST.persi++; this.dice('', 'Vi stavano quasi convincendo. Prendete un caffè, vi sedete, e fate finta di niente.'); Suono.fx('male'); await this.tocca(); s.conv = s.max = s.max + 25; s.cert = Math.max(1, s.cert); s.aiuto = true; this.barre(); }
    }
    Suono.fx('vinci'); s.fase = 'fine'; s.cade = 0; this.dice('', N.n + ' ha finito la pazienza. La Verità Storica trionfa.'); await this.tocca(); box.hidden = true; this.s = null; UI.scena = 'mappa'; Suono.musica(Mondo.nome); return true;
  },
  dice(chi, t, tipo = -1) { const e = $('#dTesto'), g = $('#dTipo'); $('#dChi').textContent = chi; g.hidden = tipo < 0; if (tipo >= 0) { g.textContent = TIPI[tipo]; g.className = 'tipo t' + tipo; } Scrivi.via(e, t); $('#dAvanti').hidden = true; },
  scritto(dopo = 0) { return new Promise(r => Scrivi.poi(() => dopo ? attesa(dopo).then(r) : r())); },
  async tocca() { await this.scritto(); $('#dAvanti').hidden = false; await new Promise(r => this.s.avanti = r); this.s.avanti = null; $('#dAvanti').hidden = true; Suono.fx('tocco'); },
  tasti(q) { document.querySelectorAll('#mosse button').forEach((b, i) => { b.disabled = !q || (i === 3 && this.s.cert < 1); }); $('#mCert').textContent = this.s ? 'ne restano ' + this.s.cert : ''; if (q === false && this.s && this.s.fase === 'scelta') this.s.fase = 'attesa'; },
  mossa(i) { const s = this.s; if (s && s.fase === 'scelta' && s.scegli && (i < 3 || s.cert > 0)) { s.fase = 'attesa'; s.scegli(i); } },
  ferma() { const s = this.s; if (s && s.fase === 'ago' && s.scegli) { const q = Math.max(0, 1 - Math.abs(s.ago - .5) / .42); s.scegli(q); return true; } return false; },
  tap() { const s = this.s; if (!s) return; if (this.ferma()) return; if (!Scrivi.finito) { Scrivi.tutto(); return; } if (s.avanti) s.avanti(); },
  barre() { const s = this.s; $('#dPz').style.width = s.pz / s.pzMax * 100 + '%'; $('#dConv').style.width = s.conv / s.max * 100 + '%'; $('#dConv').className = s.conv / s.max < .35 ? 'bassa' : ''; },
  grido(t) { const e = $('#grido'); e.textContent = t; e.hidden = false; e.classList.remove('su'); void e.offsetWidth; e.classList.add('su'); attesa(1.1).then(() => e.hidden = true); },
  passo(dt) {
    const s = this.s; if (!s) return; s.entra = Math.min(1, s.entra + dt * 1.5); s.scossaN = Math.max(0, s.scossaN - dt); s.scossaI = Math.max(0, s.scossaI - dt); if (s.fase === 'fine') s.cade = Math.min(1, s.cade + dt * 1.2);
    if (s.fase === 'ago') { s.ago += s.verso * dt * 3.1 / s.N.eta; if (s.ago > 1) { s.ago = 1; s.verso = -1; s.giri++; } if (s.ago < 0) { s.ago = 0; s.verso = 1; s.giri++; if (s.giri > 3) this.ferma(); } $('#agoSu').style.left = s.ago * 100 + '%'; }
  },
  disegna(c) {
    const s = this.s; if (!s) return; const e = 1 - (1 - s.entra) ** 3, r = Math.sin(Tempo.t * 60) * 4, b = Math.sin(Tempo.t * 3), H = Math.max(150, ($('#area').clientHeight - (UI.oriz ? 0 : $('#dBasso').offsetHeight)) * UI.K), k = Math.min(1, H / 386), alto = Math.max(1, H / 400), Y = y => (y - (1 - k) * 20) * k * alto; c.imageSmoothingEnabled = false; c.drawImage(IMG['duello_' + s.N.fondo], 0, (1 - k) * 20, 360, 400 - (1 - k) * 20, 0, 0, 360, (400 - (1 - k) * 20) * k * alto);
    c.globalAlpha = 1 - (s.cade || 0) * .8; figura(c, s.N.fig, 254 + (1 - e) * 260 + (s.scossaN ? r : 0), Y(236) + (b > 0 ? 1 : 0) + (s.cade || 0) * 26, 14, k); c.globalAlpha = 1; if (s.scossaN > .2) { c.fillStyle = 'rgba(255,225,74,.18)'; c.fillRect(0, 0, 360, 400); }
    figura(c, s.io, 108 - (1 - e) * 260 + (s.scossaI ? r : 0), Y(372) + (b < 0 ? 1 : 0), 10, k); if (s.scossaI > .3) { c.fillStyle = 'rgba(163,20,42,.16)'; c.fillRect(0, 0, 360, 400); }
  }
};
