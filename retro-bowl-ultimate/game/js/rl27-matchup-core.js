/*
 * RL 27 matchups: what every blocker, corner and receiver is bad at, and who won
 * the day when you shadow their star. Plain code (tests/rl27-matchup.test.cjs).
 * A man's traits come from his name and team, so a rematch is the same man.
 */
(function (root) {
  'use strict';
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function hash(s) { var n = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); n ^= n >>> 15; n = Math.imul(n, 2246822507); return (n ^ n >>> 13) >>> 0; }
  var KIND = {
    block: {swim: ['CAN\'T STOP THE SWIM', 'swim'], spin: ['CAN\'T STOP THE SPIN', 'spin'], bull: ['GETS PUSHED BACK', 'bull']},
    corner: {deep: ['GETS BEAT DEEP', 'Run right by him'], cut: ['BITES ON CUTS', 'Break hard and he falls down'], soft: ['PLAYS TOO SOFT', 'Take the short stuff early']},
    catcher: {press: ['HATES CONTACT', 'Bump him at the line'], crowd: ['DROPS IT IN TRAFFIC', 'Stay on his hip'], legs: ['NO DEEP SPEED', 'Sit on the short routes']}
  };
  var STRONG = {swim: 'READY FOR THE SWIM', spin: 'READY FOR THE SPIN', bull: 'WON\'T GET PUSHED BACK', deep: 'CAN RUN WITH ANYBODY', cut: 'NEVER BITES', soft: 'ALL OVER THE SHORT STUFF', press: 'PHYSICAL', crowd: 'CATCHES EVERYTHING', legs: 'CAN FLY'};
  function traits(kind, name, team) { var k = Object.keys(KIND[kind]), h = hash(kind + ':' + name + ':' + team), w = h % 3, s = (w + 1 + (h >>> 8) % 2) % 3; return {weak: k[w], strong: k[s]}; }
  function edge(t, kind) { return t.weak === kind ? 0.24 : t.strong === kind ? -0.18 : 0; } // on a pass rush move
  function who(pos) { return pos === 'DL' || pos === 'LB' ? 'block' : pos === 'WR' || pos === 'TE' ? 'corner' : pos === 'DB' || pos === 'S' ? 'catcher' : ''; }
  // How much film tells you before the snap. 0: nothing, 1: what he is bad at, 2: what he is good at too.
  function tells(level) { return [0.3, 0.6, 0.9][level] || 0.3; } // how often a receiver gives his route away
  // Where a route goes. pts: [[forward, across]] in pixels from his spot; across > 0 is toward the middle.
  function route(pts) {
    if (!pts || pts.length < 2) return ''; var far = Math.max.apply(null, pts.map(function (p) { return p[0]; })), z = pts[pts.length - 1]; if (far - z[0] > 24) return 'COMING BACK'; if (Math.abs(z[1]) > 55 && Math.abs(z[1]) > z[0] * 0.35) return z[1] > 0 ? 'GOING INSIDE' : 'GOING OUTSIDE'; return z[0] > 170 ? 'GOING DEEP' : 'STAYING SHORT';
  }
  // The card: b = {t, r, y, td, pb, int}.
  function verdict(b) { if (num(b.t) < 2) return 'quiet'; if (num(b.td) || num(b.y) >= 60 || num(b.y) / b.t >= 11) return 'lost'; return num(b.y) / b.t < 6.5 || num(b.int) ? 'won' : 'even'; }
  function card(b) { return num(b.t) + ' TGT  ' + num(b.r) + ' REC  ' + num(b.y) + ' YDS' + (b.td ? '  ' + b.td + ' TD' : '') + (b.pb ? '  ' + b.pb + ' PBU' : '') + (b.int ? '  ' + b.int + ' INT' : ''); }
  // Did he just cut? a, b: directions in degrees.
  function cut(a, b) { return Math.abs(((a - b) % 360 + 540) % 360 - 180) >= 48; }
  var api = {KIND: KIND, STRONG: STRONG, traits: traits, edge: edge, who: who, tells: tells, route: route, verdict: verdict, card: card, cut: cut, hash: hash, num: num};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27MatchupCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
