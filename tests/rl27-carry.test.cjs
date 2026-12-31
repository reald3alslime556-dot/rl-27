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
test('ankle breakers come from good timing', () => {
  assert.ok(K.good('juke', {gap: 28}) > K.good('juke', {gap: 58})); assert.ok(K.good('spin', {ms: 60}) > K.good('spin', {ms: 340})); assert.equal(K.ankles('juke', 0.9, 0, K.good('juke', {gap: 61})), false); assert.equal(K.ankles('spin', 0.8, 0.1, 1), true); assert.equal(K.ankles('hurdle', 0.9, 0, 1), false);
  for (const k of ['juke', 'double', 'spin']) { const seen = {}; let last = ''; for (let i = 0; i < 300; i++) { const b = K.broken(k, (i * 0.618) % 1, last); assert.ok(K.BROKEN[b] && b !== last); seen[b] = 1; last = b; } assert.ok(Object.keys(seen).length >= 4, k); }
});
test('a timed stiff arm slams him, a late one only shoves', () => {
  assert.equal(K.slam(0.3, 1, 0), true); assert.equal(K.slam(0, 0.1, 5), false); assert.ok(K.slam(0.8, 1, 4) && !K.slam(0.8, 1, -2)); const seen = {}; let last = ''; for (let i = 0; i < 200; i++) { const s = K.slammed((i * 0.618) % 1, last); assert.ok(K.SLAMS[s] && s !== last); seen[s] = 1; last = s; } assert.equal(Object.keys(seen).length, 4);
});
