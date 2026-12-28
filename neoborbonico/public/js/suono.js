/* Musica e rumori fatti sul momento. Le melodie sono originali. */
const Suono = (() => {
  let ac, master, mus, on = true, brano = '', passo = 0, prossimo = 0, timer = 0;
  try { on = localStorage.getItem('neoborbonico.suono') !== 'no'; } catch (e) {}
  const HZ = n => 440 * Math.pow(2, (n - 69) / 12);
  /* ogni brano: durata del passo in secondi, melodia, basso, tamburello. 0 e pausa */
  const B = {
    napoli: { d: .135, v: .05, m: [76, 0, 76, 77, 76, 74, 72, 0, 72, 74, 72, 71, 69, 0, 71, 72, 0, 74, 76, 0, 0, 76, 0, 0, 77, 0, 77, 79, 77, 76, 74, 0, 74, 76, 74, 72, 71, 0, 72, 74, 0, 71, 69, 0, 0, 69, 0, 0, 81, 0, 81, 79, 0, 77, 76, 0, 77, 79, 0, 76, 77, 0, 77, 76, 0, 74, 72, 0, 74, 76, 0, 0, 74, 76, 77, 76, 74, 72, 71, 72, 74, 72, 71, 69, 68, 0, 71, 76, 0, 71, 69, 0, 0, 69, 0, 0],
      b: [45, 52, 52, 45, 52, 52, 45, 52, 52, 40, 52, 52, 50, 57, 57, 50, 57, 57, 40, 52, 56, 45, 52, 52, 45, 52, 57, 48, 52, 55, 50, 53, 57, 48, 52, 55, 50, 53, 57, 45, 52, 57, 40, 52, 56, 45, 52, 45], t: [2, 0, 1, 2, 1, 1] },
    luna: { d: .2, v: .042, m: [72, 0, 0, 79, 0, 0, 76, 0, 0, 0, 0, 0, 74, 0, 0, 81, 0, 0, 77, 0, 0, 0, 0, 0, 72, 0, 0, 76, 0, 0, 79, 0, 0, 84, 0, 0, 83, 0, 0, 79, 0, 0, 74, 0, 0, 0, 0, 0],
      b: [48, 55, 60, 48, 55, 60, 45, 52, 60, 45, 52, 60, 41, 53, 57, 41, 53, 57, 43, 50, 59, 43, 50, 59], t: [1, 0, 0, 0, 0, 0] },
    duello: { d: .11, v: .05, m: [69, 0, 69, 72, 0, 72, 76, 0, 76, 75, 0, 76, 77, 0, 76, 74, 0, 72, 71, 0, 68, 64, 0, 0, 69, 0, 69, 72, 0, 72, 77, 0, 77, 76, 0, 77, 79, 0, 77, 76, 0, 74, 72, 0, 71, 69, 0, 0],
      b: [45, 45, 57, 45, 45, 57, 45, 45, 57, 40, 40, 52, 50, 50, 57, 40, 40, 52, 40, 40, 56, 45, 45, 57], t: [2, 1, 1, 2, 1, 1] }
  };
  const tono = (f, t, d, tipo = 'square', v = .1, f2, dove) => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(dove || master); o.start(t); o.stop(t + d + .02); };
  let bianco; const soffio = (t, d, f, v = .2, q = .8, dove) => { if (!bianco) { bianco = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const x = bianco.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; } const n = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); n.buffer = bianco; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(b).connect(g).connect(dove || master); n.start(t, Math.random() * .4, d + .05); };
  function batti() {
    if (!ac || !on || !brano || ac.state !== 'running') return; const b = B[brano]; if (prossimo < ac.currentTime) prossimo = ac.currentTime + .05;
    while (prossimo < ac.currentTime + .25) { const m = b.m[passo % b.m.length], q = b.b[passo % b.b.length], t = b.t[passo % b.t.length]; if (m) { tono(HZ(m), prossimo, b.d * 1.7, 'square', b.v, 0, mus); tono(HZ(m) * 1.004, prossimo, b.d * 1.5, 'triangle', b.v * 1.2, 0, mus); } if (q) tono(HZ(q), prossimo, b.d * 1.6, 'triangle', b.v * 2.4, 0, mus); if (t) soffio(prossimo, t > 1 ? .07 : .035, t > 1 ? 5200 : 7600, t > 1 ? .07 : .035, 1.2, mus); passo++; prossimo += b.d; }
  }
  const N = f => (...a) => { if (ac && on && ac.state === 'running') f(ac.currentTime, ...a); };
  const FX = {
    tocco: N(t => tono(520, t, .05, 'triangle', .13, 760)), lettera: N(t => tono(300 + Math.random() * 60, t, .025, 'square', .018)), passo: N(t => soffio(t, .04, 420, .09, 1.5)),
    timbro: N(t => { tono(130, t, .22, 'sine', .7, 42); soffio(t, .1, 900, .5); [659, 784, 988, 1319].forEach((f, i) => tono(f, t + .18 + i * .07, .22, 'triangle', .13)); }),
    bene: N(t => { tono(523, t, .12, 'square', .07); tono(784, t + .08, .22, 'square', .07); soffio(t, .12, 1400, .3); }), male: N(t => { tono(230, t, .16, 'sawtooth', .07); tono(155, t + .12, .3, 'sawtooth', .07); }),
    combo: N(t => [523, 659, 784, 1047, 1319].forEach((f, i) => tono(f, t + i * .06, .35, 'triangle', .16))), pop: N(t => tono(330, t, .09, 'sine', .2, 900)), splash: N(t => { soffio(t, .28, 1100, .4, .6); tono(420, t, .16, 'sine', .16, 120); }),
    allarme: N(t => { for (let i = 0; i < 3; i++) { tono(880, t + i * .22, .12, 'square', .07); tono(660, t + i * .22 + .11, .1, 'square', .07); } }), vinci: N(t => [392, 523, 659, 784, 1047].forEach((f, i) => tono(f, t + i * .12, .4, 'triangle', .19))),
    razzo: N(t => { soffio(t, 4.5, 220, .7, .4); tono(50, t, 4.5, 'sawtooth', .12, 130); }), conta: N(t => tono(660, t, .25, 'square', .08))
  };
  return {
    parti() { if (!ac) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return; try { ac = new A(); } catch (e) { return; } master = ac.createGain(); master.gain.value = on ? .9 : 0; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .8; mus.connect(master); timer = setInterval(batti, 60); } if (ac.state !== 'running') ac.resume().catch(() => {}); },
    musica(n) { if (n !== brano) { brano = n; passo = 0; } }, fx(n) { if (FX[n]) FX[n](); }, get on() { return on; },
    cambia() { on = !on; if (master) master.gain.value = on ? .9 : 0; try { localStorage.setItem('neoborbonico.suono', on ? 'si' : 'no'); } catch (e) {} return on; }, zitto(q) { if (ac) (q ? ac.suspend() : ac.resume()).catch(() => {}); }
  };
})();
