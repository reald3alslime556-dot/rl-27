'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-foes-core.js'));
const man = {n: 'Tre Moss', pos: 'DB', team: 'TEXAS', lvl: 'college'};
test('the receiver and the corner see the same line from opposite sides', () => {
  const big = {t: 7, r: 6, y: 110, td: 2}, bad = {t: 5, r: 1, y: 6, pb: 2, int: 1};
  assert.equal(K.verdict('WR', big), 'won'); assert.equal(K.verdict('DB', big), 'lost'); assert.equal(K.verdict('WR', bad), 'lost'); assert.equal(K.verdict('DB', bad), 'won');
  assert.equal(K.verdict('WR', {t: 1, r: 1, y: 8}), 'quiet'); assert.equal(K.verdict('QB', null, 13), 'won'); assert.equal(K.verdict('LB', null, 4), 'lost');
});
test('a big day makes a rival who plays it down, a bad one makes him talk', () => {
  const b = {men: [], rec: {}, log: []}, r = K.play(b, man, {v: 'won', big: true, duel: true, card: '6 FOR 110'}, 0.99); assert.equal(r.said, 'down'); assert.ok(r.fresh); assert.equal(K.rivals(b).length, 1);
  const s = K.play(b, man, {v: 'lost', duel: true}, 0.99); assert.equal(s.said, 'talk'); assert.ok(!s.fresh); assert.equal(K.line(r.m), '1-1'); assert.deepEqual(K.total(b), {w: 1, l: 1, e: 0});
  assert.equal(K.play(b, {n: 'Al B', pos: 'DB', lvl: 'hs'}, {v: 'won', duel: true}, 0.99).said, ''); assert.equal(K.play(b, {n: 'C D', pos: 'DB', lvl: 'hs'}, {v: 'quiet'}, 0).said, ''); assert.equal(b.rec.hs.w, 1);
});
test('calling him out always gets an answer and heats it up, cooling off ends it', () => {
  const b = {men: [], rec: {}, log: []}, m = K.meet(b, man); m.call = 1; const r = K.play(b, man, {v: 'even', duel: true}, 0.9); assert.equal(r.said, 'respect'); assert.equal(r.m.call, 0); assert.ok(m.heat >= 20);
  m.on = 1; for (let i = 0; i < 30; i++) K.cool(b); assert.equal(m.on, 0); K.answer(m, 'clap'); K.answer(m, 'clap'); assert.equal(m.on, 1);
});
test('the book stays small and keeps your rivals', () => { const b = {men: [], rec: {}, log: []}; K.play(b, man, {v: 'won', big: true, duel: true}, 0); for (let i = 0; i < 90; i++) K.play(b, {n: 'X ' + i, pos: 'DB', lvl: 'pro'}, {v: 'even'}, 1); assert.ok(b.men.length <= 40 && b.log.length <= 60); assert.ok(K.find(b, 'Tre Moss')); });
test('simulated weeks are fair and every line is filled in', () => {
  let w = 0, l = 0; for (let i = 0; i < 3000; i++) { const v = K.verdict('WR', K.sim(4, 4, 'WR', Math.random)); if (v === 'won') w++; if (v === 'lost') l++; } assert.ok(w > 700 && l > 700, w + ' ' + l);
  for (const k of Object.keys(K.SAY)) for (const pos of ['WR', 'DB', 'QB']) for (let i = 0; i < 8; i++) assert.ok(!/[{}]/.test(K.say(k, {me: 'Hill', him: 'Tre Moss', pos, t: '1 FOR 6', s: '1-0'}, i / 8)));
  assert.equal(K.local('Byrnes', 'DB', 0).n, K.local('Byrnes', 'DB', 0).n);
});
