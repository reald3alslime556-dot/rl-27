/* RL 27 trench moves, strips and special catches: the odds. Plain code (tests/rl27-shows.test.cjs). Ratings are 1-10. */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var api = {
    cooldown: 1000, burst: 420, stripReach: 30,
    // A finger's recent path -> a move. pts: [{x, y, t}] newest last; need: pixels it must cover within flickMs.
    // Left or right swims, up or down spins (side: which way he goes round, -1 up, 1 down). Slow drags are steering.
    flickMs: 220,
    flick: function (pts, need) {
      var z = pts[pts.length - 1], i, dx, dy, best = null; if (!z) return null;
      for (i = 0; i < pts.length - 1; i++) { if (z.t - pts[i].t > api.flickMs) continue; dx = z.x - pts[i].x; dy = z.y - pts[i].y; if (Math.hypot(dx, dy) >= need && (!best || Math.hypot(dx, dy) > best.d)) best = {d: Math.hypot(dx, dy), dx: dx, dy: dy}; }
      return best && (Math.abs(best.dx) >= Math.abs(best.dy) ? {kind: 'swim', side: 0} : {kind: 'spin', side: best.dy < 0 ? -1 : 1});
    },
    // Swim is strength, spin is speed; both lean on skill. The same move twice in a row on the same drive is easier to block.
    beat: function (kind, me, him, repeat, star) { var a = (kind === 'spin' ? me.speed : me.strength) + me.skill, b = him.strength + him.skill; return clamp(0.5 + (a - b) * 0.04 + (star || 0) - (repeat ? 0.2 : 0), 0.12, 0.88); },
    strip: function (me, him, star) { return clamp(0.13 + ((me.strength + me.skill) - (him.strength + him.skill)) * 0.015 + (star || 0) * 0.08, 0.04, 0.34); },
    // Extra reach in pixels, or 0. roll 0..1. star: 0 none, 1 superstar, 2 X-Factor.
    grab: function (kind, skill, star, roll) { var c = clamp((kind === 'jump' ? 0.12 : 0.1) + skill * 0.03 + star * 0.16, 0.08, 0.8); return roll < c ? (kind === 'jump' ? 6 : 5) + star : 0; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27MovesCore = api;
})(typeof window !== 'undefined' ? window : null);
