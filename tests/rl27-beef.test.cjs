const test = require('node:test'), assert = require('node:assert'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-beef-core.js'));
test('old NFL grudges work both ways and only for those pairs', () => { assert.ok(K.arch('Bears', 'Packers')); assert.ok(K.arch('Packers', 'Bears')); assert.ok(!K.arch('Bears', 'Jets')); assert.ok(!K.arch('', '')); });
test('your own rival makes any game hotter', () => { assert.ok(K.base('named', true, 80) > K.base('named', false)); assert.ok(K.base('', true, 0) > 0); assert.equal(K.base('', false), 0); });
test('no fights where they would hurt: kicks, tries, two minute drills', () => {
  const g = {heat: 90, fights: 0, since: 9, quarter: 1, seconds: 200, down: 1}; assert.ok(K.chance(g) > 0);
  for (const x of [{heat: 0}, {kicking: 1}, {down: 6}, {since: 2}, {fights: 3}, {quarter: 4, seconds: 50}, {quarter: 2, seconds: 20}]) assert.equal(K.chance(Object.assign({}, g, x)), 0, JSON.stringify(x));
  assert.ok(K.chance(Object.assign({}, g, {quarter: 3})) >= 0.3); assert.ok(K.chance(g) > K.chance(Object.assign({}, g, {heat: 20})));
});
test('walking away never costs you a flag, swinging never draws one on them', () => { for (let r = 0; r < 1; r += 0.05) { assert.notEqual(K.flag('walk', r), 'us'); assert.notEqual(K.flag('swing', r), 'them'); } });
test('fifteen yards or half the distance, never past a goal line', () => {
  assert.deepEqual(K.walkOff({at: 0, need: 7, down: 2}, false), {at: 15, need: 10, down: 1, yards: 15}); assert.deepEqual(K.walkOff({at: 0, need: 7, down: 2}, true), {at: -15, need: 22, down: 2, yards: 15});
  assert.deepEqual(K.walkOff({at: 42, need: 5, down: 3}, false), {at: 46, need: 4, down: 1, yards: 4});
  for (let at = -49; at < 50; at++) for (const off of [true, false]) { const w = K.walkOff({at, need: 5, down: 1}, off); assert.ok(w.at > -50 && w.at < 50 && w.need > 0, at + ' ' + off); }
});
test('fighters never stand on each other', () => { const l = K.slots(1000, 300, 3).flat(); l.forEach((a, i) => l.slice(i + 1).forEach(b => assert.ok(Math.abs(a[0] - b[0]) >= 20 || Math.abs(a[1] - b[1]) >= 30, a + ' ' + b))); });
test('a fight looks for open grass', () => { const c = K.clear(1000, 300, [{x: 1000, y: 300, down: true}]); assert.ok(Math.hypot(c.x - 1000, c.y - 300) > 30); });
test('high school: the last regular game, or his school', () => { const s = [{name: 'A'}, {name: 'B'}, {name: 'C'}, {name: 'D', playoff: 'R1'}]; assert.equal(K.schoolGame(s), 2); assert.equal(K.schoolGame(s, 'a'), 0); assert.equal(K.schoolGame([]), -1); });
test('every line fills in and nobody is quoted by a missing name', () => { const c = {last: 'Smith', rival: 'Jo Doe', handle: '@jdoe1', us: 'Ohio State', them: 'Michigan'}; for (const k in K.SAY) K.SAY[k].forEach((_, i, l) => { const t = K.say(k, c, (i + 0.5) / l.length); assert.ok(!/[{}]/.test(t) && !/undefined/.test(t), t); }); assert.equal(K.week(c, Math.random)[0].kind, 'troll'); });
test('starting it yourself: twice a game, never on kicks, and the flag is yours', () => { assert.ok(K.mayStart({down: 2})); assert.ok(!K.mayStart({down: 2, picked: 2})); assert.ok(!K.mayStart({down: 2, gap: 1})); assert.ok(!K.mayStart({down: 2, kicking: 1})); assert.ok(!K.mayStart({down: 6})); for (let r = 0; r < 1; r += 0.05) { assert.notEqual(K.flag('shove', r, true), 'them'); assert.notEqual(K.flag('talk', r), 'us'); } assert.ok(K.cost('swing', false, false, true).coach < K.cost('swing', false, false).coach); });
test('he answers trash talk three ways, and shoves more when it is heated', () => { const n = h => { let s = 0; for (let r = 0; r < 1; r += 0.01) s += K.react(r, h) === 'shove'; return s; }; assert.ok(n(90) > n(0)); assert.deepEqual([...new Set([0.05, 0.4, 0.95].map(r => K.react(r, 0)))], ['shove', 'back', 'walk']); });
