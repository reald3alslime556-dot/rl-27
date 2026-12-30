/*
 * RL 27 spring position battles: the rules. Plain code (tests/rl27-dynasty.test.cjs).
 *
 * Two men, one job. What you can see is their ratings. What you can't is the spring
 * each one is having (form). Three days tell you more every time: film, drills and a
 * scrimmage. Who gets the first-team reps shows you more of him and makes him better.
 */
(function (root) {
  'use strict';
  var DAYS = [{id: 'film', t: 'FILM ROOM', w: 1, noise: 1.1}, {id: 'drills', t: 'DRILLS', w: 1.1, noise: 0.9}, {id: 'scrim', t: 'SCRIMMAGE', w: 1.5, noise: 0.7}];
  var JOBS = {QB: ['QUARTERBACK', 'throw', 1], RB: ['RUNNING BACK', 'run', 1], WR: ['RECEIVER', 'catch', 3], TE: ['TIGHT END', 'catch', 1], OL: ['OFFENSIVE LINE', 'block', 5], DL: ['DEFENSIVE LINE', 'sack', 4], OLB: ['LINEBACKER', 'tackle', 2], MLB: ['LINEBACKER', 'tackle', 1], DB: ['CORNER', 'pick', 2], S: ['SAFETY', 'tackle', 2]}, KEYS = ['speed', 'strength', 'skill', 'stamina'];
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function bell(r) { return (r() + r() + r() + r() - 2) * 1.7; } // about -1.5 to 1.5
  function avg(p) { return KEYS.reduce(function (s, k) { return s + (p[k] || 0); }, 0) / 4; }
  function ovr(p) { return Math.round(clamp(45 + avg(p) * 5.4, 40, 99)); }
  // players: [{id, pos, backup, speed..stamina, ok}] in depth order. The closest fights first, one a position.
  function find(players, most) {
    var out = []; Object.keys(JOBS).forEach(function (pos) {
      var l = players.filter(function (p) { return p.pos === pos && p.ok; }), on = l.filter(function (p) { return !p.backup; }).sort(function (a, b) { return avg(a) - avg(b); })[0], off = l.filter(function (p) { return p.backup; }).sort(function (a, b) { return avg(b) - avg(a); })[0];
      if (!on || !off) return; var gap = avg(on) - avg(off); if (gap > 1.6 || gap < -2.5) return; out.push({pos: pos, a: on.id, b: off.id, gap: gap, k: Math.abs(gap) - (pos === 'QB' ? 0.9 : /^(RB|WR|MLB|DB)$/.test(pos) ? 0.3 : 0)});
    }); return out.sort(function (x, y) { return x.k - y.k; }).slice(0, most || 3).map(function (q) { delete q.k; return q; });
  }
  // Jobs for newcomers when the team has no backups: one on offense at a big spot, one on defense, one anywhere.
  function spots(players, most, r) {
    var used = {}, out = []; [['QB', 'RB', 'WR'], ['MLB', 'DB', 'DL', 'S', 'OLB'], ['WR', 'RB', 'TE', 'OL', 'QB']].forEach(function (l) {
      if (out.length >= most) return; l = l.filter(function (pos) { return !used[pos] && players.some(function (p) { return p.pos === pos && p.ok; }); }); if (!l.length) return;
      var pos = l[Math.floor(r() * l.length)], on = players.filter(function (p) { return p.pos === pos && p.ok; }).sort(function (a, b) { return avg(a) - avg(b); })[0], w = {pos: pos, age: r() < 0.6 ? 18 : 19, r: {}, max: {}}; used[pos] = 1;
      KEYS.forEach(function (k) { w.r[k] = Math.round(clamp((on[k] || 1) - 0.6 + (r() - 0.5) * 2, 1, 9)); w.max[k] = Math.round(clamp(w.r[k] + 1 + r() * 2, w.r[k], 10)); }); out.push(w);
    }); return out;
  }
  function start(q, r) { return Object.assign(q, {form: [bell(r) * 0.75, bell(r) * 0.75], day: 0, log: [], reps: []}); }
  // One day. a, b: the two men's ratings. reps: 0 split, 1 the starter, 2 the challenger.
  function day(q, a, b, reps, r) {
    var d = DAYS[q.day], s = [a, b].map(function (p, i) { var fed = reps === i + 1, cold = reps && !fed; return Math.round(clamp(38 + (avg(p) + q.form[i]) * 6 + bell(r) * d.noise * (fed ? 3 : 5.5) + (fed ? 3 : cold ? -2 : 0), 20, 99)); }); if (s[0] === s[1]) s[r() < 0.5 ? 0 : 1]++;
    q.reps.push(reps || 0); q.log.push(s); q.day++; return s;
  }
  function total(q) { return [0, 1].map(function (i) { var w = 0, v = 0; q.log.forEach(function (s, d) { w += DAYS[d].w; v += s[i] * DAYS[d].w; }); return w ? Math.round(v / w) : 0; }); }
  // Which one really was better this spring. Close enough counts for both.
  function truth(q, a, b) { var d = avg(a) + q.form[0] - avg(b) - q.form[1]; return Math.abs(d) < 0.3 ? 0 : d > 0 ? 1 : 2; }
  function right(q, a, b, pick) { var t = truth(q, a, b); return !t || t === pick; }
  // The rating that goes up: his best one with room left.
  function grow(p, max) { return KEYS.filter(function (k) { return (p[k] || 0) + 0.5 < (max[k] == null ? 10 : max[k]); }).sort(function (x, y) { return p[y] - p[x]; })[0] || ''; }
  var TALK = [
    {id: 'honest', t: 'TELL HIM STRAIGHT', d: 'It stings, but he respects it.', morale: -3},
    {id: 'open', t: 'KEEP THE JOB OPEN', d: 'He keeps pushing. You will hear from him in week 5.', morale: 2, reopen: true},
    {id: 'quiet', t: 'SAY NOTHING', d: 'He finds out from the depth chart.', morale: -10, unrest: 0.12}
  ];
  var api = {DAYS: DAYS, JOBS: JOBS, KEYS: KEYS, TALK: TALK, avg: avg, ovr: ovr, find: find, spots: spots, start: start, day: day, total: total, truth: truth, right: right, grow: grow};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27BattleCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
