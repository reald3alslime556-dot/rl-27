/*
 * RL 27 touchdown show: broadcast-style graphics that burst out of the
 * scoreboard, in the scoring team's colors, then fold back into it.
 *
 * rl27-commentary.js calls RL27Touchdown.play(event) for every touchdown, live
 * or simulated. This file only draws, on its own canvas under the scoreboard.
 * It never changes the score, the clock or the length of a play, and leaves
 * early when you tap on, the extra point comes up or the replay starts.
 *
 * Each scoreboard belongs to a look (FAMILY -> LOOKS): its slant, how the plate
 * opens and how the letters arrive. All of it is RL 27's own art. Big moments
 * (long, late go-ahead, title game, your created player) open with a full
 * screen team wipe and get confetti.
 *
 * Try one from the console during a game: RL27Touchdown.play({side: 1, big: true})
 * Switch off: RL27Touchdown.enabled = false
 */
(function (root) {
  'use strict';
  if (!root || !root.RBC27 || root.RL27Touchdown) return;
  var R = root.RBC27, doc = root.document, W = 480, H = 270;
  var FAMILY = {espn: 'slab', nflespn: 'slab', abc: 'slab', cfp: 'gold', fox: 'steel', nflfox: 'steel', cbs: 'bars', nbc: 'glass', nflnbc: 'glass',
    usa: 'glass', tnt: 'neon', nfltnf: 'neon', nflnetflix: 'neon', cw: 'steel', flosports: 'neon', swactv: 'bars', simple: 'slab'};
  // slant: how far the plate leans. open: how it appears. type: how letters land.
  var LOOKS = {
    slab:  {slant: 0.34, open: 'split', type: 'rise', edge: '#ffffff', stripes: 3},
    steel: {slant: 0.5,  open: 'sweep', type: 'slam', edge: '#dfe7f2', stripes: 2},
    bars:  {slant: 0,    open: 'rows',  type: 'slide', edge: '#ffffff', stripes: 0},
    glass: {slant: 0.18, open: 'grow',  type: 'drop', edge: '#cfe9ff', stripes: 1},
    neon:  {slant: 0.26, open: 'sweep', type: 'rise', edge: null, stripes: 2},
    gold:  {slant: 0.3,  open: 'split', type: 'slam', edge: '#e9c46a', stripes: 3}
  };
  var OUT = 420, WIPE = 1000;
  var api = root.RL27Touchdown = {enabled: true, play: play, stop: function () { if (show) leave(); }, get active() { return !!show; }, LOOKS: LOOKS, FAMILY: FAMILY};
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = null, g = null, show = null;

  // ---- Small maths ------------------------------------------------------------
  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function span(t, from, len) { return clamp((t - from) / len, 0, 1); }
  function out(k) { return 1 - Math.pow(1 - k, 4); }
  function inn(k) { return k * k * k; }
  function smooth(k) { return k * k * (3 - 2 * k); }
  function pop(k) { var c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function rgb(hex) { var m = /^#?([0-9a-f]{6})/i.exec(String(hex || '')); if (!m) return null; var n = parseInt(m[1], 16); return [n >> 16, n >> 8 & 255, n & 255]; }
  function css(c, a) { return 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')'; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  function light(c) { return (c[0] * 299 + c[1] * 587 + c[2] * 114) / 1000; }
  function palette(team) {
    var base = rgb(team.color) || [30, 60, 120];
    if (light(base) < 26) base = mix(base, [90, 100, 130], 0.35);       // black still needs a shape
    if (light(base) > 205) base = mix(base, [40, 50, 80], 0.45);        // white text needs a floor
    var accent = rgb(team.secondary);
    if (!accent || Math.abs(light(accent) - light(base)) < 50) accent = light(base) > 120 ? [20, 26, 48] : mix(base, [255, 255, 255], 0.72);
    return {base: base, dark: mix(base, [4, 6, 15], 0.62), lit: mix(base, [255, 255, 255], 0.22), accent: accent};
  }

  // ---- The canvas ---------------------------------------------------------------
  function fit() {
    var game = doc.getElementById('canvas'), r = game.getBoundingClientRect();
    if (!r.width) return null;
    if (!canvas) {
      canvas = doc.createElement('canvas'); canvas.id = 'rl27-touchdown';
      canvas.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483645';
      g = canvas.getContext('2d');
    }
    if (!canvas.isConnected) doc.body.appendChild(canvas);
    var k = Math.min(2.7, r.width / W * Math.min(2, root.devicePixelRatio || 1));
    var w = Math.round(W * k), h = Math.round(w * r.height / r.width);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    canvas.style.left = r.left + 'px'; canvas.style.top = r.top + 'px'; canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
    H = W * r.height / r.width;
    g.setTransform(w / W, 0, 0, w / W, 0, 0);
    return r;
  }
  function font(px) { return px + 'px RBUBoot,RBCOperator8,monospace'; }
  function fitText(text, px, wide) {
    g.font = font(px);
    var w = g.measureText(text).width;
    return w > wide ? px * wide / w : px;
  }
  function word(text, x, y, px, color, align) {
    g.font = font(px); g.textAlign = align || 'left'; g.textBaseline = 'middle';
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(text, x + px * 0.07, y + px * 0.09);
    g.fillStyle = color; g.fillText(text, x, y);
  }
  // A leaning bar: x is its left edge at the bottom.
  function blade(x, y, w, h, slant) {
    var s = h * slant;
    g.beginPath(); g.moveTo(x + s, y); g.lineTo(x + w + s, y); g.lineTo(x + w, y + h); g.lineTo(x, y + h); g.closePath();
  }

  // ---- Starting and stopping --------------------------------------------------------
  function play(e) {
    e = e || {};
    var c = R.controller(), bug = root.RBCScorebug;
    if (!api.enabled || !c || !bug || !bug.look) return false;
    var look = null;
    try { look = bug.look(); } catch (err) { console.warn('[RL27] touchdown show', err); }
    if (!look || !fit()) return false;
    var side = e.side === 1 ? 1 : 0, big = e.big != null ? !!e.big :
      !!(e.mine || e.yards >= 40 || e.kind === 'title' || e.late && (e.swing === 'goahead' || e.swing === 'tying'));
    var ball = root.RBDefense && root.RBDefense.ball && root.RBDefense.ball();
    show = {c: c, start: root.performance.now(), end: 0, side: side, big: big && !calm, look: LOOKS[FAMILY[look.style] || 'slab'], team: look.teams[side], other: look.teams[1 - side],
      pal: palette(look.teams[side]), live: !!(ball && Number(ball.gmlstate) === 6), play: c.gmlplaystart_time, replay: false,
      name: String(e.player || ''), lines: details(e), score: [Number(c.gmlteam_score[side]) || 0, Number(c.gmlteam_score[1 - side]) || 0], bits: []};
    if (Number(e.pending)) show.score[0] += Number(e.pending); // live scores post after the celebration
    if (show.big) confetti();
    quiet();
    root.requestAnimationFrame(frame);
    return true;
  }
  function details(e) {
    var out = [];
    if (e.late && e.swing === 'goahead') out.push('GO-AHEAD SCORE');
    else if (e.late && e.swing === 'tying') out.push('TIES THE GAME');
    if (e.yards >= 1) out.push(Math.round(e.yards) + ' YARD TD');
    if (e.count > 1) out.push(e.count + ' TDS TODAY');
    if (!out.length) out.push(e.swing === 'goahead' ? 'TAKES THE LEAD' : e.swing === 'tying' ? 'TIES IT UP' : 'SIX POINTS');
    return out.slice(0, 2);
  }
  function confetti() {
    var p = show.pal, colors = [p.lit, p.accent, [255, 255, 255], p.base];
    for (var i = 0; i < 90; i++) {
      var left = i % 2 === 0;
      show.bits.push({x: left ? -4 : W + 4, y: H * (0.55 + Math.random() * 0.3), vx: (left ? 1 : -1) * (70 + Math.random() * 210), vy: -(120 + Math.random() * 190),
        w: 2 + Math.random() * 3, h: 1.5 + Math.random() * 2, a: Math.random() * 6, spin: 4 + Math.random() * 8, at: 250 + Math.random() * 500, c: colors[i % 4]});
    }
  }
  function leave() { if (show && !show.end) show.end = root.performance.now(); }
  // The stock TOUCHDOWN lettering would sit under the plate, so it stays hidden.
  function quiet() {
    try {
      var list = root.GetWithArray(root.YYASSET_REF(0x71)) || [];
      for (var k in list) { var m = list[k]; if (m && m.gmlflash && m.gmlcol === 65535 && m.visible) m.visible = false; }
    } catch (_) {}
  }
  // Has the game moved on? Then so do we.
  function moved(s) {
    var c = R.controller();
    if (!c || c !== s.c) return 'gone';
    var st = Number(c.gmlstate);
    if (st === 10) return ''; // paused
    if (st === 3) return 'out';
    if (!s.live) return '';
    if (c.gmlplaystart_time !== s.play) return 'out';
    try { if (root.instance_exists(root.YYASSET_REF(0x4f))) return 'out'; } catch (_) {}
    var b = root.RBDefense.ball();
    return st === 2 && b && Number(b.gmlstate) !== 6 ? 'out' : '';
  }

  function frame(now) {
    var s = show;
    if (!s) return;
    var why = moved(s), t = now - s.start, box = why === 'gone' ? null : fit(), last = s.big ? 4600 : 3900;
    if (!box) { finish(); return; }
    if (!s.end && (why || t > last)) s.end = now;
    var gone = s.end ? span(now, s.end, OUT) : 0;
    if (gone >= 1) { finish(); return; }
    quiet();
    g.clearRect(0, 0, W, H);
    try { paint(s, t, gone, box); } catch (err) { console.warn('[RL27] touchdown show', err); finish(); return; }
    root.requestAnimationFrame(frame);
  }
  function finish() { show = null; if (canvas) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); } }

  // ---- The show ---------------------------------------------------------------------
  // Where the scoreboard is, in our own 480-wide space.
  function dock(box) {
    var bug = null, air = 0;
    // FOX leaves clear room above its bar for the tilted logos.
    try { var l = root.RBCScorebug.look(); bug = l.rect; if (l.style === 'fox') air = 0.36; } catch (_) {}
    var k = W / box.width;
    if (!bug || !bug.width) return {x: W / 2, y: H - 27, w: 170};
    return {x: clamp((bug.left + bug.width / 2 - box.left) * k, 120, W - 120), y: clamp((bug.top + bug.height * air - box.top) * k, 90, H - 14), w: bug.width * k};
  }
  function paint(s, t, gone, box) {
    var d = dock(box), base = s.big ? 620 : 0;
    if (s.bits.length) paper(s, t, 1 - gone);
    banner(s, t - base, inn(gone), d);
    if (s.big && !gone) wipe(s, t);
  }

  // Full-screen team wipe: slashes cross the screen with the logo on them.
  function wipe(s, t) {
    if (t > WIPE) return;
    var p = s.pal, a = smooth(span(t, 0, 380)), b = smooth(span(t, 600, 400)), lean = 110, colors = [css(p.accent), css(p.dark), css(p.base), css(p.base)];
    for (var i = 0; i < 4; i++) {
      // Every slash has its own small delay in and out, so edges never line up.
      var from = -lean + (W + lean * 2) * smooth(span(t, 330 + (3 - i) * 0 + i * 55 + 210, 400)), to = -lean + (W + lean * 2) * smooth(span(t, i * 55, 360));
      if (to <= from) continue;
      g.fillStyle = colors[i];
      g.beginPath(); g.moveTo(from + lean, 0); g.lineTo(to + lean, 0); g.lineTo(to - lean * 0.2, H); g.lineTo(from - lean * 0.2, H); g.closePath(); g.fill();
      if (i === 3) {
        g.save(); g.clip();
        g.fillStyle = css(p.lit, 0.5);
        for (var x = -H; x < W + H; x += 26) { g.beginPath(); g.moveTo(x + t * 0.04, 0); g.lineTo(x + 9 + t * 0.04, 0); g.lineTo(x - 60 + 9 + t * 0.04, H); g.lineTo(x - 60 + t * 0.04, H); g.fill(); }
        var k = pop(span(t, 210, 330)), size = 150 * (k + b * 0.35);
        emblem(s.team, W / 2 + b * 60, H / 2 - 6, size, span(t, 190, 120));
        g.restore();
      }
    }
  }
  function emblem(team, x, y, size, alpha) {
    if (alpha <= 0 || size <= 1) return;
    var img = team.logo, w = img && (img.naturalWidth || img.width), h = img && (img.naturalHeight || img.height);
    g.save(); g.globalAlpha *= alpha;
    if (w && h) {
      var k = size / Math.max(w, h);
      g.imageSmoothingEnabled = false;
      g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = size * 0.09; g.shadowOffsetY = size * 0.05;
      g.drawImage(img, x - w * k / 2, y - h * k / 2, w * k, h * k);
    } else word(initials(team.name), x, y, size * 0.5, '#fff', 'center');
    g.restore();
  }
  function initials(name) { var parts = String(name).split(/\s+/); return (parts.length > 1 ? parts.map(function (w) { return w[0]; }).join('') : String(name).slice(0, 3)).slice(0, 4).toUpperCase(); }

  // The plate above the scoreboard.
  function banner(s, t, fold, d) {
    if (t <= 0) return;
    var L = s.look, p = s.pal, open = out(span(t, 60, 520)) * (1 - fold), h = 40, w = Math.min(372, W - 24) * open, x = d.x - w / 2, y = d.y - 5 - h * (1 - fold * 0.4);
    if (w < 3) return;
    var lean = h * L.slant, neon = !L.edge, swap = span(t, 1500, 360); // TOUCHDOWN turns over to the scorer
    // Light spills up out of the scoreboard as it opens.
    var burst = span(t, 0, 420);
    if (burst < 1 && !fold) {
      g.save(); g.globalCompositeOperation = 'lighter';
      var glow = g.createRadialGradient(d.x, d.y + 4, 2, d.x, d.y + 4, 60 + 150 * burst);
      glow.addColorStop(0, css(p.lit, 0.75 * (1 - burst))); glow.addColorStop(1, css(p.base, 0));
      g.fillStyle = glow; g.fillRect(0, 0, W, H); g.restore();
    }
    // Trailing stripes on both ends, each a beat behind the last.
    for (var i = L.stripes; i > 0; i--) {
      var far = out(span(t, 120 + i * 80, 460)) * (1 - fold) * (6 + i * 9);
      g.fillStyle = css(i % 2 ? p.accent : p.lit, 0.95);
      blade(x - far - 5, y + 4, 5, h - 8, L.slant); g.fill();
      blade(x + w + far, y + 4, 5, h - 8, L.slant); g.fill();
    }
    g.save();
    g.shadowColor = neon ? css(p.lit, 0.9) : 'rgba(0,0,0,.55)'; g.shadowBlur = neon ? 9 : 7; g.shadowOffsetY = neon ? 0 : 3;
    blade(x, y, w, h, L.slant);
    var fill = g.createLinearGradient(0, y, 0, y + h);
    if (L.open === 'grow') { fill.addColorStop(0, css(p.lit, 0.93)); fill.addColorStop(0.48, css(p.base, 0.9)); fill.addColorStop(0.52, css(p.dark, 0.9)); fill.addColorStop(1, css(p.base, 0.93)); }
    else if (neon) { fill.addColorStop(0, 'rgba(7,9,20,.97)'); fill.addColorStop(1, css(mix(p.dark, [7, 9, 20], 0.4), 0.97)); }
    else { fill.addColorStop(0, css(p.lit)); fill.addColorStop(0.16, css(p.base)); fill.addColorStop(1, css(p.dark)); }
    g.fillStyle = fill; g.fill(); g.restore();
    g.save(); blade(x, y, w, h, L.slant); g.clip();
    opening(L, p, t, x, y, w, h);
    // Logo on the left, sliding in behind its own colored tab.
    var tab = out(span(t, 420, 420)), tw = 62;
    g.fillStyle = css(neon ? p.base : p.dark, 0.9); blade(x - 4 + (tab - 1) * tw, y, tw, h, L.slant); g.fill();
    g.fillStyle = css(p.accent); blade(x - 4 + (tab - 1) * tw + tw, y, 3, h, L.slant); g.fill();
    emblem(s.team, x + 30 + lean * 0.4 + (tab - 1) * tw, y + h / 2, 34 * pop(clamp(tab, 0, 1)), tab);
    var left = x + tw + lean * 0.5 + 8, right = x + w - 10, mid = (left + right) / 2;
    if (swap < 1) letters(L, t, mid, y + h / 2 - smooth(swap) * h, right - left, 1 - swap);
    if (swap > 0) scorer(s, t, left, right, y + (1 - smooth(swap)) * h, h, neon);
    // One pass of light across the metal.
    var shine = span(t, 980, 520);
    if (shine > 0 && shine < 1) {
      var sx = x - 40 + (w + 80) * smooth(shine), sg = g.createLinearGradient(sx - 26, 0, sx + 26, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.5)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(sx - 40, y, 80, h);
    }
    g.restore();
    // Edges last, so nothing inside covers them.
    g.fillStyle = L.edge || css(p.lit);
    blade(x + h * L.slant * (1 - 1.6 / h), y, w, 1.6, L.slant); g.fill();
    g.fillStyle = css(p.accent); blade(x, y + h - 2.4, w, 2.4, L.slant); g.fill();
  }
  // How the plate's face arrives, by family.
  function opening(L, p, t, x, y, w, h) {
    var k = span(t, 60, 560);
    if (k >= 1) return;
    g.fillStyle = css(p.accent, 0.95);
    if (L.open === 'split') { var half = w / 2 * (1 - out(k)); blade(x + w / 2 - half, y, half * 2, h, L.slant); g.fill(); }
    else if (L.open === 'sweep') { blade(x + w * out(k) - 30, y, w + 60, h, L.slant); g.fill(); }
    else if (L.open === 'rows') for (var i = 0; i < 4; i++) { var r = out(span(t, 60 + i * 70, 360)); g.fillRect(i % 2 ? x - w * r : x + w * r, y + i * h / 4, w, h / 4 + 0.5); }
    else { g.globalAlpha = 1 - k; g.fillRect(x, y, w, h); g.globalAlpha = 1; }
  }
  function letters(L, t, mid, cy, wide, alpha) {
    var text = 'TOUCHDOWN', px = fitText(text, 34, wide - 14), track = px * 0.05, widths = [], total = 0, i;
    g.font = font(px);
    for (i = 0; i < text.length; i++) { widths[i] = g.measureText(text[i]).width + track; total += widths[i]; }
    var x = mid - total / 2;
    g.save(); g.globalAlpha = alpha;
    for (i = 0; i < text.length; i++) {
      var k = span(t, 300 + i * 48, 300), cx = x + widths[i] / 2, y = cy, size = 1, a = Math.min(1, k * 2.5);
      if (L.type === 'rise') y += (1 - out(k)) * 34;
      else if (L.type === 'drop') y -= (1 - pop(k)) * 30;
      else if (L.type === 'slide') cx += (1 - out(k)) * 150;
      else size = 1 + (1 - out(k)) * 1.5;
      // After landing, one soft wave runs through the word.
      var wave = span(t, 1000 + i * 34, 240); y -= Math.sin(wave * Math.PI) * 2.6;
      g.save(); g.globalAlpha *= a; g.translate(cx, y); g.transform(1, 0, -L.slant * 0.45, 1, 0, 0); g.scale(size, size);
      word(text[i], 0, 1, px, '#fff', 'center');
      g.restore();
      x += widths[i];
    }
    g.restore();
  }
  function scorer(s, t, left, right, y, h, neon) {
    var p = s.pal, card = 74, wide = right - left - card - 8, name = (s.name || s.team.name).toUpperCase(), px = fitText(name, 18, wide);
    word(name, left, y + h * 0.36, px, '#fff');
    var sub = s.lines.join('  /  '), sp = fitText(sub, 9, wide), show = out(span(t, 1700, 380));
    g.save(); g.globalAlpha = show; word(sub, left + (1 - show) * 18, y + h * 0.74, sp, css(light(p.base) > 150 && !neon ? [255, 255, 255] : mix(p.accent, [255, 255, 255], light(p.accent) < 110 ? 0.75 : 0.1))); g.restore();
    // The new score counts up on the right.
    var k = span(t, 1850, 700), from = Math.max(0, s.score[0] - 6), now = Math.round(from + (s.score[0] - from) * out(k)), cx = right - card / 2;
    g.fillStyle = 'rgba(4,6,15,.55)'; g.fillRect(right - card, y + 5, card, h - 10);
    word(String(now), cx - 17, y + h / 2 + 0.5, 20 + Math.sin(k * Math.PI) * 4, '#fff', 'center');
    word('-', cx, y + h / 2, 12, 'rgba(255,255,255,.6)', 'center');
    word(String(s.score[1]), cx + 18, y + h / 2 + 0.5, 15, 'rgba(255,255,255,.72)', 'center');
  }
  function paper(s, t, alpha) {
    g.save();
    s.bits.forEach(function (b) {
      var k = (t - b.at) / 1000;
      if (k <= 0) return;
      // Fired up from both sides, slowed by the air, then it flutters down.
      var drag = (1 - Math.exp(-1.7 * k)) / 1.7, x = b.x + b.vx * drag + Math.sin(k * 3 + b.a) * 5, y = b.y + b.vy * drag + 42 * k * k * 0.9;
      if (y > H + 6) return;
      g.globalAlpha = alpha * clamp(3.6 - k, 0, 1);
      g.save(); g.translate(x, y); g.rotate(b.a + k * b.spin); g.scale(1, Math.cos(k * b.spin * 1.3));
      g.fillStyle = css(b.c); g.fillRect(-b.w / 2, -b.h / 2, b.w, b.h); g.restore();
    });
    g.restore();
  }
})(typeof window !== 'undefined' ? window : this);
