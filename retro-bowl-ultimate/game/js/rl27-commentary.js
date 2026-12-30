/*
 * RL 27 commentary: reads the match and shows a line that fits it.
 *
 * The words live in rl27-commentary-core.js. This file only watches and draws;
 * it never changes a score, the clock, a stat or a save.
 *
 * Two moments, both in the game's own commentary bubble:
 *   - Between plays the compiled s_update_commentary picks a stock sentence
 *     (controller comm_txt). When something worth saying happened, that text
 *     is replaced. gameplay/cpu-brain owns the script, so this is a layer.
 *   - On live plays nothing is written on the field: the recorded booth
 *     (rl27-voice.js) speaks instead. The caption code stays, switched off.
 *
 * Owns (RBC27.hook): s_draw_commentary, s_check_record (the record book is
 * updated silently by the stock game; this reports live yardage records).
 * Load last, after gameplay/cpu-brain. Offline only.
 * Silent in practice, drills, camp and spring games: see api.practice.
 * Switch off: RL27Commentary.enabled = false in the console.
 */
(function (root) {
  'use strict';
  if (!root || !root.RBC27 || !root.RL27CommentaryCore || root.RL27Commentary) return;
  var R = root.RBC27, K = root.RL27CommentaryCore;
  var ID = 'rl27Commentary', OWNER = 'rl27/commentary';
  var CAPTION_MS = 3200, MARGIN = 28;
  // Native numbers. STAGE: controller comm_stage. BALL: ball state.
  var STAGE = {POSSESSION: 2, ATTACK: 3, FIELDGOAL2: 7, TURNOVER: 8, TOUCHDOWN: 9, PAT1: 10, PAT2: 11, QUARTER_A: 12, TWO: 15, TWO2: 16, SHORT: 23};
  var BALL = {DOWN: 4, HELD: 5, TOUCHDOWN: 6, INCOMPLETE: 7, INTERCEPTED: 9, SACKED: 11, SAFETY: 12, FG_GOOD: 14, FG_BAD: 15};
  var ACTION = 2; // controller state while a play is live
  var LIVE_RECORDS = ['ui_LongPassingPlay', 'ui_LongPassTD', 'ui_LongRushingPlay', 'ui_LongRushTD',
    'ui_LongFG', 'ui_LongKickReturn', 'ui_LongPassAir'];

  R.feature({id: ID, area: 'gameday', name: 'RL 27 commentary', default: true, online: 'off'});
  var api = root.RL27Commentary = {enabled: true, captions: false, last: '', log: []};

  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function exists(map) { try { return map != null && map !== -4 && !!root.ds_exists(map, 1); } catch (_) { return false; } }
  function get(map, key) { return root.ds_map_find_value(map, key); }
  // Practice, drills, camp and the spring game: no booth, no touchdown show and
  // no dances. The career forgets its session just before the last whistle, so
  // a match that began as practice stays one until it is gone.
  var practices = new WeakSet();
  api.practice = function (c) {
    c = c || R.controller();
    var m = R.master(), start = root.RBC27CareerStart;
    if (m && num(m.gmlgamepractice, 0) || !R.online() && start && start.practice && start.practice()) {
      if (c) practices.add(c);
      return true;
    }
    return !!c && practices.has(c);
  };
  function on(c) {
    return api.enabled && R.on(ID) && !!c && !!c.gmlteam_score && !!R.master() && !api.practice(c);
  }
  function warn(where, e) { try { console.warn('[RL27] ' + where + ' failed', e); } catch (_) {} }

  // ---- The match in front of us ------------------------------------------
  var s = null;
  function session(c) {
    if (s && s.c === c) return s;
    s = {c: c, game: game(c), opened: false, plays: {}, tally: new Map(), caption: null, pending: '',
      score: points(c), lead: null, scorer: null, driveKey: '', finaled: false, misses: [0, 0]};
    s.say = K.announcer(Math.random, function (text) {
      return root.gml_Script_string_hd_width(c, c, text) <= root.display_get_gui_width() - MARGIN;
    });
    api.log = [];
    if (root.RL27Voice) root.RL27Voice.prepare(event('open', 0, null));
    return s;
  }
  function points(c) { return [num(c.gmlteam_score[0], 0), num(c.gmlteam_score[1], 0)]; }
  function name(c, side) { return String(c.gmlteam_name && c.gmlteam_name[side] || ''); }
  // The name the booth says out loud: the nickname in the NFL (clubs are
  // team ids from 900000), the school in college. High schools share names
  // with colleges, so none of theirs are said.
  function spoken(c, side) {
    var L = root.RL27OT7; if (L && L.run && !L.run.one) return name(c, side); // OT7 and the All-American Game borrow a high school game
    try { var hs = root.RBC27HighSchools; if (hs && hs.active && hs.active()) return ''; } catch (_) {}
    try {
      var id = num(get(R.master().gmlteam[side], 'uid'), -1) - 900000;
      if (id >= 0) return String(root.RBC27Franchise.club(id).mascot || '');
    } catch (_) {}
    return name(c, side);
  }
  function seconds(c) { return num(c.gmlminutes, 0) * 60 + num(c.gmlseconds, 0); }
  function late(c) { return num(c.gmlquarter, 1) === 4 && seconds(c) <= K.LATE; }
  function possession(c) { return num(c.gmlpossession, 0) ? 1 : 0; }

  function competition(m, cid) {
    try {
      var comp = root.gml_Script_s_get_competition(m, m, cid);
      return comp && comp !== -4 ? String(root.yyInst(m, m, comp).gmlname || '') : '';
    } catch (_) { return ''; }
  }
  // Your own copy of a bowl or playoff game has no category or competition until
  // it is over; the master schedule always does. Returns the one that knows.
  api.fixture = function (m, f) {
    if (!exists(f) || get(f, 'cat')) return f;
    try {
      var full = root.gml_Script_s_get_player_schedule_fixture_by_week(m, m, num(get(f, 'week'), -1));
      if (exists(full) && num(get(full, 'home_team'), -1) === num(get(f, 'home_team'), -2) && num(get(full, 'away_team'), -1) === num(get(f, 'away_team'), -2)) return full;
    } catch (e) { warn('schedule', e); }
    return f;
  };
  // Rivalry, bowl or title game? Exhibition has no fixture, only two schools.
  function game(c) {
    var out = {kind: '', name: ''};
    try {
      var m = R.master(), teams = m.gmlteam || [], a = teams[0], b = teams[1];
      if (!exists(a) || !exists(b)) return out;
      var ua = num(get(a, 'uid'), -1), ub = num(get(b, 'uid'), -2);
      var info = {rivalry: ''}, hs = root.RBC27HighSchools;
      if (!(hs && hs.active && hs.active())) {
        info.rivalry = root.RBC27Rivalries && root.RBC27Rivalries.name(ua, ub) ||
          num(get(a, 'rival'), -3) === ub || num(get(b, 'rival'), -3) === ua;
      }
      if (!root.global.gmlexhibition) {
        var f = api.fixture(m, root.gml_Script_s_get_human_fixture_next(m, m));
        if (exists(f)) {
          var fa = num(get(f, 'away_team'), -4), fh = num(get(f, 'home_team'), -4);
          if ((fa === ua && fh === ub) || (fa === ub && fh === ua)) {
            info.cat = get(f, 'cat'); info.mid = get(f, 'mid'); info.cid = num(get(f, 'cid'), 0);
            info.name = competition(m, get(f, 'cid'));
          }
        }
      }
      out = K.gameKind(info);
      // stage: what the recorded booth calls it (rl27-voice.js). NFL and high
      // school games have no college fixture, so their own schedules are asked.
      var L = root.RL27League, h = root.global.rbCareerHS, cat = String(info.cat || '').toLowerCase();
      if (!root.global.gmlexhibition && ua >= 900000 && ub >= 900000 && L && root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active()) {
        var wk = num(L.week, 0);
        out = wk >= 22 ? {kind: 'title', name: 'Super Bowl', stage: 'super'} : wk === 21 ? {kind: 'semi', name: 'Conference Championship', stage: 'semi'} : wk >= 19 ? {kind: 'playoff', name: 'NFL Playoffs', stage: 'playoff'} : {kind: '', name: ''};
      } else if (h && h.stage === 'game') {
        var hf = h.schedule && h.schedule[(h.week || 1) - 1], po = String(hf && hf.playoff || '');
        if (po) out = /TITLE/i.test(po) ? {kind: 'title', name: 'State Championship', stage: 'state'} : {kind: 'playoff', name: 'State Playoffs', stage: 'playoff'};
      } else if (out.kind === 'title') out.stage = cat === 'cc' ? 'conf' : 'natl';
      else if (/^(semi|playoff|bowl)$/.test(out.kind)) out.stage = out.kind;
      // All-star games and 7-on-7 have their own calls. Any other borrowed match (1-on-1s, legends, mascots) is just a game.
      var seven = root.RL27OT7 && root.RL27OT7.run;
      if (seven) out = seven.one ? {kind: '', name: ''} : seven.stage === 'allstar' ? {kind: '', name: 'All-American Game', stage: 'allstar'} : seven.art && seven.art.name && /pro bowl/i.test(seven.art.name) ? {kind: '', name: 'Pro Bowl', stage: 'probowl'} : seven.plain ? {kind: '', name: ''} : {kind: '', name: 'OT7', stage: 'ot7', bowl: seven.stage === 'final' ? 'final' : ''};
      if (out.stage && info.name && !seven) out.bowl = (/^(rose|sugar|orange|cotton|fiesta|peach) bowl/i.exec(info.name) || ['', ''])[1].toLowerCase();
    } catch (e) { warn('match context', e); }
    return out;
  }

  api.game = function () { var c = R.controller(); return c ? game(c) : null; }; // for checking a fixture from the console

  api.spoken = function (side) { var c = R.controller(); return c ? spoken(c, side) : ''; };

  // ---- Players -------------------------------------------------------------
  function player(map) {
    if (!exists(map)) return null;
    var last = get(map, 'lname');
    if (last == null || last === '') return null;
    var first = String(get(map, 'fname') || '');
    var mine = get(map, 'rb_career') != null || num(get(map, 'rb_career_hs'), 0) === 1;
    // Your created player gets the full name, everyone else the last name.
    return {map: map, mine: mine, name: mine && first ? first + ' ' + last : String(last)};
  }
  function holder(c, ball) {
    try { return player(root.yyInst(c, c, ball.gmlholder).gmlpmap); } catch (_) { return null; }
  }

  // Is your created player the one throwing?
  function myPass(c, off) {
    try {
      var C = root.RBC27Career, m = R.master();
      return !!(C && C.playerSeason(m) && (C.state(m).position || 'QB') === 'QB' && num(c.gmlplayerteamindex, -1) === off);
    } catch (_) { return false; }
  }

  // ---- Building an event ---------------------------------------------------
  function event(type, side, who, extra) {
    var c = s.c, p = points(c), margin = p[side] - p[1 - side];
    return Object.assign({type: type, kind: s.game.kind, game: s.game.name, stage: s.game.stage || '', bowl: s.game.bowl || '', side: side,
      team: name(c, side), other: name(c, 1 - side), spoken: spoken(c, side), spokenOther: spoken(c, 1 - side), player: who ? who.name : '', mine: !!(who && who.mine),
      late: late(c), clock: K.clock(seconds(c)), margin: margin, close: Math.abs(margin) <= 8,
      score: p[side] + '-' + p[1 - side]}, extra);
  }
  function touchdown(side, who, yards, before) {
    var count = 0;
    if (who) { count = (s.tally.get(who.map) || 0) + 1; s.tally.set(who.map, count); }
    s.scorer = {side: side, who: who, late: late(s.c) || num(s.c.gmlquarter, 1) > 4};
    // number is the yardage for a long score, else how many he has.
    var e = event('td', side, who, {swing: K.swing(before[side], before[1 - side], 6), count: count, walkoff: walkoff(s.c, side, 6),
      yards: yards, number: count > 1 ? count : yards >= 40 ? yards : ''});
    // The graphics (rl27-touchdown.js). A live score posts after the celebration.
    if (root.RL27Touchdown && !s.c.gmlskip_half) root.RL27Touchdown.play(Object.assign({pending: points(s.c)[side] === before[side] ? 6 : 0, map: who && who.map}, e));
    return e;
  }
  function speak(e) {
    var text = s.say(e);
    if (text) { api.last = text; api.log.push({type: e.type, text: text}); }
    // The booth has its own recorded calls, so it can speak when no text shows.
    if (root.RL27Voice && !s.c.gmlskip_half) root.RL27Voice.say(e);
    return text;
  }
  // Off: the booth says it, and words over the field get in the way of the play.
  // RL27Commentary.captions = true in the console brings the written line back.
  function caption(text, ms) { if (text && api.captions) s.caption = {text: text, until: Date.now() + (ms || CAPTION_MS)}; }
  // Something to shout about in the middle of a play: 'hit' (rl27-hits.js, the
  // man who threw it) or 'great' (rl27-catches.js, the receiver; how: one, toe, jump).
  var said = {};
  api.moment = function (type, p, how) {
    var c = R.controller(), t = Date.now(); if (!on(c) || said[type] && t - said[type] < 7000) return;
    session(c); said[type] = t; if (type === 'great') { s.plays.great = true; s.greats = num(s.greats, 0) + 1; }
    var off = possession(c), side = p && !p.gmloffense ? 1 - off : off; speak(event(type, side, p ? player(p.gmlpmap) : null, {how: how || ''}));
  };
  // Runs (rl27-runcall.js): 'move', a man beaten, and 'mark', a yard line on a breakaway.
  api.call = function (type, side, p, extra) { var c = R.controller(); if (on(c)) { session(c); speak(event(type, side, p ? player(p.gmlpmap) : null, extra)); } };
  // Does a score by this side end the game right now? Time is (as good as) out, or overtime and the other team has had the ball.
  function walkoff(c, side, pts) {
    var p = points(c), q = num(c.gmlquarter, 1); if (!(p[side] <= p[1 - side] && p[side] + pts > p[1 - side])) return false;
    if (q === 4 && !c.gmlcollege_overtime) return seconds(c) <= 4;
    if (q < 5 && !c.gmlcollege_overtime || num(c.gmlcollege_overtime_round, 0) > 1) return false;
    try { return !!root.gml_Script_s_both_teams_had_possession(c, c); } catch (_) { return false; }
  }
  // A free rusher is on top of the quarterback.
  function rushed(p) {
    var list = root.GetWithArray(root.YYASSET_REF(0x6d)) || [];
    return Object.keys(list).some(function (k) { var d = list[k]; return d && !d.gmldead && !(d.gmltackling && d.gmltackling !== -4) && Math.hypot(num(d.x, 0) - num(p.x, 0), num(d.y, 0) - num(p.y, 0)) < 55; });
  }
  // A long one with a defender all over him.
  function contested(p) {
    var list = root.GetWithArray(root.YYASSET_REF(0x6d)) || [];
    return Object.keys(list).some(function (k) { var d = list[k]; return d && !d.gmldead && Math.hypot(num(d.x, 0) - num(p.x, 0), num(d.y, 0) - num(p.y, 0)) < 20; });
  }
  // An X-Factor just got hot (rl27-xfactor.js).
  api.star = function (star, p) {
    var c = R.controller();
    if (!on(c)) return;
    session(c);
    var off = possession(c), who = {name: star.last, mine: false};
    caption(speak(event('zone', !p || p.gmloffense ? off : 1 - off, who, {number: star.ability.zone})));
  };
  // The ordinary calls: the snap, a handoff, the throw and the catch.
  function routine(c, ball, st, off) {
    var q = s.plays, down = num(c.gmldown, 1), e = null, h = null;
    if (!(down >= 1 && down <= 4 || down === 6) || num(c.gmlkicking, 0)) return;
    try { h = root.yyInst(c, c, ball.gmlholder); } catch (_) {}
    var who = h && h.gmlpmap ? player(h.gmlpmap) : null, qb = !!h && (num(h.gmlposition, 0) === 1 || !!h.gmlqb_rushing); // a quarterback who takes off is relabelled a back
    if (!q.since && st >= 1) q.since = Date.now();
    if (!q.snap && [1, 2, 5, 19].indexOf(st) >= 0) { q.snap = true; if (st !== 5) e = event('snap', off, qb ? who : null); }
    else if (st === 3 && !q.thrown) { q.thrown = true; speak(event('throw', off, null)); return; }
    else if (st === BALL.HELD && !q.held && h && h.gmloffense) {
      q.held = true; q.who = who;
      var yards = (num(ball.x, 0) - num(c.gmlx_scrim, 0)) * (num(c.gmldrivedir, 1) === -1 ? -1 : 1) / 20;
      q.at = q.thrown ? yards : 0;
      if (q.great) return; if (q.thrown && yards >= 28 && !s.greats && contested(h)) { api.moment('great', h); return; } // the big words are for the big ones
      if (qb && !q.thrown) { speak(event('scramble', off, who, {how: rushed(h) ? 'hot' : Date.now() - q.since > 2600 ? 'late' : ''})); return; }
      e = q.thrown ? event('catch', off, who, {down: down, yards: Math.round(yards), first: down <= 4 && yards >= num(c.gmlyards, 99)}) :
        event('run', off, who);
    }
    // Loose in the open field.
    else if (st === BALL.HELD && q.held && !q.loose && h && h.gmloffense && !ball.gmlis_dead && down !== 6 &&
      (num(ball.x, 0) - num(c.gmlx_scrim, 0)) * (num(c.gmldrivedir, 1) === -1 ? -1 : 1) / 20 - num(q.at, 0) >= (q.thrown ? 14 : 17)) { q.loose = true; speak(event('loose', off, who, {how: qb ? 'qb' : ''})); return; }
    if (e) caption(speak(e), e.type === 'snap' ? 1100 : 1800);
  }

  // ---- TV graphics for the plays that are not scores (rl27-touchdown.js, flash) ----
  function big(text, side, who, lines) { if (root.RL27Touchdown && root.RL27Touchdown.flash && !s.c.gmlskip_half) root.RL27Touchdown.flash({text: text, side: side, map: who && who.map, player: who ? who.name : '', mine: !!(who && who.mine), lines: lines}); }
  function yardsFrom(c, ball) { return Math.round((num(ball.x, 0) - num(c.gmlx_scrim, 0)) * (num(c.gmldrivedir, 1) === -1 ? -1 : 1) / 20); }
  function loss(c, ball) { var n = -yardsFrom(c, ball); return n >= 1 ? 'LOSS OF ' + n : 'DOWN AT THE LINE'; }
  function spot(c, ball) { var y = Math.round((num(ball.x, 1300) - 300) / 20); y = Math.max(1, Math.min(50, y > 50 ? 100 - y : y)); return y + ' YARD LINE'; }
  function nearest(ball) { // the defender who got there
    var best = null, d = 1e9, list = root.GetWithArray(root.YYASSET_REF(0x6d)) || [];
    Object.keys(list).forEach(function (k) { var p = list[k], n = p && Math.hypot(num(p.x, 0) - num(ball.x, 0), num(p.y, 0) - num(ball.y, 0)); if (p && n < d) { d = n; best = p; } });
    return best && d < 60 ? player(best.gmlpmap) : null;
  }
  // A run of 20 or a catch of 25 that ended short of the goal line.
  function gain(c, ball, off) {
    var q = s.plays, n = yardsFrom(c, ball), pass = !!q.thrown, down = num(c.gmldown, 1); if (!q.held || !q.who || q[BALL.INTERCEPTED] || n < (pass ? 25 : 20) || num(c.gmlkicking, 0) || !(down >= 1 && down <= 4)) return;
    big(pass ? 'BIG CATCH' : 'BIG RUN', off, q.who, [n + ' YARDS' + (n >= num(c.gmlyards, 99) ? '  /  FIRST DOWN' : '')]);
  }

  // Remember who last put the winning side ahead, for the final whistle.
  function trackLead() {
    var p = points(s.c), old = s.score;
    if (p[0] === old[0] && p[1] === old[1]) return;
    var was = Math.sign(old[0] - old[1]), now = Math.sign(p[0] - p[1]);
    var side = p[0] > old[0] ? 0 : 1, gain = p[side] - old[side];
    var td = s.scorer && s.scorer.side === side && gain >= 6 ? s.scorer : null;
    if (now !== was) s.lead = now === 0 ? null :
      {side: now > 0 ? 0 : 1, who: td && td.who, late: late(s.c) || num(s.c.gmlquarter, 1) > 4};
    s.scorer = null;
    s.score = p;
  }

  // ---- Live plays ------------------------------------------------------------
  function watchPlay(c) {
    var ball = root.RBDefense && root.RBDefense.ball && root.RBDefense.ball();
    if (!ball) return;
    var st = num(ball.gmlstate, -1), key = num(c.gmlplaystart_time, 0);
    if (!s.opened) { s.opened = true; caption(speak(event('open', 0, null))); }
    if (s.plays.key !== key) s.plays = {key: key};
    if (st <= 2) s.plays.from = num(ball.x, 0); // where the snap was
    if (st === BALL.HELD) s.misses[possession(c)] = 0; // a catch or a run ends the cold streak
    var two = num(c.gmldown, 1) === 6, kick = num(c.gmlkicking, 0);
    if (two && !s.plays.two && !kick) { s.plays.two = true; speak(event('two', possession(c), null)); }
    if (!two) routine(c, ball, st, possession(c));
    if (two && !kick) { twoPoint(c, ball, st); return; }
    if (s.plays[st]) return; // said it (a replay shows the same state again)
    var off = possession(c), text = '', who;
    if (st === BALL.TOUCHDOWN) {
      who = holder(c, ball);
      var side = off;
      try { if (!root.yyInst(c, c, ball.gmlholder).gmloffense) side = 1 - off; } catch (_) {}
      text = speak(touchdown(side, who, num(c.gmldist_td, 0), points(c)));
    } else if (st === BALL.INCOMPLETE) {
      s.misses[off]++;
      // 20 field pixels make a yard.
      text = speak(event('inc', 1 - off, null, {down: num(c.gmldown, 1), streak: s.misses[off], mine: myPass(c, off),
        yards: s.plays.from == null ? 0 : Math.round(Math.abs(num(ball.x, 0) - s.plays.from) / 20)}));
    } else if (st === BALL.INTERCEPTED) { who = holder(c, ball); text = speak(event('int', 1 - off, who)); big('INTERCEPTION', 1 - off, who, ['PICKED OFF AT THE ' + spot(c, ball)]); }
    else if (st === BALL.SACKED) { who = nearest(ball); text = speak(event('sack', 1 - off, null)); big('SACK', 1 - off, who, [loss(c, ball)]); }
    else if (st === BALL.DOWN) { gain(c, ball, off); s.plays[st] = true; return; }
    else if (st === BALL.SAFETY) text = speak(event('safety', 1 - off, null));
    else if (st === BALL.FG_GOOD && num(c.gmlkicking, 0) === 1) {
      var p = points(c);
      text = speak(event('fg', off, null, {swing: K.swing(p[off], p[1 - off], 3), walkoff: walkoff(c, off, 3), number: num(c.gmlkick_dist, 0) || ''}));
    } else if (st === BALL.FG_BAD && num(c.gmlkicking, 0) === 1) text = speak(event('miss', off, null));
    else if (kick === 2 && st === BALL.FG_GOOD) text = speak(extra(c, off, 'xp', 1));
    else if (kick === 2 && st === BALL.FG_BAD) text = speak(event('xpmiss', off, null));
    else return;
    s.plays[st] = true;
    caption(text);
  }

  // The points after a touchdown. pts: 1 or 2, not on the board yet.
  function extra(c, side, type, pts, before) {
    var p = before || points(c); return event(type, side, null, {swing: K.swing(p[side], p[1 - side], pts), walkoff: false});
  }
  // One play for two: in, or not.
  function twoPoint(c, ball, st) {
    if (s.plays.twoDone) return; var off = possession(c), h = null; try { h = root.yyInst(c, c, ball.gmlholder); } catch (_) {}
    if (st === BALL.TOUCHDOWN && (!h || h.gmloffense)) speak(extra(c, off, 'twogood', 2));
    else if ([BALL.DOWN, BALL.INCOMPLETE, 8, BALL.INTERCEPTED, 10, BALL.SACKED].indexOf(st) >= 0) speak(event('twono', off, null));
    else return;
    s.plays.twoDone = true;
  }

  // The same bubble and lettering as the stock commentary, on the top sideline:
  // under the snap hint, clear of the players, the banner and the scorebug.
  function drawCaption(c, other) {
    var x = root.display_get_gui_width() * 0.5, y = root.display_get_gui_height() * 0.25;
    root.draw_set_font(root.global.gmlfnt_small_flex);
    root.draw_set_halign(1); root.draw_set_valign(1); root.draw_set_alpha(1);
    var half = root.gml_Script_string_hd_width(c, other, s.caption.text) * 0.5 + 8;
    root.draw_sprite_ext(c, root.YYASSET_REF(0x0100017e), 0, x - half, y - 8, half / 16 * 2, 1.1, 0, 0, 0.8);
    root.draw_set_colour(16777215);
    root.gml_Script_draw_hd_text(c, other, x, y, s.caption.text);
  }

  R.hook('s_draw_commentary', OWNER, function (previous) {
    return function (c, other) {
      var result = previous.apply(this, arguments);
      if (!on(c)) {
        // Practice: the stock TOUCHDOWN banner goes too, or it would stand in for ours.
        var ball = api.practice(c) && root.RL27Touchdown && root.RBDefense && root.RBDefense.ball && root.RBDefense.ball();
        if (ball && num(ball.gmlstate, -1) === BALL.TOUCHDOWN) root.RL27Touchdown.hideStock();
        return result;
      }
      try {
        session(c); trackLead();
        if (num(c.gmlstate, 0) === ACTION) {
          watchPlay(c);
          if (s.caption && Date.now() < s.caption.until) drawCaption(c, other);
        } else s.caption = null;
      } catch (e) { warn('caption', e); }
      return result;
    };
  });

  // The final whistle, once per match.
  function final() {
    var p = points(s.c), side = p[0] >= p[1] ? 0 : 1;
    if (s.finaled || p[0] === p[1]) return '';
    s.finaled = true;
    var win = s.lead && s.lead.side === side && s.lead.late ? s.lead : null;
    return speak(event('final', side, win && win.who, {winner: !!win}));
  }
  // Overtime can end without the 'Game over' stage, so listen for that too.
  if (R.matchEnd) R.matchEnd.listen(OWNER, {before: function (ctx) {
    try { if (on(ctx.inst)) { session(ctx.inst); trackLead(); final(); } } catch (e) { warn('final', e); }
  }});

  // ---- Between plays -----------------------------------------------------------
  function afterUpdate(c, before, stage) {
    var last = num(c.gmllast_stage, -1), off = possession(c), now = points(c), text = '';
    if (stage === STAGE.TOUCHDOWN && now[off] - before[off] === 6) {
      // A simulated score shows the TOUCHDOWN banner; the line follows it.
      s.pending = speak(touchdown(off, null, 0, before));
      return;
    }
    if (c.gmlskip_half) return;
    if (last === STAGE.PAT1 && s.pending) { text = s.pending; s.pending = ''; }
    else if (last === STAGE.FIELDGOAL2) {
      if (now[off] - before[off] === 3) text = speak(event('fg', off, null, {swing: K.swing(before[off], before[1 - off], 3)}));
      else text = speak(event('miss', off, null));
    } else if (last === STAGE.TURNOVER) {
      // The stock line already names the play. Match it to the event, and
      // leave ordinary tackles alone.
      var stock = String(c.gmlcomm_txt || '');
      var type = /intercept/i.test(stock) ? 'int' : /fumble/i.test(stock) ? 'fumble' : /sack/i.test(stock) ? 'sack' : '';
      // Possession may have changed hands inside the script.
      if (type) text = speak(event(type, 1 - before.off, /\[/.test(stock) ? player(c.gmlcomm_defender) : null));
    } else if (last === STAGE.SHORT) {
      // A narrated play that came up short: gmlrunorpass 2 is a pass.
      if (num(c.gmlrunorpass, 0) === 2) {
        s.misses[off]++;
        text = speak(event('inc', 1 - off, null, {streak: s.misses[off]}));
      }
    } else if (last === STAGE.PAT2) {
      if (now[off] - before[off] === 1) text = speak(extra(c, off, 'xp', 1, before));
      else if (now[off] === before[off]) text = speak(event('xpmiss', off, null));
    } else if (last === STAGE.TWO) text = speak(event('two', off, null));
    else if (last === STAGE.TWO2) { // a live try leaves this stage for the field
      if (now[off] - before[off] === 2) text = speak(extra(c, off, 'twogood', 2, before));
      else if (num(c.gmlstate, 0) !== ACTION && now[off] === before[off]) text = speak(event('twono', off, null));
    } else if (last === STAGE.POSSESSION || last === STAGE.ATTACK) {
      var key = off + ':' + num(c.gmldrives, 0);
      if (late(c) && s.driveKey !== key && c.gmlcomm_txt) {
        s.driveKey = key;
        text = speak(event('drive', off, null, {number: Math.abs(now[off] - now[1 - off])}));
      }
    } else if (last === STAGE.QUARTER_A) {
      var q = num(c.gmlquarter, 1), side = now[0] >= now[1] ? 0 : 1; // quarter already moved on
      if (q === 3) text = speak(event('half', side, null));
      else if (q >= 5) text = final();
    }
    if (text) c.gmlcomm_txt = text;
  }

  var inner = root.gml_Script_s_update_commentary, depth = 0;
  if (typeof inner === 'function') {
    root.gml_Script_s_update_commentary = function (c, other) {
      // The script calls itself to skip stages: speak once, after the last.
      if (depth || !on(c)) return inner.apply(this, arguments);
      var before = null, stage = num(c.gmlcomm_stage, -1);
      try { session(c); trackLead(); before = points(c); before.off = possession(c); } catch (e) { warn('before', e); }
      depth++;
      var result;
      try { result = inner.apply(this, arguments); } finally { depth--; }
      try { if (before) { afterUpdate(c, before, stage); trackLead(); } } catch (e) { warn('line', e); }
      return result;
    };
    R.layer('s_update_commentary', OWNER, inner);
  }

  // ---- Records -------------------------------------------------------------------
  R.hook('s_check_record', OWNER, function (previous) {
    return function (inst, other, tag, stat, qb, who) {
      var c = R.controller(), watch = LIVE_RECORDS.indexOf(tag) >= 0 && on(c) && !root.global.gmlexhibition, old = 0;
      try { if (watch) old = num(get(root.gml_Script_s_get_record(inst, other, tag), 'stat'), 0); } catch (_) { watch = false; }
      var result = previous.apply(this, arguments);
      try {
        // Setting the first mark in an empty book is not a broken record.
        if (watch && old > 0 && num(stat, 0) > old) {
          session(c);
          var text = speak(event('record', possession(c), null, {player: String(who || qb || ''), number: num(stat, 0)}));
          caption(text);
        }
      } catch (e) { warn('record', e); }
      return result;
    };
  });
})(typeof window !== 'undefined' ? window : this);
