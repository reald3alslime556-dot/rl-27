'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test'), assert = require('node:assert'), J = '../retro-bowl-ultimate/game/js/';
const K = require(J + 'rl27-season-core.js'), TOP = require(J + 'rl27-hs-top300.js');
const team = i => ({uid: 9000000 + i, name: 'School ' + i, classification: '5A', stateCode: 'SC'});
const pool = n => Array.from({length: n}, (_, i) => team(i + 1)), me = {uid: 9999999, name: 'Mine', rating: 85, wins: 9, games: 10};
const mine = rating => ({uid: me.uid, name: 'Mine', state: 'SC', rating, w: 1, l: 0});

test('the real list is whole: 300 schools, no school twice', () => {
  assert.equal(TOP.length, 300); assert.equal(TOP[0][0], 'Carrollton');
  const ids = TOP.map(t => t[3]).filter(Boolean); assert.equal(new Set(ids).size, ids.length); assert.ok(ids.length >= 295);
});
test('week 0 is the real order; later weeks move', () => {
  assert.deepEqual(K.table(TOP, 0, 5, null).slice(0, 50).map(r => r.name), TOP.slice(0, 50).map(t => t[0]));
  assert.notDeepEqual(K.table(TOP, 10, 5, null).slice(0, 50).map(r => r.name), TOP.slice(0, 50).map(t => t[0]));
});
test('a better rating is never a worse rank', () => {
  let last = 1e9; for (let r = 40; r < 100; r += 0.5) { const n = K.table(TOP, 6, 3, mine(r)).find(q => q.me).rank; assert.ok(n <= last, r + ': ' + n + ' after ' + last); last = n; }
});
test('winning helps, losing hurts, beating a good team helps more', () => {
  assert.ok(K.moved(80, 70, 28, 14) > 80); assert.ok(K.moved(80, 70, 14, 28) < 80); assert.ok(K.moved(80, 95, 28, 14) > K.moved(80, 55, 28, 14));
});
test('half your games gets you in', () => { assert.ok(K.qualifies(5, 10)); assert.ok(!K.qualifies(4, 10)); });
test('four wins is a state title, one loss is the end', () => {
  for (let i = 0; i < 50; i++) {
    const b = K.bracket(TOP, me, pool(40), Math.random); assert.equal(b.size, 16); assert.equal(b.slots.filter(s => s.me).length, 1);
    for (let r = 0; r < 4; r++) { assert.ok(K.next(b)); K.advance(b, 21, 14, Math.random); }
    assert.equal(b.result, 'CHAMPION'); assert.equal(K.next(b), null);
    const c = K.bracket(TOP, me, pool(40), Math.random); K.advance(c, 21, 14, Math.random); K.advance(c, 7, 10, Math.random);
    assert.equal(c.result, 'OUT'); assert.equal(c.outAt, 'QUARTERFINAL'); assert.equal(c.alive.length, 1); assert.ok(!c.slots[c.alive[0]].me); assert.equal(c.rounds.length, 4);
  }
});
test('small classes get a smaller bracket', () => { assert.equal(K.bracket(TOP, me, pool(8), Math.random).size, 8); assert.equal(K.bracket(TOP, me, pool(3), Math.random).size, 4); assert.equal(K.bracket(TOP, me, [], Math.random), null); });
