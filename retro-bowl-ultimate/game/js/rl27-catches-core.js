/*
 * RL 27 spectacular catches: how rare they are and how they move. Plain code
 * (tests/rl27-catches.test.cjs). Joints are the dance artist's (rl27-celebrations.js):
 * pixels, (0,0) is the ground under him, up is negative, +x is the way he runs.
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }

  // ---- How often. Two a game at the very most, both teams together, well apart.
  var RULE = {game: 2, apart: 9}; // apart: throws between two of them
  // o: {yards in the air, edge: feet from the sideline in px, tight: nearest defender px, off: how far the ball is from his chest px, up: how high it looks when it gets to him, from his feet, behind}
  function kind(o) {
    if (o.edge < 13 && o.yards >= 5) return 'toe';
    if (o.behind && o.up >= 12 && o.up <= 34 && o.off >= 6 && o.yards >= 8) return 'back';
    if (o.up < 20) return ''; // at his belt or his knees: nothing to go up for
    if (o.tight < 20 && o.yards >= 10) return 'jump';
    if (o.off >= 6 && !o.behind && o.yards >= 8) return 'one';
    return '';
  }
  // star: 0 none, 1 superstar, 2 X-Factor. big: fourth down, or late in a close game.
  function chance(k, skill, star, big) {
    var base = {toe: 0.28, jump: 0.14, one: 0.1, back: 0.1}[k]; if (!base) return 0;
    return clamp(base * (0.5 + clamp(skill, 1, 10) * 0.08) * (1 + star * 0.55) * (big ? 1.4 : 1), 0, 0.6);
  }
  // log: {made, since: throws since the last one}
  function allowed(log) { return log.made < RULE.game && (!log.made || log.since >= RULE.apart); }

  // ---- How it moves. Keys are [time 0..1, joints]; meet is the moment the ball hits his hands.
  // hand: the ball, in joint pixels. Every catch ends in a running stride with the ball tucked.
  var TUCK = {h: [1.6, -14], s: [1, -11], p: [0, -7], a: [-1.4, -8.4, 2.4, -8.4], ab: [3.6, -8.6, 4.6, -7.4], y: 0, x: 0, turn: 0, ball: [4, -8.6]};
  var RUN = {h: [1.6, -14], s: [1, -11], p: [0, -7], a: [-2.4, -8.6, -0.6, -6.2], ab: [3.4, -8.8, 5, -7.6], y: 0, x: 0, turn: 0, ball: [6, -16]};
  function key(o, from) { return Object.assign({}, from || RUN, o); }
  var MOVES = {
    // Full speed, one arm straight up over the shoulder, pulls it down with the fingertips.
    one: {ms: 1050, meet: 0.36, run: [0, 1], keys: [
      [0, key({})],
      [0.2, key({h: [1.4, -14.4], s: [0.8, -11.4], a: [-3.4, -9.4, -4.6, -7.2], ab: [4, -13, 5.4, -15.6], y: -0.6})],
      [0.36, key({h: [0.6, -14.8], s: [0.8, -11.8], a: [-4.2, -10, -6.4, -8.6], ab: [4.4, -15, 6.4, -19.4], y: -2, ball: [7.2, -21]})],
      [0.46, key({h: [0.8, -14.7], s: [0.8, -11.7], a: [-4.2, -9.8, -6.2, -8.2], ab: [4.8, -14.6, 6.6, -18.8], y: -2, ball: [7.4, -20.4]})],
      [0.66, key({h: [2.2, -14], s: [1.2, -11], a: [-2.4, -8.6, 0.6, -7.8], ab: [5, -10.6, 6, -12], ball: [6.2, -13.4]})],
      [0.82, key({}, TUCK)], [1, key({}, TUCK)]]},
    // Thrown behind him: he twists back, snags it with one hand and swings it round.
    back: {ms: 1100, meet: 0.36, run: [0, 1], keys: [
      [0, key({})],
      [0.2, key({h: [0, -14], s: [0, -11], a: [-4, -11.4, -6.6, -12.4], ab: [3.4, -9.4, 4.8, -7.6]})],
      [0.36, key({h: [-1.4, -13.6], s: [-1, -11], p: [0.4, -7], a: [-5, -12.2, -9, -14.2], ab: [3.6, -10, 6, -9], y: -1.2, ball: [-10.4, -15.4]})],
      [0.46, key({h: [-1.4, -13.6], s: [-1, -11], p: [0.4, -7], a: [-5, -11.8, -9, -13.2], ab: [3.4, -10, 5.8, -8.8], y: -1, ball: [-10.4, -14.2]})],
      [0.62, key({h: [0.2, -13.8], s: [0, -11], a: [-4, -9, -4.6, -8], ab: [3, -9, 3, -8], ball: [-5.6, -9]})],
      [0.72, key({h: [1.2, -13.8], a: [-2, -8.4, 0, -8.2], ab: [3, -8.6, 3.4, -7.6], ball: [0.6, -8.6]})],
      [0.84, key({}, TUCK)], [1, key({}, TUCK)]]},
    // Loads both legs, climbs over the man, takes it at the top with two hands, knees bend on the landing.
    jump: {ms: 1250, meet: 0.42, run: [0.86, 1], keys: [
      [0, key({l: [-1.5, -4, -2.4, -1], lb: [1.8, -4, 2.4, -1]})],
      [0.14, key({h: [2, -11.6], s: [1, -8.8], p: [-0.8, -5.2], a: [-3.6, -7.6, -5.4, -5.4], ab: [2, -7.4, -0.6, -4.8], l: [0.6, -3.4, -1.6, -1], lb: [2.6, -3.4, 1, -1]})],
      [0.3, key({h: [1, -15], s: [0.6, -12], p: [0, -7.6], a: [-2.4, -15, 0, -18], ab: [3.6, -15, 3.4, -18], l: [-1, -4.4, -2.4, -1.4], lb: [1.2, -4.4, 0.4, -1.2], y: -7, ball: [2.6, -21]})],
      [0.42, key({h: [0.6, -14.8], s: [0.6, -12], p: [0, -7.6], a: [-1.6, -15.6, 1.2, -19.4], ab: [4, -15.6, 3.8, -19.4], l: [-2, -5, -4.8, -3.4], lb: [1.8, -5, 0, -2.4], y: -12, ball: [2.6, -21.2]})],
      [0.54, key({h: [1, -14.4], s: [0.6, -11.8], p: [0, -7.4], a: [-1.6, -14.4, 1.4, -17], ab: [4.2, -14.4, 4, -17], l: [-1.8, -4.8, -4.2, -2.8], lb: [1.8, -4.8, 0.8, -2], y: -11, ball: [2.8, -18.8]})],
      [0.68, key({h: [1.6, -14], a: [-1.8, -9.4, 2, -9.6], ab: [4, -9.6, 4.6, -9], l: [-1.4, -4.2, -2.6, -1.2], lb: [1.8, -4.2, 2, -1.2], y: -4.4, ball: [3.8, -9.8]})],
      [0.78, key({h: [2.4, -11.8], s: [1.4, -9], p: [-0.4, -5.4], a: [-1.2, -7.2, 2.6, -6.8], ab: [3.8, -7.2, 4.8, -6], l: [0.4, -3.4, -2, -1], lb: [2.8, -3.4, 2, -1], ball: [4.4, -7.2]}, TUCK)],
      [0.9, key({}, TUCK)], [1, key({}, TUCK)]]},
    // Body hanging out over the line, both feet left behind and dragging.
    toe: {ms: 1150, meet: 0.34, run: [0.9, 1], keys: [
      [0, key({l: [-1.5, -4, -2.4, -1], lb: [1.8, -4, 2.4, -1]})],
      [0.2, key({h: [4, -13.6], s: [2.8, -10.8], p: [0.8, -7], a: [4, -12.4, 7, -13.6], ab: [6, -12, 9, -12.8], l: [-1, -4, -2.6, -0.8], lb: [0.4, -4, -0.6, -0.8]})],
      [0.34, key({h: [7, -12.6], s: [5, -10.2], p: [1.6, -7], a: [7.6, -12, 11, -13], ab: [9, -11.2, 12.2, -11.8], l: [-0.4, -4, -2.6, -0.5], lb: [0.4, -4, -1.4, -0.4], ball: [13, -13.4]})],
      [0.5, key({h: [7.4, -12], s: [5.2, -9.8], p: [1.8, -6.8], a: [7.4, -11, 10.4, -11], ab: [8.6, -10, 11.4, -10], l: [-0.6, -3.8, -3, -0.4], lb: [0.2, -3.8, -1.8, -0.4], ball: [11.8, -11.4]})],
      [0.7, key({h: [6, -12], s: [4, -9.6], p: [1.4, -6.6], a: [3.4, -7.8, 6.4, -8], ab: [6.6, -8, 7.6, -7], l: [-0.8, -3.6, -3, -0.5], lb: [0.4, -3.6, -1.6, -0.5], ball: [7, -8.4]})],
      [0.88, key({l: [-1.5, -4, -2.4, -1], lb: [1.8, -4, 2.4, -1]}, TUCK)], [1, key({l: [-1.5, -4, -2.4, -1], lb: [1.8, -4, 2.4, -1]}, TUCK)]]}
  };
  // Legs of a full stride, u in strides.
  function stride(u, sign) { var a = u * Math.PI * 2 + (sign < 0 ? Math.PI : 0), s = Math.sin(a), up = Math.max(0, Math.cos(a)); return [s * 2.6 + up * 0.8, -4.2 - up * 0.8, s * 4.6 - up * 1.2, -1 - up * 2.2]; }
  function between(a, b, k) { return typeof a === 'number' ? mix(a, b, k) : a.map(function (v, i) { return mix(v, b[i], k); }); }
  function pose(name, t) {
    var m = MOVES[name], z = m.keys, i = 0, out = {}, a, b, k; t = clamp(t, 0, 1); while (i < z.length - 2 && t > z[i + 1][0]) i++;
    a = z[i][1]; b = z[i + 1][1]; k = ease((t - z[i][0]) / (z[i + 1][0] - z[i][0])); Object.keys(a).forEach(function (j) { out[j] = b[j] == null ? a[j] : between(a[j], b[j], k); });
    var u = t * m.ms / 420, legs = [stride(u, 1), stride(u, -1)], r = m.run[0] ? ease((t - m.run[0] + 0.1) / 0.1) : 1;
    out.l = out.l ? between(out.l, legs[0], r) : legs[0]; out.lb = out.lb ? between(out.lb, legs[1], r) : legs[1]; return out;
  }
  // The playhead: up to the reach and wait there for the ball, then on; a ball that never comes is let go of.
  // a: {t, caught, late}. ms since the last frame. Returns false when it is over.
  function advance(a, ms) {
    var m = MOVES[a.kind], d = ms / m.ms;
    if (a.caught) a.t += a.t < m.meet ? d * 2.2 : d; else if (a.late) a.t -= d * 1.8; else a.t = Math.min(m.meet, a.t + d);
    return a.t < 1 && a.t >= 0;
  }
  var api = {RULE: RULE, kind: kind, chance: chance, allowed: allowed, MOVES: MOVES, pose: pose, advance: advance, FRAMES: 36};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27CatchesCore = api;
})(typeof window !== 'undefined' ? window : null);
