/*
 * RL 27 touchdown show: the scoreboard folds away and a broadcast graphic in
 * the scoring team's colors takes its place: TOUCHDOWN, then the scorer's
 * picture, number and name, with the score of the game on it the whole time.
 * Then it folds shut and the scoreboard opens again.
 *
 * rl27-commentary.js calls RL27Touchdown.play(event) for every touchdown, live
 * or simulated. This file only draws, on its own canvas. The
 * scoreboard is only squeezed out of sight and always comes back (finish()).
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
  var OUT = 420, WIPE = 1000, TURN = 1350; // TURN: TOUCHDOWN gives way to the scorer
  // Jersey numbers players at each spot usually wear.
  var NUMBERS = {QB: [1, 19], RB: [1, 34], WR: [1, 19, 80, 89], TE: [80, 89, 40, 49], OL: [50, 79], DL: [90, 99, 50, 59], OLB: [40, 59], MLB: [40, 59], LB: [40, 59],
    DB: [1, 39], S: [1, 39], K: [30, 49, 90, 99], P: [30, 49, 90, 99]};
  var api = root.RL27Touchdown = {numberFor: numberFor, enabled: true, play: play, flash: flash, hideStock: quiet, stop: function () { if (show) leave(); }, get active() { return !!show; }, LOOKS: LOOKS, FAMILY: FAMILY};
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

  // ---- The man himself -----------------------------------------------------------
  // The game keeps no jersey numbers except your created player's own. Everyone
  // else gets one that suits his position, worked out from his name so it
  // is the same every time he scores, in every mode.
  function numberFor(id, pos) {
    var n = 2166136261, i, set = NUMBERS[pos] || [1, 99], total = 0;
    id = String(id); for (i = 0; i < id.length; i++) n = Math.imul(n ^ id.charCodeAt(i), 16777619) >>> 0;
    for (i = 0; i < set.length; i += 2) total += set[i + 1] - set[i] + 1;
    n %= total;
    for (i = 0; i < set.length; i += 2) { var size = set[i + 1] - set[i] + 1; if (n < size) return set[i] + n; n -= size; }
    return set[0];
  }
  function scorerOf(e, team) {
    var map = e.map, C = root.RBC27Career, get = function (k) { try { return root.ds_map_find_value(map, k); } catch (_) { return null; } };
    var man = {first: '', last: String(e.player || ''), number: e.number27 == null ? null : e.number27, pos: '', face: null};
    try { if (map == null || !root.ds_exists(map, 1)) return man.last ? man : null; } catch (_) { return null; }
    man.first = String(get('fname') || ''); man.last = String(get('lname') || man.last); man.pos = String(get('rb_depth_pos') || '');
    var state = null;
    try { if (e.mine) state = C.playerSeason(C.master()) ? C.state(C.master()) : root.global.rbCareerHS || null; } catch (_) {}
    var own = state && state.journey && state.journey.build && state.journey.build.number;
    man.number = own != null ? own : numberFor(man.first + ' ' + man.last, man.pos);
    man.face = portrait(map, state, team, man.pos);
    return man;
  }
  // The career editor's own portrait painter, in this team's colors.
  function portrait(map, state, team, pos) {
    var look = root.RBC27CareerLook;
    if (!look || !look.render) return null;
    var c = doc.getElementById('rl27-face') || doc.createElement('canvas');
    c.id = 'rl27-face'; c.width = 32; c.height = 36; c.style.display = 'none';
    if (!c.isConnected) doc.body.appendChild(c);
    try {
      look.render({p: map, m: null, pos: pos, s: state || {position: pos || 'WR', journey: {build: {}}},
        teamColors: {primary: team.color, helmet: team.secondary || '#ffffff'}}, null, c);
      return c;
    } catch (err) { console.warn('[RL27] portrait', err); return null; }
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
    if (show) { if (e.brief && !show.brief) return false; finish(); }
    TURN = e.brief ? 1000 : 1350;
    show = {text: String(e.text || 'TOUCHDOWN'), brief: !!e.brief, c: c, start: root.performance.now(), end: 0, side: side, big: big && !calm, look: LOOKS[FAMILY[look.style] || 'slab'], team: look.teams[side], teams: look.teams, dock: dockAt(look),
      man: withStar(scorerOf(e, look.teams[side]), e),
      pal: palette(look.teams[side]), live: !e.brief && !!(ball && Number(ball.gmlstate) === 6), play: c.gmlplaystart_time, replay: false,
      lines: e.lines || details(e), score: [Number(c.gmlteam_score[0]) || 0, Number(c.gmlteam_score[1]) || 0], when: clockText(c), bits: []};
    if (Number(e.pending)) show.score[side] += Number(e.pending); // live scores post after the celebration
    if (show.live && Number(e.pending) && bug.owe) bug.owe(c, side, show.score[side]); // so the scoreboard agrees meanwhile
    if (show.big) confetti();
    if (!e.brief) quiet();
    root.requestAnimationFrame(frame);
    return true;
  }
  function withStar(man, e) {
    var X = root.RL27XFactor, star = null;
    try { star = man && e.map != null && X && X.enabled ? X.of(e.map) : null; } catch (_) {}
    if (star) man.star = star.tier === 'x' ? 'X-FACTOR' : 'SUPERSTAR';
    return man;
  }
  function clockText(c) {
    var q = Number(c.gmlquarter) || 1, s = Math.max(0, Math.floor(Number(c.gmlseconds) || 0));
    return c.gmlcollege_overtime || q > 4 ? 'OT' : ['1ST', '2ND', '3RD', '4TH'][q - 1] + '  ' + Math.max(0, Math.floor(Number(c.gmlminutes) || 0)) + ':' + ('0' + s).slice(-2);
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
  // The short version for a big play that is not a score: 3 seconds, no wipe.
  function flash(e) { return play(Object.assign({brief: true, big: false}, e)); }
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
    if (!s.live) return s.brief && c.gmlplaystart_time !== s.play ? 'out' : '';
    if (c.gmlplaystart_time !== s.play) return 'out';
    try { if (root.instance_exists(root.YYASSET_REF(0x4f))) return 'out'; } catch (_) {}
    var b = root.RBDefense.ball();
    return st === 2 && b && Number(b.gmlstate) !== 6 ? 'out' : '';
  }

  function frame(now) {
    var s = show;
    if (!s) return;
    var why = moved(s), t = now - s.start, box = why === 'gone' ? null : fit(), last = s.brief ? 3000 : s.big ? 5000 : 4300;
    if (!box) { finish(); return; }
    if (!s.end && (why || t > last)) s.end = now;
    var gone = s.end ? span(now, s.end, OUT) : 0;
    squeeze(s, t - (s.big ? 420 : 0), gone);
    if (gone >= 1) { finish(); return; }
    if (!s.brief) quiet();
    g.clearRect(0, 0, W, H);
    try { paint(s, t, gone); } catch (err) { console.warn('[RL27] touchdown show', err); finish(); return; }
    root.requestAnimationFrame(frame);
  }
  // The scoreboard folds flat to make room, and opens again at the end.
  function squeeze(s, t, gone) {
    var bug = doc.getElementById('rbc-scorebug');
    if (!bug) return;
    var k = gone ? out(span(gone, 0.45, 0.55)) : 1 - smooth(span(t, 0, 170));
    bug.style.transformOrigin = '50% 70%';
    bug.style.transform = k >= 1 ? '' : 'scaleY(' + k.toFixed(3) + ')';
    bug.style.opacity = k >= 1 ? '' : k <= 0.02 ? '0' : '1';
  }
  function finish() {
    var bug = doc.getElementById('rbc-scorebug');
    if (bug) { bug.style.transform = ''; bug.style.opacity = ''; }
    show = null; if (canvas) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); }
  }

  // ---- The show ---------------------------------------------------------------------
  // The scoreboard's middle and size in our own 480-wide space, read once: the
  // board is folded away while the show runs.
  function dockAt(look) {
    var bug = look.rect, box = doc.getElementById('canvas').getBoundingClientRect(), k = W / box.width;
    if (!bug || !bug.width) return {x: W / 2, y: H - 14};
    return {x: clamp((bug.left + bug.width / 2 - box.left) * k, 150, W - 150), y: clamp((bug.top + bug.height * 0.7 - box.top) * k, 90, H - 10)};
  }
  function paint(s, t, gone) {
    var base = s.big ? 480 : 0;
    if (s.bits.length) paper(s, t, 1 - gone);
    banner(s, t - base, gone);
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

  // The graphic that stands where the scoreboard was.
  //   [ picture | number | FIRST / LAST / details | away 0 / home 0 / clock ]
  function banner(s, t, gone) {
    if (t <= 0) return;
    var L = s.look, p = s.pal, d = s.dock, fold = smooth(span(gone, 0, 0.6)), open = out(span(t, 90, 480)), tall = out(span(t, 60, 300)) * (1 - fold);
    var full = 62, h = full * tall, w = Math.min(424, W - 40) * (0.55 + 0.45 * open), rest = H - 5 - full / 2, cy = d.y + (rest - d.y) * tall, x = W / 2 - w / 2 - full * L.slant / 2, y = cy - h / 2;
    if (h < 1) return;
    var neon = !L.edge, ink = L.edge || css(p.lit), swap = s.man ? smooth(span(t, TURN, 380)) : smooth(span(t, TURN, 380)), scoreW = 116, lean = h * L.slant;
    // Light spills out as the board gives way.
    var burst = span(t, 0, 460);
    if (burst < 1 && !gone) {
      g.save(); g.globalCompositeOperation = 'lighter';
      var glow = g.createRadialGradient(W / 2, cy, 2, W / 2, cy, 80 + 190 * burst);
      glow.addColorStop(0, css(p.lit, 0.75 * (1 - burst))); glow.addColorStop(1, css(p.base, 0));
      g.fillStyle = glow; g.fillRect(0, 0, W, H); g.restore();
    }
    // His picture stands in a window taller than the plate, so he rises over it.
    var pic = s.man && s.man.face ? out(span(t, TURN + 190, 460)) * (1 - span(gone, 0, 0.35)) : 0, picW = 66;
    if (pic > 0) {
      var top = y - 18 * pic, wh = y + h - top;
      g.save();
      blade(x + 6, top, picW, wh, L.slant);
      g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 6; var bg = g.createLinearGradient(0, top, 0, y + h);
      bg.addColorStop(0, css(p.lit)); bg.addColorStop(1, css(p.dark)); g.fillStyle = bg; g.fill(); g.restore();
      g.fillStyle = ink; blade(x + 6 + wh * L.slant * (1 - 1.6 / wh), top, picW, 1.6, L.slant); g.fill();
    }
    // Trailing stripes on both ends, each a beat behind the last.
    for (var i = L.stripes; i > 0; i--) {
      var far = out(span(t, 160 + i * 80, 460)) * (1 - fold) * (3 + i * 5.5);
      g.fillStyle = css(i % 2 ? p.accent : p.lit, 0.95);
      blade(x - far - 3, y + 5 * tall, 3.4, Math.max(0.5, h - 10 * tall), L.slant); g.fill();
      blade(x + w + far, y + 5 * tall, 3.4, Math.max(0.5, h - 10 * tall), L.slant); g.fill();
    }
    g.save();
    g.shadowColor = neon ? css(p.lit, 0.9) : 'rgba(0,0,0,.55)'; g.shadowBlur = neon ? 9 : 7; g.shadowOffsetY = neon ? 0 : 2;
    blade(x, y, w, h, L.slant);
    var fill = g.createLinearGradient(0, y, 0, y + h);
    if (L.open === 'grow') { fill.addColorStop(0, css(p.lit)); fill.addColorStop(0.48, css(p.base)); fill.addColorStop(0.52, css(p.dark)); fill.addColorStop(1, css(p.base)); }
    else if (neon) { fill.addColorStop(0, 'rgb(7,9,20)'); fill.addColorStop(1, css(mix(p.dark, [7, 9, 20], 0.4))); }
    else { fill.addColorStop(0, css(p.lit)); fill.addColorStop(0.16, css(p.base)); fill.addColorStop(1, css(p.dark)); }
    g.fillStyle = fill; g.fill(); g.restore();
    g.save(); blade(x, y, w, h, L.slant); g.clip();
    opening(L, p, t, x, y, w, h);
    // Everything inside is laid out at full height and squeezed with the plate.
    g.save(); g.translate(0, cy); g.scale(1, Math.max(0.001, tall)); g.translate(0, -full / 2);
    var fl = full * L.slant, edge = x + w - scoreW;
    if (swap < 1) {
      // The logo is gone before the picture comes up in the same place.
      var bye = smooth(span(t, TURN - 60, 220));
      emblem(s.team, x + 40 + fl * 0.5 - bye * 30, full / 2, 46 * pop(span(t, 330, 380)), Math.min(1, span(t, 330, 160)) * (1 - bye));
      letters(L, t, (x + 72 + fl * 0.5 + edge) / 2, full / 2 - swap * full, edge - x - 78 - fl * 0.5, 1 - swap);
    }
    if (swap > 0) scorer(s, t, x, edge, (1 - swap) * full, full, picW, fl, neon);
    scoreboard(s, t, edge, scoreW, full, fl, neon);
    g.restore();
    // One pass of light across the metal.
    var shine = span(t, 900, 480);
    if (shine > 0 && shine < 1) {
      var sx = x - 40 + (w + 80) * smooth(shine), sg = g.createLinearGradient(sx - 30, 0, sx + 30, 0);
      sg.addColorStop(0, 'rgba(255,255,255,0)'); sg.addColorStop(0.5, 'rgba(255,255,255,.42)'); sg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = sg; g.fillRect(sx - 40, y, 80, h);
    }
    g.restore();
    // Edges last, so nothing inside covers them.
    g.fillStyle = ink; blade(x + h * L.slant * (1 - 1.6 / Math.max(1.6, h)), y, w, Math.min(h, 1.6), L.slant); g.fill();
    g.fillStyle = css(p.accent); blade(x, y + h - Math.min(h, 2.6), w, Math.min(h, 2.6), L.slant); g.fill();
    if (pic > 0) {
      // Drawn over the plate's edge and clipped to his window.
      var size = 84, ty = y + h - 2.6 * tall;
      g.save(); blade(x + 6, y - 18 * pic, picW, h + 18 * pic - 2.6, L.slant); g.clip();
      g.imageSmoothingEnabled = false; g.globalAlpha = Math.min(1, pic * 1.6);
      g.drawImage(s.man.face, x + 6 + picW / 2 + (h * 0.85) * L.slant - size * 32 / 36 / 2, ty - size * 0.98 * pic, size * 32 / 36, size);
      g.restore();
    }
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
    var text = show.text, px = fitText(text, 34, wide - 14), track = px * 0.05, widths = [], total = 0, i;
    g.font = font(px);
    for (i = 0; i < text.length; i++) { widths[i] = g.measureText(text[i]).width + track; total += widths[i]; }
    var x = mid - total / 2;
    g.save(); g.globalAlpha = alpha;
    for (i = 0; i < text.length; i++) {
      var k = span(t, show.brief ? 180 + i * Math.min(48, 260 / text.length) : 300 + i * 48, 300), cx = x + widths[i] / 2, y = cy, size = 1, a = Math.min(1, k * 2.5);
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
  // Number, name and what he did.
  function scorer(s, t, x, edge, top, h, picW, fl, neon) {
    var p = s.pal, m = s.man, left = x + (m && m.face ? picW + 8 : 10) + fl * 0.5, bright = css(light(p.accent) < 110 ? mix(p.accent, [255, 255, 255], 0.75) : p.accent);
    if (!m) { // a simulated drive: the game doesn't say who scored
      emblem(s.team, left + 26, top + h / 2, 48, 1);
      left += 60;
    } else if (m.number != null) {
      var n = String(m.number), npx = fitText(n, 40, 50), pull = out(span(t, TURN + 80, 380));
      g.save(); g.globalAlpha *= pull;
      word(n, left + 27 - (1 - pull) * 30, top + h / 2 + 1, npx, bright, 'center');
      g.restore();
      left += 60;
      g.fillStyle = css([255, 255, 255], 0.35); g.fillRect(left - 5, top + 13, 1.2, h - 26);
    }
    var wide = edge - left - 8 + fl * 0.2, big = (m ? m.last : s.team.name).toUpperCase(), small = (m && !s.brief ? m.first : s.text).toUpperCase();
    var a = out(span(t, TURN + 130, 380)), b = out(span(t, TURN + 230, 380));
    var px = fitText(big, 23, wide);
    word(small, left, top + 14, fitText(small, 10, wide), css([255, 255, 255], 0.85));
    g.save(); g.globalAlpha *= a; word(big, left + (1 - a) * 16, top + 31, px, '#fff'); g.restore();
    var sub = (m && m.pos ? [m.pos] : []).concat(m && m.star ? [m.star, s.lines[0]] : s.lines).join('  /  ');
    g.save(); g.globalAlpha *= b; word(sub, left + (1 - b) * 16, top + 49, fitText(sub, 9, wide), bright); g.restore();
  }
  // Both teams and the score, up from the first second to the last.
  function scoreboard(s, t, x, w, h, fl, neon) {
    var k = out(span(t, 260, 420)), slide = (1 - k) * (w + 30), left = x + slide;
    g.fillStyle = 'rgba(4,6,15,.88)'; blade(left, 0, w + 40, h, s.look.slant); g.fill();
    g.fillStyle = css(s.pal.accent); blade(left, 0, 2.4, h, s.look.slant); g.fill();
    for (var i = 0; i < 2; i++) {
      var y = 14 + i * 20, mine = i === s.side, inset = left + fl * (1 - (y / h)) + 9, right = left + w - 7 + fl * (1 - y / h) * 0.55;
      if (mine) { g.fillStyle = css(s.pal.base, 0.95); g.fillRect(inset - 4, y - 9.5, right - inset + 6, 19); }
      var gap = s.score[i] > 9 ? 10 : 0; // two digits need the room
      // A team with no logo gives its space to the name.
      var logo = s.teams[i].logo, pad = logo && (logo.naturalWidth || logo.width) ? 20 : 2;
      if (pad > 2) emblem(s.teams[i], inset + 8, y, 16, 1);
      var name = shortName(s.teams[i], right - inset - 32 - gap - pad);
      word(name, inset + pad, y + 0.5, fitText(name, 9, right - inset - 24 - gap - pad), mine ? '#fff' : 'rgba(255,255,255,.72)');
      var roll = mine && !s.brief ? out(span(t, 700, 620)) : 1, from = Math.max(0, s.score[i] - 6), now = mine ? Math.round(roll === 1 ? s.score[i] : from + (s.score[i] - from) * roll) : s.score[i];
      word(String(now), right, y + 0.5, 17 + (mine && !s.brief ? Math.sin(span(t, 700, 620) * Math.PI) * 4 : 0), mine ? '#fff' : 'rgba(255,255,255,.8)', 'right');
    }
    word(s.when, left + w / 2 + fl * 0.1 + 3, h - 9.5, 7.5, 'rgba(255,255,255,.75)', 'center');
  }
  function shortName(team, wide) { var name = String(team.name).toUpperCase(); g.font = font(9); return g.measureText(name).width > wide * 1.3 ? team.code || initials(name) : name; }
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
})(typeof window !== 'undefined' ? window : globalThis);
