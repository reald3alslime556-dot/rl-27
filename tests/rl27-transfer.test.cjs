'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const K = require('../retro-bowl-ultimate/game/js/rl27-transfer-core.js'), dir = path.join(__dirname, '../retro-bowl-ultimate/game/js');
const file = p => path.join(dir, fs.readdirSync(dir).find(f => f.startsWith(p)));
const row = (uid, interest) => ({uid, name: 'S' + uid, nil: 1000, interest});
const at = o => K.status(Object.assign({left: 3, used: 0, limit: 3, year: 2, week: 5, games: 4}, o));
test('when you can move', () => {
  assert.equal(at({}), 'season'); assert.equal(at({phase: 0}), 'open'); assert.equal(at({week: 1, games: 0}), 'open'); assert.equal(at({week: 1, games: 1}), 'season');
  assert.equal(at({year: 1, week: 0, games: 0}), 'season'); assert.equal(at({left: 1}), 'season'); assert.equal(at({left: 0}), 'senior'); assert.equal(at({used: 3}), 'used'); assert.equal(at({pro: {}}), 'pro');
});
test('good games bring schools closer, bad games push them away', () => {
  const run = g => K.week([row(1, 50)], g, () => 0.625)[0].interest; assert.ok(run(14) > run(9) && run(9) > run(6) && run(6) > run(2)); assert.equal(run(null), 50);
});
test('one call a week per school', () => { const r = row(1, 50); assert.equal(K.call(r, 'w1'), 8); assert.equal(K.call(r, 'w1'), 0); assert.ok(r.nil > 1000); assert.equal(K.call(r, 'w2'), 8); });
test('a school you ask for always gets on the list, once', () => {
  const full = [1, 2, 3, 4, 5, 6, 7].map(i => row(i, i * 10)), out = K.add(full, row(9, 5)); assert.equal(out.length, 7); assert.ok(out.some(r => r.uid === 9) && !out.some(r => r.uid === 1)); assert.equal(K.add(out, row(9, 5)), out);
});
test('the portal is offered before your last season, up to three moves', () => {
  const L = require(file('pcc23eb8')), s = n => ({transfers: n, seasons: [{g: 12, rating: 80}]}), k = {crTransferMax: 3, crTransferTrust: 35};
  assert.equal(L.portalReason(s(0), k, {coach: 60, eligibility: 1}), 'open'); assert.equal(L.portalReason(s(0), k, {coach: 60, eligibility: 0}), null); assert.equal(L.portalReason(s(3), k, {coach: 60, eligibility: 2}), null);
});
test('a transfer rebuilds your schedule', () => assert.match(fs.readFileSync(file('pb572446f'), 'utf8'), /m\.gmlfixturelist = fresh/));
