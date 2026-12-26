'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const game = path.join(__dirname, '../retro-bowl-ultimate/game');
require(game + '/js/rl27-xfactor-core.js'); require(game + '/js/rl27-celebrations.js');
const X = globalThis.RL27XFactorCore, D = globalThis.RL27Celebrations;
const rows = (f) => fs.readFileSync(game + '/html5game/v2/' + f, 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).slice(1).map((l) => l.split(',')).filter((r) => r.length > 9)
  .map((r) => X.star(r[1] + ' ' + r[2], r[4], [+r[7], +r[5], +r[6], +r[8]]));

test('the best are X-Factors, good players are Superstars, the rest are neither', () => {
  assert.equal(X.star("Ja'Marr Chase", 'WR', [10, 10, 10, 10]).tier, 'x');
  assert.equal(X.star('Jeremiah Smith', 'WR', [9, 10, 8, 10]).tier, 'x');
  assert.equal(X.star('Will Anderson Jr', 'DL', [8, 10, 10, 8]).tier, 'x');
  assert.equal(X.star('DeVonta Smith', 'WR', [9, 10, 6, 10]).tier, 's');
  assert.equal(X.star('Nobody Special', 'WR', [7, 7, 7, 7]), null);
  assert.equal(X.star('Josh Allen', 'OL', [4, 5, 5, 5]), null); // same name, other position
  assert.equal(X.star('Chris Jones', 'OLB', [6, 7, 9, 6]), null); // a namesake
});
test('anyone can grow into a star', () => {
  assert.equal(X.star('Rookie Kid', 'RB', [10, 9, 9, 9]).tier, 's');
  assert.equal(X.star('Rookie Kid', 'RB', [10, 10, 10, 9]).tier, 'x');
});
test('stars stay rare on the shipped rosters', () => {
  const pro = rows('nfl_rosters.csv'), college = rows('community_rosters.csv');
  const n = (l, t) => l.filter((s) => s && s.tier === t).length;
  assert.ok(n(pro, 'x') >= 40 && n(pro, 'x') <= 65, 'NFL X-Factors ' + n(pro, 'x'));
  assert.ok(n(college, 'x') >= 20 && n(college, 'x') <= 35, 'college X-Factors ' + n(college, 'x'));
  assert.ok(n(college, 's') + n(college, 'x') < college.length * 0.02);
});
test('every position has its own ability', () => {
  const names = Object.values(X.ABILITIES).map((a) => a.name);
  assert.equal(new Set(names).size, names.length);
  for (const p of ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'OLB', 'MLB', 'DB', 'S', 'K', 'P']) assert.ok(X.kind(p, 5));
});
test('a zone is earned, lasts, and can be lost', () => {
  const m = X.meter(X.star('Puka Nacua', 'WR', [9, 10, 9, 10]));
  assert.equal(m.add('catch'), ''); assert.equal(m.add('catch'), 'in'); assert.equal(m.add('catch'), ''); assert.ok(m.on);
  assert.equal(m.add('fumble'), 'out'); assert.ok(!m.on);
  const s = X.meter(X.star('DeVonta Smith', 'WR', [9, 10, 6, 10]));
  for (let i = 0; i < 9; i++) assert.equal(s.add('catch'), ''); // Superstars have no zone
});
test('dances stay on the canvas and use only the game\'s own colours', () => {
  const inks = new Set([0xff0000, 0x800000, 0x0000ff, 0x9e9e9e, 0x8080ff, 0x808080, 0xff00ff, 0x000080, 0x00ff00, 0xffff00, -1]);
  assert.ok(D.names.length >= 10);
  for (const id of D.names) for (let f = 0; f < D.DANCES[id].frames; f++) {
    const px = D.draw(D.DANCES[id].pose(f / D.DANCES[id].frames)), S = D.SIZE;
    assert.ok(px.every((v) => inks.has(v)), id);
    assert.ok(px.filter((v) => v >= 0).length > 60, id + ' is missing pieces at ' + f);
    for (let i = 0; i < S; i++) assert.ok(px[i] < 0 && px[i * S] < 0 && px[i * S + S - 1] < 0 && px[(S - 1) * S + i] < 0, id + ' touches the edge at ' + f);
  }
});
test('all 32 NFL clubs have an emblem of the right size', () => {
  const dir = game + '/html5game/fields/pro/NFL Logos/', files = fs.readdirSync(dir).filter((f) => /^[A-Z].*_/.test(f));
  assert.equal(files.length, 32);
  for (const f of files) { const b = fs.readFileSync(dir + f); assert.deepEqual([b.readUInt32BE(16), b.readUInt32BE(20)], [104, 104], f); }
});
