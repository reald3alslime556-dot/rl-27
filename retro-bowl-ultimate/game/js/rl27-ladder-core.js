/*
 * RL 27 1-on-1 ladder: ten men, one of them is the best there is. You start below all
 * of them. Beat the man right above you and take his spot; one official match a week.
 * Get to the top and you have a belt to defend.
 * Plain code (tests/rl27-role.test.cjs). rl27-ladder.js plays it.
 *
 * b = {side, men: [10, best first], at: your spot 1-11, w, l, k: the week you last played, top, def, log}
 */
(function (root) {
  'use strict';
  var STEPS = [0, 2, 5, 9, 14, 20, 28, 38, 50, 64], SIZE = 10;
  function build(side, all, me) { // all: everybody at the other position, best first
    var l = all.filter(function (p) { return p.n !== me; }), used = {}, men = STEPS.map(function (i, k) { i = Math.min(i, l.length - SIZE + k); while (i < l.length && used[i]) i++; used[i] = 1; return l[i]; }).filter(Boolean); if (men.length < SIZE) return null;
    return {side: side, men: men.map(function (p) { return {n: p.n, ovr: p.ovr, skin: p.skin, team: p.team || '', color: p.color || '', uid: p.uid == null ? null : p.uid}; }), at: SIZE + 1, w: 0, l: 0, k: '', top: 0, def: 0, log: []};
  }
  // Everybody in order, you included.
  function board(b) { var l = b.men.map(function (m) { return m; }); l.splice(b.at - 1, 0, null); return l; }
  // Who you play next: the man above you, or with the belt whoever is closest (they take turns).
  function next(b) { return b.at > 1 ? b.men[b.at - 2] : b.men[(b.def || 0) % 3]; }
  function done(b, k) { return b.k === k; }
  function play(b, won, k, pts) {
    var m = next(b), was = b.at, r = {won: !!won, foe: m.n, from: was}; b.k = k; b[won ? 'w' : 'l']++; if (was > 1) { if (won) b.at--; if (b.at === 1) { b.top++; b.def = 0; r.belt = true; } } else if (won) { b.def++; r.kept = true; } else { var i = b.men.indexOf(m); b.men.splice(i, 1); b.men.unshift(m); b.at = 2; b.def = 0; r.lost = true; }
    r.to = b.at; b.log.unshift({n: m.n, w: won ? 1 : 0, p: pts || [0, 0], to: b.at}); b.log = b.log.slice(0, 12); return r;
  }
  function pay(r) { return r.belt ? {fans: 3, rep: 6} : r.kept ? {fans: 1.2, rep: 2} : r.won ? {fans: 0.5 + (11 - r.to) * 0.08, rep: 1} : r.lost ? {fans: 0, rep: -2} : {fans: 0, rep: 0}; }
  var api = {SIZE: SIZE, build: build, board: board, next: next, done: done, play: play, pay: pay};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27LadderCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
