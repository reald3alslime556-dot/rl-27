/*
 * RL 27 UA Next All-American Game: who gets invited and who lines up where. Plain code
 * (tests/rl27-allstar.test.cjs). rows = the national board (rl27-hs-core.js).
 */
(function (root) {
  'use strict';
  var SPOTS = {QB: 2, RB: 2, WR: 4, TE: 1, OL: 5, DL: 4, LB: 4, DB: 3, S: 2, K: 1};
  var WEST = ['TX', 'OK', 'KS', 'NE', 'SD', 'ND', 'MN', 'IA', 'MO', 'AR', 'LA', 'CO', 'WY', 'MT', 'NM', 'AZ', 'UT', 'ID', 'NV', 'CA', 'OR', 'WA', 'AK', 'HI', 'WI', 'IL'];
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function side(state) { return WEST.indexOf(state) >= 0 ? 1 : 0; } // 0 Roses, 1 Pearls: the map only splits the talent evenly
  function invited(me) { return !!me && (num(me.stars) >= 4 || num(me.nat) > 0 && num(me.nat) <= 150); }
  // Two teams, best first at every spot. A thin spot borrows from the other half of the map.
  function teams(rows, me) {
    var out = [{}, {}], used = {}; Object.keys(SPOTS).forEach(function (pos) {
      var l = rows.filter(function (r) { return r.pos === pos; }), need = [SPOTS[pos], SPOTS[pos]]; out[0][pos] = []; out[1][pos] = [];
      if (me && me.pos === pos) { out[side(me.state)][pos].push(me); used[me.id] = 1; }
      [true, false].forEach(function (home) { l.forEach(function (r) { if (used[r.id]) return; var s = side(r.state), t = home ? s : out[s][pos].length < need[s] ? s : 1 - s; if (out[t][pos].length >= need[t]) return; out[t][pos].push(r); used[r.id] = 1; }); });
      out.forEach(function (t) { t[pos].sort(function (a, b) { return (b.id === 'me') - (a.id === 'me') || num(b.score) - num(a.score); }); });
    }); return out;
  }
  function list(t) { return Object.keys(SPOTS).reduce(function (a, k) { return a.concat(t[k] || []); }, []); }
  // The hats on the table: your best offers, biggest programs first among the ones that want you most.
  function hats(rows) { return (rows || []).filter(function (r) { return r.offer; }).sort(function (a, b) { return num(b.stars) * 12 + num(b.interest) - num(a.stars) * 12 - num(a.interest) || num(a.uid) - num(b.uid); }).slice(0, 3); }
  function sim(rnd) { var a, b; do { a = 10 + Math.floor(rnd() * 7) * 3 + Math.floor(rnd() * 3) * 4; b = 10 + Math.floor(rnd() * 7) * 3 + Math.floor(rnd() * 3) * 4; } while (a === b); return [a, b]; }
  var api = {SPOTS: SPOTS, side: side, invited: invited, teams: teams, list: list, hats: hats, sim: sim, NAMES: ['TEAM ROSES', 'TEAM PEARLS']};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27AllStarCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
