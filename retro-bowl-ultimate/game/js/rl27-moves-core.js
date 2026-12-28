/* RL 27 trench moves, strips and special catches: the odds. Plain code (tests/rl27-shows.test.cjs). Ratings are 1-10. */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var api = {
    cooldown: 1000, burst: 420, stripReach: 30,
    // STRIP on a touch screen: has the finger (pts: [{x, y, t}], newest last) covered need pixels within flickMs? Slow drags are steering.
    flickMs: 220,
    flick: function (pts, need) { var z = pts[pts.length - 1]; return !!z && pts.some(function (q) { return z.t - q.t <= api.flickMs && Math.hypot(z.x - q.x, z.y - q.y) >= need; }); },
    // A button pressed just before contact still counts for this long.
    early: 650,
    // Bull rush: how long and how fast (pixels a step) he walks the blocker back.
    bull: 820, bullPace: function (me, him) { return clamp(0.95 + (me.strength - him.strength) * 0.07, 0.6, 1.5); },
    // Swim is strength, spin is speed; both lean on skill. A bull rush is nearly all strength. The same move twice in a row on the same drive is easier to block.
    beat: function (kind, me, him, repeat, star) { var bull = kind === 'bull', a = bull ? me.strength * 1.6 + me.skill * 0.4 : (kind === 'spin' ? me.speed : me.strength) + me.skill, b = bull ? him.strength * 1.6 + him.skill * 0.4 : him.strength + him.skill; return clamp(0.5 + (a - b) * 0.04 + (star || 0) - (repeat ? 0.2 : 0), 0.12, 0.88); },
    strip: function (me, him, star) { return clamp(0.13 + ((me.strength + me.skill) - (him.strength + him.skill)) * 0.015 + (star || 0) * 0.08, 0.04, 0.34); },
    // Extra reach in pixels, or 0. roll 0..1. star: 0 none, 1 superstar, 2 X-Factor.
    grab: function (kind, skill, star, roll) { var c = clamp((kind === 'jump' ? 0.12 : 0.1) + skill * 0.03 + star * 0.16, 0.08, 0.8); return roll < c ? (kind === 'jump' ? 6 : 5) + star : 0; }
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27MovesCore = api;
})(typeof window !== 'undefined' ? window : null);
