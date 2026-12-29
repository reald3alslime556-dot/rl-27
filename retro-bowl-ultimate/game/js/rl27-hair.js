/* RL 27: your player's drawn hairstyle away from the portrait pages.
 *
 * On the field it only shows with no helmet on: one that got knocked off, or
 * 7-on-7 and the Pro Bowl, where nobody wears one. On the game's own player cards the finished portrait replaces the card's.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, C = root.RBC27Career, K = root.RL27HairCore, L = root.RBC27CareerLook, S = root.RL27Stage; if (!R || !C || !K || !L || !S || root.RL27Hair) return;
  var api = root.RL27Hair = {enabled: true, card: card, last: null}, asked = {}, cards = {}, order = [];
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function state() { var h = root.global && root.global.rbCareerHS, P = root.RBC27CareerStart, t = P && P.practice && P.practice(); return t && t.journey ? t : h && (h.stage === 'game' || h.ot7) ? h : C.state(); }
  function look() { var s = state(), a = s && s.journey && s.journey.build && s.journey.build.look; return a && a.cut >= K.FIRST ? a : null; }
  // His whole look, whatever the haircut: the card and the pages show the same man.
  function own() { var s = state(); return s && s.journey && s.journey.build && s.journey.build.look || null; }
  function bgr(c) { return c[2] << 16 | c[1] << 8 | c[0]; }
  // Natural color comes off his own face sheet, so the portrait is drawn once to learn it.
  function tone(a, map) {
    var c = L.tone(a), key = L.faceName(a) + a.face; if (c) return c;
    if (!asked[key]) { asked[key] = true; try { S.face({map: map, pos: 'WR', state: state(), shirt: '#24407a', helmet: '#ffffff'}); } catch (_) {} }
    return K.tone({color: a.hair});
  }

  if (root.RL27Story) root.RL27Story.add({t: 'MY HAIR', first: true, page: 'barber', show: function () { return true; }, line: function (x) { var a = x.s && x.s.journey && x.s.journey.build && x.s.journey.build.look, st = a && K.style(a.cut); return st ? st.name + '. Change the cut, the color or the tips.' : 'Freeforms, wolf cut, locs, twists and more.'; }});

  // ---- On the field ------------------------------------------------------------------------------------
  var FLAT = /dive|falling|getup|slide/;
  function draw(p) {
    var M = root.RBC27CareerMatchday, c = R.controller(); if (!M || !c || C.onlineBusy && C.onlineBusy() || !M.mine(p, c)) return;
    if (!(p.rl27Bare || root.RL27OT7 && root.RL27OT7.live)) return; // a helmet covers it
    var a = look(); if (!a) return; var s = K.style(a.cut), sp = p.sprite_index, H = root.RBC27Helmet, at = H && H.head && H.head(sp, p.image_index); if (!s || !at) return;
    var sx = num(p.image_xscale, 1) || 1, sy = num(p.image_yscale, 1) || 1, ox = num(root.sprite_get_xoffset(sp)), oy = num(root.sprite_get_yoffset(sp)), X = num(p.x), Y = num(p.y) - num(p.gmlz);
    var flat = FLAT.test(root.sprite_get_name(sp)), ink = K.shades(tone(a, p.gmlpmap)), l = at.minX, r = at.maxX, t = at.minY, b = at.maxY, w = r - l + 1, i;
    var tip = a.tips ? K.tips[a.tips][1] : null; if (tip === 'team') tip = p.gmlshirt && p.gmlshirt.length >= 3 ? [p.gmlshirt[2], p.gmlshirt[1], p.gmlshirt[0]].map(function (v) { return Math.round(v <= 1 ? v * 255 : v); }) : [241, 185, 50]; tip = tip || ink['+'];
    function px(u, v, w, h, c) { var x1 = X + (u - ox) * sx, x2 = X + (u + w - ox) * sx, y1 = Y + (v - oy) * sy, y2 = Y + (v + h - oy) * sy; root.draw_set_color(bgr(c)); root.draw_rectangle(Math.min(x1, x2), Math.min(y1, y2), Math.max(x1, x2) - 0.5, Math.max(y1, y2) - 0.5, false); }
    root.draw_set_alpha(1);
    var skin = [p.gmlcol_skin_r, p.gmlcol_skin_g, p.gmlcol_skin_b].map(function (v) { return Math.round(num(v) * (num(v) <= 1 ? 255 : 1)); }), deep = Math.max(2, Math.round((b - t + 1) * 0.45));
    px(l, t, w, deep, s.bald ? skin : ink.o); if (s.bald) { root.draw_set_color(16777215); return; }
    px(l + 1, t, 1, 1, ink['+']); px(l + 3, t + 1, 1, 1, ink['+']); px(l, t + deep, 1, 2, ink.o);
    if (!flat && s.up) {
      if (s.name === 'MOHAWK') { px(l + 2, t - 2, 2, 2, ink.o); px(l + 2, t - 3, 2, 1, tip); }
      else if (s.name === 'MAN BUN') px(l, t - 2, 2, 2, ink.o);
      else if (s.name === 'HIGH TOP') { px(l, t - 3, w, 3, ink.o); px(l + 1, t - 2, 1, 1, ink['+']); }
      else if (s.name === 'AFRO') { px(l, t - 2, w, 2, ink.o); px(l + 1, t - 3, w - 2, 1, ink.o); px(l - 1, t - 1, 1, deep + 2, ink.o); px(r + 1, t - 1, 1, deep, ink.o); px(l + 2, t - 2, 1, 1, ink['+']); }
      else if (s.up > 1) { px(l, t - 1, w, 1, ink.o); for (i = 0; i < w; i += 2) px(l + i, t - 2, 1, 1, a.tips ? tip : ink.o); }
      else px(l + 1, t - 1, w - 2, 1, ink.o);
    }
    if (s.side) px(l - 1, t + 1, 1, deep + 1, ink.o);
    if (s.back) { // hanging off the back of the head, trailing a little when he runs
      var n = Math.min(4, s.back), run = Math.abs(num(p.hspeed)) + Math.abs(num(p.speed)) > 0.4 || /run/.test(root.sprite_get_name(sp)), sway = run ? Math.floor(num(p.image_index)) % 2 : 0;
      for (i = 0; i < n; i++) { var lag = run && i > 1 ? 1 : 0, end = i === n - 1; px(l - lag - (end ? sway : 0), b - 1 + i, end ? 1 : 2, 1, end && a.tips ? tip : i % 2 ? ink['+'] : ink.o); }
    }
    root.draw_set_color(16777215); api.last = {name: s.name};
  }
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent;
  if (typeof inner === 'function') object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    var out = inner.apply(this, arguments); if (api.enabled) try { draw(p); } catch (e) { api.enabled = false; console.warn('[RL27] hair', e); } return out;
  };

  // ---- The game's own cards ------------------------------------------------------------------------------
  function hex(c, d) { return c && c.length >= 3 && c[0] >= 0 ? '#' + [2, 1, 0].map(function (i) { return ('0' + Math.round(num(c[i]) * (c[i] <= 1 ? 255 : 1)).toString(16)).slice(-2); }).join('') : d; }
  function card(native, self, args) { // (inst, other, x, y, map, scale): true once ours is on the card
    var inst = args[0], map = args[4]; if (!api.enabled || !inst || !C.fullAllowed() || !C.exists(map) || C.get(map, 'rb_career') == null) return false;
    var a = own(); if (!a) return false; var shirt = hex(inst.gmlshirt, null), helmet = hex(inst.gmlhelmet, '#ffffff'); if (!shirt) return false;
    var key = JSON.stringify([a, shirt, helmet]), it = cards[key];
    if (!it) {
      it = cards[key] = {id: -1, face: S.face({map: map, pos: 'WR', state: C.state(), shirt: shirt, helmet: helmet})}; order.push(key);
      if (order.length > 6) { var gone = order.shift(), old = cards[gone]; delete cards[gone]; if (old.id >= 0) try { root.sprite_delete(old.id); } catch (_) {} }
      root.setTimeout(function () { try { if (it.face) it.id = root.sprite_add(it.face.toDataURL('image/png'), 1, false, false, 0, 0); } catch (e) { console.warn('[RL27] hair card', e); } }, 900);
    }
    if (!(it.id >= 0) || root.sprite_get_width(it.id) < 2) return false;
    root.shader_reset(); root.draw_sprite_ext(inst, it.id, 0, args[2], args[3], args[5], args[5], 0, 16777215, 1); api.carded = true; return true;
  }
})(typeof window !== 'undefined' ? window : null);
