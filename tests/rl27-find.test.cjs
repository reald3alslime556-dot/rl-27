'use strict';
const test = require('node:test'), assert = require('node:assert'), J = '../retro-bowl-ultimate/game/js/';
const F = require(J + 'rl27-find-core.js'), C = require(J + 'rl27-contract-core.js');
let id = 0; const man = (pos, bars, age = 20) => ({ref: 'p' + ++id, pos, bars, max: bars, age});
const team = (bars, extra = {}) => Object.keys(F.SLOTS).flatMap((pos) => Array.from({length: F.SLOTS[pos] + (extra[pos] || 0)}, (_, i) => ({...man(pos, bars), starter: i < F.SLOTS[pos]})));
test('nobody is left without a starter, and every suggested deal is one they take', () => {
  const mine = team(24, {WR: 1, DB: 1}), theirs = team(24), o = {mine, theirs, edge: 1};
  for (const get of theirs) for (const d of F.packages(get, o, 10).list) {
    const left = mine.filter((p) => !d.give.includes(p)).concat(get), back = theirs.filter((p) => p !== get).concat(d.give);
    for (const pos in F.SLOTS) for (const t of [left, back]) assert.ok(t.filter((p) => p.pos === pos).length >= F.SLOTS[pos], pos);
    assert.ok(d.credits <= 10); assert.ok(F.verdict({get, give: d.give, credits: d.credits}, o).ok);
    assert.ok(d.give.reduce((n, p) => n + F.value(p), 0) <= F.value(get) * F.K.robbery);
  }
});
test('a star costs a star, and a scrub is never worth one', () => {
  const mine = team(16), theirs = team(24); theirs.find((p) => p.pos === 'QB').bars = 40;
  const r = F.packages(theirs.find((p) => p.pos === 'QB'), {mine, theirs, edge: 1}, 50); assert.equal(r.list.length, 0); assert.ok(r.why);
  const rich = team(36), poor = team(10); assert.equal(F.packages(poor[0], {mine: rich, theirs: poor, edge: 1}, 50).list.length, 0);
});
test('an NFL search only returns deals the club said yes to', () => {
  const assets = {players: [10, 30, 60].map((v, i) => ({id: i, v})), picks: [5, 12, 40].map((v) => ({pick: {round: v}, v}))}, seen = [];
  const ok = (d) => { const v = d.give.reduce((n, i) => n + assets.players[i].v, 0) + d.givePicks.reduce((n, p) => n + p.round, 0); const y = v >= 35; if (y) seen.push(d); return y; };
  const r = F.proPackages({id: 99, v: 34}, 3, assets, ok); assert.ok(r.length >= 2); for (const q of r) { assert.ok(seen.includes(q.deal)); assert.deepEqual(q.deal.get, [99]); assert.equal(q.deal.club, 3); }
});
test('contract talks: at their limit is a yes, over it costs patience', () => {
  assert.equal(C.answer({years: 2, pay: 10, bonus: 0}, 10).result, 'yes'); assert.equal(C.answer({years: 2, pay: 10, bonus: 4}, 12).result, 'yes'); assert.equal(C.answer({years: 1, pay: 10, bonus: 4}, 12).result, 'no');
  assert.equal(C.answer({years: 2, pay: 11, bonus: 0}, 10).result, 'close'); assert.equal(C.answer({years: 2, pay: 40, bonus: 0}, 10).lose, 2);
  for (let m = 1; m < 60; m++) assert.equal(C.answer(C.counter({years: 3, pay: 99}, m, 1), m).result, 'yes', 'they stand by their own offer');
  assert.ok(C.leverage({starter: true, rank: 1, trust: 90, luck: 0.5}) > C.leverage({starter: false, rank: 9, trust: 20, luck: 0.5}));
  assert.equal(C.ceiling(20, 1.2, 9, 1, 0), 9, 'never more than the cap room');
  assert.ok(C.open({left: 3, few: 1, pay: 10, market: 11})); assert.equal(C.open({left: 3, few: 1, pay: 10, market: 13}), ''); assert.equal(C.open({left: 1, few: 1, pay: 10, market: 5}), '');
});
