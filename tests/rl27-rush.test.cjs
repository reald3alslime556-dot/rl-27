const test = require('node:test'), assert = require('node:assert'), path = require('path'), fs = require('fs'), G = path.join(__dirname, '../retro-bowl-ultimate/game/js/'), K = require(G + 'rl27-rush-core.js');
const S = require(G + fs.readdirSync(G).find(f => f.startsWith('p287d4')));
const rush = (steps) => { const m = K.man(); steps.forEach(e => K.step(m, Object.assign({d: 90, past: 5, engaged: false, linemen: 0}, e))); return m; }, many = (n, e) => Array.from({length: n}, () => e);
test('a pressure is a sack, a hit or a hurry, once a play', () => {
  assert.deepEqual(K.pass(rush(many(60, {engaged: true})), 'done', true), {rushes: 1}); const h = rush([...many(40, {engaged: true}), {d: 20, past: 60}, {d: 18, past: 62}]);
  assert.equal(K.pass(h, 'done', true).hurries, 1); assert.equal(K.pass(h, 'done', true).pressures, 1); assert.equal(K.pass(h, 'inc', true).forced, 1); K.step(h, {late: 5, d: 10}); assert.equal(K.pass(h, 'done', true).qbHits, 1); assert.equal(K.pass(h, 'done', true).hurries, undefined);
  const s = K.pass(h, 'sack', true); assert.deepEqual([s.pressures, s.qbHits, s.tfl], [1, 1, 1]); const late = K.man(); K.step(late, {late: 40, d: 5}); assert.equal(K.pass(late, 'done', true).pressures, undefined);
});
test('wins need a beaten block, in time; two men on him is a double team', () => {
  assert.equal(K.pass(rush([...many(50, {engaged: true}), ...many(10, {past: 20})]), 'done', true).rushWins, 1); assert.equal(K.pass(rush([...many(200, {engaged: true}), ...many(10, {past: 20})]), 'done', true).rushWins, undefined);
  assert.equal(K.pass(rush(many(60, {past: 20})), 'done', true).rushWins, undefined); assert.equal(K.pass(rush(many(60, {engaged: true, linemen: 2})), 'done', true).doubled, 1); assert.equal(K.pass(rush([...many(45, {engaged: true, linemen: 2}), ...many(60, {engaged: true})]), 'done', true).doubled, undefined);
});
test('a linebacker in coverage did not rush', () => { assert.deepEqual(K.pass(rush(many(60, {past: -60})), 'done', false), {}); });
test('run stops and tackles for loss', () => { assert.deepEqual(K.tackle(-2, true), {tfl: 1, runStops: 1}); assert.deepEqual(K.tackle(2, true), {runStops: 1}); assert.deepEqual(K.tackle(6, true), {}); assert.deepEqual(K.tackle(1, false), {}); });
test('a sackless game with pressures grades well, and sacks still count more', () => {
  const g = (o) => S.performance(Object.assign({position: 'DL', tackles: 2, sacks: 0}, o)); assert.ok(g({pressures: 6, forced: 2, rushes: 25}) > g({}) + 4); assert.ok(g({pressures: 1, qbHits: 1, tfl: 1, sacks: 1}) > g({pressures: 1})); assert.equal(g({sacks: 1, pressures: 1, qbHits: 1, tfl: 1}), g({sacks: 1}));
});
test('simulated games agree with their own sacks', () => { for (let i = 0; i < 300; i++) for (const p of ['DL', 'LB']) { const l = S.simulateLine(p, 1 + i % 5); assert.ok(l.pressures >= l.sacks && l.qbHits + l.hurries === l.pressures && l.rushes >= l.pressures && l.tfl >= l.sacks && l.rushWins <= l.rushes, JSON.stringify(l)); } assert.equal(S.simulateLine('DB', 3).rushes, undefined); });
test('season totals carry every one of them', () => { const t = S.totals([{pressures: 3, rushes: 20, sacks: 1}, {pressures: 4, rushes: 25}], 'DL'); assert.equal(t.pressures, 7); assert.equal(t.rushes, 45); });
test('league guesses are steady and never below the sacks', () => { for (let i = 0; i < 50; i++) { assert.equal(K.guess(5, 8, 80, i), K.guess(5, 8, 80, i)); assert.ok(K.guess(5, 8, 80, i) >= 5); } assert.ok(K.say({rushes: 20, pressures: 6}).length > 5); });
