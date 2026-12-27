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
test('no team has more than 12 uniforms, and none are repeated', () => {
  let most = 0;
  for (const t of teams) {
    const kits = ['home', 'away', ...Array.from({ length: 10 }, (_, i) => `alt${i + 1}`)].filter((k) => t[`${k}_helmet`]).map((k) => parts.map((p) => t[`${k}_${p}`]).join());
    assert.equal(new Set(kits).size, kits.length, t.name); most = Math.max(most, kits.length);
  }
  assert.equal(most, 12);
});
test('Ohio State and Oregon use only their official colors everywhere', () => {
  const look = fs.readFileSync(path.join(path.dirname(file), 'lookup.csv'), 'utf8').split(/\r?\n/).map((l) => l.split('\t'));
  for (const [name, a, b] of [['Ohio State', 'ba0c2f', 'a7b1b7'], ['Oregon', '007030', 'fee11a']]) {
    const t = teams.find((x) => x.name === name), ok = new Set([a, b, 'ffffff', '000000']);
    for (const k of keys) if (parts.includes(k.split('_')[1]) && t[k]) assert.ok(ok.has(t[k].slice(1)), `${name} ${k} ${t[k]}`);
    const row = look.find((r) => r[1] === name); assert.deepEqual([row[5].toLowerCase(), row[8].toLowerCase()], [a, b]);
  }
});
