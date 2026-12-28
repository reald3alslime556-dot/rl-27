const test = require('node:test'), assert = require('node:assert'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-ownplay-core.js'));
test('the coach has to trust you, and it is twice a game', () => { assert.ok(!K.unlocked(64)); assert.ok(K.unlocked(65)); assert.ok(!K.unlocked(undefined)); assert.equal(K.USES, 2); });
test('only players who touch the ball get a play, and it is theirs', () => {
  ['QB', 'RB', 'WR', 'TE'].forEach(p => assert.ok(K.can(p))); ['OL', 'EDGE', 'LB', 'DB', 'K'].forEach(p => assert.ok(!K.can(p)));
  assert.equal(K.tidy({who: 'rb'}, 'WR').who, 'w1'); assert.equal(K.tidy({who: 'w2', kind: 'jet'}, 'QB').who, 'w2'); assert.equal(K.tidy({who: 'te', kind: 'screen'}, 'QB').who, 'rb');
});
test('a broken save still gives a playable play', () => { const o = K.tidy({kind: 'x', form: 5, routes: {w1: 'nope'}, name: '<b>'}, 'QB', "O'Neal"); assert.equal(o.kind, 'jet'); assert.equal(o.name, "O'NEAL SPECIAL"); assert.equal(o.routes.w1, 'route_post'); });
test('you are always WR1, whatever slot you line up in', () => { [9, 11, 8].forEach(me => assert.equal(K.slots('WR', me, 8, 10).w1, me)); const s = K.slots('WR', 11, 8, 10); assert.equal(new Set(Object.values(s)).size, 5); });
test('nobody lines up on top of anybody, in every play, to either side', () => {
  for (const kind of ['jet', 'screen']) for (const who of ['w1', 'w2', 'w3', 'te', 'rb']) for (const side of ['top', 'bottom']) for (const dir of [1, -1]) {
    if (kind === 'screen' && who === 'te') continue; const o = Object.assign(K.tidy({kind, who, side}, 'QB'), {who}), p = K.plan(o, K.slots('QB', 0, 8, 10), 300), at = {1: [1300 - dir * 60, 300]};
    for (let i = 0; i < 5; i++) at[i + 3] = [1300 - dir * 10, 300 + (i - 2) * 15]; K.place(p, dir, 1300, 300, (n, x, y) => { at[n] = [x, y]; });
    const l = Object.values(at); assert.equal(l.length, 11); l.forEach((a, i) => { assert.ok((a[0] - 1300) * dir < 0, 'onside'); l.slice(i + 1).forEach(b => assert.ok(Math.hypot(a[0] - b[0], a[1] - b[1]) >= 14, `${kind} ${who} ${side}`)); });
  }
});
test('the record adds up', () => { const o = K.tidy({}, 'RB'); K.record(o, 12, false); K.record(o, 40, true); assert.deepEqual([o.calls, o.yds, o.best, o.td], [2, 52, 40, 1]); });
test('good nights earn trust, bad ones cost it', () => { assert.equal(K.earned(14, true), 6); assert.equal(K.earned(3, false), -2); assert.ok(50 + 4 * K.earned(11, true) >= K.TRUST); });
