/*
 * RL 27 transfer portal, the part you run yourself: plain rules
 * (tests/rl27-transfer.test.cjs). A row is one school on your list:
 * {uid, name, stars, spot, nil, interest, call}. The two-week window at the
 * end is career-transfer.js; the rows you worked all season go into it.
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  var K = {max: 7, call: 8, callNil: 0.04, coach: -10, team: -4, rep: -3, backCoach: 4};
  // open: you can move schools today. season: you can only announce it.
  function status(o) {
    if (o.pro) return 'pro';
    if (num(o.left, 0) < 1) return 'senior';
    if (num(o.used, 0) >= num(o.limit, 3)) return 'used';
    if (o.phase != null) return 'open';
    return num(o.year, 1) > 1 && num(o.week, 1) <= 1 && !num(o.games, 0) ? 'open' : 'season';
  }
  // A week of games: everybody on your list saw it. grade is the game's 0-18.
  function week(rows, grade, rnd) {
    var push = grade == null ? 0 : grade >= 12 ? 6 : grade >= 8.5 ? 3 : grade < 5 ? -5 : 0;
    rows.forEach(function (r) { r.interest = Math.round(clamp(r.interest + push + rnd() * 4 - 2.5, 5, 100)); });
    return rows;
  }
  // One call a week for each school.
  function call(row, key) {
    if (!row || row.call === key) return 0;
    var was = row.interest; row.call = key;
    row.interest = Math.min(100, row.interest + K.call); row.nil = Math.round(row.nil * (1 + K.callNil) / 50) * 50;
    return row.interest - was;
  }
  // A school you asked for joins the list; the coldest one makes room.
  function add(rows, row) {
    if (!row || rows.some(function (r) { return r.uid === row.uid; })) return rows;
    var out = rows.slice().sort(function (a, b) { return b.interest - a.interest; }).slice(0, K.max - 1);
    out.push(row); return out;
  }
  var api = {K: K, status: status, week: week, call: call, add: add};
  root.RL27TransferCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
