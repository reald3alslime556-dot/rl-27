const test = require('node:test'), assert = require('node:assert'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-buzz-core.js'));
const stars = Array.from({length: 60}, (_, i) => ({name: 'Player ' + i, pos: ['QB', 'WR', 'DB', 'LB', 'OL'][i % 5], uid: 900000 + i % 32, ovr: 86 + i % 14, skin: 1}));
const base = {first: 'Jordan', last: 'Hill', line: '5 REC 88 YDS 2 TD', win: true, opp: 'SFE', ot7: true, rival: 'Trey Vickers', mates: ['A B'], coaches: ['Army coach'], crowd: K.crowd(stars, 'WR', 'x', 2)};
let n = 1; const rnd = () => (n = n * 16807 % 2147483647) / 2147483647;
test('guests are stars, one a club, never linemen, and the same for the same game', () => {
  const a = K.crowd(stars, 'WR', 'seed', 3); assert.equal(a.length, 3); assert.deepEqual(a, K.crowd(stars, 'WR', 'seed', 3)); assert.ok(a.every(p => p.ovr >= 88 && p.pos !== 'OL')); assert.equal(new Set(a.map(p => p.uid)).size, 3);
});
test('a bad night gets nothing, a great one gets everybody, and never too much', () => {
  assert.equal(K.posts({...base, grade: 4}, rnd).posts.length, 0); assert.equal(K.posts({...base, grade: null, win: false}, rnd).posts.length, 0); let great = 0, good = 0;
  for (let i = 0; i < 300; i++) { const a = K.posts({...base, grade: 14}, rnd), b = K.posts({...base, grade: 9}, rnd); great += a.posts.length; good += b.posts.length; assert.ok(a.interest <= 16); assert.ok(a.posts.some(p => p.page === 'ot')); }
  assert.ok(great > good * 1.4);
});
test('every post tags you or names you, has a full thread, and leaves no blanks', () => {
  for (let i = 0; i < 400; i++) for (const line of [base.line, '']) K.posts({...base, line, grade: i % 2 ? 14 : 9}, rnd).posts.forEach(p => {
    assert.match(p.text, /@jhill|COOKED|Hill|HILL/); assert.doesNotMatch(p.text, /[{}]|undefined|\. \.|^\./); assert.deepEqual(p.re.map(r => r.role), ['FAN', 'RIVAL', 'COACH', 'TEAMMATE']); if (p.kind === 'nfl') assert.match(p.text, /^Shared your highlight.*Tagged @jhill\.$/);
  });
});
