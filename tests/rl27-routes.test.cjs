'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-routes-core.js'));
const best = (look) => K.ORDER.slice().sort((a, b) => K.chance(b, {look}) - K.chance(a, {look}))[0];
test('every look has a different best answer', () => { assert.equal(best('press'), 'swim'); assert.equal(best('off'), 'speed'); assert.equal(best('even'), 'jab'); });
test('spamming one release stops working, winning with it helps', () => { assert.ok(K.chance('swim', {look: 'press', again: 3}) < K.chance('swim', {look: 'press'}) - 0.3); assert.ok(K.chance('swim', {look: 'press', level: 3}) > K.chance('swim', {look: 'press'})); });
test('a dig breaks once, a go never, a sluggo twice', () => { assert.equal(K.breaks([[0, 0], [100, 0], [100, 90]]).length, 1); assert.equal(K.breaks([[0, 0], [300, 0]]).length, 0); assert.equal(K.breaks([[0, 0], [20, 0], [60, 45], [240, 45]]).length, 2); });
test('closer is better and the button helps', () => { assert.equal(K.grade(5), 'PERFECT'); assert.equal(K.grade(20), 'GOOD'); assert.equal(K.grade(17, true), 'PERFECT'); assert.equal(K.grade(40), 'ROUNDED'); assert.equal(K.grade(90, false, false), 'EARLY'); assert.equal(K.grade(90, false, true), 'MISSED'); });
test('soft corners play off, physical ones press', () => { let off = 0, press = 0; for (let i = 0; i < 100; i++) { off += K.look({weak: 'soft'}, i / 100) === 'off'; press += K.look({strong: 'soft'}, i / 100) === 'press'; } assert.ok(off >= 55 && press >= 55); });
test('games add up', () => { const b = K.add(K.add(K.blank(), {rel: {swim: [2, 1]}, g: {PERFECT: 3}, bit: 1}), {rel: {swim: [1, 0]}, g: {MISSED: 1}, bit: 0}); assert.deepEqual(b.rel.swim, [3, 1]); assert.equal(K.letter(b.g), 'B'); assert.equal(K.letter({}), '-'); });

test('buttons stay under the field, and only climb over a scoreboard that is in the way', () => {
  const C = require('../retro-bowl-ultimate/game/js/rl27-clear.js');
  assert.equal(C.lift(844, 200, 8, null, 5), 5);
  assert.equal(C.lift(844, 200, 8, [600, 45], 5), 5);
  assert.equal(C.lift(844, 200, 8, [750, 45], 5), 50);
});

test('your own move is worth building but never unbeatable', () => {
  const all = []; for (const a of K.STEP) for (const b of K.STEP) for (const c of K.STEP) all.push(K.mine({n: 'X', steps: [a, b, c]}));
  assert.equal(all.length, 729); for (const m of all) { for (const k of ['press', 'even', 'off']) assert.ok(m.win[k] >= 0.12 && m.win[k] <= 0.74); assert.ok(m.time <= 40); assert.ok(Math.min(m.win.press, m.win.even, m.win.off) <= 0.56, 'something always beats it'); }
  assert.ok(K.mine({steps: ['jab', 'jab', 'jab']}).win.press < K.mine({steps: ['jab', 'swim', 'rip']}).win.press - 0.2);
  assert.equal(K.mine({n: 'X', steps: ['jab', 'swim']}), null); assert.equal(K.mine(null), null); assert.equal(K.title('  the <b>Shake</b> & bake 2000!! '), 'THE BSHAKEB BA');
  assert.ok(K.chance('sig', {look: 'press', move: K.mine({steps: ['jab', 'swim', 'rip']})}) > K.chance('speed', {look: 'press'}));
  assert.deepEqual(K.add(K.blank(), {rel: {sig: [2, 1]}, g: {}, bit: 0}).rel.sig, [2, 1]);
});
