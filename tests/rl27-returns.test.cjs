require('node:test')('return moves fade as you use them, and a rush only pays when you get there', () => {
  const m = require(require('path').join(__dirname, '../retro-bowl-ultimate/game/js/rl27-returns.js')), a = {skill: 7, strength: 7}, b = {skill: 5, strength: 5};
  for (const k of ['spin', 'stiff']) { require('node:assert').ok(m.beat(k, a, b, 0) > m.beat(k, b, a, 0)); require('node:assert').ok(m.beat(k, a, b, 0) > m.beat(k, a, b, 2)); }
  require('node:assert').ok(m.blockOdds({near: 40}) > m.blockOdds({near: 90}) && m.blockOdds({near: 90}) > m.blockOdds({near: 200})); require('node:assert').ok(m.blockOdds({}) < m.blockOdds({rush: 1}));
});
