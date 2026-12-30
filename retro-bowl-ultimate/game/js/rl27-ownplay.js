/*
 * RL 27 own special play: once the head coach trusts you (65) you draw up a
 * play of your own and can call it twice a game. Quarterbacks, running backs,
 * receivers and tight ends, from high school to the NFL.
 *
 *   JET SWEEP   the ball goes to a man coming across in motion, blockers in front
 *   SCREEN      a quick throw behind the line, two linemen and the receivers block
 *   ROUTE TREE  any formation, any route for everybody
 *
 * Button before the snap (tap again to take it back), H on a keyboard, X on a
 * pad. offense-rework.js asks 'offense.ownPlay' for the plan. Rules and
 * formations: rl27-ownplay-core.js. Saved in journey.own27.
 */
(function (root) {
  'use strict';
  var K = root.RL27OwnPlayCore, R = root.RBC27, D = root.RBDefense, C = root.RBC27Career, M = root.RBC27CareerMatchday, H = root.RBC27Journey, doc = root.document, ID = 'rl27OwnPlay';
  if (!K || !R || !D || !C || !M || !H || root.RL27OwnPlay) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 own special play', default: true, online: 'off'});
  var api = root.RL27OwnPlay = {enabled: true, press: press, info: info, log: [], trust: trust, play: mine, get live() { return live; }}, live = null, cpu = null;
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function ball() { return D.ball ? D.ball() : list(0x6b)[0] || null; }
  function pos() { try { return M.position(); } catch (_) { return null; } }
  function state() { var h = root.global.rbCareerHS; if (h && h.stage === 'game') return h; var m = C.master(); return m && C.state(m) || h || null; }
  function trust(s) { var T = root.RBC27CareerSocial; s = s || state(); try { return Math.round(num(T.trust(s).coach)); } catch (_) { return 0; } }
  function mine(s, p) { var j = s.journey || (s.journey = {}); return j.own27 = K.tidy(j.own27, p || s.position || 'QB', s.lname || last()); }
  function last() { try { return C.get(C.player(C.master()), 'lname'); } catch (_) { return ''; } }
  function busy() { var S = root.RBC27CareerStart; return !!(S && S.practice && S.practice()) || !!(root.RL27OT7 && root.RL27OT7.live); }
  function game(c) { return c.rl27Own || (c.rl27Own = {left: K.USES, on: false}); } // lives with the match
  function me(c) { return list(0x6c).filter(function (p) { return M.mine(p, c); })[0] || null; }

  // ---- Calling it --------------------------------------------------------------------
  function info() {
    var c = R.controller(), p = pos(), b, s; if (!api.enabled || !R.on(ID) || R.online() || !c || !p || !K.can(p) || busy() || num(c.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt || num(c.gmlpossession) !== num(c.gmlhuman_team)) return null;
    if (!(num(c.gmldown) >= 1 && num(c.gmldown) <= 4) && num(c.gmldown) !== 6) return null;
    b = ball(); if (!b || b.gmlis_dead || [0, 1, 18].indexOf(num(b.gmlstate)) < 0 || c.gmlrunning_play || root.gml_Script_s_is_paused_or_just_unpaused(b, b)) return null;
    s = state(); if (!s || !K.unlocked(trust(s))) return null; var g = game(c); if (!g.left && !g.on) return null; return {c: c, g: g, o: mine(s, p), pos: p};
  }
  function press() {
    var i = info(); if (!i) return false; var c = i.c, was = c.rbOffensePlan || {}, man = me(c);
    if (i.g.on) i.g.on = false; else { if (!i.g.left) return false; i.g.on = true; i.g.conv = num(was.convertedWrSlot) || 8; i.g.me = man ? num(man.gmlinum) : 0; if (i.pos === 'TE' && i.g.me) i.g.conv = i.g.me === 8 ? 10 : 8; }
    i.g.at = root.performance.now(); try { root.gml_Script_s_set_up_play(c, c, true); } catch (e) { console.warn('[RL27] own play', e); } draw(true); return true;
  }
  R.modifiers('offense.ownPlay').add(ID, function (own, ctx) {
    var c = ctx.cont, g = c && c.rl27Own; if (!g || !g.on || num(c.gmlpossession) !== num(c.gmlhuman_team)) return own;
    var s = state(), p = pos(); if (!s || !p) return own; var te = g.conv === 8 ? 10 : 8, o = mine(s, p), out = K.plan(o, K.slots(p, g.me, g.conv, te), ctx.mid); out.conv = g.conv; out.te = te; return out;
  });
  R.modifiers('cpu.playType').add(ID, function (p, ctx) { var c = ctx && ctx.cont || R.controller(), g = c && c.rl27Own, own = g && g.on && c.rbOffensePlan && c.rbOffensePlan.own; return own ? own.kind === 'jet' ? 'run' : 'pass' : p; });
  // Everybody's route shows on your own play, not just yours.
  R.modifiers('route.visible').add(ID, function (v) { var c = R.controller(), g = c && c.rl27Own; return g && g.on ? true : v; });

  // A quarterback's jet sweep is an automatic handoff: touch to snap, the ball is on its way.
  R.modifiers('ball.input').add(ID, function (handled, ctx) {
    var c = R.controller(), b = ctx.ball, g = c && c.rl27Own, own = g && g.on && c.rbOffensePlan && c.rbOffensePlan.own; if (handled || !own || own.kind !== 'jet' || pos() !== 'QB' || !b || [0, 1, 18].indexOf(num(b.gmlstate)) < 0 || num(c.gmlstate) !== 2) return handled;
    c.gmltap_msg = 'TOUCH TO SNAP'; if (root.performance.now() - num(g.at) < 350) return handled; var y = root.device_mouse_y_to_gui(0), pad = root.global.gmlgamepad && root.GetWithArray(root.global.gmlgp)[0];
    if ((root.mouse_check_button_pressed(1) && y >= 0 && y < 230 || pad && num(pad.gmlaxisl_force) > 0.2) && !root.gml_Script_s_is_paused_or_just_unpaused(b, ctx.other)) {
      b.gmlstate = 19; c.gmltap_msg = ''; c.gmlplay_start = root.g_pBuiltIn.get_current_time(); c.gmlrunning_play = true;
      list(0x6c).forEach(function (p, i) { if (!i) { root.gml_Script_s_sound_throw(p, p); root.instance_destroy(p, root.YYASSET_REF(0x7a)); root.instance_destroy(p, root.YYASSET_REF(0x7c)); } });
      return true;
    } return handled;
  });

  // ---- Everybody does his job ------------------------------------------------------------
  function go(p, x, y, f) { p.gmljdir = root.point_direction(p.x, p.y, x, y); p.gmljforce = f; }
  function free(p) { return !p.gmltackling || p.gmltackling === -4; }
  // Stand between the ball carrier and the nearest man who can hurt him.
  function block(p, target, dir, reach, taken) {
    var best = null, score = 1e9; list(0x6d).forEach(function (d) {
      if (d.gmldead || taken[d.id]) return; var a = Math.hypot(d.x - p.x, d.y - p.y), t = Math.hypot(d.x - target.x, d.y - target.y); if (a > reach || (d.x - target.x) * dir < -30) return; var v = a + t * 0.6; if (v < score) { score = v; best = d; } });
    if (!best) { go(p, target.x + dir * 90, p.y + (target.y - p.y) * 0.4, 0.7); return; } taken[best.id] = 1; var away = Math.hypot(best.x - target.x, best.y - target.y) || 1; go(p, best.x + (target.x - best.x) / away * 12, best.y + (target.y - best.y) / away * 12, 0.92);
  }
  // Last word on where a player runs this frame, the career player's own body included until he has the ball.
  function steer(p) {
    var own = live && live.own, c, b, s, n, dir, t; if (!own || own.kind === 'routes' || !p || !p.gmloffense || p.gmldead) return;
    c = R.controller(); b = ball(); if (!c || !b || b.gmlis_dead) return; s = num(b.gmlstate); n = num(p.gmlinum); dir = num(c.gmldrivedir) === -1 ? -1 : 1; if (live.tick !== root.global.__rl27t) { live.tick = root.global.__rl27t; live.taken = {}; }
    var man = live.man && !live.man.gmldead ? live.man : live.man = list(0x6c).filter(function (q) { return num(q.gmlinum) === own.slot; })[0]; if (!man) return;
    if (own.kind === 'jet') {
      if (s === 19 && n === own.slot) { t = list(0x6c).filter(function (q) { return num(q.gmlinum) === 1; })[0]; if (t) go(p, t.x + dir * 8, t.y + own.side * 10, 0.98); }
      // With the ball he bends it around the corner by himself, then he is all yours. A move of your own ends it early.
      else if (s === 5 && n === own.slot && !live.free) { var ax = (p.x - num(c.gmlx_scrim)) * dir, ay = (p.y - num(c.gmly_scrim)) * own.side; if (ax > 4 || ay > 104 || !free(p) || num(p.gmlanim) !== 0 && num(p.gmlanim) !== num(live.anim == null ? live.anim = p.gmlanim : live.anim)) live.free = 1; else go(p, num(c.gmlx_scrim) + dir * (ay > 60 ? 20 : -22), num(c.gmly_scrim) + own.side * 122, 1); }
      else if ((s === 19 || s === 5) && n !== own.slot && n !== 1 && num(p.gmlposition) !== 5 && free(p)) block(p, s === 5 ? man : {x: num(c.gmlx_scrim), y: num(c.gmly_scrim) + own.side * 70}, dir, 170, live.taken);
      return;
    }
    var age = root.performance.now() - live.at, line = num(c.gmlx_scrim);
    if (n === own.slot && s === 2) { // drift to the spot behind the line and wait there
      var ex = line - dir * 32, ey = num(c.gmly_scrim) + own.side * (own.slot === 2 || own.slot === own.te ? 100 : 80), far = Math.hypot(p.x - ex, p.y - ey); go(p, ex, ey, Math.min(0.85, Math.max(0.05, far / 60))); return; }
    if (n === own.slot && s === 3) { // go and get it
      var W = root.RBDefenseRework, at = W && W.predictPassArrival && W.predictPassArrival(b); if (at && Math.hypot(at.x - p.x, at.y - p.y) < 160) go(p, at.x, at.y, Math.min(1, Math.max(0.1, Math.hypot(at.x - p.x - num(p.hspeed) * 4, at.y - p.y - num(p.vspeed) * 4) / 14))); return; }
    if (n === own.slot || n === 1 || !free(p)) return;
    // The two linemen on that side let their man go and lead. The rest protect.
    if (num(p.gmlposition) === 5) { var near = own.side < 0 ? [3, 4] : [7, 6]; if (near.indexOf(n) >= 0 && age > 520 && [2, 3, 5].indexOf(s) >= 0) block(p, {x: Math.max(0, 1) * man.x, y: man.y}, dir, 190, live.taken); return; }
    if (n === 2 && s === 2) return; // the back stays in to protect
    if ([2, 3, 5].indexOf(s) >= 0) block(p, man, dir, s === 5 ? 110 : 150, live.taken);
  }
  var dive = root.gml_Script_s_check_dive, receive = root.gml_Script_s_receive_ball;
  function close27(p) { var b = ball(); return Math.hypot(p.x - b.x, p.y - b.y) < 34; }
  if (typeof dive === 'function') { root.gml_Script_s_check_dive = function (p) { try { if (live && p && p.gmloffense) { steer(p); if (live.own.kind === 'jet' && num(p.gmlinum) === live.own.slot && num(ball().gmlstate) === 19 && close27(p)) root.gml_Script_s_receive_ball(p, R.controller()); } } catch (e) { console.warn('[RL27] own play', e); live = null; } return dive.apply(this, arguments); }; if (R.layer) R.layer('s_check_dive', ID, dive); }
  // The quarterback holds the ball out until the man in motion gets there.
  if (typeof receive === 'function') { root.gml_Script_s_receive_ball = function (p) { try { if (!live) { var c = R.controller(); if (c && c.rl27Own && c.rl27Own.on) begin(c); } } catch (e) { console.warn('[RL27] own play', e); } if (live && live.own.kind === 'jet' && p && num(ball().gmlstate) === 19 && (num(p.gmlinum) !== live.own.slot || !close27(p)) && root.performance.now() - live.at < 2200) return; return receive.apply(this, arguments); }; if (R.layer) R.layer('s_receive_ball', ID, receive); }
  // Nobody on the other side has this on film: they are late to read it and slow to find the angle.
  R.modifiers('run.readDelay').add(ID, function (v, ctx) { return live && live.own.kind === 'jet' && ctx && ctx.player && !ctx.player.gmloffense ? Math.max(num(v), num(ctx.player.gmlposition) === 6 ? 14 : 34) : v; });
  R.modifiers('run.interceptShare').add(ID, function (v) { return live && live.own.kind === 'jet' ? num(v) * 0.5 : v; });
  // The CPU quarterback runs what you drew up.
  R.modifiers('cpu.careerPasser').add(ID, function (q) {
    cpu = q; var read = q.qbDecisionMatrix, safe = q.finalPassSafety, score = q.passReadScore;
    q.qbDecisionMatrix = function (qb, cont, elapsed) { var plan = read.apply(this, arguments); if (!plan || !live || live.own.kind !== 'screen' || !live.man) return plan; plan.hasCandidate = true; if (elapsed < 700) { plan.target = null; plan.deadline = Math.max(num(plan.deadline), elapsed + 200); } else { plan.target = live.man; plan.forced = true; } return plan; };
    q.finalPassSafety = function (qb, who) { var r = safe.apply(this, arguments); return live && live.own.kind === 'screen' && who === live.man && !r.safe ? {safe: true, nearest: r.nearest, front: r.front} : r; };
    q.passReadScore = function (r, cont) { var v = score.apply(this, arguments); if (!live || live.own.kind !== 'routes' || !r || !r.player) return v; return M.mine(r.player, cont) && !r.dangerous ? v + 40 : num(r.player.gmlinum) === 2 && !live.own.routes[2] ? v - 200 : v; };
    return q;
  });

  // ---- The play starts, the play ends --------------------------------------------------------
  function begin(c) {
    var b = ball(), g = c.rl27Own, s = b ? num(b.gmlstate) : -1;
    if (g && g.on && b && !b.gmlis_dead && [2, 3, 5, 19].indexOf(s) >= 0 && c.rbOffensePlan && c.rbOffensePlan.own) {
      g.on = false; g.left--; live = {own: c.rbOffensePlan.own, at: root.performance.now(), from: num(c.gmlx_scrim), ball: b, score: num(c.gmlteam_score[num(c.gmlhuman_team)]), dir: num(c.gmldrivedir) === -1 ? -1 : 1}; api.log.push('snap ' + live.own.kind);
      if (live.own.kind === 'jet') list(0x6c).forEach(function (p) { if (num(p.gmlinum) === 1 && p.gmlmy_route && root.path_exists(p.gmlmy_route)) { root.path_delete(p.gmlmy_route); p.gmlmy_route = -1; } // He is the ball carrier for this play and the back blocks for him. Only now: the roster is handed out by position before the snap.
        if (num(p.gmlinum) === 2 && live.own.slot !== 2) p.gmlposition = 4; if (num(p.gmlinum) === live.own.slot) p.gmlposition = 2;
        if (num(p.gmlinum) === live.own.slot) p.vspeed = live.own.side * 2.2; }); }
  }
  function step(c) {
    root.global.__rl27t = (root.global.__rl27t || 0) + 1; begin(c); var b = ball(), s = b ? num(b.gmlstate) : -1;
    if (live) { // yards are where the ball ends in your side's hands
      var h = b && b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0]; if (h && h.gmloffense && (s === 5 || s === 6) && num(h.gmlinum) !== 1) { live.x = num(h.x); if (!live.got) { live.got = num(h.gmlinum); api.log.push('ball to ' + live.got); } } if (s === 9) live.x = null, live.lost = 1;
      if (!b || b !== live.ball || b.gmlis_dead) { var yd = live.x == null || live.lost ? 0 : Math.round((live.x - live.from) * live.dir / 20), end = live.dir > 0 ? 2300 : 300, td = live.x != null && !live.lost && (live.x - end) * live.dir >= -4, o = state() && mine(state(), pos() || undefined); if (o) K.record(o, yd, td); api.log.push('end ' + yd + (td ? ' TD' : '')); live = null; try { if (!(root.global.rbCareerHS && root.global.rbCareerHS.stage === 'game')) C.save(C.state(C.master()), C.master()); } catch (_) {} }
    }
    draw();
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] own play', e); } return v; });

  // ---- The button -------------------------------------------------------------------------------
  var pill = null, was = '', touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function draw(force) {
    var i = info(), key = i ? i.o.name + i.g.left + i.g.on + touch : '', r; if (key === was && !force) return; was = key;
    if (!pill) { pill = doc.createElement('button'); pill.type = 'button'; pill.id = 'rl27-own'; pill.appendChild(doc.createElement('span')); pill.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); try { press(); } catch (x) { console.warn('[RL27] own play', x); } }); ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { pill.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }); }); doc.body.appendChild(pill); }
    if (!i) { pill.style.display = 'none'; return; }
    r = doc.getElementById('canvas').getBoundingClientRect(); var n = Math.max(7, Math.min(11, r.height * 0.02));
    pill.firstChild.textContent = i.g.on ? i.o.name + ' ✓' : i.o.name + ' ' + i.g.left + (touch ? '' : ' (H)'); pill.setAttribute('aria-label', (i.g.on ? 'Take back ' : 'Call ') + i.o.name + ', ' + i.g.left + ' left');
    pill.style.cssText = 'position:fixed;z-index:70;display:block;touch-action:none;user-select:none;-webkit-user-select:none;padding:9px 9px 4px;border:0;background:none;right:' + Math.max(2, root.innerWidth - r.right + 2) + 'px;bottom:' + (root.RL27Clear.bottom(14 * n, 2, 0) + n * 2.4 + 9) + 'px';
    pill.firstChild.style.cssText = 'display:block;padding:' + n * 0.7 + 'px ' + n * 0.9 + 'px;background:' + (i.g.on ? '#1f7a4c' : 'rgba(20,16,36,.86)') + ';border:2px solid ' + (i.g.on ? '#fff' : '#ffd86b') + ';color:#fff;font:400 ' + n + 'px RBUBoot,RBCOperator8,Arial,sans-serif;white-space:nowrap';
  }
  root.addEventListener('keydown', function (e) { if (e.code !== 'KeyH' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return; try { if (press()) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {} }, true);
  R.modifiers('match.step').add(ID + 'Pad', function (v, c) { try { var gp = c && D.gamepad && D.gamepad(); if (gp && root.gamepad_button_check_pressed(gp.gmlslot, 32771)) press(); } catch (_) {} return v; });
  root.setInterval(function () { if (was && !R.controller()) draw(); }, 500);

  // ---- The page: draw it up ------------------------------------------------------------------------
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, COLOR = {w1: '#ffd86b', w2: '#74e5bd', w3: '#8fc7ff', te: '#ff9ad5', rb: '#ffb35c'};
  // The picture uses the game's own formation and route code, so what you see is what lines up.
  function picture(o, p) {
    var F = root.RBOffenseRework, s = K.slots(p, p === 'WR' ? 9 : 0, 8, 10), own = K.plan(o, s, 300), W = 224, HH = 196, cont = {gmldrivedir: 1, gmlx_scrim: 1300, gmly_scrim: 300};
    var plan = {name: own.form, convertedWrSlot: 8, teSlot: 10, mid: 300, strongSide: own.side, wideSide: own.side, routes: own.routes, own: own, wrs: [s.w1, s.w2, s.w3]}, k = 0.58, X = function (x) { return Math.round((x - 1300) * k + 74); }, Y = function (y) { return Math.round((y - 300) * k + HH / 2); };
    if (own.kind === 'routes') F.separateRouteLanes(plan, cont); cont.rbOffensePlan = plan; var pts = F.formationPoints(plan, cont), out = '';
    for (var i = -1; i <= 6; i++) out += '<rect x="' + X(1300 + i * 100) + '" y="0" width="1" height="' + HH + '" fill="' + (i ? '#3b7a48' : '#ffe08a') + '"/>';
    function line(a, c, w, dash) { return '<polyline points="' + a.map(function (q) { return X(q[0]) + ',' + Y(q[1]); }).join(' ') + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 2) + '"' + (dash ? ' stroke-dasharray="4 3"' : '') + '/>'; }
    function man(q, c, big) { var z = big ? 9 : 7; return '<rect x="' + (X(q.x) - (z >> 1)) + '" y="' + (Y(q.y) - (z >> 1)) + '" width="' + z + '" height="' + z + '" fill="' + c + '" stroke="#10131c" stroke-width="1"/>'; }
    function head(a, c) { var q = a[a.length - 1]; return '<rect x="' + (X(q[0]) - 2) + '" y="' + (Y(q[1]) - 2) + '" width="5" height="5" fill="' + c + '"/>'; }
    ['w1', 'w2', 'w3', 'te', 'rb'].forEach(function (r) {
      var q = pts[s[r]], c = COLOR[r], path = null; if (own.kind === 'jet') { if (r === o.who) path = [[q.x, q.y], [1246, 300], [1262, 300 + own.side * 70], [1330, 300 + own.side * 118], [1440, 300 + own.side * 122]]; else path = [[q.x, q.y], [q.x + 36, q.y]]; }
      else if (own.routes[s[r]]) { var sign = q.y > 300 ? -1 : 1, raw = F.customRoutePoints({x: q.x, y: q.y, gmlinum: s[r]}, own.routes[s[r]], cont); path = raw && raw.map(function (v) { return [q.x + v[0], q.y + v[1] * sign]; }); if (path && own.kind === 'screen' && r === o.who) path.push([1420, path[path.length - 1][1]]); }
      if (path) out += line(path, c, r === o.who && own.kind !== 'routes' ? 3 : 2) + head(path, c);
    });
    for (i = 3; i <= 7; i++) out += man(pts[i], '#c9cfda'); out += man(pts[1], '#fff'); ['w1', 'w2', 'w3', 'te', 'rb'].forEach(function (r) { out += man(pts[s[r]], COLOR[r], K.role(p) === r); });
    return '<svg viewBox="0 0 ' + W + ' ' + HH + '" shape-rendering="crispEdges" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;overflow:hidden;background:#2c6438;' + root.RBC27UI.at(8, 35, W, HH) + '">' + out + '</svg>';
  }
  function back(x) { return x.setup ? H.button('RECRUITING', 366, 237, 104, 28, function () { H.open('hsHub'); }, 'j-tab') : ''; }
  H.page('ownPlay', function (x) {
    var tr = trust(x.s), p = x.pos, o = mine(x.s, p), out, mineRole = K.role(p);
    if (!K.unlocked(tr)) return {title: 'YOUR OWN PLAY', extra: B(8, 35, 464, 120) + T('THE COACH HAS TO TRUST YOU FIRST', 20, 46, 440, 18, 11, gold) + ui.para('Get coach trust to ' + K.TRUST + ' and he lets you draw up a play of your own: a jet sweep, a screen or your own route tree. You can call it twice a game.', 20, 72, 440, 3, 9) + T('COACH TRUST  ' + tr + ' / ' + K.TRUST, 20, 124, 200, 14, 9) + ui.bar(20, 141, 440, 6, Math.min(tr, K.TRUST), K.TRUST, gold) +
      B(8, 161, 464, 70) + T('HOW TO GET THERE', 20, 168, 300, 14, 9, gold) + ui.para(x.setup ? 'Play well and win. A big night is worth the most.' : 'Practice, study film, talk to the coach and play well on game day.', 20, 187, 440, 2, 8, muted), footer: back(x)};
    function set(k, list, v) { return function (by) { v(K.step(list, k(), by)); if (!x.preview) H.save(); H.refresh(); }; }
    function pick(label, text, y, turn, color, h) { h = h || 24; return B(238, y, 234, h) + (color ? B(238, y, 4, h, color) : '') + T(label, 247, y, 66, h, 7.5, muted) + H.button('<', 312, y + 2, 24, h - 4, function () { turn(-1); }, 'j-tab', false, {'aria-label': label + ' back'}) + T(text, 338, y, 106, h, 8.5, '#fff', 'center') + H.button('>', 446, y + 2, 24, h - 4, function () { turn(1); }, 'j-tab', false, {'aria-label': label + ' next'}); }
    out = picture(o, p);
    K.KINDS.forEach(function (k, i) { out += H.button(k[1], 238 + i * 79, 35, 76, 24, function () { o.kind = k[0]; mine(x.s, p); if (!x.preview) H.save(); H.refresh(); }, o.kind === k[0] ? 'j-selected' : 'j-tab'); });
    var names = K.names(x.s.lname || last()); out += pick('NAME', o.name, 62, set(function () { return o.name; }, names, function (v) { o.name = v; }));
    if (o.kind === 'routes') {
      out += pick('LINE UP', K.label(K.FORMS, o.form), 88, set(function () { return o.form; }, K.FORMS, function (v) { o.form = v; }));
      K.WHO.forEach(function (w, i) { var l = w[0] === 'rb' ? K.BACK : K.ROUTES; out += pick(w[0] === mineRole ? 'YOU' : w[1], K.label(l, o.routes[w[0]]), 114 + i * 23.5, set(function () { return o.routes[w[0]]; }, l, function (v) { o.routes[w[0]] = v; }), COLOR[w[0]], 22); });
    } else {
      out += pick('GOES TO', K.label(K.SIDES, o.side), 88, set(function () { return o.side; }, K.SIDES, function (v) { o.side = v; }));
      if (mineRole) out += B(238, 114, 234, 24) + B(238, 114, 4, 24, COLOR[mineRole]) + T('THE BALL GOES TO YOU', 247, 114, 220, 24, 8.5, '#fff'); else out += pick('BALL TO', K.label(K.WHO, o.who), 114, set(function () { return o.who; }, K.carriers(o.kind), function (v) { o.who = v; }), COLOR[o.who]);
      out += B(238, 142, 234, 89) + ui.para(o.kind === 'jet' ? p === 'QB' ? 'He comes across at the snap and takes the handoff at full speed. Then you steer him.' : 'You come across at the snap and take the handoff at full speed. Get around the corner.' : p === 'QB' ? 'Throw it short behind the line. Two linemen and your receivers are out in front.' : 'The quarterback throws it to you right away behind the line. Follow your blockers.', 247, 147, 216, 5, 8, '#fff', 12);
    }
    return {title: 'YOUR OWN PLAY', extra: out, footer: T(o.calls ? 'CALLED ' + o.calls + '   AVG ' + (o.yds / o.calls).toFixed(1) + '   TD ' + o.td : 'TAP IT BEFORE THE SNAP. TWICE A GAME.', 154, 237, 206, 28, 7, gold, 'center') + back(x)};
  });
  // High school has no practice week, so Friday nights are how the coach learns to trust you.
  var Sr = root.RBC27CareerSenior, week = Sr && Sr.week;
  if (week) Sr.week = function () { var r = week.apply(this, arguments), h = root.global && root.global.rbCareerHS; try { if (h && h.journey && r && r.game) { var T0 = root.RBC27CareerSocial, d; T0.trust(h); d = h.journey.social; if (d) d.hc = Math.max(0, Math.min(100, num(d.hc) + K.earned(r.game.g, r.game.win))); } } catch (e) { console.warn('[RL27] coach trust', e); } return r; };
  api.show = function (x) { return !!(api.enabled && x && K.can(x.pos)); };
  api.line = function (x) { var t = trust(x.s); return K.unlocked(t) ? mine(x.s, x.pos).name + '. Twice a game' : 'Needs coach trust ' + K.TRUST + '. You have ' + t; };
})(typeof window !== 'undefined' ? window : globalThis);
