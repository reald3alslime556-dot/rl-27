'use strict';
const {test} = require('node:test'), assert = require('node:assert'), F = require('../retro-bowl-ultimate/game/js/rl27-final.js');
test('leftover taps cannot start the next game', () => {
  assert.equal(F.blocked(5500, 1000, 5000), true); // just came back
  assert.equal(F.blocked(8000, 7800, 5000), true); // still mashing
  assert.equal(F.blocked(8000, 5200, 5000), false); assert.equal(F.blocked(60000, 59900, 5000), false); assert.equal(F.blocked(100, 0, 0), false);
});
test('only the buttons that start or skip a week are guarded', () => {
  for (const s of ['PLAY GAME', 'Sim week', 'ADVANCE WEEK', 'PLAY REPS', 'PLAY WK 3 ▸', 'SIM', 'PLAY 4']) assert.ok(F.starts(s), s);
  for (const s of ['PLAYER', 'WEEK PLAN', 'PHONE 3', 'SETTINGS', 'SIMMONS', 'PLAYBOOK']) assert.ok(!F.starts(s), s);
});
