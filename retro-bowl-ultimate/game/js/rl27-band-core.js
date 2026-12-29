/*
 * RL 27 marching bands: the songs. Plain code (tests/rl27-band.test.cjs).
 *
 * SONGS holds old fight songs whose tunes were published before 1929 (public
 * domain), melody and chords only, in ABC-style text. The parts around them are
 * our own. A school with no old tune of its own gets a march written here from
 * its team number: the same school always gets the same song.
 *
 * mel: notes, | between bars. L is the length of a plain note in beats.
 * ch: a chord a bar, + splits a bar in two. bar: beats in a bar.
 */
(function (root) {
  'use strict';
  var SONGS = {
    victors: {t: 'THE VICTORS', y: 1898, key: 'Bb', L: 1, bar: 2, bpm: 138, mel: 'd2|Bc|dB|cd|e2|cd|ec|de|f2|g2|de|Bc|d2|cB|f2-|f2|d2|Bc|dB|cd|e2|cd|ec|de|f2|g2|de|Bc|df|dc|B2-|B2', ch: 'Bb Bb Bb F7 F7 F7 F7 Bb Bb Eb Bb Gm Bb C7 F7 F7 Bb Bb Bb F7 F7 F7 F7 Bb Bb Eb Bb Eb Bb F7 Bb Bb'},
    wisconsin: {t: 'ON, WISCONSIN!', y: 1909, key: 'G', L: 1, bar: 2, bpm: 136, mel: 'd3/2^c/|ed|g3/2f/|ag|bb|bb|b2-|b2|a3/2^g/|ab|=g3/2a/|bg/g/|fe|fg|a2-|a2|d3/2^c/|ed|g3/2f/|ag|ag|a^a|b2-|b2|c\'2|ga|bc\'|d\'e\'|b2|a2|g2-|g2', ch: 'G G G G G G G G D7 D7 G E7 A7 A7 D7 D7 G G G G D7 D7 G G7 C C G E7 G D7 G G'},
    notredame: {t: 'VICTORY MARCH', y: 1908, key: 'F', L: 1, bar: 4, bpm: 268, mel: 'A4|^G2A2|BB2A|B4|BB2B|A2B2|cc2=B|c4|d2f2|e2d2|c2A2|F4|AG2^F|A2G2|^FG3|c4|AA2A|^G2A2|BB2A|B4|BB2B|A2B2|cc2=B|c4|d2f2|e2d2|c2A2|F2G2|Ac2B|A2G2|F4-|F4', ch: 'F F C7 C7 C7 C7 F F7 Bb Bb F Dm G7 G7 C7 C7 F F C7 C7 C7 C7 F F7 Bb Bb F Dm F C7 F F'},
    sooner: {t: 'BOOMER SOONER', y: 1905, key: 'C', up: -2, L: 1, bar: 2, bpm: 136, mel: 'E3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|Gc-|cE3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|c2-|c2', ch: 'C C C C G7 G7 C C C C C C G7 G7 C C'},
    boola: {t: 'BOOLA BOOLA', y: 1901, key: 'C', up: 1, L: 1, bar: 2, bpm: 126, mel: 'E3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|Gc-|cE3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|c2-|c2', ch: 'C C C C G7 G7 C C C C C C G7 G7 C C'},
    buckeye: {t: 'BUCKEYE BATTLE CRY', y: 1919, key: 'Ab', L: 1, bar: 2, bpm: 172, mel: 'e/e/=d/_d/|c2|=Bc|A/F/E-|E2|AA3/4A/4|B/AB/|d2-|d2|d2|cd|B/G/E-|E/G/F/_F/|EB|=AB|ce|ee|c2|=Bc|A/F/E-|EE|Ac|BA|d2-|dF/G/|A/GA/|_cB/A/|=c/=Bc/|ed|c2|B2|A2-|A2', ch: 'Ab Ab Ab Ab Ab Fm Bb7 Eb7 Eb7 Eb7 Eb7 Eb7 Eb7 Eb7 Eb7 Ab Eb7 Ab Ab Ab Ab F7 F7 Bbm Bbm Ab Abm Ab Ab F7 Eb7 Ab Ab'},
    oregon: {t: 'MIGHTY OREGON', y: 1916, key: 'Ab', L: 1, bar: 2, bpm: 132, mel: 'A3/2E/|AB|cA-|AA/G/|FA|BA|E2-|Ec/d/|cB|Ec|BA-|AG/A/|BF|c_c|B2-|Bc/B/|A3/2E/|AB|cA-|AA/G/|FG|AB|c2-|cc/c/|e=d|_dc|BF-|FA/B/|c/e/c-|cB|A2-|A2', ch: 'Ab Ab Ab Ab7 Db Db Ab Ab Ab Ab Ab F7 Bb7 Bb7 Eb7 Eb7 Ab Ab Ab Ab7 Db Db C7 C7 Ab F7 Bb7 Db Ab Eb7 Ab Ab'},
    army: {t: 'ON, BRAVE OLD ARMY TEAM', y: 1910, key: 'Eb', L: 1, bar: 4, bpm: 144, mel: 'e2Bc|G2/3F1/3E3|e2ce|f4|e2Bc|G2/3F1/3E2E2/3F1/3|G2/3B1/3e2/3B1/3GF|E4|e2Bc|G2/3F1/3E3|e2ce|f4|e2Bc|G2/3F1/3E2E2/3F1/3|G2/3B1/3e2/3B1/3GF|E4', ch: 'Eb Eb Ab Bb7 Eb Eb Eb+Bb7 Eb Eb Eb Ab Bb7 Eb Eb Eb+Bb7 Eb'},
    navy: {t: 'ANCHORS AWEIGH', y: 1906, key: 'D', L: 0.5, bar: 4, bpm: 152, mel: 'D4F2A2|B3FB4|d4e2A2|d8|B4d2B2|A2B2c2d2|^G2B2e2d2|c2A2G2E2|D4F2A2|B3FB4|d4e2A2|d8|B4d2B2|A2B2c2d2|f3/2A/^GAe3/2A/GA|d8', ch: 'D G D+A7 D G D E7 A7 D G D+A7 D G D D+A7 D'},
    glory: {t: 'GLORY, GLORY', y: 1862, key: 'D', L: 1, bar: 4, bpm: 168, mel: 'A3G|F3/2A/d3/2e/|f4|d4|B3c|d3/2c/d3/2B/|A4|F4|A3G|F3/2A/d3/2e/|f4|d4|e4|d2c2|d4-|d4', ch: 'D D D D G G D D D D F#7 Bm Em A7 D D'},
    wreck: {t: "RAMBLIN' WRECK", y: 1905, key: 'F', L: 1 / 3, bar: 2, bpm: 132, mel: 'C/C/|F2FF2G|A2AA2F|G2FF2G|F3-FzG|A2AA2B|c2cc2c|d2GG2A|G3-Gzc|d2dB2c|df2-fed|c2dc2A|c3-cAG|F2FF2G|A2AA2F|GGGF2E|F3-Fz', ch: 'F F F F F F G7 C7 Bb Bb F F F F C7 F'},
    texas: {t: 'THE EYES OF TEXAS', y: 1903, key: 'D', L: 0.5, bar: 4, bpm: 176, mel: 'd2d3/2A/d3/2A/d3/2e/|f4d4|g2g3/2f/d2e2|f8|d2d3/2A/d3/2A/d3/2e/|f4d2f2|f2e2e2f2|e8|e2e3/2d/e3/2d/f3/2e/|d4A4|g2g3/2f/d2e2|f8|B2B3/2c/d3/2c/d3/2c/|A4d4|f2e2d2c2|d8', ch: 'D D G D D Bm E7 A7 A7 D G F#7 G D A7 D'},
    virginia: {t: 'THE GOOD OLD SONG', y: 1895, key: 'D', L: 0.5, bar: 4, bpm: 144, mel: 'A,2|D3DD2F2|E3DE2F2|D3DF2A2|B6B2|A3FF2D2|E3DE2F2|D3B,B,2A,2|D6B2|A3FF2D2|E3DE2B2|A3FF2A2|B6B2|A3FF2D2|E3DE2F2|D3B,B,2A,2|D6', ch: 'D A7 D G D A7 G+A7 D D A7 D G D A7 G+A7 D'},
    ncstate: {t: 'RED AND WHITE MARCH', y: 1908, key: 'F', L: 1, bar: 4, bpm: 208, mel: 'cA|c2cA|c2cA|c3/2d/2cB|c2AB|cB2G|cB2G|F4-|F2cc|f2f2|c3c|d3/2e/2fd|c4|ff2e|d2ef|e4-|e2c2|f2f2|e3e|d3/2e/2fd|c2AB|cB2G|cB2G|F4-|F2', ch: 'F F F F C7 C7 F F Bb F Bb F Dm G7 C7 C7 Bb F Bb F C7 C7 F F'},
    tiger: {t: 'TIGER RAG', y: 1917, key: 'Bb', L: 0.25, bar: 4, bpm: 208, mel: 'f4f2d2B8|B2d2f2b2a2g2f2d2|f4f2d2B8|d2f2a2b2c\'4b4|f4f2d2B8|B2d2f2_a2f2d2B4|f4_a4f2d2B4|_a4f4d4B4|e2g2b4g2e2g4|b4g2e2g4b4|e2f2g2a2b2c\'2b2g2|b4=e2=g2b4g4|f4f2d2B8|c2e2f2a2c\'2a2f4|b2a2g2f2e2c2A4|B8B8', ch: 'Bb Bb Bb Bb Bb Bb7 Bb7 Bb7 Eb Eb Eb C7 Bb F7 F7 Bb'},
    davy: {t: 'GIVE MY REGARDS TO DAVY', y: 1904, key: 'D', L: 0.25, bar: 2, bpm: 132, mel: 'AB2cd2e2|d4c3A|BBBBc2c2|A8|AB2cd2B2|c2d2ecBA|d2B2c2d2|e8|AB2cd2e2|d4c3A|BBBBc2c2|A8|f^d2Bg2f2|e2^d2e=ded|f3dd2e2|d8', ch: 'D D G D D A7 E7 A7 D D G D B7 E7 D+A7 D'},
    swing: {t: 'THE SWING', y: 1910, key: 'Bb', L: 1, bar: 4, bpm: 216, mel: 'FGA|B2A2|G2A2|G_GF2-|FFGA|B2A2|G2F2|A^GA2|AA^AB|c2B2|A2G2|G_GF2-|FFGA|c2=B2|c2^c2|dz/B/AG|FFGA|B2A2|G2A2|G_GF2-|FFGA|B2A2|B2=B2|=BcG2|zG^FG|c2B2|A2G2|BGF2-|F=EF^F|G2^G2|A2d2|B4-|B4', ch: 'Bb Bb Bb Bb Bb Bb F7 F7 F7 F7 F7 F7 F7 F7 Bb F7 Bb Bb Bb Bb Bb Bb7 Eb Eb Eb Eb Bb G7 C7 F7 Bb Bb'}
  };
  // Whose song is whose. Everybody else gets a march of their own.
  var SCHOOL = {71: 'victors', 80: 'wisconsin', 99: 'notredame', 61: 'sooner', 206: 'boola', 76: 'buckeye', 130: 'oregon', 96: 'army', 50: 'navy', 142: 'glory', 140: 'glory', 129: 'glory', 36: 'wreck', 64: 'texas', 43: 'virginia', 39: 'ncstate', 33: 'tiger', 144: 'tiger', 201: 'davy'};
  // High schools borrow the famous ones, as they do in life.
  var BORROW = ['wisconsin', 'victors', 'notredame', 'swing', 'navy', 'army', 'sooner'];

  // ---- Reading ------------------------------------------------------------------------------------
  var STEP = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}, KEYS = {C: '', G: 'F#', D: 'F#C#', A: 'F#C#G#', F: 'Bb', Bb: 'BbEb', Eb: 'BbEbAb', Ab: 'BbEbAbDb', Db: 'BbEbAbDbGb'};
  function sign(key) { var o = {}; (KEYS[key].match(/../g) || []).forEach(function (q) { o[q[0]] = q[1] === '#' ? 1 : -1; }); return o; }
  function read(s) { // {notes: [[at, long, pitch]], beats, pick, bars: beats in each bar}
    var ks = sign(s.key), acc = {}, at = 0, notes = [], bars = [], here = 0, tie = null, re = /\||([_^=]?)([A-Ga-gz])([,']*)(\d*)(\/?)(\d*)(-?)/g, m, up = s.up || 0;
    function close() { bars.push(here); here = 0; acc = {}; }
    while ((m = re.exec(s.mel))) {
      if (m[0] === '|') { close(); continue; }
      var long = (m[4] ? Number(m[4]) : 1) / (m[5] ? (m[6] ? Number(m[6]) : 2) : 1) * s.L, low = m[2].toUpperCase(), p = null;
      if (m[2] !== 'z') { var k = m[2] + m[3]; if (m[1]) acc[k] = m[1] === '^' ? 1 : m[1] === '_' ? -1 : 0; p = 60 + STEP[low] + (m[2] !== low ? 12 : 0) + (m[3].match(/'/g) || []).length * 12 - (m[3].match(/,/g) || []).length * 12 + (acc[k] != null ? acc[k] : ks[low] || 0) + up; }
      if (p != null) { if (tie && tie[2] === p) tie[1] += long; else { notes.push([at, long, p]); } tie = m[7] ? notes[notes.length - 1] : null; }
      at += long; here += long;
    }
    close(); var pick = bars[0] < s.bar - 1e-6 ? bars.shift() : 0; return {notes: notes, beats: at, pick: pick, bars: bars, last: here};
  }
  function chord(name, up) { var m = /^([A-G])([#b]?)(m?)(7?)/.exec(name), r = (STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (up || 0) + 24) % 12, t = [r, r + (m[3] ? 3 : 4), r + 7]; if (m[4]) t.push(r + 10); return t.map(function (n) { return n % 12; }); }

  // ---- Writing: a sixteen bar march from a number -----------------------------------------------
  function dice(seed) { var a = (seed * 2654435761) >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var ROADS = [[1, 1, 5, 5, 5, 5, 1, 1, 1, 1, 4, 4, 1, 2, 5, 1], [1, 1, 4, 1, 1, 6, 2, 5, 1, 1, 4, 4, 1, 6, 5, 1], [1, 5, 1, 1, 4, 1, 2, 5, 1, 5, 1, 1, 4, 1, 5, 1], [1, 1, 1, 5, 5, 5, 5, 1, 1, 1, 7, 4, 4, 1, 5, 1]];
  var CELLS = [[2, 1, 1], [1.5, 0.5, 1, 1], [1, 1, 2], [1, 1, 1, 1], [1.5, 0.5, 1.5, 0.5], [2, 2], [1, 2, 1], [3, 1]], HOME = ['Bb', 'Eb', 'Ab', 'F', 'C', 'G'], FIRST = ['FIGHT ON', 'MARCH ON', 'STAND UP AND CHEER,', 'ONWARD', 'RAISE THE COLORS,', 'VICTORY FOR', 'HAIL TO', 'HERE COME THE'];
  function compose(seed) {
    var r = dice(seed * 7 + 11), key = HOME[Math.floor(r() * HOME.length)], tonic = STEP[key[0]] + (key[1] === 'b' ? -1 : 0), road = ROADS[Math.floor(r() * ROADS.length)], scale = [0, 2, 4, 5, 7, 9, 11], CH = {1: [0, 4, 7], 2: [2, 6, 9, 12], 4: [5, 9, 12], 5: [7, 11, 14, 17], 6: [9, 13, 16], 7: [0, 4, 7, 10]};
    var a = CELLS[Math.floor(r() * 5)], b = CELLS[1 + Math.floor(r() * 6)], c = CELLS[Math.floor(r() * CELLS.length)], base = 60 + tonic + (tonic > 7 ? -12 : 0), notes = [], at = 0, now = [4, 7, 12][Math.floor(r() * 3)], drift = r() < 0.5 ? 1 : -1, first = [];
    function tone(ch, near) { var best = 0, d = 99; CH[ch].forEach(function (t) { for (var o = -12; o <= 12; o += 12) { var v = t + o, e = Math.abs(v - near); if (v >= -1 && v <= 17 && e < d) { d = e; best = v; } } }); return best; }
    function walk(from, way) { var v = from + way, n = 0; while (scale.indexOf(((v % 12) + 12) % 12) < 0 && n++ < 3) v += way; return Math.max(-1, Math.min(17, v)); }
    for (var i = 0; i < 16; i++) {
      var ch = road[i], end = i === 7 || i === 15, again = i >= 8 && i < 12, cell = end ? [4] : i % 4 === 3 ? [2, 2] : i % 2 ? b : i >= 12 ? c : a, bar = [];
      if (again && road[i] === road[i - 8]) bar = first[i - 8].map(function (n) { return n.slice(); });
      else { var t = 0; cell.forEach(function (long, k) {
        if (k === 0 || long >= 2) { if (Math.abs(now) > 14 || now < 1) drift = now < 1 ? 1 : -1; now = tone(ch, now + (k ? 0 : drift * Math.floor(1 + r() * 4))); } else now = r() < 0.72 ? walk(now, r() < 0.7 ? drift : -drift) : tone(ch, now + drift * 4);
        if (i === 15) now = tone(1, 12) % 12 === 0 ? 12 : 12; if (i === 14 && k === cell.length - 1) now = 11; if (r() < 0.22) drift = -drift; bar.push([t, long, now]); t += long; }); }
      first[i] = bar; if (again) now = bar[bar.length - 1][2]; bar.forEach(function (n) { notes.push([at + n[0], n[1], base + n[2]]); }); at += 4;
    }
    // Two of the same note in a row stay separate, but never more than three.
    for (i = 3; i < notes.length; i++) if (notes[i][2] === notes[i - 1][2] && notes[i][2] === notes[i - 2][2] && notes[i][2] === notes[i - 3][2]) notes[i][2] += 12 <= 0 ? 0 : -(notes[i][2] - (base + tone(road[Math.floor(notes[i][0] / 4)], notes[i][2] - base - 5)));
    return {t: '', own: true, bar: 4, bpm: 184 + Math.floor(r() * 9) * 6, notes: notes, beats: 64, pick: 0, chords: road.map(function (q) { return [CH[q].map(function (v) { return (v + tonic + 24) % 12; })]; }), opener: FIRST[Math.floor(r() * FIRST.length)]};
  }
  function score(id) { // ready to play: notes, chords a bar, tempo
    var s = SONGS[id]; if (!s) return compose(Number(String(id).replace(/\D/g, '')) || 1); var o = read(s);
    return {t: s.t, y: s.y, bar: s.bar, bpm: s.bpm, notes: o.notes, beats: o.beats, pick: o.pick, bars: o.bars, chords: s.ch.split(' ').map(function (c) { return c.split('+').map(function (q) { return chord(q, s.up); }); }), triple: s.L < 0.4 && Math.abs(s.L - 1 / 3) < 0.01};
  }
  function pick(uid) { uid = Number(uid) || 0; if (SCHOOL[uid]) return SCHOOL[uid]; if (uid >= 1000000) { var r = dice(uid)(); if (r < 0.45) return BORROW[Math.floor(r / 0.45 * BORROW.length)]; } return 'own' + uid; }
  function title(uid, name) { var id = pick(uid), s = SONGS[id]; if (s) return s.t; var o = compose(Number(id.slice(3)) || 1).opener; return (/,$/.test(o) || !/THE$/.test(o) ? o + ' ' + String(name || 'TEAM').toUpperCase() : 'FIGHT ON ' + String(name || 'TEAM').toUpperCase()); }
  var api = {SONGS: SONGS, SCHOOL: SCHOOL, BORROW: BORROW, read: read, chord: chord, compose: compose, score: score, pick: pick, title: title};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27BandCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
