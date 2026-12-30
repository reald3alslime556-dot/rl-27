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
  function chance(kind, o) { var r = RELEASE[kind] || RELEASE.speed, v = r.win[o.look] || r.win.even; v += ((o.skill || 5) - 5) * 0.022 + (o.level || 0) * 0.04 - Math.min(3, o.again || 0) * 0.12; if (o.weak === 'cut' && (kind === 'jab' || kind === 'stutter' || kind === 'foot')) v += 0.12; if (o.strong === 'cut' && (kind === 'jab' || kind === 'foot')) v -= 0.1; if (o.weak === 'deep' && kind === 'speed') v += 0.12; return clamp(v, 0.08, 0.93); }
  // What the corner shows before the snap. t: his traits, r: 0-1.
  function look(t, r) { var p = t && t.weak === 'soft' ? [0.14, 0.4] : t && t.strong === 'soft' ? [0.58, 0.84] : [0.34, 0.68]; return r < p[0] ? 'press' : r < p[1] ? 'even' : 'off'; }
  // Where a route breaks. pts: [[x, y]] on the field. Returns [{x, y, way: heading after, n: point number}].
  function breaks(pts) { var out = []; for (var i = 1; i < pts.length - 1; i++) { var a = Math.atan2(pts[i][1] - pts[i - 1][1], pts[i][0] - pts[i - 1][0]), b = Math.atan2(pts[i + 1][1] - pts[i][1], pts[i + 1][0] - pts[i][0]); if (turn(a, b) >= 0.42) out.push({x: pts[i][0], y: pts[i][1], way: b, n: i}); } return out; }
  function turn(a, b) { return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))); }
  // How far from the break you were when you cut, and whether you used the button.
  function grade(d, button, past) { if (button) d *= 0.72; if (d <= 13) return 'PERFECT'; if (d <= 27) return 'GOOD'; if (d <= 46) return 'ROUNDED'; return past ? 'MISSED' : 'EARLY'; }
  function bite(o) { return clamp(0.34 + ((o.skill || 5) - 5) * 0.03 + (o.weak === 'cut' ? 0.34 : 0) - (o.strong === 'cut' ? 0.24 : 0) - (o.fakes || 0) * 0.16, 0.05, 0.9); }
  function letter(g) { var n = 0, s = 0; Object.keys(GRADE).forEach(function (k) { n += g[k] || 0; s += (g[k] || 0) * GRADE[k].pts; }); if (!n) return '-'; s /= n; return s >= 3.6 ? 'A+' : s >= 3.1 ? 'A' : s >= 2.6 ? 'B' : s >= 2 ? 'C' : s >= 1.4 ? 'D' : 'F'; }
  function blank() { return {rel: {}, g: {}, bit: 0}; }
  function add(b, t) { ORDER.forEach(function (k) { var q = t.rel[k]; if (!q) return; var m = b.rel[k] || (b.rel[k] = [0, 0]); m[0] += q[0]; m[1] += q[1]; }); Object.keys(GRADE).forEach(function (k) { if (t.g[k]) b.g[k] = (b.g[k] || 0) + t.g[k]; }); b.bit = (b.bit || 0) + (t.bit || 0); return b; }
  var api = {RELEASE: RELEASE, ORDER: ORDER, LOOK: LOOK, ROUTES: ROUTES, GRADE: GRADE, level: level, chance: chance, look: look, breaks: breaks, turn: turn, grade: grade, bite: bite, letter: letter, blank: blank, add: add};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27RoutesCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
