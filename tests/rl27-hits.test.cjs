'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test'), assert = require('node:assert'), J = '../retro-bowl-ultimate/game/js/';
const H = require(J + 'rl27-hits-core.js'), T = require(J + 'rl27-trade-core.js'); const box = {}; new Function('window', require('node:fs').readFileSync(require('node:path').join(__dirname, J, 'rl27-xfactor-core.js'), 'utf8'))(box); const X = box.RL27XFactorCore;
const soft = {power: 4, star: 0}, hard = {power: 10, star: 0}, small = {tough: 4, arms: 0}, tank = {tough: 10, arms: 2};
test('stronger hitters and star hitters do more damage', () => {
  for (const f of ['fumble', 'helmet']) { assert.ok(H[f](hard, small) > H[f](soft, tank)); assert.ok(H[f]({power: 7, star: 0.16}, small) > H[f]({power: 7, star: 0}, small)); }
  for (let p = 1; p <= 10; p++) for (let t = 1; t <= 10; t++) for (const s of [0, 0.16]) { const a = {power: p, star: s}, q = {tough: t, arms: 1}; assert.ok(H.fumble(a, q) <= 0.42 && H.helmet(a, q) <= 0.5 && H.big(a, q, 9) <= 0.4 && H.big(a, q, 0) >= 0.01); }
});
test('only a runner with a stiff arm left can beat the hit stick', () => { assert.equal(H.stiffed(hard, small), 0); assert.ok(H.stiffed(soft, tank) > H.stiffed(hard, tank)); });
test('a normal tackle is seldom a big hit', () => { const p = H.big({power: 7, star: 0}, {tough: 7}, 2.4); assert.ok(p > 0.04 && p < 0.12); });
test('two kinds of star at every spot on defense', () => {
  const k = (pos, bars) => X.star('Nobody', pos, bars).kind;
  assert.equal(k('DL', [10, 9, 9, 10]), 'EDGE'); assert.equal(X.kind('DL', [6, 10, 10, 10]), 'DL'); assert.equal(X.kind('OLB', [8, 10, 7, 10]), 'HIT'); assert.equal(k('MLB', [9, 9, 10, 10]), 'LB');
  assert.equal(k('DB', [10, 9, 9, 10]), 'LOCK'); assert.equal(X.kind('DB', [8, 9, 10, 10]), 'CB'); assert.equal(X.kind('S', [9, 10, 6, 10]), 'THUMP'); assert.equal(k('S', [10, 9, 10, 10]), 'S');
  for (const a of ['EDGE', 'DL', 'HIT', 'LB', 'LOCK', 'CB', 'THUMP', 'S']) { const q = X.ABILITIES[a]; assert.ok(q.name && q.text && q.zone && q.zoneText && q.need); assert.ok(q.name.length <= 14 && q.zone.length <= 14); }
  for (const key of ['rush', 'lock', 'close', 'hit']) assert.ok(X.POWER[key][0] < X.POWER[key][1] && X.POWER[key][1] < X.POWER[key][2]);
});
test('clubs hold on to their best, and named clubs come first', () => {
  assert.equal(T.stance({rank: 1, start: true, trust: 60}), 'no'); assert.equal(T.stance({rank: 1, start: true, trust: 20}), 'slow'); assert.equal(T.stance({rank: 30, start: false, trust: 60}), 'open');
  const r = {year: 1, week: 3, stance: 'no'}; assert.ok(!T.listening(r, 1, 4) && T.listening(r, 1, 5) && T.listening(r, 2, 1));
  const d = [0, 1, 2, 3, 4, 5].map(club => ({club, gap: -1})); for (let i = 0; i < 50; i++) { const o = T.pick(d, [4, 5], Math.random); assert.equal(o.length, 3); assert.deepEqual(o.slice(0, 2).map(q => q.club).sort(), [4, 5]); }
});
