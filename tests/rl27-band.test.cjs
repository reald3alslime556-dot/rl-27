const test = require('node:test'), assert = require('node:assert'), K = require('../retro-bowl-ultimate/game/js/rl27-band-core.js');
test('every song fills its bars, stays in range and has a chord for each bar', () => {
  Object.keys(K.SONGS).forEach((k) => { const s = K.score(k); assert.ok(s.notes.length > 15, k); assert.ok(s.chords.every((c) => c.every((q) => q.length >= 3 && q.every((n) => n >= 0 && n < 12))), k); s.notes.forEach((n) => assert.ok(n[2] >= 50 && n[2] <= 86 && n[1] > 0 && n[0] < s.beats + s.pick + 0.01, k + ' ' + n));
    const r = K.SONGS[k]; if (r.raw) { const l = K.letters(r); assert.ok(l.sung <= l.beats + l.pick + 0.01 && l.sung >= l.beats - l.pick - 3.1, k + ' ' + l.sung + ' of ' + l.beats); } });
});
test('schools with a real song get it and only old tunes are in the book', () => { Object.entries(K.SCHOOL).forEach(([u, k]) => { assert.ok(K.SONGS[k], k); assert.equal(K.pick(u), k); }); assert.ok(Object.keys(K.SCHOOL).length >= 45); Object.values(K.SONGS).forEach((s) => assert.ok(s.y < 1929, s.t)); });
