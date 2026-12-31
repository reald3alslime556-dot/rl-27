/*
 * RL 27 ball carrier moves: the odds and the reactions. Plain numbers (tests/rl27-carry.test.cjs).
 * me = the runner, him = the tackler: {speed, strength, skill} on the 1-10 bars.
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // ms: how long it lasts. from: he can be tackled before this, the fake is not free. rest: until the next one.
  var MOVES = {
    juke: {ms: 270, from: 0, rest: 750, base: 0.5, a: ['skill', 'speed'], b: ['speed', 'skill'], bite: 62},
    double: {ms: 470, from: 200, rest: 1150, base: 0.66, a: ['skill', 'skill'], b: ['skill', 'speed'], bite: 84},
    spin: {ms: 430, from: 0, rest: 1100, base: 0.6, a: ['skill', 'speed'], b: ['strength', 'skill'], bite: 0},
    hurdle: {ms: 540, from: 0, rest: 1300, base: 0.56, a: ['speed', 'skill'], b: ['skill', 'strength'], bite: 0},
    stiff: {ms: 470, from: 0, rest: 1150, base: 0.55, a: ['strength', 'strength'], b: ['strength', 'skill'], bite: 0}
  };
  var LEVEL = [0, 0.12, 0.04, -0.04, -0.1]; // Easy to Heisman
  function pair(p, k) { return ((Number(p[k[0]]) || 5) + (Number(p[k[1]]) || 5)) / 2; }
  // used: tacklers he has already tried this carry. diving: the tackler is on his way to the grass.
  function beat(kind, me, him, o) {
    var m = MOVES[kind]; o = o || {}; return clamp(m.base + (pair(me, m.a) - pair(him, m.b)) * 0.045 + (LEVEL[o.level] || 0) - 0.13 * (o.used || 0) + (o.diving ? kind === 'hurdle' ? 0.32 : 0.12 : 0), 0.08, 0.92);
  }
  // How good was it? 1 is perfect. A cut as he closes in, not from ten yards away and not when he already has you;
  // a spin just as he arrives. gap: field pixels to the tackler as he bites, ms: how far into the spin he got there.
  function good(kind, o) { if (kind === 'spin' || kind === 'stiff') return clamp(1 - ((o.ms || 0) - (kind === 'spin' ? 150 : 190)) / 220, 0, 1); var far = kind === 'double' ? 46 : 36, end = kind === 'double' ? 84 : 62; return o.gap < 12 ? 0.3 : clamp(1 - (o.gap - far) / (end - far), 0, 1); }
  // Ankle breakers: he bit, and the better the move the more likely his legs go. Never from a poor one.
  function ankles(kind, chance, roll, g) { return (kind === 'juke' || kind === 'double' || kind === 'spin') && g >= 0.35 && roll < chance * g * (kind === 'double' ? 0.62 : kind === 'spin' ? 0.46 : 0.5); }
  // How he goes down. moves: which ones it suits, ms: how long he is out of it.
  var BROKEN = {
    fall: {ms: 1150, on: 'juke double'}, splits: {ms: 1250, on: 'juke double'}, slip: {ms: 1250, on: 'juke double spin'},
    tangle: {ms: 1300, on: 'juke double spin'}, crawl: {ms: 1300, on: 'juke double spin'}, whirl: {ms: 1350, on: 'spin double'}
  };
  function broken(kind, roll, last) { var l = Object.keys(BROKEN).filter(function (k) { return k !== last && BROKEN[k].on.split(' ').indexOf(kind) >= 0; }); return l[Math.min(l.length - 1, Math.floor(roll * l.length))]; }
  // The stiff arm that puts him in the dirt: timing and strength. gap: runner strength less his.
  var SLAMS = {planted: {ms: 820, t: 'PLANTED HIM!'}, facedown: {ms: 860, t: 'INTO THE DIRT!'}, folded: {ms: 900, t: 'FOLDED HIM!'}, buried: {ms: 940, t: 'BURIED HIM!'}};
  function slam(roll, g, gap) { return g >= 0.3 && roll < clamp((0.62 + 0.07 * gap) * g, 0.1, 0.92); }
  function slammed(roll, last) { var l = Object.keys(SLAMS).filter(function (k) { return k !== last; }); return l[Math.min(l.length - 1, Math.floor(roll * l.length))]; }
  // Caught in the air: the ball can come out.
  function clipped(me, him) { return clamp(0.12 + (pair(him, ['strength', 'skill']) - pair(me, ['strength', 'skill'])) * 0.02, 0.04, 0.26); }

  // ---- Getting run over ----------------------------------------------------------------------------------
  // w: how often. gap: runner strength less tackler strength that suits it (0 = any). up: he keeps his feet.
  // v: how fast he is driven back, side: and how far across, keep: the runner's own speed after.
  var HITS = {
    pancake: {t: 'PANCAKED!', w: 3, gap: 0, ms: 620, v: 1.3, side: 0.2, keep: 1},
    flip: {t: 'FLIPPED HIM!', w: 2, gap: 2, ms: 760, v: 2.1, side: 0.3, keep: 1.1},
    spinout: {t: 'SPUN HIM AROUND!', w: 2.4, gap: 0, ms: 720, v: 1, side: 1.6, keep: 1},
    slide: {t: 'BULLDOZED!', w: 2.2, gap: 1, ms: 820, v: 2.9, side: 0.15, keep: 1.05},
    stagger: {t: 'KNOCKED HIM BACK!', w: 2.2, gap: -2, ms: 900, v: 1.9, side: 0.5, keep: 0.95, up: 1},
    drag: {t: 'DRAGGED HIM!', w: 1.8, gap: -1, ms: 780, v: 0, side: 0, keep: 0.7},
    helmet: {t: 'LID OFF!', w: 1, gap: 2, ms: 620, v: 1.7, side: 0.3, keep: 1.05}
  };
  function hit(gap, roll, last) { // the same one never comes twice in a row
    var ks = Object.keys(HITS).filter(function (k) { return k !== last; }), ws = ks.map(function (k) { var h = HITS[k]; return h.w * clamp(1 + (h.gap > 0 ? gap - h.gap : h.gap < 0 ? -gap - 1 : 0) * 0.22, 0.25, 2.4); }), sum = ws.reduce(function (a, b) { return a + b; }, 0), at = roll * sum, i = 0;
    while (i < ks.length - 1 && (at -= ws[i]) >= 0) i++; return ks[i];
  }
  // Which way to go when you just press the button: the way you are already cutting, else away from him,
  // else to the wide side. Never out of bounds. y runs 118 (top) to 482.
  function way(o) { var w = Math.abs(o.vy) > 0.8 ? Math.sign(o.vy) : o.foe != null && Math.abs(o.y - o.foe) > 0.5 ? Math.sign(o.y - o.foe) : o.y > 300 ? -1 : 1; if (o.y < 150) w = 1; if (o.y > 450) w = -1; return w; }
  var api = {MOVES: MOVES, HITS: HITS, beat: beat, ankles: ankles, good: good, BROKEN: BROKEN, broken: broken, SLAMS: SLAMS, slam: slam, slammed: slammed, clipped: clipped, hit: hit, way: way, again: 340}; root.RL27CarryCore = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
