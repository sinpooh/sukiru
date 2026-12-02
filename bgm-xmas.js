// スキる 原っぱBGM・クリスマス版 — an original, up-tempo sleigh-ride style tune made in code.
(function () {
  const BPM = 168, S16 = 60 / BPM / 4; // one sixteenth note in seconds
  const _ = "-";
  // melody in eighth notes, 8 per bar
  const MEL = [
    [79,_,76,79,_,76,72,_], [70,_,72,76,_,79,_,_], [81,_,77,81,_,84,_,81], [80,_,_,77,_,72,_,_],
    [79,_,76,79,_,84,_,79], [81,_,79,76,_,73,_,_], [74,_,78,81,_,84,_,81], [79,_,_,_,77,_,74,71],
    [72,_,76,79,_,84,_,83], [80,_,76,_,71,_,76,_], [81,_,_,79,_,77,76,_], [76,_,79,82,_,_,79,_],
    [81,_,79,77,_,81,_,84], [80,_,79,77,_,75,_,_], [79,_,76,72,_,74,76,79], [79,_,77,74,_,71,_,0]
  ];
  // [bass root, chord tones]
  const C = [36, [60, 64, 67]], C7 = [36, [58, 64, 67]], F = [41, [60, 65, 69]], Fm = [41, [60, 65, 68]],
    A7 = [45, [61, 64, 67]], D7 = [38, [60, 66, 69]], G7 = [43, [59, 65, 67]], E7 = [40, [59, 62, 68]], Am = [45, [60, 64, 69]];
  const CH = [C, C7, F, Fm, C, A7, D7, G7, C, E7, Am, C7, F, Fm, C, G7];
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  let ctx = null, out = null, timer = null, step = 0, next = 0, noise = null;
  function tone(f, t, d, type, vol, attack = 0.008) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0008, t + d);
    o.connect(g).connect(out); o.start(t); o.stop(t + d + 0.03);
  }
  function lead(n, t, len) {           // bright bell + chiptune lead together
    const f = hz(n);
    tone(f, t, Math.max(0.35, len * 1.4), "sine", 0.1, 0.003);
    tone(f * 2, t, 0.3, "sine", 0.03, 0.003);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "square"; o.frequency.setValueAtTime(f, t);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.045, t + 0.01);
    g.gain.setValueAtTime(0.045, t + Math.max(0.02, len - 0.04)); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
  }
  function shake(t, vol, d) {           // sleigh bells
    const s = ctx.createBufferSource(), g = ctx.createGain(), f = ctx.createBiquadFilter();
    s.buffer = noise; f.type = "bandpass"; f.frequency.value = 8500; f.Q.value = 1.4;
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + d);
    s.connect(f).connect(g).connect(out); s.start(t, Math.random() * 0.3); s.stop(t + d + 0.02);
  }
  function clop(t, hi) {                // horse hooves (woodblock)
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = "triangle"; o.frequency.setValueAtTime(hi ? 1250 : 950, t); o.frequency.exponentialRampToValueAtTime(hi ? 700 : 520, t + 0.05);
    g.gain.setValueAtTime(0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.07);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.09);
  }
  function kick(t) {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(45, t + 0.1);
    g.gain.setValueAtTime(0.38, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    o.connect(g).connect(out); o.start(t); o.stop(t + 0.17);
  }
  function schedule(i, t) {
    const bar = Math.floor(i / 16) % 16, s = i % 16, [root, tri] = CH[bar];
    // melody (eighth-note grid)
    if (s % 2 === 0) {
      const m = MEL[bar], k = s / 2;
      if (typeof m[k] === "number" && m[k]) { let len = 1; while (k + len < 8 && m[k + len] === _) len++; lead(m[k], t, len * 2 * S16 * 0.95); }
    }
    // bouncing bass: root / fifth on each beat, octave pickup
    if (s % 4 === 0) tone(hz(s % 8 === 0 ? root : root + 7), t, S16 * 3, "triangle", 0.24);
    if (s === 14) tone(hz(root + 12), t, S16 * 1.5, "triangle", 0.16);
    // off-beat "brass" stabs
    if (s % 4 === 2) tri.forEach(n => tone(hz(n), t, S16 * 1.4, "square", 0.022));
    // sparkly celesta arpeggio running in sixteenths
    tone(hz(tri[s % 3] + 24), t, 0.16, "sine", 0.025, 0.003);
    // sleigh bells every sixteenth, bigger shakes on beats 2 and 4
    shake(t, s === 4 || s === 12 ? 0.16 : (s % 2 ? 0.045 : 0.075), s === 4 || s === 12 ? 0.25 : 0.06);
    // trotting hooves and a light kick
    if (s % 4 === 0 || s % 4 === 3) clop(t, s % 4 === 0);
    if (s === 0 || s === 8) kick(t);
  }
  function tick() { while (next < ctx.currentTime + 0.25) { schedule(step, next); step++; next += S16; } }
  window.SkiruBGMXmas = {
    get playing() { return !!timer; },
    start(c) {
      if (timer) return;
      ctx = c || ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === "suspended") ctx.resume();
      if (!noise) { noise = ctx.createBuffer(1, ctx.sampleRate * 0.6, ctx.sampleRate); const d = noise.getChannelData(0); for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1; }
      out = ctx.createGain(); out.connect(ctx.destination);
      out.gain.setValueAtTime(0, ctx.currentTime); out.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 0.6);
      step = 0; next = ctx.currentTime + 0.1; tick(); timer = setInterval(tick, 40);
    },
    stop() {
      if (!timer) return;
      clearInterval(timer); timer = null;
      const o = out, t = ctx.currentTime;
      o.gain.cancelScheduledValues(t); o.gain.setValueAtTime(o.gain.value, t); o.gain.linearRampToValueAtTime(0, t + 0.4);
      setTimeout(() => { try { o.disconnect(); } catch (e) {} }, 600);
    }
  };
})();
