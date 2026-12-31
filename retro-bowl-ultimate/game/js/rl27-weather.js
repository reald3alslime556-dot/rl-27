/*
 * RL 27 weather that matters. On top of the game's own rain, snow and wind
 * (gameday/weather.js):
 *
 *   SNOW     the field turns white quarter by quarter, crews keep the yard
 *            lines clear, and everybody leaves footprints. Some games are
 *            blizzards: more snow, and a wind.
 *   WIND     pushes long passes, not only kicks. Now and then a gale.
 *   FOOTING  a hard cut on a wet or frozen field can slip.
 *
 * A card before the first kickoff says what you are playing in. Same rules
 * for both teams. Off online, in practice and in domes. RL27Weather.enabled.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, W = root.RBC27Weather, doc = root.document, ID = 'rl27Weather', rnd = Math.random; if (!R || !D || !W || root.RL27Weather) return;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 snow cover, wind on passes and slips', default: true, online: 'off'});
  var api = root.RL27Weather = {enabled: true, kind: kind, get prints() { return prints.length; }, get level() { return level; }, slips: 0, cuts: 0, drift: drift}, prints = [], art = null, level = 0, game = null, slip = [], air = null, tick = 0;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function sky() { return list(0x76)[0] || null; }
  function on() { var m = R.master(); return !!(api.enabled && R.on(ID) && !R.online() && m && !num(m.gmlgamepractice)); }
  function kind(w) { w = w || sky(); if (!w) return ''; var t = num(w.gmltype), v = num(w.gmlwind); return t === 2 ? w.rl27Blizzard ? 'blizzard' : 'snow' : t === 1 ? W.level && W.level() === 'pouring' ? 'storm' : 'rain' : v >= 7 ? 'gale' : v >= 4 ? 'wind' : ''; }
  // How far a pass has been pushed after t frames in the air. wind 0-9.
  function drift(wind, t) { return wind < 3 || t < 20 ? 0 : Math.min(wind * 0.055, (t - 20) * 0.0011 * wind); }

  // ---- The snow on the ground: four covers, cut in 4-pixel blocks ------------------------------------------
  function make() {
    if (art) return; var CW = 650, CH = 92, c = doc.createElement('canvas'); c.width = CW * 4; c.height = CH; var g = c.getContext('2d'), n = [], i, f, x, y; function hash(a, b) { var h = Math.imul(a * 374761393 + b * 668265263, 1274126177); return ((h ^ h >>> 15) >>> 0) / 4294967296; }
    function smooth(px, py, s) { var ax = px / s, ay = py / s, ix = Math.floor(ax), iy = Math.floor(ay), u = ax - ix, v = ay - iy; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return (hash(ix, iy) * (1 - u) + hash(ix + 1, iy) * u) * (1 - v) + (hash(ix, iy + 1) * (1 - u) + hash(ix + 1, iy + 1) * u) * v; }
    for (y = 0; y < CH; y++) for (x = 0; x < CW; x++) n.push(smooth(x, y, 26) * 0.5 + smooth(x + 90, y + 40, 9) * 0.32 + hash(x, y) * 0.18);
    for (f = 0; f < 4; f++) { var cut = [0.56, 0.44, 0.33, 0.2][f], im = g.createImageData(CW, CH); for (i = 0; i < n.length; i++) { x = i % CW; y = Math.floor(i / CW); var line = ((x * 4 + 2 - 300) % 100 + 100) % 100, clear = x * 4 >= 296 && x * 4 <= 2304 && (line < 6 || line > 94); if (n[i] < cut || clear && f < 4 && hash(x, y + 7) > 0.12) continue; var deep = n[i] > cut + 0.16, k = i * 4; im.data[k] = deep ? 244 : 218; im.data[k + 1] = deep ? 248 : 228; im.data[k + 2] = 255; im.data[k + 3] = deep ? 232 : 176; } g.putImageData(im, f * CW, 0); }
    art = {snow: root.sprite_add(c.toDataURL('image/png'), 4, false, false, 0, 0)}; c = doc.createElement('canvas'); c.width = 6; c.height = 4; g = c.getContext('2d'); g.fillStyle = 'rgba(70,104,74,.62)'; g.fillRect(0, 0, 3, 2); g.fillRect(3, 2, 3, 2); art.foot = root.sprite_add(c.toDataURL('image/png'), 1, false, false, 3, 2);
  }
  function ground() { // under the players, over the field
    if (!level || !art || !on()) return; root.draw_set_alpha(1); root.draw_sprite_ext(R.controller(), art.snow, level - 1, 0, 116, 4, 4, 0, 16777215, 0.92); for (var i = 0; i < prints.length; i++) root.draw_sprite_ext(R.controller(), art.foot, 0, prints[i][0], prints[i][1], prints[i][2], 1, 0, 16777215, 0.85);
    // The line of scrimmage and the line to gain stay on top of it.
    var c = R.controller(), d = num(c.gmldown); if (level > 1 && num(c.gmlstate) === 2 && !num(c.gmlkicking) && d >= 1 && d <= 6) { [[num(c.gmlx_scrim), 0xc83c28], [d <= 4 ? num(c.gmlx_yards) : 0, 0x1ed2ff]].forEach(function (z) { if (!(z[0] > 300 && z[0] < 2300)) return; root.draw_set_color(z[1]); root.draw_rectangle(z[0] - 1, 118, z[0] + 1, 482, false); }); root.draw_set_color(16777215); }
  }
  (function () { var key = 'gml_Script_s_obj_controller_draw_begin', prev = root[key]; if (typeof prev !== 'function') return; var next = function () { var out = prev.apply(this, arguments); try { ground(); } catch (e) { level = 0; console.warn('[RL27] snow', e); } return out; }; root[key] = next; var J = root.JSON_game;
    [J.Scripts].concat(J.GMObjects).forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (o[k] === prev) o[k] = next; }); }); if (R.layer) R.layer('s_obj_controller_draw_begin', ID, prev); })();

  // ---- Every step ---------------------------------------------------------------------------------------------
  function begin(c) {
    game = c; prints = []; slip = []; level = 0; air = null; api.slips = api.cuts = 0; var w = sky(); if (!w || !on()) return; if (num(w.gmltype) === 2 && rnd() < 0.35) { w.rl27Blizzard = true; w.gmlwind = 4 + Math.floor(rnd() * 5); w.gmlwind_dir = Math.floor(rnd() * 8); } else if (num(w.gmltype) === 0 && rnd() < 0.1) { w.gmlwind = 7 + Math.floor(rnd() * 3); w.gmlwind_dir = Math.floor(rnd() * 8); }
  }
  var CARD = {blizzard: ['BLIZZARD', 'THE FIELD WILL DISAPPEAR. HOLD ON TO THE BALL.'], snow: ['SNOW GAME', 'WATCH YOUR FOOTING ON HARD CUTS.'], storm: ['DOWNPOUR', 'WET BALL. SLICK FIELD. EXPECT FUMBLES.'], rain: ['RAIN', 'THE BALL IS WET. CATCH IT WITH TWO HANDS.'], gale: ['GALE FORCE WIND', 'DEEP BALLS AND KICKS WILL MOVE.'], wind: ['WINDY', 'LONG THROWS WILL DRIFT.']};
  function card(c) {
    var k = CARD[kind()], w = sky(); if (!k || c.rl27Sky) return; c.rl27Sky = 1; var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), d = doc.createElement('div'); d.setAttribute('role', 'status'); d.id = 'rl27-sky';
    d.style.cssText = 'position:fixed;z-index:70;pointer-events:none;width:' + 210 * u + 'px;left:' + (r.left + r.width / 2 - 105 * u) + 'px;top:' + (r.top + 24 * u) + 'px;background:rgba(14,18,36,.92);border-left:' + 5 * u + 'px solid #9fd4ff;color:#fff;box-sizing:border-box;padding:' + 2 * u + 'px ' + 8 * u + 'px;font-family:RBUBoot,RBCOperator8,monospace;line-height:1.5;white-space:pre';
    [[k[0] + (num(w.gmlwind) >= 3 ? '  ' + num(w.gmlwind) * 5 + ' MPH' : ''), 8, '#9fd4ff'], [k[1], 5, '#fff']].forEach(function (z) { if (!z[0]) return; var e = doc.createElement('div'); e.textContent = z[0]; e.style.cssText = 'font-size:' + Math.min(z[1], 192 / z[0].length) * u + 'px;color:' + z[2]; d.appendChild(e); }); doc.body.appendChild(d); root.setTimeout(function () { d.remove(); }, 4200);
  }
  function feet(men) { // a print every few steps
    men.forEach(function (p) { if (p.gmldead || num(p.gmlz) > 2) return; var q = p.rl27Foot, x = num(p.x), y = num(p.y); if (!q) { p.rl27Foot = [x, y, 1]; return; } if (Math.hypot(x - q[0], y - q[1]) < 13) return; q[0] = x; q[1] = y; q[2] = -q[2]; prints.push([x, y + q[2] * 1.5, x > q[0] ? 1 : -1]); }); if (prints.length > 280) prints.splice(0, prints.length - 280);
  }
  function footing(men, b, wet) { // a runner, or somebody chasing him, plants on nothing
    // Measured from where they were, 9 and 18 steps ago: players on routes have no speed of their own.
    if (tick % 9 === 0) men.forEach(function (p) {
      var x = num(p.x), y = num(p.y), q = p.rl27Way || []; p.rl27Way = [[x, y], q[0]]; if (q.length < 2 || !q[1] || p.rl27Slip || p.gmldead || [4, 5, 8, 9, 10].indexOf(num(p.gmlanim)) >= 0 || Math.hypot(x - num(b.x), y - num(b.y)) > 130) return;
      var ax = q[0][0] - q[1][0], ay = q[0][1] - q[1][1], bx = x - q[0][0], by = y - q[0][1], m = Math.hypot(ax, ay), n = Math.hypot(bx, by); if (m < 4.5 || m > 40 || n < 2.5 || n > 40 || (ax * bx + ay * by) / m / n > 0.7) return;
      api.cuts++; if (tick - num(p.rl27Cut, -999) < 60 || rnd() > wet) return; p.rl27Cut = tick; p.rl27Slip = 1; slip.push({p: p, t: 26, h: ax / 9, v: ay / 9, x: x, y: y}); api.slips++; root.gml_Script_s_fieldtxt(p, p, 'SLIPPED!');
    });
    slip = slip.filter(function (q) { // his feet go the old way and he loses most of his speed
      var p = q.p, k = q.t / 26, x = num(p.x), y = num(p.y); p.x = x - (x - q.x) * 0.72 * k + q.h * 0.3 * k; p.y = y - (y - q.y) * 0.72 * k + q.v * 0.3 * k; q.x = num(p.x); q.y = num(p.y); if (--q.t > 0 && !p.gmldead) return true; p.rl27Slip = 0; p.rl27Way = null; return false;
    });
  }
  function step(c) {
    tick++; if (game !== c) begin(c); if (!on()) { level = 0; return; } var w = sky(); if (w && root.RL27OT7 && root.RL27OT7.run && (root.RL27OT7.run.plain || root.RL27OT7.run.street || root.RL27Clear && root.RL27Clear.one())) { w.gmltype = 0; w.gmlwind = 0; } // the All-American Game: a clear night
    var s = num(c.gmlstate), k = kind(w), snow = k === 'snow' || k === 'blizzard'; if (!w || !k) { level = 0; return; } if (s === 10) return;
    if (snow) { if (!art) make(); var len = Math.max(1, 2 + num(R.master().gmlop_matchlength)) * 60, gone = num(c.gmlquarter, 1) - 1 + 1 - Math.min(1, (num(c.gmlminutes) * 60 + num(c.gmlseconds)) / len), now = Math.floor(gone * 1.05 + (k === 'blizzard' ? 1 : 0.35)); level = Math.max(level, Math.min(4, now)); if (k === 'blizzard' && tick % 2 && !(root.RBC27PerfMode && root.RBC27PerfMode.on())) { var v = root.g_pBuiltIn.view_camera[0]; root.instance_create_layer(root.camera_get_view_x(v) + rnd() * root.camera_get_view_width(v), 0, 'Weather', root.YYASSET_REF(0x79)); } }
    if (s === 1 || s === 2) card(c); if (s !== 2) { air = null; if (slip.length) { slip.forEach(function (q) { q.p.rl27Slip = 0; }); slip = []; } return; }
    var b = D.ball(), men; if (!b) return; var st = num(b.gmlstate); if (snow || k === 'rain' || k === 'storm') { men = list(0x6c).concat(list(0x6d)); if (snow && level) feet(men); if (st === 5) footing(men, b, k === 'storm' || k === 'blizzard' ? 0.26 : 0.16); }
    var wind = num(w.gmlwind); if (st === 3 && !num(c.gmlkicking) && wind >= 3) { if (!air || air.b !== b) air = {b: b, t: 0}; air.t++; var f = drift(wind, air.t), a = num(w.gmlwind_dir) * Math.PI / 4; b.x = num(b.x) + Math.cos(a) * f; b.y = num(b.y) - Math.sin(a) * f; } else air = null;
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] weather', e); level = 0; } return v; });
})(typeof window !== 'undefined' ? window : globalThis);
