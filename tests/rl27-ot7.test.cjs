const test = require('node:test'), assert = require('node:assert'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-ot7-core.js'));
test('OT7 has all 16 teams, eight a side', () => {
  assert.equal(K.TEAMS.length, 16); assert.equal(K.conf('gold').length, 8); assert.equal(K.conf('diamond').length, 8);
  assert.equal(new Set(K.TEAMS.map(t => t.name)).size, 16); assert.equal(new Set(K.TEAMS.map(t => t.code)).size, 16);
  assert.ok(K.TEAMS.find(t => t.name === 'LO-PRO').power > K.TEAMS.find(t => t.name === 'LEVEL82').power);
});
test('a season always reaches one champion, with nobody playing on after two bracket losses', () => {
  const champs = {}, ends = {};
  for (let seed = 1; seed <= 600; seed++) {
    const s = K.create(seed % 16, seed * 7919); let g, n = 0;
    while ((g = K.next(s))) { assert.notEqual(g.a, g.b); K.simNext(s); assert.ok(++n < 20); }
    K.watchOut(s); assert.equal(s.phase, 'done'); assert.ok(K.TEAMS[s.champ]);
    assert.equal(s.games.filter(x => x.stage === 'conf').length, 28); // 14 games eliminate all but one of eight
    ['gold', 'diamond'].forEach(c => assert.equal(K.qualified(s, c).length, 4));
    assert.deepEqual(s.groups.flat().sort((a, b) => a - b), [...K.qualified(s, 'gold'), ...K.qualified(s, 'diamond')].sort((a, b) => a - b));
    K.TEAMS.forEach(t => assert.ok(K.record(s, t.id, 'conf').l <= 2));
    s.games.forEach(x => { assert.notEqual(x.sa, x.sb); assert.ok(x.sa != null); });
    champs[K.TEAMS[s.champ].name] = (champs[K.TEAMS[s.champ].name] || 0) + 1; ends[K.result(s)] = (ends[K.result(s)] || 0) + 1;
    assert.equal(K.result(s) === 'OT7 CHAMPIONS', s.champ === s.me);
    JSON.parse(JSON.stringify(s));
  }
  assert.ok(champs['LO-PRO'] > (champs['LEVEL82'] || 0)); assert.ok(Object.keys(champs).length > 6); assert.equal(Object.keys(ends).length, 5);
});
test('winning every game takes the title', () => { const s = K.create(3, 99); while (K.next(s)) K.finish(s, 35, 14, {}); assert.equal(s.champ, 3); assert.equal(K.record(s, 3).l, 0); });
test('a tie is refused and markers sit at the 25 and the 10', () => { const s = K.create(0, 5); assert.equal(K.finish(s, 14, 14), null); assert.equal(K.toGo(10), 15); assert.equal(K.toGo(27), 13); assert.equal(K.toGo(41), 9); });
