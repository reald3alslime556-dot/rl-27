const test = require('node:test'), assert = require('node:assert'), K = require('../retro-bowl-ultimate/game/js/rl27-abroad-core.js');
function league(user, year, bye) { const weeks = []; for (let w = 0; w < 18; w++) { const g = []; for (let i = 0; i < 16; i++) { const a = i, b = 31 - ((i + w) % 16); if (w + 1 === bye && (a === user || b === user)) continue; g.push({home: w % 2 ? a : b, away: w % 2 ? b : a, h: null, a: null}); } weeks.push(g); } return {user, year, weeks}; }
test('you go once a season, London first, a new city every year', () => {
  const seen = []; for (let y = 1; y <= 7; y++) { const s = league(3, y); let n = 0; for (let w = 1; w <= 18; w++) { const t = K.trip(s, w); if (t && (t.game.home === 3 || t.game.away === 3)) { n++; seen.push(t.abroad); } } assert.equal(n, 1); }
  assert.equal(seen[0], 'london'); assert.equal(new Set(seen).size, 7);
});
test('nine games leave the country, and scores do not move them', () => {
  const s = league(3, 2), a = []; for (let w = 1; w <= 18; w++) { const t = K.trip(s, w); if (t) a.push([w, t.abroad, t.game.home]); } assert.equal(a.length, 9);
  s.weeks.forEach(g => g.forEach(q => { q.h = 20; q.a = 10; })); a.forEach(([w, c, h]) => { assert.equal(K.trip(s, w).game.home, h); assert.equal(K.trip(s, w).abroad, c); });
});
test('a bye moves your trip, and nobody human is fine', () => { const s = league(3, 2, 10); const m = K.mine(s); assert.ok(m && m.week !== 10); assert.ok(K.trip(league(-1, 1), 4)); });
test('one-off games and songs', () => { const s = {year: 1, week: 4, user: 1, rl27Trip: 'rio', weeks: [[], [], [], [{home: 1, away: 2}]]}; assert.equal(K.trip(s, 4).abroad, 'rio'); K.ORDER.forEach(k => { assert.ok(K.SONGS[k].n.length > 15); assert.ok(K.beats(k) * 60 / K.SONGS[k].bpm < 24, k); }); });
