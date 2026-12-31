const test = require('node:test'), assert = require('node:assert/strict'), K = require('../retro-bowl-ultimate/game/js/rl27-yard-core.js');
test('two captains pick five each and nobody plays twice', () => {
  for (let i = 0; i < 200; i++) {
    let left = K.KIDS.slice(); const t = [[], []]; for (let n = 0; n < 10; n++) { const s = n % 2, k = K.pick(left, t[s], Math.random); assert.ok(left.includes(k)); t[s].push(k); left = left.filter(q => q !== k); }
    assert.equal(new Set(t[0].concat(t[1]).map(k => k.id)).size, 10); assert.ok(t[0].some(k => k.b[4] >= 8) && t[1].some(k => k.b[4] >= 8), 'somebody can throw');
    [K.OFF, K.DEF].forEach(j => { const l = K.lineup(t[0], j), all = [].concat(...Object.values(l)); assert.equal(all.length, 5); assert.equal(new Set(all).size, 5); });
  }
});
test('the best arm throws, and you can keep your own job', () => {
  const men = ['rocket', 'tank', 'slim', 'cannon', 'jules'].map(id => K.KIDS.find(k => k.id === id)), l = K.lineup(men, K.OFF); assert.equal(l.QB[0].id, 'cannon'); assert.equal(l.C[0].id, 'tank'); assert.equal(K.lineup(men, K.OFF, {tank: 'WR'}).WR.some(k => k.id === 'tank'), true);
});
test('first to 21 wins, a tie keeps going, and things are only hit up close', () => {
  assert.ok(!K.over([20, 6])); assert.ok(K.over([21, 6])); assert.ok(!K.over([21, 21])); assert.ok(K.over([22, 21]));
  Object.values(K.PLACES).forEach(p => p.things.forEach(t => { assert.ok(t.x > 340 && t.x < 2260 && t.y >= 140 && t.y <= 474); assert.equal(K.hit(p.things, t.x, t.y), t); })); assert.equal(K.hit(K.PLACES.street.things, 1000, 300), null);
});
