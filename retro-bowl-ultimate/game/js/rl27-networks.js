/*
 * RL 27 big play looks: one graphics package for every scoreboard, so a
 * touchdown on the CBS board looks like it belongs to the CBS board and nothing
 * like one on FOX. rl27-touchdown.js runs the show and writes the words; this
 * file is the art, painted on a 480-wide canvas so every pixel is a chunky one.
 *
 * Each package has:
 *   exit    how the scoreboard leaves (fold, left, right, down, shrink, line, fade)
 *   layout  std: picture left, scores right. flip: the other way around.
 *           mid: picture in the middle, a score on each end, like the wide boards
 *   type    how the letters land     swap: how TOUCHDOWN gives way to the scorer
 *   shape   the outline              open: how the outline is uncovered
 *   face    what the plate is made of, wipe the full-screen team transition
 * The art is RL 27's own: cues from each broadcast, none of their logos.
 */
(function (root) {
  'use strict';
  var TAU = Math.PI * 2;
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function span(t, from, len) { return clamp((t - from) / len, 0, 1); }
  function out(k) { return 1 - Math.pow(1 - k, 4); }
  function smooth(k) { return k * k * (3 - 2 * k); }
  function pop(k) { var c = 1.9; return k <= 0 ? 0 : 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function css(c, a) { return 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')'; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  function rand(i) { var n = Math.sin(i * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); }
  var WHITE = [255, 255, 255], INK = [9, 11, 18];

  // ---- Shapes --------------------------------------------------------------
  function rect(c, x, y, w, h) { c.rect(x, y, Math.max(0, w), Math.max(0, h)); }
  function box(c, color, x, y, w, h) { c.fillStyle = color; c.fillRect(x, y, Math.max(0, w), Math.max(0, h)); }
  function poly(c, color, pts) { c.beginPath(); pts.forEach(function (p, i) { c[i ? 'lineTo' : 'moveTo'](p[0], p[1]); }); c.closePath(); if (color) { c.fillStyle = color; c.fill(); } }
  function round(c, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r); c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath(); }
  function disc(c, color, x, y, r) { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = color; c.fill(); }
  function lens(c, x, y, rx, ry) { c.moveTo(x - rx, y); c.quadraticCurveTo(x, y - ry * 2, x + rx, y); c.quadraticCurveTo(x, y + ry * 2, x - rx, y); c.closePath(); }
  function fade(c, x0, y0, x1, y1, stops) { var f = c.createLinearGradient(x0, y0, x1, y1); stops.forEach(function (s) { f.addColorStop(s[0], css(s[1], s[2])); }); return f; }
  // The outline the whole plate is cut from.
  var SHAPES = {
    box: function (c, b) { rect(c, b.x, b.y, b.w, b.h); },
    soft: function (c, b) { round(c, b.x, b.y, b.w, b.h, 5); },
    pill: function (c, b) { round(c, b.x, b.y, b.w, b.h, b.h / 2); },
    // Arched shoulders: a flat foot and long curved ends.
    arch: function (c, b) { var r = 58; c.moveTo(b.x, b.y + b.h); c.quadraticCurveTo(b.x + 12, b.y + 4, b.x + r, b.y); c.lineTo(b.x + b.w - r, b.y); c.quadraticCurveTo(b.x + b.w - 12, b.y + 4, b.x + b.w, b.y + b.h); c.closePath(); },
    // Flat top, corners swept away underneath.
    boat: function (c, b) { var r = 44; c.moveTo(b.x, b.y); c.lineTo(b.x + b.w, b.y); c.quadraticCurveTo(b.x + b.w - 10, b.y + b.h - 6, b.x + b.w - r, b.y + b.h); c.lineTo(b.x + r, b.y + b.h); c.quadraticCurveTo(b.x + 10, b.y + b.h - 6, b.x, b.y); c.closePath(); },
    // The foot rises toward the middle.
    bow: function (c, b) { c.moveTo(b.x + 5, b.y); c.lineTo(b.x + b.w - 5, b.y); c.lineTo(b.x + b.w, b.y + 5); c.lineTo(b.x + b.w, b.y + b.h); c.quadraticCurveTo(b.x + b.w / 2, b.y + b.h - 11, b.x, b.y + b.h); c.lineTo(b.x, b.y + 5); c.closePath(); },
    // Corners cut off square.
    cut: function (c, b) { var k = 9; c.moveTo(b.x + k, b.y); c.lineTo(b.x + b.w, b.y); c.lineTo(b.x + b.w, b.y + b.h - k); c.lineTo(b.x + b.w - k, b.y + b.h); c.lineTo(b.x, b.y + b.h); c.lineTo(b.x, b.y + k); c.closePath(); },
    // A strip of paper with torn ends.
    torn: function (c, b) { var i, n = 8; c.moveTo(b.x, b.y); c.lineTo(b.x + b.w, b.y); for (i = 1; i <= n; i++) c.lineTo(b.x + b.w - (i % 2 ? 7 : 0) - rand(i) * 3, b.y + b.h * i / n); for (i = n; i > 0; i--) c.lineTo(b.x + (i % 2 ? 7 : 0) + rand(i + 9) * 3, b.y + b.h * i / n); c.closePath(); }
  };
  // How the plate is uncovered: k runs 0 to 1, and back again when it leaves.
  var OPEN = {
    center: function (c, b, k) { rect(c, b.x + b.w / 2 * (1 - k), b.y - 30, b.w * k, b.h + 40); },
    left: function (c, b, k) { rect(c, b.x, b.y - 30, b.w * k, b.h + 40); },
    right: function (c, b, k) { rect(c, b.x + b.w * (1 - k), b.y - 30, b.w * k, b.h + 40); },
    up: function (c, b, k) { rect(c, b.x, b.y + b.h - (b.h + 30) * k, b.w, (b.h + 30) * k); },
    line: function (c, b, k) { var a = span(k, 0, 0.5), d = span(k, 0.4, 0.6), h = 2 + (b.h + 30) * d; rect(c, b.x + b.w / 2 * (1 - a), b.y + b.h - 2 - (b.h + 28) * d, b.w * a, h); },
    towers: function (c, b, k) { for (var i = 0; i < 12; i++) { var d = Math.abs(i - 5.5) / 5.5, q = span(k, d * 0.45, 0.55); rect(c, b.x + b.w * i / 12, b.y + b.h - (b.h + 30) * q, b.w / 12 + 0.6, (b.h + 30) * q); } },
    ribs: function (c, b, k) { for (var i = 0; i < 24; i++) { var q = span(k, i / 24 * 0.45, 0.55), w = b.w / 24; rect(c, b.x + i * w, b.y - 30, w * q + (q > 0 ? 0.6 : 0), b.h + 40); } },
    rows: function (c, b, k) { for (var i = 0; i < 4; i++) { var q = span(k, i * 0.14, 0.58), h = b.h / 4; rect(c, i % 2 ? b.x + b.w * (1 - q) : b.x, b.y + i * h - (i ? 0 : 30), b.w * q, h + 0.6 + (i ? 0 : 30)); } },
    scrawl: function (c, b, k) { var x = b.x - 30 + (b.w + 60) * k, n = 6; c.moveTo(b.x - 40, b.y - 30); for (var i = 0; i <= n; i++) c.lineTo(x + (i % 2 ? 16 : -10), b.y - 30 + (b.h + 40) * i / n); c.lineTo(b.x - 40, b.y + b.h + 10); c.closePath(); },
    lens: function (c, b, k) { if (k >= 1) rect(c, b.x - 4, b.y - 30, b.w + 8, b.h + 40); else lens(c, b.x + b.w / 2, b.y + b.h / 2, b.w * (0.12 + 0.95 * k), b.h * 1.6 * k); },
    dial: function (c, b, k) { var a = span(k, 0, 0.4), d = span(k, 0.3, 0.7); c.moveTo(b.x + b.w / 2 + 42 * a, b.y + b.h / 2 - 4); c.arc(b.x + b.w / 2, b.y + b.h / 2 - 4, 42 * a, 0, TAU); rect(c, b.x + b.w / 2 * (1 - d), b.y - 30, b.w * d, b.h + 40); },
    pill: function (c, b, k) { var a = span(k, 0, 0.35), d = span(k, 0.28, 0.72), h = b.h * a, w = h + (b.w - h) * d; round(c, b.x + b.w / 2 - w / 2, b.y + b.h / 2 - h / 2, Math.max(0.1, w), Math.max(0.1, h), h / 2); },
    tiles: function (c, b, k) { for (var i = 0; i < 16; i++) { var q = span(k, i / 16 * 0.55, 0.45), h = (b.h + 30) * q; rect(c, b.x + b.w * i / 16, b.y - 30 + (b.h + 30 - h) / 2, b.w / 16 + 0.6, h); } },
    beat: function (c, b, k) { for (var i = 0; i < 20; i++) { var q = clamp(k * 1.5 - rand(i) * 0.5, 0, 1); rect(c, b.x + b.w * i / 20, b.y + b.h - (b.h + 30) * q, b.w / 20 + 0.6, (b.h + 30) * q); } },
    blocks: function (c, b, k) { var s = 15, n = 0; for (var y = b.y + b.h - s; y > b.y - 30 - s; y -= s) for (var x = b.x; x < b.x + b.w; x += s) if (rand(++n) < k) rect(c, x, y, s + 0.1, s + 0.1); }
  };

  // ---- Bits the plates share --------------------------------------------------
  function frame(c, N, b, color, width) { c.save(); c.beginPath(); SHAPES[N.shape](c, b); c.clip(); c.beginPath(); SHAPES[N.shape](c, b); c.lineWidth = width * 2; c.strokeStyle = color; c.stroke(); c.restore(); }
  function slashes(c, color, x, y, h, n, gap, w, lean) { for (var i = 0; i < n; i++) poly(c, color, [[x + i * gap + lean, y], [x + i * gap + lean + w, y], [x + i * gap + w, y + h], [x + i * gap, y + h]]); }
  // Locker-room scribbles: crosses, circles, arrows, stars and play lines.
  function doodles(c, color, x0, y0, w, h, step, frameNo) {
    c.strokeStyle = color; c.lineWidth = 1.4; c.lineCap = 'square';
    var n = 0;
    for (var y = y0 + step / 2; y < y0 + h + step / 2; y += step) for (var x = x0 + step / 2; x < x0 + w + step; x += step) {
      n++; var px = x + rand(n) * step * 0.4, py = y + rand(n + 50) * step * 0.3 + (rand(n + frameNo * 31) - 0.5), r = step * 0.26, k = n % 5;
      c.beginPath();
      if (k === 0) { c.moveTo(px - r, py - r); c.lineTo(px + r, py + r); c.moveTo(px + r, py - r); c.lineTo(px - r, py + r); }
      else if (k === 1) c.arc(px, py, r, 0, TAU);
      else if (k === 2) { c.moveTo(px - r * 1.5, py + r); c.quadraticCurveTo(px, py - r * 1.6, px + r * 1.3, py); c.moveTo(px + r * 0.5, py - r * 0.6); c.lineTo(px + r * 1.4, py); c.lineTo(px + r * 0.6, py + r * 0.9); }
      else if (k === 3) for (var i = 0; i <= 5; i++) { var a = -Math.PI / 2 + i * TAU * 2 / 5; c[i ? 'lineTo' : 'moveTo'](px + Math.cos(a) * r * 1.2, py + Math.sin(a) * r * 1.2); }
      else { c.moveTo(px - r * 1.4, py); c.lineTo(px - r * 0.5, py - r); c.lineTo(px + r * 0.4, py + r); c.lineTo(px + r * 1.4, py - r * 0.4); }
      c.stroke();
    }
  }
  function ball(c, x, y, r, turn, skin, lace) { c.save(); c.translate(x, y); c.rotate(turn); c.beginPath(); lens(c, 0, 0, r, r * 0.6); c.fillStyle = css(skin); c.fill(); c.fillStyle = css(lace); c.fillRect(-r * 0.36, -r * 0.045, r * 0.72, r * 0.09); for (var i = -2; i <= 2; i++) c.fillRect(i * r * 0.15 - r * 0.025, -r * 0.14, r * 0.05, r * 0.28); c.fillRect(-r * 0.72, -r * 0.2, r * 0.07, r * 0.4); c.fillRect(r * 0.65, -r * 0.2, r * 0.07, r * 0.4); c.restore(); }
  // Everything the full-screen wipes need: in by 400, gone by 1000.
  function inOut(t, i, step) { return {a: smooth(span(t, i * step, 380 - i * step * 0.3)), b: smooth(span(t, 590 + i * step, 400 - i * step))}; }

  // ---- The packages ---------------------------------------------------------------
  var NETS = {
    // Charcoal plate with a raised tab. The board steps aside, stadium towers rise.
    espn: {exit: 'left', layout: 'std', type: 'rise', swap: 'up', shape: 'soft', open: 'towers', w: 432, h: 58, tab: 1,
      face: function (c, s, b, t) { var p = s.pal;
        box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, [58, 60, 66]], [0.22, [30, 31, 36]], [1, [8, 9, 12]]]), b.x, b.y, b.w, b.h);
        box(c, fade(c, b.x, 0, b.x + b.w * 0.62, 0, [[0, p.lit], [0.35, p.base], [1, INK]]), b.x + 2, b.y + 11, b.w * 0.62, b.h - 13);
        for (var i = 0; i < 9; i++) box(c, css(mix(p.base, INK, 0.45)), b.x + 74 + i * 22, b.y + b.h - 8 - (3 + 5 * Math.abs(Math.sin(t / 420 + i * 0.8))), 12, 12); // the crowd bouncing
      },
      edge: function (c, s, b) { frame(c, this, b, 'rgb(120,124,134)', 1); box(c, css(s.pal.lit), b.x + 4, b.y + 2, b.w - 8, 1); },
      wipe: function (c, s, t, W, H) { var p = s.pal;
        for (var i = 0; i < 12; i++) { var d = Math.floor(Math.abs(i - 5.5)), q = inOut(t, d, 26), w = W / 12, x = i * w, top = H - (H + 14 + (i % 3) * 6) * q.a, foot = H - (H + 30) * q.b;
          if (foot <= top) continue;
          box(c, css(i % 2 ? p.base : mix(p.base, p.dark, 0.5)), x, top, w + 0.6, foot - top); box(c, css(p.accent), x, top, w + 0.6, 5); box(c, css(p.accent), x, foot - 4, w + 0.6, 4);
          for (var y = top + 12; y < foot - 8; y += 11) for (var n = 0; n < 4; n++) if (rand(i * 40 + n + Math.round((y - top) / 11) * 7) > 0.35) box(c, css(p.lit, 1), x + 5 + n * 8.5, y, 4, 4); } }
    },
    // Big crest off the left end, white capsule, floodlights.
    nflespn: {exit: 'right', layout: 'flip', type: 'slam', swap: 'left', shape: 'box', open: 'center', w: 452, h: 60, bigCrest: 1,
      face: function (c, s, b, t) { var p = s.pal;
        box(c, fade(c, b.x, 0, b.x + b.w, 0, [[0, [22, 23, 28]], [0.45, [44, 46, 52]], [0.72, p.base], [1, p.lit]]), b.x, b.y, b.w, b.h);
        box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, WHITE, 0.2], [0.3, WHITE, 0], [0.7, INK, 0], [1, INK, 0.6]]), b.x, b.y, b.w, b.h);
        var x = b.x + b.w * 0.5 + Math.sin(t / 700) * 90; // one floodlight drifting over the metal
        poly(c, css(WHITE, 0.13), [[x - 8, b.y], [x + 8, b.y], [x + 46, b.y + b.h], [x - 46, b.y + b.h]]);
      },
      edge: function (c, s, b) { box(c, css(s.pal.accent), b.x, b.y, b.w, 2); box(c, 'rgb(230,233,240)', b.x, b.y + b.h - 2, b.w, 2); },
      capsule: 1,
      wipe: function (c, s, t, W, H) { var p = s.pal, a = smooth(span(t, 0, 330)), b = smooth(span(t, 600, 390)), half = H / 2 * (1 - b);
        // Two steel doors meet, the lights hit, then they part up and down.
        [0, 1].forEach(function (i) { var x = i ? W - W / 2 * a : W / 2 * a - W / 2, col = i ? p.base : mix(p.base, INK, 0.45);
          [[0, 0], [H - half, half]].forEach(function (r, j) { box(c, css(col), x, r[0], W / 2 + 0.6, half || 0); for (var n = 0; n < 5; n++) box(c, css(mix(col, INK, 0.3)), x + 24 + n * 48, r[0], 10, half); box(c, css(p.accent), x, j ? r[0] : r[0] + half - 4, W / 2 + 0.6, 4); }); });
        var f = span(t, 300, 300); if (f > 0 && f < 1) for (var i = 0; i < 6; i++) { var lx = W * (i + 0.5) / 6, r = 14 * Math.sin(f * Math.PI); disc(c, '#fff', lx, 16, r); disc(c, '#fff', lx, H - 16, r); } }
    },
    // Gray glass middle, team ends, one white line that draws itself.
    abc: {exit: 'shrink', layout: 'mid', type: 'spread', swap: 'up', shape: 'soft', open: 'line', w: 440, h: 60, hub: 'column', clock: 11,
      face: function (c, s, b) { var p = s.pal;
        box(c, fade(c, b.x, 0, b.x + b.w, 0, [[0, p.lit], [0.2, p.base], [0.4, mix(p.base, INK, 0.8)], [0.6, mix(p.base, INK, 0.8)], [0.8, p.base], [1, p.lit]]), b.x, b.y, b.w, b.h);
        box(c, css(INK, 0.35), b.x, b.y + b.h * 0.3, b.w, 1.5); box(c, css(WHITE, 0.14), b.x, b.y, b.w, b.h * 0.3);
      },
      hubArt: function (c, s, r) { box(c, fade(c, 0, r.y, 0, r.y + r.h, [[0, [96, 98, 104]], [0.3, [62, 64, 70]], [1, [28, 29, 34]]]), r.x, r.y, r.w, r.h); },
      edge: function (c, s, b, t) { var k = out(span(t, 260, 620)), y = b.y + b.h - 4; box(c, '#fff', b.x + b.w / 2 - b.w * 0.47 * k, y, b.w * 0.94 * k, 1.4); if (k > 0.5) [-1, 1].forEach(function (d) { var x = b.x + b.w / 2 + d * 44; poly(c, '#fff', [[x - 5, y], [x, y - 5], [x + 5, y]]); }); },
      wipe: function (c, s, t, W, H) { var p = s.pal, max = Math.hypot(W, H) / 2 + 12, hole = max * smooth(span(t, 580, 420)), cx = W / 2, cy = H / 2;
        c.save(); if (hole > 0) { c.beginPath(); c.rect(0, 0, W, H); c.arc(cx, cy, hole, 0, TAU, true); c.clip(); }
        [p.accent, INK, p.base, WHITE, p.dark, p.base].forEach(function (col, i) { disc(c, css(col), cx, cy, (max - (i > 2 ? [0, 0, 0, 168, 162, 128][i] : 0)) * smooth(span(t, i * 45, 340))); }); c.restore(); }
    },
    // Ribbed glass, field lines that move, and a football that opens it. Gold for the semifinals on.
    cfp: {exit: 'down', layout: 'std', type: 'sweep', swap: 'left', shape: 'soft', open: 'ribs', w: 446, h: 60, trim: 20, metal: function (s) { return s.gold ? [233, 188, 84] : [206, 213, 224]; },
      face: function (c, s, b, t) { var p = s.pal, m = this.metal(s);
        box(c, fade(c, b.x, 0, b.x + b.w, 0, [[0, p.lit], [0.3, p.base], [0.62, mix(p.base, INK, 0.7)], [1, INK]]), b.x, b.y, b.w, b.h);
        for (var i = 0; i < 24; i++) { var x = b.x + b.w * i / 24, w = b.w / 24; box(c, css(WHITE, 0.13), x, b.y, w * 0.3, b.h); box(c, css(INK, 0.25), x + w * 0.75, b.y, w * 0.25, b.h); }
        for (i = 0; i < 3; i++) { var y = b.y + 10 + i * 19; c.beginPath(); c.moveTo(b.x, y); for (x = 0; x <= b.w * 0.7; x += 8) c.lineTo(b.x + x, y + Math.sin(x / 40 + t / 380 + i * 1.7) * 3.4); c.lineWidth = 1; c.strokeStyle = css(m, 0.42); c.stroke(); }
      },
      edge: function (c, s, b) { var m = css(this.metal(s)); frame(c, this, b, m, 1.2); c.strokeStyle = m; [0, 8, 14].forEach(function (d, i) { c.beginPath(); c.moveTo(b.x + b.w - 126 - d, b.y); c.quadraticCurveTo(b.x + b.w - 124 - d, b.y + b.h * 0.6, b.x + b.w - 114 - d, b.y + b.h); c.lineWidth = i ? 1.2 : 2.6; c.stroke(); }); },
      wipe: function (c, s, t, W, H) { var p = s.pal, m = this.metal(s), n = 20, w = W / n;
        for (var i = 0; i < n; i++) { var d = Math.abs(i - 9.5) / 9.5, a = smooth(span(t, 60 + d * 150, 240)), b = smooth(span(t, 600 + d * 130, 260)), k = a * (1 - b); if (k <= 0) continue;
          var x = i * w + (b ? w * b : 0); box(c, css(i % 2 ? p.base : mix(p.base, p.dark, 0.35)), x, 0, w * k + 0.6, H); box(c, css(mix(p.lit, m, 0.45)), x, 0, w * 0.2 * k, H); box(c, css(p.dark), x + w * 0.82 * k, 0, w * 0.2 * k, H); }
        for (i = 0; i < 6; i++) { var ln = span(t, 200 + i * 30, 260) * (1 - span(t, 580, 180)); if (ln > 0) box(c, css(m), W / 2 - W / 2 * ln, H * (i + 0.5) / 6, W * ln, 1.4); }
        var f = span(t, 0, 330); if (t < 330) ball(c, W / 2, H * (1.2 - 0.7 * out(f)), 26 + 60 * f, f * 7, m, INK); }
    },
    // Marker on paper: scribbled plays, sticker crest, letters that will not sit still.
    fox: {exit: 'fold', layout: 'flip', type: 'wobble', swap: 'cut', shape: 'torn', open: 'scrawl', w: 440, h: 60, sticker: 1, outline: 1,
      face: function (c, s, b, t) { var p = s.pal, f = Math.floor(t / 150) % 3; box(c, css(p.base), b.x - 4, b.y, b.w + 8, b.h); doodles(c, css(mix(p.base, light(p.base) > 90 ? INK : WHITE, 0.2)), b.x, b.y, b.w, b.h, 17, f); },
      edge: function (c, s, b, t) { // a yellow marker underline, drawn as you watch
        var k = span(t, 650, 420), x = b.x + 132, w = 150, y = b.y + b.h - 2.6, i; if (k <= 0) return; c.beginPath(); c.moveTo(x, y); for (i = 1; i <= 24 * k; i++) c.lineTo(x + w * i / 24, y + (i % 2 ? -2.2 : 1.4)); c.strokeStyle = '#ffd400'; c.lineWidth = 2.6; c.stroke(); },
      wipe: function (c, s, t, W, H) { var p = s.pal, n = 9, a = smooth(span(t, 0, 420)), b = smooth(span(t, 580, 420));
        // The marker colors the whole screen in, and an eraser follows the same path.
        function path(k) { var L = n * k; c.beginPath(); c.moveTo(-60, -10); for (var i = 0; i < n; i++) { var q = clamp(L - i, 0, 1); if (q <= 0) break; var x0 = i % 2 ? W + 60 : -60, x1 = i % 2 ? -60 : W + 60, y0 = (H + 40) * i / n - 12, y1 = (H + 40) * (i + 1) / n - 12; c.lineTo(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q); } }
        c.save(); c.lineJoin = 'round'; c.lineCap = 'round'; path(a); c.lineWidth = H / n * 2.5; c.strokeStyle = css(p.accent); c.stroke(); path(a); c.lineWidth = H / n * 2.2; c.strokeStyle = css(p.base); c.stroke();
        c.globalCompositeOperation = 'source-atop'; doodles(c, css(mix(p.base, light(p.base) > 90 ? INK : WHITE, 0.28)), 0, 0, W, H, 34, Math.floor(t / 130)); c.globalCompositeOperation = 'destination-out'; if (b > 0) { path(b); c.lineWidth = H / n * 2.6; c.strokeStyle = '#000'; c.stroke(); } c.restore(); }
    },
    // No box at all: huge type standing on the grass over a soft shade.
    nflfox: {exit: 'fade', layout: 'std', type: 'zoom', swap: 'left', shape: 'box', open: 'left', w: 470, h: 66, bare: 1, outline: 1, scale: 1.28,
      glass: function (c, s, b) { c.fillStyle = fade(c, 0, b.y - 34, 0, b.y + b.h + 6, [[0, INK, 0], [0.5, mix(s.pal.dark, INK, 0.5), 0.55], [1, mix(s.pal.dark, INK, 0.4), 0.95]]); c.fillRect(0, b.y - 34, 480, b.h + 44); },
      face: function () {},
      edge: function (c, s, b, t) { var k = out(span(t, 420, 460)); box(c, css(s.pal.lit), b.x + 4, b.y + b.h - 3, (b.w - 130) * k, 3); box(c, '#fff', b.x + 4 + (b.w - 130) * k, b.y + b.h - 3, 10 * k, 3); },
      wipe: function (c, s, t, W, H) { var p = s.pal, n = 4, h = H / n, text = (String(s.team.mascot || s.team.name).toUpperCase() + '  ').repeat(6);
        for (var i = 0; i < n; i++) { var q = inOut(t, i, 45), dir = i % 2 ? 1 : -1, x0 = dir > 0 ? -W + W * q.a + W * q.b : W - W * q.a - W * q.b; box(c, css(i % 2 ? p.base : p.dark), x0, i * h, W, h + 0.6);
          c.save(); c.beginPath(); c.rect(x0, i * h, W, h); c.clip(); c.font = Math.round(h * 0.86) + 'px RBUBoot,RBCOperator8,monospace'; c.textBaseline = 'middle'; c.textAlign = 'left'; c.fillStyle = css(i % 2 ? p.dark : p.base); c.fillText(text, x0 - 120 + dir * (t * 0.09 - 60), i * h + h * 0.54); c.restore(); } }
    },
    // Clean flat color blocks seen through an opening lens.
    cbs: {exit: 'line', layout: 'std', type: 'slide', swap: 'up', shape: 'soft', open: 'lens', w: 430, h: 58,
      face: function (c, s, b, t) { var p = s.pal; box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.base, p.lit, 0.5)], [0.5, p.base], [1, mix(p.base, p.dark, 0.6)]]), b.x, b.y, b.w, b.h);
        c.save(); c.beginPath(); c.rect(b.x, b.y, b.w, b.h); c.clip(); for (var i = 0; i < 4; i++) { var r = ((t / 26 + i * 34) % 136) + 14; c.beginPath(); lens(c, b.x + 40, b.y + b.h / 2, r * 1.7, r * 0.62); c.lineWidth = 2; c.strokeStyle = css(p.lit, 0.55 * (1 - r / 150)); c.stroke(); } c.restore(); },
      edge: function (c, s, b) { frame(c, this, b, 'rgb(12,13,18)', 1.4); box(c, css(s.pal.accent), b.x + 2, b.y + b.h - 4, b.w - 4, 2.4); },
      wipe: function (c, s, t, W, H) { var p = s.pal, a = smooth(span(t, 0, 400)), b = smooth(span(t, 590, 410)), cx = W / 2, cy = H / 2; c.save(); if (b > 0) { c.beginPath(); c.rect(0, 0, W, H); lens(c, cx, cy, W * 1.3 * b, H * 1.7 * b); c.clip('evenodd'); }
        [[p.accent, 1], [p.dark, 0.93], [p.base, 0.86]].forEach(function (r, i) { var k = clamp(a * 1.1 - i * 0.05, 0, 2) * r[1]; c.beginPath(); lens(c, cx, cy, W * 1.45 * k, H * 1.9 * k * k); c.fillStyle = css(r[0]); c.fill(); });
        c.beginPath(); lens(c, cx, cy, W * 0.42 * a, H * 0.4 * a); c.fillStyle = css(p.lit); c.fill(); c.beginPath(); lens(c, cx, cy, W * 0.4 * a, H * 0.375 * a); c.fillStyle = css(p.dark); c.fill(); disc(c, css(p.base), cx, cy, H * 0.33 * a); c.restore(); }
    },
    // Smoked glass the full width of the screen, opened like a fan of feathers.
    nbc: {exit: 'down', layout: 'std', type: 'drop', swap: 'up', shape: 'box', open: 'right', w: 480, h: 58, foot: 0,
      face: function (c, s, b, t) { var p = s.pal; box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.lit, WHITE, 0.15)], [0.08, mix(p.base, INK, 0.25)], [0.5, mix(p.base, INK, 0.35)], [0.52, mix(p.base, INK, 0.62)], [1, mix(p.base, INK, 0.4)]]), b.x, b.y, b.w, b.h);
        for (var i = 0; i < 7; i++) { var a = -Math.PI * (0.12 + i * 0.127) + Math.sin(t / 1100) * 0.05, x = b.x + 40, y = b.y + b.h + 8; poly(c, css(i % 2 ? p.lit : WHITE, 0.1), [[x, y], [x + Math.cos(a - 0.16) * 260, y + Math.sin(a - 0.16) * 260], [x + Math.cos(a + 0.16) * 260, y + Math.sin(a + 0.16) * 260]]); } },
      edge: function (c, s, b) { box(c, 'rgb(196,206,220)', b.x, b.y, b.w, 1.2); box(c, css(s.pal.accent), b.x, b.y + b.h - 2, b.w, 2); },
      wipe: function (c, s, t, W, H) { var p = s.pal, n = 7, cx = W / 2, cy = H + 24, R = W, tones = [p.dark, p.base, mix(p.base, p.lit, 0.5), p.lit, mix(p.base, p.lit, 0.5), p.base, p.dark];
        for (var i = 0; i < n; i++) { var d = Math.abs(i - 3), a = smooth(span(t, 40 * d, 290)), b = smooth(span(t, 590 + (n - 1 - i) * 32, 210)), wide = Math.PI / n, mid = -Math.PI + wide * (i + 0.5), r = R * (0.2 + 0.8 * a) * (a > 0 ? 1 : 0), from = mid - wide * 0.52, to = from + wide * 1.04 * (1 - b); if (!r || to <= from) continue;
          c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, r, from, to); c.closePath(); c.fillStyle = css(tones[i]); c.fill(); c.lineWidth = 2.4; c.strokeStyle = css(p.accent); c.stroke(); } }
    },
    // Arched glass around a round dial, with fireworks over the stadium.
    nflnbc: {exit: 'fade', layout: 'mid', type: 'drop', swap: 'up', shape: 'arch', open: 'dial', w: 474, h: 52, hub: 'dial', inset: 26, foot: 3,
      face: function (c, s, b) { var p = s.pal; box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.lit, WHITE, 0.45)], [0.12, p.lit], [0.48, p.base], [0.52, mix(p.base, p.dark, 0.55)], [1, mix(p.base, p.dark, 0.3)]]), b.x, b.y, b.w, b.h); },
      hubArt: function (c, s, r, t) { var x = r.x + r.w / 2, y = r.y + r.h / 2; disc(c, 'rgb(190,200,216)', x, y, r.w / 2); disc(c, 'rgb(22,27,40)', x, y, r.w / 2 - 1.8); for (var i = 0; i < 12; i++) if (Math.floor(t / 90) % 12 !== i) { var a = i * TAU / 12; box(c, css(s.pal.lit), Math.round(x + Math.cos(a) * (r.w / 2 - 5)) - 1, Math.round(y + Math.sin(a) * (r.w / 2 - 5)) - 1, 2, 2); } },
      edge: function (c, s, b) { frame(c, this, b, 'rgb(205,214,230)', 1); },
      back: function (c, s, b, t) { burst(c, s, t - 260, 86, b.y - 18, 34, 1); burst(c, s, t - 560, 394, b.y - 26, 38, 2); burst(c, s, t - 1700, 140, b.y - 30, 28, 3); burst(c, s, t - 2050, 344, b.y - 20, 30, 4); },
      wipe: function (c, s, t, W, H) { var p = s.pal, a = smooth(span(t, 0, 330)), b = smooth(span(t, 640, 360)), top = H * 1.25 * b; c.save(); c.beginPath(); c.rect(0, 0, W, H); if (b > 0) { c.moveTo(0, 0); c.lineTo(W, 0); c.lineTo(W, top - 40); c.quadraticCurveTo(W / 2, top + 26, 0, top - 40); c.closePath(); } c.clip('evenodd');
        disc(c, css(p.lit), W / 2, H / 2, W * 0.62 * a); c.beginPath(); c.arc(W / 2, H / 2, W * 0.6 * a, 0, TAU); c.fillStyle = fade(c, 0, 0, 0, H, [[0, mix(p.dark, INK, 0.6)], [1, p.base]]); c.fill();
        burst(c, s, t - 150, W * 0.2, H * 0.3, 62, 5); burst(c, s, t - 230, W * 0.8, H * 0.34, 70, 6); burst(c, s, t - 330, W * 0.34, H * 0.7, 48, 7); burst(c, s, t - 380, W * 0.68, H * 0.72, 50, 8); c.restore(); }
    },
    // Flat blocks and a black column taller than the rest.
    usa: {exit: 'shrink', layout: 'mid', type: 'slide', swap: 'left', shape: 'box', open: 'rows', w: 480, h: 54, hub: 'tall', foot: 0, ghost: 1,
      face: function (c, s, b) { var p = s.pal; box(c, css(p.base), b.x, b.y, b.w, b.h); box(c, css(mix(p.base, p.dark, 0.35)), b.x, b.y + b.h * 0.62, b.w, b.h * 0.38); },
      hubArt: function (c, s, r) { box(c, '#07080c', r.x, r.y, r.w, r.h); box(c, 'rgb(24,26,40)', r.x, r.y, r.w, 12); },
      edge: function (c, s, b) { box(c, css(s.pal.accent), b.x, b.y, b.w, 2); },
      wipe: function (c, s, t, W, H) { var p = s.pal, n = 7, h = H / n; for (var i = 0; i < n; i++) { var q = inOut(t, i, 28), x = i % 2 ? W * (1 - q.a) - W * q.b : -W * (1 - q.a) + W * q.b; box(c, css([p.base, p.accent, p.base, p.dark, p.base, p.accent, p.base][i]), x, i * h, W, h + 0.6); } }
    },
    // Rounded capsules that inflate and bounce.
    tnt: {exit: 'shrink', layout: 'std', type: 'pop', swap: 'up', shape: 'pill', open: 'pill', w: 462, h: 56, inset: 16, trim: 16,
      face: function (c, s, b) { var p = s.pal; box(c, '#08090d', b.x, b.y, b.w, b.h); c.beginPath(); round(c, b.x + 4, b.y + 4, b.w - 144, b.h - 8, 30); c.fillStyle = fade(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.lit, WHITE, 0.25)], [0.3, p.base], [1, p.dark]]); c.fill(); c.beginPath(); round(c, b.x + 16, b.y + 7, b.w - 180, 5, 3); c.fillStyle = css(WHITE, 0.3); c.fill(); },
      edge: function (c, s, b) { frame(c, this, b, 'rgb(86,90,104)', 1); },
      wipe: function (c, s, t, W, H) { var p = s.pal, g = 26; for (var y = 0, j = 0; y < H + g; y += g * 0.866, j++) for (var x = (j % 2) * g / 2 - g; x < W + g; x += g) { var d = (x + y * 0.5) / (W + H * 0.5), k = pop(span(t, d * 210, 210)) * (1 - smooth(span(t, 590 + d * 230, 180))); disc(c, css(p.accent), x, y, g * 0.68 * k); }
        for (y = 0, j = 0; y < H + g; y += g * 0.866, j++) for (x = (j % 2) * g / 2 - g; x < W + g; x += g) { d = (x + y * 0.5) / (W + H * 0.5); k = pop(span(t, 50 + d * 210, 210)) * (1 - smooth(span(t, 570 + d * 230, 180))); disc(c, css(j % 3 ? p.base : mix(p.base, p.lit, 0.35)), x, y, g * 0.66 * k); } }
    },
    // Swept-away corners, racing slashes, white against navy.
    nfltnf: {exit: 'down', layout: 'std', type: 'dash', swap: 'left', shape: 'boat', open: 'center', w: 470, h: 58, inset: 20, slant: 0.32, trim: 30, foot: 4,
      face: function (c, s, b, t) { var p = s.pal, navy = [12, 22, 46]; box(c, css(navy), b.x, b.y, b.w, b.h); box(c, fade(c, b.x, 0, b.x + b.w * 0.7, 0, [[0, p.lit], [0.4, p.base], [1, p.dark]]), b.x, b.y, b.w - 146, b.h); poly(c, css(navy), [[b.x + b.w - 160 + 18, b.y], [b.x + b.w, b.y], [b.x + b.w, b.y + b.h], [b.x + b.w - 160, b.y + b.h]]);
        for (var i = 0; i < 6; i++) { var x = b.x + 60 + ((t * 0.16 + i * 70) % 300); poly(c, css(WHITE, 0.08), [[x + 18, b.y], [x + 26, b.y], [x + 8, b.y + b.h], [x, b.y + b.h]]); } },
      edge: function (c, s, b, t) { frame(c, this, b, 'rgb(214,222,236)', 1.2); var k = out(span(t, 420, 360)); slashes(c, '#fff', b.x + b.w - 163, b.y + b.h - (b.h) * k, b.h * k, 1, 8, 3.4, 18 * k); slashes(c, css(s.pal.lit), b.x + b.w - 172, b.y + b.h - b.h * k, b.h * k, 1, 8, 3, 18 * k); },
      wipe: function (c, s, t, W, H) { var p = s.pal, L = H * 0.42, set = [[WHITE, 0, 26], [[12, 22, 46], 26, 60], [p.accent, 86, 16], [p.base, 102, W + 40], [p.accent, W + 142, 16], [[12, 22, 46], W + 158, 60], [WHITE, W + 218, 26]], total = W + 244, x = t < 500 ? W + 20 - (total / 2 + W / 2 + 20) * out(span(t, 0, 420)) : (W - total) / 2 - (total / 2 + W / 2 + L) * smooth(span(t, 610, 380));
        set.forEach(function (r) { poly(c, css(r[0]), [[x + r[1] + L / 2, 0], [x + r[1] + r[2] + L / 2 + 0.6, 0], [x + r[1] + r[2] - L / 2 + 0.6, H], [x + r[1] - L / 2, H]]); });
        c.save(); c.globalCompositeOperation = 'source-atop'; for (var i = 0; i < 9; i++) { var sx = W - ((t * 0.9 + i * 77) % (W + 160)) + 40, y = (i + 0.5) * H / 9; box(c, css(p.lit), sx, y, 50 + 30 * rand(i), 2); } c.restore(); }
    },
    // Glossy ends, dark middle, and beams of light stretching past.
    nflnetflix: {exit: 'fade', layout: 'mid', type: 'spread', swap: 'cut', shape: 'bow', open: 'beams', w: 472, h: 60, hub: 'column', foot: 3, clock: 15,
      face: function (c, s, b, t) { var p = s.pal; box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, mix(p.lit, WHITE, 0.35)], [0.1, p.lit], [0.45, p.base], [1, p.dark]]), b.x, b.y, b.w, b.h); for (var i = 0; i < 9; i++) { var x = b.x + (rand(i) * b.w + t * (0.012 + rand(i + 3) * 0.02)) % b.w; box(c, css(i % 3 ? p.lit : p.accent, 0.3), x, b.y, 2 + rand(i + 7) * 6, b.h); } },
      hubArt: function (c, s, r) { box(c, 'rgb(26,34,52)', r.x, r.y, r.w, r.h); for (var y = r.y; y < r.y + r.h; y += 3) box(c, 'rgb(33,43,64)', r.x, y, r.w, 1); },
      edge: function (c, s, b) { frame(c, this, b, css(mix(s.pal.lit, WHITE, 0.5)), 1); },
      wipe: function (c, s, t, W, H) { var p = s.pal, a = span(t, 0, 400), b = smooth(span(t, 600, 400)), tones = [p.base, p.lit, p.dark, p.accent, p.base, mix(p.base, p.lit, 0.5), p.dark, WHITE];
        // Threads of light fan out from one bright line, fill the screen, then fly past the camera.
        var n = 34, z = smooth(a), cx = W / 2; for (var i = 0; i < n; i++) { var u = (i + 0.5) / n * 2 - 1, w = W / n * (0.1 + 0.9 * z) * (1 + b * 0.5), x = cx + u * (W / 2) * z + Math.sign(u) * b * (W * 0.62 + 6) - w / 2, h = H * smooth(span(t, Math.abs(u) * 110, 240)); box(c, css(tones[(i * 5) % 8 === 7 && i % 3 ? 0 : (i * 5) % 8]), x, H / 2 - h / 2, w + 0.8, h); } }
    },
    // Bright white panels, black middle, orange corners.
    cw: {exit: 'left', layout: 'mid', type: 'rise', swap: 'up', shape: 'soft', open: 'center', w: 452, h: 58, hub: 'column', paper: 1,
      face: function (c, s, b) { var p = s.pal; box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, WHITE], [0.8, [246, 247, 250]], [1, [150, 154, 164]]]), b.x, b.y, b.w, b.h); box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, p.base], [0.8, p.base], [1, p.dark]]), b.x, b.y, 54, b.h); box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, p.base], [0.8, p.base], [1, p.dark]]), b.x + b.w - 54, b.y, 54, b.h); },
      hubArt: function (c, s, r) { box(c, fade(c, 0, r.y, 0, r.y + r.h, [[0, [44, 44, 48]], [1, [2, 2, 4]]]), r.x, r.y, r.w, r.h); box(c, '#ff4d1c', r.x, r.y, r.w, 2); },
      edge: function (c, s, b, t) { var k = out(span(t, 480, 420)), hub = 41; box(c, css(s.pal.base), b.x + 60, b.y + b.h - 4.5, (b.w / 2 - hub - 68) * k, 2); box(c, css(s.pal.base), b.x + b.w - 60 - (b.w / 2 - hub - 68) * k, b.y + b.h - 4.5, (b.w / 2 - hub - 68) * k, 2); },
      wipe: function (c, s, t, W, H) { var p = s.pal, orange = [255, 77, 28], a = smooth(span(t, 0, 380)), b = smooth(span(t, 600, 400)), x = W / 2, y = H / 2;
        // Four panels turn in like a pinwheel and leave the way they were heading.
        [[0, 0, -1, 0, p.base], [1, 0, 0, -1, WHITE], [1, 1, 1, 0, p.base], [0, 1, 0, 1, WHITE]].forEach(function (q) { var k = (1 - a) - b, px = q[0] * x + q[2] * k * x * 2.05, py = q[1] * y + q[3] * k * y * 2.05; box(c, css(q[4]), px, py, x + 0.6, y + 0.6); box(c, css(orange), px + (q[2] ? 0 : x / 2 - 30), py + (q[2] ? y / 2 - 20 : 0), q[2] ? 6 : 60, q[2] ? 40 : 6); });
        var r = 88 * pop(span(t, 230, 260)) * (1 - span(t, 560, 160)); box(c, '#0a0a0c', x - r, y - r * 0.86, r * 2, r * 1.72); box(c, css(orange), x - r, y - r * 0.86, r * 2, 5 * Math.min(1, r / 40)); }
    },
    // A steel strip cut into tiles that flip like an old departures board.
    flosports: {exit: 'fold', layout: 'std', type: 'flip', swap: 'cut', shape: 'box', open: 'tiles', w: 448, h: 58,
      face: function (c, s, b) { var p = s.pal; box(c, fade(c, 0, b.y, 0, b.y + b.h, [[0, [128, 133, 142]], [0.12, [84, 88, 97]], [0.5, [58, 61, 69]], [1, [34, 36, 42]]]), b.x, b.y, b.w, b.h); box(c, css(p.base), b.x + 3, b.y + 4, 66, b.h - 8); box(c, css(p.dark), b.x + 3, b.y + b.h / 2, 66, b.h / 2 - 4); for (var i = 0; i < 5; i++) { var x = b.x + 73 + i * 50; box(c, 'rgb(40,43,50)', x, b.y + 4, 47, b.h - 8); box(c, 'rgb(54,57,66)', x, b.y + 4, 47, b.h / 2 - 4); } box(c, 'rgb(18,19,23)', b.x, b.y + b.h / 2, b.w, 1); },
      edge: function (c, s, b) { frame(c, this, b, 'rgb(12,13,16)', 1.4); box(c, css(s.pal.lit), b.x + 3, b.y + b.h - 4, b.w - 6, 2); },
      wipe: function (c, s, t, W, H) { var p = s.pal, nx = 10, ny = 5, w = W / nx, h = H / ny; for (var j = 0; j < ny; j++) for (var i = 0; i < nx; i++) { var d = (i + j) / (nx + ny), a = out(span(t, d * 230, 180)), b = smooth(span(t, 600 + d * 220, 170)), k = a * (1 - b); if (k <= 0) continue; var y = j * h + h / 2; box(c, css((i + j) % 2 ? p.base : mix(p.base, p.dark, 0.45)), i * w, y - h / 2 * k, w + 0.6, h * k + 0.6); box(c, css(p.lit), i * w + 2, y - h / 2 * k + 2 * k, w - 4, 1.5); if (k < 0.9) box(c, css(p.accent), i * w, y - 1, w, 2); } }
    },
    // Halftime: drum-line bars and marching slashes.
    swactv: {exit: 'left', layout: 'flip', type: 'beat', swap: 'left', shape: 'box', open: 'beat', w: 456, h: 58, lead: 14,
      face: function (c, s, b, t) { var p = s.pal; box(c, fade(c, b.x, 0, b.x + b.w, 0, [[0, INK], [0.35, p.dark], [1, p.base]]), b.x, b.y, b.w, b.h); for (var i = 0; i < 26; i++) { var h = (0.2 + 0.8 * Math.abs(Math.sin(t / 190 + i * 0.9) * Math.cos(t / 310 + i * 1.7))) * 24; box(c, css(mix(p.base, p.lit, 0.55), 0.6), b.x + 136 + i * 9.2, b.y + b.h - 3 - h, 6, h); } },
      edge: function (c, s, b, t) { box(c, css(s.pal.accent), b.x, b.y, b.w, 2); box(c, 'rgb(232,206,140)', b.x, b.y + b.h - 2.6, b.w, 2.6); c.save(); c.beginPath(); c.rect(b.x + 116, b.y, 18, b.h); c.clip(); slashes(c, '#fff', b.x + 98 + (Math.floor(t / 120) % 4) * 3, b.y, b.h, 4, 12, 4, 12); c.restore(); },
      wipe: function (c, s, t, W, H) { var p = s.pal, n = 18, w = W / n; for (var i = 0; i < n; i++) { var d = Math.abs(i - 8.5) / 8.5, a = span(t, d * 90, 300), b = smooth(span(t, 610 + (1 - d) * 120, 250)), jump = Math.sin(a * Math.PI * 3) * 0.2 * (1 - a), k = clamp(smooth(a) + jump, 0, 1) * (1 - b), h = (H / 2 + 0.6) * k; box(c, css(i % 2 ? p.base : p.dark), i * w, 0, w + 0.6, h); box(c, css(i % 2 ? p.dark : p.base), i * w, H - h, w + 0.6, h); box(c, css(p.accent), i * w, h - 4, w + 0.6, 4 * Math.min(1, k * 4)); box(c, css(p.accent), i * w, H - h, w + 0.6, 4 * Math.min(1, k * 4)); } }
    },
    // OT7: black and neon green, cut corners, big slabs that lock together.
    ot7: {exit: 'down', layout: 'std', type: 'slam', swap: 'left', shape: 'cut', open: 'slabs', w: 448, h: 60, inset: 6,
      face: function (c, s, b, t) { var p = s.pal; box(c, 'rgb(12,13,17)', b.x, b.y, b.w, b.h); poly(c, css(p.base), [[b.x, b.y], [b.x + 196, b.y], [b.x + 160, b.y + b.h], [b.x, b.y + b.h]]); poly(c, css(mix(p.base, p.lit, 0.4)), [[b.x + 196, b.y], [b.x + 208, b.y], [b.x + 172, b.y + b.h], [b.x + 160, b.y + b.h]]);
        for (var i = 0; i < 7; i++) { var x = b.x + 80 + ((t * 0.09 + i * 56) % 300); poly(c, 'rgba(198,255,0,.10)', [[x + 26, b.y], [x + 40, b.y], [x + 6, b.y + b.h], [x - 8, b.y + b.h]]); } },
      edge: function (c, s, b) { frame(c, this, b, '#c6ff00', 1.6); },
      wipe: function (c, s, t, W, H) { var p = s.pal, neon = [198, 255, 0], n = 4, w = (W + 160) / n;
        // Slabs drop in from above and below in turn, meet, and slide apart.
        for (var i = 0; i < n; i++) { var q = inOut(t, i, 40), up = i % 2 ? 1 : -1, x = -80 + i * w, y = up * (H + 20) * (1 - q.a) - up * (H + 20) * q.b;
          poly(c, css(neon), [[x + 84, y - 4], [x + w + 90, y - 4], [x + w + 6, y + H + 4], [x, y + H + 4]]); poly(c, css(i % 2 ? p.base : [16, 17, 22]), [[x + 88, y - 4], [x + w + 84, y - 4], [x + w, y + H + 4], [x + 4, y + H + 4]]); } }
    },
    // The plain Retro Bowl board: an old arcade message box.
    simple: {exit: 'fold', layout: 'std', type: 'typed', swap: 'cut', shape: 'box', open: 'blocks', w: 424, h: 62,
      face: function (c, s, b) { box(c, css(INK), b.x, b.y, b.w, b.h); box(c, css(s.pal.base), b.x + 5, b.y + 5, b.w - 10, b.h - 10); box(c, css(s.pal.dark), b.x + 5, b.y + b.h - 13, b.w - 10, 8); },
      edge: function (c, s, b, t) { frame(c, this, b, '#fff', 2); var on = Math.floor(t / 220) % 2; for (var i = 0; i < 10; i++) box(c, css(i % 2 === on ? s.pal.accent : WHITE), b.x + 8 + i * 30, b.y + b.h - 4.5, 8, 2); },
      wipe: function (c, s, t, W, H) { var p = s.pal, g = 24, n = 0; for (var y = 0; y < H; y += g) for (var x = 0; x < W; x += g) { var r = rand(++n); if (t > r * 330 && t < 600 + r * 370) box(c, css((x / g + y / g) % 2 ? p.base : p.dark), x, y, g, g); } }
    }
  };
  OPEN.slabs = function (c, b, k) { for (var i = 0; i < 4; i++) { var q = span(k, i * 0.13, 0.6), h = (b.h + 34) * q; rect(c, b.x + b.w * i / 4, i % 2 ? b.y + b.h + 4 - h : b.y - 30, b.w / 4 + 0.6, h); } };
  // Beams: the plate slides open like threads of light.
  OPEN.beams = function (c, b, k) { for (var i = 0; i < 18; i++) { var u = (i + 0.5) / 18 * 2 - 1, q = span(k, Math.abs(u) * 0.4, 0.6), h = (b.h + 34) * q; rect(c, b.x + b.w * i / 18, b.y + b.h + 4 - h, b.w / 18 + 0.6, h); } };
  function light(c) { return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000; }
  // One firework: sparks fly out, slow down and fall.
  function burst(c, s, t, x, y, r, seed) {
    if (t <= 0 || t > 950) return;
    var k = t / 950, far = out(Math.min(1, k * 1.5)), tones = [s.pal.lit, WHITE, s.pal.accent];
    if (k < 0.1) disc(c, '#fff', x, y, 4);
    for (var ring = 1; ring <= 2; ring++) for (var i = 0; i < 14; i++) {
      var a = i * TAU / 14 + seed + ring * 0.22, d = r * far * (ring === 1 ? 1 : 0.58);
      if (k > 0.6 && rand(i + ring * 20 + Math.floor(t / 60)) < (k - 0.6) * 2.4) continue;
      var size = k < 0.5 ? 3 : 2; box(c, css(tones[(i + ring) % 3]), Math.round(x + Math.cos(a) * d), Math.round(y + Math.sin(a) * d + 16 * k * k), size, size);
    }
  }
  var api = {NETS: NETS, SHAPES: SHAPES, OPEN: OPEN, of: function (style) { return NETS[style] || NETS.simple; }};
  if (root) root.RL27Networks = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
