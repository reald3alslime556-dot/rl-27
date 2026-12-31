/*
 * RL 27 receivers: releases and route running. Career receivers and tight ends,
 * and the computer 1-on-1s.
 *
 * BEFORE THE SNAP: your corner presses, plays even or plays off, and you can see it.
 *   RELEASE (Q): speed, swim, stutter, jab step or foot fire. Each beats a different
 *   look. Win it and he is frozen; lose it and you are jammed. Use the same one over
 *   and over and he sits on it. Win enough with one and it levels up.
 *   ROUTE (Z): run the coach's call or change yours. It goes back to the call next play.
 *   YOUR OWN: build one from three steps and name it (rl27-signature.js).
 * AFTER THE SNAP: you steer him the whole way. A ring marks where your route breaks.
 *   Cut at the ring, by hand or with the CUT button (C), and it is graded: PERFECT and
 *   GOOD freeze your man and make the quarterback look for you.
 *   CUT away from the ring is a head fake. He might bite.
 * As a corner, the man across from you can release on you too.
 * Kept in journey.routes27. MORE > MY PLAYER > ROUTE RUNNING. Rules: rl27-routes-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27RoutesCore, D = root.RBDefense, M = root.RBC27CareerMatchday, C = root.RBC27Career, O = root.RBOffenseRework, H = root.RBC27Journey, doc = root.document, ID = 'rl27Routes'; if (!R || !K || !D || !M || !C || !O || !O.assignRoute || root.RL27Routes) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 releases and route running', default: true, online: 'off'});
  var api = root.RL27Routes = {enabled: true, log: [], cut: cut, choose: choose, get live() { return live; }, get pre() { return pre; }, force: null}, pre = null, live = null, me = null, man = null, kind = 'speed', opened = '', touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function far(a, b) { return Math.hypot(num(a.x) - num(b.x), num(a.y) - num(b.y)); }
  function has(m) { return m != null && m !== -4 && C.exists(m); }
  function word(p, t, c) { root.gml_Script_s_fieldtxt(p, p, t); list(0x72).forEach(function (q) { if (q.gmltxt === t) q.gmlcolour = c; }); api.log.push(t); }
  var GOLD = 0x4ad6ff, WHITE = 0xffffff, RED = 0x5a6eff, MINT = 0xb1e077; // BGR
  function attr(p) { return has(p.gmlpmap) ? num(C.get(p.gmlpmap, 'skill'), 5) || 5 : 5; }
  function on(c) { return !!(api.enabled && R.on(ID) && !R.online() && c && c.gmlteam_score && !(root.RL27Duel && root.RL27Duel.duel)); }
  function life() { var h = root.global && root.global.rbCareerHS, L = root.RL27OT7; if (L && L.run) return null; if (h && h.stage === 'game') return h; if (root.global.gmlexhibition) return null; try { return C.playerSeason(R.master()) ? C.state(R.master()) : null; } catch (_) { return null; } }
  function saved() { var s = life(), j = s && s.journey; return j && j.routes27 || null; }
  // Your own release: from your career, also in a 1-on-1 with your career player.
  function signed() { var b = saved(), L = root.RL27OT7, x; if (!b && L && L.run && L.run.one) try { x = L.run.one.me && L.run.one.me.x; b = x && x.s && x.s.journey && x.s.journey.routes27; } catch (_) {} return K.mine(b && b.sig) ? b.sig : null; }
  function move(k) { return k === 'sig' ? K.mine(signed()) || K.RELEASE.speed : K.RELEASE[k]; }
  function order() { return signed() ? K.ORDER.concat('sig') : K.ORDER; }
  function tally(c) { return c.rl27Routes || (c.rl27Routes = {t: K.blank(), last: '', again: 0}); }
  function dir(c) { return num(c.gmldrivedir, 1) === -1 ? -1 : 1; }
  function mine(c) { var ok = R.modifiers('control.manualMovement'), out = null; list(0x6c).forEach(function (p) { if (!out && p.gmloffense && !p.gmldead && [3, 4].indexOf(num(p.gmlposition)) >= 0 && ok.apply(false, {player: p, cont: c}) && M.mine(p, c)) out = p; }); return out; }
  function corner(c) { // the man on you
    var plan = c.rbDefenseAssignments, slot = plan && plan.bySlot && Object.keys(plan.bySlot).filter(function (k) { return plan.bySlot[k] === me; })[0], ds = list(0x6d).filter(function (q) { return !q.gmloffense && !q.gmldead && num(q.gmlposition) >= 7; }), d = slot && ds.filter(function (q) { return String(num(q.gmlinum)) === slot; })[0];
    return d || ds.filter(function (q) { return far(me, q) < 170; }).sort(function (a, b) { return far(me, a) - far(me, b); })[0] || null;
  }
  function traits() { var m = root.RL27Matchup, k = root.RL27MatchupCore, c = R.controller(); if (!m || !k || !man || !has(man.gmlpmap)) return {}; var n = (String(C.get(man.gmlpmap, 'fname') || '').charAt(0) + ' ' + String(C.get(man.gmlpmap, 'lname') || '')).trim(); return k.traits('corner', n, String(c.gmlteam_name && c.gmlteam_name[1 - num(c.gmlhuman_team)] || '')); }

  // ---- Before the snap ---------------------------------------------------------------------------------
  function stamp(c) { return [c.gmlplaystart_time, num(c.gmldown), Math.round(num(c.gmlscrimmage) * 10), num(c.gmlquarter), me && me.id].join('|'); }
  function setup(c) {
    var k = stamp(c); if (pre && pre.key === k && pre.me === me) return; man = corner(c); live = null; opened = ''; pre = {key: k, me: me, route: '', coach: me.gmlmy_route_name || '', look: '', t: null}; if (!man) return;
    pre.t = traits(); var wide = num(me.gmlposition) === 4 && Math.abs(num(man.y) - num(me.y)) < 110; pre.look = api.force || K.look(pre.t, Math.random());
    if (wide) { man.x = Math.max(120, Math.min(2480, num(c.gmlx_scrim) + dir(c) * K.LOOK[pre.look][1])); man.y = Math.max(136, Math.min(464, num(me.y) + (num(me.y) > 300 ? -5 : 5))); } else { var gap = Math.abs(num(man.x) - num(me.x)); pre.look = gap < 48 ? 'press' : gap < 105 ? 'even' : 'off'; }
  }
  function choose(what, id) {
    var c = R.controller(); if (!pre || !c || !me) return; if (what === 'release') kind = id; else { pre.route = id; var plan = c.rbOffensePlan, n = id || pre.coach; if (n) { if (plan && plan.routes) plan.routes[num(me.gmlinum)] = n; O.assignRoute(me, n, c); } } opened = ''; hud(c);
  }
  // ---- The play --------------------------------------------------------------------------------------------
  function points() { var r = me.gmlmy_route, out = []; try { if (!r || !root.path_exists(r)) return out; var n = root.path_get_number(r), sy = num(me.gmlmy_route_starty), sx = num(me.gmlmy_route_startx), f = sy > 300 ? -1 : 1; for (var i = 0; i < n; i++) out.push([sx + num(root.path_get_point_x(r, i)), sy + f * num(root.path_get_point_y(r, i))]); } catch (_) {} return out; }
  function begin(c) {
    var pts = pre.pts && pre.pts.length > 1 ? pre.pts : points(), t = tally(c), look = pre.look || 'even', s = saved(), rec = s && s.rel && s.rel[kind]; live = {t: c.gmlplaystart_time, n: 0, pts: pts, at: 1, br: K.breaks(pts), b: 0, best: 1e9, freeze: 0, jam: 0, burst: 0, wait: 0, fakes: 0, done: '', read: 0, dance: 0, x0: num(me.x), way: dir(c), name: me.gmlmy_route_name || ''};
    if (kind === 'sig' && !signed()) kind = 'speed'; if (!man || !pre.look) return; t.again = t.last === kind ? t.again + 1 : 0; t.last = kind;
    var tr = pre.t || {}, win = Math.random() < K.chance(kind, {move: kind === 'sig' ? move('sig') : null, look: look, skill: attr(me), level: K.level(rec ? rec[0] : 0), again: t.again, weak: tr.weak, strong: tr.strong}); if (api.win != null) win = api.win; live.rel = {kind: kind, win: win, look: look}; live.dance = kind === 'stutter' ? 16 : kind === 'foot' ? 22 : kind === 'jab' ? 9 : kind === 'sig' ? move('sig').time : 0; live.dance0 = live.dance; live.steps = kind === 'sig' ? signed().steps : null; live.step = -1;
  }
  function settle(c) { // the release is over, one of you won it
    var r = live.rel, q = move(r.kind), t = tally(c).t, m = t.rel[r.kind] || (t.rel[r.kind] = [0, 0]); r.told = true; m[r.win ? 0 : 1]++;
    if (r.win) { live.freeze = q.freeze; live.fx = num(man.x); live.fy = num(man.y); live.burst = q.burst; word(me, r.kind === 'sig' ? q.n + '!' : r.kind === 'speed' ? 'BLEW BY HIM!' : q.n + ' RELEASE!', GOLD); } else if (r.look === 'press') { live.jam = 26; if (root.RL27Jam) root.RL27Jam.show(man, me, 460); word(me, 'JAMMED', RED); } else { live.jam = 9; word(me, 'HE READ IT', WHITE); }
  }
  function heading() { var v = Math.hypot(num(me.hspeed), num(me.vspeed)); return v > 0.55 ? Math.atan2(num(me.vspeed), num(me.hspeed)) : null; }
  function cut() { // the CUT button: at the ring it is your break, anywhere else it is a head fake
    var b = D.ball && D.ball(); if (!live || !me || me.gmldead || live.wait > 0 || !b || num(b.gmlstate) !== 2) return false; live.wait = 48; var q = live.br[live.b], d = q ? Math.hypot(num(me.x) - q.x, num(me.y) - q.y) : 1e9, v = Math.max(1, Math.hypot(num(me.hspeed), num(me.vspeed)));
    if (q && d < 62) { var way = num(me.gmljforce) < 0.2 ? q.way : -num(me.gmljdir) * Math.PI / 180; if (K.turn(way, q.way) > 0.7) way = q.way; me.hspeed = Math.cos(way) * v; me.vspeed = Math.sin(way) * v; live.at = Math.min(live.pts.length - 1, q.n + 1); mark(d, true); return true; }
    live.fakes++; me.hspeed *= 0.6; me.vspeed *= 0.6; live.shake = 8; if (man && !man.gmldead && far(me, man) < 95) { var t = pre && pre.t || {}; if (Math.random() < K.bite({skill: attr(me), weak: t.weak, strong: t.strong, fakes: live.fakes - 1})) { live.freeze = 20; live.fx = num(man.x); live.fy = num(man.y); tally(R.controller()).t.bit++; word(me, 'HE BIT!', GOLD); } else word(me, 'HE DIDN\'T BITE', WHITE); } return true;
  }
  function mark(d, button, past) {
    var q = live.br[live.b], g = K.grade(d, button, past), e = K.GRADE[g], c = R.controller(), t = tally(c).t; live.b++; live.best = 1e9; if (!q) return; live.done = g; live.read = e.read; t.g[g] = (t.g[g] || 0) + 1; if (e.freeze && man && !man.gmldead && far(me, man) < 130) { live.freeze = Math.max(live.freeze, e.freeze); live.fx = num(man.x); live.fy = num(man.y); }
    word(me, g === 'PERFECT' ? 'PERFECT CUT!' : g === 'GOOD' ? 'GOOD CUT' : g === 'ROUNDED' ? 'ROUNDED IT OFF' : g === 'EARLY' ? 'CUT TOO EARLY' : 'RAN PAST IT', g === 'PERFECT' ? GOLD : g === 'GOOD' ? MINT : WHITE);
  }
  function play(c, b, s) {
    if (!live) begin(c); live.n++; if (live.wait > 0) live.wait--; if (s === 5 || s === 19) { live.off = true; return; }
    if (live.rel && !live.rel.told) { // the dance at the line
      if (live.dance > 0) { var k = live.rel.kind, f = num(me.y) > 300 ? 1 : -1; live.dance--; if (k === 'sig') own(f); else if (k === 'jab') { me.hspeed *= 0.7; me.vspeed = f * (live.dance > 4 ? 1.5 : -1.7); } else { me.hspeed *= 0.55; me.vspeed *= 0.4; me.y += Math.sin(live.n * (k === 'foot' ? 1.9 : 0.8)) * (k === 'foot' ? 1.3 : 0.9); } }
      else if (live.n > 5 && (!man || live.rel.look !== 'press' || (num(me.x) - live.x0) * live.way > 5 || live.n > 26)) { if (live.rel.kind === 'swim' && root.RL27Moves && root.RL27Moves.pose) root.RL27Moves.pose(me, 'swim'); if (man) settle(c); else live.rel.told = true; }
    }
    if (man && man.gmldead) man = null; if (live.freeze > 0 && man) { live.freeze--; man.x = live.fx; man.y = live.fy; man.hspeed = man.vspeed = 0; }
    if (live.jam > 0) { live.jam--; me.x -= num(me.hspeed) * 0.62; me.y -= num(me.vspeed) * 0.62; } if (live.burst > 0) { live.burst--; me.x += num(me.hspeed) * 0.13; me.y += num(me.vspeed) * 0.13; } if (live.shake > 0) { live.shake--; me.y += (live.shake % 4 < 2 ? 1 : -1) * 1.4; }
    if (s !== 2) return; var q = live.br[live.b]; if (!q) return; var d = Math.hypot(num(me.x) - q.x, num(me.y) - q.y), h = heading(), past = (num(me.x) - q.x) * live.way; live.best = Math.min(live.best, d); live.hand = (live.hand || 0) + 1;
    if (live.hand > 4 && h != null && live.turned !== live.b && K.turn(h, q.way) < 0.5 && live.n > 14) { live.turned = live.b; live.at = Math.min(live.pts.length - 1, q.n + 1); mark(d, false, past > 0); } else if (past > 70 && d > 60) { live.at = Math.min(live.pts.length - 1, q.n + 1); mark(99, false, true); }
  }
  // One step of your own move after another, each with its own look.
  function own(f) {
    var gone = live.dance0 - live.dance, i = 0, sum = 0; while (i < 2 && gone > (sum += K.STEPS[live.steps[i]].t)) i++; var k = live.steps[i], at = gone - (i ? K.STEPS[live.steps[0]].t : 0) - (i > 1 ? K.STEPS[live.steps[1]].t : 0), half = at * 2 < K.STEPS[k].t;
    if (live.step !== i) { live.step = i; if (root.RL27Moves && root.RL27Moves.pose) root.RL27Moves.pose(me, k); }
    if (k === 'burst') return; if (k === 'jab') { me.hspeed *= 0.7; me.vspeed = f * (half ? 1.5 : -1.7); } else if (k === 'head') { me.hspeed *= 0.7; me.vspeed = f * (half ? 0.5 : -0.5); } else if (k === 'spin') { me.hspeed *= 0.8; me.vspeed = -f * 1.3; } else if (k === 'swim' || k === 'rip') { me.hspeed *= 0.85; me.vspeed *= 0.5; }
    else { me.hspeed *= k === 'hesi' ? 0.4 : 0.55; me.vspeed *= 0.4; if (k !== 'hesi') me.y += Math.sin(live.n * (k === 'foot' ? 1.9 : 0.8)) * (k === 'foot' ? 1.3 : 0.9); }
  }
  // You are the corner: the man across from you has a release too.
  var their = null;
  function against(c, s) {
    var m = root.RL27Matchup, q = m && m.kind === 'catcher' && m.man, p = m && m.me; if (!q || !p || q.gmldead || [0, 1, 18].indexOf(s) >= 0) { their = null; return; } if (!their || their.t !== c.gmlplaystart_time) their = {t: c.gmlplaystart_time, n: 0}; their.n++; if (their.n !== 9 || far(p, q) > 44 || root.RL27Jam && root.RL27Jam.used(c)) { if (their.slow > 0) { their.slow--; p.x -= num(p.hspeed) * 0.5; p.y -= num(p.vspeed) * 0.5; } return; }
    if (Math.random() < 0.34) { var k = ['SWIM', 'JAB STEP', 'STUTTER'][Math.floor(Math.random() * 3)]; if (k === 'SWIM' && root.RL27Moves && root.RL27Moves.pose) root.RL27Moves.pose(q, 'swim'); their.slow = 16; word(q, k + ' RELEASE', WHITE); }
  }
  function step(c) {
    if (!on(c) || num(c.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt || num(c.gmldown) > 6) return quiet(); var b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1; if (!b) return quiet(); against(c, s); if (!me || me.gmldead || !me.gmlpmap || pre && pre.key !== stamp(c) || [0, 1, 18].indexOf(s) >= 0) me = mine(c); if (!me || num(me.gmlte_blocking)) return quiet();
    if ([0, 1, 18].indexOf(s) >= 0) { setup(c); pre.pts = points(); hud(c); return; } if (!pre || c.gmlrunning_play || [2, 3, 5, 19].indexOf(s) < 0) return quiet(true); play(c, b, s); hud(c, s);
  }
  function quiet(keep) { if (!keep) { me = null; } live = null; hud(null); }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { api.enabled = false; hud(null); console.warn('[RL27] routes', e); } return v; });
  // A clean break gets the quarterback's eyes.
  R.modifiers('cpu.careerPasser').add(ID, function (q) { var was = q.passReadScore; if (typeof was === 'function') q.passReadScore = function (read) { var v = was.apply(this, arguments); return live && read && read.player === me && !read.dangerous ? v + num(live.read) : v; }; return q; });

  // ---- On the grass: the ring where you break -------------------------------------------------------------
  var o = root.JSON_game.GMObjects.find(function (x) { return x && x.pName === 'obj_player'; }), under = o && o.DrawEventBegin;
  if (typeof under === 'function') o.DrawEventBegin = function (p) {
    if (live && p === me && !live.off) { var q = live.br[live.b], b = D.ball && D.ball(); if (q && b && num(b.gmlstate) === 2) { var near = Math.hypot(num(me.x) - q.x, num(me.y) - q.y), hot = near < 27, r = 12 + Math.sin(live.n / 6) * 1.5; root.draw_set_alpha(hot ? 1 : 0.75); root.draw_set_color(hot ? GOLD : WHITE); [0, 1, 1.8].forEach(function (g) { root.draw_ellipse(q.x - r - g, q.y - (r + g) * 0.5, q.x + r + g, q.y + (r + g) * 0.5, true); }); var tx = q.x + Math.cos(q.way) * 26, ty = q.y + Math.sin(q.way) * 26; root.draw_line_width(q.x + Math.cos(q.way) * 13, q.y + Math.sin(q.way) * 9, tx, ty, 2); root.draw_set_alpha(1); root.draw_set_color(16777215); } }
    return under.apply(this, arguments);
  };

  // ---- Buttons -------------------------------------------------------------------------------------------------
  var el = {}, was = '', FONT = 'RBUBoot,RBCOperator8,monospace';
  function unit() { var r = doc.getElementById('canvas').getBoundingClientRect(); return {r: r, u: Math.min(r.width / 480, r.height / 222)}; }
  function button(id, fn) { var b = doc.createElement('button'); b.type = 'button'; b.id = 'rl27-' + id; ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (k === 'pointerdown') try { fn(); } catch (x) { console.warn('[RL27] routes', x); } }, {passive: false}); }); return b; }
  function clear() { Object.keys(el).forEach(function (k) { el[k].remove(); }); el = {}; was = ''; }
  function name(id) { var q = K.ROUTES.filter(function (r) { return r[0] === id; })[0]; return q ? q[1] : 'COACH\'S CALL'; }
  function hud(c, s) {
    if (!c || !me) { if (was) clear(); return; } var q = unit(), u = q.u, r = q.r, right = root.innerWidth - r.right, bottom = root.innerHeight - r.bottom, key;
    if (live) { var cutOn = s === 2 && !live.off, ready = live.wait <= 0, br = live.br[live.b], hot = br && Math.hypot(num(me.x) - br.x, num(me.y) - br.y) < 62; key = cutOn ? ['cut', ready, !!hot, Math.round(r.width), Math.round(r.top)].join() : ''; if (key === was) return; clear(); was = key; if (!key) return;
      var b = el.cut = button('cut', cut); b.innerHTML = (hot ? 'CUT' : 'FAKE') + (touch ? '' : '<small style="display:block;font-size:' + 4.5 * u + 'px;opacity:.75">C</small>'); b.style.cssText = 'position:fixed;z-index:70;touch-action:none;user-select:none;-webkit-user-select:none;right:' + (right + 56 * u) + 'px;bottom:' + root.RL27Clear.bottom(44 * u, 56 * u, 3 * u) + 'px;width:' + 44 * u + 'px;height:' + 26 * u + 'px;padding:0;border:' + 1.3 * u + 'px solid ' + (hot ? '#ffd45a' : '#fff') + ';background:' + (hot ? '#1f7a4c' : '#1c5f8c') + ';opacity:' + (ready ? 0.95 : 0.45) + ';color:#fff;font:400 ' + 7 * u + 'px ' + FONT; doc.body.appendChild(b); return; }
    var L = dir(c) === -1 ? 308 : 4, shown = {press: ['HE IS PRESSING', '#ff8f7a'], even: ['HE IS PLAYING EVEN', '#ffe08a'], off: ['HE IS PLAYING OFF', '#8ff0c0']}[pre.look] || ['RELEASE', '#ffe08a']; // up on the sideline, behind the offense: nobody ever stands there
    key = ['pre', L, kind, pre.route, pre.look, opened, Math.round(r.width), Math.round(r.top)].join(); if (key === was) return; clear(); was = key; var pill = function (id, small, ink, big, x, w, fn, fill) { var b = el[id] = button(id, fn); b.innerHTML = '<span style="display:block;font-size:' + 4.4 * u + 'px;color:' + ink + '">' + small + '</span>' + big; b.style.cssText = 'position:fixed;z-index:71;touch-action:manipulation;left:' + (r.left + (L + x) * u) + 'px;top:' + (r.top + 31 * u) + 'px;width:' + w * u + 'px;height:' + 23 * u + 'px;padding:0;line-height:1.35;white-space:nowrap;border:' + 1.2 * u + 'px solid #fff;background:' + fill + ';color:#fff;font:400 ' + 5.4 * u + 'px ' + FONT; doc.body.appendChild(b); };
    pill('release', shown[0], shown[1], (kind === 'sig' ? move('sig').n : K.RELEASE[kind].n + ' RELEASE') + (touch ? '' : ' (Q)'), 0, 100, function () { opened = opened === 'release' ? '' : 'release'; hud(R.controller()); }, 'rgba(28,95,140,.95)'); pill('route', touch ? 'ROUTE' : 'ROUTE (Z)', '#ffe08a', name(pre.route), 103, 66, function () { opened = opened === 'route' ? '' : 'route'; hud(R.controller()); }, 'rgba(31,122,76,.95)');
    if (kind === 'sig') el.release.style.borderColor = '#ffd45a'; if (opened) { var rel = opened === 'release', items = rel ? order().map(function (i) { var sv = saved(), m = sv && sv.rel && sv.rel[i], lv = K.level(m ? m[0] : 0); return [i, move(i).n + (lv ? ' ' + '+'.repeat(lv) : ''), move(i).tip]; }) : K.ROUTES, wrap = el.menu = doc.createElement('div'); wrap.id = 'rl27-routemenu'; wrap.setAttribute('role', 'group'); wrap.setAttribute('aria-label', rel ? 'Pick your release' : 'Pick your route'); wrap.style.cssText = 'position:fixed;z-index:72;left:' + (r.left + r.width / 2 - 239 * u) + 'px;top:' + (r.top + (rel ? 28 : 4) * u) + 'px;width:' + 478 * u + 'px;box-sizing:border-box;display:grid;gap:' + 2 * u + 'px;padding:' + 2 * u + 'px;background:rgba(10,12,20,.94);grid-template-columns:repeat(' + (rel ? order().length : 6) + ',1fr)'; // all of it stays up in the stands
      items.forEach(function (i) { var b = button('pick', function () { choose(rel ? 'release' : 'route', i[0]); }), sel = rel ? i[0] === kind : i[0] === pre.route; b.removeAttribute('id'); b.setAttribute('data-pick', i[0]); if (rel) b.setAttribute('aria-label', i[1] + '. ' + i[2]); b.innerHTML = i[1] + (rel ? '<span style="display:block;font-size:' + 4.6 * u + 'px;color:#cbc4df">' + move(i[0]).tag + '</span>' : ''); b.style.cssText = 'height:' + (rel ? 23 : 22) * u + 'px;min-width:0;padding:0;line-height:1.35;white-space:nowrap;text-align:center;border:' + u + 'px solid ' + (sel ? '#ffd45a' : '#5d6378') + ';background:' + (sel ? '#225046' : '#1b1f2c') + ';color:' + (i[0] === 'sig' ? '#ffd45a' : '#fff') + ';font:400 ' + (rel ? i[1].length > 12 ? 4.8 : order().length > 5 ? 5.4 : 6 : 5.4) * u + 'px ' + FONT; wrap.appendChild(b); }); doc.body.appendChild(wrap); }
  }
  root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  root.addEventListener('keydown', function (e) { if (e.repeat || e.target && /INPUT|TEXTAREA/.test(e.target.tagName) || !me) return; if (e.code === 'KeyC' && live) cut(); if (live || !pre || !was) return; if (e.code === 'KeyQ') choose('release', order()[(order().indexOf(kind) + 1) % order().length]); if (e.code === 'KeyZ') { var i = K.ROUTES.map(function (q) { return q[0]; }).indexOf(pre.route); choose('route', K.ROUTES[(i + 1) % K.ROUTES.length][0]); } });
  root.setInterval(function () { if (was && !R.controller()) { me = null; live = pre = null; clear(); } }, 400);

  // ---- Kept with your career ----------------------------------------------------------------------------------
  R.matchEnd.listen('rl27/routes', {before: function () { try { var c = R.controller(), s = life(); return c && c.rl27Routes && s && s.journey ? {t: c.rl27Routes.t, hs: !!root.global.rbCareerHS} : null; } catch (_) { return null; } }, after: function (_, q) { if (!q) return; try { var m = R.master(), s = q.hs ? root.global.rbCareerHS : C.state(m), j = s && s.journey; if (!j) return; var old = {}, b = j.routes27 || (j.routes27 = K.blank()); K.ORDER.concat('sig').forEach(function (k) { old[k] = K.level(b.rel[k] ? b.rel[k][0] : 0); }); K.add(b, q.t); b.last = q.t; if (root.RL27Signature) root.RL27Signature.after(s, b, q.t.rel.sig); var up = K.ORDER.concat('sig').filter(function (k) { return K.level(b.rel[k] ? b.rel[k][0] : 0) > old[k]; }); if (up.length && H && H.toast) root.setTimeout(function () { try { H.toast(up[0] === 'sig' ? j.routes27.sig.n + ' leveled up.' : 'Your ' + K.RELEASE[up[0]].n.toLowerCase() + ' release leveled up.'); } catch (_) {} }, 2500); if (!q.hs) C.save(s, m); } catch (e) { console.warn('[RL27] routes saved', e); } }});
  if (!H || !H.ui) return; var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df';
  H.page('routes27', function (x) {
    var b = x.j.routes27 || K.blank(), out = B(10, 34, 282, 196) + T('YOUR RELEASES', 18, 37, 200, 14, 9, gold);
    K.ORDER.forEach(function (k, i) { var y = 54 + i * 35, m = b.rel[k] || [0, 0], lv = K.level(m[0]), next = [8, 25, 60][lv]; out += B(16, y, 270, 32, 'var(--j-ink,#211930)') + T(K.RELEASE[k].n, 22, y + 1, 90, 15, 9, '#fff') + T(K.RELEASE[k].tip, 22, y + 16, 200, 14, 6, dim) + T(m[0] + '-' + m[1], 200, y + 1, 80, 15, 9, m[0] >= m[1] ? mint : '#ff9a8f', 'right') + T(lv === 3 ? 'MASTERED' : 'LEVEL ' + lv + ', ' + (next - m[0]) + ' TO GO', 190, y + 17, 90, 12, 5.5, lv ? gold : dim, 'right'); });
    out += B(298, 34, 172, 118) + T('YOUR ROUTES', 306, 37, 100, 14, 9, gold) + T(K.letter(b.g), 408, 36, 54, 30, 22, mint, 'right'); [['PERFECT', 'PERFECT CUTS'], ['GOOD', 'GOOD CUTS'], ['ROUNDED', 'ROUNDED OFF'], ['EARLY', 'TOO EARLY'], ['MISSED', 'RAN PAST IT']].forEach(function (g, i) { out += T(g[1], 306, 66 + i * 14, 110, 14, 7, '#fff') + T(b.g[g[0]] || 0, 420, 66 + i * 14, 42, 14, 7, i < 2 ? mint : dim, 'right'); }); out += T('BIT ON YOUR FAKE', 306, 136, 110, 14, 7, '#fff') + T(b.bit || 0, 420, 136, 42, 14, 7, gold, 'right');
    out += B(298, 156, 172, 74) + ui.para('Cut right at the ring. Cut early and it is a head fake. Look at the corner before you pick a release.', 306, 161, 158, 5, 6.5, dim); return {title: 'ROUTE RUNNING', extra: out, footer: root.RL27Signature ? root.RL27Signature.link(b) : ''};
  });
})(typeof window !== 'undefined' ? window : globalThis);
