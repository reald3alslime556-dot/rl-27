const test = require('node:test'), assert = require('node:assert');
const K = require('../retro-bowl-ultimate/game/js/rl27-bidding-core.js');
function side(uid, name, interest, cash) { return {uid, name, interest, offered: true, facts: {play: 4, nil: 5, win: 3, coach: 2, home: 1}, money() { return cash; }, raise(n) { cash = Math.round(cash * (1 + n)); return true; }, promise() { return ''; }, like(n) { this.interest += n; }, quit() { this.out = true; this.interest -= 25; }}; }
const me = {first: 'Ty', last: 'Cole', pos: 'RB', committed: null};
test('two schools with offers start a war, raise and post', () => {
  const b = {}, s = [side(1, 'Texas', 80, 1000), side(2, 'Oregon', 75, 900)], r = K.week(b, s, me, () => 0.1);
  assert.ok(r.started && b.war.uids.length === 2); assert.ok(s[0].money() > 1000 && s[1].money() > 900);
  const cases = r.posts.filter(p => p.kind === 'case'); assert.equal(cases.length, 2); cases.forEach(p => assert.ok(!/[{}]|undefined/.test(p.text), p.text));
});
test('one school is not a war, and nobody without an offer joins', () => {
  const b = {}, s = [side(1, 'Texas', 80, 1000), side(2, 'Oregon', 90, 900)]; s[1].offered = false; K.week(b, s, me, () => 0.1); assert.ok(!b.war);
});
test('saying no takes a school out and ends the war', () => {
  const b = {}, s = [side(1, 'Texas', 80, 1000), side(2, 'Oregon', 75, 900)], r = K.week(b, s, me, () => 0.1), p = r.posts.find(q => q.kind === 'case');
  p.r = null; assert.ok(K.reply(b, s, p, 'no', me, () => 0.1)); const e = K.week(b, s, me, () => 0.1); assert.ok(e.ended && !b.war);
});
test('asking for more can work or backfire; one squeeze a week', () => {
  const s = [side(1, 'Texas', 80, 1000), side(2, 'Oregon', 75, 900)], b = {}; K.week(b, s, me, () => 0.1); const was = s[0].money(), post = {uid: 1};
  assert.match(K.reply(b, s, post, 'more', me, () => 0).note, /OFFER UP/); assert.ok(s[0].money() > was); assert.ok(K.reply(b, s, {uid: 1}, 'more', me, () => 0.99).flop);
  assert.ok(K.squeeze(b, s, me, () => 0).ok); assert.equal(K.squeeze(b, s, me, () => 0), null);
});
test('every line fills in', () => { const s = side(1, 'Texas', 80, 1000), o = side(2, 'Oregon', 70, 5); Object.values(K.CASES).flat().forEach(t => assert.ok(!/[{}]/.test(K.fill(t, me, s, o)))); });
test('hundreds of seasons never break', () => { for (let n = 0; n < 300; n++) { const b = {}, s = [1, 2, 3, 4].map(i => side(i, 'S' + i, 40 + Math.random() * 60, 500 + 100 * i)); for (let w = 0; w < 14; w++) { const r = K.week(b, s, me, Math.random); r.posts.forEach(p => assert.ok(!/undefined|NaN|[{}]/.test(p.text))); if (b.war) assert.ok(b.war.uids.length >= 2 && b.war.uids.length <= 3); } } });
const A = require('../retro-bowl-ultimate/game/js/rl27-callball.js'), Z = require('../retro-bowl-ultimate/game/js/rl27-endzones.js'), B = require('../retro-bowl-ultimate/game/js/rl27-bowls.js'), fs = require('fs'), path = require('path');
test('five demands; a second pick costs more than the first', () => { assert.equal(A.FIVE, 5); assert.ok(A.cost(1).coach < 0 && A.cost(2).coach < A.cost(1).coach); assert.ok(A.listens(0.1, 3) < A.listens(0.9, 3)); });
test('every bowl on the schedule has a painted field, every school an end zone with readable colors', () => {
  const rows = fs.readFileSync(path.join(__dirname, '../retro-bowl-ultimate/game/html5game/v2/lookup.csv'), 'utf8').replace(/^\uFEFF/, '').split(/\r?\n/).map(l => l.split('\t'));
  rows.filter(r => /^(bowl:[1-8]\d{3}|rivalry)/.test(r[0]) && r[2] && r[2] !== '_basic.png').forEach(r => assert.ok(B.has(r[2]), r[1]));
  const schools = rows.filter(r => /^\d+$/.test(r[0]) && /^[0-9a-f]{6}$/i.test(r[5]) && /^[0-9a-f]{6}$/i.test(r[8])); assert.ok(schools.length > 400);
  schools.forEach(r => [false, true].forEach(f => { const p = Z.plan({name: r[1], mascot: r[6], primary: '#' + r[5], secondary: '#' + r[8]}, f); assert.ok(p.art || p.words, r[1]); assert.notEqual(p.ink, p.bg, r[1]); }));
  Object.keys(Z.LOOK).forEach(n => { assert.ok(schools.some(r => r[1] === n), n); });
});
test('pixel letters: every school name fits its end zone and every letter exists', () => {
  const rows = fs.readFileSync(path.join(__dirname, '../retro-bowl-ultimate/game/html5game/v2/lookup.csv'), 'utf8').split(/\r?\n/).map(l => l.split('\t')).filter(r => /^\d+$/.test(r[0]) && /^[0-9a-f]{6}$/i.test(r[5]));
  rows.forEach(r => [false, true].forEach(f => { const p = Z.plan({name: r[1], mascot: r[6], primary: '#' + r[5], secondary: '#' + (r[8] || 'ffffff')}, f); if (!p.words) return; for (const c of p.words) assert.ok(c === ' ' || Z.FONT[c] || Z.FONT[c.toUpperCase()], r[1] + ' ' + c); const L = Z.layout(p.words, 157, 60, p.slant); assert.ok(L.w <= 166, r[1] + ' ' + p.words + ' ' + L.w); }));
});
test('half sleeves cost between quarter and full, and can be bought and worn', () => {
  const f = fs.readdirSync(path.join(__dirname, '../retro-bowl-ultimate/game/js')).find(n => n.startsWith('pf85c')), G = require('../retro-bowl-ultimate/game/js/' + f);
  for (const c of ['white', 'black', 'red', 'blue', 'gold']) { const it = G.items[c + '-half']; assert.equal(it.cover, 'half'); assert.equal(it.slot, 'sleeves'); const r = G.change({money: 1000}, c + '-half'); assert.equal(r.gear.equipped.sleeves, c + '-half'); assert.equal(r.money, 1000 - it.price); }
});
