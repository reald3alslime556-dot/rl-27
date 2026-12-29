'use strict';
const {test} = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const G = path.join(__dirname, '..', 'retro-bowl-ultimate', 'game'), F = require(path.join(G, 'js/rl27-faces.js')), L = require(path.join(G, 'js/rl27-faces-list.js')), N = require(path.join(G, 'js/rl27-numbers.js')), V = require(path.join(G, 'js/rl27-level.js'));
const table = JSON.parse(fs.readFileSync(path.join(G, 'html5game/v2/numbers.json'), 'utf8')), stars = Object.fromEntries(L.stars.split(' ').map(k => [k, 1]));
test('every star and every spare face has a picture', () => {
  for (const k of Object.keys(stars)) assert.ok(fs.existsSync(path.join(G, 'html5game/faces', k + '.png')), k);
  for (let s = 0; s < 3; s++) for (let i = 0; i < L.bank; i++) assert.ok(fs.existsSync(path.join(G, 'html5game/faces', `any-${s}-${i}.png`)));
});
test('stars get their own face, others a steady one in their skin tone', () => {
  assert.equal(F.pick(L, stars, 'Patrick Mahomes', 1), 'patrick-mahomes'); assert.equal(F.pick(L, stars, "Ja'Marr Chase", 0), 'jamarr-chase'); assert.match(F.pick(L, stars, 'Aaron Jones Sr.', 0), /^(any-0-\d+)?$/);
  let fresh = 0; for (let i = 0; i < 400; i++) fresh += F.pick(L, stars, 'Player Number' + i, 1) ? 1 : 0; assert.ok(fresh > 150 && fresh < 250);
  const a = F.pick(L, stars, 'Bobby Nobody', 2, 3, 0); assert.equal(a, F.pick(L, stars, 'Bobby Nobody', 2, 3, 0)); assert.ok(new Set([0, 1, 2, 3, 4, 5].map(x => F.pick(L, stars, 'Bobby Nobody', 2, x, 0))).size > 2); assert.equal(F.pick(L, stars, 'Coach', 1), '');
});
test('real numbers, by team when two men share a name', () => {
  assert.equal(N.real(table, 'Patrick Mahomes', 900005), 15); assert.equal(N.real(table, 'Josh Allen', 900000), 17); assert.equal(N.real(table, 'Arch Manning', 0), 16); assert.equal(N.real(table, 'A.J. Brown', 900002), 1); assert.equal(N.real(table, 'Made Up', 1), -1);
  for (const v of Object.values(table)) for (const n of typeof v === 'number' ? [v] : Object.values(v)) assert.ok(n >= 0 && n <= 99);
});
test('made-up players wear a legal number and never copy a teammate', () => {
  const men = []; for (let i = 0; i < 55; i++) men.push({name: 'Player ' + 'abcdefghij'[i % 10] + 'klmnop'[i % 6] + i, pos: 1 + i % 10, uid: 1}); men.push({name: 'Patrick Mahomes', pos: 1, uid: 900005}, {name: 'Me Myself', pos: 4, uid: 1, own: 11});
  const out = N.team(table, men); assert.equal(new Set(out).size, out.length); assert.equal(out[55], 15); assert.equal(out[56], 11); men.slice(0, 10).forEach((m, i) => { if (m.pos === 5) assert.ok(out[i] >= 50 && out[i] <= 79); });
});
test('digits are drawn three wide', () => { let n = 0; assert.equal(N.dots(15, () => n++), 7); assert.ok(n > 15); assert.equal(N.dots(8, () => {}), 3); });
test('the fifth level has a name in both worlds', () => { assert.equal(V.name(5, true), 'HALL OF FAME'); assert.equal(V.name(5, false), 'LEGEND'); assert.equal(V.name(4, true), 'MVP'); });
