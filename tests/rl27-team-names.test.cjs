'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('fs'), path = require('path');
const game = path.join(__dirname, '../retro-bowl-ultimate/game');
global.window = global;
global.RL27CommentaryCore = require(path.join(game, 'js/rl27-commentary-core.js'));
require(path.join(game, 'js/rl27-voice.js'));
const V = global.RL27Voice;
test('every team name has a clip', () => {
  for (const k of Object.keys(V.TEAMS)) assert.ok(fs.existsSync(path.join(game, 'html5game/sound/rl27', V.TEAMS[k] + '.mp3')), k);
  assert.equal(new Set(Object.values(V.TEAMS)).size, 104);
});
test('names as the game spells them', () => {
  assert.equal(V.called('49ers'), 't-niners');
  assert.equal(V.called('Michigan St'), 't-michigan-state');
  assert.equal(V.called('Texas A&M'), 't-texas-am');
  assert.equal(V.called('Miami'), 't-miami');
  for (const n of ['Miami (OH)', 'Duke', 'Texas State', '', null]) assert.equal(V.called(n), '');
});
test('every recorded school is a school in the game', () => {
  const have = new Set(fs.readFileSync(path.join(game, 'html5game/v2/lookup.csv'), 'utf8').split(/\r?\n/).map(r => V.called(r.split('\t')[1])));
  assert.equal([...have].filter(Boolean).filter(x => x !== 't-cardinals').length, 52);
});
test('where the name goes', () => {
  assert.deepEqual(V.named({type: 'final', spoken: 'Ravens'}, 'final'), ['t-ravens', 'final']);
  const n = V.named({type: 'open', spoken: 'Ravens', spokenOther: 'Saints'}, 'open'); assert.match(n[2], /^vs-/); assert.deepEqual([n[0], n[1], n[3], n.length], ['open', 't-ravens', 't-saints', 4]);
  assert.deepEqual(V.named({type: 'open', spoken: 'Ravens', spokenOther: 'Duke'}, 'open'), ['open']);
  assert.deepEqual(V.named({type: 'td', spoken: 'Duke'}, 'td1'), ['td1']);
  assert.deepEqual(V.named({type: 'sack', spoken: 'Ravens'}, 'sack1'), ['sack1']);
});
