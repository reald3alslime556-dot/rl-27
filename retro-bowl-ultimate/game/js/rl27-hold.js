/*
 * RL 27: a show in the middle of a game. The game sits in the engine's own
 * paused state while it plays, then goes on from the same spot.
 * RL27Hold.show({label, scenes, done}) returns false when it cannot open now.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, D = root.RBDefense; if (!R || !S || !D || root.RL27Hold) return;
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  // Between plays: the ball is dead or has not been snapped.
  function quiet(c) { var b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1; return !!c && num(c.gmlstate) === 2 && [0, 1, 4, 7, 18].indexOf(s) >= 0 && !(root.RL27Touchdown && root.RL27Touchdown.active) && !(root.RL27Fights && root.RL27Fights.now) && !(root.RL27Locker && root.RL27Locker.held); }
  function show(o) {
    var c = R.controller(); if (S.active || !quiet(c)) return false; var was = c.gmlstate, done = o.done, ok; c.gmlstate = 10;
    ok = S.open(Object.assign({}, o, {done: function () { if (R.controller() === c && num(c.gmlstate) === 10) c.gmlstate = was; if (done) done(); }})); if (ok === false) c.gmlstate = was; return ok !== false;
  }
  root.RL27Hold = {show: show, quiet: quiet};
})(typeof window !== 'undefined' ? window : null);
