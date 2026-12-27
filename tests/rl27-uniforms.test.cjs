'use strict';
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const file = path.join(__dirname, '../retro-bowl-ultimate/game/html5game/v2/uniforms_default_CO.txt');
const lines = fs.readFileSync(file, 'utf8').replace(/\r/g, '').trim().split('\n').map((l) => l.split('\t'));
const keys = lines[0], teams = lines.slice(1).map((r) => Object.fromEntries(keys.map((k, i) => [k, r[i] || ''])));
const parts = ['helmet', 'mask', 'logo', 'shirt', 'sleeve', 'pants', 'stripe', 'socks1', 'socks2'];
test('every college team has a full home and road uniform', () => {
  assert.equal(teams.length, 427);
  for (const t of teams) for (const kit of ['home', 'away']) for (const p of parts)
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
test('Ohio State and Oregon use only colors they wear', () => {
  const look = fs.readFileSync(path.join(path.dirname(file), 'lookup.csv'), 'utf8').split(/\r?\n/).map((l) => l.split('\t'));
  for (const [name, a, b] of [['Ohio State', 'ba0c2f', 'a7b1b7'], ['Oregon', '007030', 'fee11a']]) {
    const t = teams.find((x) => x.name === name), ok = new Set([a, b, 'ffffff', '000000']);
    // Oregon also wore Night Forest, Green Strike, chrome and charcoal pieces in 2026
    if (name === 'Oregon') for (const c of ['0e2a22', '4cf03a', '154733', 'c8ccd0', '3b3f45']) ok.add(c);
    for (const k of keys) if (parts.includes(k.split('_')[1]) && t[k]) assert.ok(ok.has(t[k].slice(1)), `${name} ${k} ${t[k]}`);
    const row = look.find((r) => r[1] === name); assert.deepEqual([row[5].toLowerCase(), row[8].toLowerCase()], [a, b]);
  }
});

test('alternates are written out by hand, never filled in by mixing pieces', () => {
  const list = fs.readFileSync(path.join(__dirname, '../tools/college-uniforms.txt'), 'utf8');
  assert.doesNotMatch(list + fs.readFileSync(path.join(__dirname, '../tools/build-college-uniforms.py'), 'utf8'), /alts=\d|def mix/);
  const look = (n) => { const t = teams.find((x) => x.name === n); return ['home', 'away', ...Array.from({ length: 10 }, (_, i) => `alt${i + 1}`)].filter((k) => t[`${k}_helmet`]).length; };
  assert.equal(look('Oregon'), 12); assert.equal(look('Tennessee'), 4);
  for (const n of ['Alabama', 'Texas', 'Penn State', 'USC', 'LSU', 'Auburn']) assert.equal(look(n), 2, n); // no alternate worn in 2026
});

test('Oregon wears its 12 uniforms of 2026, in game order', () => {
  const t = teams.find((x) => x.name === 'Oregon'), n = {'007030': 'green', fee11a: 'yellow', ffffff: 'white', '000000': 'black', c8ccd0: 'silver', '0e2a22': 'forest'};
  const got = ['home', 'away', ...Array.from({ length: 10 }, (_, i) => `alt${i + 1}`)].map((k) => ['helmet', 'shirt', 'pants'].map((p) => n[t[`${k}_${p}`].slice(1)]).join(' '));
  assert.deepEqual(got, ['yellow green yellow', 'green white green', 'green green green', 'silver white white', 'forest forest forest', 'green black green',
    'yellow white white', 'black black white', 'silver white black', 'black black silver', 'yellow white yellow', 'silver green green']);
  const wings = fs.readFileSync(path.join(path.dirname(file), '../helmet/helmet.csv'), 'utf8').split(/\r?\n/).find((l) => l.startsWith('130,')).split(',').slice(1);
  assert.deepEqual(wings.map((w, i) => (w ? null : i)).filter((i) => i != null), [0, 1, 9]);
});
