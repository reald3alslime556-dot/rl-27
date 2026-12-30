/*
 * RL 27 art for the new coach, big night games and the 1-on-1 ladder: a meeting room
 * with film on the screen, a stadium whose lights come on one tower at a time, and the
 * belt. Whole pixels on the pregame show's buffer (rl27-pregame-art.js).
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, V = root.RL27ShowsArt, A = root.RL27PregameArt, P = root.RL27Pixels, F = root.RL27Film; if (!S || !V || !A || !P || !F || root.RL27RoleArt) return;
  var hue = P.hue, shade = P.shade, mix = S.mix, r = A.rect, B = A.B, hash = V.hash, LINE = [14, 12, 22], W3 = [255, 255, 255];
  // The team meeting room. Returns where the film goes, in S units. o: {c, e, crest, coach, you, talk}
  function meeting(t, o) {
    var w = B.w, h = B.h, f = Math.round(h * 0.66), c = hue(o.c), e = hue(o.e), L = Math.round(w * 0.3), sw = Math.round(w * 0.36), sh = Math.round(sw * 0.52);
    A.put(V.still('meet' + w + h + o.c + !!(o.crest && o.crest.img), w, h, function (p, k) {
      for (var i = 0; i < 8; i++) p(0, Math.round(f * i / 8), w, Math.ceil(f / 8) + 1, mix([26, 28, 40], [46, 48, 64], i / 7)); for (i = 0; i < w; i += 30) { p(i, 0, 1, f, 'rgba(0,0,0,.3)'); p(i + 1, 0, 1, f, 'rgba(255,255,255,.04)'); } p(0, f - 16, w, 5, c); p(0, f - 11, w, 2, e); p(0, f - 6, w, 6, [20, 20, 30]);
      p(L - 5, 7, sw + 10, sh + 12, LINE); p(L - 4, 8, sw + 8, sh + 10, [120, 124, 142]); p(L - 2, 10, sw + 4, sh + 6, LINE); p(L + (sw >> 1) - 1, 0, 3, 8, [90, 94, 112]);
      p(9, 22, 62, 46, LINE); p(10, 23, 60, 44, [236, 238, 244]); p(10, 67, 60, 3, [150, 154, 172]); [[18, 30], [28, 30], [38, 30], [48, 30], [58, 30]].forEach(function (d, i) { p(d[0], d[1], 4, 1, [40, 70, 160]); p(d[0], d[1] + 3, 4, 1, [40, 70, 160]); p(d[0], d[1], 1, 4, [40, 70, 160]); p(d[0] + 3, d[1], 1, 4, [40, 70, 160]); if (i % 2) { p(d[0] + 1, d[1] + 12, 1, 1, [200, 50, 50]); p(d[0], d[1] + 11, 1, 1, [200, 50, 50]); p(d[0] + 2, d[1] + 11, 1, 1, [200, 50, 50]); p(d[0], d[1] + 13, 1, 1, [200, 50, 50]); p(d[0] + 2, d[1] + 13, 1, 1, [200, 50, 50]); } }); for (i = 0; i < 20; i++) p(20 + i, 58 - Math.round(Math.sqrt(i) * 3), 1, 1, [200, 50, 50]);
      var X = w - 40, m = P.mark(o.crest && o.crest.img, 44, 38); p(X - 28, 22, 56, 50, LINE); p(X - 27, 23, 54, 48, shade(c, -0.5)); if (m) k.drawImage(m, Math.round(X - m.width / 2), Math.round(47 - m.height / 2));
    }), 0, 0);
    for (var j = 0; j < 34; j++) r(L + (sw >> 1) - (sw >> 1) * j / 34, 10 + sh + 8 + j, sw * j / 34 + 1, 1, 'rgba(190,214,255,.02)');
    var gx = Math.round(w * 0.79); V.person(o.coach, gx, f + 1, t, o.talk === 1, 1); A.bands(0, f, w, 7, [[132, 92, 60], [92, 60, 40]]); r(0, f, w, 1, [206, 156, 108]); A.bands(0, f + 7, w, h - f, [[60, 42, 34], [24, 18, 20]]); V.gesture(o.coach, gx, f, t, o.talk === 1, 1);
    r(Math.round(w * 0.56), f - 4, 22, 5, [232, 234, 242]); r(Math.round(w * 0.56) + 2, f - 2, 15, 1, [150, 154, 172]); r(Math.round(w * 0.65), f - 9, 7, 10, W3); r(Math.round(w * 0.65), f - 5, 7, 3, c);
    V.person(o.you, Math.round(w * 0.15 - (1 - S.out(S.span(t, 100, 600))) * w * 0.4), Math.round((S.H - 50) / B.u) + 30, t, o.talk === 0, 2);
    return {x: L * B.u, y: 11 * B.u, w: sw * B.u, h: (sh + 4) * B.u};
  }
  function film(kind, z, t, ks) { var g = S.g, s = z.w / S.W; g.save(); g.beginPath(); g.rect(z.x, z.y, z.w, z.h); g.clip(); g.translate(z.x, z.y + z.h - S.H * s); g.scale(s, s); g.fillStyle = '#07060d'; g.fillRect(0, 0, S.W, S.H); F.play(kind, true, t % F.MS, ks, null); g.restore(); g.fillStyle = 'rgba(255,255,255,.04)'; for (var i = 0; i < z.h; i += 3) g.fillRect(z.x, z.y + i, z.w, 1); }
  // The stadium with the sun gone: four towers, one after the other. n: how many are on.
  function lights(t, o) {
    var w = B.w, h = B.h, f = Math.round(h * 0.72), c = hue(o.c), e = hue(o.e), i, j, on = [500, 850, 1200, 1550], xs = [0.1, 0.34, 0.66, 0.9], lit = on.filter(function (v) { return t > v; }).length;
    A.put(V.still('nights' + w + h + o.c, w, h, function (p) {
      for (i = 0; i < 9; i++) p(0, Math.round(f * i / 9), w, Math.ceil(f / 9) + 1, mix([6, 8, 24], shade(c, -0.55), i / 9)); for (i = 0; i < 50; i++) p(Math.floor(hash(i) * w), Math.floor(hash(i + 70) * f * 0.4), 1, 1, i % 4 ? [120, 124, 170] : W3);
      for (j = 0; j < 11; j++) for (i = 0; i < w / 4; i++) { var q = hash(i * 13 + j * 71), y = f - 50 + j * 4 + Math.round(Math.abs(i * 4 - w / 2) / w * -9); p(i * 4 + j % 2 * 2, y, 3, 3, q < 0.5 ? shade(c, -0.1 - q * 0.4) : q < 0.7 ? shade(e, -0.25) : q < 0.86 ? [150, 118, 96] : [30, 32, 50]); }
      for (i = 0; i < 10; i++) { p(Math.round(i * w / 10), f, Math.ceil(w / 10), h - f, i % 2 ? [38, 92, 46] : [44, 104, 52]); p(Math.round(i * w / 10), f, 1, h - f, [190, 214, 192]); } p(0, f, w, 2, [226, 230, 236]);
      xs.forEach(function (x) { x = Math.round(w * x); p(x - 1, 18, 3, f - 62, [34, 38, 58]); p(x - 13, 8, 27, 11, LINE); });
    }), 0, 0);
    if (lit < 4) r(0, 0, w, h, 'rgba(4,5,16,' + (0.62 - lit * 0.15) + ')');
    xs.forEach(function (x, k) { x = Math.round(w * x); var a = t > on[k] ? Math.min(1, (t - on[k]) / 200) : 0; for (i = 0; i < 5; i++) for (j = 0; j < 2; j++) r(x - 11 + i * 5, 10 + j * 5, 3, 3, a ? mix([90, 94, 120], [255, 250, 220], a) : [58, 62, 86]); if (a) for (j = 0; j < 9; j++) r(x - 16 - j * 3, 6 - j * 2, 33 + j * 6, 16 + j * 4, 'rgba(255,248,214,' + 0.03 * a + ')'); if (a) for (j = 0; j < f - 20; j += 2) r(x - 8 - j * 0.32 + (0.5 - xs[k]) * j * 0.5, 19 + j, 16 + j * 0.64, 2, 'rgba(255,248,214,' + 0.028 * a * (1 - j / f) + ')'); });
    if (o.you) V.person(o.you, Math.round(w * 0.24), h + 22 + Math.round((1 - S.out(S.span(t, 1500, 450))) * 140), t, false, 2); if (lit > 3) V.flash(t, 5, 3); return lit;
  }
  // The belt: x, y the middle of the plate.
  function belt(x, y, t, no) {
    var G = [240, 194, 74], D = [150, 100, 30], Lt = [255, 236, 160], i, j; function R(a, b, w, h, c) { r(x + a, y + b, w, h, c); }
    for (i = 0; i < 2; i++) { var s = i ? 1 : -1; for (j = 0; j < 44; j++) { var yy = Math.round(Math.pow(j / 44, 2) * 9); R(s > 0 ? 24 + j : -25 - j, -9 + yy, 1, 18, j % 11 === 10 ? [70, 46, 34] : [44, 28, 24]); R(s > 0 ? 24 + j : -25 - j, -9 + yy, 1, 1, [96, 66, 48]); } [36, 54].forEach(function (d) { var yy = Math.round(Math.pow((d - 24) / 44, 2) * 9); R(s * d - 6, -8 + yy, 12, 16, LINE); R(s * d - 5, -7 + yy, 10, 14, G); R(s * d - 5, -7 + yy, 10, 2, Lt); R(s * d - 2, -3 + yy, 4, 6, D); }); }
    for (j = -21; j <= 21; j++) { var q = Math.round(Math.sqrt(1 - j * j / 484) * 30); R(-q - 1, j, q * 2 + 2, 1, LINE); } for (j = -20; j <= 20; j++) { q = Math.round(Math.sqrt(1 - j * j / 441) * 28); R(-q, j, q * 2, 1, j < -12 ? Lt : j > 12 ? D : G); } for (j = -15; j <= 15; j++) { q = Math.round(Math.sqrt(1 - j * j / 256) * 22); R(-q, j, q * 2, 1, [28, 30, 48]); }
    [[-9, 0], [6, 0]].forEach(function (d) { R(d[0], -8, 3, 13, Lt); R(d[0] - 2, -6, 2, 2, Lt); R(d[0] - 2, 5, 7, 2, Lt); }); R(-2, -3, 4, 2, G); R(-1, -1, 2, 2, G); R(-12, 9, 24, 1, D); var sh = (t / 16) % 150 - 40; for (j = -18; j <= 18; j += 1) if (Math.abs(sh + j * 0.6) < Math.sqrt(1 - j * j / 441) * 28) R(sh + j * 0.6, j, 3, 1, 'rgba(255,255,255,.5)');
  }
  root.RL27RoleArt = {meeting: meeting, film: film, lights: lights, belt: belt};
})(typeof window !== 'undefined' ? window : globalThis);
