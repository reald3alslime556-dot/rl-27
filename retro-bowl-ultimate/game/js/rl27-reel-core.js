/*
 * RL 27 highlight reel: which plays are kept, what they are called and how a
 * play is packed. Plain code, no game objects (tests/rl27-reel.test.cjs).
 *
 * A packed play is a string: per frame, the ball (x, y, height, holder) then
 * every man (x, y), all in 4-pixel steps, two base-36 characters a number.
 */
(function (root) {
  'use strict';
  var KEEP = 10, STEP = 4, NONE = 1295;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function two(v) { v = Math.max(0, Math.min(NONE, Math.round(v))); return (v < 36 ? '0' : '') + v.toString(36); }
  function pack(frames) { return frames.map(function (f) { return two(f.b[0] / STEP) + two(f.b[1] / STEP) + two(f.b[2]) + two(f.h < 0 ? NONE : f.h) + f.m.map(function (p) { return p ? two(p[0] / STEP) + two(p[1] / STEP) : two(NONE) + two(NONE); }).join(''); }).join(''); }
  function unpack(s, men) { var w = 8 + men * 4, out = [], i, j, at; function n(k) { return parseInt(s.substr(k, 2), 36); } for (i = 0; i + w <= s.length; i += w) { var f = {b: [n(i) * STEP, n(i + 2) * STEP, n(i + 4)], h: n(i + 6) === NONE ? -1 : n(i + 6), m: []}; for (j = 0; j < men; j++) { at = i + 8 + j * 4; f.m.push(n(at) === NONE ? null : [n(at) * STEP, n(at + 2) * STEP]); } out.push(f); } return out; }
  // p: {kind: 'td'|'gain'|'int'|'sack'|'inttd', yards, pass, qb (you threw it), late, ahead, big (title game), rivalry}
  function worth(p) {
    var v = {td: 40, inttd: 62, int: 38, sack: 24, gain: 0}[p.kind] || 0; if (p.kind === 'gain' && num(p.yards) < 20) return 0; if (p.kind !== 'int' && p.kind !== 'sack') v += Math.min(80, num(p.yards)) * 0.6;
    if (p.late) v += 14; if (p.late && p.ahead) v += 26; if (p.big) v += 24; if (p.rivalry) v += 8; return Math.round(v);
  }
  function title(p) {
    var y = Math.round(num(p.yards)), n = y > 1 ? y + '-YARD ' : ''; if (p.kind === 'inttd') return 'PICK SIX'; if (p.kind === 'int') return 'INTERCEPTION'; if (p.kind === 'sack') return 'SACK';
    var what = p.pass ? p.qb ? 'TOUCHDOWN PASS' : 'TOUCHDOWN CATCH' : 'TOUCHDOWN RUN'; if (p.kind === 'gain') what = p.pass ? p.qb ? 'STRIKE' : 'CATCH' : 'RUN'; return n + what;
  }
  function sub(p) { return p.late && p.ahead ? 'THE GAME WINNER' : p.big ? 'WHEN IT MATTERED MOST' : p.rivalry ? 'IN THE RIVALRY' : ''; }
  // Keeps the best ten. Returns {list, drop: [ids that fell off], in: bool}.
  function add(list, p) { list = (list || []).concat([p]).sort(function (a, b) { return b.worth - a.worth || b.id - a.id; }); var drop = list.slice(KEEP); return {list: list.slice(0, KEEP), drop: drop.map(function (q) { return q.id; }), in: drop.indexOf(p) < 0}; }
  var api = {KEEP: KEEP, pack: pack, unpack: unpack, worth: worth, title: title, sub: sub, add: add};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27ReelCore = api;
})(typeof window !== 'undefined' ? window : null);
