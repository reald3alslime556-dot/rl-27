'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const P = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-twoplan.js'));
test('gas: more stamina burns less, a drive off fills it, you only slow down when it is low', () => {
  assert.ok(P.burn(10, false) < P.burn(3, false)); assert.ok(P.burn(5, true) > P.burn(5, false)); assert.equal(P.slow(80), 0); assert.ok(P.slow(10) > P.slow(30) && P.slow(0) <= 0.13); assert.ok(P.rested(40, 6) > 55 && P.rested(95, 9) === 100);
  let g = 100, n = 0; while (g > 24) { g -= P.burn(6, n % 2); n++; } assert.ok(n > 24 && n < 60, String(n));
});
test('the award wants both sides, and the field grows with the season', () => { assert.ok(P.score(100, 100) > P.score(190, 10)); const a = P.field(77, 0.1, 300), b = P.field(77, 1, 300); a.forEach((q, i) => { assert.equal(q.n, b[i].n); assert.ok(b[i].pts > q.pts); }); });
