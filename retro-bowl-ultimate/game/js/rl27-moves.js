/*
 * RL 27 moves: swim and spin past a blocker, rip the ball out from behind,
 * and the catches people replay.
 *
 * SWIM / SPIN (you, on defense): when your man is locked up with a blocker,
 *   swipe on a touch screen: left or right swims, up or down spins (a quick
 *   flick; slow drags still steer). Q and R on a keyboard; L1 and L2 on a pad. Win and he bursts past, lose and he is stuck for a second.
 * STRIP: right behind the runner. Button, F, or L1. Low odds, and a miss
 *   costs you a step.
 * CATCHES (both teams): one-handed grabs, toe-taps by the sideline and jump
 *   balls over a defender. A little extra reach, rolled once a throw; better
 *   hands and stars get it more often.
 *
 * Offline only. Odds: rl27-moves-core.js. Uses the catch.reach and
 * catch.completed modifiers and layers obj_player's draw event. Load after
 * rl27-hits and rl27-xfactor. Off: RL27Moves.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27MovesCore, D = root.RBDefense, DC = root.RBC27DefenseControls, X = root.RL27XFactor, F = root.RL27Celebrations, doc = root.document, ID = 'rl27Moves';
  if (!R || !K || !D || !DC || !DC.lib || !root.JSON_game || root.RL27Moves) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 trench moves, strips and special catches', default: true, online: 'off'});
  var lib = DC.lib, rnd = Math.random, api = root.RL27Moves = {enabled: true, log: [], can: can, go: go};
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function live() { return api.enabled && R.on(ID) && !R.online(); }
  function now() { return root.performance.now(); }
  function attr(p, k) { var m = p && p.gmlpmap; return m != null && m !== -4 && root.ds_exists(m, 1) ? num(root.ds_map_find_value(m, k)) || 5 : 5; }
  function man(p) { return {speed: attr(p, 'speed'), strength: attr(p, 'strength'), skill: attr(p, 'skill')}; }
  function star(p) { try { var e = X && X.enabled && X.man && X.man(p); return e ? e.tier === 'x' ? 2 : 1 : 0; } catch (_) { return 0; } }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object' && id.gmlanim != null) return id; try { return (root.GetWithArray(id) || [])[0] || null; } catch (_) { return null; } }
  function list(asset) { var l = root.GetWithArray(root.YYASSET_REF(asset)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function word(p, text, ink) { root.gml_Script_s_fieldtxt(p, p, text); list(0x72).forEach(function (t) { if (t.gmltxt === text) t.gmlcolour = ink; }); }

  // ---- What can your man do right now? 'block', 'strip' or '' -------------------------------------
  function blocker(p) { var q = one(p.gmltackling); if (!q) q = list(0x6c).filter(function (o) { return one(o.gmltackling) === p; })[0]; return q && q.gmloffense && !q.gmldead && num(q.gmlanim) !== 4 && Math.hypot(num(q.x) - num(p.x), num(q.y) - num(p.y)) < 30 ? q : null; }
  function carrier() { var b = lib.currentBall(), s = b ? num(b.gmlstate) : -1, t = b && !b.gmlis_dead && (s === 5 || s === 2 || s === 19) ? one(b.gmlholder) : null; return t && t.gmloffense && !t.gmldead && num(t.gmlanim) !== 4 ? t : null; }
  function can() {
    var c = R.controller(), p = D.selected; if (!live() || !c || num(c.gmlstate) !== 2 || !lib.liveDefense(c) || !p || p.gmldead || p.gmloffense || [4, 5, 8, 10].indexOf(num(p.gmlanim)) >= 0 || busy) return '';
    var t = carrier(), b = lib.currentBall(), q = blocker(p); if (q && q !== t) return 'block'; if (!t || num(b.gmlstate) !== 5) return '';
    var dir = num(c.gmldrivedir) === -1 ? -1 : 1, d = Math.hypot(num(t.x) - num(p.x), num(t.y) - num(p.y)); return d < K.stripReach && (num(t.x) - num(p.x)) * dir > -3 ? 'strip' : '';
  }
  var busy = null, last = 0, before = {}; // busy: the burst past a beaten blocker
  function play() { var c = R.controller(); return c ? c.gmlplaystart_time : 0; }
  function go(kind, way) { // 'swim', 'spin' or 'strip'
    var state = can(), p = D.selected, t = carrier(), c = R.controller(); if (!state || now() - last < K.cooldown || (kind === 'strip') !== (state === 'strip')) return false; last = now();
    if (kind === 'strip') {
      var win = rnd() < K.strip(man(p), man(t), star(p)), b = lib.currentBall(), ok = win && t.x > 400 && t.x < 2200 && !num(c.gmlkicking) && !num(b.gmlfumble_time); api.log.push(ok ? 'strip' : 'strip-miss'); pose(p, 'rip');
      if (ok) { word(p, 'STRIPPED!', 0x30b8ff); if (p.gmltackling && p.gmltackling !== -4) p.gmltackling = -4; t.gmltackling = -4; root.gml_Script_s_drop_ball(t, p, true); } else { word(p, 'MISSED THE RIP', 0xffffff); p.hspeed *= 0.35; p.vspeed *= 0.35; } return true;
    }
    var q = blocker(p), rep = before.drive === num(c.gmldrives) && before.kind === kind, won = rnd() < K.beat(kind, man(p), man(q), rep, star(p) * 0.08); before = {drive: num(c.gmldrives), kind: kind}; api.log.push(won ? kind : kind + '-miss');
    if (!won) { word(p, rep ? 'HE SAW IT COMING' : 'STONEWALLED', 0xffffff); return true; }
    p.gmltackling = -4; q.gmltackling = -4; p.gmltacklecount = 0; q.gmltackle_time = p.gmltackle_time = num(root.g_pBuiltIn.get_current_time()); root.gml_Script_s_set_anim(q, p, 0); root.gml_Script_s_set_anim(p, q, 2); q.hspeed = q.vspeed = 0;
    var b2 = lib.currentBall(), aim = t || b2, dx = num(aim.x) - num(p.x), dy = num(aim.y) - num(p.y), d = Math.hypot(dx, dy) || 1, pace = Math.max(1.3, num(D.controlledSpeedCap(c)) || 1.6) * 1.35, side = way || (num(p.y) <= num(q.y) ? -1 : 1);
    busy = {p: p, q: q, qx: num(q.x), qy: num(q.y), vx: dx / d * pace, vy: dy / d * pace + side * pace * 0.45, until: now() + K.burst, stun: now() + 750, play: play()}; p.rl27HitUntil = Date.now() + K.burst;
    word(p, kind === 'swim' ? 'SWIM MOVE!' : 'SPIN MOVE!', 0x30b8ff); pose(p, kind); return true;
  }
  function step(c) {
    pads(); if (busy) {
      var b = busy, t = now(); if (b.play !== play() || num(c.gmlstate) !== 2 || b.p.gmldead) { b.p.rl27HitUntil = 0; busy = null; }
      else { if (t < b.stun && !b.q.gmldead) { b.q.x = b.qx; b.q.y = b.qy; b.q.hspeed = b.q.vspeed = 0; if (one(b.q.gmltackling) === b.p) b.q.gmltackling = -4; } if (t < b.until) { if (one(b.p.gmltackling) === b.q) b.p.gmltackling = -4; b.p.hspeed = b.vx; b.p.vspeed = b.vy; b.vy *= 0.94; } else if (t > b.stun) busy = null; }
    }
    // A swipe counts while he is blocked and for a moment on either side of it, so a flick that lands a frame early or late still works.
    var state = can(); if (state === 'block') { seen = now(); if (want) { var w = want; want = null; if (seen < w.until) go(w.kind, w.side); } }
    buttons(state);
  }
  R.modifiers('match.step').add(ID, function (_, c) { try { if (c) step(c); } catch (e) { busy = null; console.warn('[RL27] move', e); } });

  // ---- Controls ----------------------------------------------------------------------------------------
  root.addEventListener('keydown', function (e) {
    var kind = {KeyQ: 'swim', KeyR: 'spin', KeyF: 'strip'}[e.code]; if (!kind || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return;
    try { if (go(kind)) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {}
  }, true);
  function pads() { var gp = D.gamepad && D.gamepad(); if (!gp) return; if (root.gamepad_button_check_pressed(gp.gmlslot, 32773)) go(can() === 'strip' ? 'strip' : 'swim'); if (root.gamepad_button_check_pressed(gp.gmlslot, 32775)) go('spin'); }
  // The swipe. path: the finger's last moments. want: a flick waiting for the next step your man is blocked. seen: when he last was.
  var path = [], finger = null, want = null, seen = -1e9;
  function track(e) {
    var l = e.changedTouches, i, t, r, f; if (!l || !live()) return;
    for (i = 0; i < l.length; i++) {
      t = l[i]; if (!t.target || t.target.tagName !== 'CANVAS' || finger != null && t.identifier !== finger && e.type !== 'touchstart') continue; if (finger !== t.identifier) { finger = t.identifier; path = []; }
      path.push({x: t.clientX, y: t.clientY, t: now()}); if (path.length > 40) path.shift(); r = t.target.getBoundingClientRect(); f = K.flick(path, Math.max(32, Math.min(64, r.height * 0.11)));
      if (f && now() - seen < 400 && now() - last >= K.cooldown) { path = []; want = null; try { if (!go(f.kind, f.side)) want = {kind: f.kind, side: f.side, until: now() + 400}; } catch (x) { console.warn('[RL27] swipe', x); } return; }
    }
  }
  ['touchstart', 'touchmove'].forEach(function (k) { root.addEventListener(k, track, {capture: true, passive: true}); });
  var bar = null, shown = '', touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function buttons(state) {
    if (state !== 'strip' || !touch || now() - last < K.cooldown) state = ''; if (state === shown) return; shown = state; if (!bar) { bar = doc.createElement('div'); bar.id = 'rl27-moves'; bar.style.cssText = 'position:fixed;z-index:70;display:none;gap:10px;touch-action:none;user-select:none;-webkit-user-select:none'; doc.body.appendChild(bar); }
    bar.style.display = state ? 'flex' : 'none'; bar.textContent = ''; if (!state) return;
    var r = doc.getElementById('canvas').getBoundingClientRect(), n = Math.max(54, Math.min(76, r.height * 0.17)); bar.style.right = Math.max(12, root.innerWidth - r.right + 12) + 'px'; bar.style.bottom = Math.max(12, root.innerHeight - r.bottom + r.height * 0.24) + 'px';
    ['strip'].forEach(function (k) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = k.toUpperCase(); b.setAttribute('data-move', k); b.style.cssText = 'width:' + n + 'px;height:' + n + 'px;border-radius:50%;border:3px solid #fff;background:' + 'rgba(178,44,44,.88)' + ';color:#fff;font:bold ' + Math.round(n * 0.2) + 'px RBUBoot,RBCOperator8,monospace;padding:0;touch-action:none';
      b.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); try { go(k); } catch (x) { console.warn('[RL27] move', x); } }); ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (ev) { b.addEventListener(ev, function (e) { e.stopPropagation(); }); }); bar.appendChild(b);
    });
  }

  // ---- Special catches -------------------------------------------------------------------------------------
  function kindOf(p) { // the sideline first, then a man on his back, then plain out of reach
    if (num(p.y) < 150 || num(p.y) > 450) return 'toe'; return list(0x6d).some(function (d) { return !d.gmldead && num(d.gmlanim) !== 4 && Math.hypot(num(d.x) - num(p.x), num(d.y) - num(p.y)) < 24; }) ? 'jump' : 'one';
  }
  function receiver(p) { return p && p.gmloffense && [2, 3, 4].indexOf(num(p.gmlposition)) >= 0; }
  R.modifiers('catch.reach').add(ID, function (reach, ctx) {
    var p = ctx.player, b = ctx.ball; if (!live() || !receiver(p) || !b) return reach; var key = play() + ':' + num(D.passSerial); if (p.rl27GrabKey !== key) { p.rl27GrabKey = key; p.rl27Grab = kindOf(p); p.rl27Extra = K.grab(p.rl27Grab, attr(p, 'skill'), star(p), rnd()); } return reach + p.rl27Extra;
  });
  var WORDS = {toe: 'TOE TAP!', jump: 'JUMP BALL!', one: 'ONE HANDED!'};
  R.modifiers('catch.completed').add(ID, function (_, ctx) {
    var p = ctx.player; if (!live() || !receiver(p)) return _; var kind = kindOf(p), edge = num(p.y) < 143 || num(p.y) > 457; if (!(ctx.extendedReach && p.rl27Extra) && !(kind === 'toe' && edge)) return _;
    if (kind === 'toe') { p.y = Math.max(136, Math.min(464, num(p.y))); p.vspeed = num(p.y) < 300 ? 0.25 : -0.25; } api.log.push(kind); word(p, WORDS[kind], 0x30d8ff); pose(p, kind); try { root.gml_Script_s_sound_audience_catch(p, p); } catch (_) {} return _;
  });

  // ---- How it looks: a few frames of the dance artist's figure in his place ------------------------------------
  function mix(a, b, k) { return a + (b - a) * k; } function hump(t) { return Math.sin(Math.min(1, t) * Math.PI); }
  function fig(x) { return Object.assign({h: [1, -14], s: [0, -11], p: [0, -7], a: [-3, -9, -3, -6], ab: [3, -9, 4, -6], l: [-2, -4, -3, -1], lb: [2, -4, 3, -1], turn: 0, x: 0, y: 0}, x); }
  var POSES = {
    one: {ms: 520, frames: 8, pose: function (t) { var k = hump(t); return fig({y: -k * 3, h: [2, -14], s: [1, -11.5], ab: [mix(3, 6, k), mix(-9, -14, k), mix(4, 9, k), mix(-6, -18, k)], a: [-4, -9, -6, -7], l: [-3, -4, -6, -1.5], lb: [2, -4, 3, -1]}); }},
    jump: {ms: 620, frames: 10, pose: function (t) { var k = hump(t); return fig({y: -k * 9, a: [-3, mix(-9, -14, k), -1, mix(-6, -19, k)], ab: [4, mix(-9, -14, k), 3, mix(-6, -19, k)], l: [-2, -4, -4, -1 - k], lb: [2, -4, 1, -2 - k]}); }},
    toe: {ms: 640, frames: 8, pose: function (t) { var k = hump(t); return fig({h: [mix(1, 5, k), -13], s: [mix(0, 3.4, k), -10.5], p: [mix(0, 1, k), -7], a: [mix(-3, 4, k), -11, mix(-3, 8, k), mix(-6, -12, k)], ab: [mix(3, 6, k), -10, mix(4, 9, k), mix(-6, -11, k)], l: [-1, -4, -1.5, -0.4], lb: [0.6, -4, 0.4, -0.4]}); }},
    swim: {ms: 420, frames: 8, pose: function (t) { var k = hump(t); return fig({h: [2, -14], s: [1, -11], ab: [mix(3, 5, k), mix(-9, -15, k), mix(4, 9, t), mix(-6, -16, k)], a: [-3, -9, 1, -8], l: [mix(-3, 2, t), -4, mix(-4, 4, t), -1], lb: [mix(3, -1, t), -4, mix(4, -3, t), -1]}); }},
    rip: {ms: 340, frames: 6, pose: function (t) { var k = hump(t); return fig({h: [3, -13], s: [2, -10.5], ab: [mix(3, 7, k), -9, mix(4, 10, k), mix(-6, -7, k)], a: [mix(-3, 5, k), -9, mix(-3, 9, k), -5], l: [-3, -4, -5, -1], lb: [2, -4, 4, -1]}); }}
  };
  var acting = [];
  function pose(p, kind) { acting = acting.filter(function (a) { return a.p !== p; }); acting.push({p: p, kind: kind, at: now()}); }
  function sprite(d) { if (d.id == null) d.id = F && F.strip ? root.sprite_add(F.strip(d).toDataURL('image/png'), d.frames, false, false, 22, 36) : -1; return d.id; }
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent; if (typeof inner !== 'function') return;
  object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    if (!acting.length) return inner.apply(this, arguments); var t = now(), a; acting = acting.filter(function (q) { return t - q.at < (q.kind === 'spin' ? 420 : POSES[q.kind].ms) && num(q.p.gmlanim) !== 4; }); a = acting.filter(function (q) { return q.p === p; })[0]; if (!a) return inner.apply(this, arguments);
    var k = t - a.at, sx = p.image_xscale; if (a.kind === 'spin') { p.image_xscale = sx * (Math.cos(k / 420 * Math.PI * 4) >= 0 ? 1 : -1); try { return inner.apply(this, arguments); } finally { p.image_xscale = sx; } }
    var d = POSES[a.kind]; if (!(sprite(d) >= 0)) return inner.apply(this, arguments); var was = p.sprite_index, at = p.image_index; p.sprite_index = d.id; p.image_index = Math.min(d.frames - 1, Math.floor(k / d.ms * d.frames)); try { return inner.apply(this, arguments); } finally { p.sprite_index = was; p.image_index = at; }
  };
  R.modifiers('match.step').add(ID + 'Art', function (_, c) { if (c && num(c.gmlstate) === 2 && F && !POSES.one.id) Object.keys(POSES).forEach(function (k) { sprite(POSES[k]); }); });
})(typeof window !== 'undefined' ? window : globalThis);
