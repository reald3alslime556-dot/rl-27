const test = require('node:test'), assert = require('node:assert'), K = require('../retro-bowl-ultimate/game/js/rl27-carry-core.js');
const m = v => ({speed: v, strength: v, skill: v});
test('better runners beat more tacklers, and it gets harder every man', () => {
  for (const k of Object.keys(K.MOVES)) { assert.ok(K.beat(k, m(9), m(4), {}) > K.beat(k, m(4), m(9), {}), k); assert.ok(K.beat(k, m(6), m(6), {used: 2}) < K.beat(k, m(6), m(6), {}), k); assert.ok(K.beat(k, m(6), m(6), {level: 4}) < K.beat(k, m(6), m(6), {level: 1}), k); assert.ok(K.beat(k, m(1), m(10), {used: 9}) >= 0.08); }
});
test('the double move fools more people but starts exposed', () => { assert.ok(K.beat('double', m(6), m(6), {}) > K.beat('juke', m(6), m(6), {})); assert.ok(K.MOVES.double.from > 0 && !K.MOVES.juke.from); assert.ok(K.beat('hurdle', m(6), m(6), {diving: true}) > K.beat('hurdle', m(6), m(6), {}) + 0.25); });
test('seven ways to get trucked, never the same twice running, all of them happen', () => {
  const seen = {}; let last = ''; for (let i = 0; i < 4000; i++) { const h = K.hit((i % 9) - 3, (i * 0.6180339) % 1, last); assert.notEqual(h, last); seen[h] = 1; last = h; } assert.equal(Object.keys(seen).length, 7);
});
test('a button juke goes away from him and never out of bounds', () => { assert.equal(K.way({y: 300, vy: 0, foe: 310}), -1); assert.equal(K.way({y: 300, vy: 1.5, foe: 310}), 1); assert.equal(K.way({y: 125, vy: -2, foe: 130}), 1); assert.equal(K.way({y: 470, vy: 2, foe: null}), -1); });
