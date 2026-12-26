/*
 * RL 27 big hits: the odds. Plain numbers (tests/rl27-hits.test.cjs).
 * a = the hitter, t = the man he hits: {power, tough} on the 1-10 bars.
 * star = how much a Superstar / X-Factor hitter adds (0 for everybody else).
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  var K = {window: 430, cooldown: 1000, reach: 17, pace: 1.7};
  function edge(a, t) { return num(a.power, 6) - num(t.tough, 6); }
  // Your hit stick landed: does he hold on, does the helmet stay on?
  function fumble(a, t) { return clamp(0.11 + 0.02 * edge(a, t) + num(a.star, 0), 0.04, 0.42); }
  function helmet(a, t) { return clamp(0.2 + 0.02 * edge(a, t) + num(a.star, 0), 0.08, 0.5); }
  // A runner with a stiff arm left can beat it.
  function stiffed(a, t) { return t.arms > 0 ? clamp(0.4 - 0.03 * edge(a, t) - num(a.star, 0), 0.12, 0.6) : 0; }
  // An ordinary tackle, by anybody, that turns into a big one. closing = speed they met at.
  function big(a, t, closing) { return clamp((0.075 + 0.012 * edge(a, t) + num(a.star, 0) * 1.4) * clamp(num(closing, 2) / 2.4, 0.4, 1.7), 0.01, 0.4); }
  var api = {K: K, fumble: fumble, helmet: helmet, stiffed: stiffed, big: big, clamp: clamp};
  root.RL27HitsCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
