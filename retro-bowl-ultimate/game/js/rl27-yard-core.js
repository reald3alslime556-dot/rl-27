/*
 * RL 27 backyard football: who shows up, how the captains pick, and who lines up where.
 * Plain code (tests/rl27-yard.test.cjs). rl27-yard.js plays it, rl27-yard-art.js draws it.
 *
 * Everybody here is made up. Bars are 1-10: [speed, strength, hands, wind, arm].
 */
(function (root) {
  'use strict';
  var KIDS = [
    {id: 'rocket', n: 'Rocket', d: 'Fastest on the block. Ask him, he will tell you.', b: [10, 3, 6, 8, 3], skin: 0, hair: 'flat', shirt: '#E2572B'}, {id: 'tank', n: 'Big Tank', d: 'Nobody has ever moved him.', b: [3, 10, 4, 4, 5], skin: 0, hair: 'fade', shirt: '#2F6FD8'}, {id: 'slim', n: 'Slim', d: 'All arms. Catches everything.', b: [7, 3, 10, 7, 4], skin: 1, hair: 'curls', shirt: '#3FA55B'},
    {id: 'cannon', n: 'Cannon', d: 'Threw one over the Hendersons\' house.', b: [4, 6, 5, 6, 10], skin: 2, hair: 'short', shirt: '#D8B13A'}, {id: 'twin1', n: 'Dre', d: 'Knows what Trey is thinking.', b: [8, 5, 7, 7, 5], skin: 0, hair: 'locs', shirt: '#7A4BC2'}, {id: 'twin2', n: 'Trey', d: 'Knows what Dre is thinking.', b: [8, 5, 7, 7, 5], skin: 0, hair: 'locs', shirt: '#B24BA0'},
    {id: 'pops', n: 'Pops', d: 'Fifty-one. Jeans. Still got it.', b: [3, 8, 7, 3, 9], skin: 1, hair: 'bald', shirt: '#8A8F9C', legs: '#2B3F66'}, {id: 'moose', n: 'Moose', d: 'Runs through screen doors.', b: [5, 9, 5, 5, 4], skin: 2, hair: 'mop', shirt: '#A33B3B'}, {id: 'jules', n: 'Jules', d: 'Plays corner for her school. Good luck.', b: [9, 4, 9, 8, 6], skin: 0, hair: 'long', shirt: '#28B5B0'},
    {id: 'prof', n: 'Professor', d: 'Draws plays in the dirt.', b: [5, 4, 8, 6, 9], skin: 1, hair: 'short', shirt: '#F0F0EA'}, {id: 'nacho', n: 'Nacho', d: 'Fell in the bushes twice. Got up twice.', b: [6, 7, 6, 9, 5], skin: 1, hair: 'mop', shirt: '#5DA83A'}, {id: 'ice', n: 'Ice', d: 'Never dropped one. Never smiled.', b: [7, 6, 9, 6, 7], skin: 2, hair: 'flat', shirt: '#9FD4FF'}
  ], SIDE = 5, WIN = 21;
  function num(v) { return Number(v) || 0; }
  // What he is worth in each job, offense then defense.
  function fit(k) { var b = k.b; return {QB: b[4] * 1.5 + b[2] * 0.3 + b[0] * 0.2, C: b[1] * 1.5 + b[3] * 0.3, WR: b[0] * 0.9 + b[2] * 1.1, RB: b[0] * 0.8 + b[1] * 0.7 + b[2] * 0.4, RUSH: b[1] * 1.1 + b[0] * 0.8, DB: b[0] * 1.2 + b[2] * 0.7, LB: b[1] * 0.9 + b[0] * 0.8, S: b[0] * 0.9 + b[2] * 0.6 + b[1] * 0.4}; }
  function worth(k) { return k.b[0] * 1.2 + k.b[1] * 0.8 + k.b[2] + k.b[3] * 0.3 + k.b[4] * 0.7; }
  // The other captain: needs an arm first, then hands and speed, then somebody big.
  function pick(left, mine, r) {
    var arm = mine.some(function (k) { return k.b[4] >= 8; }), big = mine.some(function (k) { return k.b[1] >= 8; }), l = left.map(function (k) { return {k: k, v: worth(k) + (!arm && k.b[4] >= 8 ? 8 : 0) + (!big && mine.length >= 2 && k.b[1] >= 8 ? 7 : 0) + (arm && k.b[4] >= 8 ? -5 : 0) + r() * 2.5}; }); return l.sort(function (a, b) { return b.v - a.v; })[0].k;
  }
  // Five men, every job filled by whoever fits it best. lock: {id: job} keeps you where you play.
  function lineup(men, jobs, lock) {
    var out = {}, left = men.slice(), need = jobs.slice(); if (lock) men.forEach(function (k) { var j = lock[k.id], i = need.indexOf(j); if (i >= 0) { (out[j] = out[j] || []).push(k); need.splice(i, 1); left.splice(left.indexOf(k), 1); } });
    need.forEach(function (j) { left.sort(function (a, b) { return fit(b)[j] - fit(a)[j]; }); (out[j] = out[j] || []).push(left.shift()); }); return out;
  }
  var OFF = ['QB', 'C', 'WR', 'WR', 'RB'], DEF = ['RUSH', 'DB', 'DB', 'LB', 'S'];
  function bars(k) { return {speed: k.b[0], strength: k.b[1], skill: k.b[2], stamina: k.b[3]}; }
  function throwing(k) { return {speed: k.b[0], strength: k.b[4], skill: Math.round((k.b[4] * 2 + k.b[2]) / 3), stamina: k.b[3]}; }
  function over(score) { return score[0] !== score[1] && Math.max(num(score[0]), num(score[1])) >= WIN; }
  // Things in the way. Field pixels: x 300-2300 is goal line to goal line, y 118-482 curb to curb.
  var PLACES = {
    street: {n: 'MAPLE STREET', d: 'Parked cars are out of bounds. Watch the mailbox.', things: [{k: 'box', x: 820, y: 150}, {k: 'cone', x: 1300, y: 462}, {k: 'can', x: 1660, y: 146}, {k: 'cone', x: 1960, y: 470}, {k: 'can', x: 620, y: 466}, {k: 'box', x: 2110, y: 148}], fast: 1},
    yard: {n: 'THE BIG BACKYARD', d: 'Fence to fence. The dog plays too.', things: [{k: 'gnome', x: 760, y: 152}, {k: 'spring', x: 1300, y: 300}, {k: 'gnome', x: 1880, y: 458}, {k: 'bush', x: 1540, y: 148}, {k: 'bush', x: 1040, y: 462}, {k: 'gnome', x: 2120, y: 150}], fast: 0.96, dog: 1}
  };
  function hit(things, x, y, r) { return things.filter(function (t) { return Math.hypot((t.x - x) * 0.9, (t.y - y) * 1.4) < (r || 13); })[0] || null; }
  var api = {KIDS: KIDS, SIDE: SIDE, WIN: WIN, OFF: OFF, DEF: DEF, PLACES: PLACES, fit: fit, worth: worth, pick: pick, lineup: lineup, bars: bars, throwing: throwing, over: over, hit: hit};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27YardCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
