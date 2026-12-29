/*
 * RL 27: what each school paints in its end zones, as pixel art.
 *
 * Everything is drawn in blocks of 2 field pixels, with block letters made for
 * this (FONT). Most schools: the school at one end, the nickname at the other,
 * big letters on the school color. LOOK lists the ones that are different,
 * from the schools' own turf announcements and press coverage (Dec 2026). A
 * school that is not listed gets the usual layout in its exact colors.
 * A picture in fields/endzones/real wins over all of it (rl27-bowls.js).
 *
 *   near/far  words            bg/ink/edge  a hex, or 1/2 for the school's own colors; edge 'none'
 *   slant     leaning letters  logo         'near', 'both'
 *   art       checker, slash, diamonds, wheat, palms, stripe, lines, peaks
 */
(function (root) {
  'use strict';
  var W = '#ffffff', K = '#14141f', GRASS = 'grass', PX = 2;
  var LOOK = {
    'Tennessee': {art: 'checker', near: '', far: ''},
    'Notre Dame': {art: 'slash', bg: GRASS, near: '', far: ''}, 'Kent State': {art: 'slash', bg: GRASS, near: '', far: '', full: 1},
    'Pitt': {near: 'PITT', far: '', farArt: 'slash', farBg: GRASS, ink: 2},
    'Ohio State': {ink: W, edge: K, art: 'stripe', stripe: [K, W, '#BA0C2F', W, K]},
    'Alabama': {slant: 1, ink: W, edge: 'none'}, 'Georgia': {near: 'GEORGIA', far: 'GEORGIA', ink: W, edge: K}, 'Florida': {bg: '#FA4616', ink: '#0021A5', edge: W},
    'Arkansas': {ink: W, edge: 'none'}, 'Auburn': {ink: 2, edge: W}, 'LSU': {bg: 2, ink: 1, near: 'LSU', edge: 'none'}, 'Ole Miss': {near: 'Ole Miss', far: 'Ole Miss', slant: 1, bg: 2, ink: 1, edge: W},
    'South Carolina': {near: 'CAROLINA', art: 'palms', ink: W, edge: 'none'}, 'Texas A&M': {near: 'TEXAS A&M', ink: W, edge: 'none'}, 'Texas': {ink: W, edge: 'none'}, 'Oklahoma': {ink: W, edge: 'none'},
    'Missouri': {art: 'diamonds', bg: '#000000', ink: 2, near: 'MIZZOU', far: 'MIZZOU'}, 'Kentucky': {ink: W, edge: 'none'}, 'Vanderbilt': {ink: 2, edge: 'none'}, 'Mississippi State': {ink: W, edge: 'none'},
    'Michigan': {near: 'MICHIGAN', far: 'MICHIGAN', ink: 2, edge: 'none'}, 'Michigan St': {near: 'MICHIGAN STATE', bg: GRASS, ink: W, edge: 'none'}, 'Penn State': {near: 'PENN STATE', far: 'PENN STATE', ink: W, edge: 'none'},
    'Nebraska': {ink: W, edge: 'none', far: 'HUSKERS'}, 'Iowa': {bg: '#000000', ink: 2, edge: 'none', near: 'IOWA', logo: 'near'}, 'Wisconsin': {ink: W, edge: 'none'}, 'Washington': {ink: 2, edge: W},
    'Oregon': {ink: 2, edge: 'none'}, 'USC': {ink: 2, edge: 'none'}, 'Illinois': {ink: W, edge: 2, far: 'ILLINI'}, 'Indiana': {ink: W, edge: 'none'}, 'Rutgers': {ink: W, edge: K},
    'Florida State': {ink: 2, edge: 'none'}, 'Clemson': {near: 'CLEMSON', far: 'TIGERS', ink: W, edge: 2, logo: 'both'}, 'NC State': {near: 'NC STATE', ink: W, edge: 'none'},
    'Kansas': {art: 'wheat', near: 'KANSAS', far: 'KANSAS', ink: W, edge: K}, 'Kansas State': {near: 'K-STATE', far: 'K-STATE', ink: W, edge: 'none', logo: 'both', flat: W}, 'Colorado': {bg: '#000000', ink: 2, edge: 'none'},
    'Oklahoma State': {near: 'OKLAHOMA STATE', far: 'OKLAHOMA STATE', bg: 1, ink: K, edge: 'none'}, 'Arizona': {ink: W, edge: 'none'}, 'Texas Tech': {ink: W, edge: K}, 'West Virginia': {bg: 2, ink: 1, edge: 'none', art: 'lines', stripe: ['#EAAA00']},
    'UCF': {bg: '#000000', ink: 2, edge: 'none', near: 'UCF'}, 'Cincinnati': {bg: 2, ink: W, edge: K}, 'Boise State': {bg: 2, ink: 1, edge: W}, 'Colorado State': {ink: W, edge: 'none'},
    'Wyoming': {bg: 2, ink: 1, edge: 'none', art: 'peaks'}, 'Coastal Carolina': {bg: 2, ink: K, edge: 'none'}, 'Rice': {ink: W, edge: 'none'}, 'Fresno State': {ink: W, edge: 'none'}, 'Eastern Michigan': {ink: W, edge: 'none'}, 'Eastern Washington': {bg: '#000000', ink: W, edge: 1}
  };
  // 5 x 7 block letters. The outer rows and columns become the strokes, whatever the size.
  var FONT = {A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 10001 11110 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 10000 11110 10000 10000 11111', F: '11111 10000 10000 11110 10000 10000 10000', G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 10001 11111 10001 10001 10001', I: '111 010 010 010 010 010 111', J: '00011 00001 00001 00001 10001 10001 01110', K: '10001 10010 10100 11000 10100 10010 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 11001 10101 10011 10011 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 01010 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 01010 01010 00100 01010 01010 10001', Y: '10001 10001 01010 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
    0: '01110 10001 10001 10001 10001 10001 01110', 1: '010 110 010 010 010 010 111', 2: '11110 00001 00001 01110 10000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '10001 10001 10001 11111 00001 00001 00001', 5: '11111 10000 10000 11110 00001 00001 11110', 6: '01111 10000 10000 11110 10001 10001 01110', 7: '11111 00001 00010 00100 00100 00100 00100', 8: '01110 10001 10001 01110 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 11110',
    '&': '01100 10010 10100 01000 10101 10010 01101', '-': '000 000 000 111 000 000 000', "'": '1 1 0 0 0 0 0', '.': '0 0 0 0 0 0 1', '(': '01 10 10 10 10 10 01', ')': '10 01 01 01 01 01 10', '/': '001 001 001 010 100 100 100',
    l: '110 010 010 010 010 010 111', e: '00000 00000 01110 10001 11111 10000 01111', i: '1 0 1 1 1 1 1', s: '00000 00000 01111 10000 01110 00001 11110'};
  function lum(h) { var c = rgb(h); return c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1; }
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function apart(a, b) { a = rgb(a); b = rgb(b); return Math.abs(a[0] - b[0]) * 0.3 + Math.abs(a[1] - b[1]) * 0.6 + Math.abs(a[2] - b[2]) * 0.1; }
  // Everything to paint for one end. team: {name, mascot, primary, secondary}
  function plan(team, other) {
    var l = LOOK[team.name] || {}, use = function (v, d) { return v === 1 ? team.primary : v === 2 ? team.secondary : v || d; }, bg = other && l.farBg || use(l.bg, team.primary), back = bg === GRASS ? '#4f8f23' : bg;
    var ink = use(l.ink, apart(team.secondary, back) > 60 ? team.secondary : lum(back) > 150 ? K : W); if (apart(ink, back) < 30) ink = lum(back) > 150 ? K : W;
    var words = other ? l.far != null ? l.far : String(team.mascot || team.name).toUpperCase() : l.near != null ? l.near : String(team.name).toUpperCase();
    return {bg: bg, ink: ink, edge: l.edge === 'none' ? '' : use(l.edge, lum(ink) > 120 ? lum(back) > 90 ? K : '' : W), words: words, slant: !!l.slant, art: l.farArt ? other ? l.farArt : '' : l.art || '', stripe: l.stripe, full: !!l.full, flat: l.flat, logo: l.logo === 'both' || l.logo === 'near' && !other};
  }

  // ---- Block letters ----------------------------------------------------------------------------------
  // cols x rows is a glyph's size in blocks, s the stroke. Strokes keep their width; the insides stretch.
  function cut(total, parts, s, mid) { // how many blocks each of the 5 columns or 7 rows gets
    var fixed = parts === 7 ? [0, 3, 6] : parts === 5 ? mid && total >= s * 3 + 2 ? [0, 2, 4] : [0, 4] : parts === 3 ? [1] : [], n = parts - fixed.length, out = [], left = total - fixed.length * s, i, k = 0; if (parts < 3) { for (i = 0; i < parts; i++) out.push(Math.floor(total * (i + 1) / parts) - Math.floor(total * i / parts)); return out; }
    for (i = 0; i < parts; i++) if (fixed.indexOf(i) >= 0) out.push(s); else { out.push(Math.max(0, Math.floor(left * (k + 1) / n) - Math.floor(left * k / n))); k++; } return out;
  }
  function glyph(put, ch, x, y, w, h, s, sv) {
    var rows = (FONT[ch] || FONT[ch.toUpperCase()] || FONT['-']).split(' '), cs = cut(w, rows[0].length, s, 'MWVYXT'.indexOf(ch) >= 0), rs = cut(h, 7, sv), yy = y;
    rows.forEach(function (r, j) { var xx = x; for (var i = 0; i < r.length; i++) { if (r[i] === '1') { var more = r[i - 1] !== '1' && r[i + 1] !== '1' && cs[i] < s ? s - cs[i] : 0, at = Math.max(x, Math.min(x + w - cs[i] - more, xx - Math.floor(more / 2))); put(at, yy, cs[i] + more, rs[j]); } xx += cs[i]; } yy += rs[j]; });
  }
  // Fits text into a box w x h blocks and returns the filled cells as a set: {cells, w, h}
  function layout(text, w, h, slant) {
    var gap = w > 100 ? 3 : text.length > 11 ? 1 : 2, lean = slant ? Math.floor(h / 10) : 0, units = 0, space = 0.55, i, ch; w -= lean;
    var wide = function (c) { var n = (FONT[c] || FONT[c.toUpperCase()] || FONT['-']).split(' ')[0].length; return n === 5 ? (/[MW]/.test(c) ? 1.18 : 1) : n === 3 ? 0.62 : 0.34; };
    for (i = 0; i < text.length; i++) units += text[i] === ' ' ? space : wide(text[i]);
    var u = Math.min((w - gap * (text.length - 1)) / units, h * 0.95), s = Math.max(1, Math.min(w > 100 ? 9 : 6, Math.round(u * 0.29))), sv = w > 100 ? Math.max(s, Math.min(9, Math.round(s * 1.4))) : Math.max(s, Math.min(6, Math.round(h * 0.16))), x = 0, map = {};
    if (u < 7 && w <= 100) sv = Math.max(2, Math.min(4, s + 1));
    function put(px, py, pw, ph) { for (var b = 0; b < ph; b++) for (var a = 0; a < pw; a++) map[(px + a + Math.round(lean * (1 - (py + b) / h))) + ',' + (py + b)] = 1; }
    for (i = 0; i < text.length; i++) { ch = text[i]; if (ch === ' ') { x += Math.max(1, Math.round(u * space)); continue; } var gw = Math.max(ch === "'" || ch === 'i' ? 1 : 3, Math.round(u * wide(ch))); glyph(put, ch, x, 0, gw, h, s, sv); x += gw + gap; }
    return {cells: map, w: x - gap + lean, h: h};
  }
  // Words centered on (cx, cy), at most w x h, all in field pixels.
  function letters(g, text, cx, cy, w, h, ink, edge, slant, px) {
    text = String(text); if (!text) return;
    // The collegiate block font the high school and NFL fields use. The drawn letters below are the fallback.
    var B = root.RBC27HighSchoolFields, face = B && B.block && B.block(text, Math.floor(w) + 8, Math.floor(h) + 6, ink, edge, slant);
    if (face) { g.imageSmoothingEnabled = false; g.drawImage(face, Math.round(cx - face.width / 2), Math.round(cy - face.height / 2)); return; }
    // Long names get a finer block, or the letters would close up.
    if (!px) px = (w / PX - 2 * (text.length - 1)) / text.length < 8.5 ? 1 : PX;
    // Letters stay in proportion: a long name is shorter, not just thinner.
    h = Math.min(h, Math.max(34, w / text.length * 4.1)); var e = edge ? 1 : 0, L = layout(text, Math.floor(w / px) - e * 2, Math.floor(h / px) - e * 2, slant), x0 = Math.round((cx - L.w * px / 2) / px) * px, y0 = Math.round((cy - L.h * px / 2) / px) * px, k;
    if (edge) { g.fillStyle = edge; for (k in L.cells) { var a = k.split(','); g.fillRect(x0 + (a[0] - 1) * px, y0 + (a[1] - 1) * px, px * 3, px * 3); } }
    g.fillStyle = ink; for (k in L.cells) { a = k.split(','); g.fillRect(x0 + a[0] * px, y0 + a[1] * px, px, px); }
  }
  // A logo shrunk onto the same blocks.
  function stamp(g, logo, cx, cy, w, h, flat) { // flat: one color, for a logo that would sink into the paint
    var k = Math.min(w / logo.naturalWidth, h / logo.naturalHeight), a = Math.max(1, Math.round(logo.naturalWidth * k / PX)), b = Math.max(1, Math.round(logo.naturalHeight * k / PX)), c = root.document.createElement('canvas'), q = c.getContext('2d'); c.width = a; c.height = b;
    q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(logo, 0, 0, a, b); var d = q.getImageData(0, 0, a, b); for (var i = 3; i < d.data.length; i += 4) { d.data[i] = d.data[i] < 110 ? 0 : 255; if (flat) { var f = rgb(flat), t = lum('#' + [0, 1, 2].map(function (n) { return ('0' + d.data[i - 3 + n].toString(16)).slice(-2); }).join('')) > 150; for (var n = 0; n < 3; n++) d.data[i - 3 + n] = f[n]; if (t) d.data[i] = 0; } } q.putImageData(d, 0, 0);
    g.imageSmoothingEnabled = false; g.drawImage(c, Math.round((cx - a * PX / 2) / PX) * PX, Math.round((cy - b * PX / 2) / PX) * PX, a * PX, b * PX);
  }

  // On a canvas lying flat: w along the goal line, h deep.
  function draw(g, p, w, h, team, logo) {
    var i, j, x, y, cols = Math.ceil(w / PX), rows = Math.ceil(h / PX), dot = function (a, b, c, n, m) { g.fillStyle = c; g.fillRect(a * PX, b * PX, (n || 1) * PX, (m || 1) * PX); };
    g.imageSmoothingEnabled = false; if (p.bg !== GRASS) { g.fillStyle = p.bg; g.fillRect(0, 0, w, h); }
    var cx = w / 2, cy = h / 2, tw = w - 12, th = 70;
    if (p.art === 'checker') for (i = 0; i * 10 < cols; i++) for (j = 0; j < 5; j++) dot(i * 10, j * 10, (i + j) % 2 ? W : team.primary, 10, 10);
    if (p.art === 'slash') { var m = p.full ? 0 : 5, gap = cols / 9; for (i = 0; i < 9; i++) for (y = m; y < rows - m; y++) dot(Math.round(gap * (i + 0.5) + (rows / 2 - y) * 0.9), y, '#eef4ea', 2, 1); }
    if (p.art === 'stripe') { p.stripe.forEach(function (c, k) { dot(Math.round(cols * 0.36) + k * 5, 0, c, 5, 6); }); cy = h * 0.57; th = 64; }
    if (p.art === 'lines') { [3, 6].forEach(function (b) { dot(0, b, p.stripe[0], cols, 1); dot(0, rows - b - 1, p.stripe[0], cols, 1); }); th = 58; }
    if (p.art === 'peaks') { for (x = 0; x < cols; x++) { var t = Math.max(9 - Math.abs(x % 28 - 14) * 0.75, 12 - Math.abs((x + 11) % 37 - 18) * 0.8, 3); dot(x, rows - Math.round(t), team.primary, 1, Math.round(t)); if (t > 9) dot(x, rows - Math.round(t), W, 1, Math.round(t) - 8); } cy = h * 0.4; th = 62; }
    if (p.art === 'wheat') { // one stalk from pylon to pylon, the word on top
      var c1 = '#3f86e6', c2 = '#8fbcf5'; for (x = 2; x < cols - 2; x++) dot(x, 24 + Math.round(Math.sin(x / 14) * 2), c1, 1, 2);
      for (i = 0; i < 9; i++) { x = 16 + i * 7; [-1, 1].forEach(function (s) { for (j = 0; j < 9; j++) dot(x + j, 25 + s * (3 + j) + Math.round(Math.sin((x + j) / 14) * 2), j % 3 ? c1 : c2, 4, 3); }); }
    }
    if (p.art === 'diamonds') { // a white diamond around every letter
      var n = p.words.length, step = cols / n, half = step / 2; for (i = 0; i < n; i++) { var mx = Math.round(step * (i + 0.5)); for (y = -22; y <= 22; y++) { var r = Math.round((22 - Math.abs(y)) * half / 22 * 1.02); dot(mx - r, 25 + y, W, 2, 1); dot(mx + r - 2, 25 + y, W, 2, 1); } letters(g, p.words[i], mx * PX, h / 2, 15, 30, p.ink, '', false, 1); }
      dot(0, 1, W, cols, 1); dot(0, rows - 2, W, cols, 1); return;
    }
    if (p.art === 'palms') { // a palmetto before the word
      [[7]].forEach(function (q) { x = q[0]; dot(x, 24, W, 2, 13); dot(x - 3, 37, W, 8, 1); ['..##..##..', '.#..##..#.', '#.######.#', '.##.##.##.', '#..####..#', '..#.##.#..'].forEach(function (r, b) { for (var a = 0; a < r.length; a++) if (r[a] === '#') dot(x - 4 + a, 17 + b, W); }); }); cx = w / 2 + 12; tw -= 26;
    }
    if (p.logo && logo) { stamp(g, logo, 24, h / 2, 42, 60, p.flat); cx = w / 2 + 22; tw -= 46; }
    letters(g, p.words, cx, cy, tw, th, p.ink, p.edge, p.slant);
  }
  var api = {LOOK: LOOK, FONT: FONT, plan: plan, draw: draw, letters: letters, layout: layout, stamp: stamp, GRASS: GRASS};
  root.RL27Endzones = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
