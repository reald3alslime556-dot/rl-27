/*
 * RL 27: what each school paints in its end zones.
 *
 * Most schools: the school at one end, the nickname at the other, big letters
 * on the school color, no box around them. Known designs are listed in LOOK
 * (checked Dec 2026 against the schools' own pages and press coverage; a
 * school that is not listed gets the usual layout in its exact colors).
 * A picture in fields/endzones/real wins over all of it (rl27-bowls.js).
 *
 *   near/far  words            bg/ink/edge  colors: a hex, or 1/2 for the school's own
 *   slant     leaning letters  script       handwriting       art  checker, slash, stripe, lines, peaks, claw
 *   logo      logo beside the word
 */
(function (root) {
  'use strict';
  var W = '#ffffff', K = '#14141f', GRASS = 'grass';
  var LOOK = {
    'Tennessee': {art: 'checker', near: '', far: ''},
    'Notre Dame': {art: 'slash', bg: GRASS, near: '', far: ''},
    'Kent State': {art: 'slash', bg: GRASS, near: '', far: '', full: 1},
    'Ohio State': {ink: W, edge: K, art: 'stripe', stripe: [K, W, '#BA0C2F', W, K]},
    'Alabama': {slant: 1, ink: W}, 'Florida State': {ink: 2}, 'Colorado State': {ink: W}, 'Vanderbilt': {ink: 2},
    'Michigan': {near: 'MICHIGAN', far: 'MICHIGAN', ink: 2}, 'Ole Miss': {near: 'Ole Miss', far: 'Ole Miss', script: 1, bg: 2, ink: 1, edge: W},
    'Penn State': {near: 'PENN STATE', far: 'PENN STATE', ink: W}, 'Wisconsin': {ink: W}, 'Kentucky': {ink: W}, 'Michigan St': {near: 'MICHIGAN STATE', bg: GRASS, ink: W, edge: 'none'},
    'Iowa': {bg: '#000000', ink: 2, near: 'IOWA', logo: 'near'}, 'Clemson': {near: 'CLEMSON', far: 'TIGERS', ink: W, edge: 2, logo: 'both'},
    'Eastern Michigan': {ink: W}, 'Boise State': {bg: 2, ink: 1, edge: W}, 'West Virginia': {bg: 2, ink: 1, art: 'lines', stripe: ['#EAAA00']},
    'Wyoming': {bg: 2, ink: 1, art: 'peaks'}, 'Coastal Carolina': {bg: 2, ink: K}, 'Rice': {near: 'Rice', far: 'Owls', script: 1, ink: W}, 'Fresno State': {ink: W},
    'LSU': {bg: 2, ink: 1, near: 'LSU'}, 'Texas A&M': {near: 'TEXAS A&M', ink: W}, 'Texas': {ink: W, edge: 'none'}, 'Georgia': {ink: W, edge: K}, 'Pitt': {near: 'PITT', far: '', farArt: 'slash', farBg: GRASS, ink: 2},
    'USC': {ink: 2}, 'Oregon': {bg: 1, ink: 2}, 'California': {ink: 2}, 'Cincinnati': {bg: 2, ink: W, edge: K}, 'Missouri': {bg: '#000000', ink: 2, near: 'MIZZOU'}
  };
  function rgb(h) { return [1, 3, 5].map(function (i) { return parseInt(h.slice(i, i + 2), 16); }); }
  function lum(h) { var c = rgb(h); return c[0] * 0.3 + c[1] * 0.6 + c[2] * 0.1; }
  function far(a, b) { a = rgb(a); b = rgb(b); return Math.abs(a[0] - b[0]) * 0.3 + Math.abs(a[1] - b[1]) * 0.6 + Math.abs(a[2] - b[2]) * 0.1; }
  // Everything to paint for one end. team: {name, mascot, primary, secondary}
  function plan(team, other) {
    var l = LOOK[team.name] || {}, use = function (v, d) { return v === 1 ? team.primary : v === 2 ? team.secondary : v || d; }, bg = other && l.farBg || use(l.bg, team.primary), back = bg === GRASS ? '#4f8f23' : bg;
    var ink = use(l.ink, far(team.secondary, back) > 60 ? team.secondary : lum(back) > 150 ? K : W); if (far(ink, back) < 40) ink = lum(back) > 150 ? K : W;
    var words = other ? l.far != null ? l.far : String(team.mascot || team.name).toUpperCase() : l.near != null ? l.near : String(team.name).toUpperCase();
    return {bg: bg, ink: ink, edge: l.edge === 'none' ? '' : use(l.edge, lum(ink) > 120 ? lum(back) > 90 ? K : '' : W), words: words, slant: !!l.slant, script: !!l.script, art: other && l.farArt || l.farArt && !other ? (other ? l.farArt : l.art || '') : l.art || '', stripe: l.stripe, full: !!l.full, logo: l.logo === 'both' || l.logo === 'near' && !other};
  }
  // On a canvas lying flat: w along the goal line, h deep, the goal line at the bottom.
  function draw(g, p, w, h, team, logo) {
    var i, j, n;
    if (p.bg !== GRASS) { g.fillStyle = p.bg; g.fillRect(0, 0, w, h); }
    if (p.art === 'checker') { n = h / 5; for (i = 0; i * n < w; i++) for (j = 0; j < 5; j++) { g.fillStyle = (i + j) % 2 ? '#ffffff' : team.primary; g.fillRect(Math.round(i * n), Math.round(j * n), Math.ceil(n), Math.ceil(n)); } }
    if (p.art === 'slash') { var gap = w / 9, run = h * 0.9; g.strokeStyle = '#e8efe4'; g.lineWidth = 3; g.beginPath(); for (i = 0; i < 9; i++) { var x = gap * (i + 0.5), m = p.full ? 0 : 9; g.moveTo(x - run * 0.45, h - m); g.lineTo(x + run * 0.45, m); } g.stroke(); }
    if (p.art === 'stripe') { p.stripe.forEach(function (c, k) { g.fillStyle = c; g.fillRect(w * 0.36 + k * w * 0.056, 0, w * 0.056 + 1, 12); }); }
    if (p.art === 'lines') { g.fillStyle = p.stripe[0]; [5, 10].forEach(function (y) { g.fillRect(0, y, w, 2); g.fillRect(0, h - y - 2, w, 2); }); }
    if (p.art === 'peaks') { g.fillStyle = team.primary; g.beginPath(); g.moveTo(0, h); [0.55, 0.3, 0.62, 0.24, 0.5, 0.16, 0.58, 0.3, 0.6, 0.22, 0.52, 0.34, 0.6].forEach(function (y, k, all) { g.lineTo(k / (all.length - 1) * w, h * (0.62 + y * 0.45)); }); g.lineTo(w, h); g.fill(); }
    if (!p.words) return;
    var left = p.logo && logo ? 46 : 0, room = w - left - 12, size = p.art === 'stripe' ? 66 : p.art === 'peaks' || p.art === 'lines' ? 58 : 72, y = p.art === 'stripe' ? h * 0.58 : p.art === 'peaks' ? h * 0.4 : h * 0.53;
    if (left) { var k = Math.min(42 / logo.naturalWidth, 60 / logo.naturalHeight), lw = logo.naturalWidth * k, lh = logo.naturalHeight * k; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(logo, 26 - lw / 2, h / 2 - lh / 2, lw, lh); }
    // Letters are painted tall and stretched or squeezed to fill the end zone, like the real stencils.
    var c = root.document.createElement('canvas'), q = c.getContext('2d'), face = p.script ? 'italic 700 90px "Brush Script MT","Segoe Script","Snell Roundhand",Georgia,serif' : (p.slant ? 'italic ' : '') + '900 90px "Arial Black","Arial Narrow",Arial,sans-serif';
    q.font = face; var tw = Math.ceil(q.measureText(p.words).width) + 24; c.width = tw; c.height = 110; q.font = face; q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round'; if (p.edge) { q.strokeStyle = p.edge; q.lineWidth = 12; q.strokeText(p.words, tw / 2, 57); } q.fillStyle = p.ink; q.fillText(p.words, tw / 2, 57);
    // From the top of the capitals to the bottom, whatever the font.
    var d = q.getImageData(0, 0, tw, 110).data, top = 110, bottom = 0, a = tw, b = 0; for (i = 3; i < d.length; i += 4) if (d[i] > 120) { j = (i - 3) / 4; var yy = Math.floor(j / tw), xx = j % tw; if (yy < top) top = yy; if (yy > bottom) bottom = yy; if (xx < a) a = xx; if (xx > b) b = xx; }
    if (bottom <= top) return; var natural = (b - a) * size / (bottom - top), wide = Math.min(room, natural * 1.7), o = root.document.createElement('canvas'); o.width = Math.round(wide); o.height = size; var z = o.getContext('2d'); z.imageSmoothingQuality = 'high'; z.drawImage(c, a, top, b - a + 1, bottom - top + 1, 0, 0, o.width, size);
    var im = z.getImageData(0, 0, o.width, size), v = im.data, inkc = rgb(p.ink), edgec = rgb(p.edge || p.ink); for (i = 0; i < v.length; i += 4) { if (v[i + 3] < 128) { v[i + 3] = 0; continue; } var e1 = Math.abs(v[i] - inkc[0]) + Math.abs(v[i + 1] - inkc[1]) + Math.abs(v[i + 2] - inkc[2]), e2 = Math.abs(v[i] - edgec[0]) + Math.abs(v[i + 1] - edgec[1]) + Math.abs(v[i + 2] - edgec[2]), t = e1 <= e2 ? inkc : edgec; v[i] = t[0]; v[i + 1] = t[1]; v[i + 2] = t[2]; v[i + 3] = 255; } z.putImageData(im, 0, 0);
    g.drawImage(o, Math.round(left + 6 + (room - o.width) / 2), Math.round(y - size / 2));
  }
  var api = {LOOK: LOOK, plan: plan, draw: draw, GRASS: GRASS};
  root.RL27Endzones = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
