/*
 * RL 27 pass rush stats: the counting rules. Plain code, no game objects
 * (tests/rl27-rush.test.cjs). rl27-rush.js feeds it the field.
 *
 * The way the NFL trackers do it, in this game's pixels (20 to a yard):
 *   pressure  a sack, a hit or a hurry; one a play at most
 *   QB hit    contact with him as he throws, or a sack
 *   hurry     inside HURRY of him before the ball is gone, without the hit
 *   win       free of a blocker and past the line inside 2.5 seconds
 *   forced    a throw he pressured that fell incomplete or was picked off
 *   doubled   two linemen on him for most of the rush
 *   TFL       a tackle behind the line, sacks too.  run stop: a run held to 2 yards
 */
(function (root) {
  'use strict';
  var HURRY = 34, HIT = 15, WIN = 150, LATE = 18, FREE = 8, PAIR = 40;
  var KEYS = ['rushes', 'rushWins', 'pressures', 'qbHits', 'hurries', 'forced', 'doubled', 'tfl', 'runStops'];
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function man() { return {steps: 0, near: 999, free: 0, met: false, won: false, close: false, hit: false, pair: 0, over: false}; }
  // One step while the passer has the ball (or just let it go: late = steps since).
  // e: {d: distance to him, engaged, past: pixels beyond the line, linemen: how many are on him, late}
  function step(m, e) {
    if (e.late != null) { if (e.late <= LATE && e.d <= HIT) m.hit = m.close = true; return m; }
    m.steps++; m.near = Math.min(m.near, e.d); if (e.past > 0) m.over = true; if (e.engaged) { m.met = true; m.free = 0; } else m.free++;
    if (m.met && !m.won && m.steps <= WIN && m.free >= FREE && e.past >= 8) m.won = true;
    if (e.d <= HURRY && e.past > -10) m.close = true; if (e.linemen >= 2) m.pair++; return m;
  }
  // What he gets for a pass play. end: 'sack' (his), 'inc', 'int', 'done' or 'other'. line: he is a lineman, so he always rushes.
  function pass(m, end, line) {
    var o = {}; if (!line && !m.over && !m.close && end !== 'sack') return o; o.rushes = 1; if (m.won || end === 'sack') o.rushWins = 1; if (m.pair >= PAIR && m.pair >= m.steps * 0.65) o.doubled = 1;
    if (end === 'sack') { o.pressures = o.qbHits = o.tfl = 1; return o; } if (!m.close) return o;
    o.pressures = 1; if (m.hit) o.qbHits = 1; else o.hurries = 1; if (end === 'inc' || end === 'int') o.forced = 1; return o;
  }
  // A tackle he made. gain in yards; run: it was a run.
  function tackle(gain, run) { var o = {}; if (gain < 0) o.tfl = 1; if (run && gain <= 2) o.runStops = 1; return o; }
  function rate(l) { return num(l.rushes) ? num(l.rushWins) / num(l.rushes) : 0; }
  function pressRate(l) { return num(l.rushes) ? num(l.pressures) / num(l.rushes) : 0; }
  // What it adds to a game grade, on top of what the sacks and tackles already earned.
  function grade(l, pos) { var k = pos === 'DL' ? 1 : pos === 'LB' ? 0.8 : 0.5, extra = Math.max(0, num(l.pressures) - num(l.sacks)); return clamp((extra * 0.75 + num(l.forced) * 0.5 + Math.max(0, num(l.qbHits) - num(l.sacks)) * 0.3 + Math.max(0, num(l.tfl) - num(l.sacks)) * 0.7 + num(l.runStops) * 0.25 + num(l.doubled) * 0.06) * k, 0, 7); }
  // Fill in a game nobody played live so it agrees with its sacks and tackles.
  function sim(l, pos, ability, rnd) {
    if (pos !== 'DL' && pos !== 'LB') return l; var a = clamp(num(ability) || 3, 1, 5), many = function (n, p) { var c = 0; for (var i = 0; i < n; i++) if (rnd() < p) c++; return c; }, s = num(l.sacks), dl = pos === 'DL';
    l.rushes = Math.max(s, dl ? 22 + Math.floor(rnd() * 11) : 4 + Math.floor(rnd() * 6)); var rest = l.rushes - s, extra = many(rest, 0.045 + a * 0.018), hits = many(extra, 0.35);
    l.pressures = s + extra; l.qbHits = s + hits; l.hurries = extra - hits; l.forced = many(extra, 0.45); l.rushWins = Math.min(l.rushes, s + many(rest, 0.05 + a * 0.028)); l.doubled = dl ? many(l.rushes, 0.08 + a * 0.03) : 0;
    l.tfl = s + many(num(l.tackles), 0.14); l.runStops = many(num(l.tackles), dl ? 0.5 : 0.3); return l;
  }
  function add(a, b) { KEYS.concat('sacks', 'tackles').forEach(function (k) { if (num(b[k])) a[k] = num(a[k]) + num(b[k]); }); return a; }
  // A league leader's pressures, worked out from the sacks on his line. seed keeps him the same all season.
  function guess(sacks, games, ovr, seed) { var r = Math.abs(Math.sin(num(seed) * 12.9898) * 43758.5453) % 1; return Math.round(num(sacks) * (2.1 + r * 0.9) + num(games) * (0.6 + clamp((num(ovr) - 60) / 35, 0, 1) * 1.5 + r * 0.6)); }
  // One plain sentence on what he did to them.
  function say(l) {
    var p = num(l.pressures), s = num(l.sacks), f = num(l.forced); if (!num(l.rushes)) return 'No pass rushes yet.';
    if (p >= 5 && !s) return 'No sacks, and he still never had a clean pocket.'; if (f >= 3) return f + ' of the throws you rushed were wasted.'; if (rate(l) >= 0.25 && num(l.rushes) >= 8) return 'You beat your man on one rush out of every ' + Math.max(1, Math.round(1 / rate(l))) + '.';
    if (num(l.doubled) >= 5) return 'They needed two men on you ' + num(l.doubled) + ' times.'; if (num(l.runStops) + num(l.tfl) >= 4) return 'Nothing got past you on the ground.'; if (p) return 'You sped him up on ' + Math.round(pressRate(l) * 100) + '% of your rushes.'; return 'They kept you off the quarterback.';
  }
  var api = {KEYS: KEYS, HURRY: HURRY, HIT: HIT, LATE: LATE, man: man, step: step, pass: pass, tackle: tackle, rate: rate, pressRate: pressRate, grade: grade, sim: sim, add: add, guess: guess, say: say, num: num, map: function (k) { return 'stat_career_' + k; }};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27RushCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
