/*
 * RL 27 show art: the sets for the podcasts, radio and TV, the press room,
 * draft night's stage, tables, living room and war room, and you: your own face
 * and hair on the hosts' kind of body, in a suit or a hoodie.
 *
 * Painted in whole pixels on the pregame show's buffer (rl27-pregame-art.js:
 * A.begin, paint, A.end). What does not move is painted once and kept.
 * Also here: the show clips (html5game/sound/rl27/show), so a mouth moves for
 * as long as the voice does. rl27-guest.js, rl27-press.js, rl27-draft.js use it.
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, P = root.RL27Pixels, A = root.RL27PregameArt; if (!S || !P || !A || root.RL27ShowsArt) return;
  var B = A.B, r = A.rect, hue = P.hue, shade = P.shade, mix = S.mix, LINE = [14, 12, 22], kept = {}, W3 = [255, 255, 255];
  function hash(n) { n = Math.sin(n * 91.7 + 3.1) * 43758.5453; return n - Math.floor(n); }
  function still(key, w, h, fn) { if (!kept[key]) { var c = P.sheet(w, h), k = c.getContext('2d'); k.imageSmoothingEnabled = false; fn(P.ink(k), k); kept[key] = c; } return kept[key]; }
  function bands(p, x, y, w, h, list) { var n = list.length - 1, s = Math.max(5, Math.round(h / 8)), i; for (i = 0; i < s; i++) { var t = i / (s - 1) * n, j = Math.min(n - 1, Math.floor(t)), a = Math.round(y + h * i / s), b = Math.round(y + h * (i + 1) / s); p(x, a, w, b - a, mix(list[j], list[j + 1], t - j)); } }
  function disc(p, x, y, n, c) { for (var j = -n; j <= n; j++) { var w = Math.round(Math.sqrt(n * n - j * j)); p(x - w, y + j, w * 2 + 1, 1, c); } }
  function bar(x, y, w, h, c) { var g = S.g; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 2, y + 2, w, h); g.fillStyle = '#e8c870'; g.fillRect(x, y, w, h); g.fillStyle = '#7a5a20'; g.fillRect(x, y + h - 1.2, w, 1.2); g.fillStyle = c || '#12142c'; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); g.fillStyle = 'rgba(255,255,255,.08)'; g.fillRect(x + 1.5, y + 1.5, w - 3, (h - 3) * 0.42); }

  // ---- You ---------------------------------------------------------------------------------------------------
  // Twice as many pixels without going soft: a corner fills in when both its neighbors agree (Scale2x).
  function finer(src, w, h) {
    var d = src.getContext('2d').getImageData(0, 0, w, h), a = new Uint32Array(d.data.buffer), c = P.sheet(w * 2, h * 2), q = c.getContext('2d'), o = q.createImageData(w * 2, h * 2), z = new Uint32Array(o.data.buffer);
    function at(x, y) { return x < 0 || y < 0 || x >= w || y >= h ? 0 : a[y * w + x]; }
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var e = at(x, y), u = at(x, y - 1), l = at(x - 1, y), n = at(x + 1, y), b = at(x, y + 1), k = (y * 2) * w * 2 + x * 2, ok = u !== b && l !== n; z[k] = ok && l === u ? l : e; z[k + 1] = ok && u === n ? n : e; z[k + w * 2] = ok && l === b ? l : e; z[k + w * 2 + 1] = ok && b === n ? n : e; } q.putImageData(o, 0, 0); return c;
  }
  // face: S.face(...). o: {id, kind: 'suit' | 'hoodie', color, shirt, tie, trim, crest}. Returns something person() can draw.
  function me(face, o) { return {me: 1, face: face, id: o.id || 'me', kind: o.kind || 'suit', color: o.color || '#22283a', shirt: o.shirt || '#f4f4f8', tie: o.tie || '#b3262e', trim: o.trim || '#ffffff', crest: o.crest, team: o.team || o.color, seed: 5}; }
  function read(face) { var d; try { d = face.getContext('2d').getImageData(0, 0, 32, 36).data; } catch (_) { return null; } return function (x, y) { var i = (y * 32 + x) * 4; return d[i + 3] ? [d[i], d[i + 1], d[i + 2]] : null; }; }
  function mine(o, open) {
    var ready = read(o.face), logo = o.crest && o.crest.img ? 1 : 0, key = 'me' + o.id + o.kind + o.color + open + logo; if (!ready || !ready(16, 18)) return A.bust({id: 'x' + o.id, seed: 5, skin: '#b9794e', hair: '#1d1714', style: 'slick', jacket: o.color, shirt: o.shirt, tie: o.tie}, open ? 1 : 0, 0);
    return still(key, 64, 66, function (p, k) {
      var skin = ready(16, 18), sd = shade(skin, -0.16), sx = shade(skin, -0.34), c = hue(o.color), l = shade(c, 0.18), d = shade(c, -0.26), x = shade(c, -0.52), y, head = finer(o.face, 32, 36);
      if (o.kind === 'suit') { k.drawImage(A.bust({id: 'body' + o.id + o.color, seed: 5, skin: '#' + skin.map(function (v) { return ('0' + v.toString(16)).slice(-2); }).join(''), hair: '#1d1714', style: 'none', jacket: o.color, shirt: o.shirt, tie: o.tie, square: o.shirt}, 0, 0), 0, 0); k.clearRect(0, 0, 64, 38); }
      else { // a hoodie, hood down
        [[39, 21, 22], [40, 17, 30], [41, 14, 36], [42, 12, 40], [43, 10, 44], [44, 9, 46], [45, 8, 48]].forEach(function (s) { p(s[1], s[0], s[2], 1, c); p(s[1], s[0], 3, 1, l); p(s[1] + s[2] - 3, s[0], 3, 1, d); }); p(7, 46, 50, 20, c); p(6, 49, 52, 17, c); p(6, 49, 1, 17, x); p(57, 49, 1, 17, x); p(7, 47, 2, 19, l); p(53, 46, 4, 20, d); p(14, 51, 1, 15, x); p(49, 51, 1, 15, x);
        for (y = 0; y < 9; y++) { p(20 - Math.min(y, 4), 35 + y, 7, 1, y % 3 ? l : c); p(37 + Math.min(y, 4), 35 + y, 7, 1, y % 3 ? d : c); } for (y = 0; y < 5; y++) p(25 + y, 41 + y, 14 - y * 2, 1, x); p(26, 40, 12, 3, shade(o.trim ? hue(o.trim) : W3, -0.1)); p(27, 44, 1, 11, hue(o.trim)); p(36, 44, 1, 10, hue(o.trim)); p(27, 55, 1, 2, [230, 230, 236]); p(36, 54, 1, 2, [230, 230, 236]); p(12, 62, 40, 1, d);
        var m = P.mark(o.crest && o.crest.img, 15, 12); if (m) k.drawImage(m, Math.round(32 - m.width / 2), 49);
      }
      p(26, 31, 12, 11, skin); p(34, 31, 4, 11, sd); p(26, 34, 12, 2, sx); if (o.kind === 'suit') { p(27, 38, 5, 4, hue(o.shirt)); p(32, 38, 5, 4, shade(hue(o.shirt), -0.16)); p(30, 40, 4, 4, hue(o.tie)); }
      k.drawImage(head, 0, 0, 64, 37, -1, -1, 64, 37); // his own head, chin on the collar
      if (open) { var my = 30, best = 24, i, j, q; for (j = 12; j < 18; j++) { var sum = 0; for (i = 14; i < 19; i++) { q = ready(i, j); if (q) sum += (q[0] + q[2]) / 2 - q[1] - ((skin[0] + skin[2]) / 2 - skin[1]); } if (sum > best) { best = sum; my = j * 2 - 1; } } p(27, my, 9, open === 2 ? 5 : 3, [84, 18, 28]); p(28, my, 7, 1, [252, 250, 246]); p(28, my + (open === 2 ? 5 : 3), 7, 1, [190, 96, 110]); } // his lips are the pinkest row of his face
    });
  }
  // Anybody: a cast member {skin, hair, style, jacket...} or me(). x, y: where the desk cuts him off. k: 1 wide, 2 close.
  function lips(t, on) { if (!on) return 0; var n = Math.floor(t / 95), a = hash(n); return n % 11 > 8 || a < 0.3 ? 0 : a < 0.74 ? 1 : 2; }
  function person(o, x, y, t, on, k) {
    k = k || 1; if (!o.me) { var at = A.host(o, x, y, t, on, k); if (o.phones) phones(at.x, at.y - 66 * k, k, o.phones); return at; }
    var sway = Math.round(Math.sin(t / 900 + 7) * 0.8), nod = on ? Math.round(Math.sin(t / 210) * 0.9) : 0; A.put(mine(o, lips(t + 400, on)), x - 32 * k + sway * k, y - 66 * k + nod * k, k); if (o.phones) phones(x + sway * k, y - 66 * k + nod * k, k, o.phones); return {x: x + sway * k, y: y + nod * k};
  }
  function phones(x, y, k, c) { // headphones
    var a = hue(c), d = [26, 26, 34]; function R(ax, ay, w, h, q) { r(x + (ax - 32) * k, y + ay * k, w * k, h * k, q); }
    [[24, 2, 16], [22, 3, 20], [20, 5, 5], [39, 5, 5], [19, 7, 3], [42, 7, 3], [18, 10, 3], [43, 10, 3]].forEach(function (s) { R(s[0], s[1], s[2], s[0] < 24 && s[2] < 6 || s[0] > 30 ? 4 : 2, d); }); R(25, 2, 12, 1, [96, 98, 116]); R(15, 14, 6, 13, d); R(43, 14, 6, 13, d); R(16, 16, 3, 9, a); R(45, 16, 3, 9, a); R(16, 16, 1, 9, shade(a, 0.4)); R(45, 16, 1, 9, shade(a, 0.4));
  }
  function gesture(o, x, y, t, on, k) { if (o.me) { var f = read(o.face), s = f && f(16, 18) || [180, 120, 80]; A.hands({skin: S.css(s), jacket: o.color, shirt: o.kind === 'suit' ? o.shirt : o.color}, x, y, t, on, k); } else A.hands(o, x, y, t, on, k); }
  // A studio microphone. arm: from which side the boom comes, 0 for a table stand.
  function mic(x, y, k, arm, c) {
    function R(a, b, w, h, q) { r(x + a * k, y + b * k, w * k, h * k, q); } if (arm) { for (var i = 0; i < 26; i++) R(arm * (4 + i), -8 - Math.round(i * 0.9), 2, 2, i % 5 ? [56, 58, 74] : [120, 124, 144]); } else { R(-1, 6, 2, 12, [90, 94, 112]); R(-6, 17, 13, 2, [40, 42, 56]); }
    R(-4, -10, 9, 15, LINE); R(-3, -9, 7, 8, [150, 154, 172]); [0, 2, 4, 6].forEach(function (j) { R(-3, -9 + j, 7, 1, [96, 100, 120]); }); R(-3, -9, 2, 8, [206, 210, 224]); R(-3, -1, 7, 2, hue(c || '#c9a24a')); R(-3, 1, 7, 3, [44, 46, 60]);
  }

  // ---- The sets. Each paints itself once at w x f; what moves comes after. ------------------------------------------
  function brick(p, w, f, a) { bands(p, 0, 0, w, f, [shade(a, -0.45), shade(a, -0.12), shade(a, -0.3)]); for (var y = 0, n = 0; y < f; y += 7, n++) { p(0, y, w, 1, 'rgba(0,0,0,.28)'); for (var x = n % 2 * 8; x < w; x += 16) { p(x, y, 1, 7, 'rgba(0,0,0,.28)'); if (hash(x * 3 + y) < 0.16) p(x + 1, y + 1, 15, 6, hash(x + y) < 0.5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.12)'); } } }
  function frame(p, x, y, w, h, c, edge) { p(x - 3, y - 3, w + 6, h + 6, LINE); p(x - 2, y - 2, w + 4, h + 4, edge || [128, 88, 52]); p(x - 2, y - 2, w + 4, 1, shade(edge || [128, 88, 52], 0.35)); p(x, y, w, h, c); }
  function shelf(p, x, y, w, seed) { p(x, y, w, 3, [122, 82, 48]); p(x, y, w, 1, [172, 124, 78]); p(x, y + 3, w, 2, 'rgba(0,0,0,.3)'); for (var i = x + 2, n = 0; i < x + w - 6; n++) { var bw = 3 + Math.floor(hash(seed + n) * 4), bh = 9 + Math.floor(hash(seed + n + 40) * 8), c = [[170, 52, 48], [52, 96, 158], [214, 172, 74], [70, 126, 92], [230, 224, 206], [92, 66, 120]][Math.floor(hash(seed + n * 3) * 6)]; p(i, y - bh, bw, bh, c); p(i, y - bh, 1, bh, shade(c, 0.25)); p(i + 1, y - bh + 2, bw - 1, 1, shade(c, -0.3)); i += bw + (n % 5 === 4 ? 5 : 1); } }
  function city(p, x, y, w, h, night, seed) { for (var i = 0, n = 0; i < w; n++) { var bw = 9 + Math.floor(hash(seed + n) * 12), bh = Math.round(h * (0.35 + hash(seed + n + 60) * 0.6)), c = night ? shade([44, 44, 84], (hash(n + seed) - 0.6) * 0.4) : shade([140, 132, 164], (hash(n + seed) - 0.5) * 0.3); bw = Math.min(bw, w - i); p(x + i, y + h - bh, bw, bh, c); p(x + i, y + h - bh, 1, bh, shade(c, 0.2)); for (var a = y + h - bh + 3; a < y + h - 3; a += 4) for (var b = 2; b < bw - 2; b += 3) if (hash(a * 7 + b + i) < (night ? 0.5 : 0.35)) p(x + i + b, a, 1, 2, night ? [255, 214, 122] : [226, 222, 236]); i += bw + 1; } }
  var SETS = {
    pizza: {paint: function (p, w, f) {
      brick(p, w, f, [150, 74, 56]); p(0, f - 26, w, 26, [74, 46, 32]); p(0, f - 26, w, 2, [130, 86, 54]); for (var i = 0; i < w; i += 18) p(i, f - 24, 1, 24, [50, 30, 22]);
      shelf(p, Math.round(w * 0.03), 74, 64, 4); shelf(p, Math.round(w * 0.82), 66, 66, 19); shelf(p, Math.round(w * 0.82), 96, 66, 33);
      frame(p, Math.round(w * 0.19), 46, 30, 38, [240, 226, 190]); p(Math.round(w * 0.19) + 4, 51, 22, 3, [190, 50, 44]); disc(p, Math.round(w * 0.19) + 15, 68, 9, [226, 162, 72]); disc(p, Math.round(w * 0.19) + 15, 68, 7, [246, 206, 106]); [[11, 65], [18, 66], [14, 71], [19, 72]].forEach(function (d) { p(Math.round(w * 0.19) + d[0], d[1], 2, 2, [196, 58, 44]); });
      frame(p, Math.round(w * 0.71), 44, 26, 34, [44, 74, 128]); p(Math.round(w * 0.71) + 10, 50, 7, 7, [230, 180, 140]); p(Math.round(w * 0.71) + 6, 57, 14, 16, [230, 230, 236]); p(Math.round(w * 0.71) + 12, 60, 3, 9, [44, 74, 128]);
    }, live: function (t, w, f) {
      for (var i = 0; i < 26; i++) { var x = Math.round(i * w / 25), y = Math.round(14 + Math.abs(Math.sin(i / 25 * Math.PI * 4)) * 9), on = (Math.floor(t / 420) + i) % 4 !== 0, c = [[255, 96, 80], [255, 214, 96], [110, 226, 150], [110, 180, 255]][i % 4]; r(x, y - 2, 1, 2, [40, 30, 30]); r(x - 1, y, 3, 4, on ? c : shade(c, -0.55)); if (on) r(x, y + 1, 1, 1, W3); }
      var X = w >> 1, lit = t % 5200 > 160 && !(t % 5200 > 300 && t % 5200 < 380), n = lit ? [255, 86, 110] : [110, 40, 54], m = lit ? [255, 214, 90] : [110, 88, 40]; for (i = 0; i < 20; i++) { r(X - 20 + i, 38 + i, 2, 2, m); r(X + 20 - i, 38 + i, 2, 2, m); } r(X - 23, 34, 46, 4, n); r(X - 20, 38, 40, 1, m); [[-8, 43], [3, 42], [-2, 50]].forEach(function (d) { r(X + d[0], d[1], 4, 4, n); }); if (lit) r(X - 34, 24, 70, 44, 'rgba(255,110,110,.07)');
    }},
    prep: {paint: function (p, w, f) {
      bands(p, 0, 0, w, f, [[214, 206, 184], [234, 226, 204], [204, 194, 168]]); var i, y0 = f - 74; for (i = 0; i < w; i += 21) { var c = i % 42 ? [40, 110, 116] : [46, 124, 130]; p(i, y0, 20, 74, c); p(i, y0, 1, 74, shade(c, 0.3)); p(i + 19, y0, 1, 74, shade(c, -0.4)); [6, 10, 14].forEach(function (j) { p(i + 5, y0 + j, 10, 1, shade(c, -0.45)); }); p(i + 14, y0 + 34, 2, 6, [210, 214, 224]); p(i + 5, y0 + 20, 9, 5, [240, 236, 220]); } p(0, y0 - 3, w, 3, [26, 70, 76]);
      frame(p, Math.round(w * 0.34), 16, Math.round(w * 0.32), 44, [38, 72, 56], [150, 108, 64]); var cx = Math.round(w * 0.34); [[8, 10, 'x'], [22, 10, 'x'], [36, 10, 'x'], [50, 10, 'x'], [14, 26, 'o'], [30, 26, 'o'], [44, 26, 'o'], [30, 36, 'o']].forEach(function (d) { var X = cx + 10 + d[0], Y = 14 + d[1]; if (d[2] === 'x') { [0, 1, 2, 3, 4].forEach(function (j) { p(X + j, Y + j, 1, 1, [236, 240, 232]); p(X + 4 - j, Y + j, 1, 1, [236, 240, 232]); }); } else { p(X + 1, Y, 3, 1, [255, 226, 130]); p(X + 1, Y + 4, 3, 1, [255, 226, 130]); p(X, Y + 1, 1, 3, [255, 226, 130]); p(X + 4, Y + 1, 1, 3, [255, 226, 130]); } }); for (i = 0; i < 36; i++) p(cx + 78 + i, 46 - Math.round(Math.sqrt(i) * 4), 2, 1, [255, 226, 130]);
      [[0.06, [170, 40, 44], 24], [0.8, [40, 70, 140], 24]].forEach(function (b) { var X = Math.round(w * b[0]); p(X, 8, 46, 46, b[1]); p(X, 8, 46, 2, shade(b[1], 0.4)); for (var j = 0; j < 23; j++) { p(X + j, 54 + (j >> 1), 1, 1, b[1]); p(X + 45 - j, 54 + (j >> 1), 1, 1, b[1]); p(X + j, 54, 46 - j * 2, (j >> 1) + 1, b[1]); } P.ink; p(X + 21, 16, 4, 16, [255, 214, 90]); p(X + 15, 22, 16, 4, [255, 214, 90]); p(X + 10, 42, 26, 3, [255, 240, 210]); });
    }, live: function () {}},
    tape: {paint: function (p, w, f) {
      bands(p, 0, 0, w, f, [[12, 14, 26], [24, 28, 48], [16, 18, 32]]); for (var i = 0; i < w; i += 24) p(i, 0, 1, f, 'rgba(255,255,255,.03)'); shelf(p, 6, 60, 74, 7); shelf(p, 6, 88, 74, 21); shelf(p, w - 82, 60, 76, 55); shelf(p, w - 82, 88, 76, 71);
      var L = Math.round(w * 0.24), sw = Math.round(w * 0.52); p(L - 4, 6, sw + 8, 78, [70, 74, 96]); p(L - 3, 7, sw + 6, 76, LINE); p(L, 10, sw, 70, [34, 92, 58]); for (i = 0; i < 7; i++) { p(L + 8 + i * Math.round((sw - 16) / 6), 10, 1, 70, [170, 206, 180]); for (var j = 0; j < 9; j++) p(L + 14 + i * Math.round((sw - 16) / 6), 14 + j * 8, 3, 1, [120, 170, 136]); } p(L + (sw >> 1) - 10, 84, 20, 3, [70, 74, 96]);
    }, live: function (t, w) {
      var L = Math.round(w * 0.24), sw = Math.round(w * 0.52), k = Math.min(1, t % 5200 / 3000), m = L + (sw >> 1), i; for (i = 0; i < 6; i++) { r(m - 12 - i % 2 * 3, 18 + i * 10, 4, 4, [250, 250, 252]); r(m + 6 + Math.round(Math.sin(i) * 3) - Math.round(k * 9 * (i % 2)), 17 + i * 10, 4, 4, [236, 88, 76]); }
      var px = m - 26, py = 46; r(px, py, 4, 4, [255, 226, 90]); for (i = 0; i < Math.floor(k * 60); i++) { var x = m - 8 + i, y = i < 24 ? 22 : 22 + (i - 24) * 0.9; if (i % 3 < 2) r(x, y, 2, 1, [255, 226, 90]); if (i === Math.floor(k * 60) - 1) { r(x, y - 2, 4, 4, [250, 250, 252]); } } if (k === 1) { r(m + 50, 50, 12, 1, [255, 90, 80]); r(m + 50, 62, 12, 1, [255, 90, 80]); r(m + 50, 50, 1, 12, [255, 90, 80]); r(m + 62, 50, 1, 13, [255, 90, 80]); }
      r(L, 10 + (t / 28) % 70, sw, 1, 'rgba(255,255,255,.1)'); for (i = 0; i < 40; i++) r(m - i * 1.6, 84 + i, i * 3.2, 1, 'rgba(210,230,255,.018)');
    }},
    hot: {paint: function (p, w, f) {
      bands(p, 0, 0, w, f, [[60, 34, 34], [84, 44, 40], [52, 30, 34]]); var x, y; for (y = 0; y < f; y += 14) for (x = 0; x < w; x += 14) { var c = (x + y) % 28 ? [58, 36, 40] : [72, 44, 46]; p(x, y, 13, 13, c); for (var j = 2; j < 12; j += 3) p(x + ((x + y) % 28 ? j : 1), y + ((x + y) % 28 ? 1 : j), (x + y) % 28 ? 1 : 11, (x + y) % 28 ? 11 : 1, shade(c, -0.35)); }
      var L = Math.round(w * 0.3), sw = Math.round(w * 0.4); p(L - 5, 27, sw + 10, 62, [40, 42, 56]); p(L - 4, 28, sw + 8, 1, [130, 134, 154]); bands(p, L, 32, sw, 52, [[16, 18, 44], [64, 42, 92], [186, 86, 84]]); city(p, L, 46, sw, 38, true, 12); for (j = 0; j < 14; j++) p(L + 12 + j, 32 + j * 3, 5, 3, 'rgba(255,255,255,.06)'); p(L + (sw >> 1), 32, 2, 52, [40, 42, 56]);
      [0.05, 0.79].forEach(function (z) { var X = Math.round(w * z); p(X, 30, 66, 56, LINE); p(X + 1, 31, 64, 54, [44, 46, 62]); for (var a = 0; a < 4; a++) { p(X + 4, 35 + a * 12, 56, 9, [26, 28, 40]); p(X + 6, 37 + a * 12, 14, 5, [70, 74, 92]); for (var b = 0; b < 6; b++) p(X + 24 + b * 5, 38 + a * 12, 3, 3, [90, 94, 116]); } });
    }, live: function (t, w) {
      var m = w >> 1, on = t > 500, i; r(m - 34, 6, 68, 18, LINE); r(m - 32, 8, 64, 14, on ? [226, 40, 36] : [84, 24, 26]); if (on) { r(m - 32, 8, 64, 2, [255, 140, 120]); r(m - 44, 0, 88, 30, 'rgba(255,60,50,.08)'); } [0.05, 0.79].forEach(function (z) { var X = Math.round(w * z); for (var a = 0; a < 4; a++) for (var b = 0; b < 6; b++) if (hash(Math.floor(t / 180) + a * 6 + b + z * 50) < 0.5) r(X + 24 + b * 5, 38 + a * 12, 3, 3, b > 4 ? [255, 80, 70] : b > 3 ? [255, 214, 90] : [96, 230, 130]); });
      return {x: m * B.u, y: 15.5 * B.u, on: on};
    }},
    morning: {paint: function (p, w, f) {
      bands(p, 0, 0, w, f, [[250, 236, 214], [244, 220, 190], [236, 206, 172]]); var L = Math.round(w * 0.14), sw = Math.round(w * 0.72); p(L - 4, 6, sw + 8, f - 34, [252, 250, 244]); p(L - 4, 6, 1, f - 34, W3); bands(p, L, 10, sw, f - 44, [[92, 146, 214], [250, 176, 140], [255, 224, 150]]); disc(p, Math.round(w * 0.6), 58, 15, [255, 236, 160]); disc(p, Math.round(w * 0.6), 58, 12, [255, 250, 214]); city(p, L, 44, sw, f - 78, false, 5); [1, 2, 3].forEach(function (i) { p(L + Math.round(sw * i / 4) - 1, 10, 4, f - 44, [252, 250, 244]); p(L + Math.round(sw * i / 4) + 2, 10, 1, f - 44, [212, 200, 184]); }); p(L, f - 34, sw, 6, [252, 250, 244]); p(L, f - 29, sw, 1, [200, 184, 164]);
      [Math.round(w * 0.065), Math.round(w * 0.935)].forEach(function (x) { for (var i = 0; i < 15; i++) { var a = i / 14 * Math.PI, n; for (n = 4; n < 26; n += 2) p(Math.round(x + Math.cos(a) * n * 0.8), Math.round(f - 42 - Math.sin(a) * n - n * 0.35), 3, 3, shade([66, 144, 84], (hash(i) - 0.5) * 0.5)); } p(x - 9, f - 40, 19, 18, [226, 122, 72]); p(x - 9, f - 40, 19, 3, [246, 160, 110]); p(x + 6, f - 40, 4, 18, [180, 90, 54]); p(x - 7, f - 22, 15, 22, [150, 104, 66]); });
    }, live: function (t, w, f) { for (var i = 0; i < 4; i++) { var x = Math.round(w * 0.14 + (t / 90 + i * 87) % (w * 0.72)); if (x > w * 0.14 && x < w * 0.84) { r(x, 24 + i * 7, 12, 3, 'rgba(255,255,255,.55)'); r(x + 3, 22 + i * 7, 6, 2, 'rgba(255,255,255,.55)'); } } var b = Math.round(w * 0.14 + (t / 34) % (w * 0.7)); r(b, 34 + Math.round(Math.sin(t / 300) * 2), 3, 1, [70, 60, 90]); }},
    late: {paint: function (p, w, f) {
      bands(p, 0, 0, w, f, [[14, 12, 44], [44, 28, 88], [96, 48, 116]]); for (var i = 0; i < 60; i++) p(Math.floor(hash(i) * w), Math.floor(hash(i + 90) * 50), 1, 1, i % 4 ? [170, 170, 220] : W3); disc(p, Math.round(w * 0.2), 24, 10, [250, 240, 206]); disc(p, Math.round(w * 0.2) + 4, 21, 9, [30, 22, 66]); city(p, 0, f - 100, w, 84, true, 31); p(0, f - 18, w, 18, [40, 26, 58]); p(0, f - 18, w, 1, [220, 180, 96]); // the bridge
      for (i = 0; i < w; i += 2) { var y = f - 34 - Math.round(Math.pow(((i % 150) - 75) / 75, 2) * 34); p(i, y, 2, 1, [150, 130, 190]); if (i % 10 === 0) p(i, y, 1, f - 22 - y, [96, 80, 140]); } p(0, f - 24, w, 3, [70, 56, 110]);
      [0, 1].forEach(function (s) { for (var a = 0; a < 44; a++) { var X = s ? w - 1 - a : a, c = shade([128, 26, 58], Math.sin(a * 0.9) * 0.4 - 0.1); p(X, 0, 1, f - (a > 30 ? (a - 30) * 3 : 0), c); } }); for (i = 0; i < w; i++) p(i, 0, 1, 10 + Math.round(Math.abs(Math.sin(i / 17)) * 5), shade([148, 30, 66], Math.sin(i * 0.7) * 0.3)); p(0, 9, w, 1, [232, 200, 112]);
    }, live: function (t, w, f) { for (var i = 0; i < 24; i++) if (hash(i + Math.floor(t / 900)) < 0.4) r(Math.floor(hash(i * 3) * w), f - 92 + Math.floor(hash(i + 7) * 60), 1, 2, [255, 240, 170]); }}
  };
  // A press room wall: the team's logo and the league's over and over.
  function presswall(o, w, f) { return still('press' + w + f + o.c + !!(o.crest && o.crest.img), w, f, function (p, k) { var c = hue(o.c), n = 0; bands(p, 0, 0, w, f, [shade(c, -0.12), shade(c, -0.42)]); for (var y = 8; y < f - 8; y += 27, n++) for (var x = n % 2 * 27 - 8, m = 0; x < w; x += 54, m++) { p(x, y, 44, 21, shade(c, -0.52)); p(x, y, 44, 1, shade(c, 0.12)); var q = P.mark(o.crest && o.crest.img, 32, 17); if ((m + n) % 2 === 0 && q) k.drawImage(q, Math.round(x + 22 - q.width / 2), Math.round(y + 11 - q.height / 2)); else { p(x + 9, y + 6, 26, 9, hue(o.e)); p(x + 11, y + 8, 22, 5, shade(c, -0.52)); p(x + 14, y + 9, 5, 3, hue(o.e)); p(x + 21, y + 9, 9, 1, hue(o.e)); p(x + 21, y + 11, 7, 1, hue(o.e)); } } p(0, 0, w, 4, LINE); }); }
  function floor(p, f, h, w, c) { bands(p, 0, f, w, h - f, [shade(c, 0.05), shade(c, -0.5)]); p(0, f, w, 1, shade(c, 0.5)); }
  // The set as a wide shot, or up close behind one person: bigger, darker, so he stands out. Returns what live() found.
  function set(id, t, close, side) {
    var s = SETS[id], w = B.w, f = Math.round(B.h * 0.74), c = still('set' + id + w + f, w, f, function (p) { s.paint(p, w, f); }), out; A.put(c, 0, 0); out = s.live && s.live(t, w, f); r(0, f, w, B.h - f, [26, 20, 28]);
    if (close) { r(0, 0, w, B.h, id === 'morning' ? 'rgba(80,50,30,.34)' : 'rgba(6,6,18,.5)'); } return {f: f, sign: out};
  }
  function counter(f, c, o) { // the desk across the front
    var w = B.w, L = o && o.l != null ? o.l : Math.round(w * 0.05), W = o && o.w || w - L * 2, a = hue(c); A.bands(L - 6, f, W + 12, 9, [[150, 98, 60], [88, 54, 32]]); r(L - 6, f, W + 12, 1, [214, 166, 114]); r(L - 6, f + 9, W + 12, 3, [232, 200, 112]); r(L - 6, f + 11, W + 12, 1, [138, 98, 36]); A.bands(L - 2, f + 12, W + 4, B.h - f, [shade(a, -0.3), shade(a, -0.72)]); for (var x = L + 6; x < L + W; x += 26) r(x, f + 14, 1, B.h - f, 'rgba(255,255,255,.07)'); return f;
  }
  // The other person in a box of his own, like they do on TV. paint(f) draws what is behind him. name goes under it.
  function box(o, at, t, on, paint, name, wild) {
    var w = 104, y = Math.round(28 / B.u), h = Math.min(84, Math.floor((S.H - 110) / B.u) - y), x = Math.round(B.w * at - w / 2), hop = wild ? Math.round(Math.abs(Math.sin(t / 90)) * 3) : 0; A.panel(x, y, w, h, [20, 20, 40]); A.clip(x, y, w, h, function () { paint(x, y, w, h); person(o, x + w / 2, y + h + 4 - hop, t, on || wild, 1); }); r(x, y + h - 1, w, 1, [232, 200, 112]);
    return function () { bar((x - 1) * B.u, (y + h + 2) * B.u, (w + 2) * B.u, 13); S.word(name, (x + w / 2) * B.u, (y + h + 2) * B.u + 6.7, 7.5, '#fff', 'center', w * B.u - 8); };
  }
  // You, dressed for it: your face, your team's color and logo.
  function self(x, kind, o) {
    var C = root.RBC27Career, color = '#24407a', logo = null, name = x.s && x.s.lname || 'Hill', M = root.RBC27TeamMenus, k, face = null;
    try { if (x.pro && x.pro.club >= 0) { color = '#' + S.club(x.pro.club).primary; logo = S.crest(x.pro.club, true); } else if (!x.setup && (k = M && M.colorFor && M.colorFor(S.num(x.m.gmlmyteam_id)))) { color = '#' + k.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); logo = S.crest(S.num(x.m.gmlmyteam_id)); } } catch (_) {}
    try { face = S.face({map: !x.setup && C.exists(x.p) ? x.p : S.stranger((x.s.fname || 'A') + ' ' + name, x.s.skin), pos: x.pos, state: x.s, shirt: color, helmet: color}); } catch (_) {}
    var tone = S.css(S.floor(color)); return me(face, Object.assign({id: 'self' + kind + color, kind: kind, color: kind === 'suit' ? S.css(mix(S.rgb(color), [24, 26, 40], 0.62)) : tone, tie: color, trim: '#f4f4f8', crest: logo, team: tone}, o));
  }
  // Things on the desk, by show.
  function props(id, f, t) {
    var w = B.w, m = w >> 1, i; function mug(x, c) { r(x, f - 10, 9, 11, [246, 246, 250]); r(x + 7, f - 10, 2, 11, [200, 202, 214]); r(x + 9, f - 8, 3, 1, [246, 246, 250]); r(x + 11, f - 7, 1, 4, [246, 246, 250]); r(x + 9, f - 3, 3, 1, [246, 246, 250]); r(x + 1, f - 6, 5, 3, hue(c)); for (var j = 0; j < 4; j++) { var u = (t / 60 + j * 9) % 30; r(x + 4 + Math.round(Math.sin(u / 4 + j) * 1.5), f - 12 - u * 0.5, 1, 1, 'rgba(255,255,255,' + (0.4 - u / 80) + ')'); } }
    if (id === 'pizza') { r(m - 34, f - 5, 66, 7, [214, 190, 150]); r(m - 34, f - 5, 66, 1, [246, 228, 194]); for (i = 0; i < 26; i++) r(m - 34 + Math.round(i * 0.3), f - 6 - i, 66 - Math.round(i * 0.6), 1, i % 9 === 8 ? [206, 60, 50] : [226, 204, 164]); r(m - 26, f - 9, 50, 4, [206, 140, 62]); r(m - 24, f - 10, 46, 3, [250, 206, 100]); for (i = 0; i < 7; i++) r(m - 20 + i * 6, f - 10 + i % 2, 3, 2, [200, 56, 44]); r(m + 48, f - 15, 10, 16, [206, 50, 50]); r(m + 48, f - 15, 3, 16, [240, 110, 100]); r(m + 47, f - 17, 12, 2, W3); r(m + 54, f - 23, 1, 7, [250, 250, 252]); }
    else if (id === 'late' || id === 'morning') { mug(m - 26, id === 'late' ? '#5b3fa8' : '#d88a35'); mug(m + 18, id === 'late' ? '#5b3fa8' : '#d88a35'); if (id === 'morning') { r(m - 5, f - 12, 11, 13, [120, 170, 206]); [[-8, -20, [255, 120, 130]], [0, -25, [255, 214, 96]], [7, -20, [250, 250, 252]], [-3, -17, [255, 160, 90]], [4, -16, [255, 120, 130]]].forEach(function (d) { r(m + d[0], f + d[1] + 5, 1, 6, [70, 130, 80]); r(m + d[0] - 2, f + d[1], 5, 5, d[2]); r(m + d[0], f + d[1] + 2, 1, 1, [150, 90, 30]); }); } else { r(m - 4, f - 6, 10, 6, [246, 240, 220]); r(m - 3, f - 7, 10, 1, W3); r(m - 2, f - 4, 6, 1, [150, 140, 170]); } }
    else if (id === 'hot') { r(m - 46, f - 8, 92, 9, [40, 42, 56]); r(m - 46, f - 8, 92, 1, [120, 124, 146]); for (i = 0; i < 11; i++) { r(m - 42 + i * 8, f - 6, 1, 6, [16, 16, 24]); r(m - 43 + i * 8, f - 6 + Math.round((Math.sin(t / 700 + i * 1.7) + 1) * 2), 3, 2, [226, 228, 238]); } for (i = 0; i < 4; i++) r(m + 52 + i * 7, f - 6, 5, 5, Math.floor(t / 260 + i) % 2 ? [255, 90, 70] : [90, 34, 34]); }
    else { r(m - 16, f - 4, 32, 5, [246, 244, 234]); r(m - 13, f - 3, 22, 1, [130, 134, 160]); r(m - 13, f - 1, 16, 1, [130, 134, 160]); if (id === 'prep') { r(m + 24, f - 6, 8, 6, [226, 190, 70]); r(m + 31, f - 8, 3, 3, [226, 190, 70]); r(m + 26, f - 4, 2, 2, [90, 70, 20]); } else { r(m + 24, f - 9, 18, 10, [34, 36, 50]); r(m + 26, f - 7, 14, 6, [120, 180, 220]); } }
  }
  // Heads of people watching, dark against the light. up: hands in the air.
  function heads(t, up, tone) { var w = B.w, h = B.h, n = Math.ceil(w / 26) + 1, i, c = tone || [12, 9, 20]; for (i = 0; i < n; i++) { var x = i * 26 - 6 + hash(i) * 8, y = h - 13 - Math.round(hash(i + 9) * 5) - (up ? Math.round(Math.abs(Math.sin(t / 170 + i)) * 4) : Math.round(Math.max(0, Math.sin(t / 900 + i * 2)) * 1)); r(x + 3, y, 10, 1, shade(c, 0.35)); r(x + 2, y + 1, 12, 12, c); r(x + 1, y + 3, 14, 8, c); r(x - 4, y + 11, 24, 14, c); if (up && i % 2) { r(x - 5, y - 8, 4, 22, c); r(x + 17, y - 6, 4, 20, c); } } }
  function flash(t, n, seed) { for (var i = 0; i < n; i++) { var beat = Math.floor(t / 110) + i * 17, on = hash(beat + seed) < 0.1; if (!on) continue; var x = Math.round(hash(i + 5) * B.w), y = B.h - 14 - Math.round(hash(i + 31) * 12); r(x - 7, y, 15, 1, W3); r(x, y - 7, 1, 15, W3); r(x - 3, y - 3, 7, 7, [255, 255, 255]); r(x - 12, y - 12, 25, 25, 'rgba(255,255,255,.14)'); } }

  // ---- Draft night --------------------------------------------------------------------------------------------------------
  // The big stage: a wall of screens, beams, fans down front. shield/crest go on the screen. Returns the floor and the screen.
  function theater(o, t, wild) {
    var w = B.w, h = B.h, f = Math.round(h * 0.7), L = Math.round(w * 0.2), sw = w - L * 2, i, y, c = hue(o.c || '#1d3f8a');
    A.put(still('theater' + w + h + (o.c || ''), w, h, function (p) {
      bands(p, 0, 0, w, f, [[8, 10, 26], shade(c, -0.55), shade(c, -0.74)]); for (i = 0; i < 9; i++) { var X = Math.round(i * w / 8) - 14; p(X, 0, 28, f, 'rgba(255,255,255,.025)'); p(X, 0, 1, f, 'rgba(0,0,0,.4)'); }
      [0, 1].forEach(function (s) { var X = s ? w - L + 6 : 4; for (var a = 0; a < 4; a++) { var hh = f - 34 - a * 3, x = s ? X + a * Math.round((L - 14) / 4) : X + (3 - a) * Math.round((L - 14) / 4), ww = Math.round((L - 14) / 4) - 3; p(x, 24 + a * 3, ww, hh, shade(c, -0.2 - a * 0.1)); p(x, 24 + a * 3, ww, 1, shade(c, 0.5)); p(x, 24 + a * 3, 1, hh, shade(c, 0.2)); } });
      p(L - 5, 10, sw + 10, f - 30, [96, 102, 130]); p(L - 4, 11, sw + 8, f - 32, LINE); p(L, 15, sw, f - 40, shade(c, -0.62)); bands(p, 0, f, w, h - f, [[74, 84, 132], [22, 24, 48]]); p(0, f, w, 2, [210, 222, 255]); p(0, f + 2, w, 1, [20, 22, 44]); for (i = 0; i < 5; i++) p(0, f + 8 + i * 9, w, 1, 'rgba(255,255,255,.05)'); p(Math.round(w * 0.3), f - 6, Math.round(w * 0.4), 6, [54, 62, 104]); p(Math.round(w * 0.3), f - 6, Math.round(w * 0.4), 1, [190, 204, 250]);
    }), 0, 0);
    for (y = 15; y < f - 25; y += 3) r(L, y, sw, 1, 'rgba(255,255,255,.025)'); var s = Math.round(t / 26) % 40; A.clip(L, 15, sw, f - 40, function () { for (var a = -3; a < sw / 40 + 2; a++) for (var b = 0; b < 12; b++) r(L + a * 40 + s + b * 4, 15 + b * (f - 40) / 12, 14, (f - 40) / 12 + 1, S.css(shade(c, 0.2), 0.2)); });
    [0.08, 0.3, 0.7, 0.92].forEach(function (z, n) { var lean = Math.sin(t / 1200 + n * 1.6) * 34; for (var j = 0; j < f; j++) { var ww = 2 + j * 0.1; r(Math.round(w * z + lean * j / f - ww), j, Math.round(ww * 2), 1, 'rgba(210,224,255,' + 0.075 * (1 - j / f * 0.6) + ')'); } }); A.truss(t); return {f: f, x: L, y: 15, w: sw, h: f - 40};
  }
  function fans(o, t, wild) { A.crowd(t, B.h + 18, 2, o.c, o.e || '#ffffff', o.c2 || '#7a1c34', o.e2 || '#ffe08a', 0.5, wild); }
  // The green room: white tables, lamps, other families behind yours.
  function greenroom(t) {
    var w = B.w, h = B.h, f = Math.round(h * 0.76); A.put(still('green' + w + h, w, h, function (p) {
      bands(p, 0, 0, w, f, [[16, 30, 42], [26, 66, 66], [20, 48, 54]]); var i; for (i = 0; i < w; i += 12) { p(i, 0, 6, f, shade([24, 62, 64], Math.sin(i) * 0.12)); p(i, 0, 1, f, 'rgba(0,0,0,.25)'); }
      [0.14, 0.5, 0.86].forEach(function (z) { var x = Math.round(w * z); p(x - 26, 14, 52, 30, LINE); p(x - 24, 16, 48, 26, [28, 62, 138]); p(x - 24, 16, 48, 1, [140, 180, 255]); p(x - 5, 21, 10, 12, [236, 240, 250]); p(x - 4, 22, 8, 5, [40, 74, 160]); p(x - 4, 28, 8, 5, [200, 44, 52]); p(x - 14, 37, 28, 2, [236, 240, 250]); });
      for (i = 0; i < 9; i++) { var X = Math.round(w * (0.03 + i * 0.118)), sk = [[141, 85, 54], [226, 174, 134], [92, 58, 40]][i % 3], c = [[40, 44, 64], [120, 50, 60], [60, 90, 130], [200, 196, 206]][i % 4]; p(X, f - 44, 8, 9, sk); p(X, f - 46, 8, 4, [30, 22, 20]); p(X - 4, f - 35, 16, 16, c); } p(0, f - 26, w, 3, [214, 212, 204]); p(0, f - 23, w, 12, [168, 166, 160]); for (i = 14; i < w; i += 58) { p(i, f - 36, 4, 10, [255, 220, 130]); p(i - 3, f - 41, 10, 6, [255, 240, 190]); }
      bands(p, 0, f - 11, w, h - f + 11, [[42, 34, 48], [18, 14, 26]]);
    }), 0, 0); return f;
  }
  // Home: the couch, the TV, balloons and a banner. tv: a crest or nothing.
  function livingroom(t, plain) { // plain: an ordinary night, no balloons
    var w = B.w, h = B.h, f = Math.round(h * 0.76); A.put(still('home' + w + h, w, h, function (p) {
      bands(p, 0, 0, w, f, [[182, 134, 96], [206, 160, 116], [176, 128, 92]]); for (var i = 0; i < w; i += 22) { p(i, 0, 1, f, 'rgba(120,70,40,.25)'); p(i + 10, 0, 2, f, 'rgba(255,240,210,.06)'); } p(0, f - 12, w, 12, [240, 230, 212]); p(0, f - 12, w, 1, W3); p(0, f - 2, w, 2, [180, 160, 134]);
      frame(p, Math.round(w * 0.05), 40, 22, 26, [120, 166, 200]); p(Math.round(w * 0.05) + 6, 50, 5, 14, [150, 40, 44]); p(Math.round(w * 0.05) + 13, 54, 4, 10, [240, 214, 120]); frame(p, Math.round(w * 0.05) + 32, 50, 16, 14, [226, 200, 160]); p(Math.round(w * 0.05) + 38, 54, 5, 5, [92, 58, 40]);
      bands(p, 0, f, w, h - f, [[128, 84, 54], [70, 42, 30]]); for (i = 0; i < 8; i++) p(0, f + 4 + i * 7, w, 1, 'rgba(0,0,0,.18)'); p(8, f + 10, Math.round(w * 0.44), 14, [150, 50, 52]); p(8, f + 10, Math.round(w * 0.44), 1, [214, 170, 90]); p(8, f + 23, Math.round(w * 0.44), 1, [214, 170, 90]); // the rug
      var L = 14, W = Math.round(w * 0.42); p(L, f - 46, W, 44, [62, 88, 116]); p(L, f - 46, W, 3, [104, 136, 168]); p(L + (W >> 1), f - 43, 1, 34, [40, 58, 80]); p(L - 8, f - 32, 12, 38, [74, 102, 132]); p(L + W - 4, f - 32, 12, 38, [50, 72, 98]); p(L - 8, f - 32, 12, 2, [120, 152, 184]); p(L + W - 4, f - 32, 12, 2, [104, 136, 168]);
    }), 0, 0);
    if (plain) return f; [[0.012, [214, 60, 60]], [0.45, [250, 204, 84]], [0.475, [70, 120, 200]]].forEach(function (b, i) { var x = Math.round(w * b[0]) + 8, y = Math.round(34 + i * 6 + Math.sin(t / 800 + i) * 3); for (var j = 0; j < 40; j++) r(x + Math.round(Math.sin(j / 7 + t / 600) * 1.5), y + 8 + j, 1, 1, 'rgba(255,255,255,.5)'); for (j = -8; j <= 8; j++) { var ww = Math.round(Math.sqrt(64 - j * j) * 0.85); r(x - ww, y + j, ww * 2 + 1, 1, b[1]); } r(x - 3, y - 5, 2, 3, shade(b[1], 0.55)); }); return f;
  }
  // Where the picks get made: a board of names, phones, people on their feet when it goes in.
  function warroom(o, t, wild) {
    var w = B.w, h = B.h, f = Math.round(h * 0.76), c = hue(o.c); A.put(still('war' + w + h + o.c + !!(o.crest && o.crest.img), w, h, function (p, k) {
      bands(p, 0, 0, w, f, [shade(c, -0.62), shade(c, -0.35)]); p(6, 8, w - 12, f - 54, [226, 228, 236]); p(6, 8, w - 12, 9, c); for (var a = 0; a < 12; a++) for (var b = 0; b < 8; b++) { var x = 10 + a * Math.round((w - 20) / 12), y = 20 + b * 9; if (y > f - 56) continue; var gone = hash(a * 9 + b) < 0.4; p(x, y, Math.round((w - 20) / 12) - 3, 7, gone ? [186, 190, 204] : [[255, 246, 200], [206, 230, 255], [255, 216, 206]][a % 3]); p(x + 2, y + 3, 12 + Math.floor(hash(a + b * 5) * 10), 1, [90, 94, 116]); } var m = P.mark(o.crest && o.crest.img, 54, 40); if (m) { var X0 = Math.round(w * 0.915); p(X0 - 33, 24, 66, 48, LINE); p(X0 - 32, 25, 64, 46, shade(c, -0.5)); k.drawImage(m, Math.round(X0 - m.width / 2), Math.round(48 - m.height / 2)); } bands(p, 0, f, w, h - f, [[60, 50, 60], [24, 20, 30]]);
    }), 0, 0);
    if (wild) A.crowd(t, f + 14, 1, o.c, o.e || '#ffffff', '#e8e8f0', o.c, 0.4, true); return f;
  }

  // ---- Clips --------------------------------------------------------------------------------------------------------------
  var files = {}, playing = [];
  function ctx() { var c = root.g_WebAudioContext; try { return c && c.state === 'running' && S.num(root.ds_map_find_value(root.RBC27.master().gmlmap_options, 'op_soundfx')) > 0 ? c : null; } catch (_) { return null; } }
  function load(n) { var c = root.g_WebAudioContext; if (!c || !root.fetch) return Promise.reject(new Error('no audio')); return files[n] || (files[n] = root.fetch('html5game/sound/rl27/show/' + n + '.mp3').then(function (q) { if (!q.ok) throw new Error(n + ' ' + q.status); return q.arrayBuffer(); }).then(function (b) { return c.decodeAudioData(b); }).catch(function (e) { delete files[n]; throw e; })); }
  function ready(list) { list.forEach(function (n) { load(n).catch(function () {}); }); }
  // Says it and hands back {on()}: is he still talking? Without sound a mouth moves for as long as the words take to read.
  function say(n, text, late, vol) {
    var from = root.performance.now() + (late || 0), until = from + Math.max(600, String(text || '').length * 46), dead = false, c = ctx(), o = {on: function () { var t = root.performance.now(); return !dead && t >= from && t < until; }, stop: function () { dead = true; try { if (o.src) o.src.stop(); } catch (_) {} }}; playing.push(o);
    if (c && n) load(n).then(function (b) { if (dead) return; var wait = Math.max(0, from - root.performance.now()), s = c.createBufferSource(), g = c.createGain(), V = root.RL27Voice; s.buffer = b; g.gain.value = vol || 1; s.connect(g); g.connect(V && V.bus ? V.bus(c) : c.destination); s.start(c.currentTime + wait / 1000); o.src = s; from = root.performance.now() + wait; until = from + b.duration * 1000 - 60; }).catch(function () {}); return o;
  }
  function quiet() { playing.forEach(function (o) { o.stop(); }); playing = []; }
  // Rows of a caption under the picture. Text comes in as it is said.
  function caption(t, who, text, y, tone, wide) { var g = S.g, w = wide || 440, x = (S.W - w) / 2, h = 40, n = Math.floor(t / 22); bar(x, y, w, h, 'rgba(12,13,32,.96)'); g.fillStyle = tone || '#ffe08a'; g.fillRect(x + 1.5, y + 1.5, 4, h - 3); S.word(who, x + 13, y + 9.5, 7.5, tone || '#ffe08a'); var px = text.length > 92 ? 7.4 : text.length > 62 ? 8.2 : 9.2; S.wrap(text.slice(0, n), x + 13, y + (text.length > 46 ? 20.5 : 24), px, '#fff', w - 26, 10.5); }
  root.RL27ShowsArt = {box: box, self: self, me: me, person: person, gesture: gesture, mic: mic, set: set, counter: counter, props: props, heads: heads, flash: flash, presswall: presswall, theater: theater, fans: fans, greenroom: greenroom, livingroom: livingroom, warroom: warroom, floor: floor, still: still, bar: bar, caption: caption, say: say, ready: ready, quiet: quiet, hash: hash, forget: function () { kept = {}; quiet(); }, SETS: SETS};
})(typeof window !== 'undefined' ? window : globalThis);
