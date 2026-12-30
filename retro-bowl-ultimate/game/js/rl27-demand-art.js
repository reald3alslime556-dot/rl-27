/*
 * RL 27 trade demand art: the GM's office at night, your phone going off, the logo
 * coming apart, and your locker when the lights go out. Whole pixels on the pregame
 * show's buffer (rl27-pregame-art.js), people from rl27-shows-art.js. Used by
 * rl27-demand.js.
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, V = root.RL27ShowsArt, A = root.RL27PregameArt, P = root.RL27Pixels; if (!S || !V || !A || !P || root.RL27DemandArt) return;
  var hue = P.hue, shade = P.shade, mix = S.mix, r = A.rect, B = A.B, hash = V.hash, LINE = [14, 12, 22], W3 = [255, 255, 255];
  // 3 x 5 numbers, each row three bits.
  var N = {0: [7, 5, 5, 5, 7], 1: [2, 6, 2, 2, 7], 2: [7, 1, 7, 4, 7], 3: [7, 1, 7, 1, 7], 4: [5, 5, 7, 1, 1], 5: [7, 4, 7, 1, 7], 6: [7, 4, 7, 5, 7], 7: [7, 1, 1, 2, 2], 8: [7, 5, 7, 5, 7], 9: [7, 5, 7, 1, 7]};
  function cloth(v) { var c = hue('#' + v); return c[0] + c[1] + c[2] < 170 ? shade(c, 0.17) : c; } // a black or navy jersey still has to show in the dark
  function ease(k) { return 1 - Math.pow(1 - k, 3); }
  function digits(p, s, x, y, k, c) { s = String(s); var w = s.length * 4 * k - k; x = Math.round(x - w / 2); s.split('').forEach(function (d, i) { (N[d] || []).forEach(function (row, j) { for (var b = 0; b < 3; b++) if (row >> (2 - b) & 1) p(x + (i * 4 + b) * k, y + j * k, k, k, c); }); }); }
  function bands(p, x, y, w, h, list) { var n = list.length - 1, s = Math.max(6, Math.round(h / 6)), i; for (i = 0; i < s; i++) { var t = i / (s - 1) * n, j = Math.min(n - 1, Math.floor(t)), a = Math.round(y + h * i / s), b = Math.round(y + h * (i + 1) / s); p(x, a, w, b - a, mix(list[j], list[j + 1], t - j)); } }
  // A jersey seen from the back. x: middle, y: the collar. 52 wide, 56 tall.
  function jersey(p, x, y, team, no) {
    var c = cloth(team.primary), e = hue('#' + team.secondary), l = shade(c, 0.2), d = shade(c, -0.3), j; x = Math.round(x); y = Math.round(y);
    for (j = 0; j < 17; j++) { var o = 17 + Math.round(j * 0.55), sw = 9; p(x - o - sw + 1, y + 3 + j, sw + 2, 1, LINE); p(x + o - 2, y + 3 + j, sw + 2, 1, LINE); p(x - o - sw + 2, y + 3 + j, sw, 1, j > 12 && j < 16 ? e : l); p(x + o - 2, y + 3 + j, sw, 1, j > 12 && j < 16 ? e : d); }
    p(x - 18, y, 36, 56, LINE); p(x - 17, y + 1, 34, 54, c); p(x - 17, y + 1, 4, 54, l); p(x + 11, y + 1, 6, 54, d); p(x - 8, y, 16, 3, e); p(x - 6, y, 12, 2, d); p(x - 17, y + 51, 34, 2, e); p(x - 11, y + 8, 22, 2, e); [[-13, 24, 1, 14], [8, 30, 1, 12], [-6, 42, 9, 1]].forEach(function (f) { p(x + f[0], y + f[1], f[2], f[3], shade(c, -0.18)); });
    digits(p, no, x + 1, y + 16, 5, LINE); digits(p, no, x, y + 15, 5, e);
  }
  // ---- 1: his office, late ----------------------------------------------------------------------------------------
  // drop: 0 the jersey is in the air, 1 it is on his desk (or below 0: you still have it).
  function office(t, o) {
    var w = B.w, h = B.h, f = Math.round(h * 0.6), c = hue('#' + o.team.primary), done = !!(o.crest && o.crest.img);
    A.put(V.still('office' + w + h + o.team.primary + done, w, h, function (p, k) {
      bands(p, 0, 0, w, f, [[40, 30, 38], [66, 46, 48], [48, 34, 40]]); for (var i = 0; i < w; i += 26) { p(i, 0, 1, f, 'rgba(0,0,0,.3)'); p(i + 1, 0, 1, f, 'rgba(255,220,180,.05)'); }
      var L = Math.round(w * 0.36), sw = Math.round(w * 0.3), wh = f - 26; p(L - 4, 6, sw + 8, wh + 8, LINE); p(L - 3, 7, sw + 6, wh + 6, [112, 78, 52]); bands(p, L, 10, sw, wh, [[12, 14, 40], [38, 34, 82], [104, 62, 104]]); for (i = 0; i < 24; i++) p(L + Math.floor(hash(i) * sw), 11 + Math.floor(hash(i + 40) * wh * 0.4), 1, 1, i % 3 ? [150, 150, 200] : W3);
      for (i = 0; i < sw;) { var bw = Math.min(sw - i, 9 + Math.floor(hash(i + 3) * 9)), bh = Math.round(wh * (0.25 + hash(i + 9) * 0.45)), q = shade([34, 34, 70], hash(i) * 0.3); p(L + i, 10 + wh - bh, bw, bh, q); for (var a = 3; a < bh - 2; a += 4) for (var b = 2; b < bw - 2; b += 3) if (hash(a * 7 + b + i) < 0.45) p(L + i + b, 10 + wh - bh + a, 1, 2, [255, 214, 122]); i += bw + 1; }
      p(L + (sw >> 1) - 1, 10, 3, wh, [112, 78, 52]); p(L, 10 + (wh >> 1), sw, 2, [112, 78, 52]); for (i = 0; i < 7; i++) { p(L - 9 + i, 4, 1, f - 14, shade(c, i % 3 ? -0.35 : -0.1)); p(L + sw + 3 + i, 4, 1, f - 14, shade(c, i % 3 ? -0.45 : -0.2)); }
      var X = Math.round(w * 0.87), Y = 34, bwid = Math.min(62, Math.round(w * 0.22)); p(X - bwid / 2 - 3, Y - 3, bwid + 6, 50, LINE); p(X - bwid / 2 - 2, Y - 2, bwid + 4, 48, [214, 170, 90]); p(X - bwid / 2, Y, bwid, 44, shade(c, -0.55)); var m = P.mark(o.crest && o.crest.img, bwid - 10, 36); if (m) k.drawImage(m, Math.round(X - m.width / 2), Math.round(Y + 22 - m.height / 2));
      for (i = 0; i < 2; i++) { var y = 46 + i * 26; p(6, y, 58, 3, [122, 82, 48]); p(6, y, 58, 1, [172, 124, 78]); } [[10, 0], [28, 0], [46, 0], [18, 1], [40, 1]].forEach(function (z, n) { var x = z[0], y = 46 + z[1] * 26; p(x + 2, y - 3, 8, 3, [70, 52, 44]); p(x + 5, y - 7, 2, 4, [206, 160, 70]); p(x + 1, y - 15, 10, 8, [236, 196, 96]); p(x + 1, y - 15, 3, 8, [255, 236, 160]); if (n % 2) p(x + 3, y - 18, 6, 3, [236, 196, 96]); });
    }), 0, 0);
    var gx = Math.round(w * 0.68); V.person(o.gm, gx, f + 1, t, o.talk === 1, 1);
    // The desk, his lamp, and the light it throws.
    A.bands(0, f, w, 9, [[136, 88, 56], [96, 60, 38]]); r(0, f, w, 1, [206, 150, 100]); A.bands(0, f + 9, w, h - f, [[84, 52, 34], [36, 22, 18]]); for (var i = 20; i < w; i += 44) r(i, f + 11, 1, h - f, 'rgba(0,0,0,.35)'); r(0, f + 9, w, 2, [44, 26, 20]);
    var lx = Math.round(w * 0.93); r(lx - 8, f - 3, 17, 4, [60, 50, 40]); r(lx - 1, f - 18, 3, 16, [180, 140, 70]); r(lx - 11, f - 27, 23, 10, [40, 110, 80]); r(lx - 11, f - 27, 23, 2, [96, 180, 136]); r(lx - 9, f - 17, 19, 1, [255, 244, 190]); for (i = 0; i < 15; i++) r(lx - 10 - i, f - 16 + i, 21 + i * 2, 1, 'rgba(255,226,150,.09)'); r(lx - 50, f, 76, 4, 'rgba(255,226,150,.16)');
    V.gesture(o.gm, gx, f, t, o.talk === 1, 1);
    if (o.drop >= 0) { var k = o.drop, e = k * k, jx = Math.round(w * 0.45 + (1 - k) * -w * 0.1), jy = Math.round(f - 6 - Math.sin(k * Math.PI) * 26 - (1 - e) * 4), sq = k >= 1 ? 0 : 1; folded(jx, jy + (sq ? -4 : 0), o.team, o.no); if (k >= 1 && o.since < 420) { var q = o.since / 420, d; for (d = 0; d < 9; d++) r(jx - 30 + d * 7 + (d - 4) * q * 4, f - 2 - Math.sin(q * Math.PI) * (4 + d % 3 * 3), 2, 2, 'rgba(230,210,180,' + (0.7 * (1 - q)) + ')'); } }
    // You, close, from the other side of the desk.
    var inn = ease(S.span(t, 150, 850)); V.person(o.you, Math.round(w * 0.17 - (1 - inn) * w * 0.45), Math.round((S.H - 50) / B.u) + 26, t, o.talk === 0, 2);
    r(0, 0, w, 3, [6, 6, 14]); return f;
  }
  function folded(x, y, team, no) { // the jersey, folded, number up
    var c = cloth(team.primary), e = hue('#' + team.secondary); r(x - 20, y - 4, 40, 13, LINE); r(x - 19, y - 3, 38, 8, c); r(x - 19, y - 3, 38, 1, shade(c, 0.4)); r(x - 19, y + 5, 38, 3, shade(c, -0.35)); r(x - 19, y - 3, 3, 8, e); r(x + 16, y - 3, 3, 8, e); digits(r, no, x, y - 2, 1, e); r(x - 12, y, 7, 1, e); r(x + 6, y, 7, 1, e);
  }
  // ---- 2: the phone -------------------------------------------------------------------------------------------------
  // rows: [{who, text, c}] coming in. Returns what needs words, in S units.
  function phone(t, o) {
    var w = B.w, h = B.h, i, c = hue('#' + o.team.primary), pw = 92, ph = Math.min(h - 14, 158), buzz = t > 700 && Math.floor(t / 420) % 2 === 0 ? Math.round(Math.sin(t / 22) * 1) : 0, x = Math.round(w * 0.23 - pw / 2) + buzz, rise = ease(S.span(t, 0, 550)), y = Math.round((h - ph) / 2 + (1 - rise) * h);
    A.put(V.still('dark' + w + h + o.team.primary, w, h, function (p) { bands(p, 0, 0, w, h, [[10, 10, 24], shade(c, -0.72), [8, 8, 18]]); for (var i = 0; i < 26; i++) { var X = Math.floor(hash(i) * w), Y = Math.floor(hash(i + 50) * h), n = 3 + Math.floor(hash(i + 90) * 7); for (var j = -n; j <= n; j++) { var q = Math.round(Math.sqrt(n * n - j * j)); p(X - q, Y + j, q * 2 + 1, 1, i % 3 ? 'rgba(255,220,150,.045)' : 'rgba(150,190,255,.05)'); } } }), 0, 0);
    for (i = 0; i < 5; i++) r(x - 6 - i * 3, y - 6 - i * 3, pw + 12 + i * 6, ph + 12 + i * 6, 'rgba(130,170,255,.018)');
    r(x + 2, y, pw - 4, ph, LINE); r(x, y + 2, pw, ph - 4, LINE); r(x + 2, y + 2, pw - 4, ph - 4, [70, 74, 94]); r(x + 4, y + 4, pw - 8, ph - 8, [240, 242, 248]); r(x + (pw >> 1) - 10, y + 4, 20, 4, LINE);
    var ix = x + 6, iy = y + 12, iw = pw - 12; r(ix, iy, 13, 13, shade(c, -0.1)); r(ix + 4, iy + 2, 5, 5, [214, 170, 130]); r(ix + 2, iy + 8, 9, 5, W3); A.bands(ix, iy + 17, iw, 56, [shade(c, -0.05), shade(c, -0.6)]); A.clip(ix, iy + 17, iw, 56, function () { jersey(r, ix + (iw >> 1), iy + 22, o.team, o.no); });
    var beat = t > 900 ? Math.abs(Math.sin(t / 180)) : 0, hx = ix + 4, hy = iy + 79, z = beat > 0.6 ? 1 : 0; [[1, 0, 2], [4, 0, 2], [0, 1, 7], [0, 2, 7], [1, 3, 5], [2, 4, 3], [3, 5, 1]].forEach(function (q) { r(hx + q[0], hy + q[1] - z, q[2], 1, [226, 44, 70]); });
    if (t > 900) for (i = 0; i < 7; i++) { var u = (t / 1300 + i / 7) % 1, fx = ix + 8 + i * 10 + Math.round(Math.sin(u * 6 + i) * 3), fy = iy + 76 - Math.round(u * 62); if (u > 0.05 && u < 0.92) { r(fx, fy, 2, 1, [255, 80, 104]); r(fx + 3, fy, 2, 1, [255, 80, 104]); r(fx, fy + 1, 5, 1, [255, 80, 104]); r(fx + 1, fy + 2, 3, 1, [255, 80, 104]); r(fx + 2, fy + 3, 1, 1, [255, 80, 104]); } }
    for (i = 0; i < 2; i++) if (t > 1500 + i * 700) { var yy = iy + 114 + i * 14; if (yy + 12 > y + ph - 5) break; r(ix + 3, yy, 9, 9, [[92, 150, 210], [210, 130, 80]][i]); r(ix + 6, yy + 2, 3, 3, [240, 214, 186]); r(ix + 15, yy + 1, 44 - i * 12, 2, [176, 180, 196]); r(ix + 15, yy + 5, 56 - i * 8, 2, [206, 210, 222]); }
    return {x: ix * B.u, y: iy * B.u, w: iw * B.u, u: B.u, on: rise > 0.98, bottom: (y + ph) * B.u};
  }
  // ---- 3: the split ---------------------------------------------------------------------------------------------------
  function split(t, o) {
    var w = B.w, h = B.h, c = hue('#' + o.team.primary), e = hue('#' + o.team.secondary), gap = Math.round(ease(S.span(t, 900, 500)) * 20 + S.span(t, 1400, 5000) * 4), hit = S.span(t, 900, 240), jolt = hit > 0 && hit < 1 ? Math.round(Math.sin(hit * 24) * 2) : 0, cx = Math.round(w * 0.26) + jolt, cy = Math.round(h * 0.42), size = Math.round(Math.min(w * 0.44, h * 0.76)), j;
    A.put(V.still('split' + w + h + o.team.primary, w, h, function (p) { for (var y = 0; y < h; y += 4) for (var x = 0; x < w; x += 4) { var k = (x + y * 0.8) / (w + h * 0.8); p(x, y, 4, 4, shade(c, -0.25 - k * 0.6 - (Math.floor((x + y) / 14) % 2 ? 0.06 : 0))); } }), 0, 0);
    for (j = 0; j < 12; j++) { var s = (t * (0.12 + hash(j) * 0.12) + j * 97) % (w + 90) - 60; r(w - s, Math.round(hash(j + 20) * h), 34 + hash(j + 7) * 30, 1, 'rgba(255,255,255,.1)'); }
    var m = P.mark(o.crest && o.crest.img, size, size); if (m) { var x0 = cx - (m.width >> 1), y0 = cy - (m.height >> 1), edge = []; for (j = 0; j <= m.height; j++) edge.push(Math.round(m.width / 2 + Math.sin(j / 7) * 5 + (j % 14 < 7 ? j % 7 : 7 - j % 7) - 3)); for (j = 0; j < m.height; j++) { A.strip(m, 0, j, edge[j], 1, x0 - gap, y0 + j + Math.round(gap * 0.25)); A.strip(m, edge[j], j, m.width - edge[j], 1, x0 + edge[j] + gap, y0 + j - Math.round(gap * 0.25)); } }
    if (hit > 0) for (j = 0; j < 16; j++) { var u = S.span(t, 900, 900 + hash(j) * 500); if (u <= 0 || u >= 1) continue; var a = hash(j + 3) * 6.28; r(cx + Math.cos(a) * u * 80, cy + Math.sin(a) * u * 60 + u * u * 40, 2, 2, j % 2 ? e : c); }
    r(0, Math.round(h * 0.62), w, h, 'rgba(0,0,0,.12)'); V.person(o.you, cx - jolt, h - Math.round(17 / 1) + Math.round((1 - ease(S.span(t, 250, 550))) * 130), t, false, 2); if (hit > 0 && hit < 0.4) r(0, 0, w, h, 'rgba(255,255,255,.28)');
  }
  // ---- 5: the locker --------------------------------------------------------------------------------------------------
  function locker(t, o) {
    var w = B.w, h = B.h, f = Math.round(h * 0.8), c = hue('#' + o.team.primary), e = hue('#' + o.team.secondary), lw = 74, mid = w >> 1, off = t > 2600 ? 1 : t > 2100 ? (Math.floor(t / 70) % 3 ? 0.35 : 1) : 0, n;
    A.put(V.still('locker' + w + h + o.team.primary + o.no + !!(o.crest && o.crest.img), w, h, function (p, k) {
      bands(p, 0, 0, w, f, [shade(c, -0.6), shade(c, -0.45)]); bands(p, 0, f, w, h - f, [shade(c, -0.4), shade(c, -0.75)]); for (var i = 0; i < w; i += 9) p(i, f + (i % 18 ? 3 : 7), 5, 1, 'rgba(255,255,255,.05)');
      for (n = -3; n <= 3; n++) { var x = mid + n * (lw + 4) - (lw >> 1), nos = [22, 54, 81, o.no, 12, 90, 31][n + 3]; p(x - 2, 4, lw + 4, f - 4, LINE); bands(p, x, 6, lw, f - 8, [[150, 104, 66], [108, 72, 46]]); p(x, 6, 3, f - 8, [186, 136, 90]); p(x + lw - 3, 6, 3, f - 8, [84, 54, 36]); p(x + 5, 24, lw - 10, f - 30, [38, 28, 30]); p(x + 5, 24, lw - 10, 3, [22, 16, 20]); p(x + 5, 40, lw - 10, 2, [150, 104, 66]); p(x + 8, 9, lw - 16, 12, LINE); p(x + 9, 10, lw - 18, 10, n ? shade(c, -0.2) : c); p(x + 9, 10, lw - 18, 1, e);
        p(x + 9, 33, 12, 7, [230, 230, 238]); p(x + 9, 36, 12, 1, [180, 184, 200]); var hx = x + lw - 24; p(hx, 30, 14, 10, cloth(o.team.helmet)); p(hx + 2, 28, 10, 2, shade(cloth(o.team.helmet), 0.2)); p(hx + 5, 28, 3, 9, e); p(hx - 2, 36, 5, 1, [150, 154, 172]); p(hx - 2, 38, 5, 1, [150, 154, 172]);
        p(x + (lw >> 1) - 1, 42, 2, 4, [180, 184, 200]); jersey(p, x + (lw >> 1), 46, o.team, nos); p(x + 5, f - 16, lw - 10, 4, [172, 124, 78]); p(x + 14, f - 21, 13, 5, W3); p(x + 14, f - 18, 13, 2, e); p(x + lw - 28, f - 21, 13, 5, W3); p(x + lw - 28, f - 18, 13, 2, e); }
    }), 0, 0);
    for (n = -3; n <= 3; n++) { var X = mid + n * (lw + 4), dim = n ? S.span(t, 500, 900) * 0.45 : off * 0.72; if (!n && !off) for (var j = 0; j < f - 24; j++) r(X - 14 - j * 0.16, 22 + j, 28 + j * 0.32, 1, 'rgba(255,240,190,' + 0.13 * (1 - j / f) + ')'); if (dim) r(X - (lw >> 1) - 2, 0, lw + 4, h, 'rgba(4,4,12,' + dim + ')'); }
    return {x: mid * B.u, y: 15.2 * B.u, w: (lw - 20) * B.u, off: t > 2600, f: f * B.u};
  }
  root.RL27DemandArt = {office: office, phone: phone, split: split, locker: locker, jersey: jersey, ease: ease};
})(typeof window !== 'undefined' ? window : globalThis);
