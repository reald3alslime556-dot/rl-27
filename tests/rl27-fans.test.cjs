'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test'), assert = require('node:assert');
const K = require('../retro-bowl-ultimate/game/js/rl27-fans-core.js');
const c = o => Object.assign({level: 'hs', first: 'Jordan', last: 'Hill', school: 'Byrnes', opp: 'Dorman', win: true, us: 28, them: 14, grade: 13, line: '7 REC 99 YDS 2 TD', pos: 'WR', rank: 120, was: 150, next: 'Gaffney', week: 3, fans: 1000, rep: 50}, o);
const lo = () => 0.001, hi = () => 0.999;

test('every game gets reactions with no holes in the words', () => {
  for (let i = 0; i < 3000; i++) {
    const x = c({win: [true, false, null][i % 3], grade: i % 17, level: ['hs', 'college', 'pro'][i % 3], round: i % 5 ? '' : 'QUARTERFINAL', champion: i % 25 === 0, out: i % 35 === 0});
    const d = {vow: i % 4 ? null : {}}, posts = K.react(x, d, Math.random);
    assert.ok(posts.length >= 2 && posts.length <= 9);
    posts.forEach(p => { assert.doesNotMatch(p.text, /\{|undefined|NaN|null/); const o = K.options(p, x); assert.ok(o.length >= 2 && o.length <= 4, p.kind); assert.equal(new Set(o.map(v => v.id)).size, o.length); });
    K.questions(x, d, Math.random).forEach(q => { assert.ok(q.text && !/\{|undefined/.test(q.text)); assert.ok(q.tones.every(t => K.TONES[t])); });
  }
});
test('answers have a price: credit builds a name, blaming and clapping back cost', () => {
  const say = (tone, rnd, kind = 'writer', o) => { const x = c(o), p = {kind, mood: 'loss'}; return K.reply({}, p, tone, x, rnd).effect; };
  assert.ok(say('credit', hi).rep > 0 && say('credit', hi).team > 0);
  const lost = {win: false, us: 7, them: 21, grade: 3};
  assert.ok(say('own', hi, 'writer', lost).rep > 0); assert.ok(say('blame', hi, 'writer', lost).team < 0);
  assert.ok(say('clap', hi, 'troll').fans > 0 && say('clap', hi, 'troll').rep < 0); assert.ok(say('clap', lo, 'troll').rep < say('clap', hi, 'troll').rep);
});
test('one answer per post', () => { const p = {kind: 'fan', mood: 'great'}, d = {}; assert.ok(K.reply(d, p, 'thanks', c(), hi)); assert.equal(K.reply(d, p, 'joke', c(), hi), null); });
test('a guarantee comes back: kept or broken', () => {
  const d = {}; K.reply(d, {kind: 'writer', mood: 'win'}, 'promise', c(), hi); assert.ok(d.vow);
  assert.equal(K.react(c(), d, hi)[0].mood, 'kept'); assert.equal(K.react(c({win: false}), d, hi)[0].mood, 'broke');
  assert.ok(K.after(c(), d).rep > 0 && K.after(c({win: false}), d).rep < -5);
});
test('people forgive a player they like', () => {
  const flops = rep => { let n = 0; for (let i = 0; i < 4000; i++) n += K.reply({}, {kind: 'troll'}, 'clap', c({rep, grade: 8}), Math.random).flop; return n; };
  assert.ok(flops(95) < flops(5));
});
test('your own posts work', () => K.POSTS.forEach(p => { const r = K.publish({}, p.id, c(), hi); assert.doesNotMatch(r.post.text + r.post.r.back, /\{|undefined/); }));
