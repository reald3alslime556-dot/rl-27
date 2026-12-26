'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test'), assert = require('node:assert');
const K = require('../retro-bowl-ultimate/game/js/rl27-recruit-core.js');
const mid = () => 0.5;
const man = (ref = '12-1-5-9') => K.meet({ref, uid: 12, name: 'Ray Cole', pos: 'WR', stars: 3, age: 19}, 'w1');
const fair = {playing: 1, winning: 0.7, nil: 0.7, friend: 0.8, gap: 0};
const other = f => K.TOPICS.map(t => t.id).find(t => t !== K.nature(f.ref).likes && t !== K.nature(f.ref).hates);

test('nature is fixed by the player and never contradicts itself', () => {
  for (let i = 0; i < 400; i++) {
    const n = K.nature('p' + i);
    assert.notEqual(n.likes, n.hates);
    assert.deepEqual(n, K.nature('p' + i));
  }
});
test('talk he loves beats small talk, talk he hates hurts', () => {
  const n = K.nature(man().ref), gain = t => K.chat(man(), t, 'w1', mid).bond;
  assert.ok(gain(n.likes) > gain(other(man())));
  assert.ok(gain(n.hates) < 0);
});
test('one text, one hangout and one pitch a week', () => {
  const f = man(); f.bond = 50;
  for (const act of [k => K.chat(f, 'ball', k, mid), k => K.hang(f, k, mid), k => K.pitch(f, 'friend', fair, k, mid)]) {
    assert.ok(act('w1')); assert.equal(act('w1'), null); assert.ok(act('w2'));
  }
});
test('no pitching a stranger', () => assert.equal(K.pitch(man(), 'nil', fair, 'w1', mid), null));
test('the right pitch lands harder, and a false one backfires', () => {
  const at = (angle, facts) => { const f = man(); f.bond = 50; f.interest = 30; return K.pitch(f, angle, facts, 'w1', mid).interest; };
  const want = K.nature(man().ref).wants, not = K.ANGLES.map(a => a.id).find(a => a !== want);
  assert.ok(at(want, fair) > at(not, fair));
  assert.ok(at(want, Object.assign({}, fair, {[want]: 0.1})) < 0);
});
test('a season of real effort usually lands him, neglect never does', () => {
  let yes = 0;
  for (let i = 0; i < 300; i++) {
    const f = man('ref' + i), n = K.nature(f.ref);
    for (let w = 1; w <= 12; w++) {
      K.week(f);
      K.chat(f, f.bond >= K.K.likeBond ? n.likes : 'life', 'w' + w); K.hang(f, 'w' + w);
      if (w > 4) K.pitch(f, f.bond >= K.K.wantBond ? n.wants : 'friend', fair, 'w' + w);
    }
    if (K.decide([f], 5)[0].result === 'coming') yes++;
  }
  assert.ok(yes > 200, 'landed ' + yes + ' of 300');
  const cold = man(); for (let w = 0; w < 12; w++) K.week(cold);
  assert.equal(K.chance(cold), 0); assert.equal(cold.bond, 0);
});
test('never more than the roster or the yearly limit allows', () => {
  const crew = Array.from({length: 6}, (_, i) => Object.assign(man('x' + i), {bond: 100, interest: 100}));
  const count = room => K.decide(crew, room, () => 0).filter(d => d.result === 'coming').length;
  assert.equal(count(10), K.K.maxLand); assert.equal(count(1), 1); assert.equal(count(0), 0);
});
