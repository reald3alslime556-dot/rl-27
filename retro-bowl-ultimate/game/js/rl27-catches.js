/*
 * RL 27 spectacular catches: one-handed over the shoulder, one-handed from
 * behind, climbing over a defender, and the toe drag on the sideline.
 *
 * Rare on purpose: two a game at the most, both teams together, and only on a
 * throw that asks for it (rules and motion: rl27-catches-core.js). He goes up
 * for it before the ball is there, the ball lands in his hand and he brings it
 * in. An ordinary catch is left alone.
 *
 * Offline only. Uses the match.step, catch.reach and catch.completed modifiers
 * and layers the draw events of obj_player and obj_ball; where anybody is and
 * how fast he runs is untouched. Load after rl27-moves.
 * Off: RL27Catches.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27CatchesCore, D = root.RBDefense, F = root.RL27Celebrations, X = root.RL27XFactor, ID = 'rl27Catches', FLIGHT = 3;
  if (!R || !K || !D || !F || !F.strip || !root.JSON_game || root.RL27Catches) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 spectacular catches', default: true, online: 'off'});
  var api = root.RL27Catches = {enabled: true, log: [], get act() { return act; }}, game = null, act = null, was = null, art = {};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function now() { return root.performance.now(); }
  function live() { return api.enabled && R.on(ID) && !R.online(); }
  function list(asset) { var l = root.GetWithArray(root.YYASSET_REF(asset)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function skill(p) { var m = p.gmlpmap; return m != null && m !== -4 && root.ds_exists(m, 1) ? num(root.ds_map_find_value(m, 'skill'), 5) || 5 : 5; }
  function star(p) { try { var e = X && X.enabled && X.man && X.man(p); return e ? e.tier === 'x' ? 2 : 1 : 0; } catch (_) { return 0; } }
  function scrimmage(c) { var d = num(c.gmldown); return (d >= 1 && d <= 4 || d === 6) && !num(c.gmlkicking); }
  function big(c) { var s = c.gmlteam_score || [0, 0]; return num(c.gmldown) === 4 || num(c.gmlquarter) >= 4 && num(c.gmlminutes) < 2 && Math.abs(num(s[0]) - num(s[1])) <= 8; }

  // ---- Is this throw one of them? Looked at once, just before the ball arrives.
  function plan(c, b) {
    var way = num(c.gmldrivedir, 1) < 0 ? -1 : 1, foes = list(0x6d), best = null;
    list(0x6c).forEach(function (p) {
      if (p.gmldead || [2, 3, 4].indexOf(num(p.gmlposition)) < 0 || p.gmltackling && p.gmltackling !== -4 || [4, 5, 8, 10].indexOf(num(p.gmlanim)) >= 0) return;
      var rx = num(b.x) - num(p.x), ry = num(b.y) - num(p.y), vx = num(b.x) - was.x - num(p.hspeed), vy = num(b.y) - was.y - num(p.vspeed), vv = vx * vx + vy * vy; if (vv < 1) return;
      var eta = -(rx * vx + ry * vy) / vv, ox = rx + vx * eta, oy = ry + vy * eta, off = Math.hypot(ox, oy); if (eta < 1 || off > 26) return;
      eta -= Math.sqrt(Math.max(0, 18 * 18 - off * off) / vv); ox = rx + vx * eta; oy = ry + vy * eta; // he has it as soon as it is within reach
      if (!best || eta < best.eta) best = {p: p, eta: eta, off: off, ox: ox, oy: oy};
    });
    if (!best || best.eta * was.ms > 400) return null; was.looked = true;
    var p = best.p, y = num(p.y) + num(p.vspeed) * best.eta, face = num(p.gmlfacing, way) || way, o = {
      yards: (num(p.x) - num(c.gmlx_scrim)) * way / 20, edge: Math.min(y - 134, 466 - y), off: best.off, up: Math.max(0, num(b.gmlheight) + (num(b.gmlheight) - was.z) * best.eta + was.fall * best.eta * best.eta / 2) - best.oy, behind: best.ox * face < -3,
      tight: foes.reduce(function (n, d) { return d.gmldead || num(d.gmlanim) === 4 ? n : Math.min(n, Math.hypot(num(d.x) - num(p.x), num(d.y) - num(p.y))); }, 99)};
    var kind = K.kind(o); if (!kind || !K.allowed(game) || Math.random() >= K.chance(kind, skill(p), star(p), big(c))) return null; return {p: p, kind: kind};
  }
  function begin(p, kind) { act = {p: p, kind: kind, t: 0, caught: 0, late: false, seen: now(), wait: now()}; }
  api.begin = begin;
  function step(c) {
    if (!game || game.c !== c) { game = {c: c, made: 0, since: 0}; act = was = null; }
    if (num(c.gmlstate) !== 2) { act = was = null; return; }
    Object.keys(K.MOVES).forEach(sprite); var b = D.ball(), t = now();
    if (act && !act.caught && !act.late && (!b || num(b.gmlstate) !== FLIGHT || t - act.wait > K.MOVES[act.kind].ms * K.MOVES[act.kind].meet + (act.kind === 'jump' ? 130 : 240))) act.late = true; // it went somewhere else
    if (!live() || !b || b.gmlis_dead || num(b.gmlstate) !== FLIGHT || !scrimmage(c)) { was = null; return; }
    if (!was || was.b !== b || was.serial !== D.passSerial) { if (!was || was.serial !== D.passSerial) game.since++; was = {b: b, serial: D.passSerial, x: num(b.x), y: num(b.y), z: num(b.gmlheight), vz: null, fall: 0, at: t, ms: 33}; return; }
    if (!was.looked && !act && t > was.at) { was.ms = was.ms * 0.7 + Math.min(80, t - was.at) * 0.3; var q = plan(c, b); if (q) begin(q.p, q.kind); }
    var vz = num(b.gmlheight) - was.z; if (was.vz != null) was.fall = Math.min(0, vz - was.vz); was.vz = vz; was.x = num(b.x); was.y = num(b.y); was.z = num(b.gmlheight); was.at = t;
  }
  R.modifiers('match.step').add(ID, function (_, c) { try { if (c) step(c); } catch (e) { act = was = null; console.warn('[RL27] catch', e); } });
  // He is reaching for it, so he reaches it.
  R.modifiers('catch.reach').add(ID, function (reach, ctx) { return act && !act.caught && !act.late && ctx.player === act.p ? reach + 9 : reach; });
  R.modifiers('catch.completed').add(ID, function (_, ctx) {
    var p = ctx.player, b = ctx.ball; if (!act || act.p !== p || act.caught || act.late) return _;
    act.caught = now(); act.ball = b; act.spin = ((num(b.gmlrotation) + 90) % 180 + 180) % 180 - 90; act.dx = num(b.x) - num(p.x); act.dy = num(b.y) - num(b.gmlheight) - num(p.y); game.made++; game.since = 0; api.log.push(act.kind);
    if (act.kind === 'toe') { p.y = Math.max(136, Math.min(464, num(p.y))); p.vspeed = num(p.y) < 300 ? 0.25 : -0.25; }
    try { root.RL27Commentary.moment('great', p, act.kind === 'back' ? 'one' : act.kind); } catch (_) {} try { root.gml_Script_s_sound_audience_catch(p, p); } catch (_) {} return _;
  });

  // ---- How it looks ------------------------------------------------------------------------------------------
  function sprite(kind) { if (art[kind] == null) art[kind] = root.sprite_add(F.strip({frames: K.FRAMES, pose: function (t) { return K.pose(kind, t * K.FRAMES / (K.FRAMES - 1)); }}).toDataURL('image/png'), K.FRAMES, false, false, 22, 36); return art[kind]; }
  function object(name) { return root.JSON_game.GMObjects.find(function (o) { return o && o.pName === name; }); }
  var man = object('obj_player'), ball = object('obj_ball'), drawMan = man && man.DrawEvent, drawBall = ball && ball.DrawEvent; if (typeof drawMan !== 'function' || typeof drawBall !== 'function') { api.enabled = false; return; }
  man.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    if (!act || act.p !== p) return drawMan.apply(this, arguments); var t = now(), go = !p.gmldead && num(p.gmlanim) !== 4 && K.advance(act, Math.min(60, t - act.seen)); act.seen = t; if (!go) { act = null; return drawMan.apply(this, arguments); }
    var id = sprite(act.kind); if (!(id >= 0)) return drawMan.apply(this, arguments); var s = p.sprite_index, i = p.image_index; p.sprite_index = id; p.image_index = Math.min(K.FRAMES - 1, Math.round(act.t * (K.FRAMES - 1)));
    if (act.caught && act.kind === 'toe' && act.t < 0.72) rubber(p); try { drawMan.apply(this, arguments); } finally { p.sprite_index = s; p.image_index = i; }
    if (act.caught && act.ball && act.ball.gmlholder === p.id) football(p);
  };
  // Little black pellets kicked up by his toes.
  function rubber(p) {
    var a = root.draw_get_alpha(), ink = root.draw_get_colour(), way = num(p.image_xscale, 1) < 0 ? -1 : 1; root.draw_set_colour(0x1c241c);
    for (var i = 0; i < 6; i++) { var u = (act.t * 5 + i / 6) % 1, x = num(p.x) - way * (4 + u * (9 + i % 3 * 3)), y = num(p.y) + (i % 3 - 1) - Math.sin(u * Math.PI) * (3 + i % 2 * 2); root.draw_set_alpha(0.8 * (1 - u)); root.draw_rectangle(x, y, x + 1, y + 1, false); }
    root.draw_set_alpha(a); root.draw_set_colour(ink);
  }
  // The ball goes from where it was in the air into his hand, and stays there. It is
  // drawn with him, in front, so the game's own ball sits these frames out.
  function football(p) {
    var b = act.ball, q = K.pose(act.kind, act.t), k = Math.min(1, (now() - act.caught) / 110), hx = (q.ball[0] + q.x) * num(p.image_xscale, 1), hy = (q.ball[1] + q.y + 1) * num(p.image_yscale, 1); k = k * k * (3 - 2 * k);
    root.draw_sprite_ext(b, b.sprite_index, 0, num(p.x) + act.dx + (hx - act.dx) * k, num(p.y) + act.dy + (hy - act.dy) * k, 2, 2, act.spin * (1 - k), 0xffffff, 1);
  }
  ball.DrawEvent = root.gml_Object_obj_ball_Draw_0 = function (b) { if (act && act.caught && act.ball === b && b.gmlholder === act.p.id) return; return drawBall.apply(this, arguments); };
})(typeof window !== 'undefined' ? window : globalThis);
