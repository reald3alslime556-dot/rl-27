/*
 * RL 27: kick and punt returns.
 *
 * Career backs, receivers and corners field their team's kicks (they used to be
 * read out as text). In every offline game your returner can call a FAIR CATCH
 * while the ball is up, KNEEL in the end zone, muff one when he is crowded or
 * the ball is wet, and has a lead blocker to follow (blue arrow over him).
 *
 * Button on a phone, C on a keyboard, Y on a pad. The kicks themselves belong to
 * the base game (kickoff.js, punt.js); this decides when they are live in a
 * career and what the returner can do. Counted in c.rl27Detail (detailed stats).
 */
(function (root) {
  'use strict';
  var WHO = ['RB', 'WR', 'DB', 'S'], ID = 'rl27Returns';
  // How likely a kick bounces off him. hands 1-10, crowd: nearest tackler in field pixels.
  function muff(o) {
    var p = 0.012 + (o.wet ? 0.045 : 0) + (o.fair ? 0 : o.crowd < 45 ? 0.12 : o.crowd < 80 ? 0.055 : 0);
    return Math.max(0.004, Math.min(0.22, p * (1.65 - 0.11 * Math.max(1, Math.min(10, o.hands || 5)))));
  }
  // Where the drive starts: yards from your own goal line. Colleges bring a fair-caught kickoff out to the 25.
  // The return moves. mine/his: 1-10 bars, used: moves already spent on this return.
  function beat(kind, mine, his, used) { return Math.max(0.12, Math.min(0.9, (kind === 'spin' ? 0.66 + 0.04 * (mine.skill - his.skill) : 0.58 + 0.05 * (mine.strength - his.strength)) - 0.13 * used)); }
  // Does the punt get blocked? near: how far you are from the punter when he swings, null if you did not rush.
  function blockOdds(o) { return o.near != null ? o.near < 62 ? 0.78 : o.near < 100 ? 0.36 : 0.05 : o.rush ? 0.13 : 0.022; }
  function fairSpot(own, kickoff, level) { return kickoff && level === 'college' && own < 25 ? 25 : Math.max(1, Math.round(own)); }
  function add(line, yds, td) { line.ret = (line.ret || 0) + 1; line.retYds = (line.retYds || 0) + yds; line.retTd = (line.retTd || 0) + (td ? 1 : 0); line.retLong = Math.max(line.retLong || 0, yds); return line; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {WHO: WHO, muff: muff, fairSpot: fairSpot, add: add, beat: beat, blockOdds: blockOdds}; return; }
  var R = root.RBC27, D = root.RBDefense, C = root.RBC27Career, M = root.RBC27CareerMatchday, doc = root.document; if (!R || !D || !C || !M || root.RL27Returns) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 kick and punt returns', default: true, online: 'off'});
  var api = root.RL27Returns = {enabled: true, info: info, press: press, free: free, block: block, move: move, choose: choose, log: [], get live() { return kick; }, get lead() { return lead && lead.p; }}, kick = null, lead = null, asking = 0, spot = null;
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function word(p, t, c) { root.gml_Script_s_fieldtxt(p, p, t); list(0x72).forEach(function (q) { if (q.gmltxt === t) q.gmlcolour = c; }); }
  function on() { return !!(api.enabled && R.on(ID) && !R.online()); }
  function human(c) { return num(c.gmlhuman_team); }
  function level() { return root.RL27Turf && !(root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active()) ? root.RL27Turf.level() : 'nfl'; }
  function drill() { var S = root.RBC27CareerStart, m = R.master(); return !!(S && S.practice && S.practice()) || !!(m && m.gmlgamepractice); }

  // ---- Careers: the kick is played, not read out ------------------------------------------------
  function pos() { try { return M.position(); } catch (_) { return null; } }
  function mineMap(c) { // your own man on today's roster
    var l = c.gmlteam_roster && c.gmlteam_roster[human(c)], want = root.RBC27CareerSenior.positionId(pos()), i, q, n; if (l == null || l === -4) return null; n = root.ds_list_size(l);
    for (i = 0; i < n; i++) { q = root.ds_list_find_value(l, i); if (M.mine({gmldead: false, gmloffense: true, gmlpmap: q}, {gmlpossession: human(c), gmlhuman_team: human(c)}) && num(C.get(q, 'position')) === want) return q; }
    return null;
  }
  function fit(map) { try { return num(C.get(map, 'condition')) >= 0 && !(root.gml_Script_s_player_benched && root.gml_Script_s_player_benched(null, null, map)); } catch (_) { return true; } }
  function mine(c) { // a career returner is about to receive
    if (!on() || !c || WHO.indexOf(pos()) < 0 || drill() || c.gmlcollege_overtime || root.RL27OT7 && root.RL27OT7.live || root.RBC27ExhibitionSides && root.RBC27ExhibitionSides.watching && root.RBC27ExhibitionSides.watching()) return null;
    var map = mineMap(c); return map && fit(map) ? map : null;
  }
  function named(c, map) { var l = c.gmlteam_roster[human(c)], i, q; for (i = 0; i < root.ds_list_size(l); i++) { q = root.ds_list_find_value(l, i); if (q === map) C.set(q, 'kr', 1); else if (num(C.get(q, 'kr'))) C.set(q, 'kr', 0); } }
  function career() { return !!pos(); }
  function open() { return asking > 0 || !!(kick && kick.career && !kick.done); } // while true this one kick is live
  R.modifiers('gameplay.simSpecialTeams').add(ID, function (sim) { return open() ? false : sim; });
  R.modifiers('gameplay.simPossession').add(ID, function (sim) { return open() ? false : sim; });
  R.modifiers('gameplay.phase').add(ID, function (yes, ctx) { return open() && (ctx.key === 'offense' || ctx.key === 'punt_return') ? true : yes; });
  function wrap(name, make) {
    var prev = root[name], next, J = root.JSON_game; if (typeof prev !== 'function') return; next = root[name] = make(prev);
    [J && J.Scripts].concat(J && J.GMObjects || []).forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (o[k] === prev) o[k] = next; }); }); if (R.layer) R.layer(name.replace('gml_Script_', ''), ID, prev);
  }
  function playIt(prev) {
    return function (c) {
      var map = null; try { if (c && num(c.gmlpossession) !== human(c) && !asking) map = career() ? mine(c) : null; } catch (e) { console.warn('[RL27] returns', e); }
      if (!map) return prev.apply(this, arguments);
      try { named(c, map); } catch (e) { console.warn('[RL27] returns', e); }
      var m = R.master(), one = m.gmlqb_mode; asking++; m.gmlqb_mode = false; // the engine reads kicks out in its one-player mode
      try { var out = prev.apply(this, arguments); if (num(c.gmlstate) === 2 && num(c.gmldown) === 99) kick = {c: c, career: true}; return out; } finally { asking--; m.gmlqb_mode = one; }
    };
  }
  wrap('gml_Script_s_kick_off', playIt); wrap('gml_Script_s_punt', playIt);
  // A live defense reaches the punt through its own fourth-down call.
  if (typeof D.decideFourth === 'function') { var fourth = D.decideFourth; D.decideFourth = function (c) {
    var map = null; try { if (c && career() && !asking) map = mine(c); } catch (_) {} if (!map) return fourth.apply(this, arguments); named(c, map);
    var m = R.master(), one = m.gmlqb_mode; asking++; m.gmlqb_mode = false;
    try { var out = fourth.apply(this, arguments); if (num(c.gmldown) === 99 && c.rbLivePunt) kick = {c: c, career: true}; return out; } finally { asking--; m.gmlqb_mode = one; }
  }; if (R.layer) R.layer('RBDefense.decideFourth', ID, fourth); }
  // Once he has it he runs like any other carry of yours.
  function holding(p, c) { return !!(kick && kick.c === c && kick.man && kick.man === p && !p.gmldead && !kick.done); }
  ['control.localPlayer', 'control.manualMovement', 'control.receiver'].forEach(function (k) { R.modifiers(k).add(ID, function (v, ctx) { if (ctx && free(ctx.player)) return true; return kick && kick.career && ctx && holding(ctx.player, ctx.cont) ? kick.man.gmlpmap === kick.map : v; }); });

  // ---- The kick, from the boot to the whistle -----------------------------------------------------

  function dir(c) { var t = c.rbLivePunt; return t ? num(t.receiverDir) : num(c.gmldrivedir) || 1; }
  function own(c, x) { return dir(c) > 0 ? (x - 300) / 20 : (2300 - x) / 20; }
  function returner() { var t = kick.c.rbLivePunt; return t ? t.returner : list(0x6c).filter(function (p) { return num(p.gmlposition) === 14; })[0] || null; }
  function crowd(p) { return list(0x6d).reduce(function (d, q) { return q.gmldead ? d : Math.min(d, Math.hypot(q.x - p.x, q.y - p.y)); }, 999); }
  function wet() { var k = root.RL27Weather && root.RL27Weather.kind && root.RL27Weather.kind(); return /rain|snow|storm/i.test(String(k || '')); }
  function hands(p) { try { return num(root.gml_Script_s_get_attribute(p, p, p.gmlpmap, 'skill')) || 5; } catch (_) { return 5; } }
  function step(c) {
    if (spot && (spot.c !== c || num(c.gmlstate) === 1 && num(c.gmlpossession) === spot.side && num(c.gmldown) === 1)) { if (spot.c === c) c.gmlscrimmage = spot.at; spot = null; } // the engine places a lost kickoff wrong
    var b, s, h; if (kick && (kick.c !== c || num(c.gmldown) !== 99 && !(kick.b && num(c.gmlstate) === 2 && D.ball() === kick.b))) { finish(c); kick = null; lead = null; }
    if (!on() || num(c.gmldown) !== 99 || num(c.gmlstate) !== 2 || drill()) { if (kick && num(c.gmlstate) !== 2) { finish(c); kick = null; lead = null; } return draw(); }
    b = D.ball(); if (!b) return draw(); if (!kick) kick = {c: c, career: false}; if (kick.b !== b) { kick.b = b; kick.punt = !!c.rbLivePunt; kick.us = num(c.gmlkicking) === 3 ? num(c.gmlpossession) !== human(c) : num(c.gmlpossession) === human(c); }
    if (!kick.us) return draw(); s = num(b.gmlstate); if (s === 3 && num(b.gmlheight) > 2) kick.air = true;
    h = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0];
    if (kick.air && !kick.got && s === 5 && h && h.gmloffense) caught(c, b, h);
    else if (kick.loose && s === 5 && h && h.gmloffense) { kick.loose = false; if (c.rbLivePunt) c.rbLivePunt.ballCarrier = h; kick.man = h; }
    else if (kick.loose && kick.blocked && (s === 10 || h && !h.gmloffense)) { kick.loose = false; kick.over = true; api.log.push('turnover'); root.gml_Script_s_set_ball_down(b, b); if (c.alarm && !(num(c.alarm[0]) > 0)) c.alarm[0] = 40; } // he fell on his own blocked punt: your ball right there
    else if (kick.loose && (s === 10 || h && !h.gmloffense)) { kick.loose = false; kick.lost = kick.over = true; api.log.push('lost'); if (c.alarm) c.alarm[0] = 36; if (!kick.punt) spot = {c: c, side: 1 - human(c), at: Math.max(-49, Math.min(49, 50 - Math.round(own(c, num(b.x)))))}; } // they fell on it
    if (kick.lost) { b.gmlstate = 10; b.gmlis_dead = true; b.gmlvelocity = 0; }
    if (kick.man && !kick.muffed && kick.from != null && own(c, kick.from) <= 0) { // the kick took him in there: down before he gets out is a touchback, not a safety
      if (s === 5 && h === kick.man && own(c, num(b.x)) > 0.6) kick.out = true; if (s === 12 && !kick.out) { b.gmlstate = s = 20; kick.fair = kick.over = true; api.log.push('touchback'); }
    }
    if (kick.man && !kick.over) { kick.x = h === kick.man ? num(b.x) : kick.x; if (s === 6) { kick.over = true; kick.td = true; } else if ([4, 8, 20].indexOf(s) >= 0) kick.over = true; }
    draw();
  }
  function caught(c, b, p) {
    kick.got = true; kick.man = p; kick.map = p.gmlpmap; kick.from = kick.x = num(b.x); var o = own(c, num(b.x)), near = crowd(p), hit = kick.muffed = Math.random() < (api.force || muff({fair: kick.fair, crowd: near, wet: wet(), hands: hands(p)}));
    if (hit) { // it is on the ground and anybody can have it
      var t = root.g_pBuiltIn.get_current_time(); b.gmlholder = -4; b.gmlstate = 13; b.gmlfumble_time = t; b.gmldropped_time = t; b.gmlheight = 14; b.gmlzvel = 1.6; b.gmlvelocity = 1.6 + Math.random(); b.gmldirec = Math.random() * 360; b.gmlbouncecount = 0; kick.loose = true; kick.fair = false;
      word(p, 'MUFFED!', 0x3a50ff); api.log.push('muff'); return;
    }
    if (kick.fair) { api.log.push('fair'); kick.over = true; down(c, b, fairSpot(o, !kick.punt, level()), o); return; }
    lead = pickLead(p); kick.used = 0; api.log.push('return');
  }
  function down(c, b, at, was) { root.gml_Script_s_set_ball_down(b, b); if (at !== Math.round(was)) b.gmlxdead = dir(c) > 0 ? 300 + at * 20 : 2300 - at * 20; if (c.alarm && !(num(c.alarm[0]) > 0)) c.alarm[0] = 40; }
  function finish(c) {
    if (!kick || kick.done) return; kick.done = true; if (!kick.man || !kick.us || kick.muffed || !kick.over || kick.fair) return;
    var yds = Math.max(0, Math.round((num(kick.x) - kick.from) * dir2() / 20)); kick.yds = yds; api.last = {yds: yds, td: !!kick.td, punt: kick.punt}; if (kick.career && kick.man.gmlpmap === kick.map) add(c.rl27Detail || (c.rl27Detail = {}), yds, kick.td);
  }
  function dir2() { return kick.way || 1; }

  // ---- The lead blocker -------------------------------------------------------------------------------
  function pickLead(p) { kick.way = dir(kick.c); var way = kick.way, best = null, score = 1e9; list(0x6c).forEach(function (q) { if (q === p || q.gmldead) return; var ahead = (q.x - p.x) * way, d = Math.hypot(q.x - p.x, q.y - p.y) + (ahead < 0 ? 260 : 0); if (d < score) { score = d; best = q; } }); return best ? {p: best, run: p, hit: null} : null; }
  function steer(q) {
    var p = lead.run, way = kick.way, front = {x: p.x + way * 62, y: p.y}, foe = null, near = 150, x, y, d; if (p.gmldead || q.gmldead) { lead = null; return; }
    list(0x6d).forEach(function (o) { if (o.gmldead || (o.x - p.x) * way < -10) return; var v = Math.hypot(o.x - front.x, o.y - front.y); if (v < near) { near = v; foe = o; } });
    if (foe) { x = foe.x - way * 4; y = foe.y; } else { x = front.x; y = front.y; } d = Math.hypot(x - q.x, y - q.y);
    q.gmljdir = root.point_direction(q.x, q.y, x, y); q.gmljforce = foe ? 1.12 : Math.max(0.2, Math.min(1.12, d / 34));
  }
  wrap('gml_Script_s_get_destination', function (prev) { return function (p) { var out = prev.apply(this, arguments); try { if (lead && lead.p === p && kick && !kick.over) steer(p); } catch (e) { console.warn('[RL27] lead blocker', e); lead = null; } return out; }; });
  var art = null, object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent;
  function arrow() { if (art != null) return art; var k = doc.createElement('canvas'), g; k.width = 18; k.height = 12; g = k.getContext('2d'); [[0, '#0a1420', 0], [2, '#5fd0ff', 2]].forEach(function (l) { g.fillStyle = l[1]; for (var i = 0; i < 5 - l[2] / 2; i++) g.fillRect(l[0] + i * 2, l[0] + i * 2, 18 - 2 * (l[0] + i * 2), 2); }); art = root.sprite_add(k.toDataURL('image/png'), 1, false, false, 9, 12); return art; }
  if (typeof inner === 'function') object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) { var out = inner.apply(this, arguments); try { if (lead && lead.p === p && kick && !kick.over && num(kick.c.gmlstate) === 2 && !p.gmldead) root.draw_sprite_ext(p, arrow(), 0, Math.round(p.x), Math.round(p.y - 46 - Math.round(Math.sin(root.performance.now() / 160)) * 2), 1, 1, 0, 16777215, 1); } catch (e) { console.warn('[RL27] lead blocker', e); lead = null; } return out; };

  // ---- SPIN and STIFF ARM, with the ball in your hands on a return -----------------------------------------
  var act = null, lastMove = 0, pads = null, padKey = '', INK = {spin: '#6a2f86', stiff: '#97301f'};
  function clock() { return root.performance.now(); }
  function bars(p) { function a(k) { try { return num(root.gml_Script_s_get_attribute(p, p, p.gmlpmap, k)) || 5; } catch (_) { return 5; } } return {skill: a('skill'), strength: a('strength')}; }
  function carry() { // you have it on a live return. RL27Carry has these moves on every carry now
    if (root.RL27Carry && root.RL27Carry.enabled) return null; var c = kick && kick.c, b = kick && kick.b, p; if (!on() || !kick || !kick.us || kick.over || !kick.man || num(c.gmlstate) !== 2 || num(b && b.gmlstate) !== 5 || b.gmlis_dead) return null; p = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0]; if (p !== kick.man || p.gmldead || num(p.gmlanim) === 4) return null; return kick.career && p.gmlpmap !== kick.map ? null : p;
  }
  function move(kind) { var p = carry(); if (!p || clock() - lastMove < 1250) return false; lastMove = clock(); act = {kind: kind, p: p, until: clock() + (kind === 'spin' ? 430 : 470), met: [], hit: 0}; if (root.RL27Moves && root.RL27Moves.pose) root.RL27Moves.pose(p, kind); api.log.push(kind); return true; }
  // He reaches you in the middle of a move: beat him or go down.
  function meet(p) {
    var me = act && act.p, q = p && p !== me ? p : null; if (!me || clock() > act.until || me.gmldead) return false; if (!q && p === me) { q = me.gmltackling && me.gmltackling !== -4 ? root.GetWithArray(me.gmltackling.id || me.gmltackling)[0] : null; } if (!q || q.gmloffense || q.gmldead) return false;
    if (q !== p && p !== me || Math.hypot(num(q.x) - num(me.x), num(q.y) - num(me.y)) > 30) return false; var old = act.met.filter(function (m) { return m.q === q; })[0]; if (old) return old.won;
    var won = Math.random() < beat(act.kind, bars(me), bars(q), num(kick.used)); act.met.push({q: q, won: won}); kick.used = num(kick.used) + 1; if (!won) { act.until = 0; return false; }
    me.gmltackling = q.gmltackling = -4; me.gmltacklecount = q.gmltacklecount = 0; if (act.kind === 'stiff') { root.gml_Script_s_set_anim(q, me, 4); word(me, 'STIFF ARM!', 0x30b8ff); } else { q.rl27Lost = clock() + 620; q.rl27At = [num(q.x), num(q.y)]; word(me, 'SPUN HIM!', 0x30b8ff); } api.log.push(act.kind + '-win'); return true;
  }
  wrap('gml_Script_s_check_tackling', function (prev) { return function (p) { try { if (p && p.rl27Lost && clock() < p.rl27Lost) { p.x = p.rl27At[0]; p.y = p.rl27At[1]; p.hspeed = p.vspeed = 0; p.gmltackling = -4; return; } if (act && meet(p)) return; } catch (e) { console.warn('[RL27] return move', e); act = null; } return prev.apply(this, arguments); }; });

  // ---- Punts: set up the return or go after it ---------------------------------------------------------------------
  function tx() { var c = kick && kick.c || R.controller(); return c && c.rbLivePunt || null; }
  function setting() { var t = tx(); return on() && t && t.phase === 'presnap' && t.receivingTeam === human(R.controller()) && !drill() ? t : null; }
  function choose(kind) { // before the snap, as often as you like
    var t = setting(), c = R.controller(), me, q, x, y; if (!t || (t.rl27Rush ? 'rush' : 'return') === kind) return false; t.rl27Rush = kind === 'rush'; if (!(kick && kick.career)) { draw2(true); return true; }
    me = t.rl27Me || t.returner; q = t.rl27Swap || t.returnPlayers.slice(0, 6).sort(function (a, b) { return Math.abs(num(b.y) - t.hashY) - Math.abs(num(a.y) - t.hashY); })[0]; if (!me || !q) return false; t.rl27Me = me; t.rl27Swap = q; x = num(me.x); y = num(me.y); me.x = num(q.x); me.y = num(q.y); q.x = x; q.y = y; var role = me.rbPuntRole; me.rbPuntRole = q.rbPuntRole; q.rbPuntRole = role; t.returner = kind === 'rush' ? q : me; draw2(true); return true;
  }
  // Yours to run at the punter, and after a loose ball.
  function free(p) { var t = p && kick && kick.career && kick.c && kick.c.rbLivePunt; if (!t || !t.rl27Rush || t.rl27Me !== p || p.gmldead) return false; if (['snap', 'hold'].indexOf(t.phase) >= 0) return true; return !!(kick.blocked && kick.loose); }
  function block(c, t) { // the punter is swinging. Returns true when it is blocked.
    if (!on() || !kick || t.receivingTeam !== human(c) || t.humanKick || api.noblock) return false; var me = t.rl27Rush && kick.career ? t.rl27Me : null, p = t.punter, b = t.ball, d = me ? Math.hypot(num(me.x) - num(p.x), num(me.y) - num(p.y)) : null; if (!(Math.random() < (api.forceBlock ? 1 : blockOdds({near: d, rush: t.rl27Rush})))) return false;
    var g = root.g_pBuiltIn.get_current_time(); b.gmlholder = -4; b.gmlstate = 13; b.gmlfumble_time = g; b.gmldropped_time = g; b.x = num(p.x) + t.kickerDir * 14; b.y = num(p.y); b.gmlheight = 12; b.gmlzvel = 1.5; b.gmlvelocity = 1.25; b.gmldirec = t.kickerDir > 0 ? 180 + (Math.random() * 60 - 30) : Math.random() * 60 - 30; b.gmlbouncecount = 0; b.gmlis_dead = false; kick.loose = kick.blocked = kick.air = kick.got = true; kick.from = num(b.x); kick.x = kick.from; kick.way = t.receiverDir; kick.used = 0; if (me) kick.map = me.gmlpmap; word(me && d < 100 ? me : p, 'BLOCKED!', 0x30b8ff); api.log.push('block'); return true;
  }
  function pill2(id, text, ink) { var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('data-ret', id); b.textContent = text; b.rl27Ink = ink; ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (k === 'pointerdown') try { if (id === 'spin' || id === 'stiff') move(id); else choose(id); } catch (x) { console.warn('[RL27] return button', x); } }, {passive: false}); }); return b; }
  function draw2(force) {
    var t = setting(), p = !t && carry(), hot = clock() - lastMove >= 1250, key = t ? 'set' + !!t.rl27Rush : p && touch ? 'go' + hot : ''; if (key === padKey && !force) return; padKey = key; if (!pads) { pads = doc.createElement('div'); pads.id = 'rl27-retpad'; pads.setAttribute('role', 'group'); doc.body.appendChild(pads); } pads.innerHTML = ''; if (!key) { pads.style.display = 'none'; return; }
    var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222); function dress(b, w, bg, ink) { b.style.cssText = 'width:' + w * u + 'px;height:' + 20 * u + 'px;padding:0;border:' + Math.max(1, 1.2 * u) + 'px solid ' + (ink || '#fff') + ';background:' + bg + ';color:#fff;font:400 ' + 6.2 * u + 'px RBUBoot,RBCOperator8,monospace;cursor:pointer;touch-action:none;user-select:none;-webkit-user-select:none'; pads.appendChild(b); }
    if (t) { pads.setAttribute('aria-label', 'Punt plan'); pads.style.cssText = 'position:fixed;z-index:70;display:flex;gap:' + 5 * u + 'px;left:50%;transform:translateX(-50%);top:' + (r.top + 26 * u) + 'px'; dress(pill2('return', 'SET UP A RETURN'), 104, t.rl27Rush ? 'rgba(20,22,44,.85)' : '#1d5a46', t.rl27Rush ? '#8a86a8' : '#fff'); dress(pill2('rush', 'GO FOR THE BLOCK'), 104, t.rl27Rush ? '#97301f' : 'rgba(20,22,44,.85)', t.rl27Rush ? '#fff' : '#8a86a8'); return; }
    pads.setAttribute('aria-label', 'Return moves'); pads.style.cssText = 'position:fixed;z-index:70;display:flex;flex-direction:row;gap:' + 5 * u + 'px;opacity:' + (hot ? 1 : 0.45) + ';right:' + (Math.max(0, root.innerWidth - r.right) + 4 * u) + 'px;bottom:' + root.RL27Clear.bottom(97 * u, 4 * u, 5 * u) + 'px'; dress(pill2('spin', 'SPIN'), 46, INK.spin); dress(pill2('stiff', 'STIFF ARM'), 46, INK.stiff); [].forEach.call(pads.children, function (b) { b.style.fontSize = 5.2 * u + 'px'; });
  }
  R.modifiers('match.step').add(ID + 'Moves', function (v, c) { try { if (c) { draw2(); if (act && clock() > act.until + 50) act = null; var gp = kick && D.gamepad && D.gamepad(); if (gp && carry()) { if (root.gamepad_button_check_pressed(gp.gmlslot, 32771)) move('spin'); if (root.gamepad_button_check_pressed(gp.gmlslot, 32770)) move('stiff'); } } } catch (e) { console.warn('[RL27] return moves', e); act = null; } return v; });
  root.addEventListener('keydown', function (e) { if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return; var k = {KeyR: 'spin', KeyF: 'stiff'}[e.code]; if (k && carry() && move(k)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  root.setInterval(function () { if (padKey && !R.controller()) { padKey = ''; if (pads) pads.style.display = 'none'; } }, 500);

  // ---- FAIR CATCH and KNEEL -----------------------------------------------------------------------------
  function info() {
    if (!kick || !kick.us || kick.over || !on() || num(kick.c.gmlstate) !== 2 || num(kick.c.gmldown) !== 99) return ''; var b = kick.b, s = num(b && b.gmlstate);
    if (s === 3 && kick.air && !kick.got && !num(b.gmlbouncecount)) return kick.fair ? 'waved' : 'fair';
    try { if (kick.man && s === 5 && !kick.punt && root.gml_Script_s_can_touchback(kick.man, kick.man)) return 'kneel'; } catch (_) {} return '';
  }
  function press() {
    var k = info(), p; if (k === 'fair') { kick.fair = true; p = returner(); if (p) word(p, 'FAIR CATCH', 0xffffff); draw(true); return true; }
    if (k === 'kneel') { kick.over = true; kick.fair = true; api.log.push('kneel'); var b = kick.b; b.gmlstate = 20; b.gmlxdead = Math.round(b.x); b.gmlydead = Math.round(b.y); kick.c.gmly_down = b.y; if (kick.c.alarm) kick.c.alarm[0] = 40; draw(true); return true; }
    return false;
  }
  var pill = null, was = '', touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function draw(force) {
    var k = info(), key = k + touch, r, n; if (key === was && !force) return; was = key;
    if (!pill) { pill = doc.createElement('button'); pill.type = 'button'; pill.id = 'rl27-return'; pill.appendChild(doc.createElement('span')); pill.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); try { press(); } catch (x) { console.warn('[RL27] fair catch', x); } }); ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (t) { pill.addEventListener(t, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); }, {passive: false}); }); doc.body.appendChild(pill); }
    if (k !== 'fair' && k !== 'kneel') { pill.style.display = 'none'; return; }
    r = doc.getElementById('canvas').getBoundingClientRect(); n = Math.max(7, Math.min(11, r.height * 0.02)); pill.firstChild.textContent = (k === 'fair' ? 'FAIR CATCH' : 'KNEEL') + (touch ? '' : ' (C)'); pill.setAttribute('aria-label', k === 'fair' ? 'Call a fair catch' : 'Kneel for a touchback');
    pill.style.cssText = 'position:fixed;z-index:70;display:block;touch-action:none;user-select:none;-webkit-user-select:none;padding:9px;border:0;background:none;right:' + Math.max(2, root.innerWidth - r.right + 2) + 'px;bottom:' + root.RL27Clear.bottom(14 * n, 2, 0) + 'px'; pill.firstChild.style.cssText = 'display:block;padding:' + n * 0.8 + 'px ' + n + 'px;border:1px solid #fff;border-radius:' + n * 0.4 + 'px;background:rgba(12,20,34,.78);color:#fff;font:400 ' + n + 'px RBUBoot,RBCOperator8,Arial,sans-serif;white-space:nowrap';
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] returns', e); kick = null; lead = null; } return v; });
  root.addEventListener('keydown', function (e) { if (e.code !== 'KeyC' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return; try { if (press()) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {} }, true);
  R.modifiers('match.step').add(ID + 'Pad', function (v, c) { try { var gp = c && kick && D.gamepad && D.gamepad(); if (gp && root.gamepad_button_check_pressed(gp.gmlslot, 32772)) press(); } catch (_) {} return v; });
  root.setInterval(function () { if (was && !R.controller()) { kick = null; lead = null; draw(); } }, 500);
})(typeof window !== 'undefined' ? window : globalThis);
