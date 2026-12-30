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
  // The computer's route book. pts: [yards x 20 past the line, toward the middle (minus is the sideline)].
  // b: the point he cuts at, wait: how long after the cut the ball comes out (ms).
  var BOOK = [
    {n: 'GO', pts: [[200, 0], [600, 0]], b: 0, wait: 150}, {n: 'FADE', pts: [[60, -25], [190, -50], [600, -55]], b: 1, wait: 150}, {n: 'SLANT', pts: [[62, 0], [240, 120], [420, 190]], b: 0, wait: 330}, {n: 'HITCH', pts: [[125, 0], [104, 10]], b: 0, wait: 160}, {n: 'CURL', pts: [[205, 0], [178, 28]], b: 0, wait: 180}, {n: 'COMEBACK', pts: [[235, -8], [198, -50]], b: 0, wait: 220},
    {n: 'OUT', pts: [[150, 24], [168, -58], [172, -58]], b: 0, wait: 200}, {n: 'DIG', pts: [[190, 0], [205, 90], [205, 210]], b: 0, wait: 360}, {n: 'POST', pts: [[180, 0], [330, 85], [600, 200]], b: 0, wait: 420}, {n: 'CORNER', pts: [[70, 25], [185, 44], [310, -50], [420, -56]], b: 1, wait: 380}, {n: 'DRAG', pts: [[28, 10], [55, 90], [70, 250]], b: 1, wait: 160},
    {n: 'WHIP', pts: [[50, 12], [78, 62], [84, -40]], b: 1, wait: 260}, {n: 'SLUGGO', pts: [[58, 0], [90, 34], [130, 34], [600, 20]], b: 2, wait: 520}, {n: 'OUT AND UP', pts: [[110, 6], [126, -36], [180, -50], [600, -55]], b: 2, wait: 420}, {n: 'POST CORNER', pts: [[140, 0], [205, 40], [320, -50], [420, -55]], b: 1, wait: 400}, {n: 'STOP AND GO', pts: [[130, 0], [118, 2], [170, 0], [600, 0]], b: 2, wait: 460}
  ];
  // Never one of his last five, never a cut past the end zone.
  function route(ran, deep, r) { var l = BOOK.filter(function (q) { return ran.slice(-5).indexOf(q.n) < 0 && q.pts[q.b][0] < deep - 90; }), q = l[Math.min(l.length - 1, Math.floor(r * l.length))] || BOOK[3]; ran.push(q.n); return q; }
  function bars(ovr) { return Math.max(4, Math.min(10, Math.round((ovr - 38) / 6))); }
  var api = {REPS: REPS, NEED: NEED, SPOTS: SPOTS, rep: rep, over: over, odds: odds, BOOK: BOOK, route: route, bars: bars};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27OneOneCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
