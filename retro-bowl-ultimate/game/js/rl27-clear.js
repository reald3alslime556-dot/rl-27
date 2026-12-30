/* RL 27 clear field: where buttons go so nothing sits on top of the play.
 * They live in the strip under the field, beside the scoreboard. If the
 * scoreboard is too wide to share that strip, they sit just above it. */
(function (root) {
  'use strict';
  if (root.RL27Clear) return;
  function one() { var f = root.RL27OT7Field; return !!(f && f.game && f.game.one); }
  // Pure: how far up from the bottom a button goes. bar is [right edge, height] of the scoreboard, or null.
  function lift(right, w, inset, bar, pad) { return bar && bar[0] + pad > right - inset - w ? bar[1] + pad : pad; }
  // w and inset are screen pixels; the answer is a CSS bottom value in pixels.
  function bottom(w, inset, pad) {
    var r = root.document.getElementById('canvas').getBoundingClientRect(), b = root.document.getElementById('rbc-scorebug'), q = b && b.style.display !== 'none' && !one() ? b.getBoundingClientRect() : null, base = Math.max(0, root.innerHeight - r.bottom);
    return base + lift(Math.min(r.right, root.innerWidth), w, inset, q && q.height ? [q.right, Math.max(0, r.bottom - q.top)] : null, pad == null ? 4 : pad);
  }
  root.RL27Clear = {one: one, lift: lift, bottom: bottom};
  // The KICK OFF button has no job once the ball is in the air.
  var R = root.RBC27, D = root.RBDefense;
  var KICK = []; if (R && D) root.JSON_game.GMObjects.forEach(function (o, i) { if (o && o.pName === 'obj_btn_kickoff') KICK.push(i); });
  if (R && D && R.modifiers) R.modifiers('match.step').add('rl27Clear', function (v, c) {
    try { var b = c && Number(c.gmlstate) === 2 && D.ball && D.ball(), s = b ? Number(b.gmlstate) : 0; if (s >= 3 && s !== 18) KICK.forEach(function (n) { root.instance_destroy(c, root.YYASSET_REF(n)); }); } catch (_) {} return v;
  });
  if (typeof module === 'object' && module.exports) module.exports = root.RL27Clear;
})(typeof window !== 'undefined' ? window : globalThis);
