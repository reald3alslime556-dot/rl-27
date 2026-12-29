/*
 * RL 27 turf: yard numbers, hash marks and the small paint on every field.
 * The stock turf has slanted digits and one set of hash marks for every level.
 * Here each level gets its own, at the real distances (1 yard is 10 pixels
 * along the field and 3.17 across it):
 *
 *   nfl      hashes 18 ft 6 in apart, numbers' bottom edge 12 yards in, try mark on the 2
 *   college  hashes 40 ft apart, numbers 7 to 9 yards in, try mark on the 3
 *   hs       hashes 53 ft 4 in apart, try mark on the 3
 *
 * The ball is spotted on these same hashes (spot(), used by the offense rework).
 * STYLE lists the fields that paint something of their own.
 */
(function (root) {
  'use strict';
  // First row of each three-pixel hash mark, and the top row of each line of numbers.
  var ROWS = {nfl: {hash: [106, 126], num: [69, 149], tryAt: 20}, college: {hash: [95, 137], num: [55, 163], tryAt: 30}, hs: {hash: [88, 144], num: [55, 163], tryAt: 30}};
  var LEFT = 151, RIGHT = 1151, MID = 651, H = 15, PAINT = [226, 236, 220];
  var STYLE = {
    'LSU': {font: 'cut', every: 5},       // the only major college with numerals every five yards, in its "58" font
    'Ohio State': {font: 'block'},        // the numbers match the jersey
    'Georgia': {goal: 'G'},               // a G on the goal line at Sanford Stadium
    'Atlanta Falcons': {font: 'block'}
  };
  // Clarendon, the heavy serif most stadiums use. 15 rows each.
  var CLARENDON = {
    0: '...####...|..######..|.##....##.|###....###|###....###|###....###|###....###|###....###|###....###|###....###|###....###|###....###|.##....##.|..######..|...####...',
    1: '....###.|.######.|.######.|...####.|...####.|...####.|...####.|...####.|...####.|...####.|...####.|...####.|...####.|########|########',
    2: '..######..|.########.|###...####|####...###|####...###|.##....###|......####|.....####.|....####..|...###....|..###.....|.###....##|##########|##########|#########.',
    3: '..######..|.########.|###...####|####...###|.##....###|.......###|....#####.|....#####.|.......###|.......###|.##....###|####...###|###...####|.########.|..######..',
    4: '.....####.|.....####.|....#####.|....#####.|...######.|..###.###.|..##..###.|.###..###.|###...###.|##....###.|##########|##########|......###.|....######|....######',
    5: '.########.|.########.|.#######..|.##.......|.##.......|.##.####..|.########.|.###...###|.......###|.......###|.##....###|####...###|###...####|.########.|..######..',
    G: '...#####.#|..########|.###...###|###.....##|###......#|###.......|###.......|###...####|###...####|###....###|###....###|###....###|.###...###|..########|...####.##'
  };
  // Jersey block with clipped corners.
  var BLOCK = {
    0: '.########.|##########|###....###|###....###|###....###|###....###|###....###|###....###|###....###|###....###|###....###|###....###|###....###|##########|.########.',
    1: '...###..|.#####..|######..|######..|...###..|...###..|...###..|...###..|...###..|...###..|...###..|...###..|...###..|########|########',
    2: '.########.|##########|###....###|###....###|.......###|.......###|......####|.....####.|....####..|...####...|..####....|.####.....|####......|##########|##########',
    3: '.########.|##########|###....###|###....###|.......###|.......###|...######.|...######.|.......###|.......###|.......###|###....###|###....###|##########|.########.',
    4: '.....####.|....#####.|....#####.|...######.|...######.|..###.###.|..###.###.|.###..###.|.###..###.|###...###.|##########|##########|......###.|......###.|......###.',
    5: '##########|##########|###.......|###.......|###.......|#########.|##########|###....###|.......###|.......###|.......###|###....###|###....###|##########|.########.'
  };
  function cut(rows) { // LSU: the corners cut deep
    return rows.split('|').map(function (r, i) { var n = i === 0 || i === 14 ? 2 : i === 1 || i === 13 ? 1 : 0; if (!n) return r; var a = r.split(''), f = a.indexOf('#'), l = a.lastIndexOf('#'); if (l - f > 6) for (var k = 0; k < n; k++) { if (f + k < 3) a[f + k] = '.'; if (l - k > 6) a[l - k] = '.'; } return a.join(''); }).join('|');
  }
  var CUT = {}; Object.keys(BLOCK).forEach(function (k) { CUT[k] = cut(BLOCK[k]); });
  var FONTS = {clarendon: CLARENDON, block: BLOCK, cut: CUT};

  // Every painted pixel of the numbers and hashes, as [x, y, w, h] boxes in field pixels.
  function plan(level, name) {
    var L = ROWS[level] || ROWS.college, st = STYLE[name] || {}, font = FONTS[st.font || 'clarendon'], out = [], n, x, i;
    function digit(ch, x, y, flip) { // x: its left edge
      var rows = (font[ch] || CLARENDON[ch]).split('|'), w = rows[0].length;
      rows.forEach(function (r, j) { for (var a = 0; a < w; a++) if (r[a] === '#') out.push(flip ? [x + w - 1 - a, y + H - 1 - j, 1, 1] : [x + a, y + j, 1, 1]); });
    }
    function wide(ch) { return (font[ch] || CLARENDON[ch]).split('|')[0].length; }
    function arrow(x, y, way) { for (var k = 0; k < 4; k++) out.push([way < 0 ? x + k : x - k, y + 7 - k, 1, 1 + 2 * k]); } // points at the near goal line
    for (n = st.every || 10; n < 100; n += st.every || 10) {
      x = LEFT + n * 10; var yard = n > 50 ? 100 - n : n, tens = Math.floor(yard / 10), ones = yard % 10, side = n < 50 ? -1 : 1;
      for (i = 0; i < 2; i++) { var y = L.num[i], a = i ? tens : ones, b = i ? ones : tens, flip = !i; // the far side reads from the other bench
        if (tens) { digit(a, x - 2 - wide(a), y, flip); digit(b, x + 3, y, flip); } else digit(ones, n < 50 ? x + 3 : x - 2 - wide(ones), y, flip);
        if (n !== 50 && tens) arrow(side < 0 ? x - 20 : x + 20, y, side); }
    }
    if (st.goal) for (i = 0; i < 2; i++) { digit(st.goal, LEFT + 3, L.num[i], !i); digit(st.goal, RIGHT - 12, L.num[i], !i); }
    L.hash.forEach(function (r) { for (n = 1; n < 100; n++) { x = LEFT + n * 10; if (n % 5) out.push([x, r, 1, 3]); else out.push([x - 2, r + 1, 5, 1]); } });
    out.push([LEFT + L.tryAt, 112, 1, 9], [RIGHT - L.tryAt, 112, 1, 9]);
    return out;
  }
  // Clean the stock paint off, then paint ours. (x0, y0) is where the field picture starts on the canvas.
  function paint(g, x0, y0, level, name, logo) {
    var c = g.canvas, w = RIGHT - LEFT - 1;
    function grass(x, w, from, to, h) { g.drawImage(c, x0 + x, y0 + from, w, h, x0 + x, y0 + to, w, h); } // the same columns, so stripes and yard lines run on
    grass(MID - 36, 72, 136, 102, 14); grass(MID - 36, 72, 136, 116, 14);          // the old game's name at midfield
    grass(LEFT + 1, w, 105, 98, 6); grass(LEFT + 1, w, 120, 130, 6);                // its hash marks
    [401, 901].forEach(function (x) { grass(x - 15, 30, 68, 36, 26); grass(x - 15, 30, 138, 171, 26); }); // its badge on the 25s
    grass(LEFT + 1, w, 104, 52, 17); grass(LEFT + 1, w, 104, 165, 17);              // its numbers
    g.fillStyle = 'rgb(' + PAINT + ')'; plan(level, name).forEach(function (b) { g.fillRect(x0 + b[0], y0 + b[1], b[2], b[3]); });
  }
  // Snow is laid over a finished field: the hashes show through, so the ball can still be spotted.
  function hashes(g, x0, y0, lv) { var L = ROWS[lv] || ROWS.college; g.fillStyle = 'rgb(' + PAINT + ')'; plan(lv, '').forEach(function (b) { if (L.hash.some(function (r) { return b[3] === 3 && b[1] === r || b[2] === 5 && b[1] === r + 1; })) g.fillRect(x0 + b[0], y0 + b[1], b[2], b[3]); }); }
  function level() { // what is about to be played, when it is not the NFL
    var o = root.RL27OT7 && root.RL27OT7.run; if (o) return o.stage === 'pro' ? 'nfl' : 'hs'; // the Pro Bowl; OT7 is played on school fields
    return root.RBC27HighSchools && root.RBC27HighSchools.active && root.RBC27HighSchools.active() ? 'hs' : 'college';
  }
  // World heights of the two hashes: the field is drawn at y 66, twice its size.
  function spot(lv) { var h = (ROWS[lv || level()] || ROWS.college).hash; return [66 + 2 * h[0] + 3, 66 + 2 * h[1] + 3]; }
  // A midfield logo that fits between the numbers.
  function fit(im, w, h) {
    var a = im.naturalWidth || im.width, b = im.naturalHeight || im.height, c = root.document.createElement('canvas'), g; c.width = a; c.height = b; g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(im, 0, 0);
    var d = g.getImageData(0, 0, a, b).data, x0 = a, y0 = b, x1 = -1, y1 = -1, x, y; for (y = 0; y < b; y++) for (x = 0; x < a; x++) if (d[(y * a + x) * 4 + 3] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (x1 < 0) return im; a = x1 - x0 + 1; b = y1 - y0 + 1; var k = Math.min(w / a, h / b, 1); if (k === 1) return im;
    var o = root.document.createElement('canvas'), q; o.width = Math.round(a * k); o.height = Math.round(b * k); q = o.getContext('2d', {willReadFrequently: true}); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(im, x0, y0, a, b, 0, 0, o.width, o.height);
    var e = q.getImageData(0, 0, o.width, o.height); for (x = 3; x < e.data.length; x += 4) e.data[x] = e.data[x] < 110 ? 0 : 255; q.putImageData(e, 0, 0); return o;
  }
  var api = {ROWS: ROWS, STYLE: STYLE, FONTS: FONTS, plan: plan, paint: paint, hashes: hashes, level: level, spot: spot, fit: fit};
  root.RL27Turf = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
