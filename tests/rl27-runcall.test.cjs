'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const G = path.join(__dirname, '../retro-bowl-ultimate/game'), D = path.join(G, 'html5game/sound/rl27');
const K = require(path.join(G, 'js/rl27-commentary-core.js')), C = require(path.join(G, 'js/rl27-runcall-core.js'));
const w = {RL27CommentaryCore: K, setTimeout, console}; new Function('window', fs.readFileSync(path.join(G, 'js/rl27-voice.js'), 'utf8'))(w); const V = w.RL27Voice;

test('every yard line call is recorded and counts down in order', () => {
  for (const k in V.MARKS.first) for (const n of V.MARKS.first[k]) { assert.ok(fs.existsSync(path.join(D, n + '.mp3')), n); assert.ok(n.endsWith(k), n); }
  for (const t of V.MARKS.then) { assert.deepEqual(Object.keys(t).map(Number), [5, 10, 20, 30, 40]); for (const k in t) { assert.ok(fs.existsSync(path.join(D, t[k] + '.mp3')), t[k]); assert.match(t[k], new RegExp('[a-d]' + k + '$')); } }
  assert.equal(C.crossed(31, 29.5), 30); assert.equal(C.crossed(29.5, 28), 0); assert.equal(C.crossed(12, 4), 5); assert.equal(C.crossed(20, 20), 0);
});
test('only a breakaway is counted down', () => {
  assert.ok(C.away({ran: 15, gain: 14, ahead: 99})); assert.ok(!C.away({ran: 15, gain: 14, ahead: 2})); assert.ok(!C.away({ran: 6, gain: 5, ahead: 99})); assert.ok(C.away({ran: 3, gain: 30, pass: true, ahead: 20})); assert.ok(!C.away({ran: 3, gain: 30, pass: false, ahead: 20}));
});
test('beating several men is its own call', () => {
  assert.equal(C.call('miss', 1, 0), 'miss'); assert.equal(C.call('miss', 2, 0), 'miss'); assert.equal(C.call('miss', 3, 0), 'multi'); assert.equal(C.call('break', 1, 1), 'break'); assert.equal(C.call('truck', 2, 2), 'multi');
  for (const h of ['miss', 'truck', 'break', 'arm', 'multi']) assert.equal(K.keys({type: 'move', how: h}, V.CALLS)[0], 'move.' + h);
});
test('extra points and two-point tries fit the score', () => {
  const k = e => K.keys(e, V.CALLS)[0];
  assert.equal(k({type: 'xp', swing: 'tying'}), 'xp.tying'); assert.equal(k({type: 'xp', swing: 'goahead'}), 'xp.goahead'); assert.equal(k({type: 'xp', swing: 'rout'}), 'xp');
  assert.equal(k({type: 'xpmiss', late: true, close: true}), 'xpmiss.late'); assert.equal(k({type: 'xpmiss', late: true}), 'xpmiss');
  assert.equal(k({type: 'two', late: true, close: true}), 'two.late'); assert.equal(k({type: 'twogood', swing: 'goahead'}), 'twogood.goahead'); assert.equal(k({type: 'twono'}), 'twono');
});
test('a quarterback on the run is not called like a handoff', () => {
  const k = how => K.keys({type: 'scramble', how}, V.CALLS); assert.deepEqual(k('hot'), ['scramble.hot', 'scramble']); assert.deepEqual(k('late'), ['scramble.late', 'scramble']); assert.equal(k('first')[0], 'scramble.first'); assert.deepEqual(k(''), ['scramble']);
  assert.deepEqual(K.keys({type: 'loose', how: 'qb'}, V.CALLS), ['loose.qb', 'loose']); assert.deepEqual(K.keys({type: 'loose', how: ''}, V.CALLS), ['loose']);
  assert.match(fs.readFileSync(path.join(G, 'js/rl27-commentary.js'), 'utf8'), /gmlqb_rushing/);
});
test('a Division II region final is not the national title', () => {
  assert.equal(K.gameKind({cat: 'po', mid: '1.01', cid: 4101}).kind, 'playoff'); assert.equal(K.gameKind({cat: 'po', mid: '1.01', cid: 4000}).kind, 'title'); assert.equal(K.gameKind({cat: 'f', mid: '1.01', cid: 4100}).kind, 'title');
});
