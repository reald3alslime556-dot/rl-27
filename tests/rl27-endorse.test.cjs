const test = require('node:test'), assert = require('node:assert/strict');
const K = require('../retro-bowl-ultimate/game/js/rl27-endorse-core.js');
const seq = (...v) => { let i = 0; return () => v[i++ % v.length]; };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
test('every category has two brands and every player can reach one', () => {
  K.CATS.forEach(c => assert.equal(K.of(c[0]).length, 2)); assert.ok(Math.min(...K.BRANDS.map(b => b.need)) <= 10);
  const rookie = K.star({fame: 20, rep: 50, fans: 800, ovr: 72, start: false, pos: 'OL'}), mvp = K.star({fame: 95, rep: 85, fans: 60000, ovr: 97, start: true, pos: 'QB', award: true});
  assert.ok(rookie >= 10 && rookie < 35, String(rookie)); assert.ok(mvp >= 90, String(mvp));
});
test('star power pays: a bigger name gets a bigger offer', () => { const b = K.brand('glacier'), lo = K.quote(b, 50, seq(.5)), hi = K.quote(b, 90, seq(.5)); assert.ok(hi.year > lo.year * 1.4); assert.ok(lo.sign > 0 && lo.big > 0 && lo.years >= 1 && lo.years <= 3); });
test('asking for more: yes under their limit, one warning, then they walk', () => {
  let o = {b: 'glacier', year: 1000000, years: 2, sign: 200000, big: 15000, luck: 1, asks: 0, left: 3}; const a = K.ask(o, 80); assert.ok(a.year > o.year && !a.firm);
  o = Object.assign({}, o, {luck: 0}); const f = K.ask(o, 50); assert.equal(f.year, o.year); assert.equal(f.firm, 1); assert.equal(K.ask(f, 50), null);
  let r = Object.assign({}, o, {luck: 1}), n = 0; while (r && n < 20) { r = K.ask(r, 100); n++; } assert.ok(n <= 6, 'cannot be pushed forever');
});
test('a season pays 18 weeks, whatever the marks', () => {
  assert.equal(K.due({year: 1, week: 1}, {year: 1, week: 2}), 1); assert.equal(K.due({year: 1, week: 17}, {year: 1, week: 22}), 2); assert.equal(K.due({year: 1, week: 19}, {year: 2, week: 1}), 0); assert.equal(K.due({year: 1, week: 10}, {year: 2, week: 1}), 9);
  let t = 0; for (let w = 1; w < 23; w++) t += K.due({year: 3, week: w}, {year: 3, week: w + 1}); assert.equal(t, 18);
  const d = {year: 1800000, shot: 0}; assert.equal(K.weekly(d, 5), 100000); assert.equal(K.weekly(d, 11), 50000); d.shot = 1; assert.equal(K.weekly(d, 11), 100000);
});
test('big games by position', () => {
  assert.ok(K.big('QB', {yards: 300})); assert.ok(!K.big('QB', {yards: 200, touchdowns: 1})); assert.ok(K.big('OLB', {sacks: 1})); assert.ok(K.big('S', {int: 1})); assert.ok(K.big('DL', {tackles: 5})); assert.ok(K.big('OL', {games: 1})); assert.ok(!K.big('OL', null));
  ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'OLB', 'MLB', 'DB', 'S', 'K', 'P'].forEach(p => assert.ok(K.goal(p).length < 34));
});
test('calls: never two deals in a category, never more than three offers', () => {
  const e = {deals: [{b: 'stride'}], offers: [], cool: {crunch: 2}};
  for (let i = 0; i < 200; i++) { e.offers = e.offers.concat(K.calls(e, 100, rnd, i === 0)); assert.ok(e.offers.length <= 3); e.offers.forEach(o => { assert.notEqual(K.brand(o.b).cat, 'cleats'); assert.notEqual(o.b, 'crunch'); }); assert.equal(new Set(e.offers.map(o => o.b)).size, e.offers.length); if (i % 3 === 0) e.offers.shift(); }
  assert.equal(K.calls({deals: [], offers: [], cool: {}}, 5, rnd, true).length, 0);
});
test('commercials: cool never flops, funny sometimes does', () => { let flop = 0, viral = 0; for (let i = 0; i < 400; i++) { assert.ok(K.take('cool', 50, rnd).fans > 0); const f = K.take('funny', 50, rnd); if (f.mood === 'flop') flop++; if (f.mood === 'viral') viral++; } assert.ok(flop > 20 && flop < 200, String(flop)); assert.ok(viral > 40, String(viral)); });
