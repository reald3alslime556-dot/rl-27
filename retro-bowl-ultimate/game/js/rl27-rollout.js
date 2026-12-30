/*
 * RL 27 rollouts: move your quarterback while you aim, then throw.
 *
 * The native passer drops back and stands there for as long as you hold the
 * aim. Here a second input walks him out of the pocket and the aim, the arc
 * and the release stay the game's own:
 *  - Touch: a stick for your other thumb, in the bottom corner away from
 *    where you aim. It comes to your thumb. It is a page element, so the engine never sees that
 *    finger (a second finger on the field changes the pass type).
 *  - Keyboard: WASD, the arrow keys or IJKL while the mouse aims.
 *  - Gamepad: the stick that isn't aiming.
 * He stops short of the line of scrimmage, so the throw is always legal, and
 * inside the sidelines, and no deeper than 12 yards. Once he leaves the pocket the
 * nearest linebacker comes after him, then a second one, so the time isn't free. To run instead: the native slide back and let go.
 *
 * Offline only, and only a quarterback you control (not the CPU passer of a
 * receiver's career). Off: RL27Rollout.enabled = false in the console.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, ID = 'rl27Rollout';
  if (!R || !D || typeof R.hook !== 'function' || root.RL27Rollout) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 rollouts (move the QB while aiming)', default: true, online: 'off'});
  var api = root.RL27Rollout = {enabled: true, rolls: 0}, doc = root.document;
  var FORCE = 0.95, LOS = 16, DEEP = 240, TOP = 158, BOTTOM = 442; // room pixels; the rush never goes closer to a sideline than about 150
  var STILL = [4, 5, 6, 7, 8, 9, 10, 12, 13, 19]; // falling, held, already throwing
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }

  // The passer, while you are aiming with him. Otherwise null.
  function passer() {
    if (!api.enabled || !R.on(ID) || R.online()) return null;
    var c = R.controller(), b = D.ball && D.ball();
    if (!c || !b || b.gmlis_dead || num(c.gmlstate) !== 2 || num(b.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt || !b.gmlholder || b.gmlholder === -4) return null;
    if (D.playing(c) || !R.bothHuman() && num(c.gmlpossession) !== num(c.gmlhuman_team)) return null;
    var m = R.master && R.master(); if (m && num(m.gmlgamepractice)) return null;
    var p = (root.GetWithArray(b.gmlholder) || [])[0];
    if (!p || !p.gmloffense || p.gmldead || num(p.gmlposition) !== 1) return null;
    return R.modifiers('control.localPlayer').apply(true, {player: p, cont: c}) ? p : null;
  }

  // ---- Where you point him: {x, y}, up to length 1, or null -----------------------------
  var thumb = null; // the ROLL stick
  function key() {
    var k = root.keyboard_check, x = 0, y = 0; if (typeof k !== 'function') return null;
    if (k(65) || k(37) || k(74)) x--; if (k(68) || k(39) || k(76)) x++;
    if (k(87) || k(38) || k(73)) y--; if (k(83) || k(40) || k(75)) y++;
    if (!x && !y) return null;
    var d = Math.hypot(x, y); return {x: x / d, y: y / d};
  }
  function pad(p) {
    var g = root.global; if (!g || !g.gmlgamepad) return null;
    var gp = (root.GetWithArray(g.gmlgp) || [])[0]; if (!gp) return null;
    var left = num(root.gml_Script_s_get_op_invert_throw(p, p)) === 3; // he aims with the right stick
    var x = num(left ? gp.gmlaxisl_h : gp.gmlaxisr_h), y = num(left ? gp.gmlaxisl_v : gp.gmlaxisr_v), d = Math.hypot(x, y);
    if (d < 0.3) return null;
    if (!left) gp.gmlaxisr_flick = true; // still held at the catch: not a juke
    return {x: x / Math.max(1, d), y: y / Math.max(1, d)};
  }
  function wish(p) { return thumb && thumb.x != null ? thumb : key() || pad(p); }

  // ---- Moving him ---------------------------------------------------------------------------
  var moving = null, rolled = null; // rolled = the snap he left the pocket on
  var out = 0, spies = []; // steps since he left the pocket, and who chases him
  function snap(c) { return num(c.gmlplaystart_time) + '|' + num(c.gmldown) + '|' + num(c.gmlx_scrim); }
  function steer(p) {
    var c = R.controller(), w = STILL.indexOf(num(p.gmlanim)) < 0 ? wish(p) : null;
    if (!w) {
      moving = null;
      if (rolled === snap(c)) { p.gmljforce = 0; watch(p, c); } // he sets his feet where you left him
      return;
    }
    if (rolled !== snap(c)) { rolled = snap(c); out = 0; spies = []; api.rolls++; }
    var dir = num(c.gmldrivedir) === -1 ? -1 : 1, x = w.x, y = w.y, line = num(c.gmlx_scrim) - dir * LOS, gap = (line - num(p.x)) * dir;
    if (gap < 10 && x * dir > 0) { x = 0; if (num(p.hspeed) * dir > 0) p.hspeed *= 0.6; }
    if (gap < 0) { p.x = line; if (num(p.hspeed) * dir > 0) p.hspeed = 0; }
    if (num(p.y) < TOP && y < 0 || num(p.y) > BOTTOM && y > 0) { y = 0; p.vspeed *= 0.6; }
    try { if (p.gmlmy_route != null && root.path_exists(p.gmlmy_route)) root.path_delete(p.gmlmy_route); } catch (_) {}
    var back = Math.min(DEEP, dir > 0 ? num(c.gmlx_scrim) - 225 : 2375 - num(c.gmlx_scrim));
    if ((num(c.gmlx_scrim) - num(p.x)) * dir > back && x * dir < 0) { x = 0; if (num(p.hspeed) * dir < 0) p.hspeed *= 0.6; }
    watch(p, c);
    var d = Math.hypot(x, y);
    if (d < 0.15) { moving = null; p.gmljforce = 0; return; }
    moving = p;
    if (num(p.gmlanim) !== 2) root.gml_Script_s_set_anim(p, p, 2);
    p.gmljdir = root.point_direction(0, 0, x, y);
    p.gmljforce = FORCE * Math.min(1, d);
  }
  function held(p) { return p.gmltackling && p.gmltackling !== -4; }
  function watch(p, c) {
    if (!out && Math.abs(num(p.y) - num(c.gmly_scrim || 300)) < 48) return;
    out++;
    if (out !== 45 && out !== 200) return;
    var list = root.GetWithArray(root.YYASSET_REF(0x6d)) || [], best = null, near = 420;
    Object.keys(list).forEach(function (k) {
      var q = list[k]; if (!q || q.gmloffense || q.gmldead || held(q) || num(q.gmlposition) !== 7 || spies.indexOf(q) >= 0) return;
      var d = Math.hypot(num(q.x) - num(p.x), num(q.y) - num(p.y)); if (d < near) { near = d; best = q; }
    });
    if (best) spies.push(best);
  }
  function chase(q) {
    var p = passer(); if (!p || rolled !== snap(R.controller())) { spies = []; return; }
    if (held(q) || STILL.indexOf(num(q.gmlanim)) >= 0) return;
    var lead = Math.min(16, Math.hypot(p.x - q.x, p.y - q.y) / 22);
    q.gmljdir = root.point_direction(q.x, q.y, p.x + num(p.hspeed) * lead, p.y + num(p.vspeed) * lead); q.gmljforce = 1;
    try { if (q.gmlmy_route != null && root.path_exists(q.gmlmy_route)) root.path_delete(q.gmlmy_route); } catch (_) {}
  }
  // offense-touch owns s_get_destination and asks here right after the native destination, for every player.
  R.modifiers('control.cpuReceiverOffense').add(ID, function (result, ctx) {
    var p = ctx.player;
    if (spies.length && p && !p.gmloffense && spies.indexOf(p) >= 0) { try { chase(p); } catch (_) { spies = []; } return result; }
    if (p && p.gmloffense && num(p.gmlposition) === 1) try { if (passer() === p) steer(p); else if (moving === p) moving = null; } catch (e) { moving = null; console.warn('[RL27] rollout', e); }
    return result;
  });
  // Aiming puts him in the standing pose (11) every frame; on the move he keeps running.
  R.hook('s_set_anim', ID, function (native) {
    return function (p, other, anim) {
      if (moving && p === moving && num(anim) === 11) return;
      return native.apply(this, arguments);
    };
  });

  // ---- The ROLL stick (touch) ----------------------------------------------------------------
  // It waits in the bottom corner away from your aiming thumb. Land anywhere near it and it comes
  // to your thumb, then trails it, the same as the DRAG TO RUN stick.
  var zone = null, box = null, knob = null, touch = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches), S = 48, KN = 22, base = null, at = '', side = 'left';
  try { side = root.localStorage.getItem('rl27-roll') === 'right' ? 'right' : 'left'; } catch (_) {}
  // The thumb you aim with sends the stick to the other corner. A quick tap to snap the ball is not an aim: he has to have the ball while it is down.
  var aim = null;
  root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; if (touch && !thumb && !aim && e.target && e.target.tagName === 'CANVAS') aim = {id: e.pointerId, x: e.clientX, t: Date.now()}; }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { root.addEventListener(n, function (e) { if (aim && aim.id === e.pointerId) aim = null; }, true); }); root.addEventListener('blur', function () { aim = null; drop(); });
  function turn(r) { if (!aim || thumb || Date.now() - aim.t < 130) return; var want = aim.x < r.left + r.width / 2 ? 'right' : 'left'; if (want === side) return; side = want; try { root.localStorage.setItem('rl27-roll', side); } catch (_) {} }
  function art(n, paint) { var c = doc.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d')); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none'; return c; }
  function disc(g, n, rings) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5), c = null; rings.forEach(function (r) { if (d <= r[0]) c = r[1]; }); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } } }
  function build() {
    zone = doc.createElement('div'); zone.id = 'rl27-roll'; zone.setAttribute('aria-label', 'Roll out');
    zone.style.cssText = 'position:fixed;z-index:70;display:none;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none';
    box = doc.createElement('div'); box.style.cssText = 'position:absolute;left:0;top:0;pointer-events:none;will-change:transform'; zone.appendChild(box);
    box.appendChild(art(S, function (g) {
      disc(g, S, [[23.5, '#0A1420'], [22.5, '#E8EEF6'], [20.5, '#0A1420'], [19.5, '#22344C']]); g.fillStyle = '#E8EEF6';
      for (var i = 0; i < 4; i++) { [[23 - i, 7 + i, 2 + i * 2, 1], [23 - i, 40 - i, 2 + i * 2, 1], [7 + i, 23 - i, 1, 2 + i * 2], [40 - i, 23 - i, 1, 2 + i * 2]].forEach(function (r) { g.fillRect(r[0], r[1], r[2], r[3]); }); }
    }));
    knob = doc.createElement('div'); knob.style.cssText = 'position:absolute;left:0;top:0;will-change:transform'; box.appendChild(knob);
    knob.appendChild(art(KN, function (g) { disc(g, KN, [[10.8, '#0A1420'], [9.6, '#1F7A4C'], [8.4, '#74E5BD']]); g.fillStyle = '#E3FFF3'; g.fillRect(7, 5, 5, 1); g.fillRect(6, 6, 3, 1); g.fillRect(5, 7, 2, 2); }));
    doc.body.appendChild(zone);
    zone.addEventListener('pointerdown', function (e) {
      e.stopPropagation(); if (thumb) return;
      try { zone.setPointerCapture(e.pointerId); } catch (_) {}
      base = {x: e.clientX, y: e.clientY}; thumb = {id: e.pointerId, x: null, y: null, px: e.clientX, py: e.clientY};
    });
    zone.addEventListener('pointermove', function (e) { if (thumb && thumb.id === e.pointerId) drag(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { zone.addEventListener(n, function (e) { if (thumb && thumb.id === e.pointerId) drop(); }); });
    ['touchstart', 'touchmove', 'touchend', 'contextmenu'].forEach(function (n) { zone.addEventListener(n, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, {passive: false}); });
  }
  function drag(e) {
    var far = size() * 0.36, dx = e.clientX - base.x, dy = e.clientY - base.y, d = Math.hypot(dx, dy);
    thumb.px = e.clientX; thumb.py = e.clientY;
    if (d > far) { base.x = e.clientX - dx / d * far; base.y = e.clientY - dy / d * far; } // the base trails the thumb
    if (d < 5) { thumb.x = thumb.y = null; return; }
    var f = Math.min(1, 0.35 + 0.65 * d / far) / d; thumb.x = dx * f; thumb.y = dy * f; // a small push already gets him moving
  }
  function drop() { thumb = null; base = null; }
  function hide() { if (zone && zone.style.display !== 'none') { zone.style.display = 'none'; at = ''; } if (thumb) drop(); }
  function size() { return Math.max(72, Math.min(112, root.innerHeight * 0.23)); }
  function place() {
    if (!touch && !thumb || root.global && root.global.gmlgamepad || !passer()) return hide();
    if (!zone) build();
    var r = doc.getElementById('canvas').getBoundingClientRect(); turn(r); var n = size(), L = Math.max(0, r.left), X = Math.min(root.innerWidth, r.right), Y = Math.min(root.innerHeight, r.bottom), w = Math.min(n * 2.1, (X - L) * 0.32), h = n * 1.7, left = side === 'left' ? L : X - w, top = Y - h, k = [side, Math.round(L), Math.round(X), Math.round(Y), Math.round(n)].join();
    if (k !== at && !thumb) { at = k; zone.style.left = left + 'px'; zone.style.top = top + 'px'; zone.style.width = w + 'px'; zone.style.height = h + 'px'; zone.style.display = 'block'; box.style.width = box.style.height = n + 'px'; knob.style.width = knob.style.height = n * KN / S + 'px'; }
    var z = zone.getBoundingClientRect(), cx = thumb ? base.x : side === 'left' ? z.left + n * 0.5 + 26 : z.right - n * 0.5 - 26, cy = thumb ? base.y : z.bottom - n * 0.5 - 14, ks = n * KN / S;
    box.style.opacity = thumb ? 0.8 : 0.5; box.style.transform = 'translate(' + (cx - n / 2 - z.left).toFixed(1) + 'px,' + (cy - n / 2 - z.top).toFixed(1) + 'px)';
    knob.style.transform = 'translate(' + (n / 2 - ks / 2 + (thumb ? thumb.px - base.x : 0)).toFixed(1) + 'px,' + (n / 2 - ks / 2 + (thumb ? thumb.py - base.y : 0)).toFixed(1) + 'px)';
  }
  (function frame() { try { place(); } catch (_) { hide(); } root.requestAnimationFrame(frame); })();
  api.state = function () { return {passer: passer(), moving: moving, thumb: thumb, out: out, spies: spies.length}; };
})(typeof window !== 'undefined' ? window : globalThis);
