/*
 * RL 27 rollouts: move your quarterback while you aim, then throw.
 *
 * The native passer drops back and stands there for as long as you hold the
 * aim. Here a second input walks him out of the pocket and the aim, the arc
 * and the release stay the game's own:
 *  - Touch: a ROLL stick for your other thumb, in the bottom corner away from
 *    where the aim started. It is a page element, so the engine never sees that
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
  var box = null, knob = null, aim = null, SIZE = 94; // CSS pixels
  root.addEventListener('pointerdown', function (e) {
    if (e.target && e.target.tagName === 'CANVAS' && e.isPrimary !== false) aim = {touch: e.pointerType === 'touch', x: e.clientX};
  }, true);
  function build() {
    box = doc.createElement('div'); box.id = 'rl27-roll'; box.setAttribute('aria-label', 'Roll out');
    box.style.cssText = 'position:fixed;z-index:70;display:none;opacity:.6;width:' + SIZE + 'px;height:' + SIZE + 'px;box-sizing:border-box;border:3px solid rgba(255,255,255,.85);border-radius:50%;background:rgba(10,12,24,.42);touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;color:#fff;font-weight:bold;font-size:11px;text-align:center';
    knob = doc.createElement('div'); knob.textContent = 'ROLL';
    knob.style.cssText = 'position:absolute;left:50%;top:50%;width:42px;height:42px;margin:-21px 0 0 -21px;line-height:42px;border-radius:50%;background:rgba(255,255,255,.9);color:#14182a;pointer-events:none';
    box.appendChild(knob); doc.body.appendChild(box);
    var ui = doc.querySelector('.rbc-ui-screen'); if (ui) box.style.fontFamily = root.getComputedStyle(ui).fontFamily;
    box.addEventListener('pointerdown', function (e) {
      if (thumb) return;
      try { box.setPointerCapture(e.pointerId); } catch (_) {}
      thumb = {id: e.pointerId, x: null, y: null}; box.style.opacity = '.9'; drag(e);
    });
    box.addEventListener('pointermove', function (e) { if (thumb && thumb.id === e.pointerId) drag(e); });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (n) { box.addEventListener(n, function (e) { if (thumb && thumb.id === e.pointerId) drop(); }); });
    ['touchstart', 'touchmove', 'touchend', 'contextmenu'].forEach(function (n) { box.addEventListener(n, function (e) { if (e.cancelable) e.preventDefault(); }, {passive: false}); });
  }
  function drag(e) {
    var r = box.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2, d = Math.hypot(x, y), far = SIZE * 0.36, k = d > far ? far / d : 1;
    knob.style.transform = 'translate(' + x * k + 'px,' + y * k + 'px)';
    if (d < 9) { thumb.x = thumb.y = null; return; }
    var f = Math.min(1, d / far) / d; thumb.x = x * f; thumb.y = y * f;
  }
  function drop() { thumb = null; if (knob) { knob.style.transform = ''; box.style.opacity = '.6'; } }
  function place() {
    var p = aim && aim.touch && !(root.global && root.global.gmlgamepad) ? passer() : null;
    if (!p) { if (box && box.style.display !== 'none') { box.style.display = 'none'; drop(); } return; }
    if (!box) build();
    if (box.style.display === 'block') return;
    var r = doc.getElementById('canvas').getBoundingClientRect(), right = aim.x < r.left + r.width / 2;
    box.style.left = (right ? Math.min(r.right, root.innerWidth) - SIZE - 34 : Math.max(r.left, 0) + 34) + 'px';
    box.style.top = Math.min(r.bottom, root.innerHeight) - SIZE - 22 + 'px';
    box.style.display = 'block';
  }
  (function frame() { try { place(); } catch (_) { if (box) box.style.display = 'none'; drop(); } root.requestAnimationFrame(frame); })();
  api.state = function () { return {passer: passer(), moving: moving, thumb: thumb, out: out, spies: spies.length}; };
})(typeof window !== 'undefined' ? window : globalThis);
