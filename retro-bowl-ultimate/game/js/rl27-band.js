/*
 * RL 27 marching bands: the players. Performs rl27-band-core.js off the main
 * thread (OfflineAudioContext) as a small 8-bit brass band: two trumpets, low
 * horns on the off beats, tuba, snare, bass drum and cymbals. fight-songs.js
 * decides when a band plays; it asks here for any school without a recording.
 */
(function (root) {
  'use strict';
  var K = root.RL27BandCore; if (!K || root.RL27Band) return;
  var RATE = 24000, made = {}, order = [], KEEP = 6;
  var PROGRAM = {td: 0, pat: 0, fg: 0, big: 0, turnover: 0, first: 1, stop: 1, entry: [1, 0]};
  var api = root.RL27Band = {enabled: true, takes: takes, program: PROGRAM, render: render, play: play, stop: stop, title: K.title, get playing() { return now && now.uid; }};
  // Colleges and high schools. Recorded songs win; clubs have no band.
  function takes(uid) { uid = Number(uid); if (!api.enabled || !(uid >= 0) || uid >= 900000 && uid < 1000000) return null; var id = K.pick(uid); return [{name: 'rl27 ' + id, song: id, full: true}, {name: 'rl27 drums ' + uid, song: 'drums' + uid % 5}]; }
  function hz(p) { return 440 * Math.pow(2, (p - 69) / 12); }
  function build(id) {
    var A = root.OfflineAudioContext || root.webkitOfflineAudioContext, drums = /^drums/.test(id), s = drums ? {bpm: 148, beats: 16, bar: 4, pick: 0, notes: [], chords: []} : K.score(id), beat = 60 / s.bpm, slow = s.bpm > 190 ? 2 : 1; // very quick beats march in twos
    var x = new A(1, Math.ceil(s.beats * beat * RATE), RATE), out = x.createGain(), lim = x.createDynamicsCompressor(), hall = x.createBiquadFilter(); lim.threshold.value = -9; lim.ratio.value = 5; lim.attack.value = 0.003; lim.release.value = 0.12; out.gain.value = 0.5; hall.type = 'lowpass'; hall.frequency.value = 7200; out.connect(hall); hall.connect(lim); lim.connect(x.destination);
    var brass = wave(x, [0, 1, 0.92, 0.78, 0.62, 0.48, 0.34, 0.24, 0.16, 0.1, 0.06]), horn = wave(x, [0, 1, 0.55, 0.3, 0.16, 0.08, 0.04]), tuba = wave(x, [0, 1, 0.62, 0.34, 0.16, 0.07]), hiss = noise(x);
    function blow(at, long, pitch, w, level, bend) { // one horn, one note
      if (at < 0) return; var o = x.createOscillator(), g = x.createGain(), f = x.createBiquadFilter(), t = at, end = at + Math.max(0.07, long); o.setPeriodicWave(w); o.frequency.setValueAtTime(hz(pitch) * (1 - 0.012), t); o.frequency.linearRampToValueAtTime(hz(pitch) * bend, t + 0.03); f.type = 'lowpass'; f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(4200, t + 0.035); f.frequency.linearRampToValueAtTime(2600, end);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(level, t + 0.014); g.gain.linearRampToValueAtTime(level * 0.72, t + 0.09); g.gain.setValueAtTime(level * 0.72, Math.max(t + 0.09, end - 0.045)); g.gain.linearRampToValueAtTime(0, end); o.connect(f); f.connect(g); g.connect(out); o.start(t); o.stop(end + 0.01);
    }
    function hit(at, kind, level) {
      if (at < 0) return; var g = x.createGain(), t = at;
      if (kind === 'bass') { var o = x.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(120, t); o.frequency.exponentialRampToValueAtTime(46, t + 0.11); g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.2); o.connect(g); g.connect(out); o.start(t); o.stop(t + 0.21); return; }
      var n = x.createBufferSource(), f = x.createBiquadFilter(), long = kind === 'crash' ? 0.7 : 0.11; n.buffer = hiss; f.type = kind === 'crash' ? 'highpass' : 'bandpass'; f.frequency.value = kind === 'crash' ? 4200 : 2300; f.Q.value = 0.7; g.gain.setValueAtTime(level, t); g.gain.exponentialRampToValueAtTime(0.001, t + long); n.connect(f); f.connect(g); g.connect(out); n.start(t, (at * 7.13) % 1); n.stop(t + long + 0.01);
    }
    // Tune, with a second trumpet a chord tone underneath.
    s.notes.forEach(function (n) {
      var t = n[0] * beat, long = n[1] * beat * (n[1] <= 0.5 ? 0.82 : 0.93), p = n[2], set = here(s, n[0]), low = p - 3, i; while (p > 80) p -= 12; while (p < 62) p += 12;
      blow(t, long, p, brass, 0.3, 1.0015); blow(t, long, p, brass, 0.2, 0.9975); if (set) { for (i = 3; i < 10; i++) if (set.indexOf((p - i) % 12) >= 0) break; low = p - i; if (i < 10) blow(t, long, low, brass, 0.17, 1); }
    });
    // Oom-pah.
    var b = s.pick, step = slow, k = 0, strong; for (; b < s.beats - 1e-6; b += step, k++) {
      var set = here(s, b), t = b * beat, long = step * beat; strong = k % 2 === 0; if (set && strong) { blow(t, long * 0.8, 36 + set[k % 4 === 2 && set.length > 2 ? 2 : 0] % 12 + (set[0] < 4 ? 12 : 0), tuba, 0.42, 1); }
      if (set && !s.triple) set.slice(0, 3).forEach(function (q) { blow(t + long / 2, long * 0.34, 52 + (q + 8) % 12, horn, 0.1, 1); });
    }
    line(s, beat, slow, hit, drums ? Number(id.slice(5)) : -1); return new Promise(function (ok, no) { x.oncomplete = function (e) { ok(e.renderedBuffer); }; var p = x.startRendering(); if (p && p.catch) p.catch(no); });
  }
  function here(s, b) { if (!s.chords.length) return null; var q = Math.max(0, b - s.pick + 1e-6), i = Math.min(s.chords.length - 1, Math.floor(q / s.bar)), c = s.chords[i]; return c[Math.min(c.length - 1, Math.floor((q - i * s.bar) / s.bar * c.length))]; }
  function wave(x, a) { return x.createPeriodicWave(new Float32Array(a.length), new Float32Array(a), {disableNormalization: false}); }
  function noise(x) { var b = x.createBuffer(1, RATE * 2, RATE), d = b.getChannelData(0), s = 19; for (var i = 0; i < d.length; i++) { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; d[i] = s / 2147483648 - 1; } return b; }
  // Drum line. Behind a song it keeps time; on its own it shows off.
  var CADENCE = ['1.xx1.x.1.xx1xxx', '1x.x1.xx.x.x1x1x', '1..x..1.1..x1xxx', '1.1.xx1.x.xx1.1.', '1xxx1.1.xxx.1.xx'];
  function line(s, beat, slow, hit, solo) {
    var u = beat * slow, n = Math.round((s.beats - s.pick) / slow), off = s.pick * beat, i, j, p; if (solo >= 0) { p = CADENCE[solo]; for (i = 0; i < 4; i++) for (j = 0; j < 16; j++) { var t = (i * 4 + j / 4) * beat; if (p[j] === '1') { hit(t, 'bass', 0.95); hit(t, 'snare', 0.7); } else if (p[j] === 'x') hit(t, 'snare', 0.45); if (j === 0 || i === 3 && j > 11) hit(t, 'crash', 0.24); } return; }
    for (i = 0; i < n; i++) { var at = off + i * u; hit(at, i % 2 ? 'snare' : 'bass', i % 2 ? 0.42 : 0.8); hit(at + u / 2, 'snare', 0.2); if (s.triple) hit(at + u * 2 / 3, 'snare', 0.26); else { hit(at + u * 0.75, 'snare', 0.15); } if (i % 16 === 0) hit(at, 'crash', 0.3); else if (i % 4 === 3) hit(at, 'crash', 0.1); if (i >= n - 2) for (j = 1; j < 4; j++) hit(at + u * j / 4, 'snare', 0.32); }
  }
  function render(id) { if (made[id]) return made[id]; order.push(id); if (order.length > KEEP) delete made[order.shift()]; return made[id] = build(id).catch(function (e) { delete made[id]; console.warn('[RL27] band', e); return null; }); }
  // ---- A listen from a page --------------------------------------------------------------------------
  var now = null;
  function stop() { var n = now; now = null; if (n && n.src) try { n.gain.gain.setTargetAtTime(0, n.ctx.currentTime, 0.05); n.src.stop(n.ctx.currentTime + 0.3); } catch (_) {} }
  function play(uid) {
    stop(); var ctx = root.g_WebAudioContext, t = takes(uid), me = now = {uid: uid}; if (!ctx || !t) return false; if (ctx.resume) try { ctx.resume(); } catch (_) {}
    render(t[0].song).then(function (b) { if (now !== me || !b) return; var s = ctx.createBufferSource(), g = ctx.createGain(); s.buffer = b; g.gain.value = 0.8; s.connect(g); g.connect(ctx.destination); s.onended = function () { if (now === me) { now = null; if (api.ended) api.ended(); } }; me.src = s; me.gain = g; me.ctx = ctx; s.start(); }); return true;
  }
})(typeof window !== 'undefined' ? window : globalThis);
