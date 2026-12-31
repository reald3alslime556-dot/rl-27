/*
 * RL 27 OT7 on the field: turns a normal game into 7-on-7.
 *
 *  - Seven a side: four offensive linemen and all four defensive linemen come
 *    off after every lineup. The center only snaps it.
 *  - No kicks. Every drive starts on the other team's 40; first downs at the
 *    25 and the 10, four downs each. A turnover also starts on the 40.
 *  - Pass only: nobody crosses the line before the throw, and the passer has
 *    four seconds or it is a sack (loss of down, no yards lost).
 *  - One hand on the ball carrier brings him down.
 *  - After a touchdown: a pass from the 5 for one or from the 10 for two.
 *  - Overtime: trade drives from the 10.
 * Nothing here runs unless api.begin() was called for this match.
 * rl27-ot7.js owns the league, the menus and starting and ending games.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, K = root.RL27OT7Core, ID = 'rl27Ot7', doc = root.document;
  if (!R || !D || !K || root.RL27OT7Field) return;
  var LIMIT = 4 * 60, OFF = {4: 1, 5: 1, 6: 1, 7: 1}, game = null;
  var api = root.RL27OT7Field = {LIMIT: LIMIT, begin: begin, end: end, on: on, get game() { return game; }};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function begin(o) { game = Object.assign({fresh: true, steps: 0, tried: null, sacks: 0}, o); quiet(true); }
  function end() { game = null; quiet(false); chip(null); }
  function on(c) { if (!game || R.online()) return false; c = c || R.controller(); return !!(c && c.gmlteam_score); }
  // Hits, knocked-off helmets and the pregame show belong to tackle football.
  var was = null;
  function quiet(yes) {
    var list = ['RL27Hits', 'RL27Pregame', 'RL27Line'];
    if (yes && !was) { was = {}; list.forEach(function (n) { if (root[n]) { was[n] = root[n].enabled; root[n].enabled = false; } }); }
    else if (!yes && was) { list.forEach(function (n) { if (root[n] && n in was) root[n].enabled = was[n]; }); was = null; }
  }
  // Wrap an engine script that already has an owner, and tell the registry.
  function wrap(name, make) {
    var key = 'gml_Script_' + name, prev = root[key]; if (typeof prev !== 'function') { console.warn('[RL27] OT7: no ' + name); return; }
    var next = make(prev); root[key] = next;
    try { var i = root.JSON_game.ScriptNames.indexOf(key); if (i >= 0 && root.JSON_game.Scripts[i] === prev) root.JSON_game.Scripts[i] = next; } catch (_) {}
    if (R.layer) R.layer(name, ID, prev);
  }
  function each(asset, fn) { var l = root.GetWithArray(root.YYASSET_REF(asset)) || {}; Object.keys(l).forEach(function (k) { if (l[k]) fn(l[k]); }); }

  // ---- Where drives start --------------------------------------------------
  function place(c) { c.gmldown = 1; c.gmlscrimmage = c.gmlcollege_overtime ? 40 : K.START; c.gmlyards = K.toGo(c.gmlscrimmage); }
  wrap('s_change_possession', function (native) { return function (inst, other) {
    var out = native.apply(this, arguments), c = R.controller();
    if (on(c)) { game.fresh = true; game.tried = null; place(c); }
    return out;
  }; });
  wrap('s_college_overtime_setup_new_possesion', function (native) { return function (c) {
    var out = native.apply(this, arguments); if (on(c) && num(c.gmlcollege_overtime_round) < 3) { game.fresh = true; place(c); } return out;
  }; });
  wrap('s_college_overtime_offer_kick', function (native) { return function () { return on() ? false : native.apply(this, arguments); }; });
  wrap('s_go_for_it_or_not', function (native) { return function (c) { if (!on()) return native.apply(this, arguments); c.gmlcomm_stage = 24; }; });
  var kick = D.resolveOpponentKickDecision;
  D.resolveOpponentKickDecision = function (c) { if (!on(c)) return kick.apply(this, arguments); if (num(c.gmldown) === 4) c.gmlgoforit = true; return false; };

  // ---- The words between plays, and what replaces the kicks ------------------
  function say(c, text, stage, wait) {
    root.instance_destroy(c, root.YYASSET_REF(0x71));
    c.gmlcomm_txt = text; c.gmlcomm_stage = stage; c.gmlcomm_proceed = false; c.gmltap_msg = ''; c.gmllast_stage = stage;
    if (c.alarm) c.alarm[1] = c.gmlskip_half ? 1 : wait || 70;
  }
  function ball40(c) { return name(c, num(c.gmlpossession)) + (game.street ? game.street.word : ' ball on the 40.'); }
  function name(c, side) { return String(c.gmlteam_name && c.gmlteam_name[side] || 'OFFENSE'); }
  R.modifiers('commentary.before').add(ID, function (handled, ctx) {
    var c = ctx.cont; if (handled || !on(c) || num(c.gmlstate) !== 1) return handled; if (game.one) return game.one.talk(c);
    var stage = num(c.gmlcomm_stage), side = num(c.gmlpossession);
    fixTry(c); unsim(); if (stage === 4) sims(c);
    if (stage === 1 || stage >= 25 && stage <= 29) {
      if (c.gmlcollege_overtime) return handled;
      if (root.gml_Script_s_is_quarter_over(c, ctx.other)) { root.gml_Script_s_update_commentary(c, ctx.other); return true; }
      root.gml_Script_s_change_possession(c, ctx.other);
      say(c, ball40(c), 2, 50); return true;
    }
    if ((stage === 2 || stage === 3) && game.fresh) place(c);
    else if (stage === 2 && num(c.gmldown) === 1 && !c.gmlcollege_overtime) c.gmlyards = K.toGo(num(c.gmlscrimmage)); // the next mark, not ten yards
    if (stage === 4) game.fresh = false; // a play is being told in words: from here the ball stays where they caught it
    if (stage >= 5 && stage <= 7) { // a punt or a field goal anywhere else
      if (Math.random() < 0.35 + (side === num(c.gmlhuman_team) ? 0 : 0.12 * lift())) { c.gmlcomm_gain = 50 - num(c.gmlscrimmage); c.gmlcomm_stage = 9; return handled; }
      root.gml_Script_s_change_possession(c, ctx.other);
      if (c.gmlcollege_overtime) return handled;
      say(c, 'Turnover on downs.', 2); return true;
    }
    if (stage === 10) { // the try, never a kick
      pickTry(c, c.gmlcollege_overtime && num(c.gmlcollege_overtime_round) >= 2 ? 2 : null);
      say(c, name(c, side) + (game.tried === 2 ? ' go for two from the 10.' : ' go for one from the 5.'), 16); return true;
    }
    return handled;
  });

  // ---- Extra points -----------------------------------------------------------------
  function pickTry(c, n) {
    var side = num(c.gmlpossession), behind = num(c.gmlteam_score[1 - side]) - num(c.gmlteam_score[side]);
    game.tried = n || (behind === 2 || behind === 8 || behind === 5 || behind === 1 && num(c.gmlquarter) === 4 || Math.random() < 0.2 ? 2 : 1);
    game.base = num(c.gmlteam_score[side]); game.side = side;
  }
  // The engine pays two for any scrimmage try. From the 5 it is worth one.
  function fixTry(c) {
    if (game.tried !== 1 || game.side == null || num(c.gmlteam_score[game.side]) !== game.base + 2) return;
    c.gmlteam_score[game.side] = game.base + 1; game.tried = null;
  }
  [['btn_response_1pt', 1], ['btn_response_2pt', 2]].forEach(function (b) { wrap(b[0], function (native) { return function (inst, other) {
    var c = R.controller(); if (!on(c) || num(c.gmldown) !== 6) return native.apply(this, arguments);
    root.gml_Script_s_msg_clear(inst, other); pickTry(c, b[1]); root.gml_Script_s_set_up_play(c, c, true);
  }; }); });
  // No "kick it or keep going?" questions.
  R.modifiers('message.choiceHandled').add(ID, function (handled, ctx) {
    if (handled || !on()) return handled; var fg = root.JSON_game.ScriptNames.indexOf('gml_Script_btn_response_fg_yes') + 100000, punt = root.JSON_game.ScriptNames.indexOf('gml_Script_btn_response_punt_yes') + 100000;
    return [ctx.left, ctx.right].some(function (v) { return Number(v) === fg || Number(v) === punt; }) ? true : handled;
  });

  R.modifiers('gameplay.kickoffPrompt').add(ID, function (ask) { return on() ? false : ask; }); // no KICK OFF button

  // ---- The lineup --------------------------------------------------------------------
  R.modifiers('gameplay.beforeSnap').add(ID, function (handled, ctx) {
    var c = ctx.cont; if (handled || !on(c)) return handled; if (game.one) { game.one.place(c); game.fresh = false; return handled; }
    var down = num(c.gmldown); fixTry(c);
    if (down >= 1 && down <= 4) {
      if (game.fresh) { place(c); game.fresh = false; }
      else {
        if (num(c.gmlscrimmage) < K.START && !c.gmlcollege_overtime) { c.gmlyards = num(c.gmlyards) - (K.START - num(c.gmlscrimmage)); c.gmlscrimmage = K.START; }
        if (down === 1) c.gmlyards = K.toGo(num(c.gmlscrimmage));
      }
    }
    return handled;
  });
  wrap('s_set_up_play', function (native) { return function (c, other, force) {
    if (!on(c)) return native.apply(this, arguments); if (game.one) { game.one.place(c); try { return native.call(this, c, other, true); } finally { lineup(c); game.one.lineup(c, each); } }
    var back = !game.begun && root.RL27OT7.resume(c); game.begun = true;
    if (back) { // a game you left: same score, clock, ball and down
      c.gmlpossession = 1 - back.side; root.gml_Script_s_change_possession(c, other); c.gmldown = back.down; c.gmlscrimmage = back.spot; c.gmlyards = back.yards; game.fresh = back.fresh; c.gmlstate = 1; say(c, 'Back to where you left off. ' + name(c, back.side) + ' ball.', 2, 70); return;
    }
    var six = num(c.gmldown) === 6 && !num(c.gmlkicking) && game.tried, out;
    if (num(c.gmldown) === 99) { root.gml_Script_s_change_possession(c, other); c.gmlstate = 1; say(c, ball40(c), 2, 40); return; }
    if (six) { c.gmldown = 2; c.gmlyards = game.tried === 2 ? 10 : 5; c.gmlscrimmage = 50 - c.gmlyards; } // the engine has its own spot for a try
    try { out = native.call(this, c, other, true); } finally { if (six) c.gmldown = 6; }
    lineup(c); if (game.street) game.street.lineup(c, each); return out;
  }; });
  // Backyard: one lineman stays to rush, you if it is you.
  function keepRush(p) { if (num(p.gmlposition) !== 6) return false; var g = root.RL27OT7.run && root.RL27OT7.run.guest, C = root.RBC27Career; if (g && g.position === 'DL') { var own = p.gmlpmap && C.exists(p.gmlpmap) && C.get(p.gmlpmap, 'rb_career_hs') === 1; if (num(R.controller().gmlpossession) !== num(R.controller().gmlhuman_team)) return own; } return num(p.gmlinum) === 1; }
  function lineup(c) {
    if (num(c.gmlstate) !== 2) return;
    each(0x6c, function (p) { if (p.gmloffense && OFF[num(p.gmlinum)]) root.instance_destroy(c, p.id); });
    each(0x6d, function (p) { if (!p.gmloffense && num(p.gmlinum) >= 1 && num(p.gmlinum) <= 4 && !(game.street && keepRush(p))) root.instance_destroy(c, p.id); });
    root.instance_destroy(c, root.YYASSET_REF(0x7c)); // the kick button
    game.steps = 0; game.thrown = false; game.down = false;
  }

  // ---- While the ball is live -----------------------------------------------------------
  function holder(c, b) { try { return b.gmlholder && b.gmlholder !== -4 ? root.yyInst(c, c, b.gmlholder) : null; } catch (_) { return null; } }
  R.modifiers('match.step').add(ID, function () {
    var c = R.controller(); if (!on(c)) { chip(null); return; } unsim();
    if (game.one && game.one.net) { chip(null); return; } // online: nothing here referees
    if (!game.one) fixTry(c);
    var b = D.ball && D.ball(); if (num(c.gmlstate) !== 2 || !b) { chip(null); return; }
    var st = num(b.gmlstate), h = holder(c, b), dir = num(c.gmldrivedir, 1) === -1 ? -1 : 1, line = num(c.gmlx_scrim);
    if (st === 3) game.thrown = true; if (st === 2 || st === 3) shadow(c);
    if (st === 0) { chip(LIMIT); return; }
    var qb = h && h.gmloffense && num(h.gmlposition) === 1;
    if (game.street) { chip(null); game.steps++; return; } // the backyard has its own count (rl27-yard.js)
    if (game.thrown || !qb || game.down) { chip(null); return; }
    // Coverage only: the rush stays on its side, the passer on his.
    each(0x6d, function (p) { if (!p.gmloffense && (p.x - line) * dir < 10) p.x = line + dir * 10; });
    if ((h.x - line) * dir > -10) h.x = line - dir * 10;
    game.steps++; chip(LIMIT - game.steps);
    if (game.steps >= LIMIT) { game.down = true; game.sacks++; chip(null); b.x = line - dir * 2; root.gml_Script_s_set_ball_down(b, b); }
  });
  // ---- How hard it is ------------------------------------------------------------------------
  // Everybody out there is an elite player with no pads and no rush to worry about, so the other
  // side plays above your Difficulty setting, more as the season goes on. Your own team is untouched.
  var LIFT = {street: 0.35, regular: 1, conf: 1.2, group: 1.3, semi: 1.45, final: 1.6, pro: 1.2};
  function lift() { return game ? api.lift == null ? LIFT[game.stage] || 0.8 : api.lift : 0; }
  function theirs(p, c) { c = c || R.controller(); return !!(p && c && (num(c.gmlpossession) === num(c.gmlhuman_team)) !== !!p.gmloffense); }
  api.LIFT = LIFT; api.ours = 0; api.theirs = 0.5; // off-field drives, measured: they score on 57 of 100 (it was 0 while every catch went back to the 40)
  var Real = root.RBC27Realism, plain = Real && Real.level, hard = D.difficultyLevel;
  if (plain) Real.level = function (c) { var v = plain.apply(this, arguments); return v == null || !on(c) ? v : Math.min(4, v + lift()); };
  if (typeof hard === 'function') D.difficultyLevel = function (c) { var v = hard.apply(this, arguments); return on(c) && Real && plain && plain(c) == null ? Math.min(4, num(v, 2) + Math.round(lift())) : v; };
  R.modifiers('ratings.matchSetup').add(ID, function (v, ctx) { var p = ctx && ctx.player; if (on(ctx && ctx.cont) && p && !p.gmloffense && theirs(p, ctx.cont) && Number.isFinite(Number(p.gmlmy_accel))) p.gmlmy_accel = Number(p.gmlmy_accel) * (1 + 0.07 * lift()); return v; });
  R.modifiers('catch.reach').add(ID, function (v, ctx) { var p = ctx && ctx.player; return on() && p && !p.gmloffense && theirs(p) ? Number(v) * (1 + 0.22 * lift()) : v; });
  // Coverage: their closest men lean toward where the receiver is going. A push of a few inches a step, so it still looks like running.
  function shadow(c) {
    var k = (api.pull == null ? 0.045 : api.pull) * lift(); if (!(k > 0) || num(c.gmlpossession) !== num(c.gmlhuman_team)) return; var taken = {}, men = [];
    each(0x6d, function (d) { if (!d.gmloffense && !d.gmldead) men.push(d); });
    each(0x6c, function (o) {
      if (!o.gmloffense || o.gmldead || num(o.gmlinum) < 8) return; var x = num(o.x) + num(o.hspeed) * 14, y = num(o.y) + num(o.vspeed) * 14, best = null, far = 150;
      men.forEach(function (d) { var q = Math.hypot(d.x - x, d.y - y); if (!taken[d.id] && q < far) { far = q; best = d; } }); if (!best || far < 12) return;
      taken[best.id] = 1; best.hspeed = num(best.hspeed) + (x - best.x) / far * k; best.vspeed = num(best.vspeed) + (y - best.y) / far * k;
    });
  }
  // Off-field drives. Untouched, the other side scores on half; yours, in a defender's career, already does on 2 in 3.
  var held = null;
  function sims(c) {
    var side = num(c.gmlpossession), mine = side === num(c.gmlhuman_team), a = c.gmlteam_offense; if (!a || held) return; held = {c: c, side: side, v: a[side]};
    a[side] = num(a[side]) + (mine ? api.ours : api.theirs * lift());
  }
  function unsim() { if (held) { held.c.gmlteam_offense[held.side] = held.v; held = null; } }
  R.modifiers('tackle.strength').add(ID, function (v) { return on() ? Number(v) * (game.street ? 1.7 : 12) : v; });

  // Four small lights at the top of the screen: the passer's four seconds.
  var el = null, shown = '';
  function chip(left) {
    var key = left == null ? '' : String(Math.ceil(left / 60)); if (key === shown) return; shown = key;
    if (!key) { if (el) el.style.display = 'none'; return; }
    var canvas = doc.getElementById('canvas'), r = canvas && canvas.getBoundingClientRect(); if (!r || !r.width) return;
    if (!el) { el = doc.createElement('div'); el.id = 'rl27-ot7-clock'; el.setAttribute('aria-hidden', 'true'); doc.body.appendChild(el); }
    var u = r.width / 480, n = Number(key), out = '';
    for (var i = 0; i < 4; i++) out += '<i style="width:' + 8 * u + 'px;height:' + 5 * u + 'px;background:' + (i < n ? n === 1 ? '#ff4b3a' : '#c6ff00' : '#2a2d33') + '"></i>';
    el.innerHTML = out;
    el.style.cssText = 'position:fixed;pointer-events:none;z-index:60;display:flex;gap:' + 2 * u + 'px;padding:' + 2 * u + 'px;background:#0a0b0e;top:' + (r.top + 4 * u) + 'px;left:' + (r.left + 240 * u - 21 * u) + 'px';
  }
})(typeof window !== 'undefined' ? window : globalThis);
