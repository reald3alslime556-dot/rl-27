/*
 * RL 27 high school season: team rankings and the state playoffs. Plain rules,
 * no game objects (tests/rl27-season.test.cjs).
 *
 *   ratings    every ranked school starts the season where it finished in the
 *              real rankings (rl27-hs-top300.js), then wins and losses move it.
 *              Every other school gets a steady rating from its id and class.
 *   my team    moves by who you beat and by how much.
 *   playoffs   win half your games and you are in a bracket of up to 16 schools
 *              from your class. One game a week, lose and it is over.
 *
 * s is the saved part (journey.season27).
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function hash(text) { var h = 2166136261, t = String(text); for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
  function r01(text) { return hash(text) / 4294967296; }

  // ---- Ratings and ranks -----------------------------------------------------------
  var FIELD = 300, SCHOOLS = 13665;
  function ratingAt(rank) { return 100 - 20 * Math.pow((clamp(rank, 1, FIELD) - 1) / (FIELD - 1), 0.75); }
  function rankAt(rating) { return Math.round(rating >= 80 ? 1 + (FIELD - 1) * Math.pow((100 - Math.min(100, rating)) / 20, 4 / 3) : Math.min(SCHOOLS, FIELD * Math.exp((80 - rating) * 0.13))); }
  function ranked(top, uid) { if (!uid) return -1; for (var i = 0; i < top.length; i++) if (top[i][3] === uid) return i; return -1; }
  // Big-school classes are a little stronger; the id keeps it the same every time.
  function strength(top, t) {
    var i = ranked(top, t.uid); if (i >= 0) return ratingAt(i + 1);
    var m = /([1-9])\s*A/.exec(String(t.classification || '')), size = m ? Math.min(7, Number(m[1])) : 4;
    return Math.round((52 + size * 1.1 + r01('t' + t.uid) * 18) * 10) / 10;
  }
  // The national list for one week. mine = {uid, name, state, rating, w, l, primary, secondary}
  function table(top, week, seed, mine) {
    var rows = top.map(function (t, i) {
      var rec = String(t[2]).split('-'), rate = num(rec[1], 2) / Math.max(1, num(rec[0], 8) + num(rec[1], 2)), w = 0, l = 0, r = ratingAt(i + 1);
      for (var k = 1; k <= Math.min(week, 14); k++) {
        if (r01(t[0] + t[1] + k + ':' + seed) < rate * 0.9 + 0.03) { l++; r -= 1.6; } else { w++; r += 0.03 * (101 - r); }
      }
      return {name: t[0], state: t[1], uid: t[3], primary: t[4], secondary: t[5], rating: Math.min(99.9, r) - i * 1e-4, w: w, l: l, real: i + 1};
    }).filter(function (t) { return !(mine && mine.uid && t.uid === mine.uid); });
    if (mine) rows.push(Object.assign({me: true}, mine));
    rows.sort(function (a, b) { return b.rating - a.rating; });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    if (mine) { // outside the list the number comes from the rating
      var me = rows.filter(function (r) { return r.me; })[0];
      if (me.rating < 80) me.rank = Math.max(me.rank, rankAt(me.rating));
    }
    return rows;
  }
  // What one result does to your rating.
  function moved(rating, foe, us, them) {
    var margin = Math.min(28, Math.abs(us - them)), room = rating > 90 ? Math.max(0.12, (100.5 - rating) / 10.5) : 1;
    if (us > them) return clamp(rating + clamp(1.7 + (foe - rating + 14) * 0.09 + margin * 0.05, 0.5, 5) * room, 30, 99.9);
    if (us === them) return rating;
    return clamp(rating - clamp(2 + (rating - foe) * 0.09 + margin * 0.07, 0.8, 6), 30, 99.9);
  }

  // ---- State playoffs -----------------------------------------------------------------
  var ROUNDS = {16: ['FIRST ROUND', 'QUARTERFINAL', 'SEMIFINAL', 'STATE TITLE'], 8: ['QUARTERFINAL', 'SEMIFINAL', 'STATE TITLE'], 4: ['SEMIFINAL', 'STATE TITLE'], 2: ['STATE TITLE']};
  var SHORT = {'FIRST ROUND': 'R16', 'QUARTERFINAL': 'QF', 'SEMIFINAL': 'SF', 'STATE TITLE': 'FINAL'};
  var ORDER = {2: [1, 2], 4: [1, 4, 2, 3], 8: [1, 8, 4, 5, 2, 7, 3, 6], 16: [1, 16, 8, 9, 5, 12, 4, 13, 6, 11, 3, 14, 7, 10, 2, 15]};
  function needed(games) { return Math.ceil(games / 2); }
  function qualifies(wins, games) { return games > 0 && wins >= needed(games); }
  // pool: schools you could meet (your class, your state). me: {uid,name,rating,wins,games}
  function bracket(top, me, pool, rnd) {
    var seen = {}; seen[me.uid] = 1;
    var field = pool.filter(function (t) { if (!t || !t.uid || seen[t.uid]) return false; seen[t.uid] = 1; return true; })
      .map(function (t) { return {t: t, r: strength(top, t)}; });
    var size = [16, 8, 4, 2].filter(function (n) { return field.length >= n - 1; })[0];
    if (!size) return null;
    // Good teams make it most of the time, not every time.
    field = field.map(function (f) { return {t: f.t, r: f.r, k: f.r + rnd() * 12}; }).sort(function (a, b) { return b.k - a.k; }).slice(0, size - 1);
    var losses = me.games - me.wins, mine = {t: me, r: me.rating, k: me.rating + 6 - losses * 3.5, me: true};
    var seeds = field.concat([mine]).sort(function (a, b) { return b.k - a.k; });
    var slots = ORDER[size].map(function (n) { var s = seeds[n - 1]; return {uid: s.t.uid, name: s.t.name, seed: n, r: Math.round(s.r * 10) / 10, me: !!s.me}; });
    return {size: size, names: ROUNDS[size], slots: slots, rounds: [], round: 0, alive: slots.map(function (_, i) { return i; }), result: ''};
  }
  // Your next game: {foe slot, name, home, short}
  function next(b) {
    if (!b || b.result) return null;
    var at = -1; b.alive.forEach(function (s, i) { if (b.slots[s].me) at = i; });
    if (at < 0) return null;
    var me = b.slots[b.alive[at]], foe = b.slots[b.alive[at ^ 1]], name = b.names[b.round];
    return {me: me, foe: foe, name: name, short: SHORT[name], final: b.round === b.names.length - 1, home: b.round === b.names.length - 1 ? me.seed % 2 === 1 : me.seed < foe.seed};
  }
  function score(edge, rnd) { // winner's and loser's points
    var lose = Math.floor(rnd() * 4) * 7 + (rnd() < 0.4 ? 3 : 0), by = Math.max(1, Math.round(3 + rnd() * 14 + Math.max(0, edge) * 0.4));
    return [lose + by, lose];
  }
  // Your game is over: play the rest of the round, move the bracket on.
  function advance(b, us, them, rnd) {
    var n = next(b); if (!n) return b;
    var games = [], alive = [];
    for (var i = 0; i < b.alive.length; i += 2) {
      var x = b.alive[i], y = b.alive[i + 1], A = b.slots[x], B = b.slots[y], s, win;
      if (A.me || B.me) { win = (us > them) === !!A.me; s = A.me ? [us, them] : [them, us]; }
      else { win = rnd() < clamp(0.5 + (A.r - B.r) * 0.022, 0.12, 0.88); var p = score(win ? A.r - B.r : B.r - A.r, rnd); s = win ? p : [p[1], p[0]]; }
      games.push([x, y, s[0], s[1]]); alive.push(win ? x : y);
    }
    b.rounds.push(games); b.alive = alive; b.round++;
    var in_ = alive.some(function (q) { return b.slots[q].me; });
    if (!in_) { // see who wins it all
      b.result = 'OUT'; b.outAt = n.name;
      while (b.alive.length > 1) {
        games = []; alive = [];
        for (i = 0; i < b.alive.length; i += 2) {
          A = b.slots[b.alive[i]]; B = b.slots[b.alive[i + 1]]; win = rnd() < clamp(0.5 + (A.r - B.r) * 0.022, 0.12, 0.88);
          p = score(0, rnd); games.push([b.alive[i], b.alive[i + 1], win ? p[0] : p[1], win ? p[1] : p[0]]); alive.push(win ? b.alive[i] : b.alive[i + 1]);
        }
        b.rounds.push(games); b.alive = alive;
      }
    } else if (b.alive.length === 1) b.result = 'CHAMPION';
    return b;
  }
  // How much harder than an even game (used for simmed games): -.12 .. +.22
  function gap(mine, foe) { return clamp((foe - mine) * 0.011, -0.12, 0.22); }
  // The opponent's 1-10 team grade in a game you play.
  function grade(rating) { return clamp(Math.round((rating - 40) / 6.5), 3, 9); }

  var api = {hash: hash, ratingAt: ratingAt, rankAt: rankAt, ranked: ranked, strength: strength, table: table, moved: moved, needed: needed, qualifies: qualifies, bracket: bracket, next: next, advance: advance, gap: gap, grade: grade, SHORT: SHORT, FIELD: FIELD};
  root.RL27SeasonCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
