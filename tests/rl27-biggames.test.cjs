'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '../retro-bowl-ultimate/game'); global.window = global;
global.RL27CommentaryCore = require(G + '/js/rl27-commentary-core.js'); require(G + '/js/rl27-voice.js');
const V = global.RL27Voice, Cups = require(G + '/js/rl27-cups.js');
test('each big game has its own welcome', () => {
  for (const s of ['super', 'natl', 'conf', 'semi', 'playoff', 'state']) assert.match(V.special({type: 'open', stage: s}, V.STAGES), new RegExp('^sp-' + s));
  assert.equal(V.special({type: 'open', stage: ''}, V.STAGES), '');
  const n = V.named({type: 'open', stage: 'playoff', bowl: 'rose', spoken: 'Texas', spokenOther: 'Utah'}, 'sp-playoff-open'); assert.ok(V.AGAINST.any.includes(n.splice(3, 1)[0])); assert.deepEqual(n, ['sp-rose', 'sp-playoff-open', 't-texas', 't-utah']);
  assert.deepEqual(V.named({type: 'open', stage: 'bowl', bowl: 'cotton'}, 'sp-bowl-open'), ['sp-cotton', 'sp-bowl-open']);
});
test('the first touchdown always gets a special call, later ones only now and then', () => {
  const e = {type: 'td', stage: 'super', kind: 'title'}; const r = Math.random; assert.match(V.special(e, V.STAGES), /^sp-super-td/); Math.random = () => 0.9; try { assert.equal(V.special(e, V.STAGES), ''); } finally { Math.random = r; }
  assert.equal(V.special({type: 'td', stage: 'natl', late: true, swing: 'goahead'}, V.STAGES), '');
});
test('every rivalry trophy has its picture', () => {
  for (const k in Cups.CUPS) { assert.match(k, /^\d+:\d+$/); assert.ok(fs.existsSync(G + '/html5game/trophies/rivalry/' + Cups.CUPS[k][0] + '.png'), k); }
  assert.equal(Cups.cup(71, 73).name, Cups.cup(73, 71).name); assert.equal(Cups.cup(1, 2), null);
});
