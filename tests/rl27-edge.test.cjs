'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const G = path.join(__dirname, '../retro-bowl-ultimate/game/js/'); global.window = global;
const E = require(G + 'rl27-edge.js'), me = p => p === 'me';
test('an edge rusher plays end, a lineman plays tackle, nobody is lost', () => {
  assert.deepEqual(E.order(['me', 'a', 'b', 'c'], me, true), ['b', 'a', 'me', 'c']);
  assert.deepEqual(E.order(['a', 'me', 'b', 'c'], me, true), ['a', 'c', 'b', 'me']);
  assert.deepEqual(E.order(['a', 'b', 'me', 'c'], me, true), ['a', 'b', 'me', 'c']);
  assert.deepEqual(E.order(['a', 'b', 'me', 'c'], me, false), ['me', 'b', 'a', 'c']);
  assert.deepEqual(E.order(['a', 'b', 'c', 'd', 'me'], me, true), ['a', 'b', 'c', 'd', 'me']); // a backup stays one
});
test('the position label and where he stands', () => {
  const s = {position: 'DL', journey: {build: {edge: 1}}};
  assert.equal(global.RL27PosTag({pos: 'DL', s}), 'EDGE'); assert.equal(global.RL27PosTag({pos: 'QB', s: {position: 'QB', journey: {build: {edge: 1}}}}), 'QB');
  assert.equal(E.wide(276, 300), 262); assert.equal(E.wide(324, 300), 338);
});
