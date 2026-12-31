/*
 * RL 27 games overseas: the pictures. Seven skylines (240 x 112, drawn once), the plane,
 * and waving flags (eight frames, 30 x 24 each, pole at the left). Our own drawings.
 */
(function (root) {
  'use strict';
  var doc = root.document, kept = {}; if (!doc || root.RL27AbroadArt) return; var W = 240, H = 112;
  function canvas(w, h, f) { var c = doc.createElement('canvas'), g; c.width = w; c.height = h; g = c.getContext('2d'); f(function (x, y, a, b, k) { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), Math.round(a), Math.round(b)); }, g, c); return c; }
  function hash(a, b) { var h = Math.imul(a * 374761393 + b * 668265263, 1274126177); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
  function mix(a, b, t) { function q(s) { return [1, 3, 5].map(function (i) { return parseInt(s.substr(i, 2), 16); }); } var x = q(a), y = q(b); return 'rgb(' + x.map(function (v, i) { return Math.round(v + (y[i] - v) * t); }) + ')'; }
  function sky(p, a, b, h) { p(0, 0, W, H, b); for (var y = 0; y < h; y += 4) p(0, y, W, 4, mix(a, b, y / h)); }
  function disc(p, x, y, r, c) { for (var i = -r; i <= r; i++) { var w = Math.round(Math.sqrt(r * r - i * i)); p(x - w, y + i, w * 2 + 1, 1, c); } }
  function cloud(p, x, y, s, c) { p(x, y, 22 * s, 3 * s, c); p(x + 4 * s, y - 3 * s, 11 * s, 3 * s, c); p(x + 7 * s, y - 5 * s, 5 * s, 2 * s, c); }
  function hill(p, top, amp, len, seed, c, base) { for (var x = 0; x < W; x++) { var y = top + Math.sin(x / len + seed) * amp + Math.sin(x / len * 2.3 + seed * 3) * amp * 0.35; p(x, y, 1, (base || H) - y, c); } }
  // A row of city blocks: windows lit here and there.
  function town(p, base, lo, hi, cols, win, seed, w0) { for (var x = -2, i = 0; x < W; i++) { var w = (w0 || 10) + Math.floor(hash(i, seed) * 9), h = lo + Math.floor(hash(i, seed + 1) * (hi - lo)); p(x, base - h, w, h, cols[i % cols.length]); p(x, base - h, w, 1, 'rgba(255,255,255,.18)'); p(x + w - 1, base - h, 1, h, 'rgba(0,0,0,.2)'); for (var a = 2; a < w - 2; a += 3) for (var b = 3; b < h - 2; b += 4) if (hash(x + a, b + seed) < 0.55) p(x + a, base - h + b, 1, 2, win); x += w; } }
  function tri(p, x, y, w, h, c) { for (var i = 0; i < h; i++) { var q = w * (i + 1) / h; p(x - q / 2, y + i, q, 1, c); } }
  function river(p, y, a, b) { p(0, y, W, H - y, a); for (var i = 0; i < 70; i++) p(hash(i, 5) * W, y + 1 + hash(i, 6) * (H - y), 3 + hash(i, 7) * 9, 1, b); }
  var PLACE = {
    london: function (p) {
      sky(p, '#8fa3b8', '#d9dfe4', 80); [[10, 14, 2], [80, 22, 2], [150, 12, 2], [196, 30, 1]].forEach(function (c) { cloud(p, c[0], c[1], c[2], 'rgba(244,246,250,.75)'); }); town(p, 84, 14, 32, ['#7d8898', '#8b94a2', '#737f90'], '#c9d2dc', 3);
      // the big wheel
      for (var a = 0; a < 360; a += 3) { var r = a * Math.PI / 180; p(56 + Math.cos(r) * 27, 52 + Math.sin(r) * 27, 2, 2, '#e8edf2'); if (a % 24 === 0) { p(55 + Math.cos(r) * 30, 51 + Math.sin(r) * 30, 3, 4, '#4f6fa8'); for (var q = 3; q < 26; q += 2) p(56 + Math.cos(r) * q, 52 + Math.sin(r) * q, 1, 1, 'rgba(232,237,242,.55)'); } } for (a = 0; a < 34; a++) { p(56 - a * 0.42, 52 + a, 2, 1, '#cfd6de'); p(56 + a * 0.42, 52 + a, 2, 1, '#b4bdc8'); } disc(p, 56, 52, 3, '#e8edf2');
      // the clock tower and the long roof beside it
      p(112, 62, 74, 24, '#b08a4e'); for (a = 114; a < 184; a += 5) { p(a, 66, 2, 16, '#7a5a30'); p(a, 57, 1, 5, '#c9a566'); } p(112, 61, 74, 1, '#d9b878'); p(160, 24, 15, 62, '#c39a58'); p(173, 24, 2, 62, '#94703a'); for (a = 40; a < 84; a += 6) { p(163, a, 2, 4, '#7a5a30'); p(168, a, 2, 4, '#7a5a30'); } p(158, 22, 19, 3, '#d9b878'); disc(p, 167, 31, 5, '#f6f2e2'); p(167, 27, 1, 5, '#23262f'); p(167, 31, 4, 1, '#23262f'); p(160, 17, 15, 5, '#8a6a38'); tri(p, 167.5, 4, 13, 13, '#4c5a52'); p(167, 0, 1, 5, '#d9b878');
      river(p, 86, '#5f7688', 'rgba(220,232,240,.45)'); p(0, 84, W, 3, '#8e8676');
      p(14, 73, 25, 13, '#c8262e'); p(14, 79, 25, 1, '#f0e8dc'); [16, 21, 26, 31].forEach(function (x) { p(x, 75, 4, 3, '#dfe9f4'); p(x, 81, 4, 3, '#dfe9f4'); }); disc(p, 19, 86, 2, '#17181d'); disc(p, 34, 86, 2, '#17181d');
    },
    munich: function (p) {
      sky(p, '#5b8fce', '#f4d9a8', 74); cloud(p, 20, 18, 2, 'rgba(255,240,220,.8)'); cloud(p, 176, 26, 2, 'rgba(255,240,220,.8)');
      for (var x = 0; x < W; x++) { var y = 50 - Math.abs(((x * 1.1) % 46) - 23) * 0.9 - hash(Math.floor(x / 3), 4) * 3 + (x % 92 > 46 ? 6 : 0); p(x, y, 1, 80 - y, '#8296b4'); p(x, y, 1, 7 + hash(x, 9) * 4, '#f2f5fa'); } hill(p, 70, 3, 22, 1, '#4f7a52', 92);
      function onion(cx) { p(cx - 8, 34, 16, 56, '#b5654a'); p(cx + 5, 34, 3, 56, '#8d4a36'); for (var b = 40; b < 84; b += 12) { p(cx - 2, b, 4, 7, '#4a2a22'); } p(cx - 9, 32, 18, 3, '#d8906e'); disc(p, cx, 26, 7, '#5fa08a'); p(cx - 6, 29, 13, 4, '#4c8875'); p(cx - 2, 14, 4, 6, '#5fa08a'); disc(p, cx, 14, 2, '#5fa08a'); p(cx, 8, 1, 5, '#f2c12e'); } onion(108); onion(136); p(116, 52, 12, 38, '#c4745a'); tri(p, 122, 42, 22, 11, '#7a3a30');
      for (var i = 0, a = -4; a < W; i++) { if (a > 92 && a < 146) { a = 148; continue; } var w = 18, h = 18 + hash(i, 2) * 8; p(a, 92 - h, w, h, ['#e8cf9a', '#e0a88c', '#cfd8c0', '#f0e2c4', '#d8b0a0'][i % 5]); tri(p, a + w / 2, 92 - h - 9, w + 3, 10, ['#a4452e', '#8d3a2a'][i % 2]); for (var c = 0; c < 2; c++) for (var d = 0; d < 2; d++) p(a + 4 + c * 7, 92 - h + 4 + d * 8, 3, 4, '#5a6f86'); a += w; }
      p(0, 92, W, 20, '#b0a48e'); for (i = 0; i < 90; i++) p(hash(i, 3) * W, 93 + hash(i, 4) * 18, 4, 1, 'rgba(90,76,60,.28)'); for (i = 0; i < 6; i++) { var t = 14 + i * 42; p(t - 9, 86, 20, 7, i % 2 ? '#f4f4f8' : '#4a8fd0'); p(t - 9, 86, 5, 7, i % 2 ? '#4a8fd0' : '#f4f4f8'); p(t + 1, 86, 5, 7, i % 2 ? '#4a8fd0' : '#f4f4f8'); p(t, 93, 1, 9, '#5b4030'); p(t - 6, 101, 14, 2, '#8a5a34'); }
    },
    rio: function (p) {
      sky(p, '#e8745a', '#ffd68a', 76); disc(p, 178, 50, 13, '#fff0b8'); cloud(p, 30, 16, 2, 'rgba(255,214,190,.6)'); cloud(p, 120, 24, 2, 'rgba(255,214,190,.5)'); hill(p, 58, 7, 19, 2, '#7a5a78', 82);
      for (var y = 0; y < 60; y++) { var w = 34 * Math.sqrt(Math.min(1, y / 44)); p(92 - w * 0.82, 24 + y, w * 1.85, 1, '#4a3a58'); p(92 - w * 0.82, 24 + y, Math.max(1, w * 0.4), 1, '#8a5a66'); } hill(p, 74, 5, 14, 5, '#3c5a48', 88); for (var i = 0; i < 40; i++) p(130 - i * 0.95, 30 + i * 0.95, 1, 1, '#2a2030'); p(112, 42, 6, 4, '#f6d02f'); // the cable car
      town(p, 86, 8, 20, ['#e8d8c4', '#f0c9a4', '#d8a890', '#c8d4d0'], '#6f86a0', 8, 8); river(p, 84, '#3a7a98', 'rgba(255,226,170,.55)'); for (i = 0; i < W; i++) { var e = 98 + Math.sin(i / 23) * 3; p(i, e, 1, H - e, '#f0d6a0'); p(i, e - 1, 1, 1, '#ffffff'); p(i, e + 7, 1, 7, Math.sin(i / 5) > 0 ? '#f4f0e8' : '#2a2a32'); }
      [[14, 60], [206, 54], [226, 66]].forEach(function (t) { for (var k = 0; k < 104 - t[1]; k++) p(t[0] + Math.sin(k / 16) * 3, t[1] + k, 3, 1, k % 4 ? '#6a4a34' : '#4c3424'); [[-1, 0], [1, 0], [-0.8, -0.7], [0.8, -0.7], [0, -1], [-0.7, 0.7], [0.7, 0.7]].forEach(function (d) { for (var q = 0; q < 14; q++) p(t[0] + 1 + d[0] * q, t[1] + d[1] * q * 0.7 + q * q * 0.045, 3, 2, q % 3 ? '#2f7a48' : '#4aa060'); }); });
    },
    paris: function (p) {
      sky(p, '#7fb4e4', '#f4e6d4', 80); cloud(p, 14, 16, 2, '#fff'); cloud(p, 170, 14, 3, 'rgba(255,255,255,.9)'); cloud(p, 66, 34, 1, '#fff'); town(p, 86, 12, 22, ['#d8cdb8', '#cfc2aa', '#e2d8c6'], '#7d8a98', 5, 14);
      for (var y = 0; y < 84; y++) { var w = 1.5 + Math.pow(y / 84, 2.5) * 21; if (y > 62) { p(120 - w, 6 + y, 7, 1, '#7a5a42'); p(120 + w - 7, 6 + y, 7, 1, '#5e4432'); } else { p(120 - w, 6 + y, w * 2, 1, y % 5 ? '#7a5a42' : '#a07c5c'); if (w > 4 && y % 5 > 1) p(120 - w + 2.4, 6 + y, w * 2 - 5, 1, y % 5 === 3 ? '#96735a' : '#5e4432'); } } p(105, 66, 30, 4, '#a07c5c'); p(111, 45, 18, 3, '#a07c5c'); p(117, 14, 7, 2, '#a07c5c'); for (var a = 0; a < 180; a += 5) p(120 + Math.cos(a * Math.PI / 180) * 11, 89 - Math.sin(a * Math.PI / 180) * 13, 2, 2, '#a07c5c');
      for (var i = 0; i < 16; i++) { var x = i * 16 - 4; if (x > 88 && x < 142) continue; disc(p, x + 6, 82, 7, '#4f8a4c'); disc(p, x + 4, 80, 4, '#6ba862'); p(x + 5, 88, 2, 6, '#5b4030'); } p(0, 92, W, 20, '#d8c8a4'); p(0, 90, W, 3, '#6fa85c'); river(p, 102, '#5f8fb0', 'rgba(255,255,255,.5)'); p(0, 100, W, 3, '#b8a888');
    },
    mexico: function (p) {
      sky(p, '#171a3e', '#7a3f6a', 72); for (var i = 0; i < 46; i++) p(hash(i, 1) * W, hash(i, 2) * 46, 1, 1, '#f4f0ff'); for (var y = 0; y < 42; y++) { p(182 - y * 1.5, 34 + y, y * 3 + 7, 1, '#3c2f58'); if (y < 11) p(182 - y * 1.2 + hash(y, 3) * 3, 34 + y, y * 2.4 + 6, 1, '#d8d4ee'); } cloud(p, 178, 28, 1, 'rgba(200,180,214,.45)'); town(p, 84, 14, 34, ['#3a3560', '#443a68', '#322e54'], '#ffd87a', 6);
      p(70, 52, 84, 38, '#c08a68'); p(70, 50, 84, 3, '#e2b48e'); [[74, 28], [136, 28]].forEach(function (t) { p(t[0], 26, 15, 64, '#d09a74'); p(t[0] + 12, 26, 3, 64, '#a0705a'); p(t[0] - 1, 40, 17, 2, '#e8c09c'); p(t[0] + 5, 30, 5, 8, '#3a2438'); p(t[0] + 5, 46, 5, 8, '#3a2438'); disc(p, t[0] + 7, 24, 6, '#e2b48e'); p(t[0] + 7, 13, 1, 6, '#ffd87a'); }); disc(p, 112, 47, 13, '#e0a052'); p(98, 48, 29, 5, '#c08a68'); p(111, 28, 3, 7, '#f0c878'); p(106, 68, 13, 22, '#3a2438'); disc(p, 112, 68, 6, '#3a2438'); [92, 126].forEach(function (x) { p(x, 64, 6, 12, '#ffcf7a'); });
      p(0, 88, W, 24, '#5a4664'); for (i = 0; i < 60; i++) p(hash(i, 8) * W, 90 + hash(i, 9) * 20, 5, 1, 'rgba(255,210,150,.25)'); for (i = 0; i < 20; i++) { var fx = i * 12, fy = 60 + Math.sin(i / 19 * Math.PI) * 9; p(fx, fy - 1, 12, 1, 'rgba(240,230,255,.5)'); p(fx + 3, fy, 7, 6, ['#e8467a', '#2fb48a', '#ffd45a', '#5a8ff0', '#ff8a3c'][i % 5]); p(fx + 5, fy + 6, 3, 1, ['#e8467a', '#2fb48a', '#ffd45a', '#5a8ff0', '#ff8a3c'][i % 5]); }
    },
    madrid: function (p) {
      sky(p, '#4f93d8', '#ffe0a8', 78); cloud(p, 26, 20, 2, 'rgba(255,248,232,.85)'); cloud(p, 184, 16, 2, 'rgba(255,248,232,.85)'); hill(p, 62, 4, 24, 4, '#a88a9a', 84); town(p, 86, 14, 28, ['#e8c890', '#d8a878', '#f0dcb4', '#c88a68'], '#6a5a58', 7, 13);
      p(58, 44, 124, 46, '#e2d2b4'); p(58, 42, 124, 3, '#f6ead2'); p(58, 87, 124, 3, '#b8a684'); [66, 92, 138, 164].forEach(function (x) { p(x, 58, 12, 32, '#6c84a0'); disc(p, x + 6, 58, 6, '#6c84a0'); }); p(108, 34, 24, 56, '#f0e2c6'); p(105, 32, 30, 3, '#f6ead2'); p(113, 58, 14, 32, '#5f7894'); disc(p, 120, 58, 7, '#5f7894'); [60, 84, 104, 133, 156, 179].forEach(function (x) { p(x, 46, 3, 41, '#cbb890'); p(x - 1, 45, 5, 2, '#f6ead2'); }); p(112, 24, 16, 8, '#e2d2b4'); disc(p, 116, 24, 2, '#c9b48a'); disc(p, 124, 24, 2, '#c9b48a');
      p(0, 90, W, 22, '#cbb48c'); for (var i = 0; i < 12; i++) { p(6 + i * 21, 90, 11, 4, '#4f8a4c'); for (var k = 0; k < 5; k++) p(6 + i * 21 + k * 2 + hash(i, k), 88 + hash(k, i) * 3, 2, 2, ['#e8465a', '#ffd45a', '#f4f4f8'][k % 3]); } disc(p, 120, 105, 12, '#8fb8c8'); p(104, 105, 33, 7, '#e2d2b4'); for (i = 0; i < 9; i++) { p(120 - i * 1.4, 88 + i * i * 0.2, 1, 2, '#eaf6fc'); p(120 + i * 1.4, 88 + i * i * 0.2, 1, 2, '#eaf6fc'); }
    },
    melbourne: function (p) {
      sky(p, '#58a8e4', '#dff2fa', 82); disc(p, 36, 22, 9, '#fff6cc'); cloud(p, 88, 18, 2, '#fff'); cloud(p, 200, 28, 1, '#fff'); [[70, 30, 18, '#6c8cac'], [92, 14, 15, '#4a6f98'], [110, 38, 20, '#8aa4bc'], [134, 6, 13, '#5f86ae'], [150, 32, 19, '#7894ae'], [172, 22, 14, '#b09a6a'], [190, 42, 20, '#8aa4bc'], [46, 46, 20, '#94a8b8']].forEach(function (b, i) { p(b[0], b[1], b[2], 88 - b[1], b[3]); p(b[0], b[1], 2, 88 - b[1], 'rgba(255,255,255,.3)'); for (var y = b[1] + 4; y < 84; y += 5) p(b[0] + 3, y, b[2] - 5, 2, i % 2 ? 'rgba(214,238,252,.55)' : 'rgba(20,40,66,.3)'); });
      p(4, 62, 46, 28, '#e0b45c'); p(4, 60, 46, 3, '#f6dc96'); disc(p, 27, 58, 10, '#4f8a78'); p(16, 60, 23, 4, '#e0b45c'); p(26, 42, 2, 7, '#f6dc96'); for (var x = 8; x < 46; x += 8) { p(x, 70, 4, 10, '#7a4a2a'); } disc(p, 27, 76, 5, '#7a4a2a'); p(22, 76, 11, 14, '#7a4a2a');
      p(0, 88, W, 24, '#8f959c'); p(0, 96, W, 1, '#d8dce0'); p(0, 104, W, 1, '#d8dce0'); p(142, 76, 64, 22, '#2f7a4c'); p(142, 76, 64, 3, '#f0d678'); p(142, 90, 64, 2, '#f0d678'); for (x = 146; x < 202; x += 8) p(x, 81, 6, 7, '#dff0f8'); disc(p, 154, 98, 2, '#17181d'); disc(p, 194, 98, 2, '#17181d'); p(172, 66, 1, 10, '#3a3f48'); p(0, 65, W, 1, 'rgba(40,46,56,.6)');
    }
  };
  function place(id) { return kept[id] || (kept[id] = canvas(W, H, PLACE[id] || PLACE.london)); }
  // The plane, nose to the right: 72 x 30.
  function plane(a, b) { var k = 'plane' + a + b; return kept[k] || (kept[k] = canvas(74, 32, function (p) {
    p(10, 12, 50, 9, '#f6f8fc'); p(60, 13, 5, 7, '#f6f8fc'); p(65, 14, 3, 5, '#e4e9f0'); p(68, 15, 2, 3, '#d0d8e2'); p(10, 18, 52, 3, '#c9d2de'); p(4, 12, 6, 5, '#f6f8fc'); p(8, 15, 52, 2, a); for (var i = 0; i < 10; i++) p(16 + i * 4, 13, 2, 2, '#3c5a7c'); p(61, 13, 4, 3, '#2c4460'); for (i = 0; i < 11; i++) p(2 + i * 0.75, 1 + i, 6, 1, i < 7 ? a : b); for (i = 0; i < 10; i++) p(33 - i * 1.6, 19 + i, 13, 1, i < 2 ? '#dbe2ec' : '#a9b6c8'); p(28, 24, 8, 4, '#66758c'); p(35, 24, 2, 4, '#2c3a50'); for (i = 0; i < 5; i++) p(4 - i, 14 + i * 0.4, 8, 1, '#b8c4d4'); })); }
  // ---- Flags: 21 x 14, waved over eight frames -----------------------------------------------------------------------------
  function star(p, x, y, c) { p(x, y - 1, 1, 3, c); p(x - 1, y, 3, 1, c); }
  function jack(p, w, h) { p(0, 0, w, h, '#1d3a8a'); for (var i = 0; i < w; i++) { var y = i * (h - 1) / (w - 1); p(i, y - 1, 1, 3, '#f4f4f8'); p(i, h - 2 - y, 1, 3, '#f4f4f8'); } for (i = 0; i < w; i++) { y = i * (h - 1) / (w - 1); p(i, y, 1, 1, '#d8283c'); p(i, h - 1 - y, 1, 1, '#d8283c'); } var cx = Math.floor(w / 2), cy = Math.floor(h / 2), t = w > 14 ? 2 : 1; p(cx - t, 0, t * 2 + 1, h, '#f4f4f8'); p(0, cy - t, w, t * 2 + (h % 2 ? 1 : 0), '#f4f4f8'); p(cx - t + 1, 0, t * 2 - 1, h, '#d8283c'); p(0, cy - t + 1, w, Math.max(1, t * 2 - 2), '#d8283c'); }
  var FLAG = {
    london: function (p) { jack(p, 21, 14); }, munich: function (p) { p(0, 0, 21, 5, '#1a1a1e'); p(0, 5, 21, 5, '#d2202c'); p(0, 10, 21, 4, '#f2c12e'); }, paris: function (p) { p(0, 0, 7, 14, '#22409a'); p(7, 0, 7, 14, '#f4f4f8'); p(14, 0, 7, 14, '#dc2a3c'); },
    rio: function (p) { p(0, 0, 21, 14, '#1d9a4c'); for (var y = 0; y < 12; y++) { var w = 9 - Math.abs(y - 5.5) * 1.6; p(10.5 - w, 1 + y, w * 2, 1, '#f6d02f'); } disc(p, 10, 6.5, 3, '#20408f'); p(8, 6, 5, 1, '#f4f4f8'); },
    mexico: function (p) { p(0, 0, 7, 14, '#1c7a48'); p(7, 0, 7, 14, '#f4f4f8'); p(14, 0, 7, 14, '#cf2b38'); p(9, 5, 3, 3, '#8a5a34'); p(8, 8, 5, 1, '#4f8a4c'); }, madrid: function (p) { p(0, 0, 21, 14, '#c8202c'); p(0, 4, 21, 7, '#f6c62c'); p(4, 5, 4, 5, '#a8402c'); p(5, 6, 2, 3, '#f4e8c4'); },
    melbourne: function (p) { p(0, 0, 21, 14, '#1c2f7c'); jack(p, 11, 7); star(p, 5, 10, '#f4f4f8'); star(p, 16, 2, '#f4f4f8'); star(p, 13, 6, '#f4f4f8'); star(p, 19, 5, '#f4f4f8'); star(p, 16, 11, '#f4f4f8'); }
  };
  function flat(id) { return kept['f' + id] || (kept['f' + id] = canvas(21, 14, FLAG[id] || FLAG.london)); }
  function flag(id) { // eight frames side by side; each column rides a wave that grows toward the free end
    return kept['w' + id] || (kept['w' + id] = canvas(30 * 8, 30, function (p, g) { var im = flat(id); for (var f = 0; f < 8; f++) { var X = f * 30; for (var i = 0; i < 21; i++) { var k = Math.sin(f / 8 * Math.PI * 2 - i * 0.42), y = 4 + k * (0.5 + i * 0.1); g.drawImage(im, i, 0, 1, 14, X + 5 + i, Math.round(y), 1, 14); g.fillStyle = k > 0.25 ? 'rgba(0,0,0,.2)' : k < -0.45 ? 'rgba(255,255,255,.22)' : 'rgba(0,0,0,0)'; g.fillRect(X + 5 + i, Math.round(y), 1, 14); } p(X + 3, 1, 2, 29, '#c9b48a'); p(X + 3, 0, 2, 2, '#f2d27a'); } }));
  }
  root.RL27AbroadArt = {W: W, H: H, place: place, plane: plane, flat: flat, flag: flag, cloud: cloud, canvas: canvas};
})(typeof window !== 'undefined' ? window : globalThis);
