'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '../retro-bowl-ultimate/game');
global.window = global;
global.RL27SeasonCore = require(G + '/js/rl27-season-core.js');
global.RL27Top300 = require(G + '/js/rl27-hs-top300.js');
const A = require(G + '/js/rl27-ratings.js');
const rows = fs.readFileSync(G + '/html5game/v2/Teams_CO.txt', 'utf8').split(/\r?\n/).map(l => l.split('\t'));
const name = Object.fromEntries(rows.map(r => [r[0], r[1]]));
const byPlace = Object.keys(A.COLLEGE).sort((a, b) => A.COLLEGE[a][2] - A.COLLEGE[b][2]);
test('138 FBS schools, places 1 to 138, playoff ranking on top', () => {
  assert.deepEqual(byPlace.map(u => A.COLLEGE[u][2]), Array.from({length: 138}, (_, i) => i + 1));
  assert.deepEqual(byPlace.slice(0, 5).map(u => name[u]), ['Georgia', 'Utah', 'Notre Dame', 'Wake Forest', 'Texas']);
});
test('a better place never means a worse team or a worse opening poll', () => {
  const sum = u => A.COLLEGE[u][0] + A.COLLEGE[u][1];
  byPlace.slice(1).forEach((u, i) => { assert.ok(sum(u) <= sum(byPlace[i]) + 0.021, name[u]); assert.ok(A.poll(u) < A.poll(byPlace[i])); });
  assert.equal(A.poll(999999), null);
});
test('ranked high schools beat unranked ones, and stay the same every time', () => {
  const avg = t => { const s = A.school(t); return (s.offense + s.defense) / 2; };
  const last = avg({uid: RL27Top300.filter(t => t[3]).pop()[3]});
  for (let i = 1; i < 400; i++) assert.ok(avg({uid: 900 + i, classification: '7A'}) < last);
  assert.deepEqual(A.school({uid: 1234, classification: '3A'}), A.school({uid: 1234, classification: '3A'}));
});
test('NFL rosters follow the real power order', () => {
  const T = {};
  fs.readFileSync(G + '/html5game/v2/nfl_rosters.csv', 'utf8').trim().split(/\r?\n/).slice(1).forEach(l => { const c = l.split(','); (T[c[0]] = T[c[0]] || []).push(c.slice(5, 13).map(Number)); });
  const avg = n => T[n].slice(0, 22).reduce((a, b) => a + Math.min(99, Math.round(45 + (b[0] + b[1] + b[3]) / .55)), 0) / 22;
  for (const n in T) T[n].forEach(b => b.forEach((v, i) => { assert.ok(v >= 1 && v <= 10); if (i > 3) assert.ok(v >= b[i - 4]); }));
  const order = ['Buffalo Bills', 'Seattle Seahawks', 'Denver Broncos', 'Pittsburgh Steelers', 'New York Giants', 'Baltimore Ravens', 'Philadelphia Eagles', 'Miami Dolphins'].map(avg);
  order.slice(1).forEach((v, i) => assert.ok(v < order[i]));
});
