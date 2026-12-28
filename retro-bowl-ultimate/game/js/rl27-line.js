/*
 * RL 27 playable defensive line. The four linemen join the circles you can
 * pick before the snap (coverage file, refreshSelectionPlayers, asks
 * RL27Line.on()), and SWITCH can hand you one. A career lineman was already
 * yours, but the game slows every DL to 60% speed, so he felt stuck.
 *
 * The lineman you control gets that speed back: BOOST on his top speed and
 * acceleration, still slower than a linebacker, and only while you have him.
 * Your own edge rusher (rl27-edge.js) is already fast before you take him.
 * Offline only. Load after rl27-hits. Off: RL27Line.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, ID = 'rl27Line', BOOST = 1.45, EDGE = 1.05;
  if (!R || !D || root.RL27Line) return;
  var api = root.RL27Line = {enabled: true, BOOST: BOOST, on: function () { return api.enabled && !R.online(); }}, had = null;
  function line(p) { return !!p && !p.gmloffense && Number(p.gmlposition) === 6; }
  function give(p) { had = {p: p, cap: p.rbOffenseSpeedCap, accel: p.gmlmy_accel}; var k = root.RL27Edge && root.RL27Edge.mine(p) ? EDGE : BOOST; p.rbOffenseSpeedCap *= k; p.gmlmy_accel *= k; }
  function take() { var h = had; had = null; if (!h || h.p.gmldead) return; h.p.rbOffenseSpeedCap = h.cap; if (h.p.rbSwitchBaseAccel == null && !h.p.rbBurstBase) h.p.gmlmy_accel = Math.min(h.p.gmlmy_accel, h.accel); }
  // Selecting him is the moment his acceleration is set up. The switch code
  // keeps his own acceleration and puts it back when you leave him.
  var native = D.restoreControlledAcceleration;
  D.restoreControlledAcceleration = function (p) {
    var fresh = p && !p.rbDebugAccelApplied, out; if (had && had.p !== p) take(); out = native.apply(this, arguments);
    if (fresh && api.on() && line(p) && p.rbOffenseSpeedCap > 0 && !(had && had.p === p)) give(p); return out;
  };
  // The line stands shoulder to shoulder: a gold dot behind each man, because four big rings melt into one blob.
  var ring = D.drawIndicator;
  D.drawIndicator = function (p) {
    if (!api.on() || !line(p) || p === this.selected || this.waitingForSelection && this.gamepad() && p === this.padPreview || this.players.length < 2) return ring.apply(this, arguments);
    if (!this.waitingForSelection || !this.playing(this.controller)) return;
var dir = Number(this.controller.gmldrivedir) === -1 ? -1 : 1, x = p.x + dir * 19, y = p.y - 5, was = root.draw_get_color();
    root.draw_set_color(0x1c1410); root.draw_circle(x, y, 4, false); root.draw_set_color(0x4ad6ff); root.draw_circle(x, y, 3, false); root.draw_set_color(was); // BGR
  };
  // Your edge rusher lines up a step wider than a tackle until the ball moves.
  function widen() {
    var E = root.RL27Edge, c = D.controller, b = D.ball && D.ball(); if (!E || !c || Number(c.gmlstate) !== 2 || !b || Number(b.gmlstate) !== 0 || Number(c.gmlkicking)) return;
    var list = root.GetWithArray(root.YYASSET_REF(0x6b)) || {}, mid = Number(c.gmly_scrim); for (var k in list) { var p = list[k]; if (line(p) && Number(p.gmlinum) > 2 && E.mine(p) && Math.abs(p.y - mid) < 38) { p.y = E.wide(p.y, mid); p.depth = -p.y * 10; } }
  }
  R.modifiers('match.step').add(ID, function () { widen(); if (had && (D.selected !== had.p || had.p.gmldead)) take(); });
})(typeof window !== 'undefined' ? window : globalThis);
