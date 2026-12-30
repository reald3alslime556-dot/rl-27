/*
 * RL 27 edge rusher. The game knows one defensive line position (DL) and puts
 * the two best linemen inside, so a career player always ended up at tackle.
 * An edge rusher is a DL everywhere in the rules (stats, depth, offers) plus
 * journey.build.edge = 1, which
 *   - lines him up at end instead of tackle (dynasty/roster-overhaul asks slot()),
 *   - gives him the EDGE archetype and a lighter build,
 *   - shows EDGE where the pages show his position (RL27PosTag).
 * Career > POSITION changes a lineman between DL and EDGE at any time.
 */
(function (root) {
  'use strict';
  function build(s) { return s && s.journey && s.journey.build || null; }
  function is(s) { return !!(s && s.position === 'DL' && build(s) && build(s).edge); }
  function state() {
    var h = root.global && root.global.rbCareerHS; if (h) return h;
    var C = root.RBC27Career; try { return C && C.state ? C.state() : null; } catch (_) { return null; }
  }
  // Called after the builder picked DL. on: edge or tackle.
  function set(s, on, B) {
    var b = B.build(s); b.edge = on ? 1 : 0; b.roles = b.roles || {};
    if (on && (!b.roles.DL || b.roles.DL === 1)) b.roles.DL = 2; else if (!on && b.roles.DL === 2) b.roles.DL = 1;
    if (!b.customSize) { b.height = 76; b.weight = on ? 255 : 285; }
  }
  // The linemen in depth order, my own among them: ends are places 3 and 4 (index 2, 3).
  function order(list, mine, edge) {
    var i = -1; list.some(function (p, n) { if (mine(p)) { i = n; return true; } return false; });
    if (i < 0 || i > 3 || list.length < 4 || (i > 1) === edge) return list;
    var j = edge ? i + 2 : i - 2, out = list.slice(); out[i] = list[j]; out[j] = list[i]; return out;
  }
  function career(p) { var f = root.ds_map_find_value; return f(p, 'rb_career') != null || Number(f(p, 'rb_career_hs')) === 1 || Number(f(p, 'rb_career_practice')) === 1; }
  // My own edge rusher on the field, and where he stands: a step outside the tackle.
  function mine(p) { try { var m = p && p.gmlpmap; return !!m && m !== -4 && career(m) && (is(state()) || !!(root.RL27TwoWay && root.RL27TwoWay.edge && root.RL27TwoWay.edge())); } catch (_) { return false; } }
  function wide(y, mid) { return mid + (y < mid ? -1 : 1) * Math.max(38, Math.abs(y - mid)); }
  root.RL27Edge = {is: is, set: set, order: order, state: state, mine: mine, wide: wide, slot: function (list) { var s; try { if (list.length > 3 && list.some(career) && root.RL27TwoWay && root.RL27TwoWay.edge && root.RL27TwoWay.edge()) return order(list, career, true); return list.length < 4 || !list.some(career) || !(s = state()) || s.position !== 'DL' ? list : order(list, career, is(s)); } catch (_) { return list; } }};
  root.RL27PosTag = function (x) { return x && is(x.s || x) ? 'EDGE' : x && x.pos || x && x.position || 'QB'; };
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RL27Edge;
})(typeof window !== 'undefined' ? window : globalThis);
