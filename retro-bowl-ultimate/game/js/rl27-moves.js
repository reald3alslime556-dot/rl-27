/*
 * RL 27 moves: swim and spin past a blocker, rip the ball out from behind,
 * and a little extra reach for good hands.
 *
 * SWIM / SPIN / BULL (you, on defense): when your man is locked up with a
 *   blocker. Three buttons on the right on a touch screen (they light up when he
 *   is blocked; pressed a moment early still counts), Q, R and B on a keyboard,
 *   L1, L2 and R2 on a pad. Swim or spin and he bursts past; bull and he drives
 *   the blocker back into the pocket, then throws him off. Lose and he is stuck.
 * STRIP: right behind the runner. A quick swipe any way on a touch screen, F, or L1. Low odds, and a miss
 *   costs you a step.
 * HANDS (both teams): a little extra reach, rolled once a throw; better hands
 *   and stars get it more often. Nothing to see: that is rl27-catches.js.
 *
 * Offline only. Odds: rl27-moves-core.js. Uses the catch.reach
 * modifier and layers obj_player's draw event. Load after
 * rl27-hits and rl27-xfactor. Off: RL27Moves.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27MovesCore, D = root.RBDefense, DC = root.RBC27DefenseControls, X = root.RL27XFactor, F = root.RL27Celebrations, doc = root.document, ID = 'rl27Moves';
  if (!R || !K || !D || !DC || !DC.lib || !root.JSON_game || root.RL27Moves) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 trench moves and strips', default: true, online: 'off'});
  var lib = DC.lib, rnd = Math.random, api = root.RL27Moves = {enabled: true, log: [], can: can, go: go, pose: function (p, k) { pose(p, k); }, sheet: function (k) { return POSES[k] && F && F.strip ? {img: F.strip(POSES[k]), frames: POSES[k].frames, ms: POSES[k].ms} : null; }};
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
    var q = blocker(p), rep = before.drive === num(c.gmldrives) && before.kind === kind, won = rnd() < K.beat(kind, man(p), man(q), rep, star(p) * 0.08 + (root.RL27Matchup ? root.RL27Matchup.edge(kind, q) : 0)); before = {drive: num(c.gmldrives), kind: kind}; api.log.push(won ? kind : kind + '-miss'); if (root.RL27Matchup) root.RL27Matchup.tried(kind, q, won);
    if (!won) { word(p, rep ? 'HE SAW IT COMING' : 'STONEWALLED', 0xffffff); return true; }
    p.gmltackling = -4; q.gmltackling = -4; p.gmltacklecount = 0; q.gmltackle_time = p.gmltackle_time = num(root.g_pBuiltIn.get_current_time()); root.gml_Script_s_set_anim(q, p, 0); root.gml_Script_s_set_anim(p, q, 2); q.hspeed = q.vspeed = 0;
    var b2 = lib.currentBall(), aim = t || b2, dx = num(aim.x) - num(p.x), dy = num(aim.y) - num(p.y), d = Math.hypot(dx, dy) || 1, pace = Math.max(1.3, num(D.controlledSpeedCap(c)) || 1.6) * 1.35, side = way || (num(p.y) <= num(q.y) ? -1 : 1);
    if (kind === 'bull') { // straight back through him, toward the ball
      if (!t) { dx = num(c.gmldrivedir) === -1 ? 1 : -1; dy = 0; d = 1; } var bp = K.bullPace(man(p), man(q)); busy = {bull: true, p: p, q: q, qx: num(q.x), qy: num(q.y), vx: dx / d * bp, vy: dy / d * bp, drive: now() + K.bull, until: now() + K.bull + 260, stun: now() + K.bull + 800, pace: pace, play: play()}; p.rl27HitUntil = Date.now() + K.bull + 260; word(p, 'BULL RUSH!', 0x30b8ff); pose(p, 'bull'); pose(q, 'back'); return true;
    }
    busy = {p: p, q: q, qx: num(q.x), qy: num(q.y), vx: dx / d * pace, vy: dy / d * pace + side * pace * 0.45, until: now() + K.burst, stun: now() + 750, play: play()}; p.rl27HitUntil = Date.now() + K.burst;
    word(p, kind === 'swim' ? 'SWIM MOVE!' : 'SPIN MOVE!', 0x30b8ff); pose(p, kind); return true;
  }
  function shoveBack(b, t) { // his hands on the blocker's chest, both going backwards
    var p = b.p, q = b.q, m = carrier(), v = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / v, uy = b.vy / v; [p, q].forEach(function (o) { if (one(o.gmltackling)) o.gmltackling = -4; }); if (q.gmldead) { b.drive = t; return; }
    if (m && Math.hypot(num(m.x) - num(q.x), num(m.y) - num(q.y)) < 20) b.drive = t; // into the quarterback's lap: let go of him
    p.hspeed = b.vx; p.vspeed = b.vy; q.hspeed = q.vspeed = 0; q.x = num(p.x) + b.vx + ux * 11; q.y = num(p.y) + b.vy + uy * 7; b.qx = num(q.x); b.qy = num(q.y);
    if (t + 20 >= b.drive) { var a = m || lib.currentBall(), dx = num(a.x) - num(p.x), dy = num(a.y) - num(p.y), d = Math.hypot(dx, dy) || 1, side = num(p.y) <= num(q.y) ? -1 : 1; b.vx = dx / d * b.pace; b.vy = dy / d * b.pace + side * b.pace * 0.5; b.drive = t; b.until = t + 260; b.stun = t + 800; }
  }
  function step(c) {
    pads(); pad(); if (busy) {
      var b = busy, t = now(); if (b.play !== play() || num(c.gmlstate) !== 2 || b.p.gmldead) { b.p.rl27HitUntil = 0; busy = null; }
      else if (b.bull && t < b.drive) shoveBack(b, t);
      else { if (t < b.stun && !b.q.gmldead) { b.q.x = b.qx; b.q.y = b.qy; b.q.hspeed = b.q.vspeed = 0; if (one(b.q.gmltackling) === b.p) b.q.gmltackling = -4; } if (t < b.until) { if (one(b.p.gmltackling) === b.q) b.p.gmltackling = -4; b.p.hspeed = b.vx; b.p.vspeed = b.vy; b.vy *= 0.94; } else if (t > b.stun) busy = null; }
    }
    var state = can(); if (state === 'strip') seenStrip = now(); if (want && now() > want.until) want = null; // a button pressed a touch early
    if (state === 'block' && want && now() - last >= K.cooldown) { var w = want; want = null; go(w.kind); }
  }
  R.modifiers('match.step').add(ID, function (_, c) { try { if (c) step(c); } catch (e) { busy = null; console.warn('[RL27] move', e); } });

  // ---- Controls ----------------------------------------------------------------------------------------
  root.addEventListener('keydown', function (e) {
    var kind = {KeyQ: 'swim', KeyR: 'spin', KeyB: 'bull', KeyF: 'strip'}[e.code]; if (!kind || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return;
    try { if (go(kind)) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {}
  }, true);
  function pads() { var gp = D.gamepad && D.gamepad(); if (!gp) return; if (root.gamepad_button_check_pressed(gp.gmlslot, 32773)) go(can() === 'strip' ? 'strip' : 'swim'); if (root.gamepad_button_check_pressed(gp.gmlslot, 32775)) go('spin'); if (root.gamepad_button_check_pressed(gp.gmlslot, 32776)) go('bull'); }
  // The buttons, touch screens only: there while your man is rushing or blocked, bright when a move will work.
  var want = null, seenStrip = -1e9, box = null, shown = '', near = -1e9, touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function rushing() { // near a lineman while the quarterback still has it, or tied up with anybody
    var c = R.controller(), p = D.selected, b = lib.currentBall(), s = b ? num(b.gmlstate) : -1; if (!live() || !c || num(c.gmlstate) !== 2 || !lib.liveDefense(c) || !p || p.gmldead || p.gmloffense || num(p.gmlanim) === 4 || [4, 6, 7, 9, 11].indexOf(s) >= 0) return false;
    if (busy || blocker(p)) near = now(); else if ([0, 1, 2, 19].indexOf(s) >= 0 && list(0x6c).some(function (o) { return num(o.gmlposition) === 5 && !o.gmldead && Math.hypot(num(o.x) - num(p.x), num(o.y) - num(p.y)) < 62; })) near = now(); return now() - near < 500; // no flicker as he sheds and gets caught again
  }
  function press(kind) { if (!rushing()) return false; if (go(kind)) { want = null; return true; } want = {kind: kind, until: now() + K.early}; return true; }
  api.press = press;
  function pad() {
    var on = touch && rushing(), rest = now() - last < K.cooldown, key = !on ? '' : can() === 'block' && !rest ? 'hot' : 'wait'; if (key && want) key += want.kind; var tip = key && root.RL27Matchup ? root.RL27Matchup.tip() : null; if (tip) key += '|' + tip.weak + '|' + tip.strong; if (key === shown) return; shown = key; if (!key) { if (box) box.style.display = 'none'; return; }
    var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), hot = key.indexOf('hot') === 0;
    if (!box) {
      box = doc.createElement('div'); box.id = 'rl27-rush'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Pass rush moves');
      [['swim', 'SWIM', '#1c5f8c'], ['spin', 'SPIN', '#6a2f86'], ['bull', 'BULL', '#97301f']].forEach(function (m) { var b = doc.createElement('button'); b.type = 'button'; b.textContent = m[1]; b.setAttribute('data-rush', m[0]); b.rl27Ink = m[2]; b.setAttribute('aria-label', m[0] === 'bull' ? 'Bull rush' : m[1].toLowerCase() + ' move');
        ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (k === 'pointerdown') { try { press(m[0]); pad(); } catch (x) { console.warn('[RL27] rush', x); } } }, {passive: false}); }); box.appendChild(b); }); doc.body.appendChild(box);
    }
    box.style.cssText = 'position:fixed;z-index:70;display:flex;flex-direction:row;gap:' + 3 * u + 'px;right:' + (Math.max(0, root.innerWidth - r.right) + 4 * u) + 'px;bottom:' + root.RL27Clear.bottom((tip && (tip.weak || tip.strong) ? 144 : 120) * u, 4 * u, 3 * u) + 'px';
    [].forEach.call(box.children, function (b) { var id = b.getAttribute('data-rush'), mine = want && want.kind === id, good = tip && tip.weak === id, bad = tip && tip.strong === id; b.innerHTML = id.toUpperCase() + (good || bad ? '<span style="font:700 ' + 11 * u + 'px Arial,sans-serif;line-height:0;margin-left:' + 2 * u + 'px;vertical-align:-' + 1.5 * u + 'px;color:' + (good ? '#ffd45a' : '#ff8f80') + '">' + (good ? '★' : '✕') + '</span>' : ''); b.style.cssText = 'width:' + (tip && (tip.weak || tip.strong) ? 46 : 38) * u + 'px;height:' + 23 * u + 'px;padding:0;border:' + Math.max(1, 1.3 * u) + 'px solid ' + (mine || good ? '#ffd45a' : hot ? '#fff' : 'rgba(255,255,255,.45)') + ';background:' + b.rl27Ink + ';opacity:' + (hot || mine ? 0.95 : 0.6) + ';color:#fff;font:400 ' + 7 * u + 'px RBUBoot,RBCOperator8,monospace;touch-action:none;user-select:none;-webkit-user-select:none'; });
  }
  root.setInterval(function () { if (shown && !R.controller()) { shown = ''; want = null; if (box) box.style.display = 'none'; } }, 500);
  root.addEventListener('resize', function () { shown = ''; });
  // STRIP stays a quick swipe: right behind the runner, any way.
  var path = [], finger = null;
  function track(e) {
    var l = e.changedTouches, i, t, r; if (!l || !live()) return;
    for (i = 0; i < l.length; i++) {
      t = l[i]; if (!t.target || t.target.tagName !== 'CANVAS' || finger != null && t.identifier !== finger && e.type !== 'touchstart') continue; if (finger !== t.identifier) { finger = t.identifier; path = []; }
      path.push({x: t.clientX, y: t.clientY, t: now()}); if (path.length > 40) path.shift(); r = t.target.getBoundingClientRect();
      if (now() - seenStrip < 250 && now() - last >= K.cooldown && can() === 'strip' && K.flick(path, Math.max(32, Math.min(64, r.height * 0.11)))) { path = []; try { go('strip'); } catch (x) { console.warn('[RL27] swipe', x); } return; }
    }
  }
  ['touchstart', 'touchmove'].forEach(function (k) { root.addEventListener(k, track, {capture: true, passive: true}); });

  // ---- Good hands: a little extra reach, quietly. The ones people replay are rl27-catches.js. -----------
  function receiver(p) { return p && p.gmloffense && [2, 3, 4].indexOf(num(p.gmlposition)) >= 0; }
  R.modifiers('catch.reach').add(ID, function (reach, ctx) {
    var p = ctx.player, b = ctx.ball; if (!live() || !receiver(p) || !b) return reach; var key = play() + ':' + num(D.passSerial); if (p.rl27GrabKey !== key) { p.rl27GrabKey = key; p.rl27Extra = K.grab('one', attr(p, 'skill'), star(p), rnd()); } return reach + p.rl27Extra;
  });

  // ---- How it looks: a few frames of the dance artist's figure in his place ------------------------------------
  function mix(a, b, k) { return a + (b - a) * k; } function hump(t) { return Math.sin(Math.min(1, t) * Math.PI); }
  function fig(x) { return Object.assign({h: [1, -14], s: [0, -11], p: [0, -7], a: [-3, -9, -3, -6], ab: [3, -9, 4, -6], l: [-2, -4, -3, -1], lb: [2, -4, 3, -1], turn: 0, x: 0, y: 0}, x); }
  var POSES = {
    swim: {ms: 420, frames: 8, pose: function (t) { var k = hump(t); return fig({h: [2, -14], s: [1, -11], ab: [mix(3, 5, k), mix(-9, -15, k), mix(4, 9, t), mix(-6, -16, k)], a: [-3, -9, 1, -8], l: [mix(-3, 2, t), -4, mix(-4, 4, t), -1], lb: [mix(3, -1, t), -4, mix(4, -3, t), -1]}); }},
    bull: {ms: 820, frames: 12, pose: function (t) { var k = Math.sin(t * Math.PI * 8); return fig({h: [4, -12.6], s: [3, -10.2], p: [0, -6.6], a: [6, -10.4, 10, -10.8], ab: [6, -9.4, 10, -9.6], l: [-1 + k * 2, -4, -3 + k * 3, -1 - Math.max(0, -k)], lb: [-1 - k * 2, -4, -3 - k * 3, -1 - Math.max(0, k)]}); }},
    back: {ms: 820, frames: 12, pose: function (t) { var k = Math.sin(t * Math.PI * 8); return fig({h: [-2.4, -13.4], s: [-1.6, -10.8], p: [0, -7], a: [2, -10, 5, -11 + k], ab: [2, -9, 5, -8.6 - k], l: [-2 + k, -4, -4 + k * 2, -1], lb: [2 - k, -4, 4 - k * 2, -1]}); }},
    stiff: {ms: 430, frames: 7, pose: function (t) { var k = hump(t); return fig({h: [1, -14], s: [1, -11], ab: [mix(4, 7, k), -11, mix(5, 12, k), mix(-9, -11.5, k)], a: [-2, -9, 0, -7], l: [mix(-3, 2, t), -4, mix(-4, 4, t), -1], lb: [mix(3, -1, t), -4, mix(4, -3, t), -1]}); }},
    jab: {ms: 260, frames: 7, pose: function (t) { var k = hump(t); return fig({h: [mix(1, 4, k), mix(-14, -12.6, k)], s: [mix(0, 2.6, k), mix(-11, -10, k)], p: [k, mix(-7, -6, k)], ab: [5, -9, mix(4, 8, k), -8], a: [-3, -9, mix(-3, -6, k), -7], lb: [mix(2, 6, k), -4, mix(3, 9, k), -1], l: [-2, -4, mix(-3, -4, k), -1]}); }},
    hesi: {ms: 400, frames: 9, pose: function (t) { var k = hump(t); return fig({h: [mix(1, -0.6, k), mix(-13.6, -15, k)], s: [mix(0.4, -0.4, k), mix(-10.6, -11.8, k)], p: [0, mix(-6.6, -7.6, k)], a: [-3, -9, mix(-4, -2.6, k), -5.4], ab: [3, -9, mix(5, 2.6, k), -5.4], l: [mix(-3, -1, k), -4, mix(-4, -1.4, k), -1], lb: [mix(3, 1, k), -4, mix(4, 1.4, k), -1]}); }},
    head: {ms: 250, frames: 7, pose: function (t) { var k = Math.sin(t * Math.PI * 2); return fig({h: [1 + k * 3, -13.6 + Math.abs(k) * 0.8], s: [k * 1.4, -10.8], a: [-3, -9, -4 + k, -6.4], ab: [3, -9, 4 + k * 2, -7]}); }},
    stutter: {ms: 400, frames: 12, pose: function (t) { var k = Math.sin(t * Math.PI * 6); return fig({h: [2, -13], s: [1, -10.2], p: [0, -6.3], a: [-3, -8.4, -3 - k * 1.6, -5.6], ab: [3, -8.4, 4 + k * 1.6, -5.6], l: [-1.6, -4 - Math.max(0, k), -2, -1 - Math.max(0, k) * 2.6], lb: [1.6, -4 - Math.max(0, -k), 2, -1 - Math.max(0, -k) * 2.6]}); }},
    foot: {ms: 430, frames: 16, pose: function (t) { var k = Math.sin(t * Math.PI * 10); return fig({h: [2.4, -12.4], s: [1.4, -9.8], p: [0, -6], a: [-4, -8.6, -5.6, -6.4 + k], ab: [4, -8.6, 6, -6.4 - k], l: [-3, -4 - Math.max(0, k), -4.6, -1 - Math.max(0, k) * 2.2], lb: [3, -4 - Math.max(0, -k), 4.6, -1 - Math.max(0, -k) * 2.2]}); }},
    burst: {ms: 300, frames: 8, pose: function (t) { var k = Math.sin(t * Math.PI * 4); return fig({h: [5, -12.6], s: [3.4, -10.2], p: [0, -6.8], a: [1 - k * 3, -8.6, 2 - k * 6, -7], ab: [4 + k * 3, -8.6, 5 + k * 5, -8], l: [k * 3.4, -4, k * 6 - 1, -1 - Math.max(0, -k) * 2], lb: [-k * 3.4, -4, -k * 6 - 1, -1 - Math.max(0, k) * 2]}); }},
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
  R.modifiers('match.step').add(ID + 'Art', function (_, c) { if (c && num(c.gmlstate) === 2 && F && !POSES.swim.id) Object.keys(POSES).forEach(function (k) { sprite(POSES[k]); }); });
})(typeof window !== 'undefined' ? window : globalThis);
