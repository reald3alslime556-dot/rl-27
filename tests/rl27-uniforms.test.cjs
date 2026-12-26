'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const file = path.join(__dirname, '../retro-bowl-ultimate/game/html5game/v2/uniforms_default_CO.txt');
const lines = fs.readFileSync(file, 'utf8').replace(/\r/g, '').trim().split('\n').map((l) => l.split('\t'));
const keys = lines[0], teams = lines.slice(1).map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] || ''])));
const parts = ['helmet', 'mask', 'logo', 'shirt', 'sleeve', 'pants', 'stripe', 'socks1', 'socks2'];
test('every college team has a full home, road and alternate uniform', () => {
  assert.equal(teams.length, 427);
  for (const t of teams) for (const kit of ['home', 'away', 'alt1']) for (const p of parts)
    assert.match(t[`${kit}_${p}`], /^\$[0-9a-f]{6}$/, `${t.name} ${kit} ${p}`);
});
test('home and road jerseys never look alike', () => {
  for (const t of teams) { assert.equal(t.away_shirt, '$ffffff', t.name); assert.notEqual(t.home_shirt, '$ffffff', t.name); }
});
test('famous uniforms are right', () => {
  const look = (n, k) => { const t = teams.find((x) => x.name === n); return ['helmet', 'shirt', 'pants'].map((p) => t[`${k}_${p}`]); };
  assert.deepEqual(look('Alabama', 'home'), ['$9e1b32', '$9e1b32', '$ffffff']);
  assert.deepEqual(look('Texas', 'home'), ['$ffffff', '$bf5700', '$ffffff']);
  assert.deepEqual(look('Michigan', 'away'), ['$00274c', '$ffffff', '$ffcb05']);
});
