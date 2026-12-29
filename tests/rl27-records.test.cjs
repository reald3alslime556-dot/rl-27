'use strict';
const {test} = require('node:test'), assert = require('node:assert'), path = require('node:path'), K = require(path.join(__dirname, '..', 'retro-bowl-ultimate/game/js/rl27-records-core.js'));
const nfl = K.marks('nfl', 'WR', {}, ''), at = id => nfl.find(e => e.id === id);
test('the real marks are the ones to beat', () => { assert.equal(at('nfl:season:yds').mark, 1964); assert.equal(at('nfl:game:yds').mark, 336); assert.equal(at('nfl:career:td').mark, 197); });
test('the tracker shows up only when it could happen today', () => {
  assert.equal(K.chase(nfl, {yds: 40}, {yds: 700}, {}, 8, 1), null); const c = K.chase(nfl, {yds: 20}, {yds: 1900}, {}, 16, 1); assert.equal(c.e.id, 'nfl:season:yds'); assert.equal(c.left, 45);
  assert.equal(K.chase(nfl, {yds: 250}, {yds: 400}, {}, 4, 1).e.id, 'nfl:game:yds');
});
test('a tie does not break it, one more does, and it only falls once', () => {
  assert.equal(K.fell(nfl, {yds: 60}, {yds: 64}, {yds: 1900}, {}, 1).length, 0); assert.equal(K.fell(nfl, {yds: 60}, {yds: 65}, {yds: 1900}, {}, 1)[0].id, 'nfl:season:yds');
  const own = K.marks('nfl', 'WR', {'nfl:season:yds': {v: 1990, y: 1}}, ''), e = own.find(q => q.id === 'nfl:season:yds'); assert.equal(e.mark, 1990); assert.equal(K.fell(own, {yds: 80}, {yds: 120}, {yds: 1900}, {}, 1).filter(q => q.span === 'season').length, 0);
});
test('a record he already broke today does not stop the game again', () => { const l = K.marks('nfl', 'WR', {}, ''), e = l.find(q => q.id === 'nfl:game:yds'); e.mark = 340; e.done = true; assert.equal(K.fell(l, {yds: 340}, {yds: 360}, {}, {}, 1).length, 0); assert.equal(K.chase(l, {yds: 340}, {}, {}, 1, 1), null); });
