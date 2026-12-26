/*
 * RL 27 trade requests: how your club takes it. Plain rules
 * (tests/rl27-trade.test.cjs). Whether another club can and will make the deal
 * is pro-trades-core.js; this only decides when the phone starts ringing.
 */
(function (root) {
  'use strict';
  var K = {deadline: 9, wants: 5, offers: 3, rep: -4, team: -5, coach: -8};
  // o = {rank: where you are on your team by rating (1 = best), start, trust 0-100}
  function stance(o) { return o.rank <= 3 && o.start && o.trust >= 45 ? 'no' : o.start && o.rank <= 10 ? 'slow' : 'open'; }
  // Weeks your club sits on it before it listens.
  function wait(s) { return s === 'no' ? 2 : s === 'slow' ? 1 : 0; }
  function listening(r, year, week) { return year > r.year || week >= r.week + wait(r.stance); }
  // This week's calls: teams you named first. deals come from the league.
  function pick(deals, wants, rnd) {
    return deals.map(function (d) { return {d: d, k: (wants.indexOf(d.club) >= 0 ? 10 : 0) + (d.gap >= 0 ? 2 : 0) + rnd() * 3}; })
      .sort(function (a, b) { return b.k - a.k; }).slice(0, K.offers).map(function (q) { return q.d; });
  }
  var api = {K: K, stance: stance, wait: wait, listening: listening, pick: pick};
  root.RL27TradeCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
