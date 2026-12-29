const test = require('node:test'), assert = require('node:assert'), J = '../retro-bowl-ultimate/game/js/', K = require(J + 'rl27-gameday-core.js'), V = require(J + 'rl27-returns.js'), D = require(J + 'rl27-detail-core.js'), B = require(J + 'rl27-band-core.js');
test('theme games are the same every time you ask and rivalries get more of them', () => {
  const g = {home: 76, away: 71, year: 2027, week: 12, rival: true, kinds: ['blackout', 'colorout']}; assert.deepEqual(K.theme(g), K.theme(g)); let r = 0, n = 0;
  for (let u = 0; u < 400; u++) { if (K.theme({...g, home: u})) r++; if (K.theme({...g, home: u, rival: false})) n++; } assert.ok(r > 250 && n > 40 && n < 130, r + ' ' + n);
});
test('a school with no themes never gets one, and a pink out waits for October', () => {
  for (let u = 0; u < 200; u++) { assert.equal(K.theme({home: u, away: 1, year: 2027, week: 3, rival: true, kinds: []}), null); const t = K.theme({home: u, away: 1, year: 2027, week: 2, hs: true, rival: true}); if (t) { assert.notEqual(t.kind, 'pinkout'); assert.ok(K.paint(t.kind, '112233', 'ffffff')); } }
});
test('every school has a tradition that can be drawn', () => { Object.values(K.LIVE).forEach((t) => { if (t.b && t.when !== 'fly' && t.b !== 'wagon') assert.ok(K.BEAST[t.b], t.b); assert.ok(t.t && t.d); }); assert.equal(K.custom(71).when, 'flags'); assert.equal(K.prop(38), 'chain'); });
test('return stats add up and the long one is kept', () => {
  const a = V.add({}, 20, false), b = V.add({}, 45, true), t = D.add(a, b); assert.deepEqual([t.ret, t.retYds, t.retTd, t.retLong], [2, 65, 1, 45]); assert.match(D.say('WR', t), /2 for 65 yards, long of 45, 1 touchdown/); assert.ok(V.muff({fair: true, crowd: 300, hands: 9}) < V.muff({crowd: 20, wet: true, hands: 1}));
});
test('schools share famous songs or get a march of their own', () => { assert.notDeepEqual(B.score(301), B.score(302)); assert.ok(B.title(71, 'Michigan')); });
