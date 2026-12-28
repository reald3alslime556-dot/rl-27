/*
 * RL 27 rattled quarterback: how pressure builds up in his head. Plain code
 * (tests/rl27-matchup.test.cjs). 0 = calm, 100 = seeing ghosts.
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  // poise 1-10: a cool one feels about half of it. men = what each rusher got on the play.
  function hurt(men, end, poise) { var n = 0; (men || []).forEach(function (o) { n += end === 'sack' && o.tfl ? 19 : o.qbHits ? 13 : 8; }); return Math.min(30, n) * clamp(1.35 - num(poise) * 0.08, 0.5, 1.25); }
  // A clean pocket settles him; a completion does more, a touchdown the most; a pick makes it worse.
  function settle(e) { return e.score ? -13 : e.end === 'int' ? 8 : e.end === 'done' ? -Math.min(5, 1.5 + Math.max(0, num(e.gain)) * 0.15) : -1.5; }
  function after(v, e, poise) { var h = hurt(e.men, e.end, poise); return clamp(num(v) + (h || 0) + (h ? 0 : settle(e)), 0, 100); }
  function force(v) { return clamp((num(v) - 20) / 75, 0, 1); } // nothing happens until he is uneasy
  function word(v) { return v >= 75 ? 'SEEING GHOSTS' : v >= 50 ? 'RATTLED' : v >= 25 ? 'UNEASY' : 'CALM'; }
  var api = {hurt: hurt, after: after, force: force, word: word, miss: function (v) { return force(v) * 0.2; }, rush: function (v) { return force(v) * 650; }, ghost: function (v) { return force(v) * 0.5; }};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27NervesCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
