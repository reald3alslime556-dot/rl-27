const test = require('node:test'), assert = require('node:assert'), path = require('path');
const G = path.join(__dirname, '..', 'retro-bowl-ultimate', 'game', 'js'), C = require(path.join(G, 'rl27-class27.js')), K = require(path.join(G, 'rl27-hs-core.js'));
test('100 real seniors, nobody twice', () => { assert.equal(C.LIST.length, 100); assert.equal(new Set(C.LIST.map(r => r[0])).size, 100); });
test('they take the first spots at their position on their real team', () => {
  const S = 'QB RB WR WR WR TE OL OL OL OL OL DL DL DL DL OLB OLB MLB DB DB S S K P'.split(' ').map(pos => ({pos, name: 'x'}));
  C.put(S, 1903202); assert.deepEqual(S.filter(p => p.rl27_class).map(p => p.name).sort(), ['Julius Jones', 'Mark Matthews', 'Wyatt Smith']);
  S.filter(p => p.rl27_class).forEach(p => { for (const k of ['Skill', 'Strength', 'Speed', 'Stamina']) assert.ok(p['rb' + k] >= 1 && p['rb' + k] <= p['rbMax' + k] && p['rbMax' + k] <= 10); });
  assert.equal(C.school(1999999).length, 0); assert.equal(C.school(0).length, 0);
});
test('career board: real names on top for new careers only, with their real college picks', () => {
  const info = {seed: 5, school: 'X', state: 'SC', pos: 'QB', rivals: [], schools: [{uid: 38, name: 'Miami', stars: 5, state: 'FL'}, {uid: 142, name: 'Georgia', stars: 5, state: 'GA'}]};
  const old = K.board(info, 0, {name: 'Me', pos: 'QB', score: 90}).map(r => r.name); assert.ok(!old.includes('David Jacobs'));
  const now = K.board(Object.assign({real: C.board()}, info), 0, {name: 'Me', pos: 'QB', score: 90}), top = now.slice(0, 101).map(r => r.name);
  assert.ok(C.LIST.filter(r => top.includes(r[0])).length >= 95); const j = now.find(r => r.name === 'David Jacobs'); assert.equal(K.pledge(j, {}, 0), 38);
});
test('a top senior starts ahead of a made-up player', () => {
  const r = C.start([{pos: 'WR', stars: 5}, {pos: 'WR', stars: 3}, {pos: 'WR', stars: 4, rl27_class: 2027, rb_reserve: true}]);
  assert.equal(r[2].rb_reserve, false); assert.equal(r[1].rb_reserve, true); assert.ok(!r[0].rb_reserve);
});
test('recruits can be flipped, and Signing Day sends everybody to a school', () => {
  const schools = [{uid: 38, name: 'Miami', stars: 5, state: 'FL'}, {uid: 65, name: 'Texas Tech', stars: 4, state: 'TX'}], info = {seed: 6, school: 'X', state: 'SC', pos: 'QB', rivals: [], schools, real: C.board()};
  const rows = K.board(info, 0, {name: 'Me', pos: 'QB', score: 90}), who = n => rows.find(r => r.name === n), d = {seed: 5, peers: {}}, jb = who('Jalen Brewster'), dj = who('David Jacobs');
  assert.ok(K.going(dj, d, 38)); assert.ok(!K.going(jb, d, 38)); assert.ok(K.flips(jb, d, 38));
  d.peers[jb.id] = {i: 95, uid: 38, log: []}; assert.ok(K.going(jb, d, 38)); assert.ok(!K.flips(jb, d, 38));
  const out = K.send(rows, d, 38); assert.equal(out.length, 100); assert.equal(out.find(r => r.name === 'Jalen Brewster').uid, 38); assert.ok(out.every(r => r.uid != null));
  const row = C.row(out[0], 'Miami'); assert.equal(row.length, 15); for (let i = 5; i < 9; i++) assert.ok(+row[i] >= 1 && +row[i] <= +row[i + 4] && +row[i + 4] <= 10);
});
