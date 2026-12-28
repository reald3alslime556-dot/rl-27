/*
 * RL 27 OT7: the 7-on-7 league on the PLAY menu and in a high school career.
 *
 * rl27-ot7-core.js has the teams and the tournament, rl27-ot7-field.js the
 * rules on the field and rl27-ot7-page.js the screens. This file keeps the
 * season, starts a game and brings the score back.
 *
 * A game borrows the career's high school match (RBC27HighSchools
 * .startCareerMatch): two made-up teams in the exhibition scratch space, so no
 * dynasty or career save is touched. From the menu you run the whole team. In
 * a high school career you play as yourself: the career's record is swapped
 * for a copy (h.ot7) while the game runs and put back afterwards.
 *
 * Saved: menu seasons in localStorage (KEY), a career's in h.journey.ot7.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, C = root.RBC27Career, K = root.RL27OT7Core, F = root.RL27OT7Field, KEY = 'rl27-ot7';
  if (!R || !C || !K || !F || root.RL27OT7) return;
  var UNIFORMS = 47, MATCH = 'rm_match', HAIR = '1C1512', SKIN = '9A6440', run = null;
  var LINE = {OL: 1, DL: 1, K: 1, P: 1};
  var api = root.RL27OT7 = {enabled: true, play: play, load: load, save: save, start: start, allowed: allowed, career: career, team: team, onReturn: null,
    // Both end zones and midfield carry the league's name, whoever plays.
    fieldArt: function () { return run && !run.over ? {uid: 'ot7', name: 'OT7', mascot: 'OT7', primary: '#0B0C0F', secondary: '#C6FF00', crest: mark} : null; },
    get live() { return !!run && !run.over; }, get finals() { return !!(run && /^(group|semi|final)$/.test(run.stage)); }, get run() { return run; }};
  // The league mark for midfield, twice its size so every pixel stays square.
  var mark = null, art = new root.Image(); art.onload = function () { mark = root.document.createElement('canvas'); mark.width = mark.height = 104; var g = mark.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(art, 0, 0, 104, 104); }; art.src = 'html5game/ot7/logo.png';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function room() { try { return root.room_get_name(root.g_pBuiltIn.get_current_room()); } catch (_) { return ''; } }

  // ---- The season ------------------------------------------------------------------
  // The high school career you are in, if any (its season page is open).
  function career() { var h = root.global && root.global.rbCareerHS; return h && h.ot7 ? h.ot7.real : h && h.school && h.stage === 'senior' ? h : null; }
  function allowed(h) { return !LINE[h && h.position || 'QB'] ; }
  function box() { try { return JSON.parse(root.localStorage.getItem(KEY) || 'null') || {titles: []}; } catch (_) { return {titles: []}; } }
  function load(h) { if (h) { var j = h.journey || (h.journey = {}); return j.ot7 || (j.ot7 = {titles: []}); } return box(); }
  function save(data, h) {
    if (h) { h.journey.ot7 = data; try { C.hsKeep(h, root.RBC27CareerRecruit.state()); } catch (e) { console.warn('[RL27] OT7 save', e); } return; }
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {}
  }
  function start(data, me, h) { data.years = (data.years || 0) + 1; data.season = K.create(me, Math.floor(Math.random() * 2147483646) + 1, data.years); save(data, h); return data.season; }

  // ---- The teams, dressed for 7-on-7 ---------------------------------------------------
  // No helmets: the helmet and mask colors become hair and skin, the socks bare legs.
  function light(x) { var n = parseInt(x, 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000; }
  function team(id) {
    var t = K.TEAMS[id], white = light(t.primary) > 225, away = white ? t.secondary : 'FFFFFF', trim = white ? t.primary : t.primary, dark = light(t.primary) > 150 ? t.secondary : t.primary;
    var g = Math.max(1, Math.min(10, t.power));
    return {uid: t.uid, name: t.name, badge: t.badge, mascot: '', state: '', stateCode: '', city: t.city, classification: 'OT7', conference: 'OT7', primary: t.primary, secondary: t.secondary, grade: g, ot7: id,
      kit: {home: [HAIR, SKIN, t.primary, t.secondary, dark, t.secondary, SKIN, HAIR], away: [HAIR, SKIN, away, trim, away, trim, SKIN, HAIR]}};
  }

  // ---- Playing a game -------------------------------------------------------------------------
  function play(o) { // {us, them, home, stage, h, done}
    var m = C.master(), g = root.global;
    if (!api.enabled || run || !m || R.online() || g.rbCollegeExhibition || C.onlineBusy && C.onlineBusy() || !root.RBC27HighSchools.enabled) return false;
    run = {us: o.us, them: o.them, home: !!o.home, stage: o.stage, h: o.h || null, done: o.done, kicked: false, seen: false, over: false, at: Date.now(), cpu: api.cpu};
    var pair = o.home ? [team(o.them), team(o.us)] : [team(o.us), team(o.them)];
    try {
      if (run.h) { // your player, on a copy of the career's record
        var real = run.h, copy = Object.assign({}, real, {ot7: {real: real}, school: pair[o.home ? 1 : 0], schedule: [Object.assign({homeGame: !!o.home}, team(o.them))], week: 1, stage: 'game', over: false, kicked: true, matchLength: m.gmlop_matchlength});
        g.rbCareerHS = copy; run.copy = copy;
      }
      if (run.h) { root.RBC27CareerRecruit.close(); if (root.RBC27Journey) root.RBC27Journey.close(); } // or they sit on top of the match
      root.rb_college_exh_begin(m, m);
      if (!g.rbCollegeExhibition || !g.gmlexh_fix) throw Error('no scratch match');
      m.gmlplayerteamindex = o.home ? 1 : 0;
      if (!root.RBC27HighSchools.startCareerMatch(pair)) throw Error('teams');
      F.begin({us: o.us, them: o.them, side: o.home ? 1 : 0});
      if (root.RBC27Home) root.RBC27Home.close();
      return true;
    } catch (e) { console.warn('[RL27] OT7 start', e); leave(null); return false; }
  }
  function list(asset) { try { return root.GetWithArray(root.YYASSET_REF(asset)) || []; } catch (_) { return []; } }
  function kickoff() {
    var m = C.master(); run.kicked = true; m.gmlplayerteamindex = run.home ? 1 : 0;
    root.gml_Script_s_set_up_uniforms_exhibition(m, m);
    if (run.cpu) root.RBC27ExhibitionSides.startCpuSim(m, m); else root.gml_Script_btn_click_Exhibition_Play(m, m);
  }
  // Full time: read the score before the scratch match is cleaned up.
  R.matchEnd.listen('rl27/ot7', {before: function () {
    if (!run || run.over) return; var c = R.controller(); if (!c) return;
    var s = run.home ? 1 : 0; run.score = [num(c.gmlteam_score[s]), num(c.gmlteam_score[1 - s])];
  }});
  // The career code files every scratch match as the week's high school game,
  // or reopens the season when you quit one. Not this one.
  var board = root.RBC27CareerRecruit;
  if (board) ['played', 'reopen'].forEach(function (k) { var native = board[k]; if (typeof native === 'function') board[k] = function () { if (run && run.h) return; return native.apply(this, arguments); }; });
  function leave(score) {
    var x = run, m = C.master(), g = root.global; if (!x) return; run = null; F.end();
    if (x.h) g.rbCareerHS = x.h;
    try { if (g.rbCollegeExhibition) root.rb_college_exh_exit(m, m); } catch (e) { console.warn('[RL27] OT7 exit', e); }
    if (x.h) { x.h.stage = 'senior'; if (board) board.reopen(); }
    if (x.done) x.done(score && score[0] !== score[1] ? score : null, x.copy && x.copy.stats || null);
  }
  root.setInterval(function () {
    if (!run) return; var here = room(), g = root.global;
    try {
      if (!run.kicked && Number(root.g_pBuiltIn.get_current_room()) === UNIFORMS) kickoff();
      if (here === MATCH) { run.seen = true; return; }
      if (run.seen && (run.score || !g.rbCollegeExhibition)) { leave(run.score || null); return; }
      if (run.seen && ++run.idle > 40 || !run.seen && Date.now() - run.at > 40000) leave(null);
    } catch (e) { console.warn('[RL27] OT7', e); leave(null); }
  }, 120);
})(typeof window !== 'undefined' ? window : globalThis);
