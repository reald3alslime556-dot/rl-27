const test = require('node:test'), assert = require('node:assert'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-probowl-core.js'));
const pos = ['QB', 'RB', 'WR', 'WR', 'WR', 'TE', 'OL', 'DL', 'OLB', 'MLB', 'DB', 'DB', 'S', 'S', 'K'], people = [];
for (let c = 0; c < 32; c++) pos.forEach((p, i) => people.push({id: c * 100 + i, name: 'P' + c + '-' + i, pos: p, club: c, ovr: 70 + (c * 7 + i * 3) % 28, pts: (c * 13 + i * 5) % 300}));
test('two full teams, the right conference, nobody twice, no linemen or kickers', () => {
  const t = K.pick(people); t.forEach((team, c) => { const l = K.list(team); assert.equal(l.length, 22); assert.equal(new Set(l.map(p => p.id)).size, 22); assert.ok(l.every(p => K.conf(p.club) === c && !['OL', 'DL', 'K'].includes(p.pos))); });
});
test('a great season gets you in, votes help, a bad one does not', () => {
  const me = {id: 9999, name: 'Me', pos: 'QB', club: 20, ovr: 84, pts: 20}; assert.equal(K.has(K.pick(people.concat(me)), 9999), -1);
  assert.equal(K.has(K.pick(people.concat({...me, ovr: 95, pts: 300})), 9999), 1); assert.equal(K.has(K.pick(people.concat(me), {9999: 60}), 9999), 1);
});
test('a simulated Pro Bowl never ties', () => { for (let i = 0; i < 500; i++) { const [a, b] = K.sim(Math.random); assert.notEqual(a, b); assert.ok(a >= 20 && a < 60); } });
