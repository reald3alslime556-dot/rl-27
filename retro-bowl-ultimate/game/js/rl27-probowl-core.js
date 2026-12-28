/*
 * RL 27 Pro Bowl: who makes it. Plain code (tests/rl27-probowl.test.cjs).
 * Like the real one now: AFC against NFC, seven a side, flag football, in
 * Super Bowl week.
 *
 * people = [{id, name, pos, club (0-15 AFC, 16-31 NFC), ovr, pts (season), skin}]
 */
(function (root) {
  'use strict';
  var SPOTS = {QB: 3, RB: 3, WR: 4, TE: 2, LB: 4, DB: 4, S: 2}, CONF = ['AFC', 'NFC'];
  function group(pos) { return {OLB: 'LB', MLB: 'LB', CB: 'DB', FS: 'S', SS: 'S'}[pos] || pos; }
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function conf(club) { return club >= 16 ? 1 : 0; }
  // Rating plus the season he had. votes = extra points for one id (your followers).
  function pick(people, votes) {
    var top = {}, out = [{}, {}]; people.forEach(function (p) { var g = group(p.pos); top[g] = Math.max(num(top[g]), num(p.pts)); });
    CONF.forEach(function (_, c) { Object.keys(SPOTS).forEach(function (g) {
      out[c][g] = people.filter(function (p) { return p.club >= 0 && conf(p.club) === c && group(p.pos) === g; }).map(function (p) { return {p: p, v: num(p.ovr) + (top[g] ? 24 * num(p.pts) / top[g] : 0) + num(votes && votes[p.id])}; }).sort(function (a, b) { return b.v - a.v || (a.p.name < b.p.name ? -1 : 1); }).slice(0, SPOTS[g]).map(function (q) { return q.p; });
    }); }); return out;
  }
  function list(team) { return Object.keys(SPOTS).reduce(function (a, g) { return a.concat(team[g] || []); }, []); }
  function has(teams, id) { var c = teams.findIndex(function (t) { return list(t).some(function (p) { return p.id === id; }); }); return c; }
  function sim(rnd) { var a, b; do { a = 21 + 7 * Math.floor(rnd() * 5) + (rnd() < 0.3 ? 1 : 0); b = 21 + 7 * Math.floor(rnd() * 5) + (rnd() < 0.3 ? -1 : 0); } while (a === b); return [a, b]; }
  var api = {SPOTS: SPOTS, CONF: CONF, group: group, conf: conf, pick: pick, list: list, has: has, sim: sim}; if (typeof module !== 'undefined' && module.exports) module.exports = api; if (root) root.RL27ProBowlCore = api;
})(typeof window !== 'undefined' ? window : null);
