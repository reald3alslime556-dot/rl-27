const test = require('node:test'), assert = require('node:assert/strict');
const K = require('../retro-bowl-ultimate/game/js/rl27-role-core.js'), L = require('../retro-bowl-ultimate/game/js/rl27-ladder-core.js');
test('a big game is a big game at every position, and a quiet one is not', () => {
  const big = {QB: {yds: 210, td: 3}, RB: {rushYds: 75, rushTd: 1}, WR: {yds: 65, td: 1, rec: 5}, TE: {yds: 50, td: 1, rec: 4}, OL: {blocks: 7}, DL: {tackles: 3, sacks: 2}, EDGE: {tackles: 3, sacks: 2}, LB: {tackles: 7, sacks: 1}, DB: {int: 2, tackles: 2}, S: {int: 2, tackles: 2}, K: {fg: 3, fga: 3, xp: 2}};
  Object.keys(big).forEach(p => { assert.ok(K.score(p, big[p]) >= K.BIG, p); assert.ok(K.score(p, {}) < K.BIG); assert.ok(K.say(p, big[p]).length > 2); });
});
test('three big nights earn a nickname once, and the same game never counts twice', () => {
  const b = K.fresh(); let named = 0;
  for (let i = 0; i < 5; i++) { const e = {pos: 'WR', line: {yds: 100, td: 1, rec: 6}, won: true, foe: 'X', y: 1, k: 'g' + i}, r = K.night(b, e); if (r.name && !b.nick) { named++; b.nick = 'SHOWTIME'; b.ask = 0; } assert.equal(K.night(b, e), null); }
  assert.equal(named, 1); assert.equal(b.g, 5); assert.equal(b.big, 5); assert.equal(K.level(b), 2);
  ['QB', 'WR', 'K', 'S', 'EDGE'].forEach(p => { for (let s = 0; s < 20; s++) assert.equal(new Set(K.nicks(p, s)).size, 3); });
  assert.equal(K.clean('  the <b>kid</b>  '), 'THE BKIDB'); assert.ok(K.clean('A'.repeat(40)).length <= 16);
});
test('a new coach always changes your job, and three good games master it', () => {
  Object.keys(K.ROLES).forEach(p => K.ROLES[p].forEach(r => { for (let i = 0; i < 10; i++) assert.notEqual(K.give(p, r.id, i / 10).id, r.id); assert.ok(r.goal && r.d && r.film); assert.equal(typeof r.ok({}, false), 'boolean'); }));
  const b = {id: 'chain'}; let m = 0; for (let i = 0; i < 5; i++) { const r = K.game(b, 'WR', {rec: 6}, true, 'k' + i); if (r.mastered) m++; assert.equal(K.game(b, 'WR', {rec: 6}, true, 'k' + i), null); } assert.equal(m, 1); assert.equal(b.hit, 5);
  assert.ok(K.talks(100) > K.talks(10)); assert.ok(K.talks(0) >= 0.15 && K.talks(500) <= 0.85);
});
test('the ladder: up one at a time, a belt at the top, and you can lose it', () => {
  const all = Array.from({length: 80}, (_, i) => ({n: 'Man ' + i, ovr: 99 - Math.floor(i / 3)})), b = L.build('WR', all, 'Man 0');
  assert.equal(b.men.length, 10); assert.equal(new Set(b.men.map(m => m.n)).size, 10); assert.ok(!b.men.some(m => m.n === 'Man 0')); assert.equal(b.at, 11); assert.equal(L.next(b), b.men[9]);
  L.play(b, false, 'a'); assert.equal(b.at, 11); assert.ok(L.done(b, 'a') && !L.done(b, 'b')); let r; for (let i = 0; i < 10; i++) r = L.play(b, true, 'w' + i, [4, 1]); assert.equal(b.at, 1); assert.ok(r.belt); assert.equal(b.top, 1); assert.equal(L.board(b)[0], null); assert.equal(L.board(b).length, 11);
  assert.ok(L.play(b, true, 'x').kept); const foe = L.next(b).n; r = L.play(b, false, 'y'); assert.ok(r.lost); assert.equal(b.at, 2); assert.equal(b.men[0].n, foe); assert.equal(b.men.length, 10); assert.equal(L.next(b).n, foe);
  assert.ok(L.build('DB', all.slice(0, 11), 'none').men.length === 10); assert.equal(L.build('DB', all.slice(0, 5), 'x'), null);
});
