'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-oneone-core.js'));
test('a catch is the receiver, everything else is the corner', () => { assert.equal(K.rep(6, {}).w, 'catch'); assert.equal(K.rep(4, {caught: true, yards: 9}).w, 'catch'); assert.equal(K.rep(4, {}).w, 'cover'); assert.equal(K.rep(7, {pbu: 1}).t, 'BROKEN UP'); assert.equal(K.rep(9, {}).w, 'cover'); });
test('first to four, and seven reps always finish it', () => { assert.ok(!K.over(3, 3)); assert.ok(K.over(4, 1)); assert.equal(K.SPOTS.length, K.REPS); assert.ok(K.NEED * 2 - 1 === K.REPS); });
