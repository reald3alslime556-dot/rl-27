/* RL 27 career moments: rules for injuries and comebacks, Super Bowl week and retired numbers. Plain code (tests/rl27-moments.test.cjs). */
(function (root) {
  'use strict';
  // [name, fewest weeks, most weeks]
  var PARTS = [['ANKLE', 1, 3], ['RIBS', 1, 2], ['HAMSTRING', 2, 4], ['WRIST', 2, 4], ['SHOULDER', 3, 6], ['KNEE', 4, 8]];
  var K = {chance: 0.05, hurt: 0.24, risk: 3, setback: 0.12, faster: 0.4, missed: 2, after: 4, share: 0.34, jersey: 50};
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  // A new injury. weeks: already decided by the game (college), or 0 to roll one.
  function injury(r, weeks, again) {
    var fit = PARTS.filter(function (p) { return !weeks || weeks >= p[1] && weeks <= p[2]; }), p = fit[Math.floor(r() * fit.length)] || PARTS[5], n = weeks || p[1] + Math.floor(r() * (p[2] - p[1] + 1)); if (again) n = Math.min(12, n + 2); return {part: p[0], weeks: n, left: n, plan: '', missed: 0};
  }
  // One week of getting better. Returns 'back', 'setback', 'faster' or ''.
  function heal(q, r) {
    if (q.left <= 0) return ''; q.missed++; q.left--; var out = '', roll = r(); if (q.plan === 'work' && q.left > 0) { if (roll < K.setback) { q.left += 1; out = 'setback'; } else if (roll < K.setback + K.faster) { q.left -= 1; out = 'faster'; } } return q.left <= 0 ? 'back' : out;
  }
  function award(q) { return q.missed >= K.missed && num(q.games) >= K.after && num(q.bigs) / Math.max(1, num(q.games)) >= K.share; }

  var PRESS = [
    {q: 'You are one win away. Did you ever think you would be here?', a: [{t: 'EVERY NIGHT', me: 'Every single night since I was eight.', fans: 500, rep: 2}, {t: 'HONESTLY, NO', me: 'No. Kids from my block do not get to do this. That is why it matters.', fans: 900, rep: 4}, {t: 'I EXPECTED IT', me: 'I expected to be here last year.', fans: 700, rep: -3}]},
    {q: 'Their defense says they have you figured out. Your answer?', a: [{t: 'RESPECT', me: 'They are the best we have seen. We will have to earn all of it.', fans: 200, rep: 3}, {t: 'SMILE', me: 'I read that too. I saved it.', fans: 900, rep: 0}, {t: 'FIRE BACK', me: 'Lots of people had me figured out. They are watching from home.', fans: 1500, rep: -4}]},
    {q: 'A guarantee would make a great headline. Do you have one?', a: [{t: 'NO GUARANTEES', me: 'I guarantee we will play hard. That is all you get.', fans: 100, rep: 2}, {t: 'WE WIN', me: 'We win on Sunday. Print it.', fans: 2200, rep: -2, vow: true}, {t: 'ASK MY MOM', me: 'My mom says we win by ten. I do not argue with my mom.', fans: 1300, rep: 2}]}
  ];
  // Is his number coming out of circulation? o = {heisman, titles, conf, games, yards, td, def}
  function legend(o) { return num(o.heisman) * 45 + num(o.titles) * 30 + num(o.conf) * 8 + Math.min(15, num(o.games) / 3) + Math.min(35, num(o.yards) / 250) + Math.min(25, num(o.td) / 3) + Math.min(45, num(o.def) / 5); }
  var api = {K: K, PARTS: PARTS, PRESS: PRESS, injury: injury, heal: heal, award: award, legend: legend};
  root.RL27MomentsCore = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
