/* Mappa, figure, camminata. Una unita di mappa vale 17 pixel in largo e 11,375 in alto. */
const PX = 17, PY = .66913 * 17;
const Tempo = { t: 0, coda: [], avanza(dt) { this.t += dt; if (this.coda.length) { const ora = this.coda.filter(q => q[0] <= this.t); if (ora.length) { this.coda = this.coda.filter(q => q[0] > this.t); ora.forEach(q => q[1]()); } } } };
const attesa = s => new Promise(r => Tempo.coda.push([Tempo.t + s, r]));
const IMG = {};
const carica = (n, src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { IMG[n] = i; ok(); }; i.onerror = () => no(new Error('Immagine non trovata: ' + src)); i.src = src; });
const tela = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
/* disegna una figura coi piedi in x, y */
function figura(c, n, x, y, piede = 12, k = 1) { const a = ATLANTE[n]; if (!a) return; c.drawImage(IMG.figure, a[0], a[1], a[2], a[3], Math.round(x - a[6] / 2 * k + a[4] * k), Math.round(y - (a[7] - piede) * k + a[5] * k), a[2] * k, a[3] * k); }
function ritratto(n) { const c = tela(64, 64), a = ATLANTE['r_' + n], x = c.getContext('2d'); if (a) x.drawImage(IMG.figure, a[0], a[1], a[2], a[3], a[4], a[5], a[2], a[3]); return c; }

const Mondo = {
  nome: '', M: null, gente: [], G: { x: 0, z: 0, dir: 'giu', mov: 0, fase: 0, via: null, salto: 0 }, cam: { x: 0, y: 0 }, sagome: {}, W: 360, H: 560,
  prepara() { // ritaglia dalla mappa le sagome che possono coprire i personaggi
    for (const n in MAPPE) {
      const M = MAPPE[n], c = tela(M.w, M.h), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(IMG[n + '_id'], 0, 0); const d = x.getImageData(0, 0, M.w, M.h).data, id = new Uint8Array(M.w * M.h), box = {};
      for (let i = 0; i < id.length; i++) { const k = id[i] = Math.round(d[i * 4] / 2); if (!k) continue; const px = i % M.w, py = i / M.w | 0, b = box[k] || (box[k] = [px, py, px, py]); if (px < b[0]) b[0] = px; if (px > b[2]) b[2] = px; if (py > b[3]) b[3] = py; }
      M.id = id; x.clearRect(0, 0, M.w, M.h); x.drawImage(IMG[n], 0, 0); M.sag = [];
      for (const [k, , z, key] of M.oggetti) { const b = box[k]; if (!b) continue; const w = b[2] - b[0] + 1, h = b[3] - b[1] + 1, q = tela(w, h), y = q.getContext('2d'), im = x.getImageData(b[0], b[1], w, h); for (let r = 0; r < h; r++) for (let s = 0; s < w; s++) if (id[(b[1] + r) * M.w + b[0] + s] !== k) im.data[(r * w + s) * 4 + 3] = 0; y.putImageData(im, 0, 0); M.sag.push({ q, x: b[0], y: b[1], z, w, h, key }); }
      c.width = 1;
    }
  },
  vai(n, x, z) { this.nome = n; this.M = MAPPE[n]; Object.assign(this.G, { x, z, via: null, mov: 0 }); this.camera(1); },
  cella(x, z) { const c = x * 2 | 0, r = z * 2 | 0; return r >= 0 && c >= 0 && r < this.M.gh && c < this.M.gw && this.M.griglia[r][c] === '1'; },
  /* le persone non fanno mai da tappo: ci si passa accanto */
  libero(x, z) { if (!this.cella(x, z)) return false; return true; },
  piuVicina(x, z) { if (this.libero(x, z)) return [x, z]; let m = null, d = 1e9; for (let r = Math.max(0, (z - 7) * 2 | 0); r < Math.min(this.M.gh, (z + 7) * 2); r++) for (let c = Math.max(0, (x - 7) * 2 | 0); c < Math.min(this.M.gw, (x + 7) * 2); c++) { const a = c / 2 + .25, b = r / 2 + .25, e = (a - x) ** 2 + (b - z) ** 2; if (e < d && this.libero(a, b)) { d = e; m = [a, b]; } } return m; },
  strada(...a) { let v = this.cerca(...a); if (!v) { const g = this.gente; this.gente = []; v = this.cerca(...a); this.gente = g; this.passa = Tempo.t + 6; } return v; }, // se la gente fa da tappo, la si attraversa
  cerca(x0, z0, x1, z1) { // la via piu corta sulla griglia
    const M = this.M, f = this.piuVicina(x1, z1); if (!f) return null; const s = this.libero(x0, z0) ? [x0, z0] : this.piuVicina(x0, z0); if (!s) return null;
    const W = M.gw, A = (f[1] * 2 | 0) * W + (f[0] * 2 | 0), S = (s[1] * 2 | 0) * W + (s[0] * 2 | 0), g = new Float32Array(W * M.gh).fill(1e9), da = new Int32Array(W * M.gh).fill(-1), ok = new Int8Array(W * M.gh), H = []; const hx = A % W, hy = A / W | 0;
    const lib = i => { if (!ok[i]) ok[i] = this.libero((i % W) / 2 + .25, (i / W | 0) / 2 + .25) ? 1 : 2; return ok[i] === 1; }, su = (i, p) => { let k = H.push([p, i]) - 1; while (k) { const q = k - 1 >> 1; if (H[q][0] <= H[k][0]) break; [H[q], H[k]] = [H[k], H[q]]; k = q; } }, giu = () => { const t = H[0], u = H.pop(); if (H.length) { H[0] = u; let k = 0; for (;;) { let l = k * 2 + 1; if (l >= H.length) break; if (l + 1 < H.length && H[l + 1][0] < H[l][0]) l++; if (H[k][0] <= H[l][0]) break; [H[k], H[l]] = [H[l], H[k]]; k = l; } } return t; };
    g[S] = 0; ok[S] = 1; su(S, 0);
    while (H.length) { const [, i] = giu(); if (i === A) break; if (ok[i] === 3) continue; const x = i % W, y = i / W | 0; for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b) continue; const X = x + a, Y = y + b; if (X < 0 || Y < 0 || X >= W || Y >= M.gh) continue; const j = Y * W + X; if (!lib(j)) continue; if (a && b && !(lib(y * W + X) && lib(Y * W + x))) continue; const n = g[i] + (a && b ? 1.414 : 1); if (n < g[j] - 1e-4) { g[j] = n; da[j] = i; const dx = Math.abs(X - hx), dy = Math.abs(Y - hy); su(j, n + Math.max(dx, dy) + .414 * Math.min(dx, dy)); } } }
    if (A !== S && da[A] < 0) return null; const v = []; for (let i = A; i !== S && i >= 0; i = da[i]) v.push([(i % W) / 2 + .25, (i / W | 0) / 2 + .25]); v.reverse(); v.push(f);
    const o = []; let p = [s[0], s[1]], i = 0; while (i < v.length) { let j = Math.min(v.length - 1, i + 40); while (j > i && !this.dritto(p, v[j])) j--; o.push(v[j]); p = v[j]; i = j + 1; } return o;
  },
  dritto(a, b) { const n = Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .2); for (let i = 1; i <= n; i++) if (!this.libero(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; },
  muovi(dt, vx, vz) { // vx, vz tra meno uno e uno, oppure la via decisa col tocco
    const G = this.G, V = this.nome === 'luna' ? 8.8 : 11.6; let dx = vx, dz = vz; const l = Math.hypot(dx, dz);
    if (l > .15) { G.via = null; if (l > 1) { dx /= l; dz /= l; } } else if (G.via && G.via.length) { const [x, z] = G.via[0], a = x - G.x, b = z - G.z, d = Math.hypot(a, b); if (d < V * dt + .02) { G.x = x; G.z = z; G.via.shift(); if (!G.via.length) { G.via = null; G.mov = 0; G.arrivo && G.arrivo(); } return; } dx = a / d; dz = b / d; } else { G.mov = 0; G.salto = 0; return; }
    const s = V * dt, X = G.x + dx * s, Z = G.z + dz * s, inc = !this.libero(G.x, G.z); let fatto = false;
    if (inc || this.libero(X, Z)) { G.x = X; G.z = Z; fatto = true; } else for (const k of [.35, -.35, .7, -.7, 1.05, -1.05, 1.35, -1.35]) { // contro uno spigolo si scivola di lato, senza fermarsi
      const a = Math.cos(k), b = Math.sin(k), q = Math.max(.45, a), x = G.x + (dx * a - dz * b) * s * q, z = G.z + (dx * b + dz * a) * s * q; if (this.libero(x, z)) { G.x = x; G.z = z; fatto = true; break; } }
    if (!fatto && G.via) { const m = G.via[G.via.length - 1], v = Tempo.t > (G.riprova || 0) ? this.strada(G.x, G.z, m[0], m[1]) : null; G.riprova = Tempo.t + .5; G.via = v; if (!v) G.mov = 0; return; } if (inc && !this.cella(G.x, G.z)) { const p = this.piuVicina(G.x, G.z); if (p) { G.x = p[0]; G.z = p[1]; } }
    G.dir = Math.abs(dx) > Math.abs(dz) * .9 ? (dx > 0 ? 'dx' : 'sx') : dz > 0 ? 'giu' : 'su'; G.mov = 1; const f = G.fase; G.fase += dt * (this.nome === 'luna' ? 5.5 : 9); if ((f | 0) % 4 === 0 && (G.fase | 0) % 4 === 1) Suono.fx('passo'); G.salto = this.nome === 'luna' ? Math.abs(Math.sin(G.fase * Math.PI / 2)) * 7 : 0;
  },
  camera(subito, dt = 0) { const M = this.M, G = this.G, c = (v, V, L) => V >= L ? (L - V) / 2 : Math.max(0, Math.min(L - V, v)); const x = c(G.x * PX - this.W / 2, this.W, M.w), y = c(G.z * PY - 26 - this.H * .5, this.H, M.h), k = subito ? 1 : 1 - Math.exp(-dt * 9); this.cam.x += (x - this.cam.x) * k; this.cam.y += (y - this.cam.y) * k; },
  disegna(c, figuraG, extra) {
    const M = this.M, cx = Math.round(this.cam.x), cy = Math.round(this.cam.y), W = this.W, H = this.H; c.imageSmoothingEnabled = false; c.fillStyle = this.nome === 'luna' ? '#0b1036' : '#9c7f78'; c.fillRect(0, 0, W, H); c.drawImage(IMG[this.nome], -cx, -cy);
    const L = []; for (const s of M.sag) if (s.x < cx + W && s.x + s.w > cx && s.y < cy + H && s.y + s.h > cy) L.push([s.z, s]);
    for (const p of this.gente) if (!p.nascosto) L.push([p.z, null, p]); L.push([this.G.z + .01, null, this.G]); L.sort((a, b) => a[0] - b[0]);
    // le chiome degli alberi diventano trasparenti davanti a chi gioca
    for (const [, s, p] of L) { if (s) { if (s.key === 'verde') { const g = this.G, X = g.x * PX - s.x, Y = g.z * PY - s.y; if (X > -8 && X < s.w + 8 && Y > 4 && Y - 46 < s.h) c.globalAlpha = .38; } c.drawImage(s.q, s.x - cx, s.y - cy); c.globalAlpha = 1; continue; }
      const x = Math.round(p.x * PX) - cx, y = Math.round(p.z * PY) - cy; if (x < -60 || y < -10 || x > W + 60 || y > H + 80) continue;
      if (p.disegna) { p.disegna(c, x, y); continue; } c.fillStyle = 'rgba(28,18,40,.32)'; const o = p.largo || 13; for (let r = -4; r < 4; r++) { const w = Math.round(o * Math.sqrt(1 - ((r + .5) / 4) ** 2)); c.fillRect(x - w, y + r, w * 2, 1); }
      figura(c, p === this.G ? figuraG : p.fig + '_' + ((Tempo.t * 1.6 + (p.sfasa || 0)) % 1 < .5 ? 0 : 1), x, y - (p === this.G ? Math.round(p.salto) : p.via ? Math.abs(Math.sin(Tempo.t * 11)) * 3 | 0 : 0)); }
    extra && extra(c, cx, cy);
  }
};
