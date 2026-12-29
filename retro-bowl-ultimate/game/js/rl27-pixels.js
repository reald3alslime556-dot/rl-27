/*
 * RL 27 pixel art shared by the shows: clothes for anybody who is not in
 * uniform, a cap, a team flag, an award statue and the stadium tunnel.
 *
 * Everything is painted on small canvases with whole pixels and then blown up
 * by a whole number of screen pixels, so nothing comes out smooth.
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, doc = root.document; if (!S || !doc || root.RL27Pixels) return;
  var WHITE = [255, 255, 255], BLACK = [0, 0, 0], num = S.num;
  // '#rrggbb', [r, g, b] or the 'rgba(r,g,b,a)' that S.css writes.
  function hue(c) { var m = typeof c === 'string' && /^rgba?\(([^)]+)\)/.exec(c); return m ? m[1].split(',').slice(0, 3).map(Number) : S.rgb(c); }
  function sheet(w, h) { var c = doc.createElement('canvas'); c.width = w; c.height = h; return c; }
  function shade(c, k) { return k < 0 ? S.mix(c, BLACK, -k) : S.mix(c, WHITE, k); }
  function ink(q) { return function (x, y, w, h, c) { q.fillStyle = typeof c === 'string' ? c : S.css(c); q.fillRect(x, y, w, h); }; }
  function unit(px) { var d = S.g.getTransform ? Math.abs(S.g.getTransform().a) || 1 : 1; return Math.max(1, Math.round(px * d)) / d; }
  function snap(v) { var d = S.g.getTransform ? Math.abs(S.g.getTransform().a) || 1 : 1; return Math.round(v * d) / d; }
  function blit(c, x, y, u) { var g = S.g, was = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false; g.drawImage(c, snap(x), snap(y), c.width * u, c.height * u); g.imageSmoothingEnabled = was; }

  // A logo brought down to w x h pixels with hard edges.
  var marks = typeof WeakMap === 'function' ? new WeakMap() : null;
  function mark(logo, w, h) {
    if (!logo) return null; var lw = logo.naturalWidth || logo.width, lh = logo.naturalHeight || logo.height, key = w + 'x' + h; if (!lw || !lh || logo.complete === false) return null;
    var got = marks && marks.get(logo) || {}; if (got[key]) return got[key];
    var k = Math.min(w / lw, h / lh), c = sheet(Math.max(1, Math.round(lw * k)), Math.max(1, Math.round(lh * k))), q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(logo, 0, 0, c.width, c.height);
    try { var d = q.getImageData(0, 0, c.width, c.height); for (var i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; q.putImageData(d, 0, 0); } catch (_) {}
    got[key] = c; if (marks) marks.set(logo, got); return c;
  }

  // ---- Clothes: takes a 32 x 36 portrait and swaps the uniform out -----------------------------------------
  // o: {kind: 'suit' | 'tux' | 'blazer' | 'zip' | 'polo', color, shirt, tie, hair: true for long hair}
  function dress(face, o) {
    if (!face) return null; var c = sheet(32, 36), q = c.getContext('2d'), big = !!face.close, drop = big ? 7 : 0, pen = ink(q), r = big ? function (x, y0, w0, h0, k) { if (y0 < 19) { h0 -= 19 - y0; y0 = 19; } if (h0 > 0) pen(x, y0 + drop, w0, h0, k); } : pen, main = hue(o.color || '#23304f'), lit = shade(main, 0.16), dark = shade(main, -0.3), deep = shade(main, -0.55), top = hue(o.shirt || '#f4f4f8'), tie = hue(o.tie || '#b3262e'), y, w;
    q.drawImage(face, 0, 0); var d = q.getImageData(0, 0, 32, 36).data, at = function (x, y0) { var i = (y0 * 32 + x) * 4; return [d[i], d[i + 1], d[i + 2]]; }, skin = at(16, big ? 9 : 18), under = shade(skin, -0.2), hair = at(16, big ? 2 : 4); c.close = big;
    q.clearRect(0, 18 + (big ? 8 : 0), 32, 18); // the neck, then the outfit
    r(12, 18, 9, 5, skin); r(13, 18, 7, 1, under);
    if (o.hair && !big) { var h2 = shade(hair, -0.2); q.clearRect(8, 0, 17, 4); r(11, 3, 11, 1, hair); r(10, 4, 13, 2, hair); r(9, 6, 3, 15, hair); r(21, 6, 3, 15, hair); r(8, 10, 1, 11, h2); r(24, 10, 1, 11, h2); r(9, 21, 3, 2, h2); r(21, 21, 3, 2, h2); r(12, 6, 5, 1, hair); }
    // shoulders and sleeves
    [[19, 9, 15], [20, 7, 19], [21, 6, 21], [22, 5, 23]].forEach(function (s) { r(s[1], s[0], s[2], 1, main); }); r(5, 23, 23, 13, main); r(4, 25, 25, 11, main);
    r(9, 19, 3, 1, lit); r(7, 20, 3, 1, lit); r(6, 21, 2, 1, lit); r(21, 19, 3, 1, lit); r(4, 25, 1, 11, dark); r(28, 25, 1, 11, dark); r(9, 24, 1, 12, deep); r(23, 24, 1, 12, deep); r(27, 23, 1, 13, dark);
    if (o.hair && !big) { r(8, 19, 3, 4, hair); r(22, 19, 3, 4, hair); r(8, 23, 2, 2, shade(hair, -0.2)); r(23, 23, 2, 2, shade(hair, -0.2)); }
    if (o.kind === 'zip' || o.kind === 'polo') {
      r(11, 18, 11, 3, lit); r(12, 18, 9, 1, under); r(13, 19, 7, 1, skin); r(14, 20, 5, 1, skin); r(11, 18, 1, 3, dark); r(21, 18, 1, 3, dark);
      if (o.kind === 'zip') { r(15, 20, 3, 1, top); r(16, 21, 1, 8, [210, 214, 224]); r(15, 21, 1, 8, dark); r(16, 29, 1, 2, [240, 210, 110]); r(10, 34, 13, 2, dark); }
      else { r(13, 21, 2, 1, dark); r(18, 21, 2, 1, dark); r(15, 21, 3, 6, dark); r(16, 22, 1, 1, top); r(16, 24, 1, 1, top); }
      r(19, 25, 3, 2, tie); // a small patch on the chest
    } else {
      for (y = 19; y < 31; y++) { w = Math.max(0, Math.round((31 - y) * 0.42)); if (w) r(16 - w, y, w * 2 + 1, 1, top); }
      r(13, 18, 7, 1, under); r(14, 19, 5, 1, skin); if (o.kind === 'blazer') { r(14, 20, 5, 2, skin); r(15, 22, 3, 1, skin); }
      for (y = 20; y < 31; y++) { w = Math.round((31 - y) * 0.42) + 1; r(16 - w - 1, y, 2, 1, o.kind === 'tux' ? shade(main, 0.32) : lit); r(16 + w, y, 2, 1, o.kind === 'tux' ? shade(main, 0.32) : dark); }
      if (o.kind === 'suit') { r(15, 20, 3, 2, tie); r(16, 22, 1, 1, shade(tie, -0.3)); r(15, 23, 3, 5, tie); r(17, 23, 1, 5, shade(tie, -0.25)); r(16, 28, 1, 2, tie); }
      if (o.kind === 'tux') { r(13, 20, 3, 1, tie); r(17, 20, 3, 1, tie); r(13, 21, 2, 1, tie); r(18, 21, 2, 1, tie); r(16, 20, 1, 2, shade(tie, 0.25)); r(16, 24, 1, 1, deep); r(16, 27, 1, 1, deep); }
      r(16, 31, 1, 5, deep); r(17, 32, 1, 1, shade(main, 0.5)); r(20, 25, 3, 1, o.kind === 'blazer' ? [240, 210, 110] : top); r(20, 26, 3, 1, deep);
    }
    return c;
  }

  // ---- A cap, front on, 32 x 22 ------------------------------------------------------------------------------
  var CROWN = [[13, 6], [10, 12], [8, 16], [7, 18], [6, 20], [5, 22], [5, 22], [4, 24], [4, 24], [4, 24], [4, 24], [4, 24], [4, 24], [4, 24]], cap = null;
  function hat(x, y, k, color, crest, lift, worn) {
    var g = S.g, c = hue(color), u = unit(1.18 * k), q, r, logo = mark(crest && crest.img, 17, 12); cap = cap || sheet(32, 22); q = cap.getContext('2d'); q.clearRect(0, 0, 32, 22); r = ink(q);
    var line = shade(c, -0.6), lit = shade(c, 0.22), low = shade(c, -0.28);
    CROWN.forEach(function (s, i) { r(s[0] - 1, i + 1, s[1] + 2, 1, line); r(s[0], i + 1, s[1], 1, c); r(s[0], i + 1, Math.max(1, Math.round(s[1] * 0.14)), 1, lit); r(s[0] + s[1] - Math.round(s[1] * 0.2), i + 1, Math.round(s[1] * 0.2), 1, low); });
    r(13, 0, 6, 1, line); r(14, 0, 4, 1, lit); [3, 5, 7].forEach(function (i) { r(9 - (i > 4 ? 1 : 0), i, 1, 1, low); r(22 + (i > 4 ? 1 : 0), i, 1, 1, line); }); // button and seams
    // the brim: a curved bill, lowest in the middle, dark underneath
    for (var i = 0; i < 28; i++) { var bend = 1 - Math.pow((i - 13.5) / 13.5, 2), y0 = 13 + Math.round(bend * 3), tall = 2 + Math.round(Math.sqrt(Math.max(0, bend)) * 3); r(2 + i, y0 - 1, 1, tall + 2, line); r(2 + i, y0, 1, tall, i < 5 ? lit : i > 22 ? low : c); r(2 + i, y0, 1, 1, lit); r(2 + i, y0 + tall - 1, 1, 1, low); }
    if (logo) q.drawImage(logo, Math.round(16 - logo.width / 2), Math.round(8.5 - logo.height / 2));
    y -= lift || 0; if (!worn) { r = ink(g); r(snap(x - 14 * u), snap(y + 10 * k + (lift || 0)), 28 * u, 2 * u, 'rgba(0,0,0,.32)'); }
    blit(cap, x - 16 * u, y - 12 * k, u);
  }

  // ---- A flag on a pole: 48 x 30 of cloth, every column its own height -------------------------------------------
  var cloth = null, flagSheet = null;
  function flag(x, y, px, color, trim, crest, t) { // x, y: the hand holding it. The cloth streams back, to the left.
    var c = hue(color), e = hue(trim), u = unit(px), q, r, i, logo = mark(crest && crest.img, 26, 20); cloth = cloth || sheet(48, 30); flagSheet = flagSheet || sheet(56, 74); if (Math.abs(c[0] + c[1] + c[2] - e[0] - e[1] - e[2]) < 90) e = c[0] + c[1] + c[2] > 380 ? [30, 30, 44] : [240, 240, 246];
    q = cloth.getContext('2d'); r = ink(q); r(0, 0, 48, 30, e); r(2, 2, 44, 26, shade(c, -0.25)); r(3, 3, 42, 24, c); if (logo) q.drawImage(logo, Math.round(24 - logo.width / 2), Math.round(15 - logo.height / 2));
    q = flagSheet.getContext('2d'); r = ink(q); q.clearRect(0, 0, 56, 74);
    for (i = 0; i < 48; i++) { // i: how far from the pole
      var k = i / 47, a = t / 130 - i * 0.24, dy = Math.round(Math.sin(a) * 4.2 * k + k * 3), slope = Math.cos(a) * k, sx = 47 - i; q.drawImage(cloth, sx, 0, 1, 30, 50 - i, 7 + dy, 1, 30);
      if (slope > 0.3) r(50 - i, 7 + dy, 1, 30, 'rgba(0,0,0,' + (slope > 0.65 ? 0.32 : 0.16) + ')'); else if (slope < -0.45) r(50 - i, 7 + dy, 1, 30, 'rgba(255,255,255,.17)');
      if (i > 43 && (i + Math.floor(t / 130)) % 2) q.clearRect(50 - i, 7 + dy, 1, 2);
    }
    r(51, 4, 3, 70, [60, 62, 78]); r(51, 4, 2, 70, [196, 200, 214]); r(51, 4, 1, 70, [240, 243, 250]); r(50, 1, 5, 4, [122, 82, 18]); r(51, 0, 3, 4, [242, 201, 76]); r(51, 1, 1, 1, [255, 246, 200]); r(50, 8, 4, 1, [242, 201, 76]); r(50, 35, 4, 1, [242, 201, 76]);
    blit(flagSheet, x - 52 * u, y - 66 * u, u);
  }

  // ---- The award: a gold player on a base, 24 x 44 -----------------------------------------------------------------
  var statue = null, FIG = ['..........aaa...........', '.........abbba..........', '.........abbcb..........', '.........abcca..........', '..........bbc...........', '.......aabbbbccd........', '......abbbbbbbccd.......', '.....abbb.bbbccdcc......', '....abbd..bbbccd.ccd....', '...abb....bbbccd..ccd...', '...bbd....bbbccd...ccd..', '..eeee....abbccd....ccd.', '.eeefee...abbccd.....cc.', '..eeee....abbccd........', '..........bbbccd........', '.........abbb.ccd.......', '........abbb...ccd......', '.......abbb.....ccd.....', '......abbb.......ccd....', '.....abbb.........ccd...', '.....bbb...........ccd..', '....bbb.............ccd.', '....bbb.............ccc.', '...bbbbb............cccd'];
  var GOLD = {a: '#fff6c8', b: '#f2c94c', c: '#c8912c', d: '#7a5212', e: '#a8662a', f: '#fff6c8'};
  function award(x, y, h) {
    if (!statue) { statue = sheet(24, 44); var r = ink(statue.getContext('2d')); FIG.forEach(function (row, j) { row.split('').forEach(function (ch, i) { if (GOLD[ch]) r(i, j, 1, 1, GOLD[ch]); }); }); r(3, 24, 19, 2, '#f2c94c'); r(3, 24, 19, 1, '#fff6c8'); r(3, 26, 19, 1, '#7a5212'); r(4, 27, 17, 10, '#2a2030'); r(5, 27, 2, 10, '#4a3a56'); r(8, 29, 10, 5, '#d9a53a'); r(8, 29, 10, 1, '#fff2b8'); r(9, 31, 8, 1, '#7a5212'); r(2, 37, 21, 2, '#c8912c'); r(2, 37, 21, 1, '#f2c94c'); r(1, 39, 23, 5, '#1a1420'); r(1, 39, 23, 1, '#4a3a56'); }
    var u = unit(h / 44); blit(statue, x - 12 * u, y - 44 * u, u);
  }

  // ---- The tunnel: the stadium wall, the arch the team comes out of ---------------------------------------------------
  var back = null, front = null;
  function grid(px) { var u = unit(px || 2), w = Math.ceil(S.W / u) + 1, h = Math.ceil(S.H / u) + 1; return {u: u, w: w, h: h}; }
  function clean(c, G) { if (!c || c.width !== G.w || c.height !== G.h) return sheet(G.w, G.h); c.getContext('2d').clearRect(0, 0, G.w, G.h); return c; }
  // Where the mouth is, in stage units, for the runners. cam: how far the view has moved.
  var MOUTH = {x: 206, w: 104, top: 58};
  function flame(r, x, y, t, i, size) { // a jet of fire, hottest in the middle
    var n = Math.floor(t / 70), j, w, wob, c; for (j = 0; j < size; j++) { w = Math.round((1 - j / size) * 4 * (j < 3 ? 0.7 : 1) + ((n * 7 + j * 3 + i) % 3 === 0 ? 1 : 0)); wob = Math.round(Math.sin(n * 0.9 + j * 0.5 + i) * j / size * 3); c = j / size; if (w < 1) continue; r(x - w + wob, y - j, w * 2, 1, c > 0.75 ? '#a8321a' : '#e8541e'); if (w > 1) r(x - w + 1 + wob, y - j, w * 2 - 2, 1, c > 0.55 ? '#f07a24' : '#ffb02e'); if (w > 2 && c < 0.6) r(x - w + 2 + wob, y - j, w * 2 - 4, 1, c < 0.3 ? '#fffbe0' : '#ffe26a'); }
    for (j = 0; j < 4; j++) { var up = (n + j * 5 + i * 3) % 14; r(x + (j * 5 + n * 3) % 9 - 4, y - size - up, 1, 1, up > 8 ? '#a8321a' : '#ffb02e'); }
  }
  function puff(r, x, y, n, a) { // a square-edged cloud
    var j, w, tones = ['rgba(150,156,182,' + a + ')', 'rgba(206,210,226,' + a + ')', 'rgba(246,247,252,' + a + ')']; x = Math.round(x); y = Math.round(y); for (j = -n; j <= n; j++) { w = Math.round(Math.sqrt(n * n - j * j)); if (w < 1) continue; r(x - w, y + j, w * 2, 1, j > n * 0.35 ? tones[0] : j > -n * 0.3 ? tones[1] : tones[2]); }
  }
  // o: {color, trim, crest, label, t, cam, field(ctx scale)}. Paints the scene behind the players.
  function tunnel(o) {
    var G = grid(2), W = G.w, H = G.h, q, r, t = o.t, c = hue(o.color), e = hue(o.trim), i, j, u = G.u, keep = S.g; if (Math.abs(c[0] + c[1] + c[2] - e[0] - e[1] - e[2]) < 90) e = c[0] + c[1] + c[2] > 380 ? [36, 36, 52] : [238, 238, 246];
    back = clean(back, G); q = back.getContext('2d'); q.setTransform(1 / u, 0, 0, 1 / u, 0, 0); q.imageSmoothingEnabled = false; S.g = q; var f; try { f = o.field(); } finally { S.g = keep; } q.setTransform(1, 0, 0, 1, 0, 0); r = ink(q);
    var F = Math.round(f / u), off = -Math.round(o.cam / u), foot = F + 13, mx = Math.round(MOUTH.x / u) + off, mw = Math.round(MOUTH.w / u), top = Math.round(MOUTH.top / u), L = mx - mw / 2, X1 = mx + mw / 2 + 34, X0 = Math.min(0, mx - mw / 2 - 90), wallTop = top - 6;
    // the stands above the wall, full and jumping
    var brick = S.mix(S.mix(c, [34, 32, 48], 0.72), BLACK, 0.12), mortar = shade(brick, -0.35), people = [[138, 90, 60], [224, 172, 132], [91, 58, 40]];
    r(X0, 0, X1 - X0, wallTop, '#12101f'); for (j = 0; j < 7; j++) for (i = 0; i < (X1 - X0) / 6; i++) { var id = i * 31 + j * 17, px = X0 + i * 6 + j % 2 * 3, py = wallTop - 5 - j * 7 - (id % 3 === 0 ? Math.round(Math.abs(Math.sin(t / 170 + id)) * 2) : 0); if (px > X1 - 5) continue; r(px, py + 2, 5, 6, id % 5 === 0 ? shade(e, -0.1) : id % 4 === 0 ? shade(c, -0.35) : c); r(px + 1, py - 1, 3, 3, people[id % 3]); r(px + 1, py - 2, 3, 1, id % 2 ? '#1c1410' : c); if (id % 7 === 0) { r(px, py - 3, 1, 5, people[id % 3]); r(px + 4, py - 3, 1, 5, people[id % 3]); } }
    // the wall: brick, a lit edge, padding along the bottom
    r(X0, wallTop, X1 - X0, foot - wallTop, brick); for (j = wallTop + 4; j < foot - 12; j += 4) { r(X0, j, X1 - X0, 1, mortar); for (i = X0 + (j / 4 | 0) % 2 * 4; i < X1; i += 8) r(i, j + 1, 1, 3, mortar); }
    for (i = 0; i < 26; i++) r(X0 + (i * 37) % (X1 - X0 - 7), wallTop + 5 + (i * 5 % 9) * 4, 6, 2, shade(brick, i % 2 ? 0.09 : -0.12));
    r(X0, wallTop - 1, X1 - X0, 3, [150, 154, 172]); r(X0, wallTop - 1, X1 - X0, 1, [226, 229, 240]); r(X0, wallTop + 2, X1 - X0, 1, [60, 60, 78]); r(X1 - 3, wallTop, 3, foot - wallTop, shade(brick, 0.2)); r(X1, wallTop + 1, 1, foot - wallTop, [16, 14, 26]);
    r(X0, foot - 13, X1 - X0, 13, shade(c, -0.18)); r(X0, foot - 13, X1 - X0, 1, e); r(X0, foot - 2, X1 - X0, 2, shade(c, -0.55)); for (i = X0 + 9; i < X1; i += 13) { r(i, foot - 12, 1, 11, shade(c, -0.5)); r(i + 1, foot - 12, 1, 10, shade(c, 0.12)); }
    // inside: ribs going back to the light at the far end
    for (i = 0; i < 8; i++) { var k = i / 8, iw = Math.round(mw * (1 - k * 0.68)), it = Math.round(top + 4 + (foot - top) * 0.3 * k), ib = foot - Math.round(9 * k), ix = mx - (iw >> 1), glow = i / 7; r(ix, it + 2, iw, ib - it - 2, S.mix(shade(c, -0.8), [255, 214, 140], glow * glow * 0.75)); r(ix + 2, it, iw - 4, 2, S.mix(shade(c, -0.7), [255, 214, 140], glow * 0.5)); if (i < 7) { r(ix, it + 2, 1, ib - it - 2, shade(c, -0.45 + k * 0.3)); r(ix + iw - 1, it + 2, 1, ib - it - 2, shade(c, -0.6 + k * 0.3)); var on = (Math.floor(t / 90) + i) % 7 === 0; r(ix + 4, it + 1, 5, 1, on ? '#ffffff' : '#ffe9a8'); r(ix + iw - 9, it + 1, 5, 1, on ? '#ffffff' : '#ffe9a8'); } }
    r(mx - 5, foot - 28, 10, 18, '#fff3cc'); r(mx - 3, foot - 31, 6, 3, '#fff3cc');
    for (i = 0; i < 6; i++) r(mx - mw / 2 + 5 + i * 2, foot - 1 - i, mw - 10 - i * 4, 1, S.mix(c, [255, 224, 160], 0.1 + i * 0.09));
    // the arch: a fat inflated tube in the team's color with white stripes
    var step = Math.floor(t / 260) % 2; function tube(x, y, w, h) { r(x - 1, y - 1, w + 2, h + 2, [14, 12, 24]); r(x, y, w, h, c); } tube(L - 7, top + 5, 8, foot - top - 3); tube(L + mw - 1, top + 5, 8, foot - top - 3); tube(L - 3, top - 2, mw + 6, 9);
    [L - 7, L + mw - 1].forEach(function (x) { r(x + 1, top + 6, 2, foot - top - 5, shade(c, 0.35)); r(x + 6, top + 5, 2, foot - top - 3, shade(c, -0.35)); for (i = 0; i < 4; i++) { var by = top + 14 + i * 13; if (by < foot - 4) { r(x, by, 8, 4, e); r(x + 6, by, 2, 4, shade(e, -0.3)); } } }); r(L - 3, top - 1, mw + 6, 2, shade(c, 0.35)); r(L - 3, top + 5, mw + 6, 2, shade(c, -0.35)); for (i = 0; i < 5; i++) r(L + 1 + i * Math.round((mw - 6) / 4), top - 2, 4, 9, e);
    // a scoreboard on the wall beside the arch, bulbs running round it
    var bw = 44, bh = 26, bx = L - 24 - bw, by0 = top + 1; r(bx - 2, by0 - 2, bw + 4, bh + 4, [12, 10, 20]); r(bx, by0, bw, bh, shade(c, -0.72)); for (i = 0; i < bw; i += 3) { r(bx + i, by0 - 1, 1, 1, (i / 3 + step) % 2 ? '#ffe26a' : '#8a5a18'); r(bx + i, by0 + bh, 1, 1, (i / 3 + step) % 2 ? '#8a5a18' : '#ffe26a'); } for (i = 0; i < bh; i += 3) { r(bx - 1, by0 + i, 1, 1, (i / 3 + step) % 2 ? '#ffe26a' : '#8a5a18'); r(bx + bw, by0 + i, 1, 1, (i / 3 + step) % 2 ? '#8a5a18' : '#ffe26a'); }
    var logo = mark(o.crest && o.crest.img, 38, 23); if (logo) q.drawImage(logo, Math.round(bx + bw / 2 - logo.width / 2), Math.round(by0 + bh / 2 - logo.height / 2));
    // two long banners
    [bx - 13, X1 - 10].forEach(function (x) { r(x - 1, top + 2, 8, 34, [14, 12, 24]); r(x, top + 2, 6, 33, e); r(x + 1, top + 3, 4, 30, c); r(x + 2, top + 8, 2, 14, e); r(x + 1, top + 33, 1, 2, brick); r(x + 4, top + 33, 1, 2, brick); });
    // the ground: a runner in the team's color, light spilling out
    for (j = 0; j < H - foot; j++) { var gw = Math.round(mw * 0.36 + j * 1.5), gx = mx + Math.round(j * 1.35); r(gx - gw, foot + j, gw * 2, 1, j % 6 < 3 ? shade(c, -0.12) : shade(c, -0.2)); r(gx - gw, foot + j, 2, 1, e); r(gx + gw - 2, foot + j, 2, 1, e); if (j < 14) r(gx - gw + 2, foot + j, gw * 2 - 4, 1, 'rgba(255,226,160,' + (0.34 - j * 0.024) + ')'); }
    [-1, 1].forEach(function (s, n) { var fx = s < 0 ? L - 17 : L + mw + 16; r(fx - 5, foot - 4, 10, 5, [40, 40, 56]); r(fx - 5, foot - 4, 10, 1, [120, 124, 144]); r(fx - 3, foot - 6, 6, 2, [70, 70, 92]); flame(r, fx, foot - 7, t, n * 4, 20 + Math.round(Math.sin(t / 240 + n) * 5)); });
    blit(back, 0, 0, u); return {f: f, x: (mx) * u, foot: foot * u};
  }
  // Smoke in front of the players, low to the ground. list: [seed, seed, seed]
  function smoke(list, t, x, foot, a) {
    var G = grid(2), q, r, u = G.u; front = clean(front, G); q = front.getContext('2d'); r = ink(q);
    list.forEach(function (p, i) { var k = (t / 2600 + p[0]) % 1, side = i % 2 ? 1 : -1, px = x / u + side * (10 + p[1] * 20) + k * (side > 0 ? 58 : 22) * side * (0.5 + p[2]), py = foot / u + 4 + p[2] * 15 - k * 7, n = 4 + Math.round(Math.sin(Math.min(1, k * 1.3) * Math.PI) * (6 + p[1] * 5)); if (k < 0.96) puff(r, px, py, n, Math.round((1 - k) * 4) / 4 * 0.62 * a); }); blit(front, 0, 0, u);
  }
  root.RL27Pixels = {hue: hue, sheet: sheet, shade: shade, ink: ink, unit: unit, snap: snap, blit: blit, grid: grid, clean: clean, dress: dress, hat: hat, flag: flag, award: award, tunnel: tunnel, smoke: smoke, mark: mark, MOUTH: MOUTH};
})(typeof window !== 'undefined' ? window : globalThis);
