/*
 * RL 27 OT7 foam pit: score in OT7 and you jump in it.
 *
 * A pit of foam blocks sits behind each end zone. The scorer keeps running,
 * takes off at the back line, flips and lands in it, foam everywhere; the two
 * closest teammates follow. Takes the place of the touchdown dances there.
 * Only pictures and positions after the score: the score itself is untouched.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, ID = 'rl27Ot7Pit'; if (!R || !D || root.RL27OT7Pit) return;
  var BACK = 2500, MID = 300, HALF = 74, WIDE = 76, NEAR = 10, AIR = 34, SPOTS = [0, -40, 40], COL = ['#c6ff00', '#20242c', '#9ba3ad', '#f4f6f8', '#88b800'], cubes = [], men = [], done = false, art = null, tick = 0;
  var api = root.RL27OT7Pit = {enabled: true, on: on, get men() { return men; }, get cubes() { return cubes.length; }};
  function on() { return !!(api.enabled && root.RL27OT7 && root.RL27OT7.live && !root.RL27OT7.probowl); }
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  // ---- The art, two field pixels to one art pixel ---------------------------------
  function canvas(w, h, fn) { var c = root.document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c.toDataURL('image/png'); }
  function shade(c, k) { var n = parseInt(c.slice(1), 16); return 'rgb(' + [n >> 16, n >> 8 & 255, n & 255].map(function (v) { return Math.round(v * k); }).join(',') + ')'; }
  function block(g, x, y, s, c) { g.fillStyle = shade(c, 0.62); g.fillRect(x, y, s, s); g.fillStyle = c; g.fillRect(x, y, s, s - 4); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(x, y, s, 2); }
  function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function make() {
    if (art) return art; var H = HALF * 2, r = rand(77);
    art = {pit: root.sprite_add(canvas(WIDE, H, function (g) {
      g.fillStyle = '#0b0c10'; g.fillRect(0, 0, WIDE, H); g.fillStyle = '#c6ff00'; g.fillRect(2, 2, WIDE - 4, H - 4); g.fillStyle = '#14161c'; g.fillRect(6, 6, WIDE - 12, H - 12); g.save(); g.beginPath(); g.rect(8, 8, WIDE - 16, H - 16); g.clip();
      for (var y = 4; y < H; y += 10) for (var x = 4; x < WIDE; x += 12) block(g, x + 2 * Math.round(r() * 3 - 1.5), y + 2 * Math.round(r() * 2 - 1), 12, COL[Math.floor(r() * 5)]); g.restore();
    }), 1, false, false, WIDE / 2, HALF),
      front: root.sprite_add(canvas(40, 18, function (g) { for (var i = 0; i < 3; i++) block(g, 2 + i * 12, 2, 12, COL[(i * 2 + 1) % 5]); for (i = 0; i < 2; i++) block(g, 8 + i * 12, 6, 12, COL[(i * 3) % 5]); }), 1, false, false, 20, 9),
      cube: root.sprite_add(canvas(40, 8, function (g) { for (var i = 0; i < 5; i++) { g.fillStyle = shade(COL[i], 0.62); g.fillRect(i * 8, 0, 8, 8); g.fillStyle = COL[i]; g.fillRect(i * 8, 0, 8, 6); } }), 5, false, false, 4, 4)}; return art;
  }
  // ---- After the score ------------------------------------------------------------------
  function start(man, c) {
    var end = num(man.x) > 1300 ? 1 : -1, pals = list(man.gmloffense ? 0x6c : 0x6d).filter(function (p) { return p !== man && !p.gmldead && !(p.gmltackling && p.gmltackling !== -4) && Math.hypot(p.x - man.x, p.y - man.y) < 420; }).sort(function (a, b) { return Math.hypot(a.x - man.x, a.y - man.y) - Math.hypot(b.x - man.x, b.y - man.y); }).slice(0, 2);
    // Teammates take the side they are already on, so nobody runs through anybody.
    pals.sort(function (a, b) { return num(a.y) - num(b.y); }); men = [man].concat(pals).map(function (p, i) { return {p: p, end: end, lane: MID + SPOTS[i], wait: i ? 26 + i * 10 : 10, t: 0, step: 'wait', turn: Math.random() < 0.5 ? 1 : -1}; });
  }
  function hold(p) { p.hspeed = 0; p.vspeed = 0; p.gmljforce = 0; }
  function move(m) {
    var p = m.p, tx = m.end > 0 ? BACK - 6 : 2600 - BACK + 6, dx, dy, d, v; m.t++;
    if (m.step === 'wait') { if (m.t < m.wait) return; m.step = 'run'; m.t = 0; m.pace = Math.max(3, Math.min(5.5, Math.hypot(tx - p.x, m.lane - p.y) / 42)); }
    hold(p);
    if (m.step === 'run') {
      dx = tx - p.x; dy = m.lane - p.y; d = Math.hypot(dx, dy); v = Math.min(m.pace, 1.6 + m.t * 0.3); p.gmlfacing = m.end; p.gmlanim = 2;
      if (d <= v) { p.x = tx; p.y = m.lane; m.step = 'air'; m.t = 0; } else { p.x += dx / d * v; p.y += dy / d * v; } return;
    }
    if (m.step === 'air') { var k = Math.min(1, m.t / AIR), land = m.end > 0 ? BACK + NEAR + WIDE / 2 - 2 : 2600 - BACK - NEAR - WIDE / 2 + 2; p.x = tx + (land - tx) * k; p.gmlz = Math.sin(Math.PI * k) * 34; if (k >= 1) { m.step = 'in'; m.t = 0; p.gmlz = 0; splash(p); } return; }
    p.gmlz = 0;
  }
  function splash(p) { for (var i = 0; i < 26; i++) { var a = Math.random() * Math.PI * 2, s = 0.6 + Math.random() * 2.1; cubes.push({x: num(p.x), y: num(p.y) + 1, z: 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.6, vz: 2.4 + Math.random() * 3.2, c: Math.floor(Math.random() * 5), t: 0, r: Math.random() * 90}); } }
  function step(c) {
    tick++; var b = D.ball && D.ball(), s = num(c.gmlstate); if (!on()) { men = []; cubes = []; done = false; return; } make(); if (s === 10) return;
    if (s !== 2 || !b || num(b.gmlstate) !== 6) { if (men.length) men.forEach(function (m) { m.p.gmlz = 0; }); men = []; cubes = []; done = false; return; }
    if (!done) { var man = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0]; if (!man) return; done = true; start(man, c); }
    men.forEach(move);
    cubes.forEach(function (q) { q.t++; q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vz -= 0.24; q.r += 7; if (q.z < 0) { q.z = 0; q.vz = -q.vz * 0.35; q.vx *= 0.6; q.vy *= 0.6; } }); cubes = cubes.filter(function (q) { return q.t < 110; });
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] foam pit', e); men = []; } return v; });
  // ---- Drawing ------------------------------------------------------------------------------
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent, under = object && object.DrawEventBegin || root.gml_Object_obj_player_Draw_72, drawn = -1, lead = null;
  function pits(p) { // under every body, once a frame: the first player drawn takes it
    if (!on() || !art) return; if (drawn !== tick) { drawn = tick; lead = p; } if (lead !== p) return;
    [BACK + NEAR + WIDE / 2, 2600 - BACK - NEAR - WIDE / 2].forEach(function (x) { root.draw_sprite_ext(p, art.pit, 0, x, MID, 1, 1, 0, 16777215, 1); });
  }
  var KEY = object && Object.keys(object).filter(function (k) { return object[k] === root.gml_Object_obj_player_Draw_72; })[0];
  if (KEY) object[KEY] = root.gml_Object_obj_player_Draw_72 = function (p) { try { pits(p); } catch (e) { console.warn('[RL27] foam pit', e); api.enabled = false; } return under.apply(this, arguments); }; else console.warn('[RL27] foam pit: no place to draw it');
  if (typeof inner === 'function') object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    var m = null, i, C = root.RL27Celebrations, out; for (i = 0; i < men.length; i++) if (men[i].p === p) m = men[i];
    if (!m || m.step === 'wait' || m.step === 'run') return inner.apply(this, arguments);
    var spr = p.sprite_index, at = p.image_index, y = p.y, d = C && (m.step === 'air' ? C.DANCES.backflip : C.CHEER), ok = d && d.id >= 0;
    if (ok) { p.sprite_index = d.id; p.image_index = m.step === 'air' ? Math.min(d.frames - 1, Math.floor((0.2 + 0.42 * Math.min(1, m.t / AIR)) * d.frames)) : Math.floor(m.t / 60 * 1000 / d.ms * d.frames) % d.frames; }
    if (m.step === 'in') p.y = y + Math.max(5, 11 - m.t * 0.25); // up to the waist, then he pops back up
    try { out = inner.apply(this, arguments); } finally { p.sprite_index = spr; p.image_index = at; p.y = y; }
    try { if (m.step === 'in') { root.draw_sprite_ext(p, art.front, 0, p.x, y + 9, 1, 1, 0, 16777215, 1); if (m === men[0]) cubes.forEach(function (q) { root.draw_sprite_ext(p, art.cube, q.c, q.x, q.y - q.z, 1, 1, Math.round(q.r / 45) * 45, 16777215, Math.min(1, (110 - q.t) / 20)); }); } } catch (e) { console.warn('[RL27] foam', e); } return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
