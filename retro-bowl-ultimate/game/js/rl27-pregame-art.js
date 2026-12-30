/*
 * RL 27 pregame art: everything the pregame show is painted from. The stadium
 * from the parking lot, the crowd and its signs, the broadcast desk and the
 * three people behind it, the comparison board, the big players.
 *
 * Painted in whole pixels on one buffer (B.w x B.h) and blown up evenly.
 * What does not move is painted once and kept. rl27-pregame.js runs the show.
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, P = root.RL27Pixels; if (!S || !P || !P.sheet || root.RL27PregameArt) return;
  var sheet = P.sheet, shade = P.shade, hue = P.hue, ink = P.ink, mix = S.mix, buf = null, q = null, r = null, B = {w: 0, h: 0, u: 1}, kept = {};
  var SKIN = [[141, 85, 54], [226, 174, 134], [92, 58, 40], [198, 134, 92], [245, 205, 170], [112, 70, 46]], HAIR = [[30, 22, 18], [74, 46, 26], [18, 16, 20], [148, 98, 44], [206, 164, 84], [120, 52, 28]], LINE = [14, 12, 22];
  function begin() { var G = P.grid(1), keep = Math.ceil(S.W / G.u); if (!buf || buf.width !== keep || B.h !== Math.ceil(S.H / G.u)) { kept = {}; buf = sheet(keep, Math.ceil(S.H / G.u)); q = buf.getContext('2d'); r = ink(q); } B.w = buf.width; B.h = buf.height; B.u = G.u; q.setTransform(1, 0, 0, 1, 0, 0); q.globalAlpha = 1; q.imageSmoothingEnabled = false; return B; }
  function end() { P.blit(buf, 0, 0, B.u); }
  // Paint once, keep while the show runs.
  function still(key, w, h, fn) { if (!kept[key]) { var c = sheet(w, h), k = c.getContext('2d'); k.imageSmoothingEnabled = false; fn(k, ink(k), w, h); kept[key] = c; } return kept[key]; }
  function put(c, x, y, k) { if (c) q.drawImage(c, Math.round(x), Math.round(y), c.width * (k || 1), c.height * (k || 1)); }
  function hash(n) { n = Math.sin(n * 127.1 + 11.7) * 43758.5453; return n - Math.floor(n); }
  // A sky in bands, the edge between two bands broken up like old game art.
  function bands(k, x, y, w, h, list) {
    var n = list.length - 1, steps = Math.max(6, Math.round(h / 9)), i, j, t, c, y0, y1; for (i = 0; i < steps; i++) { t = i / (steps - 1) * n; j = Math.min(n - 1, Math.floor(t)); c = mix(list[j], list[j + 1], t - j); y0 = Math.round(y + h * i / steps); y1 = Math.round(y + h * (i + 1) / steps); k(x, y0, w, y1 - y0, c); if (i) for (var d = x + i % 2; d < x + w; d += 2) k(d, y0 - 1, 1, 1, c); }
  }
  function disc(k, x, y, n, c) { for (var j = -n; j <= n; j++) { var w = Math.round(Math.sqrt(n * n - j * j)); k(x - w, y + j, w * 2 + 1, 1, c); } }
  function cloud(k, x, y, n, a) { [[0, 0, n], [n, 2, n * 0.8], [-n, 3, n * 0.7], [n * 1.8, 4, n * 0.55]].forEach(function (p) { disc(k, Math.round(x + p[0]), Math.round(y + p[1]), Math.round(p[2]), a[0]); }); [[0, 3, n * 0.8], [n, 5, n * 0.6], [-n, 5, n * 0.5]].forEach(function (p) { disc(k, Math.round(x + p[0]), Math.round(y + p[1]), Math.round(p[2]), a[1]); }); k(Math.round(x - n * 1.8), Math.round(y + n * 0.75), Math.round(n * 4.4), Math.round(n * 0.9), a[2]); }

  // ---- People ---------------------------------------------------------------------------------------------
  // A fan, 20 x 32, arms down or up. No two in a row are alike.
  function fan(i, c, e, up) {
    return still('fan' + i % 24 + up + c + e, 20, 32, function (k, p) {
      var a = hash(i % 24 + 1), b = hash(i % 24 + 40), sk = SKIN[Math.floor(a * 6)], sd = shade(sk, -0.22), hr = HAIR[Math.floor(b * 6)], main = hue(c), alt = hue(e), kind = i % 6, top = kind === 3 ? alt : main, dk = shade(top, -0.3), lt = shade(top, 0.18), j;
      if (up) { p(1, 5, 3, 13, top); p(1, 5, 1, 13, lt); p(16, 5, 3, 13, dk); p(1, 1, 3, 5, sk); p(16, 1, 3, 5, sd); p(0, 0, 1, 2, sk); p(19, 0, 1, 2, sd); } else { p(2, 17, 3, 10, dk); p(15, 17, 3, 10, dk); p(2, 26, 3, 3, sk); p(15, 26, 3, 3, sd); }
      p(4, 15, 12, 17, top); p(3, 16, 14, 14, top); p(13, 16, 3, 16, dk); p(4, 16, 1, 14, lt); p(8, 14, 4, 3, sd);
      if (kind === 0 || kind === 4) { p(8, 20, 1, 6, alt); p(10, 20, 3, 1, alt); p(12, 21, 1, 2, alt); p(10, 22, 3, 1, alt); p(10, 23, 1, 3, alt); p(10, 25, 3, 1, alt); } // a number
      if (kind === 1) { p(4, 20, 12, 2, alt); p(4, 24, 12, 1, alt); } if (kind === 2) { p(9, 16, 2, 16, shade(top, -0.4)); p(6, 26, 8, 4, dk); p(7, 16, 1, 5, alt); p(12, 16, 1, 5, alt); } if (kind === 3) { p(8, 19, 5, 5, main); p(9, 20, 3, 3, alt); }
      if (kind === 5) { for (j = 17; j < 32; j += 4) p(3, j, 14, 2, alt); }
      p(6, 4, 8, 11, sk); p(5, 6, 10, 7, sk); p(12, 5, 2, 9, sd); p(4, 8, 1, 3, sk); p(15, 8, 1, 3, sd); // head
      p(7, 8, 2, 2, [250, 250, 250]); p(11, 8, 2, 2, [250, 250, 250]); p(8, 8, 1, 2, LINE); p(12, 8, 1, 2, LINE); p(7, 7, 2, 1, hr); p(11, 7, 2, 1, hr); p(10, 9, 1, 2, sd);
      if (up || i % 3 === 0) { p(8, 12, 5, 2, [96, 22, 34]); p(8, 12, 5, 1, [250, 246, 240]); } else p(8, 12, 4, 1, [150, 66, 60]);
      if (i % 5 === 2) { p(6, 10, 2, 1, main); p(6, 11, 2, 1, alt); p(12, 10, 2, 1, main); p(12, 11, 2, 1, alt); } // face paint
      var top2 = i % 8; if (top2 < 2) { p(5, 2, 10, 4, main); p(6, 1, 8, 1, main); p(5, 2, 2, 4, shade(main, 0.2)); p(4, 6, 12, 1, shade(main, -0.45)); p(9, 3, 3, 2, alt); } // cap
      else if (top2 === 2) { p(5, 2, 10, 5, alt); p(6, 1, 8, 1, alt); p(5, 5, 10, 2, main); p(9, -1, 3, 3, main); } // beanie
      else if (top2 === 3) { p(4, 3, 12, 4, hr); p(5, 1, 10, 3, hr); p(4, 6, 2, 11, hr); p(14, 6, 2, 11, shade(hr, -0.25)); p(6, 2, 3, 1, shade(hr, 0.2)); } // long hair
      else if (top2 === 4) { p(4, 1, 12, 6, hr); p(3, 3, 14, 4, hr); p(6, 0, 8, 2, hr); p(5, 2, 3, 1, shade(hr, 0.18)); p(5, 6, 10, 1, alt); } // afro and a headband
      else if (top2 === 5) { p(6, 3, 8, 2, sk); p(7, 2, 6, 1, sk); p(7, 3, 2, 1, shade(sk, 0.3)); } else { p(5, 3, 10, 3, hr); p(6, 2, 8, 1, hr); p(5, 4, 1, 4, hr); p(14, 4, 1, 4, hr); p(6, 3, 3, 1, shade(hr, 0.2)); }
      if (up && i % 7 === 3) { p(13, -2, 7, 9, alt); p(15, -4, 2, 4, alt); p(14, 0, 5, 1, shade(alt, -0.25)); p(14, 3, 5, 1, shade(alt, -0.25)); } if (!up && i % 9 === 4) { p(4, 20, 4, 6, LINE); p(5, 21, 2, 4, [140, 200, 240]); }
    });
  }
  // Rows of them behind a barrier. share: how many wear the first color.
  function crowd(t, base, rows, c1, e1, c2, e2, share, wild) {
    var j, i, n = Math.ceil(B.w / 17) + 1; for (j = 0; j < rows; j++) for (i = 0; i < n; i++) {
      var id = i * 7 + j * 31, ours = hash(id * 3 + 5) < share, beat = Math.sin(t / (210 + id % 5 * 26) + id), up = wild ? id % 5 !== 1 : id % 5 === 0, hop = Math.round((up ? 3.4 : 1.2) * Math.max(0, beat)); put(fan(id, ours ? c1 : c2, ours ? e1 : e2, up), i * 17 - 6 + j % 2 * 8, base - (rows - 1 - j) * 14 - 32 - hop);
    }
    var tint = 'rgba(8,8,24,.18)'; r(0, base - rows * 14 - 26, B.w, 24, tint);
  }
  // Somebody walking to the gate, 10 x 18, legs swinging.
  function walker(x, y, i, t, c, e) {
    var sk = SKIN[i % 6], a = t / 150 + i * 1.3, s = Math.sin(a), main = i % 3 === 1 ? hue(e) : hue(c), leg = [44, 52, 82], dir = i % 2 ? -1 : 1, X = Math.round(x), Y = Math.round(y - Math.abs(s) * 1), l = Math.round(s * 2);
    r(X - 3, Math.round(y), 8, 1, 'rgba(0,0,0,.28)'); r(X + l, Y - 6, 2, 6, leg); r(X + 1 - l, Y - 6, 2, 6, shade(leg, -0.3)); r(X - 1, Y - 13, 5, 7, main); r(X + 3, Y - 13, 1, 7, shade(main, -0.3)); r(X + 1 + Math.round(-s * 2) * dir, Y - 12, 1, 5, shade(main, -0.2)); r(X, Y - 17, 3, 4, sk); r(X, Y - 18, 3, 2, i % 4 === 0 ? main : HAIR[i % 6]);
    if (i % 6 === 2) { r(X + 4, Y - 24, 1, 14, [200, 200, 210]); r(X + (dir > 0 ? -4 : 5), Y - 24 + Math.round(Math.sin(t / 160 + i)), 8, 5, main); r(X + (dir > 0 ? -4 : 5), Y - 22 + Math.round(Math.sin(t / 160 + i)), 8, 1, hue(e)); }
  }

  // ---- The three at the desk: 64 x 66 from the waist up ------------------------------------------------------------
  var FACE = [12, 16, 18, 20, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 22, 20, 20, 18, 18, 16, 14, 10];
  function bust(o, mouth, blink) {
    return still('bust' + o.id + mouth + blink, 64, 66, function (k, p) {
      var sk = hue(o.skin), sl = shade(sk, 0.16), sd = shade(sk, -0.16), sx = shade(sk, -0.34), h = hue(o.hair), hl = shade(h, 0.22), hd = shade(h, -0.3), j = hue(o.jacket), jl = shade(j, 0.16), jd = shade(j, -0.26), jx = shade(j, -0.5), sh = hue(o.shirt), sg = shade(sh, -0.16), tie = hue(o.tie || '#b3262e'), y, w, i;
      if (o.style === 'long') { p(18, 7, 28, 36, hd); p(17, 12, 30, 30, hd); p(16, 24, 32, 17, hd); for (i = 0; i < 7; i++) p(17 + i * 5, 22 + i % 3 * 3, 1, 18, h); p(16, 40, 5, 4, hd); p(43, 40, 5, 4, hd); }
      p(26, 31, 12, 12, sk); p(34, 31, 4, 12, sd); p(26, 33, 12, 3, sx); p(27, 36, 9, 1, sd); // neck
      [[39, 21, 22], [40, 17, 30], [41, 14, 36], [42, 12, 40], [43, 10, 44], [44, 9, 46], [45, 8, 48]].forEach(function (s) { p(s[1], s[0], s[2], 1, j); p(s[1], s[0], 3, 1, jl); p(s[1] + s[2] - 3, s[0], 3, 1, jd); }); p(7, 46, 50, 20, j); p(6, 49, 52, 17, j);
      p(6, 49, 1, 17, jx); p(57, 49, 1, 17, jx); p(7, 47, 2, 19, jl); p(53, 46, 4, 20, jd); p(14, 50, 1, 16, jx); p(15, 50, 1, 16, jl); p(49, 50, 1, 16, jx); p(48, 50, 1, 16, jd); [[10, 54], [11, 59], [52, 56], [53, 61], [18, 62], [44, 60]].forEach(function (f) { p(f[0], f[1], 3, 1, jd); }); // folds in the cloth
      for (y = 39; y < 62; y++) { w = Math.round((62 - y) * 0.44); if (w > 0) { p(32 - w, y, w * 2, 1, sh); p(32 + Math.max(1, w - 2), y, 2, 1, sg); } }
      if (o.style === 'long') { for (y = 38; y < 48; y++) { w = Math.round((48 - y) * 0.6); p(32 - w, y, w * 2, 1, sk); p(32 + w - 1, y, 1, 1, sd); } p(28, 40, 1, 2, [242, 214, 120]); p(30, 43, 1, 1, [242, 214, 120]); p(32, 44, 1, 2, [255, 240, 170]); p(34, 43, 1, 1, [242, 214, 120]); p(36, 40, 1, 2, [242, 214, 120]); }
      else { p(27, 38, 5, 4, sh); p(32, 38, 5, 4, sg); p(27, 42, 3, 1, sg); p(34, 42, 3, 1, shade(sh, -0.3)); p(30, 40, 4, 4, tie); p(33, 40, 1, 4, shade(tie, -0.3)); p(31, 44, 2, 1, shade(tie, -0.4)); for (y = 45; y < 62; y++) { p(30, y, 4, 1, tie); p(33, y, 1, 1, shade(tie, -0.3)); if (y % 5 < 2) p(30, y, 3, 1, shade(tie, 0.35)); } }
      for (y = 40; y < 62; y++) { w = Math.round((62 - y) * 0.44) + 1; i = y < 50 ? 5 : 4; p(32 - w - i, y, i, 1, jl); p(32 - w - i, y, 1, 1, jx); p(32 + w, y, i, 1, shade(j, -0.1)); p(32 + w + i - 1, y, 1, 1, jx); if (y === 49) { p(32 - w - i - 1, y, 4, 1, jx); p(32 + w + i - 3, y, 4, 1, jx); } } // lapels and their notch
      p(31, 62, 1, 4, jx); p(33, 63, 2, 2, shade(j, 0.45)); p(42, 51, 6, 1, jx); p(43, 49, 4, 2, o.square || sh); p(44, 48, 2, 1, o.square || sh); p(20, 47, 2, 2, [240, 206, 96]); p(20, 47, 1, 1, [255, 246, 200]); // pocket square, pin
      p(36, 47, 2, 3, [30, 30, 36]); p(36, 47, 1, 1, [150, 150, 160]); // the mic on the lapel
      p(20, 18, 2, 7, sk); p(19, 19, 1, 4, sd); p(42, 18, 2, 7, sd); p(44, 19, 1, 4, sx); p(20, 20, 1, 3, sx); p(43, 25, 1, 3, [40, 40, 48]); p(44, 27, 1, 8, [40, 40, 48]); // ears, the earpiece wire
      FACE.forEach(function (f, n) { p(32 - f / 2, 8 + n, f, 1, sk); p(32 + f / 2 - 4, 8 + n, 4, 1, sd); if (n > 2 && n < 18) p(32 - f / 2, 8 + n, 1, 1, sl); }); p(25, 11, 9, 2, sl); p(24, 24, 3, 2, mix(sk, [226, 96, 90], 0.28)); p(37, 24, 3, 2, mix(sd, [226, 96, 90], 0.24)); p(26, 32, 12, 1, sd);
      [[25, 0], [34, 1]].forEach(function (e) { var x = e[0]; p(x, 17, 6, 1, sx); if (blink) { p(x, 19, 6, 2, sd); p(x, 21, 6, 1, LINE); } else { p(x, 18, 6, 4, [250, 250, 252]); p(x, 18, 6, 1, LINE); p(x + 2, 18, 3, 4, o.eye || [70, 92, 60]); p(x + 3, 19, 1, 2, LINE); p(x + 2, 18, 1, 1, [255, 255, 255]); p(x, 22, 6, 1, sd); } var b = mouth === 2 ? 1 : 0; p(x - (e[1] ? 0 : 1), 15 - b, 7, 2, o.brow || hd); }); // eyes and brows
      if (o.style === 'long') { p(24, 17, 2, 1, LINE); p(39, 17, 2, 1, LINE); }
      p(31, 18, 2, 7, sl); p(33, 19, 1, 6, sd); p(29, 24, 2, 2, sk); p(30, 25, 5, 1, sx); p(31, 24, 2, 1, sl);
      var lip = o.style === 'long' ? [196, 62, 78] : shade(mix(sk, [180, 70, 70], 0.35), -0.12); if (!mouth) { p(28, 28, 8, 1, shade(lip, -0.35)); p(29, 29, 6, 1, lip); p(27, 27, 1, 1, sx); p(36, 27, 1, 1, sx); } else { p(28, 27, 8, mouth === 2 ? 5 : 3, [84, 18, 28]); p(29, 27, 6, 1, [252, 250, 246]); p(30, mouth === 2 ? 30 : 29, 4, 1, [206, 84, 92]); p(28, 26, 8, 1, lip); p(29, mouth === 2 ? 32 : 30, 6, 1, lip); }
      if (o.beard) { for (i = 0; i < 9; i++) { w = 20 - Math.max(0, i - 3) * 3; if (w > 3) { p(32 - w / 2, 25 + i, 3, 1, h); p(32 + w / 2 - 3, 25 + i, 3, 1, hd); } } p(26, 32, 12, 2, h); p(28, 34, 8, 1, hd); p(27, 25, 10, 1, h); p(27, 26, 2, 5, h); p(35, 26, 2, 5, hd); }
      if (o.stache) { p(26, 25, 12, 2, h); p(25, 26, 3, 2, h); p(36, 26, 3, 2, hd); p(28, 25, 4, 1, hl); }
      if (o.style === 'slick') { p(24, 5, 17, 2, h); p(22, 7, 20, 3, h); p(21, 9, 5, 4, h); p(38, 9, 5, 4, hd); p(21, 12, 2, 7, h); p(41, 12, 2, 7, hd); for (i = 0; i < 6; i++) p(25 + i * 3, 5 + i % 2, 2, 1, hl); p(27, 9, 12, 1, hd); p(23, 7, 6, 1, hl); p(21, 16, 2, 3, mix(h, [170, 170, 176], 0.5)); }
      if (o.style === 'long') { p(23, 4, 19, 3, h); p(20, 6, 25, 4, h); p(19, 9, 8, 6, h); p(27, 9, 4, 3, h); p(38, 9, 7, 8, h); p(18, 13, 4, 27, h); p(42, 14, 5, 26, h); p(45, 16, 2, 24, hd); p(19, 14, 1, 22, hl); p(24, 5, 9, 1, hl); p(21, 8, 6, 1, hl); p(17, 28, 4, 13, h); p(43, 28, 5, 13, h); p(21, 26, 2, 3, [250, 240, 190]); p(42, 26, 2, 3, [250, 240, 190]); }
      if (o.style === 'bald') { p(26, 7, 11, 1, sl); p(27, 9, 6, 1, shade(sk, 0.34)); p(20, 13, 2, 6, h); p(42, 13, 2, 6, hd); p(21, 11, 1, 3, h); p(42, 11, 1, 3, hd); }
      if (o.glasses) { [24, 34].forEach(function (x) { p(x, 17, 8, 1, LINE); p(x, 23, 8, 1, LINE); p(x, 17, 1, 7, LINE); p(x + 7, 17, 1, 7, LINE); p(x + 1, 18, 2, 1, 'rgba(255,255,255,.7)'); }); p(32, 19, 2, 1, LINE); p(21, 18, 3, 1, LINE); p(42, 18, 2, 1, LINE); }
    });
  }
  // 0 shut, 1 open, 2 wide: a mouth that moves like talking, not like a clock.
  function lips(t, on) { if (!on) return 0; var n = Math.floor(t / 95), a = hash(n); return n % 11 > 8 ? 0 : a < 0.3 ? 0 : a < 0.74 ? 1 : 2; }
  function host(o, x, y, t, talking, k) {
    var wink = (t + o.seed * 900) % 3700 < 130 ? 1 : 0, sway = Math.round(Math.sin(t / 900 + o.seed * 2) * 0.8), nod = talking ? Math.round(Math.sin(t / 210) * 0.9) : 0; k = k || 1; put(bust(o, lips(t + o.seed * 777, talking), wink), x - 32 * k + sway * k, y - 66 * k + nod * k, k); return {x: x + sway * k, y: y + nod * k};
  }
  // Hands on the desk; the one talking lifts his.
  function hands(o, x, y, t, talking, k) {
    k = k || 1; var sk = hue(o.skin), sd = shade(sk, -0.22), sl = shade(sk, 0.14), j = hue(o.jacket), jd = shade(j, -0.3), sh = hue(o.shirt), a = talking ? S.smooth(Math.min(1, Math.max(0, Math.sin(t / 520) * 0.9 + 0.5))) : 0;
    function R(ax, ay, w, h, c) { r(Math.round(x + ax * k), Math.round(y + ay * k), w * k, h * k, c); }
    R(-24, -7, 17, 6, j); R(-24, -2, 17, 1, jd); R(-8, -7, 2, 6, sh); R(-6, -7, 8, 6, sk); R(-6, -7, 8, 1, sl); R(-6, -2, 8, 1, sd); R(-1, -5, 1, 1, sd); R(-1, -3, 1, 1, sd);
    var up = Math.round(a * 9); R(9, -7 - up, 15, 6, j); R(9, -2 - up, 15, 1, jd); if (up > 2) R(17, -2 - up, 8, up + 1, jd); R(7, -7 - up, 2, 6, sh);
    if (up > 4) { R(0, -11 - up, 7, 8, sk); R(0, -4 - up, 7, 1, sd); [0, 2, 4].forEach(function (f) { R(f, -14 - up, 1, 4, sk); R(f + 1, -13 - up, 1, 3, sd); }); R(-2, -8 - up, 2, 2, sk); } else { R(1, -7 - up, 6, 6, sk); R(1, -7 - up, 6, 1, sl); R(1, -2 - up, 6, 1, sd); R(3, -5 - up, 1, 1, sd); R(3, -3 - up, 1, 1, sd); }
  }

  // ---- Things -----------------------------------------------------------------------------------------------------
  // A helmet, 40 x 34, facing right. flip turns it round.
  function helmet(c, mask, stripe, crest) {
    return still('helm' + c + mask + stripe + (crest && crest.img ? crest.img.src || 1 : 0), 40, 34, function (k, p) {
      var a = hue(c), l = shade(a, 0.3), d = shade(a, -0.28), x = shade(a, -0.55), m = hue(mask), s = hue(stripe), rows = [[9, 13], [6, 19], [4, 23], [3, 25], [2, 27], [1, 29], [1, 30], [0, 31], [0, 32], [0, 32], [0, 32], [0, 32], [0, 32], [0, 31], [0, 27], [0, 25], [1, 23], [1, 22], [2, 21], [2, 21], [3, 20], [4, 19], [5, 17], [7, 13]];
      rows.forEach(function (o, n) { p(o[0], n + 2, o[1], 1, a); p(o[0], n + 2, 2, 1, d); if (n > 14) p(o[0], n + 2, o[1], 1, d); }); rows.forEach(function (o, n) { p(Math.max(0, o[0] - 1), n + 2, 1, 1, x); p(o[0] + o[1], n + 2, 1, 1, x); }); p(9, 1, 13, 1, x); p(8, 25, 14, 1, x);
      p(10, 2, 12, 2, s); p(8, 4, 3, 1, s); p(22, 3, 5, 1, s); p(8, 5, 9, 2, l); p(6, 7, 4, 3, l); p(5, 10, 2, 2, l);
      p(19, 19, 4, 5, x); p(20, 20, 2, 3, [24, 22, 30]); // ear hole
      p(24, 15, 8, 3, [22, 20, 30]); p(24, 18, 5, 6, [22, 20, 30]); p(26, 16, 6, 1, [70, 80, 110]); // the opening
      [[25, 17, 13], [26, 21, 12], [24, 25, 13]].forEach(function (b) { p(b[0], b[1], b[2], 2, m); p(b[0], b[1] + 1, b[2], 1, shade(m, -0.35)); }); p(37, 17, 2, 10, m); p(38, 18, 1, 9, shade(m, -0.35)); p(31, 15, 2, 12, m); p(22, 25, 3, 3, m); p(20, 26, 8, 2, [230, 230, 236]); p(22, 28, 5, 1, [170, 170, 180]);
      var logo = P.mark(crest && crest.img, 15, 11); if (logo) k.drawImage(logo, Math.round(13 - logo.width / 2), Math.round(15 - logo.height / 2));
    });
  }
  function turned(c, x, y, k, flip) { q.save(); q.translate(Math.round(x), Math.round(y)); q.scale(flip ? -k : k, k); q.drawImage(c, 0, 0); q.restore(); }
  function ball(p, x, y) { p(x + 2, y, 9, 1, [96, 46, 22]); p(x + 1, y + 1, 11, 5, [136, 70, 34]); p(x, y + 2, 13, 3, [136, 70, 34]); p(x + 2, y + 1, 8, 1, [178, 102, 56]); p(x + 2, y + 6, 9, 1, [96, 46, 22]); p(x + 4, y + 3, 5, 1, [246, 240, 228]); p(x + 5, y + 2, 1, 3, [246, 240, 228]); p(x + 7, y + 2, 1, 3, [246, 240, 228]); p(x + 1, y + 2, 1, 3, [246, 240, 228]); p(x + 11, y + 2, 1, 3, [246, 240, 228]); }
  // The logo itself, w x h at most, in the middle of x, y.
  function crest(c, x, y, w, h, a) { var m = P.mark(c && c.img, Math.round(w), Math.round(h)); if (!m) return; q.globalAlpha = a == null ? 1 : a; q.drawImage(m, Math.round(x - m.width / 2), Math.round(y - m.height / 2)); q.globalAlpha = 1; }
  function panel(k, x, y, w, h, c) { k(x - 2, y - 2, w + 4, h + 4, LINE); k(x - 1, y - 1, w + 2, h + 2, [176, 182, 202]); k(x - 1, y + h, w + 2, 1, [84, 88, 110]); k(x, y, w, h, c); }

  // ---- 1. Outside the stadium ---------------------------------------------------------------------------------------------
  function outside(o, t) {
    begin(); var w = B.w, h = B.h, ground = Math.round(h * 0.7), night = o.kind !== 'college', c = hue(o.c), e = hue(o.e), pan = S.smooth(Math.min(1, t / 5200)), i, x, y, m = Math.round(w / 2);
    put(still('sky' + w + h + o.kind, w, ground, function (k, p) { bands(p, 0, 0, w, ground, o.kind === 'pro' ? [[14, 16, 44], [58, 38, 92], [206, 92, 84], [250, 180, 104]] : night ? [[10, 12, 34], [30, 30, 74], [104, 58, 104], [222, 122, 92]] : [[44, 104, 178], [104, 164, 220], [186, 220, 240], [246, 234, 206]]); if (night) for (var s = 0; s < 70; s++) p(Math.floor(hash(s) * w), Math.floor(hash(s + 99) * ground * 0.45), 1, 1, s % 4 ? [170, 176, 214] : [255, 255, 255]); else { disc(p, Math.round(w * 0.16), 26, 13, [255, 236, 168]); disc(p, Math.round(w * 0.16), 26, 10, [255, 248, 214]); } }), 0, 0);
    var tone = night ? [[96, 70, 112], [70, 52, 92], [120, 80, 108]] : [[250, 252, 255], [214, 228, 242], [190, 208, 230]]; put(still('clouds' + w + night, w + 160, 54, function (k, p) { [[60, 14, 9], [190, 24, 7], [320, 12, 10], [440, 26, 8], [540, 16, 9]].forEach(function (z) { cloud(p, z[0], z[1], z[2], tone); }); }), -((t / 90) % 80) - 20, 6);
    // hills and the town behind
    put(still('town' + w + night, w + 40, 46, function (k, p) { for (var s = 0; s < w + 40; s += 1) p(s, Math.round(20 + Math.sin(s / 37) * 5 + Math.sin(s / 13) * 2), 1, 30, night ? [40, 34, 66] : [112, 148, 170]); for (s = 0; s < 34; s++) { var bw = 8 + Math.floor(hash(s) * 9), bh = 10 + Math.floor(hash(s + 7) * 24), bx = s * 15, d = night ? [30, 26, 52] : [134, 160, 182]; p(bx, 46 - bh, bw, bh, d); p(bx + bw - 2, 46 - bh, 2, bh, shade(d, -0.2)); for (var a = 48 - bh; a < 44; a += 4) for (var b = bx + 2; b < bx + bw - 2; b += 3) if (hash(a * 9 + b) < (night ? 0.55 : 0.25)) p(b, a, 1, 2, night ? [255, 214, 122] : [206, 226, 240]); } }), -10 - pan * 8, ground - 60);
    // the stadium
    var sw = Math.min(330, Math.round(w * 0.74)), sh = Math.round(Math.min(112, ground * 0.72)); put(still('bowl' + sw + sh + c + e + o.kind, sw + 60, sh + 40, function (k, p) {
      var L = 30, T = 34, W = sw, H = sh, wall = mix(night ? [74, 72, 98] : [196, 186, 172], c, 0.12), n, s, a, b; function edge(yy) { return Math.round(10 * Math.pow(1 - yy / H, 1.6)); }
      for (n = 0; n < 4; n++) { s = [L + 8, L + W * 0.3, L + W * 0.7, L + W - 12][n] | 0; p(s, T - 26, 4, 60, [92, 96, 116]); p(s, T - 26, 1, 60, [160, 164, 184]); for (a = T - 20; a < T + 10; a += 6) p(s, a, 4, 1, [60, 62, 80]); p(s - 9, T - 34, 22, 10, [44, 46, 62]); for (a = 0; a < 5; a++) for (b = 0; b < 2; b++) p(s - 8 + a * 4, T - 33 + b * 4, 3, 3, [255, 250, 220]); }
      for (n = 0; n < H; n++) { a = edge(n); p(L + a, T + n, W - a * 2, 1, wall); p(L + a, T + n, 4, 1, shade(wall, 0.2)); p(L + W - a - 26, T + n, 26, 1, shade(wall, -0.16)); }
      p(L + 9, T, W - 18, 3, shade(wall, 0.35)); p(L + 9, T + 3, W - 18, 1, shade(wall, -0.4)); for (a = L + 12; a < L + W - 12; a += 3) p(a, T - 3, 2, 3, [c, e, SKIN[1], c, SKIN[0]][Math.floor(hash(a) * 5)]); // fans along the rim
      p(L + 7, T + 9, W - 14, 12, c); p(L + 7, T + 9, W - 14, 1, shade(c, 0.3)); p(L + 7, T + 20, W - 14, 2, shade(c, -0.45)); for (a = L + 14; a < L + W - 16; a += 12) p(a, T + 14, 6, 2, e); // the ribbon
      var rows = Math.max(2, Math.floor((H - 40) / 26)), aw = 15; for (b = 0; b < rows; b++) for (a = L + 12; a < L + W - 20; a += aw + 3) { var yy = T + 27 + b * 26, hot = night || hash(a + b * 7) < 0.3; p(a, yy + 3, aw, 19, shade(wall, -0.62)); p(a + 1, yy + 1, aw - 2, 2, shade(wall, -0.62)); p(a + 3, yy, aw - 6, 1, shade(wall, -0.62)); p(a + 1, yy + 5, aw - 2, 15, hot ? mix([255, 204, 110], shade(wall, -0.6), 0.35) : shade(wall, -0.5)); p(a + 2, yy + 13, 3, 7, LINE); p(a + 8, yy + 14, 3, 6, LINE); p(a + 2, yy + 11, 3, 2, SKIN[(a + b) % 6]); p(a + 8, yy + 12, 3, 2, SKIN[(a + b + 3) % 6]); p(a, yy + 18, aw, 1, [210, 214, 226]); p(a - 1, yy + 2, 1, 21, shade(wall, 0.24)); p(a + aw, yy + 2, 1, 21, shade(wall, -0.3)); }
      p(L + 2, T + H - 8, W - 4, 8, shade(wall, -0.3)); p(L + 2, T + H - 8, W - 4, 1, shade(wall, 0.2));
      s = L + (W >> 1); p(s - 44, T + 4, 88, H - 4, shade(wall, 0.08)); p(s - 44, T + 4, 2, H - 4, shade(wall, 0.35)); p(s + 42, T + 4, 2, H - 4, shade(wall, -0.4)); p(s - 48, T - 2, 96, 6, shade(wall, 0.25)); p(s - 48, T + 3, 96, 1, shade(wall, -0.5)); // the main gate
      panel(p, s - 34, T + 9, 68, Math.min(46, H - 44), shade(c, -0.55)); for (a = 0; a < 5; a++) { b = s - 38 + a * 16; p(b, T + H - 26, 12, 26, [26, 24, 38]); p(b + 1, T + H - 25, 10, 25, night ? [255, 210, 120] : [120, 110, 100]); p(b + 6, T + H - 25, 1, 25, [26, 24, 38]); p(b, T + H - 28, 12, 2, c); } p(s - 40, T + H - 34, 80, 6, c); p(s - 40, T + H - 34, 80, 1, e);
      [L + 40, L + W - 60].forEach(function (z) { p(z - 1, T + 23, 20, 45, LINE); p(z, T + 24, 18, 43, c); p(z + 1, T + 25, 16, 41, shade(c, -0.12)); p(z + 7, T + 28, 4, 34, e); p(z + 4, T + 32, 10, 3, e); p(z, T + 67, 6, 3, c); p(z + 12, T + 67, 6, 3, c); });
    }), m - (sw + 60) / 2 - pan * 5 + 3, ground - sh - 34);
    var sx = m - pan * 5 + 3, stop = ground - sh; crest(o.crest, sx, stop + 9 + Math.min(46, sh - 44) / 2, 62, Math.min(40, sh - 50));
    if (night) { q.globalCompositeOperation = 'lighter'; [8, sw * 0.3, sw * 0.7, sw - 12].forEach(function (z, n) { var lx = Math.round(sx - sw / 2 + z + 2), g = q.createRadialGradient(lx, stop - 28, 2, lx, stop - 28, 40); g.addColorStop(0, 'rgba(255,244,206,' + (0.42 + Math.sin(t / 700 + n) * 0.03) + ')'); g.addColorStop(1, 'rgba(255,244,206,0)'); q.fillStyle = g; q.fillRect(lx - 40, stop - 68, 80, 80); }); q.globalCompositeOperation = 'source-over'; }
    for (i = 0; i < 9; i++) { x = Math.round(sx - sw / 2 + 22 + i * (sw - 44) / 8); r(x, stop - 13, 1, 13, [210, 214, 226]); for (y = 0; y < 9; y++) { var fy = Math.round(Math.sin(t / 150 - y * 0.6 + i) * 1.4 * y / 9); r(x + 1 + y, stop - 13 + fy, 1, 6, i % 2 ? c : e); } }
    // the blimp
    var bx = Math.round(w * 0.92 - t / 60), by = Math.round(Math.max(Math.min(64, stop + 14), stop - 40) + Math.sin(t / 1400) * 3); if (o.blimp !== false) { for (y = -8; y <= 8; y++) { x = Math.round(Math.sqrt(1 - y * y / 72) * 27); r(bx - x, by + y, x * 2, 1, y < -3 ? [246, 248, 252] : y < 4 ? [214, 218, 230] : [150, 156, 178]); } r(bx - 18, by - 3, 36, 6, c); r(bx - 18, by - 3, 36, 1, shade(c, 0.35)); for (i = 0; i < 6; i++) r(bx - 15 + i * 5, by - 1, 3, 2, e); r(bx + 22, by - 10, 7, 6, c); r(bx + 22, by + 5, 7, 6, c); r(bx + 24, by - 2, 7, 4, e); r(bx - 7, by + 9, 14, 4, [70, 74, 96]); r(bx - 5, by + 10, 3, 2, [180, 220, 250]); r(bx, by + 10, 3, 2, [180, 220, 250]); r(bx + 33, by - 1 + Math.floor(t / 60) % 3, 1, 2, [230, 230, 240]); }
    // the lot: asphalt, tailgates, people
    put(still('lot' + w + h + night, w, h - ground, function (k, p) { var a = night ? [54, 52, 70] : [116, 118, 124]; bands(p, 0, 0, w, h - ground, [a, shade(a, -0.32)]); p(0, 0, w, 5, night ? [44, 70, 54] : [92, 146, 76]); p(0, 5, w, 1, [190, 190, 196]); for (var n = 0; n < 260; n++) p(Math.floor(hash(n) * w), 7 + Math.floor(hash(n + 300) * (h - ground)), 1, 1, n % 2 ? shade(a, 0.1) : shade(a, -0.25)); for (n = -6; n < 20; n++) for (var j = 26; j < h - ground; j++) p(Math.round(n * 34 + (j - 26) * (n - 7) * 0.12 + 20), j, 1, 1, 'rgba(255,255,255,.4)'); }), 0, ground);
    for (i = 0; i < 12; i++) { x = Math.round(i * w / 11 + 4); if (Math.abs(x - m) < 56) continue; y = ground + 4; r(x, y - 12, 2, 12, [92, 62, 42]); disc(r, x, y - 18, 7, night ? [34, 66, 54] : [58, 118, 62]); disc(r, x - 2, y - 20, 4, night ? [52, 92, 70] : [92, 156, 82]); }
    for (i = 0; i < 14; i++) { x = i % 2 ? w + 20 - (t / 42 + i * 61) % (w + 40) : (t / 46 + i * 67) % (w + 40) - 20; walker(x, ground + 11 + i % 3 * 3, i, t, o.c, o.e); }
    var low = ground + 22 + Math.round((h - ground - 22) * 0.35), slide = Math.round(pan * 14); [0.13, 0.4, 0.66, 0.92].forEach(function (z, n) {
      var X = Math.round(w * z) - slide, Y = low + n % 2 * 5, tc = n % 2 ? e : c, tw = 58; r(X - 32, Y, 66, 2, 'rgba(0,0,0,.3)');
      if (n % 2 === 0) { r(X - 27, Y - 28, 2, 28, [210, 212, 224]); r(X + 26, Y - 28, 2, 28, [150, 152, 170]); for (y = 0; y < 13; y++) { x = Math.round(6 + y * 2); r(X - x, Y - 41 + y, x * 2, 1, y < 4 ? shade(tc, 0.2) : tc); } r(X - 31, Y - 28, 62, 5, shade(tc, -0.25)); for (y = -30; y < 30; y += 8) { r(X + y, Y - 28, 4, 5, n % 4 ? c : e); } crest(o.crest, X, Y - 33, 18, 9);
        r(X - 22, Y - 11, 26, 3, [232, 232, 240]); r(X - 21, Y - 8, 2, 8, [150, 150, 164]); r(X + 1, Y - 8, 2, 8, [150, 150, 164]); r(X - 19, Y - 14, 5, 3, [216, 62, 52]); r(X - 12, Y - 15, 3, 4, [255, 206, 80]); r(X - 7, Y - 13, 6, 2, [176, 108, 58]); // the food
        r(X + 11, Y - 13, 12, 6, [34, 34, 44]); r(X + 10, Y - 14, 14, 2, [86, 88, 104]); r(X + 12, Y - 7, 1, 7, [34, 34, 44]); r(X + 21, Y - 7, 1, 7, [34, 34, 44]); r(X + 13, Y - 15, 3, 1, [196, 84, 44]); r(X + 18, Y - 15, 3, 1, [196, 84, 44]); for (y = 0; y < 7; y++) { var up = (t / 38 + y * 7) % 49, sw2 = 1 + Math.round(up / 14); q.globalAlpha = Math.max(0, 0.42 - up / 120); r(X + 16 + Math.round(Math.sin(up / 8 + y) * 3), Y - 17 - Math.round(up), sw2, sw2, [226, 226, 236]); } q.globalAlpha = 1;
        put(fan(n * 5 + 1, o.c, o.e, n === 2 && Math.sin(t / 400) > 0), X - 4, Y - 30); } else {
        var b1 = n === 1 ? [186, 40, 44] : [44, 84, 150], b2 = shade(b1, -0.32); r(X - 30, Y - 14, 60, 9, b1); r(X - 30, Y - 14, 60, 1, shade(b1, 0.35)); r(X - 30, Y - 7, 60, 2, b2); r(X - 14, Y - 23, 24, 9, b1); r(X - 11, Y - 21, 9, 7, [150, 196, 226]); r(X, Y - 21, 8, 7, [120, 168, 206]); r(X - 11, Y - 21, 3, 1, [230, 246, 255]); r(X - 29, Y - 12, 3, 3, [255, 240, 170]); r(X + 27, Y - 12, 3, 3, [230, 60, 50]); r(X - 32, Y - 6, 64, 2, [186, 190, 204]); [X - 19, X + 18].forEach(function (z2) { disc(r, z2, Y - 3, 5, [22, 22, 30]); disc(r, z2, Y - 3, 2, [176, 180, 196]); }); r(X + 24, Y - 40, 1, 27, [214, 216, 228]); for (y = 0; y < 16; y++) r(X + 25 + y, Y - 40 + Math.round(Math.sin(t / 170 - y * 0.45) * 2 * y / 16), 1, 10, y > 5 && y < 10 ? e : c); }
    }); end(); return {x: sx * B.u, y: (stop + 9 + Math.min(46, sh - 44) / 2) * B.u, w: 60 * B.u};
  }

  // ---- 2. The desk ------------------------------------------------------------------------------------------------------------
  function backdrop(o, t, wild, floor) { // sky, stadium, lights, crowd, signs. Returns the line the desk stands on.
    var w = B.w, h = B.h, f = floor || h - Math.round(Math.min(78, h * 0.34)), night = o.kind === 'pro', i;
    put(still('back' + w + h + f + o.c + o.kind, w, f, function (k, p) {
      bands(p, 0, 0, w, f, night ? [[10, 12, 38], [38, 32, 82], [88, 56, 112]] : [[62, 126, 196], [134, 188, 228], [208, 230, 240]]); if (night) for (var s = 0; s < 40; s++) p(Math.floor(hash(s) * w), Math.floor(hash(s + 50) * f * 0.5), 1, 1, [200, 204, 236]); else { cloud(p, 40, 20, 8, [[250, 252, 255], [224, 236, 246], [206, 222, 238]]); cloud(p, w - 90, 28, 7, [[250, 252, 255], [224, 236, 246], [206, 222, 238]]); }
      var c = hue(o.c), e = hue(o.e), wall = night ? [66, 62, 92] : [178, 170, 164], y0 = f - 104, a, b; // the stadium over their shoulders
      for (a = 0; a < 46; a++) { b = Math.round(16 * Math.pow(1 - a / 46, 2)); p(b, y0 + a, w - b * 2, 1, wall); } p(16, y0, w - 32, 2, shade(wall, 0.35)); p(10, y0 + 6, w - 20, 7, c); p(10, y0 + 12, w - 20, 1, shade(c, -0.45)); for (a = 20; a < w - 20; a += 10) p(a, y0 + 9, 5, 1, e); for (a = 14; a < w - 14; a += 3) p(a, y0 - 2, 2, 2, [c, SKIN[1], e, SKIN[0]][Math.floor(hash(a) * 4)]); for (a = 12; a < w - 16; a += 15) { p(a, y0 + 18, 11, 28, shade(wall, -0.55)); p(a + 1, y0 + 21, 9, 25, night ? [214, 158, 92] : shade(wall, -0.36)); p(a + 3, y0 + 16, 5, 2, shade(wall, -0.55)); }
      [30, w - 40].forEach(function (z) { p(z, y0 - 26, 3, 30, [96, 100, 120]); p(z - 8, y0 - 33, 19, 8, [40, 42, 58]); for (a = 0; a < 4; a++) { p(z - 7 + a * 5, y0 - 32, 3, 3, [255, 250, 222]); p(z - 7 + a * 5, y0 - 28, 3, 2, [255, 250, 222]); } });
    }), 0, 0);
    crowd(t, f + 4, 4, o.c, o.e, o.c2, o.e2, o.share, wild);
    return f;
  }
  // Signs over the crowd. Returns where the words go, so the caller can letter them.
  function boards(list, f, t) {
    var w = B.w; return list.map(function (s, n) {
      var x = Math.round(w * [0.1, 0.37, 0.63, 0.9][n]), y = Math.round(f - 74 + n % 2 * 9 + Math.sin(t / 430 + n * 1.9) * 2), bw = 78, bh = 19, tone = [[252, 248, 234], [255, 226, 92], [252, 248, 234], [198, 236, 255]][n]; x = Math.max(bw / 2 + 3, Math.min(w - bw / 2 - 3, x));
      r(x - 1, y + 8, 3, 20, [150, 112, 70]); r(x - 1, y + 8, 1, 20, [200, 160, 110]); r(x - bw / 2 - 1, y - bh / 2 - 1 | 0, bw + 2, bh + 2, 'rgba(0,0,0,.45)'); r(x - bw / 2, y - 9, bw, bh, tone); r(x - bw / 2, y - 9, bw, 1, [255, 255, 255]); r(x - bw / 2, y + 9, bw, 1, shade(tone, -0.25)); [-1, 1].forEach(function (d) { r(x + d * (bw / 2 - 4) - 1, y - 8, 3, 2, 'rgba(180,170,140,.7)'); }); r(x - 26, y + 7, 5, 4, SKIN[n]); r(x + 21, y + 7, 5, 4, SKIN[n]);
      return {x: (x + 0.5) * B.u, y: (y + 0.5) * B.u, w: (bw - 6) * B.u, c: n % 2 ? '#2a1a10' : ['#b3202c', '', '#1c2a6a'][n]};
    });
  }
  function truss(t) { // the lights over the set
    var w = B.w, i; r(0, 0, w, 7, [30, 30, 42]); r(0, 0, w, 1, [122, 126, 146]); r(0, 6, w, 1, [84, 88, 106]); for (i = 0; i < w; i += 8) { r(i, 1, 1, 5, [90, 94, 114]); r(i + 1, 2, 1, 1, [90, 94, 114]); r(i + 3, 3, 1, 1, [90, 94, 114]); r(i + 5, 4, 1, 1, [90, 94, 114]); }
  }
  var MUG = [246, 246, 250];
  function desk(o, f, t) {
    var w = B.w, h = B.h, L = Math.round(w * 0.06), W = w - L * 2, c = hue(o.c), c2 = hue(o.c2), e = hue(o.e);
    put(still('desk' + w + h + o.c + o.c2, w, h - f + 12, function (k, p) {
      var H = h - f + 12, i, n; bands(p, 0, 12, w, H - 12, [[44, 40, 64], [16, 14, 28]]); for (i = 0; i < w; i += 22) p(i, 14, 1, H, 'rgba(255,255,255,.05)');
      for (i = 0; i < 11; i++) { p(L - 6 + (10 - i), i + 1, W + 12 - (10 - i) * 2, 1, mix([122, 78, 46], [74, 44, 26], i / 10)); } for (i = 0; i < 26; i++) p(L + 8 + Math.floor(hash(i) * (W - 40)), 2 + i % 9, 8 + i % 14, 1, i % 2 ? [150, 100, 60] : [92, 56, 34]); p(L + 6, 1, W - 12, 1, [206, 158, 108]); // the wood on top
      p(L - 8, 12, W + 16, 3, [232, 200, 112]); p(L - 8, 14, W + 16, 1, [138, 98, 36]); p(L - 5, 15, W + 10, H, [26, 24, 40]); p(L - 5, 15, 2, H, [96, 100, 124]); p(L + W + 3, 15, 2, H, [12, 12, 22]);
      n = Math.round(W * 0.26); [[L + 2, n, c], [L + n + 9, W - n * 2 - 18, [18, 20, 44]], [L + W - n - 2, n, c2]].forEach(function (z, a) { panel(p, z[0], 20, z[1], H - 41, shade(z[2], -0.2)); for (var y = 20; y < H - 21; y += 2) p(z[0], y, z[1], 1, 'rgba(0,0,0,.16)'); for (y = 0; y < z[1] - 6; y += 14) for (var d = 0; d < 7; d++) p(z[0] + y + d, 20 + Math.round((H - 42) * (1 - d / 7)), 1, 1, a === 1 ? [70, 80, 150] : shade(z[2], 0.25)); });
      p(L - 5, H - 16, W + 10, 16, [12, 10, 20]); p(L - 5, H - 17, W + 10, 1, shade(c, 0.4));
    }), 0, f - 12);
    var n = Math.round(W * 0.26), my = f + 8 + Math.round((h - f - 29) / 2); crest(o.crest, L + 2 + n / 2, my, n - 16, h - f - 34); crest(o.crest2, L + W - n / 2 - 2, my, n - 16, h - f - 34);
    var shine = Math.round((t / 9) % (W + 260)) - 60; q.save(); q.beginPath(); q.rect(L + n + 9, f + 8, W - n * 2 - 18, h - f - 29); q.clip(); for (var i = 0; i < 40; i++) r(L + shine - Math.round(i * 0.5), f + 8 + i, 10, 1, 'rgba(255,255,255,.09)'); q.restore();
    return {x: w / 2 * B.u, y: my * B.u, w: (W - n * 2 - 34) * B.u, l: L, r: L + W};
  }
  function props(o, f, spots) { // what is lying on the desk, between the people
    var c = hue(o.c), L = Math.round(B.w * 0.06), R = B.w - L; turned(helmet(o.helmet, o.mask, o.e, o.crest), L + 4, f - 32, 1, false); turned(helmet(o.helmet2, o.mask2, o.e2, o.crest2), R - 4, f - 32, 1, true);
    for (var i = 0; i < spots.length - 1; i++) { var x = Math.round((spots[i] + spots[i + 1]) / 2); r(x - 11, f - 5, 13, 4, [250, 250, 244]); r(x - 9, f - 4, 9, 1, [120, 124, 150]); r(x - 13, f - 3, 13, 3, [236, 236, 230]); r(x - 11, f - 2, 8, 1, [150, 154, 176]); r(x + 6, f - 11, 8, 10, MUG); r(x + 12, f - 11, 2, 10, [196, 198, 212]); r(x + 14, f - 9, 2, 1, MUG); r(x + 15, f - 8, 1, 4, MUG); r(x + 14, f - 4, 2, 1, MUG); r(x + 6, f - 11, 8, 1, [96, 58, 34]); r(x + 6, f - 7, 6, 3, c); }
  }

  // ---- 3. The big player, 72 x 112 ---------------------------------------------------------------------------------------------
  // kit: {shirt, trim, helmet, pants, mask}. pose: 'ball' or 'arms'.
  function hero(id, kit, skin, pose, num, mark, breath) {
    return still('hero' + id + pose + breath, 76, 116, function (k, p) {
      var j = hue(kit.shirt), jl = shade(j, 0.2), jd = shade(j, -0.24), jx = shade(j, -0.5), tr = hue(kit.trim), pn = hue(kit.pants), pl = shade(pn, 0.15), pd = shade(pn, -0.22), px = shade(pn, -0.45), sk = hue(skin), sd = shade(sk, -0.24), sl = shade(sk, 0.15), b = breath ? 1 : 0, y, i; if (Math.abs(tr[0] - j[0]) + Math.abs(tr[1] - j[1]) + Math.abs(tr[2] - j[2]) < 110) tr = j[0] + j[1] + j[2] > 380 ? [28, 28, 40] : [248, 248, 252];
      // legs
      [[25, 0], [40, 1]].forEach(function (g) { var x = g[0]; p(x, 72, 12, 20, pn); p(x, 72, 3, 20, pl); p(x + 9, 72, 3, 20, pd); p(x + (g[1] ? 10 : 0), 72, 2, 20, tr); p(x + 1, 90, 10, 5, pd); p(x + 2, 88, 7, 3, pl); p(x + 1, 95, 10, 3, sk); p(x + 9, 95, 2, 3, sd); p(x + 1, 98, 10, 11, j); p(x + 1, 100, 10, 2, tr); p(x + 9, 98, 2, 11, jd); p(x + 1, 106, 10, 3, [246, 246, 250]); var o = g[1] ? x + 1 : x - 4; p(o, 108, 15, 5, [32, 32, 42]); p(o, 108, 15, 1, [90, 92, 110]); p(o, 112, 15, 1, [240, 240, 246]); for (i = 0; i < 4; i++) p(o + 1 + i * 4, 113, 2, 1, [200, 200, 212]); p(g[1] ? o + 9 : o + 2, 109, 4, 1, [250, 250, 252]); });
      p(24, 66, 29, 8, pn); p(36, 72, 5, 6, px); p(24, 66, 29, 3, [34, 32, 44]); p(36, 66, 5, 3, [220, 190, 96]); p(43, 68, 6, 9, [246, 246, 250]); p(48, 68, 1, 9, [200, 202, 214]); // belt, towel
      // body
      for (y = 34; y < 67; y++) { var hw = y < 48 ? 17 : 17 - Math.round((y - 48) * 0.18); p(38 - hw, y + b, hw * 2 + 1, 1, j); p(38 - hw, y + b, 3, 1, jl); p(38 + hw - 4, y + b, 5, 1, jd); } p(24, 62 + b, 28, 1, jd); p(28, 58 + b, 6, 1, jd); p(43, 55 + b, 6, 1, jd);
      // pads
      [[28, 26, 22], [29, 20, 36], [30, 16, 44], [31, 13, 50], [32, 11, 54], [33, 10, 56], [34, 9, 58], [35, 9, 58], [36, 9, 58], [37, 9, 58], [38, 10, 56]].forEach(function (s) { p(s[1], s[0] + b, s[2], 1, j); p(s[1], s[0] + b, 5, 1, jl); p(s[1] + s[2] - 6, s[0] + b, 6, 1, jd); }); p(16, 31 + b, 12, 2, tr); p(49, 31 + b, 12, 2, tr); p(14, 33 + b, 1, 5, jx); p(62, 33 + b, 1, 5, jx); p(30, 28 + b, 16, 3, tr); p(32, 27 + b, 12, 2, sd); p(22, 39 + b, 1, 24, jx); p(54, 39 + b, 1, 24, jx);
      if (num) { digits(p, String(num), 38, 41 + b, tr, jx); } else if (mark && mark.img) { var logo = P.mark(mark.img, 24, 18); if (logo) k.drawImage(logo, Math.round(38 - logo.width / 2), 41 + b); }
      // arms
      function arm(x, flip) { var X = function (a, w) { return flip ? 76 - a - w : a; }; function A(a, y0, w, h, c) { p(X(a, w), y0 + b, w, h, c); } A(8, 38, 10, 9, j); A(8, 38, 3, 9, flip ? jd : jl); A(8, 44, 10, 2, tr); A(8, 47, 10, 1, jx); return A; }
      var A = arm(0, false); A(9, 48, 8, 9, sk); A(9, 48, 2, 9, sl); A(15, 48, 2, 9, sd);
      if (pose === 'ball') { A(10, 56, 8, 8, sk); A(12, 58, 16, 7, sk); A(12, 63, 16, 2, sd); A(26, 57, 6, 8, [40, 40, 52]); A(27, 58, 3, 2, tr); ball(function (x, yy, w, h, c) { p(x, yy + b, w, h, c); }, 20, 51); A(22, 58, 9, 3, [40, 40, 52]); }
      else { A(10, 56, 8, 6, sk); A(8, 60, 9, 10, sk); A(8, 60, 2, 10, sl); A(8, 66, 9, 3, [246, 246, 250]); A(7, 69, 11, 8, [40, 40, 52]); A(8, 70, 6, 2, tr); A(7, 76, 11, 1, [16, 16, 24]); }
      A = arm(0, true); A(9, 48, 8, 9, sk); A(9, 48, 2, 9, sd); A(8, 57, 9, 9, sk); A(8, 57, 2, 9, sd); A(8, 62, 9, 3, [246, 246, 250]); A(7, 66, 11, 8, [40, 40, 52]); A(9, 67, 6, 2, tr); A(7, 73, 11, 1, [16, 16, 24]);
      // head: a helmet from the front
      var m = hue(kit.mask), h = hue(kit.helmet), hl = shade(h, 0.32), hd = shade(h, -0.26), hx = shade(h, -0.55); [[3, 31, 15], [4, 28, 21], [5, 26, 25], [6, 25, 27], [7, 24, 29], [8, 24, 29], [9, 23, 31], [10, 23, 31], [11, 23, 31], [12, 23, 31], [13, 23, 31], [14, 23, 31], [15, 23, 31], [16, 23, 31], [17, 23, 31], [18, 24, 29], [19, 24, 29], [20, 24, 29], [21, 25, 27], [22, 25, 27], [23, 26, 25], [24, 27, 23], [25, 28, 21]].forEach(function (s) { p(s[1] - 1, s[0] + b, s[2] + 2, 1, hx); p(s[1], s[0] + b, s[2], 1, h); p(s[1] + s[2] - 5, s[0] + b, 5, 1, hd); }); p(31, 2 + b, 15, 1, hx); p(36, 2 + b, 5, 9, tr); p(38, 3 + b, 1, 8, h); p(27, 6 + b, 6, 2, hl); p(26, 8 + b, 3, 3, hl);
      p(28, 12 + b, 21, 14, [26, 22, 30]); p(30, 13 + b, 17, 11, sk); p(43, 13 + b, 4, 11, sd); p(30, 13 + b, 17, 1, sd); p(31, 16 + b, 5, 2, [250, 250, 252]); p(41, 16 + b, 5, 2, [250, 250, 252]); p(33, 16 + b, 2, 2, LINE); p(42, 16 + b, 2, 2, LINE); p(30, 15 + b, 6, 1, shade(sk, -0.6)); p(41, 15 + b, 6, 1, shade(sk, -0.6)); p(31, 18 + b, 5, 1, [18, 16, 22]); p(41, 18 + b, 5, 1, [18, 16, 22]); p(38, 17 + b, 2, 4, sl); // eye black
      p(27, 11 + b, 23, 2, m); p(26, 19 + b, 25, 2, m); p(27, 23 + b, 23, 2, m); p(30, 26 + b, 17, 1, m); p(33, 19 + b, 2, 7, m); p(42, 19 + b, 2, 7, m); p(26, 20 + b, 25, 1, shade(m, -0.35)); p(27, 24 + b, 23, 1, shade(m, -0.35)); p(26, 12 + b, 2, 12, m); p(49, 12 + b, 2, 12, shade(m, -0.3)); p(33, 26 + b, 11, 2, [240, 240, 246]);
    });
  }
  var DIG = {0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111'};
  function digits(p, s, x, y, c, edge) { var z = 3, w = s.length * 4 * z - z, i, n; for (n = 0; n < s.length; n++) for (i = 0; i < 15; i++) if (DIG[s[n]] && DIG[s[n]][i] === '1') { var a = Math.round(x - w / 2) + n * 4 * z + i % 3 * z, b = y + Math.floor(i / 3) * z; p(a + 1, b + 1, z, z, edge); } for (n = 0; n < s.length; n++) for (i = 0; i < 15; i++) if (DIG[s[n]] && DIG[s[n]][i] === '1') p(Math.round(x - w / 2) + n * 4 * z + i % 3 * z, y + Math.floor(i / 3) * z, z, z, c); }

  // A stage split between the two teams: light walls, beams, a glossy floor.
  function arena(o, t) {
    begin(); var w = B.w, h = B.h, f = h - 40, m = w >> 1, i, y;
    put(still('arena' + w + h + o.c + o.c2, w, h, function (k, p) {
      [[0, m, hue(o.c)], [m, w - m, hue(o.c2)]].forEach(function (s, n) { bands(p, s[0], 0, s[1], f, [shade(s[2], -0.78), shade(s[2], -0.35), shade(s[2], -0.6)]); for (var a = 0; a < s[1]; a += 13) { p(s[0] + a, 0, 1, f, 'rgba(0,0,0,.35)'); for (var b = 0; b < f; b += 13) { p(s[0], b, s[1], 1, 'rgba(0,0,0,.2)'); if (hash(a * 3 + b * 7 + n) < 0.12) p(s[0] + a + 1, b + 1, 12, 12, 'rgba(255,255,255,.05)'); } } bands(p, s[0], f, s[1], h - f, [shade(s[2], -0.45), shade(s[2], -0.85)]); });
      p(0, f, w, 1, [232, 200, 112]); p(0, f + 1, w, 2, [84, 60, 24]);
    }), 0, 0);
    q.globalCompositeOperation = 'lighter'; [[0.1, o.c], [0.36, o.c], [0.64, o.c2], [0.9, o.c2]].forEach(function (z, n) { var x0 = w * z[0], lean = Math.sin(t / 1300 + n * 1.7) * 26, c = mix(hue(z[1]), [255, 240, 210], 0.55); for (y = 0; y < f; y += 1) { var ww = 3 + y * 0.12; r(Math.round(x0 + lean * y / f - ww), y, Math.round(ww * 2), 1, S.css(c, 0.1 * (1 - y / f * 0.6))); } }); q.globalCompositeOperation = 'source-over';
    for (i = 0; i < 34; i++) { var a = (t / 5200 + hash(i)) % 1, x = Math.round(hash(i + 60) * w); q.globalAlpha = Math.sin(a * Math.PI) * 0.7; r(x + Math.round(Math.sin(t / 700 + i) * 3), Math.round(f - a * f * 0.9), 1 + i % 2, 1 + i % 2, x < m ? mix(hue(o.c), [255, 255, 255], 0.6) : mix(hue(o.c2), [255, 255, 255], 0.6)); } q.globalAlpha = 1;
    // the seam between them
    for (y = 0; y < f; y++) { x = m + Math.round(Math.sin(y / 9 + t / 90) * 2 + (hash(Math.floor(y / 5) + Math.floor(t / 70) * 13) - 0.5) * 4); r(x - 2, y, 5, 1, 'rgba(255,230,140,.35)'); r(x, y, 1, 1, [255, 252, 228]); }
    return f;
  }
  function sparks(x, y, t, c) { for (var i = 0; i < 26; i++) { var a = (t / 620 + hash(i)) % 1, s = (hash(i + 9) - 0.5) * 26; q.globalAlpha = 1 - a; r(Math.round(x + s * a), Math.round(y - 46 * a + 40 * a * a), 1, 2, a < 0.4 ? [255, 250, 220] : i % 2 ? [255, 206, 90] : c); } q.globalAlpha = 1; r(x - 5, y - 2, 11, 4, [40, 40, 54]); r(x - 5, y - 2, 11, 1, [130, 134, 154]); }

  // ---- 4. More to see beyond the tunnel (rl27-pixels.js paints the rest). In stage units, on the tunnel's own buffer --------------
  function bowl(o, f, cam, t) {
    var g = S.g, W = S.W, z = 2, c = hue(o.c), e = hue(o.e), i, j, x; function p(a, b, w, h, k) { g.fillStyle = typeof k === 'string' ? k : S.css(k); g.fillRect(a, b, w, h); } var X = 240 - cam * 0.5, top = f - 92;
    p(X - 10, top, W, 92, [18, 16, 32]); for (j = 0; j < 9; j++) for (i = 0; i < 74; i++) { var id = i * 13 + j * 37, py = top + 6 + j * 8 + (j > 4 ? 8 : 0) - Math.round(Math.abs(Math.sin(t / 190 + id)) * (id % 3 ? 0 : 1)) * 2; x = X + i * 6 + j % 2 * 2; if (x > W + 6 || x < 180) continue; p(x, py + 2, 4, 4, id % 7 === 0 ? e : id % 5 === 0 ? [236, 236, 244] : shade(c, -0.12 - (id % 4) * 0.07)); p(x, py, 4, 2, SKIN[id % 6]); if ((id + Math.floor(t / 120)) % 211 === 0) p(x - 2, py - 2, 6, 6, [255, 255, 255]); }
    p(X - 10, top + 46, W, 8, c); p(X - 10, top + 46, W, 2, shade(c, 0.35)); p(X - 10, top + 52, W, 2, shade(c, -0.5)); for (i = 0; i < 22; i++) p(X + (i * 22 - t / 26 % 22), top + 48, 12, 2, e); // the ribbon board
    var bx = X + 64, by = Math.max(54, top - 40); p(bx + 12, by + 40, 6, 12, [70, 72, 92]); p(bx + 78, by + 40, 6, 12, [70, 72, 92]); p(bx - 4, by - 4, 104, 50, [30, 30, 44]); p(bx - 4, by - 4, 104, 2, [150, 154, 174]); p(bx, by, 96, 42, shade(c, -0.62)); for (i = 0; i < 42; i += 4) p(bx, by + i, 96, 2, 'rgba(255,255,255,.05)'); var m = P.mark(o.crest && o.crest.img, 40, 18); if (m) g.drawImage(m, Math.round((bx + 48 - m.width) / 2) * 2, Math.round((by + 21 - m.height) / 2) * 2, m.width * 2, m.height * 2);
    [X + 60, X + 270].forEach(function (lx) { p(lx, top - 58, 4, 62, [84, 88, 108]); p(lx - 14, top - 68, 32, 14, [36, 38, 54]); for (i = 0; i < 4; i++) for (j = 0; j < 2; j++) p(lx - 12 + i * 8, top - 66 + j * 6, 6, 4, [255, 250, 224]); });
    p(X - 10, f - 14, W, 14, shade(c, -0.3)); p(X - 10, f - 14, W, 2, e); for (i = 0; i < 24; i++) p(X + i * 26, f - 12, 2, 12, shade(c, -0.55)); // the padded wall
    var gx = X + 206; p(gx, f - 40, 4, 40, [244, 206, 72]); p(gx - 22, f - 42, 48, 4, [255, 226, 104]); p(gx - 22, f - 92, 4, 52, [255, 226, 104]); p(gx + 22, f - 92, 4, 52, [230, 186, 60]); p(gx - 3, f - 16, 10, 16, c); // the posts
    for (i = 0; i < 8; i++) { x = X + 34 + i * 20; if (x < 190) continue; var s = Math.sin(t / 170 + i), up = s > 0; p(x, f - 2, 10, 2, 'rgba(0,0,0,.3)'); p(x + 2, f - 8, 2, 8, SKIN[i % 6]); p(x + 6, f - 8, 2, 8, SKIN[i % 6]); p(x + 1, f - 13, 8, 6, e); p(x + 2, f - 19, 6, 7, c); p(x + 2, f - 25, 6, 6, SKIN[i % 6]); p(x + 2, f - 27, 6, 3, HAIR[(i * 5) % 6]); p(x + 8, f - 24, 2, 5, HAIR[(i * 5) % 6]); var h = Math.round((up ? s : 0) * 3) * 2; p(x - 2, f - 20 - h, 2, 6 + h / 2, SKIN[i % 6]); p(x + 10, f - 20 - h, 2, 6 + h / 2, SKIN[i % 6]); p(x - 6, f - 24 - h, 6, 6, i % 2 ? e : c); p(x + 10, f - 24 - h, 6, 6, i % 2 ? c : e); } // cheerleaders
  }
  root.RL27PregameArt = {clear: function () { q.clearRect(0, 0, B.w, B.h); }, strip: function (img, sx, sy, sw, sh, x, y) { if (sw > 0) q.drawImage(img, sx, sy, sw, sh, Math.round(x), Math.round(y), sw, sh); }, begin: begin, end: end, B: B, outside: outside, backdrop: backdrop, boards: boards, truss: truss, desk: desk, props: props, host: host, hands: hands, helmet: helmet, turned: turned, crest: crest, hero: hero, arena: arena, sparks: sparks, bowl: bowl, bust: bust, put: put, rect: function (x, y, w, h, c) { r(Math.round(x), Math.round(y), Math.round(w), Math.round(h), c); }, bands: function (x, y, w, h, l) { bands(r, x, y, w, h, l); }, panel: function (x, y, w, h, c) { panel(r, x, y, w, h, c); }, clip: function (x, y, w, h, fn) { q.save(); q.beginPath(); q.rect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); q.clip(); try { fn(); } finally { q.restore(); } }, crowd: crowd, forget: function () { kept = {}; }};
})(typeof window !== 'undefined' ? window : globalThis);
