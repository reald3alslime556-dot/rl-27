/*
 * RL 27 route running: the numbers. Releases against what the corner shows you,
 * and how good your cut was. Plain code (tests/rl27-routes.test.cjs).
 */
(function (root) {
  'use strict';
  // win: how often each release beats a corner who is pressing, playing even, or playing off.
  var RELEASE = {
    speed: {tag: 'BEATS OFF', n: 'SPEED', win: {press: 0.2, even: 0.5, off: 0.7}, freeze: 12, burst: 26, tip: 'Just run. Best when he plays off.'},
    swim: {tag: 'BEATS PRESS', n: 'SWIM', win: {press: 0.7, even: 0.5, off: 0.24}, freeze: 26, burst: 12, tip: 'Arm over the top. Beats press.'},
    stutter: {tag: 'FREEZES OFF', n: 'STUTTER', win: {press: 0.26, even: 0.54, off: 0.66}, freeze: 30, burst: 6, tip: 'Stop and go. Freezes a soft corner.'},
    jab: {tag: 'FAKES HIM OUT', n: 'JAB STEP', win: {press: 0.6, even: 0.62, off: 0.34}, freeze: 24, burst: 10, tip: 'Fake one way, go the other.'},
    foot: {tag: 'RISKY, FREEZES HIM', n: 'FOOT FIRE', win: {press: 0.46, even: 0.46, off: 0.46}, freeze: 42, burst: 4, tip: 'Risky any time. He freezes the longest.'}
  }, ORDER = ['speed', 'swim', 'stutter', 'jab', 'foot'], LOOK = {press: ['PRESS', 30], even: ['EVEN', 76], off: ['OFF', 132]};
  var ROUTES = [['', 'COACH\'S CALL'], ['route_streak', 'GO'], ['route_slant', 'SLANT'], ['route_out2', 'OUT'], ['route_dig2', 'DIG'], ['route_hitch', 'HITCH'], ['route_comeback', 'COMEBACK'], ['route_post', 'POST'], ['route_corner', 'CORNER'], ['route_drag', 'DRAG'], ['route_inout', 'WHIP'], ['route_sluggo', 'SLUGGO']];
  var GRADE = {PERFECT: {freeze: 30, read: 12, pts: 4}, GOOD: {freeze: 15, read: 6, pts: 3}, ROUNDED: {freeze: 0, read: 0, pts: 1}, EARLY: {freeze: 0, read: -4, pts: 1}, MISSED: {freeze: 0, read: -8, pts: 0}};
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function level(w) { return w >= 60 ? 3 : w >= 25 ? 2 : w >= 8 ? 1 : 0; }
  // o: {look, skill 1-10, level 0-3, again: how many times in a row he has seen it, weak, strong: the corner's traits}
  function chance(kind, o) { var r = o.move || RELEASE[kind] || RELEASE.speed, v = r.win[o.look] || r.win.even; v += ((o.skill || 5) - 5) * 0.022 + (o.level || 0) * 0.04 - Math.min(3, o.again || 0) * 0.12; if (o.weak === 'cut' && (kind === 'jab' || kind === 'stutter' || kind === 'foot')) v += 0.12; if (o.strong === 'cut' && (kind === 'jab' || kind === 'foot')) v -= 0.1; if (o.weak === 'deep' && kind === 'speed') v += 0.12; return clamp(v, 0.08, 0.93); }
  // What the corner shows before the snap. t: his traits, r: 0-1.
  function look(t, r) { var p = t && t.weak === 'soft' ? [0.14, 0.4] : t && t.strong === 'soft' ? [0.58, 0.84] : [0.34, 0.68]; return r < p[0] ? 'press' : r < p[1] ? 'even' : 'off'; }
  // Where a route breaks. pts: [[x, y]] on the field. Returns [{x, y, way: heading after, n: point number}].
  function breaks(pts) { var out = []; for (var i = 1; i < pts.length - 1; i++) { var a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), b = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); if (turn(a, b) >= 0.42) out.push({x: pts[i][0], y: pts[i][1], way: b, n: i}); } return out; }
  function turn(a, b) { return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); }
  // How far from the break you were when you cut, and whether you used the button.
  function grade(d, button, past) { if (button) d *= 0.72; if (d <= 13) return 'PERFECT'; if (d <= 27) return 'GOOD'; if (d <= 46) return 'ROUNDED'; return past ? 'MISSED' : 'EARLY'; }
  function bite(o) { return clamp(0.34 + ((o.skill || 5) - 5) * 0.03 + (o.weak === 'cut' ? 0.34 : 0) - (o.strong === 'cut' ? 0.24 : 0) - (o.fakes || 0) * 0.16, 0.05, 0.9); }
  function letter(g) { var n = 0, s = 0; Object.keys(GRADE).forEach(function (k) { n += g[k] || 0; s += (g[k] || 0) * GRADE[k].pts; }); if (!n) return '-'; s /= n; return s >= 3.6 ? 'A+' : s >= 3.1 ? 'A' : s >= 2.6 ? 'B' : s >= 2 ? 'C' : s >= 1.4 ? 'D' : 'F'; }
  // ---- Your own release: three steps, a name, and it is yours ------------------------------------------------
  // [name, press, even, off, freeze, burst, time in steps, what it does]
  var STEPS = {
    jab: {n: 'JAB', w: [0.14, 0.11, 0.02], freeze: 7, burst: 0, t: 8, tip: 'Hard step one way.'},
    hesi: {n: 'HESI', w: [-0.02, 0.1, 0.16], freeze: 11, burst: 0, t: 12, tip: 'Stand up like you quit.'},
    stutter: {n: 'STUTTER', w: [0, 0.09, 0.15], freeze: 10, burst: 0, t: 12, tip: 'Quick little chops.'},
    foot: {n: 'FOOT FIRE', w: [0.07, 0.07, 0.07], freeze: 14, burst: 0, t: 13, tip: 'Fast feet. Freezes him longest.'},
    head: {n: 'HEAD FAKE', w: [0.08, 0.1, 0.07], freeze: 6, burst: 0, t: 7, tip: 'Sell it with your eyes.'},
    swim: {n: 'SWIM', w: [0.2, 0.06, -0.02], freeze: 8, burst: 2, t: 10, tip: 'Arm over the top.'},
    rip: {n: 'RIP', w: [0.18, 0.06, 0], freeze: 6, burst: 5, t: 9, tip: 'Punch through his hands.'},
    spin: {n: 'SPIN', w: [0.13, 0.11, 0], freeze: 10, burst: 2, t: 12, tip: 'All the way around him.'},
    burst: {n: 'BURST', w: [-0.02, 0.07, 0.18], freeze: 2, burst: 16, t: 6, tip: 'Hit the gas.'}
  }, STEP = Object.keys(STEPS), SLOW = {hesi: 1, stutter: 1, foot: 1}, FAST = {burst: 1, swim: 1, rip: 1, spin: 1}, NEED = 10;
  function steps(list) { return Array.isArray(list) && list.length === 3 && list.every(function (k) { return STEPS[k]; }); }
  // Doing the same thing twice is easy to read. Going from slow to fast is not.
  function flow(s) { var v = 0; for (var i = 1; i < 3; i++) { if (s[i] === s[i - 1]) v -= 0.12; else if (s.indexOf(s[i]) < i) v -= 0.08; if (SLOW[s[i - 1]] && FAST[s[i]]) v += 0.05; } return v; }
  function mine(sig) {
    if (!sig || !steps(sig.steps)) return null; var s = sig.steps, f = flow(s), w = [0, 1, 2].map(function (i) { return clamp(Math.round((0.25 + f + s.reduce(function (a, k) { return a + STEPS[k].w[i]; }, 0)) * 100) / 100, 0.12, 0.74); });
    var sum = function (k) { return s.reduce(function (a, q) { return a + STEPS[q][k]; }, 0); }, best = w[0] >= w[1] && w[0] >= w[2] ? 'BEATS PRESS' : w[2] >= w[1] ? 'BEATS OFF' : 'BEATS EVEN';
    return {n: sig.n || 'MY MOVE', tag: best, win: {press: w[0], even: w[1], off: w[2]}, freeze: clamp(sum('freeze') + (f > 0 ? 4 : 0), 14, 40), burst: clamp(sum('burst') + (s[2] === 'burst' ? 6 : 0), 4, 28), time: sum('t'), flow: f, tip: s.map(function (k) { return STEPS[k].n; }).join(', ')};
  }
  function wins(b) { return b && b.rel ? Object.keys(b.rel).reduce(function (n, k) { return n + (b.rel[k][0] || 0); }, 0) : 0; }
  function title(t) { return String(t == null ? '' : t).toUpperCase().replace(/[^A-Z0-9 .'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); }
  function names(last, no) { var l = title(last).split(' ').pop().slice(0, 8) || 'ME'; return ['THE ' + l, l + ' SHAKE', 'GHOST STEP', 'ICE BATH', 'THE ' + (no || 1) + ' SPECIAL', 'NO HANDS', 'LIGHTS OUT', 'BYE BYE', 'THE GLITCH', 'SEE YA LATER', 'COLD FEET', 'DEAD LEG']; }
  function blank() { return {rel: {}, g: {}, bit: 0}; }
  function add(b, t) { ORDER.concat('sig').forEach(function (k) { var q = t.rel[k]; if (!q) return; var m = b.rel[k] || (b.rel[k] = [0, 0]); m[0] += q[0]; m[1] += q[1]; }); Object.keys(GRADE).forEach(function (k) { if (t.g[k]) b.g[k] = (b.g[k] || 0) + t.g[k]; }); b.bit = (b.bit || 0) + (t.bit || 0); return b; }
  var api = {STEPS: STEPS, STEP: STEP, NEED: NEED, steps: steps, flow: flow, mine: mine, wins: wins, title: title, names: names, RELEASE: RELEASE, ORDER: ORDER, LOOK: LOOK, ROUTES: ROUTES, GRADE: GRADE, level: level, chance: chance, look: look, breaks: breaks, turn: turn, grade: grade, bite: bite, letter: letter, blank: blank, add: add};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27RoutesCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
