'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const J = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-joystick.js'));
test('the base stays put for a short drag and trails a long one', () => {
  const b = J.trail({x: 100, y: 100}, 120, 100, 36); assert.deepEqual(b, {x: 100, y: 100});
  J.trail(b, 200, 100, 36); assert.equal(b.x, 164); assert.equal(b.y, 100); J.trail(b, 164, 100, 36); assert.equal(b.x, 164);
});
