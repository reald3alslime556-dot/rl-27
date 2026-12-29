/*
 * RL 27: bowl and title game fields.
 *
 * The finished bowl fields of the original game are not in this copy, so each
 * one is painted here on the plain turf: its own turf color, midfield picture
 * and name, marks at the 25 yard lines and end zones. field switcher
 * (pa2d6...js) asks has(file) and tile(base, file, geometry, logos).
 *
 * End zones: 'team' leaves the two marker colors that the switcher turns into
 * the two teams' colors before it stamps their names. 'bowl' is the bowl's own.
 * The pictures are plain drawings (a peach, a cactus), not the bowls' logos.
 * Your own logo: html5game/logos/bowls/rose-bowl.png (the name in small letters
 * with dashes) replaces the drawing at midfield. A whole 1300x237 field goes in
 * html5game/fields/custom, named in its list.txt.
 */
(function (root) {
  'use strict';
  var W = 1300, H = 237, HOME = 'rgb(23,200,35)', AWAY = 'rgb(186,7,170)', MID = 651, CY = 117;
  var white = '#ffffff', ink = '#14141f', gold = '#e8b923', leaf = '#2f8f3a';

  // ---- Little pictures, about 60 x 60 around 0,0 -----------------------------------------------
  function oval(g, x, y, rx, ry, c, turn) { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, turn || 0, 0, 7); g.fill(); }
  function poly(g, c, p) { g.fillStyle = c; g.beginPath(); for (var i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.closePath(); g.fill(); }
  function line(g, c, w, p) { g.strokeStyle = c; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.beginPath(); for (var i = 0; i < p.length; i += 2) g.lineTo(p[i], p[i + 1]); g.stroke(); }
  function box(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  function rays(g, n, a, b, r, c) { for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2, s = Math.PI / n * 0.7; poly(g, c, [Math.cos(t - s) * a, Math.sin(t - s) * a, Math.cos(t) * b, Math.sin(t) * b, Math.cos(t + s) * a, Math.sin(t + s) * a]); } oval(g, 0, 0, r, r, c); }
  function star(g, x, y, r, c) { var p = []; for (var i = 0; i < 10; i++) { var t = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.42 : r; p.push(x + Math.cos(t) * q, y + Math.sin(t) * q); } poly(g, c, p); }
  function petals(g, n, r, size, c, c2) { for (var i = 0; i < n; i++) { var t = i / n * Math.PI * 2 - Math.PI / 2; oval(g, Math.cos(t) * r, Math.sin(t) * r, size, size * 0.62, i % 2 && c2 ? c2 : c, t); } }
  var ART = {
    rose: function (g) { line(g, leaf, 4, [0, 8, 2, 30]); oval(g, 12, 21, 10, 5, leaf, -0.5); oval(g, -9, 24, 9, 5, leaf, 0.5); oval(g, 0, -6, 21, 20, '#c8102e'); [[0, -6, 15, '#e8455c'], [1, -7, 10, '#a30d25'], [0, -8, 5, '#e8455c']].forEach(function (q) { g.strokeStyle = q[3]; g.lineWidth = 3; g.beginPath(); g.arc(q[0], q[1], q[2], 0.6, 5.2); g.stroke(); }); },
    sugar: function (g) { [[-14, 6], [6, 6], [-4, -12]].forEach(function (q) { box(g, '#c9d2e0', q[0] - 1, q[1] - 1, 20, 20); box(g, white, q[0], q[1], 14, 14); box(g, '#e6ebf3', q[0] + 14, q[1] + 3, 4, 14); }); },
    peach: function (g) { oval(g, -7, 4, 20, 22, '#f58a5b'); oval(g, 8, 4, 19, 22, '#ffb07c'); line(g, '#d9643a', 2, [0, -16, -3, 0, 1, 20]); oval(g, 12, -21, 13, 6, leaf, -0.4); line(g, '#6b4226', 4, [0, -16, 1, -26]); },
    orange: function (g) { oval(g, 0, 4, 24, 23, '#f47321'); oval(g, -8, -4, 7, 5, '#ffa45c', -0.6); oval(g, 11, -20, 13, 6, leaf, -0.4); line(g, '#6b4226', 4, [0, -17, 0, -25]); },
    citrus: function (g) { oval(g, 0, 0, 27, 27, '#f47321'); oval(g, 0, 0, 23, 23, '#fff3c4'); for (var i = 0; i < 8; i++) { var t = i * Math.PI / 4 + 0.39; oval(g, Math.cos(t) * 13, Math.sin(t) * 13, 8.5, 5, '#ffa52e', t); } },
    sun: function (g) { rays(g, 12, 16, 31, 18, '#ffb81c'); oval(g, 0, 0, 14, 14, '#f05a28'); },
    cotton: function (g) { line(g, '#7a5230', 4, [0, 10, 0, 30]); [[-11, -8], [11, -8], [-9, 9], [9, 9], [0, -1]].forEach(function (q) { oval(g, q[0], q[1], 13, 12, white); }); line(g, '#cfd6e2', 2, [-2, -14, 0, 4, 1, 16]); oval(g, -14, 19, 10, 4, '#7a5230', 0.5); oval(g, 14, 19, 10, 4, '#7a5230', -0.5); },
    football: function (g, r) { oval(g, 0, 0, 31, 19, r.c2 || gold); oval(g, 0, 0, 27, 15, r.ball || '#7a4a24'); line(g, white, 3, [-10, 0, 10, 0]); [-8, 0, 8].forEach(function (x) { line(g, white, 2, [x, -4, x, 4]); }); },
    mission: function (g) { box(g, '#d9c39a', -28, -4, 56, 30); poly(g, '#d9c39a', [-13, -4, -13, -12, -8, -19, 0, -24, 8, -19, 13, -12, 13, -4]); box(g, '#5a4026', -6, 8, 12, 18); [-20, 20].forEach(function (x) { box(g, '#5a4026', x - 3, 4, 6, 8); }); box(g, '#5a4026', -3, -12, 6, 6); },
    ship: function (g) { poly(g, '#7a4a24', [-28, 12, 28, 12, 19, 27, -19, 27]); line(g, '#4a2c14', 3, [0, 12, 0, -28]); poly(g, white, [-2, -22, -22, 6, -2, 6]); poly(g, '#e6ebf3', [3, -26, 23, 6, 3, 6]); poly(g, '#c8102e', [0, -30, 13, -26, 0, -22]); },
    anchor: function (g, r) { var c = r.c2 || gold; line(g, c, 6, [0, -16, 0, 24]); line(g, c, 5, [-12, -8, 12, -8]); g.strokeStyle = c; g.lineWidth = 5; g.beginPath(); g.arc(0, -21, 5, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 3, 21, 0.25, 2.9); g.stroke(); },
    wreath: function (g) { for (var i = 0; i < 14; i++) { var t = i / 14 * 6.283; oval(g, Math.cos(t) * 20, Math.sin(t) * 20, 9, 6, i % 2 ? '#2f8f3a' : '#1f6b2a', t + 0.6); } [0.4, 1.9, 3.5, 5].forEach(function (t) { oval(g, Math.cos(t) * 20, Math.sin(t) * 20, 3, 3, '#e0263c'); }); poly(g, '#e0263c', [0, 20, -13, 13, -13, 28]); poly(g, '#e0263c', [0, 20, 13, 13, 13, 28]); },
    star: function (g, r) { star(g, 0, 2, 31, r.c2 || white); star(g, 0, 2, 23, r.pic || r.c1); },
    dice: function (g) { g.save(); g.rotate(-0.25); box(g, white, -28, -12, 27, 27); [[-22, -6], [-7, -6], [-14.5, 1.5], [-22, 9], [-7, 9]].forEach(function (q) { oval(g, q[0], q[1], 2.8, 2.8, '#c8102e'); }); g.restore(); g.save(); g.rotate(0.3); box(g, '#c8102e', 3, -13, 26, 26); [[9, -7], [16, 0], [23, 7]].forEach(function (q) { oval(g, q[0], q[1], 2.8, 2.8, white); }); g.restore(); },
    gator: function (g) { var c = '#3aa655', d = '#1c6b35'; poly(g, d, [2, 8, -30, 20, -33, 14, -4, 1, 24, 2, 28, 20, 12, 22]); poly(g, '#a3233a', [-28, 13, -26, 2, 4, 2, 4, 8]); poly(g, c, [-34, 1, -34, -6, -28, -9, -12, -7, 2, -11, 6, -19, 15, -19, 19, -11, 30, -5, 32, 14, 20, 10, 6, 3]);
      for (var x = -31; x < 2; x += 7) poly(g, white, [x, 1, x + 6, 1, x + 3, 7]); for (x = -24; x < 0; x += 8) poly(g, white, [x, 14 - (x + 24) / 3.4, x + 5, 12 - (x + 24) / 3.4, x + 2, 7 - (x + 24) / 3.4]); oval(g, 10, -13, 4.5, 4.5, '#ffd23f'); box(g, ink, 9, -17, 2, 8); oval(g, -29, -7, 2, 1.6, d); [18, 25].forEach(function (q) { oval(g, q, -2, 2.5, 2, d); }); },
    jar: function (g) { box(g, '#ffd23f', -14, -29, 28, 9); box(g, '#fffbe6', -18, -20, 36, 48); box(g, '#c8102e', -18, -6, 36, 20); box(g, '#ffd23f', -18, -8, 36, 3); box(g, '#ffd23f', -18, 13, 36, 3); star(g, 0, 4, 8, white); },
    guitar: function (g) { g.save(); g.rotate(0.6); box(g, '#5a3418', -3, -34, 6, 34); box(g, '#3a2010', -5, -39, 10, 9); oval(g, 0, 3, 12, 11, '#d98a2b'); oval(g, 0, 18, 16, 14, '#d98a2b'); oval(g, 0, 9, 5, 5, '#3a2010'); box(g, '#3a2010', -7, 21, 14, 3); g.restore(); },
    stripes: function (g) { oval(g, 0, 0, 29, 29, white); g.save(); g.beginPath(); g.arc(0, 0, 26, 0, 7); g.clip(); for (var x = -26; x < 27; x += 7) box(g, '#0c2340', x, -30, 2, 60); g.restore(); oval(g, 0, 0, 20, 12, '#7a4a24', -0.4); line(g, white, 2, [-6, 3, 6, -3]); },
    bell: function (g, r) { var c = r.pic || gold; poly(g, c, [-9, -20, 9, -20, 14, 8, 23, 19, -23, 19, -14, 8]); box(g, '#5a3418', -14, -27, 28, 7); oval(g, 0, 23, 5, 5, '#5a3418'); line(g, '#7a5a10', 2, [5, 18, 2, 8, 6, -2]); },
    shield: function (g, r) { poly(g, white, [-25, -26, 25, -26, 25, 4, 0, 30, -25, 4]); poly(g, r.pic || '#c8102e', [-21, -10, 21, -10, 21, 3, 0, 25, -21, 3]); poly(g, r.pic2 || '#1d3f8a', [-21, -22, 21, -22, 21, -10, -21, -10]); [-13, 0, 13].forEach(function (x) { star(g, x, -16, 5, white); }); [-10, 0, 10].forEach(function (x) { box(g, white, x - 2, -9, 4, Math.abs(x) ? 20 : 30); }); },
    ribbon: function (g) { var c = '#ff6fa5'; line(g, c, 9, [-15, 27, 8, -14]); line(g, '#d94c82', 9, [15, 27, -8, -14]); g.strokeStyle = c; g.lineWidth = 9; g.beginPath(); g.arc(0, -17, 9, 2.7, 6.8); g.stroke(); },
    cactus: function (g, r) { oval(g, 0, 0, 28, 28, r.pic || '#ffb347'); box(g, r.pic2 || '#e07a3a', -26, 14, 52, 5); line(g, '#1f7a43', 11, [0, -20, 0, 20]); line(g, '#1f7a43', 7, [-15, -8, -15, 3, 0, 5]); line(g, '#1f7a43', 7, [15, -13, 15, -2, 0, 0]); },
    chevron: function (g) { star(g, 0, -15, 15, gold); [2, 12, 22].forEach(function (y) { line(g, gold, 5, [-20, y + 6, 0, y - 4, 20, y + 6]); }); },
    wings: function (g) { [[-1, 1], [1, 1]].forEach(function (s) { [0, 1, 2].forEach(function (i) { poly(g, i % 2 ? '#c9d2e0' : white, [0, -6 + i * 7, s[0] * (36 - i * 8), -14 + i * 9, s[0] * (30 - i * 8), -3 + i * 8, 0, 4 + i * 7]); }); }); star(g, 0, 0, 17, '#c8102e'); star(g, 0, 0, 10, white); },
    wheel: function (g) { oval(g, 0, 0, 28, 28, '#23232e'); oval(g, 0, 0, 18, 18, '#c9d2e0'); for (var i = 0; i < 5; i++) { var t = i * 1.2566; line(g, '#6b7488', 5, [0, 0, Math.cos(t) * 14, Math.sin(t) * 14]); } oval(g, 0, 0, 5, 5, '#c8102e'); },
    baseball: function (g) { oval(g, 0, 0, 27, 27, white); g.strokeStyle = '#c8102e'; g.lineWidth = 3; g.beginPath(); g.arc(-32, 0, 22, -0.8, 0.8); g.stroke(); g.beginPath(); g.arc(32, 0, 22, 2.34, 3.94); g.stroke(); },
    hibiscus: function (g, r) { petals(g, 5, 15, 15, r.pic || '#ff5a8a', r.pic2); oval(g, 0, 0, 7, 7, '#a3123f'); line(g, '#ffd23f', 4, [0, 0, 13, -14]); },
    palm: function (g) { oval(g, 0, 27, 22, 5, '#f0d595'); line(g, '#8a5a30', 6, [-3, 27, 1, 5, 5, -10]); [[-24, -8, -12, -20], [30, -6, 18, -20], [-15, 8, -8, -9], [24, 8, 16, -8], [-6, -29, 0, -20], [20, -28, 12, -20]].forEach(function (q) { line(g, leaf, 5, [5, -11, q[2], q[3], q[0], q[1]]); }); },
    torch: function (g) { poly(g, '#8a94a8', [-9, 0, 9, 0, 4, 29, -4, 29]); box(g, '#c9d2e0', -13, -4, 26, 6); oval(g, 0, -14, 11, 13, '#f05a28'); poly(g, '#f05a28', [-10, -16, 3, -33, 10, -14]); oval(g, 1, -11, 6, 8, '#ffd23f'); },
    pepper: function (g) { g.strokeStyle = '#c8102e'; g.lineWidth = 14; g.lineCap = 'round'; g.beginPath(); g.arc(12, -8, 22, 1.5, 3); g.stroke(); poly(g, '#c8102e', [10, 7, 28, 21, 9, 21]); line(g, leaf, 6, [-10, -16, -6, -28]); },
    camellia: function (g) { oval(g, -19, 18, 13, 7, leaf, -0.6); oval(g, 19, 18, 13, 7, leaf, 0.6); petals(g, 8, 17, 12, '#ff9ab8', '#ff7ba3'); petals(g, 5, 8, 9, '#ffc2d4'); oval(g, 0, 0, 5, 5, '#ffd23f'); },
    tree: function (g) { box(g, '#7a4a24', -4, 8, 8, 21); [[0, -14, 17], [-13, -2, 14], [13, -2, 14], [0, 0, 15]].forEach(function (q) { oval(g, q[0], q[1], q[2], q[2] * 0.9, leaf); }); oval(g, -6, -14, 6, 4, '#5cc06a'); },
    potato: function (g) { oval(g, 0, 0, 30, 20, '#b5803f', -0.25); oval(g, -6, -6, 15, 7, '#cf9c58', -0.3); [[-14, 3], [6, 8], [15, -4], [0, -2]].forEach(function (q) { oval(g, q[0], q[1], 2.5, 2, '#6b4522'); }); },
    wave: function (g) { oval(g, 0, 0, 29, 29, '#bfeaf0'); oval(g, 13, -12, 7, 7, '#ffd23f'); g.save(); g.beginPath(); g.arc(0, 0, 29, 0, 7); g.clip(); poly(g, '#0d7f8c', [-30, 30, -30, 6, -14, -10, 4, -13, 12, -5, 4, -4, 2, 4, 12, 10, 30, 8, 30, 30]); line(g, white, 3, [-28, 6, -13, -9, 4, -12, 11, -5]); g.restore(); },
    fleur: function (g, r) { var c = r.c2 || gold; oval(g, 0, -10, 8, 19, c); line(g, c, 8, [-5, 8, -12, -8, -22, -9, -23, 2]); line(g, c, 8, [5, 8, 12, -8, 22, -9, 23, 2]); box(g, c, -16, 6, 32, 6); poly(g, c, [-7, 12, 7, 12, 0, 30]); },
    pastry: function (g) { box(g, '#d99a4e', -26, -18, 52, 36); box(g, '#ff7fb0', -21, -13, 42, 26); [[-14, -6, '#ffd23f'], [-2, 4, '#5ad1ff'], [9, -7, white], [15, 5, '#ffd23f'], [-14, 6, white], [2, -8, '#7be07b']].forEach(function (q) { box(g, q[2], q[0], q[1], 5, 3); }); },
    poinsettia: function (g) { petals(g, 6, 16, 14, '#1f7a43'); petals(g, 7, 13, 14, '#d81e3a', '#b5142c'); [[-3, -2], [3, -2], [0, 3]].forEach(function (q) { oval(g, q[0], q[1], 3, 3, '#ffd23f'); }); },
    burst: function (g) { rays(g, 10, 7, 30, 9, '#ffd23f'); g.save(); g.rotate(0.31); rays(g, 10, 5, 22, 7, '#e0263c'); g.restore(); star(g, 0, 0, 9, white); },
    boot: function (g) { poly(g, '#8a4a22', [-12, -28, 9, -28, 9, 6, 26, 14, 27, 23, -12, 23]); box(g, '#5a2c10', -13, 22, 9, 7); box(g, '#5a2c10', 2, 22, 26, 4); star(g, -1, -13, 7, '#ffd23f'); }
  };

  // w: name (lines), art, c1 main color, c2 trim, ends, turf, small: words at the 25s.
  function R(w, art, c1, c2, more) { return Object.assign({w: w, art: art, c1: c1, c2: c2, ends: 'team'}, more); }
  var B = {ends: 'bowl'};
  var FIELDS = {
    'natty.png': R(['NATIONAL', 'CHAMPIONSHIP'], 'football', '#111118', gold, {small: ['TITLE', 'GAME']}),
    'CFPA_National_TITLE.png': R(['NATIONAL', 'CHAMPIONSHIP'], 'football', '#111118', gold),
    'rosebowl.png': R(['ROSE BOWL'], 'rose', '#a30d25', white, {side: true}),
    'sugar.png': R(['SUGAR BOWL'], 'sugar', '#1d3f8a', white), 'peach.png': R(['PEACH BOWL'], 'peach', '#7a1f2b', '#ffb07c'),
    'orange.png': R(['ORANGE BOWL'], 'orange', '#12306b', '#ff8a2b'), 'fiesta.png': R(['FIESTA BOWL'], 'sun', '#7a1f6b', '#ffc83d'),
    'cotton.png': R(['COTTON BOWL'], 'cotton', '#12306b', white),
    'citrusbowl.png': R(['CITRUS BOWL'], 'citrus', '#1f7a43', '#ffc83d'), 'alamobowl.png': R(['ALAMO BOWL'], 'mission', '#8a1c2c', white),
    'gasparilla.png': R(['GASPARILLA', 'BOWL'], 'ship', '#171720', gold, B), 'reliaquest.png': R(['RELIAQUEST', 'BOWL'], 'anchor', '#0b2a52', '#3fc1c9'),
    'holidaybowl.png': R(['HOLIDAY BOWL'], 'wreath', '#0f4c81', white, B), 'texasbowl.png': R(['TEXAS BOWL'], 'star', '#12306b', white, {pic: '#c8102e'}),
    'lasvegas.png': R(['LAS VEGAS', 'BOWL'], 'dice', '#1b1b26', gold, B), 'gatorbowl.png': R(['GATOR BOWL'], 'gator', '#0f3d4c', '#ff9a3d', B),
    'duke.png': R(["DUKE'S MAYO", 'BOWL'], 'jar', '#c8102e', '#ffd23f'), 'tony.png': R(['SUN BOWL'], 'sun', '#a3341b', '#ffc83d'),
    'musiccity.png': R(['MUSIC CITY', 'BOWL'], 'guitar', '#0b2a52', '#ffc83d'), 'pinstripe.png': R(['PINSTRIPE', 'BOWL'], 'stripes', '#0c2340', white),
    'liberty.png': R(['LIBERTY BOWL'], 'bell', '#12306b', white, {ends: 'flag'}), 'independence.png': R(['INDEPENDENCE', 'BOWL'], 'shield', '#1d3f8a', white, B),
    'curebowl.png': R(['CURE BOWL'], 'ribbon', '#3b2a6b', '#ff9ac0', B), 'cactus.png': R(['CACTUS BOWL'], 'cactus', '#7a2f1b', '#ffc83d'),
    'military.png': R(['MILITARY', 'BOWL'], 'chevron', '#12274a', gold), 'quicklane.png': R(['QUICK LANE', 'BOWL'], 'wheel', '#1d4f91', white),
    'armed.png': R(['ARMED FORCES', 'BOWL'], 'wings', '#12306b', white, B), 'fenway.png': R(['FENWAY BOWL'], 'baseball', '#0f4a34', white),
    'hawaii.png': R(['HAWAII BOWL'], 'hibiscus', '#0d6e8c', white, B), 'birmingham.png': R(['BIRMINGHAM', 'BOWL'], 'torch', '#1b2f5b', '#ff9a3d', B),
    'first.png': R(['FIRST RESPONDER', 'BOWL'], 'shield', '#1b2f5b', white), 'labowl.png': R(['LA BOWL'], 'palm', '#33206b', '#ffc83d', B),
    'newmexico.png': R(['NEW MEXICO', 'BOWL'], 'pepper', '#a3341b', '#ffd23f', B), 'veteransbowl.png': R(['CAMELLIA', 'BOWL'], 'camellia', '#1f5a34', '#ffc2d4', B),
    'lending.png': R(['LENDINGTREE', 'BOWL'], 'tree', '#0f4a5c', white), 'bahamas.png': R(['BAHAMAS BOWL'], 'palm', '#00778b', '#ffc72c', B),
    'potatobowl.png': R(['FAMOUS IDAHO', 'POTATO BOWL'], 'potato', '#6b4522', '#ffd23f', {ends: 'bowl', turf: [0, 70, 173], host: {name: 'Boise State', mascot: 'BRONCOS', primary: '#0033A0', secondary: '#D64309'}}),
    'arizonabowl.png': R(['ARIZONA BOWL'], 'cactus', '#0d7f8c', '#ff9a3d', {ends: 'bowl', pic: '#ffb347', end: ['#0d7f8c', '#d9571f']}),
    'myrtle.png': R(['MYRTLE BEACH', 'BOWL'], 'wave', '#0b3d4c', '#ffd9a0', {ends: 'bowl', turf: [0, 128, 138], end: ['#8f6b3a', '#8f6b3a']}),
    'neworlean.png': R(['NEW ORLEANS', 'BOWL'], 'fleur', '#4a2a7a', gold), 'bocaraton.png': R(['BOCA RATON', 'BOWL'], 'palm', '#0b3d7a', '#ff8fa3', B),
    'frisco.png': R(['FRISCO BOWL'], 'boot', '#12306b', white), '68venture.png': R(['68 VENTURES', 'BOWL'], 'ship', '#0f3d6b', white),
    'poptart.png': R(['POP-TARTS', 'BOWL'], 'pastry', '#1d4f9e', white), 'rico.png': R(['PUERTO RICO', 'BOWL'], 'palm', '#b5142c', white, B),
    'ponsettia.png': R(['POINSETTIA', 'BOWL'], 'poinsettia', '#1f5a34', white), 'celebration.png': R(['CELEBRATION', 'BOWL'], 'burst', '#1b1b26', gold),
    'fcs.png': R(['FCS', 'CHAMPIONSHIP'], 'football', '#12306b', white, {small: ['TITLE', 'GAME']}), 'd2title.png': R(['DIVISION II', 'CHAMPIONSHIP'], 'football', '#0f4a34', white, {small: ['TITLE', 'GAME']}),
    'neutral.png': {w: ['NEUTRAL'], c1: '#12306b', c2: white, plain: 1}, // a neutral site: clean turf, the two teams' end zones
    'd2playoff.png': R(['DIVISION II', 'PLAYOFFS'], 'football', '#0f4a34', white),
    'acc.png': R(['CHAMPIONSHIP'], '', '#013ca6', white, {logo: 'FBS_ACC'}), 'big12.png': R(['CHAMPIONSHIP'], '', '#14141f', white, {logo: 'FBS_B12'}),
    'bigten.png': R(['CHAMPIONSHIP'], '', '#0088ce', white, {logo: 'FBS_B1G'}), 'sec.png': R(['CHAMPIONSHIP'], '', '#004b8d', '#ffd046', {logo: 'FBS_SEC'}),
    'mac.png': R(['CHAMPIONSHIP'], '', '#17653a', white, {logo: 'FBS_MAC', ends: 'bowl', word: 'CHAMPIONSHIP'}),
    'Army-Navy.png': R(['ARMY  NAVY'], 'wings', '#12274a', gold), 'florida_georgia.png': R(['FLORIDA  GEORGIA'], 'palm', '#14141f', white),
    'oklahoma_texas.png': R(['RED RIVER', 'RIVALRY'], 'star', '#7a1414', white, {pic: '#bf5700'})
  };

  // ---- Drawing ----------------------------------------------------------------------------------
  function canvas(w, h) { var c = root.document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function rgb(hex) { return [1, 3, 5].map(function (i) { return parseInt(hex.slice(i, i + 2), 16); }); }
  // No half-see-through pixels, so it sits on the turf like the rest of the pixel art.
  function crisp(c) {
    var g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    for (var i = 3; i < p.length; i += 4) p[i] = p[i] < 118 ? 0 : 255;
    g.putImageData(d, 0, 0); return c;
  }
  // A dark (or light) line all the way around whatever is drawn.
  function rim(c, color, n) {
    var o = canvas(c.width, c.height), g = o.getContext('2d'), k, t = canvas(c.width, c.height), q = t.getContext('2d');
    q.drawImage(c, 0, 0); q.globalCompositeOperation = 'source-in'; q.fillStyle = color; q.fillRect(0, 0, c.width, c.height);
    for (var x = -n; x <= n; x++) for (var y = -n; y <= n; y++) if (x * x + y * y <= n * n + 1) g.drawImage(t, x, y);
    g.drawImage(c, 0, 0); return o;
  }
  function word(g, text, x, y, size, color, max, edge) {
    var block = size > 14 && root.document.fonts && root.document.fonts.check('20px RBC27Colleges');
    g.font = block ? (size + 1) + 'px RBC27Colleges' : '900 ' + size + 'px "Arial Narrow", "Liberation Sans Narrow", Arial, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    if (edge) { g.strokeStyle = edge; g.lineWidth = Math.max(3, size / 5); g.lineJoin = 'round'; g.strokeText(text, x, y, max); }
    g.fillStyle = color; g.fillText(text, x, y, max);
  }
  function emblem(r, logo, own) {
    var c = canvas(230, 130), g = c.getContext('2d'), two = r.w.length > 1 && !own || r.w.length > 1 && !logo, size = two ? 18 : 23, base = two ? 79 : 97;
    if (logo) { var s = Math.min((own ? 170 : 100) / logo.naturalWidth, (own ? 100 : 62) / logo.naturalHeight), w = logo.naturalWidth * s, h = logo.naturalHeight * s; g.imageSmoothingQuality = 'high'; g.drawImage(logo, 115 - w / 2, (own ? 63 : 48) - h / 2, w, h); if (own) return rim(crisp(c), white, 1); }
    else if (ART[r.art]) { g.save(); g.translate(115, two ? 41 : 46); if (two) g.scale(0.84, 0.84); ART[r.art](g, r); g.restore(); }
    c = rim(crisp(c), white, 1); if (!logo) c = rim(c, r.c1, 1);
    var t = canvas(230, 130), q = t.getContext('2d');
    r.w.forEach(function (v, i) { word(q, v, 115, base + i * 17, size, r.c2, 168, r.c1); });
    crisp(t); c.getContext('2d').drawImage(rim(t, r.c1, 1), 0, 0); return c;
  }
  // Words in the open space on the 25 yard lines, right way up from both sides.
  function mark(lines, bg, fg) {
    var c = canvas(56, 24), g = c.getContext('2d'); g.fillStyle = fg; g.fillRect(0, 0, 56, 24); g.fillStyle = bg; g.fillRect(1, 1, 54, 22);
    lines.forEach(function (v, i) { word(g, v, 28, lines.length > 1 ? 7.5 + i * 9.5 : 12.5, lines.length > 1 ? 10 : 12, fg, 50); });
    return crisp(c);
  }
  var SPOTS = [[401, 47], [401, 186], [901, 47], [901, 186]];
  function stampMarks(g, m) { SPOTS.forEach(function (s) { g.drawImage(m, s[0] - m.width / 2, s[1] - m.height / 2); }); }
  function ground(g, color, from) { // two colors take turns every five yards from the goal line
    if (Array.isArray(color[0])) return bands(g, color, from); // colored turf: only the grass changes, never people or paint
    var d = g.getImageData(0, 0, W, H), p = d.data;
    for (var i = 0; i < p.length; i += 4) { if (!(p[i + 1] > p[i + 2] * 1.8 && p[i] < p[i + 1] * 0.86)) continue; var v = 0.55 + p[i + 1] / 320; for (var k = 0; k < 3; k++) p[i + k] = Math.min(255, color[k] * v); }
    g.putImageData(d, 0, 0);
  }
  function bands(g, colors, from) {
    var d = g.getImageData(0, 0, W, H), p = d.data;
    for (var i = 0; i < p.length; i += 4) { if (!(p[i + 1] > p[i + 2] * 1.8 && p[i] < p[i + 1] * 0.86)) continue; var x = i / 4 % W, c = colors[Math.abs(Math.floor((x - from) / 50)) % 2], v = 0.55 + p[i + 1] / 320; for (var k = 0; k < 3; k++) p[i + k] = Math.min(255, c[k] * v); }
    g.putImageData(d, 0, 0);
  }
  function grass(g, x, y, w, h, c) { var d = g.getImageData(x, y, w, h), p = d.data; for (var i = 0; i < p.length; i += 4) if (p[i + 1] > p[i + 2] * 1.8 && p[i] < p[i + 1] * 0.86) { p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; } g.putImageData(d, x, y); }
  function wipe(g) { // the stock marks at midfield and the 25s, covered with the same columns of clean turf
    var c = g.canvas, cut = function (x, y, w, h) { g.drawImage(c, x - w / 2, y < 118 ? 66 : 140, w, h, x - w / 2, y - h / 2, w, h); };
    cut(MID, 116, 72, 28); [[401, 49], [401, 184], [901, 49], [901, 184]].forEach(function (s) { cut(s[0], s[1], 30, 26); });
  }
  function plainEnd(g, x, y, w, h, turn, r, color) {
    var c = canvas(h, w), q = c.getContext('2d'); q.fillStyle = color; q.fillRect(0, 0, h, w);
    root.RL27Endzones.letters(q, r.word || r.w.join(' '), h / 2, w / 2, h - 14, 66, r.c2, ink);
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(turn * Math.PI / 2); g.imageSmoothingEnabled = false; g.drawImage(c, -h / 2, -w / 2); g.restore();
  }
  function flag(g, z) { // blue with stars, red and white stripes by the goal line
    var near = z.x < MID, blue = z.w * 0.72, i; box(g, '#12306b', z.x, z.y, z.w, z.h); for (i = 0; i < 4; i++) box(g, i % 2 ? white : '#c8102e', near ? z.x + blue + i * 7 : z.x + i * 7, z.y, 7, z.h);
    for (i = 0; i < 9; i++) star(g, near ? z.x + 7 : z.x + z.w - 7, z.y + 10 + i * 18.6, 4, white);
  }
  function paint(base, r, geo, logo) {
    var c = canvas(W, H), g = c.getContext('2d', {willReadFrequently: true}); g.imageSmoothingEnabled = false;
    g.drawImage(base, geo.x, geo.y, W, H, 0, 0, W, H); if (root.RL27Turf) root.RL27Turf.paint(g, 0, 0, 'college', ''); else wipe(g);
    if (r.turf) ground(g, r.turf);
    geo.ends.forEach(function (z, i) {
      if (r.ends === 'flag') return flag(g, z);
      if (r.host && r.hosts) return lay(g, r.hosts[i], z.x, z.y, z.w, z.h, i ? 1 : -1);
      if (r.ends === 'bowl') return plainEnd(g, z.x, z.y, z.w, z.h, i ? 1 : -1, r, r.end ? r.end[i] : r.c1);
      g.fillStyle = i ? AWAY : HOME; g.fillRect(z.x, z.y, z.w, z.h);
      if (r.side) { grass(g, i ? MID : 52, 23, 599, 6, i ? [186, 7, 170] : [23, 200, 35]); g.fillRect(i ? MID : 52, 204, 599, 9); }
    });
    if (r.plain) return c;
    var e = emblem(r, logo, !r.logo), T = root.RL27Turf; if (T) { e = T.fit(e, 150, 86); g.drawImage(e, MID - Math.round(e.width / 2), 117 - Math.round(e.height / 2)); } else g.drawImage(e, MID - 115, CY - 63);
    if (logo && r.logo) { var s = Math.min(46 / logo.naturalWidth, 26 / logo.naturalHeight), m = canvas(50, 28), q = m.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(logo, 25 - logo.naturalWidth * s / 2, 14 - logo.naturalHeight * s / 2, logo.naturalWidth * s, logo.naturalHeight * s); stampMarks(g, rim(crisp(m), white, 1)); }
    else stampMarks(g, mark(r.small || r.w, r.c1, r.c2));
    return c;
  }
  function picture(url) { return new Promise(function (ok) { var im = new Image(); im.onload = function () { ok(im); }; im.onerror = function () { ok(null); }; im.src = url; }); }
  var own = null; // files the player added: fields/custom/list.txt, one name a line
  function custom(file) {
    own = own || fetch('html5game/fields/custom/list.txt').then(function (r) { return r.ok ? r.text() : ''; }, function () { return ''; }).then(function (t) { return t.split(/\r?\n/).map(function (v) { return v.trim(); }); });
    return own.then(function (list) { return list.indexOf(file) < 0 ? null : picture('html5game/fields/custom/' + encodeURIComponent(file)); });
  }
  function slug(name) { return String(name || '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }
  function fonts() { var F = root.RBC27HighSchoolFields; return F && F.ready ? F.ready().catch(function () {}) : Promise.resolve(); }
  function tile(base, file, geo) {
    var r = FIELDS[file];
    return fonts().then(function () { return custom(file); }).then(function (mine) {
      if (mine && mine.naturalWidth === W && mine.naturalHeight === H) { var c = canvas(W, H); c.getContext('2d').drawImage(mine, 0, 0); return c; }
      return (r.logo ? picture('html5game/logos/conferences/' + r.logo + '.png') : r.art ? picture('html5game/logos/bowls/' + slug(r.w.join(' ')) + '.png') : Promise.resolve(null)).then(function (logo) {
        if (!r.host || r.hosts || !root.RL27Endzones) return paint(base, r, geo, logo);
        var z = geo.ends[0]; return Promise.all([painted(r.host, false, z.h, z.w), painted(r.host, true, z.h, z.w)]).then(function (two) { r.hosts = two; return paint(base, r, geo, logo); });
      });
    });
  }
  function sized(c) { c.naturalWidth = c.width; c.naturalHeight = c.height; return c; }
  // The playoff round at the 25s, and the small gold ball beside each team's name.
  function round(final4) { var c = canvas(W, H); stampMarks(c.getContext('2d'), mark(final4 ? ['PLAYOFF', 'SEMIFINAL'] : ['QUARTER', 'FINAL'], '#111118', gold)); return sized(c); }
  function badge() { var c = canvas(30, 40), g = c.getContext('2d'); oval(g, 15, 20, 13, 19, gold); oval(g, 15, 20, 10, 16, '#111118'); line(g, gold, 3, [15, 10, 15, 30]); [14, 20, 26].forEach(function (y) { line(g, gold, 3, [10, y, 20, y]); }); return sized(crisp(c)); }
  // A team's name for its end zone: big letters, with its logo when there is room.
  function nameplate(name, trim, back, logoFile) {
    var team = String(name); return fonts().then(function () { return logoFile ? picture('html5game/logos/' + logoFile.split('/').map(encodeURIComponent).join('/')) : null; }).then(function (logo) {
      name = String(name).toUpperCase(); if (name.length > 11) logo = null;
      var c = canvas(163, 60), g = c.getContext('2d'), left = logo ? 50 : 0, far = function (a, b) { a = rgb(a); b = rgb(b); return Math.abs(a[0] - b[0]) * 0.3 + Math.abs(a[1] - b[1]) * 0.6 + Math.abs(a[2] - b[2]) * 0.1; };
      var dark = rgb(back), light = dark[0] * 0.3 + dark[1] * 0.6 + dark[2] * 0.1 > 150, look = root.RL27Endzones.LOOK[team] || {}, color = look.ink === white ? white : far(trim, back) > 70 ? trim : light ? ink : white, edge = far(color, ink) > 60 ? ink : white;
      if (logo) { var k = Math.min(42 / logo.naturalWidth, 46 / logo.naturalHeight), w = logo.naturalWidth * k, h = logo.naturalHeight * k; g.imageSmoothingQuality = 'high'; g.drawImage(logo, 25 - w / 2, 30 - h / 2, w, h); crisp(c); c = rim(c, light ? ink : white, 1); g = c.getContext('2d'); }
      var room = 163 - left - 6; root.RL27Endzones.letters(g, name, left + 3 + room / 2, 30, room, 56, color, edge);
      var d = g.getImageData(0, 0, 163, 60), q = d.data; for (var i = 0; i < q.length; i++) if (i % 4 < 3) q[i] = Math.min(255, Math.round(q[i] / 36) * 36); g.putImageData(d, 0, 0); return sized(c);
    });
  }
  // Your own end zones: html5game/fields/endzones/real/ohio-state.png (and ohio-state-2.png for the far end), lying flat.
  function endzone(name, far) {
    var n = slug(name), at = 'html5game/fields/endzones/real/' + n, one = function () { return picture(at + '.png'); };
    return (far ? picture(at + '-2.png').then(function (im) { return im || one(); }) : one()).then(function (im) { if (im) im.whole = true; return im; });
  }
  function painted(team, far, w, h) { // rl27-endzones.js, on its own flat canvas
    var Z = root.RL27Endzones, p = Z.plan(team, far);
    return fonts().then(function () { return p.logo && team.logo ? picture('html5game/logos/' + team.logo.split('/').map(encodeURIComponent).join('/')) : null; }).then(function (logo) { var c = canvas(w, h); Z.draw(c.getContext('2d', {willReadFrequently: true}), p, w, h, team, logo); return c; });
  }
  function lay(g, im, x, y, w, h, turn) { // turned to run along the goal line, filling the end zone
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + w / 2, y + h / 2); g.rotate(turn * Math.PI / 2); g.imageSmoothingEnabled = im.width !== h; g.imageSmoothingQuality = 'high'; g.drawImage(im, -h / 2, -w / 2, h, w); g.restore();
  }
  root.RL27Bowls = {painted: painted, ground: ground, endzone: endzone, lay: lay, slug: slug, nameplate: nameplate, has: function (f) { return Object.prototype.hasOwnProperty.call(FIELDS, f); }, tile: tile, round: round, badge: badge, fields: FIELDS, art: ART};
  if (typeof module !== 'undefined') module.exports = root.RL27Bowls;
})(typeof window !== 'undefined' ? window : globalThis);
