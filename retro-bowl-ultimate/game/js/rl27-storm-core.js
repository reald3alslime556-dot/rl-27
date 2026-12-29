/*
 * RL 27: is this an upset worth storming the field for? Plain code
 * (tests/rl27-storm.test.cjs). rl27-storm.js puts on the show.
 */
(function (root) {
  'use strict';
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  // home, away: {rank: 1-25 or 0, power: 0-100}. hs: power is the national high school rating. Returns why, or ''.
  function upset(home, away, us, them, hs) {
    if (!(us > them)) return ''; var h = num(home.rank), a = num(away.rank), gap = num(away.power) - num(home.power);
    if (a && !h) return a <= 5 ? 'top5' : 'ranked'; if (a && h && h - a >= 8) return a <= 5 ? 'top5' : 'ranked'; if (h) return '';
    return home.power && away.power && gap >= (hs ? 9 : 18) ? 'underdog' : '';
  }
  // Where everybody ends up: one spot each, filled from the middle out, so nobody stands inside anybody.
  function spots(w, top, bottom, n, rnd, keep) {
    var out = [], cx = w * 0.46, cy = (top + bottom) / 2, x, y, r = 0; for (y = top; y <= bottom; y += 9, r++) for (x = 8 + (r % 2) * 7; x <= w - 8; x += 14) if (!keep || !keep(x, y)) out.push({x: x + (rnd() - 0.5) * 4, y: y + (rnd() - 0.5) * 2, d: Math.hypot((x - cx) / 1.7, (y - cy) * 1.5) + rnd() * 34});
    return out.sort(function (a, b) { return a.d - b.d; }).slice(0, n);
  }
  function who(t) { return (t.rank ? '#' + t.rank + ' ' : '') + String(t.name || '').toUpperCase(); }
  function lines(why, home, away, mine) { return {big: mine === 'away' ? 'THEY STORM THE FIELD ON YOU' : 'THEY STORM THE FIELD', small: (home.rank ? who(home) : why === 'underdog' ? who(home) : 'UNRANKED ' + who(home)) + (why === 'top5' ? ' SHOCKS ' : why === 'ranked' ? ' TAKES DOWN ' : ' PULLS OFF THE UPSET OVER ') + who(away)}; }
  var api = {upset: upset, spots: spots, lines: lines, who: who};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27StormCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
