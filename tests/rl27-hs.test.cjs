'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test'), assert = require('node:assert'), fs = require('node:fs'), path = require('node:path');
const K = require('../retro-bowl-ultimate/game/js/rl27-hs-core.js');
const schools = Array.from({length: 60}, (_, i) => ({uid: i, name: 'School ' + i, stars: 1 + i % 5, state: i % 2 ? 'SC' : 'GA'}));
const info = {seed: 77, school: 'Byrnes', state: 'SC', pos: 'WR', rivals: ['Gaffney', 'Dorman'], schools};
const me = s => ({name: 'Jordan Hill', first: 'Jordan', pos: 'WR', score: s, nat: 100});
const lo = () => 0.01, hi = () => 0.99;
const row = o => Object.assign({uid: 3, name: 'School 3', stars: 4, interest: 60, offer: true, visited: false}, o);
const fresh = () => ({seed: 77, mail: {}, peers: {}, mates: {}, camps: {left: K.K.camps, week: -1, list: []}, news: []});

test('the board has you, your teammates and your rivals, and more stars rank higher', () => {
  const rows = K.board(info, 3, me(K.rate(4, 4))), mine = rows.filter(r => r.id === 'me');
  assert.equal(mine.length, 1); assert.equal(rows.filter(r => r.tag === 'mate').length, 5); assert.ok(rows.some(r => r.tag === 'rival'));
  const nat = s => K.board(info, 3, me(K.rate(s, s))).find(r => r.id === 'me').nat;
  assert.ok(nat(5) < nat(4) && nat(4) < nat(3) && nat(3) < nat(2));
  assert.deepEqual(K.board(info, 3, me(90)), K.board(info, 3, me(90)));
});
test('one to three different schools watch a game', () => {
  for (let i = 0; i < 200; i++) { const u = K.scouts([row()], schools, 4, Math.random); assert.ok(u.length >= 1 && u.length <= 3); assert.equal(new Set(u).size, u.length); }
});
test('a big game in front of a coach raises NIL and can promise a role; a bad one does not', () => {
  const r = row(), out = K.impress(r, 15, lo); assert.ok(out.nil > 0 && r.nilUp > 0); assert.ok(out.promise && r.promise >= 1);
  const b = row(), bad = K.impress(b, 4, lo); assert.ok(!bad.nil && !bad.promise && !b.promise);
  const many = row(); for (let i = 0; i < 40; i++) K.impress(many, 16, lo); assert.ok(many.nilUp <= K.K.nilCap && many.promise <= 2);
});
test('a coach answers once a week', () => {
  const d = fresh(), st = {week: 2, rows: [row()]};
  assert.ok(K.answer(d, st, 3, K.ASKS[0].id, lo)); assert.equal(K.answer(d, st, 3, K.ASKS[1].id, lo), null);
  st.week = 3; assert.ok(K.answer(d, st, 3, K.ASKS[1].id, lo));
});
test('you can get a teammate an offer', () => {
  const mate = K.board(info, 2, me(90)).find(r => r.tag === 'mate');
  const yes = K.vouch(fresh(), {week: 2, rows: [row()]}, 3, mate, true, lo), no = K.vouch(fresh(), {week: 2, rows: [row()]}, 3, mate, false, hi);
  assert.equal(yes.ok, true); assert.equal(no.ok, false);
});
test('recruited players join up to the limit, and leave the list if you switch', () => {
  const d = fresh(), school = {uid: 3, name: 'School 3', stars: 5, state: 'SC'}, rows = K.board(info, 1, me(95));
  const open = rows.filter(r => r.id !== 'me' && r.tag !== 'mate' && K.pledge(r, d, 1) == null).slice(0, 9);
  assert.ok(K.pitch(d, open[0], school, K.ANGLES[0].id, me(95), 1, lo).gain > 0); assert.equal(K.pitch(d, open[0], school, K.ANGLES[0].id, me(95), 1, lo), null);
  open.forEach(r => { K.peer(d, r, school, 1).i = 100; });
  for (let i = 0; i < 6; i++) K.decide(d, rows, school, true, lo);
  assert.equal(K.joined(d, 3).length, K.K.maxJoin); K.moved(d); assert.equal(K.joined(d, 3).length, 0);
});
test('camps reward good drills and are limited', () => {
  assert.equal(K.drill(K.LAP[0] / 2, 0), 100); assert.equal(K.drill(0, 0), 5);
  const go = s => { const d = fresh(), r = row({offer: false, interest: 40}); K.camp(d, {week: 1, rows: [r]}, r, s, {}, () => false); return [d, r]; };
  const [d, good] = go([95, 95, 95]), [, bad] = go([5, 5, 5]);
  assert.ok(good.interest > 40 && bad.interest < 40); assert.ok(!K.campOpen(d, 1) && K.campOpen(d, 2)); assert.equal(d.camps.left, K.K.camps - 1);
});
test('the pages load after the core, and captions stay off', () => {
  const g = path.join(__dirname, '../retro-bowl-ultimate/game'), html = fs.readFileSync(g + '/index.html', 'utf8');
  assert.ok(html.indexOf('js/rl27-hs-core.js') > 0 && html.indexOf('js/rl27-hs-core.js') < html.indexOf('js/rl27-hs.js'));
  assert.match(fs.readFileSync(g + '/js/rl27-commentary.js', 'utf8'), /captions: false/);
});
test('a guaranteed start holds through week 4', () => {
  const dir = path.join(__dirname, '../retro-bowl-ultimate/game/js'), src = fs.readFileSync(path.join(dir, fs.readdirSync(dir).find(f => f.startsWith('p8599111'))), 'utf8');
  const box = {}; new Function('window', 'globalThis', 'module', src)(box, box, undefined);
  const B = Object.values(box).find(v => v && v.rotation && v.takeSnap); assert.ok(B);
  const k = {crRepFreshness: 70, crRepFatigue: 0.1, crBattleMargin: 3, crPracticeGameReps: 9, crBackupGameReps: 4};
  const rivals = [90, 89, 88, 87, 86].map(score => ({score})), depth = {me: 40, parts: {}, rivals, best: rivals[2]};
  const s = pledge => ({position: 'WR', journey: {offer: {pledge}}});
  assert.equal(B.rotation(s('GUARANTEED STARTER'), k, depth, '2026:4', true, 100).starter, true);
  assert.equal(B.rotation(s('GUARANTEED STARTER'), k, depth, '2026:5', true, 100).starter, false);
  assert.equal(B.rotation(s(''), k, depth, '2026:2', true, 100).starter, false);
});
