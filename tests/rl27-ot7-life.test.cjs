const test = require('node:test'), assert = require('node:assert'), path = require('path');
const dir = path.join(__dirname, '../retro-bowl-ultimate/game/js/');
const HK = require(dir + 'rl27-hs-core.js'), K = require(dir + 'rl27-ot7-core.js'), RV = require(dir + 'rl27-rival-core.js');
globalThis.RL27HsCore = HK; globalThis.RL27OT7Core = K; globalThis.RL27RivalCore = RV;
const schools = Array.from({length: 30}, (_, i) => ({uid: i, name: 'SCHOOL ' + i, stars: 1 + i % 5, state: 'GA'}));
let st, info = {seed: 9, school: 'Mine', state: 'GA', pos: 'WR', rivals: [], schools};
globalThis.RBC27Career = {exists: x => x != null, get: () => 0, set() {}, knobs: () => ({})};
globalThis.RBC27CareerSenior = {rowFor: s => ({uid: s.uid, name: s.name, stars: s.stars, interest: 50, offer: 0}), offers: s => s.rows.filter(r => !r.offer && r.interest >= 60).map(r => { r.offer = 1; return r.name; })};
globalThis.RBC27CareerRecruit = {state: () => st};
globalThis.RL27Hs = {ranks: () => ({rows: HK.board(info, 0, {name: 'Me Too', pos: 'WR', score: 90})})};
require(dir + 'rl27-ot7-life.js');
const L = globalThis.RL27OT7Life;
function career(stars) { st = {stars, week: 0, rows: [], pool: schools}; return {position: 'WR', fname: 'Me', lname: 'Too', journey: {hs27: {}, rival27: {n: 'Trey Vickers', pos: 'WR', stars: 4, h2h: {me: 0, him: 0}, log: [], heat: 30}}}; }
test('clubs only call players good enough for them, and everybody has somewhere to go', () => {
  career(1); assert.ok(K.TEAMS.some(t => L.invited(t.id))); assert.ok(!L.invited(4));
  career(4); assert.ok(K.TEAMS.every(t => L.invited(t.id)));
});
test('the squad is four different positions, never yours, and the same every time', () => {
  const h = career(4);
  K.TEAMS.forEach(t => { const a = L.squad(h, t.id); assert.equal(a.length, 4); assert.equal(new Set(a.map(m => m.pos)).size, 4); assert.ok(a.every(m => m.pos !== 'WR')); assert.deepEqual(a, L.squad(h, t.id)); });
});
test('the rival is on another club in your conference', () => { const h = career(4); K.TEAMS.forEach(t => { const s = K.create(t.id, 5); L.begin(h, s); assert.notEqual(s.rival.team, t.id); assert.equal(K.TEAMS[s.rival.team].conf, t.conf); }); });
test('big games bring interest and offers, bad ones do not, and trust helps later', () => {
  const run = grade => { const h = career(3), s = K.create(0, 5); L.begin(h, s); for (let i = 0; i < 6; i++) L.after(h, s, {a: 0, b: s.rival.team, sa: 28, sb: 14, stage: 'regular'}, {g: grade}); return {h, s, offers: st.rows.filter(r => r.offer).length}; };
  const good = run(15), bad = run(1); assert.ok(good.offers > 0); assert.equal(bad.offers, 0);
  assert.equal(good.s.rival.me, 6); assert.equal(good.h.journey.rival27.h2h.me, 6);
  const id = good.s.squad[0].id, row = RL27Hs.ranks().rows.find(r => r.id === id), school = {uid: 1, stars: 3, state: 'TX'};
  assert.ok(L.trust(good.h, id) >= 30); assert.ok(HK.peer({seed: 9, ot7: {[id]: 36}}, row, school, 0).i > HK.peer({seed: 9}, row, school, 0).i);
});
test('MVP and title go in the career book', () => { const h = career(4), s = K.create(3, 5); s.champ = 3; s.grades = [12, 13, 14]; L.close(h, s); assert.ok(s.mvp); assert.deepEqual(h.journey.titles27.map(t => t.name), ['OT7 Championship', 'OT7 MVP']); });
