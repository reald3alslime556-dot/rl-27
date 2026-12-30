/*
 * RL 27: linemen turned loose. In the trenches a defensive lineman moves like a man with
 * somebody hanging on him (gameplay-ratings linemanPace). Once the ball is out in the open
 * (a runner past the line, a catch, a quarterback on the move) and nobody is blocking him,
 * he runs at the speed his rating says. gameplay-ratings works out how much: p.rl27Chase.
 */
(function (root) {
  'use strict';
  // h: who has the ball, {qb, run (he took off), past: yards past the line, wide: how far from the middle}
  function loose(h) { return h.qb ? h.run || h.wide > 80 : h.past > 1.5 || h.wide > 110; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {loose: loose}; return; }
  var R = root.RBC27, D = root.RBDefense; if (!R || !D || root.RL27Pace) return; var api = root.RL27Pace = {enabled: true, loose: loose, n: 0};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function free(p, line) { return !line.some(function (o) { return Math.hypot(num(o.x) - num(p.x), num(o.y) - num(p.y)) < 20; }); }
  R.modifiers('match.step').add('rl27Pace', function (v, c) {
    try {
      if (!api.enabled || !c || R.online() || num(c.gmlstate) !== 2 || num(c.gmlkicking)) return v; var b = D.ball(); if (!b || num(b.gmlstate) !== 5 || !b.gmlholder || b.gmlholder === -4) return v; var h = (root.GetWithArray(b.gmlholder) || [])[0]; if (!h || !h.gmloffense || h.gmldead) return v;
      var way = num(c.gmldrivedir) === -1 ? -1 : 1; if (!loose({qb: num(h.gmlposition) === 1, run: !!h.gmlqb_rushing, past: (num(h.x) - num(c.gmlx_scrim)) * way / 20, wide: Math.abs(num(h.y) - num(c.gmly_scrim, 300))})) return v;
      var line = null; list(0x6d).forEach(function (p) {
        if (p.gmloffense || p.rl27Loose || p.gmldead || !(num(p.rl27Chase) > 1)) return; if (!line) line = list(0x6c).filter(function (o) { return o.gmloffense && !o.gmldead && num(o.gmlposition) === 5; }); if (!free(p, line)) return; var k = num(p.rl27Chase);
        p.rl27Loose = 1; api.n++; ['gmlmy_accel', 'rbOffenseSpeedCap', 'rbSwitchBaseAccel', 'rbBurstBase', 'rbRatedAcceleration'].forEach(function (q) { if (p[q] != null && Number.isFinite(Number(p[q]))) p[q] = Number(p[q]) * k; });
      });
    } catch (_) {} return v;
  });
})(typeof window !== 'undefined' ? window : globalThis);
