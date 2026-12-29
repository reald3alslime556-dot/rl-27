'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('node:path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-catches-core.js'));
test('two a game at most, well apart', () => {
  assert.ok(K.allowed({made: 0, since: 0})); assert.ok(!K.allowed({made: 1, since: 3})); assert.ok(K.allowed({made: 1, since: 9})); assert.ok(!K.allowed({made: 2, since: 99}));
});
test('only throws that ask for it', () => {
  assert.equal(K.kind({yards: 15, edge: 100, tight: 60, off: 3, up: 30}), ''); assert.equal(K.kind({yards: 3, edge: 2, tight: 5, off: 15, up: 30}), '');
  assert.equal(K.kind({yards: 12, edge: 4, tight: 60, off: 3, up: 10}), 'toe'); assert.equal(K.kind({yards: 20, edge: 90, tight: 10, off: 3, up: 30}), 'jump'); assert.equal(K.kind({yards: 20, edge: 90, tight: 50, off: 12, up: 22, behind: true}), 'back'); assert.equal(K.kind({yards: 20, edge: 90, tight: 10, off: 12, up: 8}), '');
  for (const k in K.MOVES) { assert.ok(K.chance(k, 5, 0, false) <= 0.3, k); assert.ok(K.chance(k, 5, 2, false) > K.chance(k, 5, 0, false)); }
});
test('the motion never jumps and ends with the ball tucked', () => {
  for (const k in K.MOVES) { let a = K.pose(k, 0); for (let i = 1; i <= 120; i++) { const b = K.pose(k, i / 120); for (const j of ['h', 's', 'p', 'a', 'ab', 'l', 'lb', 'ball']) b[j].forEach((v, n) => assert.ok(Math.abs(v - a[j][n]) < 1.9, `${k} ${j} at ${i}: ${v - a[j][n]}`)); assert.ok(Math.abs(b.y - a.y) < 1.6); a = b; } assert.deepEqual(a.ball, [4, -8.6]); }
});
test('he waits at full stretch for the ball and lets go if it never comes', () => {
  const a = {kind: 'one', t: 0}; for (let i = 0; i < 60; i++) assert.ok(K.advance(a, 16)); assert.equal(a.t, K.MOVES.one.meet); a.caught = 1; let n = 0; while (K.advance(a, 16)) n++; assert.ok(n > 20 && n < 60);
  const b = {kind: 'jump', t: 0.3, late: true}; n = 0; while (K.advance(b, 16)) n++; assert.ok(n < 20);
});
