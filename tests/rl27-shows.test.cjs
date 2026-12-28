const test = require('node:test'), assert = require('node:assert'), path = require('path');
const J = f => require(path.join(__dirname, '../retro-bowl-ultimate/game/js', f));
const K = J('rl27-rival-core.js'), M = J('rl27-moves-core.js');
test('the rival is the closest recruit at your position', () => {
  const rows = [{id: 'me', name: 'A B', pos: 'QB', nat: 20}, {id: 1, name: 'C D', pos: 'QB', nat: 40}, {id: 2, name: 'E F', pos: 'QB', nat: 25}, {id: 3, name: 'G H', pos: 'WR', nat: 21}, {id: 4, name: 'I J', pos: 'QB', nat: 21, tag: 'mate'}];
  assert.equal(K.choose(rows, rows[0]).name, 'E F'); assert.equal(K.choose([rows[0]], rows[0]), null);
});
test('weeks are won on points since last week, byes do not count, seasons crown one of you', () => {
  const r = K.make({name: 'E F'}, 'QB');
  assert.equal(K.week(r, 30, 20, 'c1').won, true); assert.equal(K.week(r, 40, 45, 'c1').won, false); assert.equal(K.week(r, 60, 45, 'c1').won, null);
  assert.deepEqual(r.duel, {me: 1, him: 1}); assert.equal(K.week(r, 5, 9, 'c2').crown, 'me'); assert.equal(r.crowns.me, 1); assert.equal(r.duel.him, 2);
});
test('calling him out pays when you win and costs when you lose', () => {
  const r = K.make({name: 'E F'}, 'QB'); r.stake = 'call'; assert.ok(K.decide(r, 20, 10).fx.fans > 0); assert.equal(r.stake, null); r.stake = 'call'; assert.ok(K.decide(r, 5, 10).fx.rep < 0);
});
test('head to head and names in every line', () => {
  const r = K.make({name: 'Eli Ford'}, 'QB'); assert.equal(K.met(r, 21, 14), true); assert.equal(K.met(r, 7, 7), null); assert.deepEqual(r.h2h, {me: 1, him: 0});
  Object.keys(K.SAY).forEach(k => K.SAY[k].forEach((_, i, a) => assert.ok(!/[{}]|undefined/.test(K.say(k, r, 'Jo Hill', i / a.length, '200 YDS')))));
  assert.equal(K.handle(r), '@eford1');
});
test('trench moves: ratings matter, repeats are weaker, nothing is certain', () => {
  const hi = {speed: 9, strength: 9, skill: 9}, lo = {speed: 3, strength: 3, skill: 3};
  assert.ok(M.beat('swim', hi, lo) > M.beat('swim', lo, hi)); assert.ok(M.beat('spin', hi, hi, true) < M.beat('spin', hi, hi, false)); assert.ok(M.beat('swim', hi, lo, false, 1) <= 0.88);
  assert.ok(M.strip(hi, lo, 2) <= 0.34); assert.ok(M.strip(lo, hi, 0) >= 0.04);
});
test('stars make the special catch more often', () => { let a = 0, b = 0; for (let i = 0; i < 100; i++) { a += M.grab('one', 6, 0, i / 100) > 0; b += M.grab('one', 6, 2, i / 100) > 0; } assert.ok(b > a && a > 10); });
test('strip: a quick swipe any way counts, slow drags only steer', () => {
  const path = (dx, dy, ms) => Array.from({length: 7}, (_, i) => ({x: 100 + dx * i / 6, y: 100 + dy * i / 6, t: 1000 + ms * i / 6}));
  for (const [x, y] of [[60, 0], [-60, 0], [0, 60], [5, -60]]) assert.ok(M.flick(path(x, y, 120), 40)); assert.ok(!M.flick(path(60, 0, 900), 40)); assert.ok(!M.flick(path(12, 8, 100), 40)); assert.ok(!M.flick([], 40));
});
test('bull rush: strength wins it, and a stronger man drives faster', () => {
  const big = {speed: 2, strength: 10, skill: 5}, quick = {speed: 10, strength: 3, skill: 5}, ol = {speed: 3, strength: 6, skill: 5}; assert.ok(M.beat('bull', big, ol) > M.beat('swim', big, ol)); assert.ok(M.beat('bull', quick, ol) < M.beat('spin', quick, ol)); assert.ok(M.bullPace(big, ol) > M.bullPace(quick, ol)); assert.ok(M.beat('bull', big, ol, true) < M.beat('bull', big, ol));
});
