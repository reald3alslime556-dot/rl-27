/*
 * RL 27 STAR ABILITY page (MY PLAYER): what your own player can do, how close
 * he is, and every defensive ability. Rules: rl27-xfactor-core.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27XFactorCore, X = root.RL27XFactor;
  if (!H || !H.ui || !C || !K || !X || root.RL27Stars) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, pink = '#ff9ad8', blue = '#7ad2ff';
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function me(x) {
    var map = x.p, at = function (k) { return num(C.get(map, k)); }, bars = [at('speed'), at('strength'), at('skill'), at('stamina')], pos = String(C.get(map, 'rb_depth_pos') || x.pos), e = X.of(map);
    var g = K.GROUP[pos], sum = g === 'OL' ? bars[1] + bars[2] + bars[3] + 9 : bars.reduce(function (a, b) { return a + b; }, 0);
    return {star: e, sum: sum, a: K.ABILITIES[K.kind(pos, bars)], pos: pos, need: g === 'KP' ? 32 : 37, top: g === 'KP' ? 0 : 39, bars: bars};
  }
  H.page('starAbility', function (x) {
    var out = B(8, 34, 230, 197), f = H.frame();
    if (x.p == null || !C.exists(x.p)) return {title: 'STAR ABILITY', extra: B(60, 80, 360, 60) + ui.para('Your abilities show up here once you are on a roster.', 78, 98, 326, 2, 8)};
    var q = me(x), tier = q.star ? q.star.tier : '', a = q.star ? q.star.ability : q.a;
    out += T(tier === 'x' ? 'X-FACTOR' : tier === 's' ? 'SUPERSTAR' : 'NOT A STAR YET', 16, 40, 214, 22, 14, tier === 'x' ? pink : tier ? blue : muted) + T(a.name, 16, 68, 214, 18, 11, tier ? '#fff' : muted) + ui.para(a.text + '.', 16, 86, 214, 2, 8, tier ? '#fff' : muted);
    if (a.zone) out += T('ZONE: ' + a.zone, 16, 112, 214, 16, 9, tier === 'x' ? pink : muted) + ui.para(a.zoneText + '.', 16, 128, 214, 2, 8, tier === 'x' ? '#fff' : muted);
    out += T('YOUR BARS', 16, 160, 120, 12, 7, muted) + T(q.sum + (q.top ? ' / ' + q.top : ' / ' + q.need), 130, 160, 100, 12, 8, '#fff', 'right') + ui.bar(16, 174, 214, 8, q.sum, q.top || q.need, tier ? green : gold) +
      T(tier === 'x' ? 'You are as good as it gets.' : tier === 's' && q.top ? 'X-Factor at ' + q.top + '.' : 'Superstar at ' + q.need + (q.top ? ', X-Factor at ' + q.top : '') + '.', 16, 188, 214, 14, 8) + T('Raise speed, strength, skill and stamina.', 16, 206, 214, 14, 7, muted);
    var rows = ['EDGE', 'DL', 'HIT', 'LB', 'LOCK', 'CB', 'THUMP', 'S'], names = {EDGE: 'EDGE', DL: 'DL', HIT: 'LB', LB: 'LB', LOCK: 'CB', CB: 'CB', THUMP: 'S', S: 'S'}, off = ['QB', 'QBrun', 'RB', 'WR', 'TE', 'OL', 'K', 'P'];
    var list = f.tab === 'off' ? off : rows;
    out += H.button('DEFENSE', 243, 34, 113, 20, function () { f.tab = ''; H.refresh(); }, f.tab === 'off' ? 'j-tab' : 'j-selected') + H.button('OFFENSE', 359, 34, 113, 20, function () { f.tab = 'off'; H.refresh(); }, f.tab === 'off' ? 'j-selected' : 'j-tab');
    list.forEach(function (k, i) {
      var y = 57 + i * 22, b = K.ABILITIES[k], mine = b === a;
      out += B(243, y, 229, 21, mine ? '#225046' : 'var(--j-pane,#281e3c)') + T(names[k] || k.replace('run', ''), 247, y, 30, 21, 8, gold) + T(b.name, 279, y + 1, 110, 11, 7, mine ? gold : '#fff') + T(b.text, 279, y + 11, 190, 9, 6, muted) + (b.zone ? T(b.zone, 386, y + 1, 83, 11, 6, pink, 'right') : '');
    });
    return {title: 'STAR ABILITY', extra: out};
  });
  root.RL27Stars = {me: me};
})(typeof window !== 'undefined' ? window : globalThis);
