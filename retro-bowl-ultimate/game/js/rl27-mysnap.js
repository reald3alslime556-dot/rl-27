/*
 * RL 27 career defense: you are always locked on your own man, like on offense.
 * No circle to find. TOUCH TO SNAP shows, and a touch anywhere on the screen starts
 * the play. Dynasty games still let you pick any defender. Load after rl27-line.
 * Off: RL27MySnap.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, M = root.RBC27CareerMatchday, ID = 'rl27MySnap', MSG = 'TOUCH TO SNAP';
  if (!R || !D || !M || !D.onPointer || root.RL27MySnap) return;
  // Your man, when the play is waiting on you and nobody else can be picked.
  function own(c) {
    var p = D.players && D.players.length === 1 && D.players[0];
    if (!api.enabled || !c || R.online() || !p || p.gmldead || !D.waitingForSelection || D.selected || !D.playing(c) || Number(c.gmlstate) !== 2 || !M.careerMatch(c)) return null; // career games only
    try { return M.mine(p, c) ? p : null; } catch (_) { return null; }
  }
  function snap(p, c) {
    if (D.press) D.press.selecting = true; // this touch starts the play, it is not a move
    D.selected = p; D.restoreControlledAcceleration(p); D.moveUntil = 0; D.waitingForSelection = false; D.startOffense(D.ball(), c);
  }
  var api = root.RL27MySnap = {enabled: true, own: own, locked: function (c) { return !!own(c); }};
  var native = D.onPointer;
  D.onPointer = function (c) {
    var before = this.press, out = native.apply(this, arguments);
    // A touch on a play call button never sets a new press, so it cannot snap the ball.
    if (this !== D || !this.press || this.press === before || !root.mouse_check_button_pressed(1)) return out;
    var p = own(c), b = p && D.ball(); if (!p || !b) return out;
    if (!root.gml_Script_s_is_paused_or_just_unpaused(b, b)) snap(p, c);
    return out;
  };
  var said = null;
  R.modifiers('match.step').add(ID, function () {
    var c = R.controller();
    if (own(c)) { c.gmltap_msg = MSG; said = c; } else if (said) { if (said.gmltap_msg === MSG) said.gmltap_msg = ''; said = null; }
  });
})(typeof window !== 'undefined' ? window : globalThis);
