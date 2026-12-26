/* Music loops in the style of the videos, and small sound effects made on the spot. */
const Snd = (() => {
  const LEN = { title: 25.263, desk: 24.828, boss: 26.667, office: 27.826, canteen: 25.532 };
  let ac, master, mus, cur, want, on = true; const buf = {};
  try { on = localStorage.getItem('corporateland.sound') !== 'off'; } catch (e) {}
  function start() {
    if (ac) { ac.resume?.(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = on ? 1 : 0; master.connect(ac.destination); mus = ac.createGain(); mus.gain.value = .34; mus.connect(master); if (want) music(want);
  }
  async function music(n) {
    want = n; if (!ac || (cur && cur.n === n)) return;
    try { buf[n] = buf[n] || fetch('snd/' + n + '.mp3').then(r => r.arrayBuffer()).then(b => new Promise((ok, no) => ac.decodeAudioData(b, ok, no))); const b = await buf[n]; if (want !== n || (cur && cur.n === n)) return;
      const t = ac.currentTime; if (cur) { cur.g.gain.setTargetAtTime(0, t, .12); cur.s.stop(t + .8); }
      const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; s.loop = true; s.loopStart = .03; s.loopEnd = Math.min(b.duration, .03 + LEN[n]); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + .4); s.connect(g).connect(mus); s.start(t, .03); cur = { n, s, g };
    } catch (e) { delete buf[n]; }
  }
  const tone = (f, a, d, type = 'square', v = .12, f2) => { if (!ac || !on) return; const t = ac.currentTime + a, o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .008); g.gain.exponentialRampToValueAtTime(.0008, t + d); o.connect(g).connect(master); o.start(t); o.stop(t + d + .02); };
  const noise = (a, d, f, v = .3, q = .8) => { if (!ac || !on) return; const t = ac.currentTime + a, n = ac.createBufferSource(), b = ac.createBuffer(1, Math.ceil(ac.sampleRate * d), ac.sampleRate), x = b.getChannelData(0); for (let i = 0; i < x.length; i++) x[i] = Math.random() * 2 - 1; n.buffer = b; const bp = ac.createBiquadFilter(), g = ac.createGain(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); n.connect(bp).connect(g).connect(master); n.start(t); };
  const FX = {
    tap: () => tone(520, 0, .06, 'triangle', .14, 760), nope: () => { tone(170, 0, .12, 'square', .07); tone(130, .1, .16, 'square', .07); },
    stamp: () => { tone(120, 0, .2, 'sine', .7, 45); noise(0, .09, 900, .5); noise(.22, .25, 3200, .12); },
    yes: () => { tone(523, 0, .14, 'triangle', .2); tone(784, .1, .25, 'triangle', .2); noise(.05, .5, 1800, .12, .4); }, no: () => { tone(300, 0, .18, 'sawtooth', .07); tone(220, .14, .32, 'sawtooth', .07); },
    print: () => { for (let i = 0; i < 9; i++) noise(i * .08, .06, 2400 + (i % 2) * 900, .3); tone(1319, .55, .1, 'sine', .14); tone(1760, .63, .35, 'sine', .14); }, hike: () => { tone(200, 0, .5, 'sawtooth', .08, 640); noise(0, .1, 600, .3); },
    dinner: () => { [1568, 2093, 1568].forEach((f, i) => tone(f, i * .12, .5, 'sine', .11)); }, condemn: () => tone(220, 0, 1, 'triangle', .22, 215), womp: () => [311, 294, 277, 262].forEach((f, i) => tone(f, i * .24, i < 3 ? .22 : .8, 'sawtooth', .08, i < 3 ? f : f * .92)),
    whatever: () => { [262, 330, 392, 523, 659, 784].forEach((f, i) => tone(f, i * .07, 1.1, 'triangle', .13)); for (let i = 0; i < 30; i++) noise(.3 + i * .09, .06, 2600 + (i % 3) * 700, .22); }, win: () => [392, 523, 659, 784].forEach((f, i) => tone(f, i * .13, .4, 'triangle', .2)), pop: () => tone(420, 0, .1, 'sine', .25, 1100),
    key: () => noise(0, .035, 2600 + Math.random() * 1400, .22), tick: () => tone(900, 0, .03, 'square', .06), done: () => { tone(660, 0, .09, 'triangle', .2); tone(990, .08, .2, 'triangle', .2); }, cash: () => { tone(1319, 0, .1, 'sine', .15); tone(1760, .08, .4, 'sine', .15); },
    haha: () => { for (let i = 0; i < 5; i++) tone(480 - i * 22, i * .13, .1, 'sawtooth', .07, 330 - i * 18); }, psst: () => { noise(0, .3, 6200, .2, 1.5); noise(.36, .22, 6200, .16, 1.5); }, run: () => { for (let i = 0; i < 14; i++) noise(i * .19, .05, 500 + (i % 2) * 240, .3); }, flush: () => { noise(.9, 1.4, 700, .35, .5); tone(300, .9, 1.2, 'sine', .08, 80); },
    spin: () => { let a = 0; for (let i = 0; i < 26; i++) { a += .035 + (i / 26) ** 3 * .16; tone(1100, a, .025, 'square', .06); } }, door: () => { noise(0, .12, 260, .8, .6); tone(90, 0, .2, 'sine', .5, 50); noise(.35, .5, 3800, .1); }, mail: () => { [784, 988, 1175].forEach((f, i) => tone(f, i * .09, .3, 'sine', .15)); }, drum: () => { for (let i = 0; i < 16; i++) noise(i * .06, .05, 240, .22 + i * .02, .6); },
    crash: () => { for (let i = 0; i < 6; i++) { noise(1 + i * .75, .6, 300 + i * 60, .6, .5); tone(80, 1 + i * .75, .4, 'sine', .4, 40); } }
  };
  return { start, music, fx: n => FX[n] && FX[n](), get on() { return on; }, toggle() { on = !on; if (master) master.gain.value = on ? 1 : 0; try { localStorage.setItem('corporateland.sound', on ? 'on' : 'off'); } catch (e) {} return on; }, hush(q) { if (ac) q ? ac.suspend() : ac.resume(); } };
})();
