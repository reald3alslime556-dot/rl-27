'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const K = require('../retro-bowl-ultimate/game/js/rl27-trade-core.js');
test('a star has to wait, and heat shortens it', () => {
  assert.equal(K.stance({rank: 1, start: true, trust: 80}), 'no'); assert.equal(K.wait('no'), 2); assert.equal(K.wait('no', 45), 1); assert.equal(K.wait('no', 90), 0); assert.equal(K.wait('open', 0), 0);
  assert.equal(K.listening({year: 1, week: 3, stance: 'no', heat: 45}, 1, 4), true); assert.equal(K.listening({year: 1, week: 3, stance: 'no', heat: 0}, 1, 4), false);
});
test('going public is louder, and it cools off without moves', () => { assert.ok(K.start(true) > K.start(false)); assert.equal(K.cool(2), 0); assert.ok(K.creative({heat: 60})); assert.ok(K.creative({heat: 5, push: 1})); assert.ok(!K.creative({heat: 20})); });
test('the teams you named come first', () => { const d = [1, 2, 3, 4, 5].map((c) => ({club: c, gap: 0})); assert.deepEqual(K.pick(d, [4, 5], () => 0.5).slice(0, 2).map((q) => q.club).sort(), [4, 5]); });
test('every reason has a pitch and every move does something', () => { for (const w of Object.values(K.WHY)) assert.ok(w.t && w.news && w.club && w.deal && Object.keys(w.give).length); assert.equal(new Set(K.MOVES.map((m) => m.id)).size, 4); assert.ok(K.MOVES.every((m) => m.heat > 0)); });
