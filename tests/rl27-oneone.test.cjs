'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-oneone-core.js'));
test('a catch is the receiver, everything else is the corner', () => { assert.equal(K.rep(6, {}).w, 'catch'); assert.equal(K.rep(4, {caught: true, yards: 9}).w, 'catch'); assert.equal(K.rep(4, {}).w, 'cover'); assert.equal(K.rep(7, {pbu: 1}).t, 'BROKEN UP'); assert.equal(K.rep(9, {}).w, 'cover'); });
test('first to four, and seven reps always finish it', () => { assert.ok(!K.over(3, 3)); assert.ok(K.over(4, 1)); assert.equal(K.SPOTS.length, K.REPS); assert.ok(K.NEED * 2 - 1 === K.REPS); });

test('the computer never repeats a route in five reps and always cuts before the end zone', () => {
  const K = require('../retro-bowl-ultimate/game/js/rl27-oneone-core.js'), ran = [];
  assert.ok(K.BOOK.length >= 14); K.BOOK.forEach(q => { assert.ok(q.pts[q.b]); assert.ok(q.wait > 0); });
  for (let i = 0; i < 400; i++) { const deep = K.SPOTS[i % 7] * 20 + 130, before = ran.slice(-5), q = K.route(ran, deep, Math.random()); assert.ok(!before.includes(q.n)); assert.ok(q.pts[q.b][0] < deep - 90); }
  assert.ok(new Set(ran).size >= 14);
});
