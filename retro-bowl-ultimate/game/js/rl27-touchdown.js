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
 * Every scoreboard has its own package in rl27-networks.js: the plate, how it
 * opens, how the letters arrive and how the board steps aside. Big moments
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
  var OUT = 420, WIPE = 1000, TURN = 1350; // TURN: TOUCHDOWN gives way to the scorer
  // Jersey numbers players at each spot usually wear.
  var NUMBERS = {QB: [1, 19], RB: [1, 34], WR: [1, 19, 80, 89], TE: [80, 89, 40, 49], OL: [50, 79], DL: [90, 99, 50, 59], OLB: [40, 59], MLB: [40, 59], LB: [40, 59],
    DB: [1, 39], S: [1, 39], K: [30, 49, 90, 99], P: [30, 49, 90, 99]};
  var api = root.RL27Touchdown = {numberFor: numberFor, enabled: true, play: play, flash: flash, hideStock: quiet, stop: function () { if (show) leave(); }, get active() { return !!show; }};
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas = null, g = null, show = null, small = null, art = null, shade = null;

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
      canvas.style.cssText = 'position:fixed;pointer-events:none;z-index:2147483645;image-rendering:pixelated';
      g = canvas.getContext('2d');
    }
    if (!canvas.isConnected) doc.body.appendChild(canvas);
    var k = clamp(Math.round(r.width / W * Math.min(2, root.devicePixelRatio || 1)), 2, 3); // whole steps keep the pixels square
    var w = Math.round(W * k), h = Math.round(w * r.height / r.width);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    canvas.style.left = r.left + 'px'; canvas.style.top = r.top + 'px'; canvas.style.width = r.width + 'px'; canvas.style.height = r.height + 'px';
    H = W * r.height / r.width;
    g.setTransform(w / W, 0, 0, w / W, 0, 0);
    return r;
  }
  // The middle of the scoreboard in our own 480-wide space, read before it leaves.
  function dockAt(look) { var bug = look.rect, box = doc.getElementById('canvas').getBoundingClientRect(); return bug && bug.width ? (bug.left + bug.width / 2 - box.left) * W / box.width : W / 2; }
  function font(px) { return px + 'px RBUBoot,RBCOperator8,monospace'; }
  function fitText(text, px, wide) {
    g.font = font(px);
    var w = g.measureText(text).width;
    return w > wide ? px * wide / w : px;
  }
  function word(text, x, y, px, color, align, flat) {
    g.font = font(px); g.textAlign = align || 'left'; g.textBaseline = 'middle';
    if (!flat && color !== '#14151a') { g.fillStyle = 'rgba(0,0,0,.55)'; g.fillText(text, x + px * 0.07, y + px * 0.09); }
    g.fillStyle = color; g.fillText(text, x, y);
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
  // Team Pearls has a gray scoreboard but plays in white.
  function worn(team) { var u = root.RL27AllStar && root.RL27AllStar.shirt && root.RL27AllStar.shirt(team); return u || team.color; }
  function portrait(map, state, team, pos) {
    var look = root.RBC27CareerLook;
    if (!look || !look.render) return null;
    var c = doc.getElementById('rl27-face') || doc.createElement('canvas');
    c.id = 'rl27-face'; c.width = 32; c.height = 36; c.style.display = 'none';
    if (!c.isConnected) doc.body.appendChild(c);
    try {
      look.render({p: map, m: null, pos: pos, s: state || {position: pos || 'WR', journey: {build: {}}},
        teamColors: {primary: worn(team), helmet: team.secondary || '#ffffff'}}, null, c);
      return c;
    } catch (err) { console.warn('[RL27] portrait', err); return null; }
  }

  // ---- Starting and stopping --------------------------------------------------------
  function play(e) {
    e = e || {};
    var c = R.controller(), bug = root.RBCScorebug;
    if (!api.enabled || !root.RL27Networks || !c || !bug || !bug.look) return false;
    var look = null;
    try { look = bug.look(); } catch (err) { console.warn('[RL27] touchdown show', err); }
    if (!look || !fit()) return false;
    var side = e.side === 1 ? 1 : 0, big = e.big != null ? !!e.big :
      !!(e.mine || e.yards >= 40 || e.kind === 'title' || e.late && (e.swing === 'goahead' || e.swing === 'tying'));
    var ball = root.RBDefense && root.RBDefense.ball && root.RBDefense.ball();
    if (show) { if (e.brief && !show.brief) return false; finish(); }
    TURN = e.brief ? 1000 : 1350;
    show = {text: String(e.text || 'TOUCHDOWN'), brief: !!e.brief, c: c, start: root.performance.now(), end: 0, side: side, big: big && !calm, net: root.RL27Networks.of(look.style), gold: e.kind === 'title' || /semi|champ|title/i.test(e.stage || ''), team: look.teams[side], teams: look.teams, dock: dockAt(look),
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
  // Ask for both teams' colors and logos as soon as a game is on, so they are
  // here before anyone scores.
  var ready = null, asks = 0;
  var asking = root.setInterval && root.setInterval(function () {
    var c = R.controller(), bug = root.RBCScorebug;
    if (!c || !bug || !bug.look || show) return;
    if (ready !== c) { ready = c; asks = 0; }
    if (asks++ < 8) try { bug.look(); } catch (_) {}
  }, 1500);
  if (asking && asking.unref) asking.unref();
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
    squeeze(s, t, gone);
    if (gone >= 1) { finish(); return; }
    if (!s.brief) quiet();
    g.clearRect(0, 0, W, H);
    try { paint(s, t, gone); } catch (err) { console.warn('[RL27] touchdown show', err); finish(); return; }
    root.requestAnimationFrame(frame);
  }
  // The scoreboard steps aside its own way to make room, and comes back at the end.
  function squeeze(s, t, gone) {
    var bug = doc.getElementById('rbc-scorebug');
    if (!bug) return;
    var k = gone ? out(span(gone, 0.45, 0.55)) : 1 - smooth(span(t, 0, 220)), n = k.toFixed(3), off = ((1 - k) * 112).toFixed(1), way = s.net.exit;
    bug.style.transformOrigin = way === 'line' ? '50% 50%' : '50% 70%';
    bug.style.transform = k >= 1 ? '' : way === 'left' ? 'translateX(-' + off + '%)' : way === 'right' ? 'translateX(' + off + '%)' : way === 'down' ? 'translateY(' + off + '%)' : way === 'shrink' ? 'scaleX(' + n + ')' : way === 'fade' ? 'none' : 'scaleY(' + n + ')';
    bug.style.opacity = k >= 1 ? '' : k <= 0.02 ? '0' : way === 'fade' ? n : '1';
  }
  function finish() {
    var bug = doc.getElementById('rbc-scorebug');
    if (bug) { bug.style.transform = ''; bug.style.opacity = ''; }
    show = null; if (canvas) { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); }
  }

  // ---- The show ---------------------------------------------------------------------
  // The art goes on a small 480-wide canvas and is blown up, so it has the same
  // chunky pixels as the scoreboards. Edges are cut hard and shades are dithered.
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], STEP = 14;
  function layer(draw, top, bottom, soft) {
    var h = Math.ceil(H), y0, y1, data, d, i, x, y, n, a;
    if (!small) { small = doc.createElement('canvas'); art = small.getContext('2d', {willReadFrequently: true}); }
    if (small.width !== W || small.height !== h) { small.width = W; small.height = h; }
    art.setTransform(1, 0, 0, 1, 0, 0); art.globalAlpha = 1; art.clearRect(0, 0, W, h);
    art.save(); draw(art); art.restore();
    y0 = clamp(Math.floor(top), 0, h - 1); y1 = clamp(Math.ceil(bottom), y0 + 1, h);
    data = art.getImageData(0, y0, W, y1 - y0); d = data.data;
    for (i = 0, y = y0; y < y1; y++) for (x = 0; x < W; x++, i += 4) {
      a = d[i + 3]; if (!a) continue;
      n = BAYER[(y & 3) * 4 + (x & 3)];
      if (soft ? a <= n * 16 + 8 : a < 128) { d[i + 3] = 0; continue; }
      d[i + 3] = 255; n = (n / 16 - 0.47) * STEP;
      d[i] = Math.round((d[i] + n) / STEP) * STEP; d[i + 1] = Math.round((d[i + 1] + n) / STEP) * STEP; d[i + 2] = Math.round((d[i + 2] + n) / STEP) * STEP;
    }
    art.putImageData(data, 0, y0);
    g.imageSmoothingEnabled = false;
    g.drawImage(small, 0, y0, W, y1 - y0, 0, y0, W, y1 - y0);
  }
  function paint(s, t, gone) {
    var base = s.big ? 480 : 0;
    if (s.bits.length) paper(s, t, 1 - gone);
    banner(s, t - base, gone);
    if (s.big && !gone && t <= WIPE) {
      layer(function (c) { s.net.wipe(c, s, t, W, H); }, 0, H);
      emblem(s.team, W / 2, H / 2 - 4, 132 * pop(span(t, 260, 300)) * (1 - smooth(span(t, 560, 130))), span(t, 250, 90));
    }
  }
  function emblem(team, x, y, size, alpha) {
    if (alpha <= 0 || size <= 1) return;
    var img = team.logo, w = img && (img.naturalWidth || img.width), h = img && (img.naturalHeight || img.height);
    g.save(); g.globalAlpha *= alpha;
    if (w && h) {
      var k = size / Math.max(w, h);
      g.imageSmoothingEnabled = false;
      g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowOffsetX = g.shadowOffsetY = Math.max(1, size * 0.035) * canvas.width / W;
      g.drawImage(img, x - w * k / 2, y - h * k / 2, w * k, h * k);
    } else word(initials(team.name), x, y, fitText(initials(team.name), size * 0.5, size * 1.1), '#fff', 'center');
    g.restore();
  }
  function initials(name) { var parts = String(name).split(/\s+/); return (parts.length > 1 ? parts.map(function (w) { return w[0]; }).join('') : String(name).slice(0, 3)).slice(0, 4).toUpperCase(); }
  function hasLogo(team) { var l = team.logo; return !!(l && (l.naturalWidth || l.width)); }

  // Where everything on a plate goes. It stands where the scoreboard was.
  function plan(s) {
    var N = s.net, w = N.w, h = N.h, foot = N.foot == null ? 5 : N.foot, x = N.w >= 470 ? (W - w) / 2 : clamp(s.dock - w / 2, 6, W - 6 - w), b = {x: x, y: H - foot - h, w: w, h: h}, pad = N.inset || 4;
    if (N.layout === 'mid') {
      var hub = N.hub === 'dial' ? 76 : 72, end = 50;
      b.hub = N.hub === 'dial' ? {x: x + w / 2 - 38, y: b.y + h / 2 - 42, w: hub, h: hub} : N.hub === 'tall' ? {x: x + w / 2 - 36, y: b.y - 22, w: hub, h: h + 22} : {x: x + w / 2 - 36, y: b.y, w: hub, h: h};
      b.ends = [x + pad + end / 2, x + w - pad - end / 2];
      b.sides = [{x: x + pad + end + 5, w: w / 2 - hub / 2 - pad - end - 11}, {x: x + w / 2 + hub / 2 + 6, w: w / 2 - hub / 2 - pad - end - 11}];
    } else {
      var flip = N.layout === 'flip', sw = 112;
      b.score = {x: flip ? x + pad : x + w - sw - pad, w: sw};
      b.pic = {x: flip ? x + w - pad - 68 : x + pad + 2, w: 66};
      b.text = flip ? {x: x + pad + sw + 12 + (N.lead || 0), w: w - pad * 2 - sw - 86 - (N.lead || 0)} : {x: x + pad + 74, w: w - pad * 2 - sw - 84 - (N.trim || 0)};
    }
    return b;
  }
  function inks(s) {
    var p = s.pal, N = s.net, bright = css(light(p.accent) < 110 ? mix(p.accent, [255, 255, 255], 0.75) : p.accent);
    if (N.paper) return {main: '#14151a', sub: css(light(p.base) > 120 ? p.dark : p.base), hot: css(light(p.base) > 120 ? p.dark : p.base), fine: css(light(p.base) > 120 ? p.dark : p.base), flat: true};
    return {main: '#fff', sub: 'rgba(255,255,255,.88)', hot: bright, fine: css(mix(light(p.accent) < 110 ? [255, 255, 255] : p.accent, [255, 255, 255], 0.5))};
  }
  function banner(s, t, gone) {
    if (t <= 0) return;
    var N = s.net, b = s.plan = plan(s), fold = smooth(span(gone, 0, 0.62)), k = out(span(t, 90, 620)) * (1 - fold), O = root.RL27Networks.OPEN[N.open], S = root.RL27Networks.SHAPES[N.shape];
    if (k <= 0.002) return;
    var swap = smooth(span(t, TURN, 360)), top = (b.hub ? Math.min(b.y, b.hub.y) : b.y) - 34, ink = inks(s);
    if (N.glass) layer(function (c) { c.globalAlpha = k; N.glass(c, s, b, t); }, top, H, true);
    if (N.back && !gone) layer(function (c) { N.back(c, s, b, t); }, 0, H);
    layer(function (c) {
      c.beginPath(); O(c, b, k); c.clip();
      if (N.tab) { c.beginPath(); c.moveTo(b.x + b.w / 2 - 62, b.y + 6); c.lineTo(b.x + b.w / 2 - 54, b.y - 11); c.lineTo(b.x + b.w / 2 + 54, b.y - 11); c.lineTo(b.x + b.w / 2 + 62, b.y + 6); c.closePath(); c.fillStyle = 'rgb(16,17,21)'; c.fill(); c.lineWidth = 1.4; c.strokeStyle = css(s.pal.lit); c.stroke(); }
      c.save(); c.beginPath(); S(c, b); c.clip(); N.face(c, s, b, t);
      if (!b.hub && !N.bare) well(c, s, b);
      c.restore();
      if (b.hub && N.hub !== 'dial') N.hubArt(c, s, b.hub, t);
      N.edge(c, s, b, t);
      if (N.hub === 'dial') N.hubArt(c, s, b.hub, t);
    }, top, H);
    // The words are cut by the same opening as the plate, so nothing hangs in the air.
    g.save(); g.beginPath(); O(g, b, k); g.clip();
    if (b.hub) middle(s, t, b, swap, ink); else sides(s, t, b, swap, ink);
    g.restore();
    if (!b.hub) portraitUp(s, t, b, gone, k);
  }
  // The dark well the two scores sit in.
  function well(c, s, b) {
    var N = s.net, r = b.score, lean = b.h * (N.slant || 0), flip = N.layout === 'flip';
    if (N === root.RL27Networks.NETS.nfltnf) return;
    c.beginPath();
    if (N.shape === 'pill') { c.moveTo(r.x + 12, b.y + 4); c.arcTo(b.x + b.w - 4, b.y + 4, b.x + b.w - 4, b.y + b.h, 23); c.arcTo(b.x + b.w - 4, b.y + b.h - 4, r.x, b.y + b.h - 4, 23); c.arcTo(r.x - 6, b.y + b.h - 4, r.x - 6, b.y, 23); c.arcTo(r.x - 6, b.y + 4, r.x + 20, b.y + 4, 23); }
    else c.rect(flip ? b.x - 4 : r.x - 2 + lean, b.y, r.w + 14, b.h);
    c.fillStyle = 'rgb(9,11,18)'; c.fill();
    if (N.shape !== 'pill' && N.open !== 'ribs') { c.fillStyle = css(s.pal.accent); c.fillRect(flip ? r.x + r.w + 4 : r.x - 3, b.y, 2, b.h); }
  }
  // std and flip: a crest and the big word, then his picture, number and name.
  function sides(s, t, b, swap, ink) {
    var N = s.net, flip = N.layout === 'flip', mid = b.y + b.h / 2, away = {up: [0, -b.h], left: [-b.text.w - 20, 0], cut: [0, 0]}[N.swap], on = N.swap === 'cut' ? (swap < 0.5 ? 0 : 1) : swap;
    if (N.tab) word(s.lines[0] || s.when, b.x + b.w / 2, b.y - 3, fitText(s.lines[0] || s.when, 8.5, 100), ink.fine, 'center');
    if (on < 1) {
      var size = N.bigCrest ? 88 : N.sticker || N.bare ? 62 : 48, bye = smooth(span(t, TURN - 60, 200));
      g.save(); if (N.bigCrest) { g.beginPath(); g.rect(b.pic.x - 6, b.y + 2, b.pic.w + 14, b.h - 4); g.clip(); }
      if (N.sticker) sticker(s.team.logo, b.pic.x + 33, mid, size * pop(span(t, 330, 340)) * (1 - bye), -0.1);
      if (!N.sticker || !hasLogo(s.team)) emblem(s.team, b.pic.x + 33, mid, size * pop(span(t, 330, 340)) * (1 - bye), Math.min(1, span(t, 330, 120)));
      g.restore();
      g.save(); g.beginPath(); g.rect(b.text.x - 6, b.y - 30, b.text.w + 12, b.h + 30); g.clip();
      letters(s, s.text, t, b.text.x + b.text.w / 2 + away[0] * on, mid + away[1] * on, b.text.w, 34 * (N.scale || 1), 0, ink); g.restore();
    }
    if (on > 0) {
      g.save(); g.beginPath(); g.rect(b.text.x - 6, b.y, b.text.w + 12, b.h); g.clip();
      scorer(s, t, b, -away[0] * (1 - on), -away[1] * (1 - on), ink); g.restore();
    }
    tallies(s, t, b, flip);
  }
  // Number, name and what he did.
  function scorer(s, t, b, dx, dy, ink) {
    var m = s.man, N = s.net, h = b.h, left = b.text.x + dx, top = b.y + dy + (h - 58) / 2, wide = b.text.w;
    if (m && m.number != null) {
      var n = String(m.number), npx = fitText(n, N.bare ? 46 : 38, 48);
      word(n, left + 24, top + 30, npx, ink.hot, 'center'); left += 54; wide -= 54;
      if (!N.bare && !N.sticker) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(left - 5, top + 12, 1.2, 34); }
    }
    var big = (m ? m.last : s.team.name).toUpperCase(), small = (m && !s.brief ? m.first : s.text).toUpperCase(), px = fitText(big, N.bare ? 27 : 23, wide);
    word(small, left, top + (N.bare ? 7.5 : 10.5), fitText(small, 10, wide), ink.sub);
    word(big, left, top + 29, px, ink.main);
    var sub = (m && m.pos ? [m.pos] : []).concat(m && m.star ? [m.star, s.lines[0]] : s.lines).join('  /  ');
    word(sub, left, top + 47, fitText(sub, 9, wide), ink.fine);
  }
  // His picture rises over the top of the plate, cut by the plate's own window.
  function portraitUp(s, t, b, gone, k) {
    var N = s.net; if (!s.man || !s.man.face) return;
    var up = out(span(t, TURN + 170, 420)) * (1 - span(gone, 0, 0.35)); if (up <= 0) return;
    var x = b.pic.x + 1, w = 64, rise = N.sticker || N.bare ? 22 : 17, foot = b.y + b.h - 3, top = b.y - rise * up, size = N.sticker || N.bare ? 90 : 82;
    if (N.shape === 'pill') { // a round window for the round board
      var r = 33, cy = b.y + b.h / 2 - 5, cx = x + 30;
      layer(function (c) { c.beginPath(); c.arc(cx, cy, r * up, 0, 7); c.fillStyle = css(s.pal.accent); c.fill(); c.beginPath(); c.arc(cx, cy, Math.max(0, r * up - 2.4), 0, 7); c.fillStyle = css(s.pal.dark); c.fill(); }, cy - r - 2, cy + r + 2);
      g.save(); g.beginPath(); g.arc(cx, cy, Math.max(0.1, r * up - 2.4), 0, 7); g.clip(); face(s.man.face, cx, cy + r + 4 + (1 - up) * 40, 76); g.restore(); return;
    }
    if (!N.sticker && !N.bare) layer(function (c) { var f = c.createLinearGradient(0, top, 0, foot); f.addColorStop(0, css(s.pal.lit)); f.addColorStop(1, css(s.pal.dark)); c.fillStyle = N.open === 'blocks' ? css(s.pal.lit) : f; c.fillRect(x, top, w, foot - top); c.fillStyle = N.metal ? css(N.metal(s)) : '#fff'; c.fillRect(x, top, w, 1.6); if (N.open === 'blocks' || N.open === 'lens') { c.fillRect(x, top, 1.6, foot - top); c.fillRect(x + w - 1.6, top, 1.6, foot - top); } }, top, foot);
    g.save(); g.beginPath(); g.rect(x - (N.sticker ? 12 : 0), b.y - 40, w + (N.sticker ? 24 : 0), foot - b.y + 40); g.clip();
    if (N.sticker) sticker(s.man.face, x + w / 2, foot - size / 2 + (1 - up) * size, size, 0); else face(s.man.face, x + w / 2, foot + (1 - up) * size, size);
    g.restore();
  }
  function face(img, cx, foot, size) { g.imageSmoothingEnabled = false; g.drawImage(img, cx - size * 16 / 36, foot - size * 0.98, size * 32 / 36, size); }
  // Cut out and stuck on: the picture with a thick white edge.
  function sticker(img, cx, cy, size, turn) {
    var w = img && (img.naturalWidth || img.width), h = img && (img.naturalHeight || img.height); if (!w || !h || size < 2) return;
    var k = size / Math.max(w, h), i, a, c = shade || (shade = doc.createElement('canvas')), x = c.getContext('2d');
    c.width = w; c.height = h; x.drawImage(img, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#fff'; x.fillRect(0, 0, w, h);
    g.save(); g.translate(cx, cy); g.rotate(turn); g.imageSmoothingEnabled = false;
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; g.drawImage(c, -w * k / 2 + Math.cos(a) * 2.4, -h * k / 2 + Math.sin(a) * 2.4, w * k, h * k); }
    g.drawImage(img, -w * k / 2, -h * k / 2, w * k, h * k); g.restore();
  }
  // Both teams and the score, up from the first second to the last.
  function tallies(s, t, b, flip) {
    var r = b.score, h = b.h, top = b.y + (h - 58) / 2, N = s.net, tight = N.slant ? 14 : N.shape === 'pill' ? 8 : 0, left = r.x + 5 + tight, right = r.x + r.w - 5 - (N.shape === 'pill' ? 6 : N.slant ? 8 : 0);
    for (var i = 0; i < 2; i++) {
      var y = top + 13 + i * 18, mine = i === s.side, gap = s.score[i] > 9 ? 10 : 0, pad = hasLogo(s.teams[i]) ? 20 : 2;
      if (mine) { g.fillStyle = css(s.pal.base); g.fillRect(left - 4, y - 8.5, right - left + 7, 17); }
      if (pad > 2) emblem(s.teams[i], left + 8, y, 15, 1);
      var name = shortName(s.teams[i], right - left - 24 - gap - pad);
      word(name, left + pad, y + 0.5, fitText(name, 9, right - left - 22 - gap - pad), mine ? '#fff' : 'rgba(255,255,255,.75)');
      word(points(s, i, t), right, y + 0.5, 16 + bump(s, i, t) * 3, mine ? '#fff' : 'rgba(255,255,255,.82)', 'right');
    }
    word(s.when, (left + right) / 2, top + 48, 7.5, 'rgba(255,255,255,.8)', 'center');
  }
  function points(s, i, t) { var roll = i === s.side && !s.brief ? out(span(t, 700, 620)) : 1, from = Math.max(0, s.score[i] - 6); return String(roll === 1 ? s.score[i] : Math.round(from + (s.score[i] - from) * roll)); }
  function bump(s, i, t) { return i === s.side && !s.brief ? Math.sin(span(t, 700, 620) * Math.PI) : 0; }
  // Two halves for the boards with something in the middle: TOUCH | DOWN.
  function halves(text) {
    var known = {TOUCHDOWN: ['TOUCH', 'DOWN'], INTERCEPTION: ['INTER', 'CEPTION']}[text], at = text.indexOf(' ');
    return known || (at > 0 ? [text.slice(0, at), text.slice(at + 1)] : [text, '']);
  }
  function middle(s, t, b, swap, ink) {
    var N = s.net, m = s.man, hub = b.hub, mid = b.y + b.h / 2, cx = hub.x + hub.w / 2, parts = halves(s.text), away = {up: [0, -b.h], left: [-1, 0], cut: [0, 0]}[N.swap], on = N.swap === 'cut' ? (swap < 0.5 ? 0 : 1) : swap;
    var cy = N.hub === 'dial' ? hub.y + hub.h / 2 : N.hub === 'tall' ? hub.y + 38 : hub.y + 24, who = !!(m && m.face), size = N.hub === 'dial' ? 48 : N.hub === 'tall' ? 46 : 38;
    if (N.ghost) b.sides.forEach(function (r) { g.save(); g.beginPath(); g.rect(r.x, b.y + 2, r.w, b.h - 2); g.clip(); emblem({name: '', logo: s.team.logo && hasLogo(s.team) ? s.team.logo : null}, r.x + r.w / 2, mid, 96, 0.16); g.restore(); });
    // A score on each end, exactly where the board keeps them.
    for (var i = 0; i < 2; i++) {
      var ex = b.ends[i], mine = i === s.side, dark = N.paper || !mine;
      emblem(s.teams[i], ex, b.y + 18, 22, 1);
      word(points(s, i, t), ex, b.y + b.h - 14, 20 + bump(s, i, t) * 5, N.paper ? '#fff' : mine ? '#fff' : 'rgba(255,255,255,.8)', 'center');
    }
    // The middle: the crest, then the man.
    g.save(); g.beginPath(); if (N.hub === 'dial') g.arc(cx, cy, hub.w / 2 - 8, 0, 7); else g.rect(hub.x + 2, hub.y + 2, hub.w - 4, hub.h - 7.5 - (N.clock || 5.5)); g.clip();
    var turn = who ? smooth(span(t, TURN + 60, 360)) : 0;
    emblem(s.team, cx, cy - turn * hub.h, size * pop(span(t, 320, 340)), Math.min(1, span(t, 320, 120)));
    if (turn > 0) { var big = N.hub === 'dial' ? 66 : hub.h - 3 - (N.clock || 5.5); face(m.face, cx, (N.hub === 'dial' ? cy + hub.w / 2 - 6 : hub.y + hub.h - 5.5 - (N.clock || 5.5)) + (1 - turn) * hub.h, big); }
    g.restore();
    if (N.hub !== 'dial') word(s.when, cx, hub.y + hub.h - (N.clock || 5.5), fitText(s.when, 7, hub.w - 6), '#fff', 'center');
    b.sides.forEach(function (r, j) {
      g.save(); g.beginPath(); g.rect(r.x - 4, b.y, r.w + 8, b.h); g.clip();
      var ox = (away[0] ? (j ? 1 : -1) * (r.w + 12) : 0), oy = away[1];
      if (on < 1) letters(s, parts[j] || (j ? s.lines[0] || '' : ''), t, r.x + r.w / 2 + ox * on, mid + oy * on, r.w, 30, j ? parts[0].length : 0, ink);
      if (on > 0) {
        var c = r.x + r.w / 2 + ox * (1 - on), y = b.y - oy * (1 - on) + (b.h - 58) / 2;
        if (!j) {
          var first = (m && !s.brief ? m.first : s.text).toUpperCase(), last = (m ? m.last : s.team.name).toUpperCase(), n = m && m.number != null ? String(m.number) : '';
          word(first, c, y + 14, fitText(first, 9, r.w), ink.sub, 'center');
          word(last, c, y + 30, fitText(last, 19, r.w), ink.main, 'center');
          var tag = (n ? 'NO. ' + n : '') + (m && m.pos ? '   ' + m.pos : ''); word(tag, c, y + 46, fitText(tag, 9.5, r.w), ink.fine, 'center');
        } else {
          var one = s.lines[0] || s.text, two = m && m.star || s.lines[1] || s.team.name.toUpperCase();
          word(one, c, y + 23, fitText(one, 14, r.w), ink.main, 'center'); word(two, c, y + 42, fitText(two, 9.5, r.w), ink.fine, 'center');
        }
      }
      g.restore();
    });
  }
  // The big word, one letter at a time, each board with its own way of landing them.
  function letters(s, text, t, mid, cy, wide, size, before, ink) {
    if (!text) return;
    var N = s.net, px = fitText(text, size, wide - 10), track = px * 0.05, widths = [], total = 0, i, beat = s.brief ? 34 : 46, from = (s.brief ? 200 : 300) + before * beat;
    g.font = font(px);
    for (i = 0; i < text.length; i++) { widths[i] = g.measureText(text[i]).width + track; total += widths[i]; }
    var fit = total > wide - 4 ? (wide - 4) / total : 1, x = mid - total * fit / 2;
    for (i = 0; i < text.length; i++) {
      var k = span(t, from + i * beat, 300), e = out(k), cx = x + widths[i] * fit / 2, y = cy + 1, sx = fit, sy = 1, a = Math.min(1, k * 3), turn = 0;
      if (N.type === 'rise') y += (1 - e) * 40;
      else if (N.type === 'drop') y -= (1 - pop(k)) * 34;
      else if (N.type === 'slide') cx += (1 - e) * 170;
      else if (N.type === 'dash') { cx += (1 - e) * 260; sx *= 1 + (1 - e) * 1.6; }
      else if (N.type === 'slam') { sx *= 1 + (1 - e) * 1.7; sy = 1 + (1 - e) * 1.7; }
      else if (N.type === 'zoom') { sy = 0.2 + 0.8 * pop(k); y += (1 - e) * 12; }
      else if (N.type === 'pop') { sx *= Math.max(0.01, pop(k)); sy = Math.max(0.01, pop(k)); }
      else if (N.type === 'flip') { sy = k < 1 ? Math.abs(Math.cos((1 - k) * Math.PI * 2.5)) + 0.02 : 1; }
      else if (N.type === 'typed') { a = k > 0 ? 1 : 0; }
      else if (N.type === 'spread') { var q = out(span(t, from - before * beat, 620)); cx = mid + (cx - mid) * q; a = q; }
      else if (N.type === 'sweep') { a = k > 0 ? 1 : 0; sx *= 0.05 + 0.95 * e; }
      else if (N.type === 'beat') { y += (1 - e) * 40; y -= Math.max(0, Math.sin((t - i * 60) / 150)) * 4 * span(t, from + 500, 200); }
      else if (N.type === 'wobble') { var f = Math.floor(t / 130) + i * 7; sx *= Math.max(0.01, pop(k)); sy = Math.max(0.01, pop(k)); turn = Math.sin(f * 12.9) * 0.07; y += Math.sin(f * 7.3) * 1.3; }
      if (a > 0) {
        g.save(); g.globalAlpha *= a; g.translate(cx, y); if (turn) g.rotate(turn); if (N.slant) g.transform(1, 0, -0.16, 1, 0, 0); g.scale(sx, sy);
        if (N.outline) { g.font = font(px); g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'miter'; g.lineWidth = px * 0.2; g.strokeStyle = N.sticker ? css(s.pal.dark) : 'rgba(6,8,14,.9)'; g.strokeText(text[i], 0, 0); }
        word(text[i], 0, 0, px, ink.main, 'center', ink.flat); g.restore();
      }
      x += widths[i] * fit;
    }
    if (N.type === 'typed') { var done = Math.floor((t - from) / beat); if (done >= 0 && (done < text.length || Math.floor(t / 250) % 2)) { g.fillStyle = '#fff'; g.fillRect(Math.min(mid + wide / 2 - 5, mid - total * fit / 2 + widths.slice(0, Math.max(0, Math.min(done + 1, text.length))).reduce(function (n, w) { return n + w * fit; }, 0) + 1), cy - px * 0.4, 4, px * 0.8); } }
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
