/*
 * RL 27 own special play: the rules. Plain code so node can test it
 * (tests/rl27-ownplay.test.cjs). rl27-ownplay.js runs it on the field and
 * draws the page.
 *
 * o = journey.own27: {kind: 'jet'|'screen'|'routes', name, who, side, form,
 *   routes: {w1, w2, w3, te, rb}, calls, yds, best, td}
 * Roles, not roster slots: w1 is you when you are a receiver, te is you when
 * you are a tight end, rb is you when you are a running back.
 */
(function (root) {
  'use strict';
  var TRUST = 65, USES = 2;
  var KINDS = [['jet', 'JET SWEEP'], ['screen', 'SCREEN'], ['routes', 'ROUTE TREE']];
  var FORMS = [['Spread Gun', 'SPREAD'], ['Trips Shotgun', 'TRIPS'], ['Gun Bunch', 'BUNCH'], ['Gun Stack', 'STACK'], ['Empty Double Stack', 'DOUBLE STACK'], ['Pistol H-Back', 'PISTOL'], ['Ace / Singleback', 'ACE']];
  var ROUTES = [['route_streak', 'GO'], ['route_post', 'POST'], ['route_corner', 'CORNER'], ['route_dig2', 'DIG'], ['route_out2', 'OUT'], ['route_quick_slant', 'SLANT'], ['route_drag', 'DRAG'], ['route_comeback', 'COMEBACK'], ['route_hitch', 'HITCH'],
    ['route_flat', 'FLAT'], ['route_wheel', 'WHEEL'], ['route_sluggo', 'SLANT + GO'], ['route_inout', 'WHIP'], ['route_deep_over', 'DEEP OVER'], ['route_fade', 'FADE'], ['route_seam', 'SEAM']];
  var BACK = [['', 'PASS BLOCK'], ['route_flat', 'FLAT'], ['route_angle', 'ANGLE'], ['route_wheel', 'WHEEL'], ['route_seam', 'SEAM']];
  var SIDES = [['wide', 'WIDE SIDE'], ['top', 'TOP'], ['bottom', 'BOTTOM']];
  var WHO = [['w1', 'WR1'], ['w2', 'WR2'], ['w3', 'WR3'], ['te', 'TE'], ['rb', 'RB']];
  var NAMES = ['HOUSE CALL', 'THUNDER', 'GHOST', 'TOMAHAWK', 'BOOMERANG', 'NIGHT TRAIN', 'MONEY', 'HEADLINER', 'LIGHTS OUT', 'SUPERNOVA', 'JACKPOT'];
  function has(list, k) { return list.some(function (r) { return r[0] === k; }); }
  function label(list, k) { var r = list.filter(function (q) { return q[0] === k; })[0]; return r ? r[1] : ''; }
  function step(list, k, by) { var i = list.map(function (r) { return Array.isArray(r) ? r[0] : r; }).indexOf(k), n = list.length, r = list[(i + by + n) % n]; return Array.isArray(r) ? r[0] : r; }
  function role(pos) { return pos === 'RB' ? 'rb' : pos === 'TE' ? 'te' : pos === 'WR' ? 'w1' : null; } // null: a quarterback picks who gets it
  function can(pos) { return pos === 'QB' || !!role(pos); }
  function carriers(kind) { return kind === 'screen' ? WHO.filter(function (w) { return w[0] !== 'te'; }) : WHO; }
  function names(last) { return [(String(last || 'MY').toUpperCase().replace(/[^A-Z' -]/g, '').slice(0, 12) || 'MY') + ' SPECIAL'].concat(NAMES); }
  // Whatever is in the save, a playable play comes out. Your own ball is yours.
  function tidy(o, pos, last) {
    o = o && typeof o === 'object' ? o : {}; var mine = role(pos), d = {w1: 'route_post', w2: 'route_drag', w3: 'route_corner', te: 'route_flat', rb: ''};
    if (!has(KINDS, o.kind)) o.kind = 'jet'; if (!has(FORMS, o.form)) o.form = 'Spread Gun'; if (!has(SIDES, o.side)) o.side = 'wide'; if (names(last).indexOf(o.name) < 0) o.name = names(last)[0];
    o.routes = o.routes && typeof o.routes === 'object' ? o.routes : {}; Object.keys(d).forEach(function (k) { if (!has(k === 'rb' ? BACK : ROUTES, o.routes[k])) o.routes[k] = d[k]; });
    if (mine) o.who = mine; else if (!has(carriers(o.kind), o.who)) o.who = o.kind === 'screen' ? 'rb' : 'w1';
    if (mine === 'te' && o.kind === 'screen') o.who = 'te'; ['calls', 'yds', 'best', 'td'].forEach(function (k) { o[k] = Number(o[k]) || 0; }); return o;
  }
  // What a high school night does to his trust (grade is the game's 0-18).
  function earned(grade, win) { grade = Number(grade) || 0; return (grade >= 13 ? 5 : grade >= 10.5 ? 4 : grade >= 7.5 ? 2 : grade < 5 ? -2 : 0) + (win ? 1 : 0); }
  function unlocked(trust) { return Number(trust) >= TRUST; }
  // Screen y grows down the field picture: top is -1. wide goes where the grass is.
  function side(o, mid) { return o.side === 'top' ? -1 : o.side === 'bottom' ? 1 : mid > 300 ? -1 : 1; }
  // Roles -> the engine's slot numbers. me = your slot now, conv/te = this snap's third receiver and tight end.
  function slots(pos, me, conv, te) { var w = [9, 11, conv]; if (pos === 'WR' && w.indexOf(me) > 0) w.unshift(w.splice(w.indexOf(me), 1)[0]); return {w1: w[0], w2: w[1], w3: w[2], te: te, rb: 2}; }
  function record(o, yards, td) { o.calls++; o.yds += yards; o.best = Math.max(o.best, yards); if (td) o.td++; return o; }
  // The engine's plan for this snap (rl27 branch of makePlan in offense-rework.js).
  function plan(o, s, mid) {
    var p = {kind: o.kind, side: side(o, mid), slot: s[o.who], slots: s, form: o.kind === 'jet' ? 'Pistol H-Back' : o.kind === 'screen' ? 'Spread Gun' : o.form, call: o.kind === 'jet' ? 'run' : 'auto', routes: {}};
    ['w1', 'w2', 'w3', 'te', 'rb'].forEach(function (k) { p.routes[s[k]] = o.kind === 'routes' ? o.routes[k] : o.kind === 'jet' ? 'route_hitch' : k === o.who ? k === 'rb' || k === 'te' ? 'route_own_swing' : 'route_own_tunnel' : k === 'rb' ? '' : 'route_own_block'; }); return p;
  }
  // Where everybody lines up. put(slot, x, y); the line and the quarterback stay put.
  function place(p, dir, scrim, mid, put) {
    var s = p.slots, d = p.side, rest = ['w1', 'w2', 'w3', 'te', 'rb'].map(function (k) { return s[k]; }).filter(function (n) { return n !== p.slot; });
    if (p.kind === 'jet') { // blockers to the run side, the ball carrier comes across from the other side
      put(p.slot, scrim - dir * 44, mid - d * 78); var spot = [[20, 112], [26, 80], [10, 48], [46, 40]];
      rest.sort(function (a, b) { return order(s, a) - order(s, b); }).forEach(function (n, i) { put(n, scrim - dir * spot[i][0], mid + d * spot[i][1]); });
    } else if (p.kind === 'screen') {
      var out = p.slot === 2 || p.slot === s.te, w = rest.filter(function (n) { return n !== 2 && n !== s.te; });
      if (p.slot !== 2) put(2, scrim - dir * 112, mid - d * 52); else put(2, scrim - dir * 112, mid + d * 46);
      if (out) { put(w[0], scrim - dir * 20, mid + d * 120); put(w[1], scrim - dir * 26, mid + d * 92); if (w[2]) put(w[2], scrim - dir * 20, mid - d * 130); if (p.slot === s.te) put(s.te, scrim - dir * 30, mid + d * 50); else put(s.te, scrim - dir * 10, mid - d * 48); }
      else { put(p.slot, scrim - dir * 34, mid + d * 122); put(w[0], scrim - dir * 18, mid + d * 104); put(w[1], scrim - dir * 20, mid - d * 130); put(s.te, scrim - dir * 18, mid + d * 74); }
    }
  }
  function order(s, n) { return n === s.te ? 2 : n === 2 ? 3 : n === s.w1 ? 0 : 1; }
  var api = {TRUST: TRUST, USES: USES, KINDS: KINDS, FORMS: FORMS, ROUTES: ROUTES, BACK: BACK, SIDES: SIDES, WHO: WHO, label: label, step: step, role: role, can: can, carriers: carriers, names: names, tidy: tidy, earned: earned, unlocked: unlocked, side: side, slots: slots, record: record, plan: plan, place: place};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; if (root) root.RL27OwnPlayCore = api;
})(typeof window !== 'undefined' ? window : null);
