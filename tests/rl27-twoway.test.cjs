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
