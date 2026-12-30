'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const G = path.join(__dirname, '../retro-bowl-ultimate/game/js/'); global.window = global;
const W = require(G + 'rl27-twoway.js'), S = require(G + require('fs').readdirSync(G).find(f => f.startsWith('p287d49')));
test('only the other side of the ball can be picked, kickers cannot', () => {
  assert.equal(W.second({position: 'WR', journey: {two: 'DB'}}), 'DB'); assert.equal(W.second({position: 'WR', journey: {two: 'QB'}}), null);
  assert.equal(W.second({position: 'K', journey: {two: 'DB'}}), null); assert.equal(W.second({position: 'S', journey: {two: 'QB'}}), 'QB'); assert.equal(W.second({position: 'WR'}), null);
});
test('who you are follows the ball', () => {
  assert.equal(W.side('WR', 'DB', true), 'WR'); assert.equal(W.side('WR', 'DB', false), 'DB'); assert.equal(W.side('LB', 'RB', true), 'RB'); assert.equal(W.side('LB', 'RB', false), 'LB'); assert.equal(W.side('TE', 'EDGE', false), 'DL');
});
test('the second side helps the grade and never hurts it', () => {
  const a = {position: 'WR', rec: 6, yds: 90, td: 1, targets: 8}, b = {position: 'DB', tackles: 4, int: 1}, bad = {position: 'DB', tdAllowed: 3};
  const g = S.performance(a); assert.ok(S.performance({...a, two: b}) > g); assert.equal(S.performance({...a, two: bad}), g); assert.ok(S.performance({...a, two: b}) <= 18);
  assert.equal(S.lineText({...a, two: b}), '6 REC 90 YDS 1 TD, 4 TKL 1 INT'); assert.equal(S.lineText(a), '6 REC 90 YDS 1 TD');
});
const st = (over) => Object.assign({week: 4, ability: 4, stars: 4, rows: [], games: []}, over), db = {position: 'DB', tackles: 6, int: 1, pbu: 2}, poor = {position: 'DB', tackles: 1, tdAllowed: 2};
test('a school offers both positions only when it has offered you and likes the second side', () => {
  const rows = () => Array.from({length: 21}, (_, i) => ({uid: i, stars: 4, offer: 2}));
  const good = st({rows: rows(), games: [{two: db}, {two: db}, {two: db}]}); W.scout(good, 'DB'); assert.ok(good.rows.every(r => r.both === 4));
  const bad = st({rows: rows(), games: [{two: poor}, {two: poor}, {two: poor}]}); W.scout(bad, 'DB'); assert.ok(bad.rows.every(r => !r.both));
  const none = st({rows: rows().map(r => ({...r, offer: 0})), games: [{two: db}, {two: db}]}); W.scout(none, 'DB'); assert.ok(none.rows.every(r => !r.both));
  const early = st({rows: rows(), games: [{two: db}]}); W.scout(early, 'DB'); assert.ok(early.rows.every(r => !r.both));
  const walk = st({rows: [{uid: 1, stars: 2, offer: 2, walkOn: true}], games: [{two: db}, {two: db}]}); W.scout(walk, 'DB'); assert.ok(!walk.rows[0].both);
  good.games.push({two: poor}, {two: poor}, {two: poor}); W.scout(good, 'DB'); assert.ok(good.rows.every(r => r.both === 4), 'never taken back');
});
test('average second side splits the schools', () => {
  const s = st({rows: Array.from({length: 40}, (_, i) => ({uid: i, stars: 4 + (i % 3 - 1) / 2, offer: 1})), games: [{two: {position: 'DB', tackles: 5, int: 1}}, {two: {position: 'DB', tackles: 5, int: 1, pbu: 1}}]});
  W.scout(s, 'DB'); const n = s.rows.filter(r => r.both).length; assert.ok(n > 5 && n < 35, String(n));
});
test('signing keeps or drops the second position, old offers change nothing', () => {
  const a = {position: 'WR', journey: {two: 'DB'}}; assert.equal(W.signed(a, undefined), null); assert.equal(a.journey.two, 'DB');
  assert.equal(W.signed(a, false, 'Alabama'), false); assert.equal(W.second(a), null); assert.equal(a.journey.twoWas, 'DB'); assert.equal(a.journey.twoNote, 'Alabama');
  assert.equal(W.signed(a, true, 'Oregon'), true); assert.equal(W.second(a), 'DB'); assert.equal(a.journey.twoNote, undefined);
  const one = {position: 'WR', journey: {}}; assert.equal(W.signed(one, true), null); assert.equal(W.second(one), null);
});
test('the portal reads your stats from the second side', () => {
  const s = {position: 'WR', journey: {two: 'DB', twoLog: {two: 'DB', all: {n: 4, tackles: 24, int: 4, pbu: 8}}}}; assert.equal(W.portal(s, {uid: 3, stars: 4}, 4), true);
  s.journey.twoLog.all = {n: 4, tackles: 2, tdAllowed: 6}; assert.equal(W.portal(s, {uid: 3, stars: 4}, 4), false); assert.equal(W.portal({position: 'WR', journey: {}}, {uid: 3, stars: 4}, 4), false);
});
