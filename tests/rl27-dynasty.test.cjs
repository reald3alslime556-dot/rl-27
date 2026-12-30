'use strict';
const test = require('node:test'), assert = require('node:assert/strict');
const F = require('../retro-bowl-ultimate/game/js/rl27-feud-core.js'), B = require('../retro-bowl-ultimate/game/js/rl27-battle-core.js');
const rng = (s) => () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
test('the feud starts with a rivalry game, then a conference one', () => {
  assert.equal(F.school([{uid: 1, prestige: 50}, {uid: 2, prestige: 50, conf: true}, {uid: 3, prestige: 50, rivalry: true, conf: true}], 50, 'x').uid, 3); assert.equal(F.school([], 50, 'x'), null);
  assert.notEqual(F.who('a', [F.who('a').n]).n, F.who('a').n);
});
test('he goes after your best open recruit and your answer matters', () => {
  const l = [{id: 1, board: 1, status: 0, stars: 3, user: 60, suitors: [[9, 40]]}, {id: 2, board: 1, status: 0, stars: 4, user: 50, suitors: [[8, 40]]}, {id: 3, board: 0, status: 0, stars: 5, user: 90}, {id: 4, board: 1, status: 1, stars: 5, user: 90}];
  const p = F.target(l, 9, 1); assert.equal(p.id, 2); F.push(p, 9, 13, 44); assert.equal(p.suitors.find((s) => s[0] === 9)[1], 44);
  assert.ok(F.answer(p, 9, 'fly', 0).good && p.user === 65); F.answer(p, 9, 'let', 0.9); assert.equal(p.user, 60); for (let i = 0; i < 30; i++) F.answer(p, 9, 'call', 0); assert.ok(p.user <= 96);
  const full = {suitors: [[1, 9], [2, 8], [3, 7], [4, 6], [5, 5]]}; F.push(full, 9, 10); assert.equal(full.suitors.length, 5); assert.ok(!full.suitors.some((s) => s[0] === 5));
});
test('you can flip one of his', () => {
  const p = {id: 5, status: 1, to: 9, stars: 4, user: 20, suitors: [[9, 80]]}; assert.equal(F.prey([p], 9, 1)[0], p); const o = F.odds(p, 50); assert.ok(o > 0.1 && o < 0.5);
  assert.equal(F.raid(p, 9, true).t, 'HE DECOMMITTED'); assert.equal(p.status, 0); assert.ok(p.user > F.best(p)[1]); assert.equal(p.board, 1);
});
const man = (id, pos, v, backup) => ({id, pos, backup, ok: true, speed: v, strength: v, skill: v, stamina: v});
test('only close jobs are open, quarterback first', () => {
  const l = [man('a', 'QB', 6), man('b', 'QB', 5.2, true), man('c', 'RB', 9), man('d', 'RB', 3, true), man('e', 'S', 5), man('f', 'S', 5, true)]; const q = B.find(l, 3); assert.deepEqual(q.map((x) => x.pos), ['QB', 'S']); assert.equal(q[0].a, 'a');
});
test('three days point to the better man most of the time', () => {
  let hit = 0, n = 0; const r = rng(7), a = man('a', 'QB', 6), b = man('b', 'QB', 6, true); for (let i = 0; i < 600; i++) { const q = B.start({pos: 'QB', a: 'a', b: 'b'}, r); for (let d = 0; d < 3; d++) { const s = B.day(q, a, b, 0, r); assert.ok(s[0] !== s[1] && s[0] >= 20 && s[0] <= 100); } const t = B.truth(q, a, b); if (!t) continue; n++; const g = B.total(q); hit += (g[0] > g[1] ? 1 : 2) === t; } assert.ok(hit / n > 0.68 && hit / n < 0.95, String(hit / n));
});
test('growth respects his ceiling', () => { assert.equal(B.grow({speed: 5, strength: 5, skill: 7, stamina: 4}, {speed: 9, strength: 9, skill: 7, stamina: 9}), 'speed'); assert.equal(B.grow({speed: 5}, {speed: 5, strength: 0, skill: 0, stamina: 0}), ''); });

test('a team with no backups gets three close newcomers at different jobs', () => {
  const men = ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'OLB', 'MLB', 'DB', 'S'].map((pos, i) => ({id: 'p' + i, pos, ok: true, backup: false, speed: 6, strength: 6, skill: 6, stamina: 6}));
  for (let i = 0; i < 40; i++) {
    const w = require('../retro-bowl-ultimate/game/js/rl27-battle-core.js'), l = w.spots(men, 3, Math.random);
    assert.equal(l.length, 3); assert.equal(new Set(l.map(q => q.pos)).size, 3);
    const jobs = w.find(men.concat(l.map((q, k) => Object.assign({id: 'n' + k, pos: q.pos, ok: true, backup: true}, q.r))), 3);
    assert.equal(jobs.length, 3); l.forEach(q => Object.keys(q.r).forEach(k => assert.ok(q.max[k] >= q.r[k])));
  }
  assert.equal(require('../retro-bowl-ultimate/game/js/rl27-battle-core.js').spots(men, 0, Math.random).length, 0);
});
