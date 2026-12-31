/*
 * RL 27 GAMES OVERSEAS: which NFL games leave the country. Plain code
 * (tests/rl27-abroad.test.cjs).
 *
 * The seven cities, their stadiums, weeks and kickoff times follow the real 2026 slate.
 * Your club goes once a season, a new city every year, London first. The other weeks
 * go to two clubs picked from the week and the season, so nothing here is saved and
 * nothing moves when a game is played. trip(s, week) is read by the schedule
 * (pb7bd4...js: primetimeGames), which every screen already asks for the kickoff time.
 * s.rl27Trip: a one-off game (GAME MODES > OVERSEAS) in that city.
 */
(function (root) {
  'use strict';
  var CITIES = {
    london: {n: 'LONDON', c: 'ENGLAND', code: 'LON', weeks: [4, 5, 6], at: 'Tottenham Hotspur Stadium', et: '9:30 AM ET', local: '2:30 PM', slot: 'day', hours: 7, song: 'Land of Hope and Glory', flag: ['#1d3a8a', '#d8283c', '#f4f4f8']},
    munich: {n: 'MUNICH', c: 'GERMANY', code: 'MUN', weeks: [10], at: 'FC Bayern Munich Arena', et: '9:30 AM ET', local: '3:30 PM', slot: 'afternoon', hours: 9, song: 'Ode to Joy', flag: ['#1a1a1e', '#d2202c', '#f2c12e']},
    rio: {n: 'RIO', c: 'BRAZIL', code: 'RIO', weeks: [3], at: 'Maracana Stadium', et: '4:25 PM ET', local: '5:25 PM', slot: 'evening', hours: 10, song: 'a samba', flag: ['#1d9a4c', '#f6d02f', '#20408f']},
    paris: {n: 'PARIS', c: 'FRANCE', code: 'PAR', weeks: [7], at: 'Stade de France', et: '9:30 AM ET', local: '2:30 PM', slot: 'day', hours: 8, song: 'the Can-Can', flag: ['#22409a', '#f4f4f8', '#dc2a3c']},
    mexico: {n: 'MEXICO CITY', c: 'MEXICO', code: 'MEX', weeks: [11], at: 'Estadio Banorte', et: '8:20 PM ET', local: '7:20 PM', slot: 'night', hours: 4, song: 'La Cucaracha', flag: ['#1c7a48', '#f4f4f8', '#cf2b38']},
    madrid: {n: 'MADRID', c: 'SPAIN', code: 'MAD', weeks: [9], at: 'Bernabeu Stadium', et: '9:30 AM ET', local: '3:30 PM', slot: 'afternoon', hours: 8, song: 'the Toreador Song', flag: ['#c8202c', '#f6c62c', '#c8202c']},
    melbourne: {n: 'MELBOURNE', c: 'AUSTRALIA', code: 'MEL', weeks: [1], at: 'Melbourne Cricket Ground', et: '8:35 PM ET', local: '10:35 AM', slot: 'day', hours: 18, song: 'Waltzing Matilda', flag: ['#1c2f7c', '#f4f4f8', '#d8283c']}
  };
  var ORDER = ['london', 'munich', 'rio', 'paris', 'mexico', 'madrid', 'melbourne'], AT = {}; ORDER.forEach(function (k) { CITIES[k].id = k; CITIES[k].weeks.forEach(function (w) { AT[w] = k; }); });
  function has(g, id) { return g.home === id || g.away === id; }
  function slate(s, w) { return s && s.weeks && s.weeks[w - 1] || []; }
  function wrap(id, g) { var c = CITIES[id]; return {code: c.code, name: c.n + ' GAME', time: c.et, abroad: id, game: g}; }
  // Your week away this season: {id, week}. A bye in that week sends you to the next city.
  function club(s) { // a career league has no user of its own: find the player
    if (!s) return -1; if (s.user >= 0) return s.user; var e = s.rbPlayerCareer, ref = e && e.ref, i; if (ref == null) return -1; for (i = 0; i < (s.teams || []).length; i++) if (s.teams[i].some(function (p) { return p.rbCareerProspect === ref; })) return i; return -1;
  }
  function mine(s) {
    var y = Math.floor(Number(s && s.year) || 1), i, j, c, u = club(s), e = s && s.rbPlayerCareer; if (!(u >= 0)) return null; y -= e && e.rookieYear ? e.rookieYear : y > 1000 ? 2026 : 1;
    for (i = 0; i < ORDER.length; i++) { c = CITIES[ORDER[((y + i) % 7 + 7) % 7]]; for (j = 0; j < c.weeks.length; j++) if (slate(s, c.weeks[j]).some(function (g) { return has(g, u); })) return {id: c.id, week: c.weeks[j]}; } return null;
  }
  function trip(s, week) {
    var g = slate(s, week), id = AT[week]; if (s && s.rl27Trip && CITIES[s.rl27Trip]) return g[0] ? wrap(s.rl27Trip, g[0]) : null; if (!id || !g.length) return null; var m = mine(s);
    var u = club(s); if (m && m.week === week) return wrap(id, g.filter(function (q) { return has(q, u); })[0]);
    var best = null, top = -1; g.forEach(function (q) { if (u >= 0 && has(q, u)) return; var n = Math.imul(Math.imul((Number(s.year) || 1) * 61 + week, 22695477) ^ Math.imul(q.away * 40 + q.home + 3, 1540483477), 374761393); n = (n ^ n >>> 15) >>> 0; if (n > top) { top = n; best = q; } }); return best ? wrap(id, best) : null;
  }
  // ---- Beating the jet lag ------------------------------------------------------------------------------------
  var FLY = {early: {t: 'FLY OUT EARLY', d: 'You slept, you practiced there, you feel great.', legs: 1.025}, sleep: {t: 'SLEEP ON THE PLANE', d: '', legs: 1}, city: {t: 'SEE THE CITY', d: 'You took pictures with half the town. Your legs felt it.', legs: 0.985, fans: 1}};
  function fly(k, r) { var f = FLY[k] || FLY.sleep; if (f !== FLY.sleep) return {k: k, legs: f.legs, fans: f.fans || 0, d: f.d}; return r < 0.55 ? {k: 'sleep', legs: 1.015, fans: 0, d: 'Out before the wheels were up. You feel fine.'} : {k: 'sleep', legs: 0.985, fans: 0, d: 'A baby behind you had other plans.'}; }
  // ---- What the crowd sings: [note, beats]. Old tunes, except the samba, which is ours. 0 is a rest. ---------------
  var A = 69, SONGS = {
    london: {bpm: 92, drum: 'x...o...x...o...', n: [[74, 2], [73, 0.5], [74, 0.5], [76, 1], [71, 2], [69, 2], [67, 2], [66, 0.5], [67, 0.5], [69, 1], [64, 4], [74, 2], [73, 0.5], [74, 0.5], [76, 1], [71, 2], [69, 2], [67, 2], [66, 0.5], [64, 0.5], [69, 1], [62, 4]]},
    munich: {bpm: 126, drum: 'x...o...x...o...', n: [[66, 1], [66, 1], [67, 1], [69, 1], [69, 1], [67, 1], [66, 1], [64, 1], [62, 1], [62, 1], [64, 1], [66, 1], [66, 1.5], [64, 0.5], [64, 2], [66, 1], [66, 1], [67, 1], [69, 1], [69, 1], [67, 1], [66, 1], [64, 1], [62, 1], [62, 1], [64, 1], [66, 1], [64, 1.5], [62, 0.5], [62, 2]]},
    rio: {bpm: 132, drum: 'x.oox.o.xo.ox.oo', n: [[69, 0.75], [69, 0.75], [72, 1], [71, 0.5], [69, 1], [67, 0.75], [67, 0.75], [71, 1], [69, 0.5], [67, 1], [65, 0.75], [65, 0.75], [69, 1], [67, 0.5], [65, 1], [64, 0.75], [68, 0.75], [71, 1], [74, 1.5], [69, 0.75], [69, 0.75], [72, 1], [71, 0.5], [69, 1], [67, 0.75], [67, 0.75], [71, 1], [69, 0.5], [67, 1], [65, 0.75], [69, 0.75], [68, 1], [71, 0.5], [68, 1], [69, 4]]},
    paris: {bpm: 144, drum: 'x.o.x.o.x.o.x.o.', n: [[62, 2], [64, 0.5], [67, 0.5], [66, 0.5], [64, 0.5], [69, 1], [69, 1], [69, 0.5], [71, 0.5], [66, 0.5], [67, 0.5], [64, 1], [64, 1], [64, 0.5], [67, 0.5], [66, 0.5], [64, 0.5], [62, 0.5], [74, 0.5], [73, 0.5], [71, 0.5], [69, 0.5], [67, 0.5], [66, 0.5], [64, 0.5], [62, 2], [64, 0.5], [67, 0.5], [66, 0.5], [64, 0.5], [69, 1], [69, 1], [69, 0.5], [71, 0.5], [66, 0.5], [67, 0.5], [64, 1], [64, 1], [64, 0.5], [67, 0.5], [66, 0.5], [64, 0.5], [62, 0.5], [69, 0.5], [64, 0.5], [66, 0.5], [62, 2]]},
    mexico: {bpm: 138, drum: 'x..ox..ox..ox.o.', n: [[60, 0.5], [60, 0.5], [60, 0.5], [65, 1.5], [69, 1], [60, 0.5], [60, 0.5], [60, 0.5], [65, 1.5], [69, 1.5], [65, 1], [65, 0.5], [64, 0.5], [64, 0.5], [62, 0.5], [62, 0.5], [60, 2.5], [60, 0.5], [60, 0.5], [60, 0.5], [64, 1.5], [67, 1], [60, 0.5], [60, 0.5], [60, 0.5], [64, 1.5], [67, 1.5], [72, 1], [74, 0.5], [72, 0.5], [70, 0.5], [69, 0.5], [67, 0.5], [65, 2]]},
    madrid: {bpm: 112, drum: 'x...o...x...o.o.', n: [[72, 1], [74, 0.75], [72, 0.25], [69, 1], [69, 1], [69, 0.75], [67, 0.25], [69, 0.75], [70, 0.25], [69, 2], [70, 1], [67, 0.75], [72, 0.25], [69, 2], [65, 1], [62, 0.75], [67, 0.25], [60, 2], [72, 1], [74, 0.75], [72, 0.25], [69, 1], [69, 1], [69, 0.75], [67, 0.25], [69, 0.75], [70, 0.25], [69, 2]]},
    melbourne: {bpm: 116, drum: 'x...o...x...o...', n: [[69, 1], [69, 0.5], [69, 0.5], [69, 1], [66, 1], [74, 1], [74, 0.5], [74, 0.5], [73, 1], [71, 1], [69, 0.5], [69, 0.5], [69, 0.5], [71, 0.5], [69, 0.5], [69, 0.5], [69, 0.5], [67, 0.5], [66, 1.5], [64, 0.5], [64, 2], [69, 1], [69, 0.5], [69, 0.5], [69, 1], [66, 1], [74, 1], [74, 0.5], [74, 0.5], [73, 1], [71, 1]]}
  };
  function beats(id) { return SONGS[id].n.reduce(function (a, n) { return a + n[1]; }, 0); }
  var api = {CITIES: CITIES, ORDER: ORDER, AT: AT, mine: mine, club: club, trip: trip, FLY: FLY, fly: fly, SONGS: SONGS, beats: beats}; root.RL27AbroadCore = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
