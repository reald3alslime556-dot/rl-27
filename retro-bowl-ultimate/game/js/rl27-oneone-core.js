/*
 * RL 27 1-on-1s: the rules. Receiver against corner, one passer, seven reps.
 * A catch is the receiver's rep, anything else is the corner's. First to four.
 * Plain code (tests/rl27-oneone.test.cjs). rl27-oneone.js plays it.
 */
(function (root) {
  'use strict';
  var REPS = 7, NEED = 4, SPOTS = [25, 20, 30, 15, 25, 10, 20]; // yards to the end zone, rep by rep
  // s: the ball's state when the play dies. Returns {w: 'catch'|'cover', t}
  function rep(s, o) {
    if (s === 6) return {w: 'catch', t: 'TOUCHDOWN'}; if (s === 4 || s === 8) return o.caught ? {w: 'catch', t: o.yards >= 15 ? 'BIG GAIN' : 'CAUGHT IT'} : {w: 'cover', t: 'TIME IS UP'};
    if (s === 9) return {w: 'cover', t: 'PICKED OFF'}; return {w: 'cover', t: o.pbu ? 'BROKEN UP' : 'INCOMPLETE'};
  }
  function over(a, b) { return a >= NEED || b >= NEED; }
  // A rep nobody watched. a, b: overalls of the receiver and the corner.
  function odds(a, b) { return Math.max(0.2, Math.min(0.82, 0.54 + (a - b) * 0.012)); }
  function bars(ovr) { return Math.max(4, Math.min(10, Math.round((ovr - 38) / 6))); }
  var api = {REPS: REPS, NEED: NEED, SPOTS: SPOTS, rep: rep, over: over, odds: odds, bars: bars};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27OneOneCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
