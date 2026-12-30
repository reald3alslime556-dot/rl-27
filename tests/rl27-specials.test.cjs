'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-specials-core.js'));
test('both games have a full lineup and no name twice', () => { for (const teams of [K.LEGENDS, K.MASCOTS]) { const all = teams.flatMap((t) => { assert.deepEqual(Object.keys(t).map((k) => k), ['QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'S', 'K']); assert.ok(t.OL.length === 5); return Object.values(t).flat(); }); assert.equal(new Set(all.map((p) => p.name)).size, all.length); all.forEach((p) => assert.ok(p.ovr >= 90 && p.ovr <= 99 && p.name.includes(' '))); } });
test('every mascot has a head that fits the grid', () => { K.MASCOTS.flatMap((t) => Object.values(t).flat()).forEach((p) => assert.ok(K.head(p.head).length > 60, p.head)); Object.values(K.ART).forEach(([, g]) => { const r = g.split('|'); assert.equal(r.length, 11); r.forEach((x) => assert.equal(x.length, 12)); }); Object.keys(K.ART).forEach((k) => K.head(k).forEach((p) => assert.match(p[2], /^#[0-9A-F]{6}$/))); });
test('the head follows the helmet frame by frame', () => { assert.deepEqual(K.spot(37, 0), [0.5, -12.5]); assert.ok(K.spot(45, 7.6)); assert.equal(K.spot(99999, 0), null); });
test('7-on-7, the Pro Bowl and the All-American Game each have their own calls', () => { const src = require('fs').readFileSync(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-voice.js'), 'utf8'); for (const s of ['ot7', 'probowl', 'allstar']) for (const k of ['open', 'td', 'int', 'sack', 'win.td', 'final']) assert.ok(src.includes(`'${k}.${s}': [`), k + '.' + s); });

test('every OT7 team and both All-American teams have their own touchdown calls', () => {
  globalThis.document = undefined; if (!globalThis.RL27Voice) { require('../retro-bowl-ultimate/game/js/rl27-commentary-core.js'); require('../retro-bowl-ultimate/game/js/rl27-voice.js'); }
  const V = globalThis.RL27Voice, O = require('../retro-bowl-ultimate/game/js/rl27-ot7-core.js'), names = O.TEAMS.map((t) => t.name).concat(['TEAM ROSES', 'TEAM PEARLS']), clips = new Set();
  for (const n of names) { assert.match(V.called(n), /^t-/, n); clips.add(V.called(n)); assert.match(V.team({type: 'td', spoken: n, walkoff: true}), /^tw-/); }
  assert.equal(clips.size, 18);
});
