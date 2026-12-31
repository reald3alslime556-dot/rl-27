/* RL 27 OT7 scoreboard: black plates with cut corners and neon green trim.
 * p04302 (the scoreboard file) owns the score, clock, timeouts and size, the
 * same way it does for TNT. The Finals use the NBC board instead. */
(function (root) {
  'use strict';
  if (root.RL27OT7Bug) return;
  var W = 700, H = 74, S = 2, NEON = '#c6ff00';
  function cut(c, x, y, w, h, k) { c.beginPath(); c.moveTo(x + k, y); c.lineTo(x + w, y); c.lineTo(x + w, y + h - k); c.lineTo(x + w - k, y + h); c.lineTo(x, y + h); c.lineTo(x, y + k); c.closePath(); }
  function dim(hex) { var n = parseInt(String(hex).replace('#', ''), 16) || 0; return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(v * 0.72); }).join(',') + ')'; }
  function bright(hex) { var n = parseInt(String(hex).replace('#', ''), 16) || 0; return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000 > 150; }
  function draw(state, now, t) {
    var street = root.RL27OT7 && root.RL27OT7.street; NEON = street ? '#8fce6a' : '#c6ff00'; var c = state.ctx, g = state.current, teams = [g.away, g.home];
    c.setTransform(S, 0, 0, S, 0, 0); c.clearRect(0, 0, W, H); c.imageSmoothingEnabled = false;
    cut(c, 0, 0, W, H, 12); c.fillStyle = NEON; c.fill(); cut(c, 3, 3, W - 6, H - 6, 10); c.fillStyle = '#0b0c10'; c.fill();
    teams.forEach(function (team, i) {
      var x = i ? 424 : 9, w = 267, color = t.colors[i], ink = bright(color) ? '#0b0c10' : '#ffffff';
      c.fillStyle = color; c.fillRect(x, 9, w, H - 18); c.fillStyle = dim(color); c.fillRect(x, H - 24, w, 15);
      var logo = i ? x + w - 40 : x + 40; if (state.logos[i]) t.drawLogo(state.logos[i], [logo - 32, logo + 32], 10, H - 24, 2, 3);
      t.label(team.name.toUpperCase(), i ? x + 144 : x + 122, 34, 86, 36, 1, ink);
      for (var j = 0; j < 3; j++) { c.fillStyle = g.tntTimeouts && j < g.tntTimeouts[i] ? NEON : 'rgba(255,255,255,.25)'; c.fillRect((i ? x + 105 : x + 83) + j * 27, H - 19, 23, 5); }
      var sx = i ? x + 2 : x + w - 74; c.fillStyle = '#0b0c10'; c.fillRect(sx, 9, 72, H - 18);
      c.save(); c.translate(sx + 36, 0); c.scale(0.8, 1);
      t.drawScore([-44, 44], i ? g.homeScore : g.awayScore, state.scoreRolls[i], now, {centerY: 37, color: '#ffffff', fontSize: 84, maxHeight: 40, clipTop: 11, windowHeight: 52, centerInk: true}); c.restore();
    });
    var mid = 350; c.fillStyle = NEON; c.fillRect(281, 9, 138, 24);
    t.label(g.down || (street ? 'TO 21' : 'OT7'), mid, 21, 128, 32, 1, '#0b0c10');
    if (g.clock) { t.label(g.quarterText.toUpperCase(), 307, 50, 46, 30, 1, NEON); t.label(g.clock, 378, 50, 76, 46, 1); } else t.label(g.quarterText.toUpperCase(), mid, 50, 120, 44, 1, NEON);
    var side = g.downPossession; c.fillStyle = NEON; if (g.down) t.arrow(c, side ? 423 : 277, 21, side ? 1 : -1, 5);
  }
  root.RL27OT7Bug = {draw: draw, size: [W, H], density: S};
})(typeof window !== 'undefined' ? window : globalThis);
