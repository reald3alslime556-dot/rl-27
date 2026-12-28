/* RL 27: drawn hairstyles for your player.
 *
 * The game's own cuts (0 to 8) are cropped from its face sheets. These are drawn
 * here, one pixel at a time, and go on any face: look.cut 9 and up. Save files
 * keep only that number, so the order of STYLES must never change: add at the end.
 *
 * A row is 23 pixels, x 5 to 27 of the 32 x 36 portrait (the head is x 11 to 21,
 * the brow at y 9, the chin at y 17). A row of 12 is the left half and the middle,
 * mirrored.  # outline  o hair  + light  t tip  f fade  l lighter fade  p part  . nothing
 */
(function (root) {
  'use strict';
  var FIRST = 9, LEFT = 5, STYLES = [], byName = {};
  // back: how far it hangs behind a bare head (field pixels). up/side: how much it stands off a bare head.
  function add(name, top, rows, field) { var s = {name: name, top: top, rows: rows.map(open), back: 0, up: 0, side: 0}; for (var k in field) s[k] = field[k]; byName[name] = STYLES.length + FIRST; STYLES.push(s); }
  function open(r) { return r.length === 12 ? r + r.slice(0, 11).split('').reverse().join('') : r; }

  // Sprouts at the crown, thick locs falling wide to the chin with frayed ends, thin ones over the face.
  add('FREEFORMS', 0, [
    '.........#.#o#.........',
    '.......#o##+#..#.......',
    '.....##oo#o+#o#o##.....',
    '...##oo#oo#+oo#oo+##...',
    '..#o+o#oo#oo+#oo#o+o#..',
    '..#+o#o+o#oo+oo#oo#oo#.',
    '.#oo#oo#oo#o#+oo#oo#+#.',
    '.#o#+o#oo##o###oo#o+#o#',
    '#o+#oo#+o#+o...#+o#oo#+',
    '#o#oo#oo#.o+...#oo#o+#o',
    '.#+#o+#o#..o....#oo#oo#',
    '#o#oo#+o#..+....#o+#o#+',
    '#+#o+#oo#..o....#oo#+#.',
    '.#o#o#o+#..+....#+o#oo#',
    '.#o#oo#o#..o....#o#o+#.',
    '..#+o#oo#.......#o#oo#.',
    '.#o#+#o+#.......#oo#+#.',
    '.#+#oo#o#.......#+o#o#.',
    '..#o#+#+#.......#o#t#..',
    '..#t#o#t#.......#t#o#..',
    '.#t.#t#.t........#t.#t.',
    '.....t.............t...'
  ], {back: 4, up: 2, side: 1});
  add('WOLF CUT', 1, [
    '........#######........',
    '......##oo+oo+o##......',
    '.....#o+oo+ooo+oo#.....',
    '....#oo+oooo+ooo+o#....',
    '....#o+oo+ooo+oo+oo#...',
    '...#o+oo+oo+oo+oo+o#...',
    '...#oo+oo+ooo+oo+oo#...',
    '...#o+o#o+#oo#+o#+oo#..',
    '..#oo+#.#o#.#o#.#oo+#..',
    '..#o+o#..#...#..#o+oo#.',
    '...#oo#.........#oo##..',
    '...#+o#.........#o+#...',
    '..#oo#...........#oo#..',
    '...#o#...........#o#...',
    '..#oo+#.........#+oo#..',
    '.#oo+oo#.......#oo+oo#.',
    '#t##o+oo#.....#oo+o##t#',
    '...#oo+o#.....#o+oo#...',
    '..#t#oo#.......#oo#t#..',
    '.....#t#.......#t#.....'
  ], {back: 4, up: 1, side: 1});
  add('LOCS', 2, [
    '........####',
    '......##ooo#',
    '.....#oo+#oo',
    '....#oo+#o+o',
    '...#oo+#ooo#',
    '..#oo#+o#...',
    '..#o+#oo#...',
    '.#o+#o#.....',
    '.#oo#+#.....',
    '.#oo#o#.....',
    '.#o+#o#.....',
    '.#oo#+#.....',
    '.#oo#o#.....',
    '.#o+#o#.....',
    '.#oo#+#.....',
    '.#oo#o#.....',
    '.#o+#o#.....',
    '.#oo#+#.....',
    '.#oo#t#.....',
    '.#tt#t#.....',
    '..#t#.......'
  ], {back: 5, up: 1, side: 1});
  add('TWISTS', 0, [
    '........t..t',
    '......t#o##o',
    '.....#o#+o#+',
    '....#o#oo#oo',
    '....#+o#o+#o',
    '....#oo#+o#+',
    '.....##o#o#o',
    '......f#.#.#',
    '......f.....',
    '......f.....'
  ], {up: 2});
  add('BOX BRAIDS', 2, [
    '........####',
    '......##o#o#',
    '.....#o#+#o#',
    '....#o#o#o#+',
    '....#+#+#+#.',
    '....#o#o#o..',
    '...#o#o#+...',
    '..#+#+#o....',
    '..#o#o#.....',
    '..#o#o#.....',
    '..#+#+#.....',
    '..#o#o#.....',
    '..#o#o#.....',
    '..#+#+#.....',
    '..#o#o#.....',
    '..#o#o#.....',
    '..#+#+#.....',
    '..#t#t#.....',
    '..#o#o#.....',
    '..#t#t#.....',
    '...#.#......'
  ], {back: 5, up: 1, side: 1});
  // Four plaits straight back with the scalp showing in the parts, ends down the neck.
  add('CORNROWS', 1, [
    '.........##p',
    '.......##o+p',
    '......#+p+op',
    '......o+po+p',
    '......+op+op',
    '......#+po+p',
    '......#.....',
    '............',
    '............',
    '............',
    '............',
    '.....#......',
    '....#+#.....',
    '....#o#.....',
    '....#+#.....',
    '....#o#.....',
    '....#+#.....',
    '....#o#.....',
    '....#+#.....',
    '....#o#.....',
    '....#t#.....',
    '.....#......'
  ], {back: 3});
  add('AFRO', 0, [
    '.......#####',
    '.....##o+oo+',
    '....#o+oo+oo',
    '...#oo+oo+oo',
    '..#o+oo+oo+o',
    '..#oo+oo+oo+',
    '..#+oo+oo+oo',
    '..#oo+oo#ooo',
    '..#o+oo#.###',
    '..#oo+#.....',
    '..#+oo#.....',
    '...#o+#.....',
    '...#oo#.....',
    '....###.....'
  ], {back: 1, up: 3, side: 2});
  // Full on top and dark down the sides; only the sideburns fade out.
  add('LOW TAPER', 0, [
    '........#.##',
    '......##t#o+',
    '.....#o+o#oo',
    '.....#oo#+o#',
    '.....#+oo#oo',
    '.....#o#+oo+',
    '......#oo#+o',
    '......o#.#.#',
    '......o.....',
    '......o.....',
    '......f.....',
    '......l.....'
  ], {up: 2});
  add('CURLY TOP', 0, [
    '........##.##.##.......',
    '......##t+#to#+t#......',
    '.....#+o#oo+#o#o+#.....',
    '.....#o#+o#oo+#oo#.....',
    '......foo+#o#oo#f#.....',
    '......f+#oo+#o+of#.....',
    '......fo#+#oo#o#f#.....',
    '......l#.#.##.#.lf.....',
    '......l.........l......',
    '......f.........f......'
  ], {up: 2});
  add('HIGH TOP', 0, [
    '.....#######',
    '.....#+o+o+o',
    '.....#o+oooo',
    '.....#oooooo',
    '......#ooooo',
    '......#o+ooo',
    '......#ooooo',
    '......f#####',
    '......f.....',
    '......f.....'
  ], {up: 4});
  add('WAVES', 3, [
    '........####',
    '.......#+oo+',
    '......#o++oo',
    '......#+oo++',
    '......f#o###',
    '......f.....',
    '......f.....'
  ], {});
  add('MULLET', 3, [
    '........####',
    '......##+oo+',
    '......#o+ooo',
    '......#oo+oo',
    '......#o#+#o',
    '.....#o#.#.#',
    '.....#o.....',
    '.....#......',
    '....##......',
    '....#+#.....',
    '....#o#.....',
    '....#+o#....',
    '...#oo+#....',
    '...#o+o#....',
    '...#+oo#....',
    '...#oo+#....',
    '....#to#....',
    '.....#t#....'
  ], {back: 4});
  add('MAN BUN', 0, [
    '.........###',
    '........#oo+',
    '.........#oo',
    '.......#####',
    '......#o+oo+',
    '......#+oo+o',
    '......#o##o#',
    '......##....',
    '......#.....',
    '......#.....'
  ], {up: 2});
  add('MOHAWK', 0, [
    '.........#t#',
    '........#oto',
    '........#o+o',
    '........#+oo',
    '........#oo+',
    '.......f#o+o',
    '......ff#+oo',
    '......ff#oo+',
    '......f..#o#'
  ], {up: 3});
  add('MIDDLE PART', 2, [
    '........####',
    '......##o+o#',
    '.....#o+oo+#',
    '.....#+oo+o#',
    '....#o+oo+#f',
    '....#oo+o#..',
    '....#+oo#...',
    '...#oo#.....',
    '...#+o#.....',
    '...#oo#.....',
    '.....#o#....',
    '.....##.....'
  ], {back: 1, up: 1, side: 1});
  add('SLICK BACK', 2, [
    '........####',
    '......##+o+o',
    '......#+o+oo',
    '......#o+o+o',
    '......#+#o#+',
    '......#o....',
    '......#.....',
    '......#.....'
  ], {});
  add('LONG FLOW', 2, [
    '........####',
    '......##+ooo',
    '.....#o+oooo',
    '....#oo+ooo#',
    '....#o+ooo#o',
    '....#o+oo#..',
    '...#oo+o#...',
    '..#o+o#.....',
    '..#o+o#.....',
    '..#o+o#.....',
    '..#oo+#.....',
    '..#oo+#.....',
    '..#o+o#.....',
    '..#o+o##....',
    '..#oo+o#....',
    '..#oo+o#....',
    '..#o+oo#....',
    '..#o+oo#....',
    '..#to+t#....',
    '...#t##.....'
  ], {back: 5, side: 1});
  add('MESSY FRINGE', 1, [
    '.........#..#...#......',
    '.......##o##o#.#o#.....',
    '......#+oo+oo+#o+#.....',
    '.....#o+oo+oo+oo+o#....',
    '.....#oo+oo+oo+oo+#....',
    '......#oo+oo+oo+oo#....',
    '......#+oo+o#oo+#o#....',
    '......#o#oo#.#o#.#.....',
    '......f..#t#..#..f.....'.slice(0, 16) + 'f......',
    '......f...#.....f......'
  ], {up: 1});
  add('BUZZ CUT', 3, [
    '........####',
    '.......#oooo',
    '......#ooooo',
    '......offfff',
    '......f.....',
    '......f.....'
  ], {});
  add('BALD', 4, [], {bald: true});

  // ---- Colors -------------------------------------------------------------------------
  var COLORS = [['NATURAL', null], ['DARK', [31, 28, 28]], ['BROWN', [87, 54, 38]], ['COPPER', [139, 68, 32]], ['BLONDE', [212, 168, 78]], ['PLATINUM', [226, 222, 208]], ['RED', [176, 34, 38]], ['BLUE', [38, 92, 190]]];
  var TIPS = [['OFF', null], ['BLONDE', [240, 200, 96]], ['WHITE', [244, 242, 234]], ['RED', [214, 40, 44]], ['BLUE', [52, 122, 236]], ['GREEN', [58, 178, 86]], ['TEAM', 'team']];
  var BANDS = [['OFF', null], ['TEAM', 'team'], ['WHITE', [240, 240, 244]], ['BLACK', [28, 28, 34]]];
  function names(list) { return list.map(function (c) { return c[0]; }); }
  function mix(a, b, k) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }); }
  function shades(c) { var l = (c[0] * 3 + c[1] * 6 + c[2]) / 10; return {o: c, '+': l < 45 ? mix(c, [255, 235, 220], 0.13) : mix(c, [255, 245, 220], 0.15), '#': l < 45 ? mix(c, [0, 0, 0], 0.72) : mix(c, [20, 8, 4], 0.5)}; }
  function skinny(c) { return c[0] > 80 && c[0] > c[1] + 15 && c[1] >= c[2] && c[0] - c[2] > 28 && c[0] - c[2] < 135; }

  // d: RGBA of a 32 x 36 portrait before the uniform goes on; clean: the same sheet's
  // plain shoulders. Takes off the hair it came with and puts this style on.
  function put(d, W, cut, o, clean) {
    var s = STYLES[cut - FIRST], x, y, i, k, count = {}, best = null, hair = {}, natural = null; if (!s) return false; o = o || {};
    function at(x, y) { var i = (y * W + x) * 4; return d[i + 3] ? [d[i], d[i + 1], d[i + 2]] : null; }
    function set(x, y, c) { if (x < 0 || x > 31 || y < 0) return; var i = (y * W + x) * 4; if (!c) d[i + 3] = 0; else { d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255; } }
    for (y = 9; y < 18; y++) for (x = 12; x < 21; x++) { i = at(x, y); if (i && skinny(i)) { k = i.join(); count[k] = (count[k] || 0) + 1; if (!best || count[k] > count[best]) best = k; } }
    var skin = best ? best.split(',').map(Number) : [116, 65, 43], edge = mix(skin, [40, 12, 0], 0.2);
    for (y = 1; y < 8; y++) for (x = 8; x < 25; x++) { i = at(x, y); if (!i || skinny(i) && Math.abs(i[0] - skin[0]) < 60 && Math.abs(i[1] - skin[1]) < 50 || y > 5 && Math.abs(i[0] - edge[0]) < 12) continue; if (/^(255,0,0|128,0,0|158,158,158|255,0,255|0,255,0|0,0,255|128,0,128|255,255,255)$/.test(i.join())) continue; k = i.join(); hair[k] = (hair[k] || 0) + 1; if (!natural || hair[k] > hair[natural]) natural = k; }
    Object.keys(hair).forEach(function (k) { var c = k.split(',').map(Number); if (hair[k] > hair[natural] * 0.3 && sum(k) > sum(natural) && Math.max.apply(null, c) - Math.min.apply(null, c) > 24) natural = k; }); // the hair, not its outline
    for (y = 9; y < 12; y++) for (x = 11; x < 22; x++) { i = at(x, y); if (i && /^(255,0,0|128,0,0)$/.test(i.join())) set(x, y, skin); } // the last row of a headband
    // His own hair comes off: everything over the brow, then what hung beside the face.
    for (y = 0; y < 18; y++) for (x = 0; x < 32; x++) if (y < 9 || x < 10 || x > 22) set(x, y, null);
    if (clean) for (y = 18; y < 36; y++) for (x = 0; x < 32; x++) if (y > 22 || x < 13 || x > 19) { i = (y * W + x) * 4; set(x, y, clean[i + 3] ? [clean[i], clean[i + 1], clean[i + 2]] : null); }
    [[4, 14, 18], [5, 13, 19], [6, 12, 20], [7, 11, 21], [8, 11, 21]].forEach(function (r) { for (x = r[1]; x <= r[2]; x++) set(x, r[0], r[0] === 4 || x === r[1] || x === r[2] ? edge : skin); });
    for (y = 9; y < 18; y++) [11, 21].forEach(function (x) { var c = at(x, y), n = at(x === 11 ? 12 : 20, y); if (y > 13 && y < 17 && c && !skinny(c) && n && !skinny(n)) return; set(x, y, y < 15 ? edge : null); });
    if (natural && sum(natural) > 200) for (y = 14; y < 23; y++) for (x = 10; x < 23; x++) { if (y < 18 && x > 12 && x < 20) continue; var h = at(x, y); if (h && !skinny(h) && h[1] > h[2] * 1.35 && h[0] > h[2] * 1.3) set(x, y, x > 11 && x < 21 ? edge : null); } // fair hair left on his neck
    for (y = 9; y < 18; y++) [10, 22].forEach(function (x) { set(x, y, y > 9 && y < 13 ? edge : null); });
    var c = shades(COLORS[o.color || 0] && COLORS[o.color || 0][1] || natural && soft(natural.split(',').map(Number)) || [31, 27, 27]), tip = TIPS[o.tips || 0] && TIPS[o.tips || 0][1];
    o.tone = c.o; c.t = tip === 'team' ? o.team || c['+'] : tip || c['+']; c.f = mix(skin, c.o, 0.45); c.p = mix(skin, c.o, 0.12); c.l = mix(skin, c.o, 0.2);
    s.rows.forEach(function (r, j) { for (var q = 0; q < 23; q++) if (c[r[q]]) set(LEFT + q, s.top + j, c[r[q]]); });
    // Long hair is behind his neck too: no daylight between it and his jaw.
    if (s.back > 1) for (y = 9; y < 21; y++) { for (x = 5; x < 16 && !at(x, y); x++); for (; x < 16; x++) if (!at(x, y)) set(x, y, c['#']); for (x = 27; x > 16 && !at(x, y); x--); for (; x > 16; x--) if (!at(x, y)) set(x, y, c['#']); }
    var band = BANDS[o.band || 0] && BANDS[o.band || 0][1]; if (band) { if (band === 'team') band = o.team || [200, 40, 40]; for (x = 11; x <= 21; x++) { set(x, 7, band); set(x, 8, mix(band, [0, 0, 0], 0.25)); } }
    return true;
  }
  function sum(k) { return k.split(',').reduce(function (a, b) { return a + Number(b); }, 0); }
  function soft(c) { return c[0] + c[1] + c[2] < 80 ? [31, 27, 27] : c; }
  // The color his hair shows up as on the field.
  function tone(o) { o = o || {}; return COLORS[o.color || 0] && COLORS[o.color || 0][1] || o.natural || [31, 27, 27]; }
  function style(cut) { return STYLES[cut - FIRST] || null; }

  var api = {FIRST: FIRST, STYLES: STYLES, COUNT: FIRST + STYLES.length, byName: byName, COLORS: names(COLORS), TIPS: names(TIPS), BANDS: names(BANDS), rgb: COLORS, tips: TIPS, style: style, put: put, tone: tone, shades: shades};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27HairCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
