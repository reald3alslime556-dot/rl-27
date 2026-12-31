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
 * plain: true plays an ordinary eleven-a-side game instead (rl27-allstar.js).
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
    fieldArt: function () { return run && !run.over && run.art ? run.art : run && !run.over ? {uid: 'ot7', name: 'OT7', mascot: 'OT7', primary: '#0B0C0F', secondary: '#C6FF00', crest: mark} : null; },
    get live() { return !!run && !run.over && !run.plain && !run.street; }, get street() { return run && !run.over ? run.street : null; }, get probowl() { return !!run && run.stage === 'pro'; }, get coaching() { return !!run && !run.h && !run.guest; }, get finals() { return !!(run && /^(group|semi|final)$/.test(run.stage)); }, get run() { return run; }};
  // The league mark for midfield, twice its size so every pixel stays square.
  var mark = null, art = new root.Image(); art.onload = function () { mark = root.document.createElement('canvas'); mark.width = mark.height = 104; var g = mark.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(art, 0, 0, 104, 104); }; art.src = 'html5game/ot7/logo.png';
  // The clubs' own marks, no backdrop: html5game/ot7/team<id>.png, 54x54 with a thin edge where the mark would vanish on a dark page or its own color.
  var marks = {};
  api.mark = function (id) { return 'html5game/ot7/team' + id + '.png'; };
  api.addMark = function (uid, c) { marks[Number(uid) - K.TEAMS[0].uid] = c; };
  api.logo = function (uid) { return marks[Number(uid) - K.TEAMS[0].uid] || null; };
  [['afc', 100], ['nfc', 101]].forEach(function (c) { paint(c[1], 'html5game/ot7/' + c[0] + '.png'); }); // the Pro Bowl teams
  function paint(id, src) { var im = new root.Image(); im.onload = function () { var c = root.document.createElement('canvas'), g; c.width = c.height = 108; g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0, 108, 108); marks[id] = c; }; im.src = src; }
  K.TEAMS.forEach(function (t) { paint(t.id, api.mark(t.id)); });
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function room() { try { return root.room_get_name(root.g_pBuiltIn.get_current_room()); } catch (_) { return ''; } }

  // ---- The season ------------------------------------------------------------------
  // The high school career you are in, if any (its season page is open).
  function career() { var h = root.global && root.global.rbCareerHS; return h && h.ot7 ? h.ot7.real : h && h.school && h.stage === 'senior' ? h : null; }
  function allowed(h) { return !!(h && h.pro27) || !LINE[h && h.position || 'QB'] ; }
  function box() { try { return JSON.parse(root.localStorage.getItem(KEY) || 'null') || {titles: []}; } catch (_) { return {titles: []}; } }
  // h is a high school career, {pro27: x} for a pro who runs a club, or nothing (the menu).
  function load(h) { if (h && h.pro27) { var q = h.pro27.j; return q.ot7pro || (q.ot7pro = {titles: []}); } if (h) { var j = h.journey || (h.journey = {}); return j.ot7 || (j.ot7 = {titles: []}); } return box(); }
  function save(data, h) {
    if (h && h.pro27) { h.pro27.j.ot7pro = data; try { root.RBC27Journey.save(); } catch (e) { console.warn('[RL27] OT7 save', e); } return; }
    if (h) { h.journey.ot7 = data; try { C.hsKeep(h, root.RBC27CareerRecruit.state()); } catch (e) { console.warn('[RL27] OT7 save', e); } return; }
    try { root.localStorage.setItem(KEY, JSON.stringify(data)); } catch (_) {}
  }
  function start(data, me, h) { data.years = (data.years || 0) + 1; data.season = K.create(me, Math.floor(Math.random() * 2147483646) + 1, data.years); if (h && !h.pro27) root.RL27OT7Life.begin(h, data.season); save(data, h); return data.season; }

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
  // Leave in the middle of a game and pick it up later. The game is noted down at every
  // lineup and every score, so closing the app keeps it too.
  var MID = 'rl27-ot7-mid';
  function mids() { try { return JSON.parse(root.localStorage.getItem(MID) || '{}') || {}; } catch (_) { return {}; } }
  function mid(key) { return key && mids()[key] || null; }
  function keep(key, m) { if (!key) return; var all = mids(); if (m) { all[key] = Object.assign(m, {at: Date.now()}); Object.keys(all).sort(function (a, b) { return num(all[b].at) - num(all[a].at); }).slice(12).forEach(function (k) { delete all[k]; }); } else delete all[key]; try { root.localStorage.setItem(MID, JSON.stringify(all)); } catch (_) {} }
  api.mid = mid; api.dropMid = function (key) { keep(key, null); };
  function mark27(c) { // your player's own sheet, wherever the match keeps it
    var l = c.gmlteam_roster && c.gmlteam_roster[run.home ? 1 : 0], i, p; if (l == null || !root.ds_exists(l, 2)) return null;
    for (i = 0; i < root.ds_list_size(l); i++) { p = root.ds_list_find_value(l, i); if (C.exists(p) && C.get(p, 'rb_career_hs') === 1) return p; } return null;
  }
  function numbers(c) { var p = (run.h || run.guest) && mark27(c), o = {}, k; if (!p) return null; for (k = root.ds_map_find_first(p); k != null; k = root.ds_map_find_next(p, k)) if (/^stat_/.test(String(k)) && typeof C.get(p, k) === 'number') o[k] = C.get(p, k); return o; }
  function now27(c) { var s = run.home ? 1 : 0; return {score: [num(c.gmlteam_score[s]), num(c.gmlteam_score[1 - s])], pos: num(c.gmlpossession) === s ? 0 : 1, down: num(c.gmldown), spot: num(c.gmlscrimmage), yards: num(c.gmlyards), q: num(c.gmlquarter), sec: num(c.gmlminutes) * 60 + num(c.gmlseconds), kick: num(c.gmlkickoffteam)}; }
  R.modifiers('match.step').add('rl27Ot7Mid', function (v, c) {
    try {
      if (!run || run.over || run.score || !run.key || !run.live || !c || !c.gmlteam_score || num(c.gmlstate) === 10) return v; // run.live: rosters are out and any old save is back in place
      var n = now27(c), b = root.RBDefense.ball && root.RBDefense.ball(), pre = num(c.gmlstate) === 2 && b && [0, 1, 18].indexOf(num(b.gmlstate)) >= 0; if (n.q > 4 || c.gmlcollege_overtime || !(n.q >= 1)) return v;
      if (pre && n.down >= 1 && n.down <= 4) { var id = [n.score, n.pos, n.down, n.spot, n.q].join(); if (run.mark !== id) { run.mark = id; n.stats = numbers(c); run.line = n; run.told = ''; keep(run.key, n); } }
      else if (n.down !== 6) { if (!run.line) run.line = Object.assign({fresh: 1}, n, {down: 1, spot: K.START, yards: 15}); var t = n.score.join() + n.pos + n.q; if (run.told !== t) { run.told = t; n.stats = numbers(c); keep(run.key, K.midGame(run.line, n)); } }
    } catch (e) { console.warn('[RL27] OT7 mid-game save', e); run.key = null; } return v;
  });
  // First lineup of a resumed game: everything goes back where it was. Called by rl27-ot7-field.js.
  api.resume = function (c) {
    if (!run) return null; run.live = true; var m = run.mid, s = run.home ? 1 : 0; if (!m) return null; run.mid = null;
    c.gmlteam_score[s] = m.score[0]; c.gmlteam_score[1 - s] = m.score[1]; c.gmlquarter = m.q; c.gmlminutes = Math.floor(m.sec / 60); c.gmlseconds = Math.floor(m.sec % 60); if (m.kick != null) c.gmlkickoffteam = m.kick;
    var p = m.stats && mark27(c); if (p) Object.keys(m.stats).forEach(function (k) { C.set(p, k, m.stats[k]); });
    return {side: m.pos ? 1 - s : s, down: m.fresh ? 1 : m.down, spot: m.fresh ? K.START : m.spot, yards: m.fresh ? 15 : m.yards, fresh: !!m.fresh};
  };
  // You can leave whenever you like, career game or not.
  R.modifiers('pause.quitAllowed').add('rl27Ot7', function (ok) { return run && !run.over ? true : ok; });
  var str = root.gml_Script_s_str, WORDS = {msg_QuitExhibition: 'Save and exit? You can finish this game later.', ui_QuitGame: 'Save + Exit', ui_Quit: 'Exit'};
  if (typeof str === 'function') { root.gml_Script_s_str = function (a, b, key) { return run && !run.plain && !run.street && WORDS[key] || str.apply(this, arguments); }; if (R.layer) R.layer('s_str', 'rl27/ot7', str); }

  function play(o) { // {us, them, home, stage, h, key, done}
    var m = C.master(), g = root.global;
    if (!api.enabled || run || !m || R.online() || g.rbCollegeExhibition || C.onlineBusy && C.onlineBusy() || !root.RBC27HighSchools.enabled) return false;
    run = {street: o.street || null, one: o.one || null, us: o.us, them: o.them, home: !!o.home, stage: o.stage, h: o.h && !o.h.pro27 ? o.h : null, pro: !!(o.h && o.h.pro27), done: o.done, plain: !!o.plain, guest: o.guest || null, hub: !!o.hub, dress: o.dress || null, art: o.art || null, was: g.rbCareerHS, key: o.key || null, mid: mid(o.key), kicked: false, seen: false, idle: 0, over: false, at: Date.now(), cpu: api.cpu};
    var side = function (id) { return o.teams ? o.teams[id] : team(id); }, pair = o.home ? [side(o.them), side(o.us)] : [side(o.us), side(o.them)];
    try {
      if (run.h) { // your player, on a copy of the career's record
        var real = run.h, copy = Object.assign({}, real, {ot7: {real: real}, school: pair[o.home ? 1 : 0], schedule: [Object.assign({homeGame: !!o.home}, side(o.them))], week: 1, stage: 'game', over: false, kicked: true, matchLength: m.gmlop_matchlength});
        g.rbCareerHS = copy; run.copy = copy;
      }
      if (run.guest) { // an NFL player borrowed for one game (the Pro Bowl)
        run.copy = g.rbCareerHS = Object.assign({}, run.guest, {ot7: {}, school: pair[o.home ? 1 : 0], schedule: [Object.assign({homeGame: !!o.home}, side(o.them))], week: 1, stage: 'game', over: false, kicked: true, matchLength: m.gmlop_matchlength});
      }
      if (run.hub && root.RBC27Journey) root.RBC27Journey.close();
      if (run.h) { root.RBC27CareerRecruit.close(); if (root.RBC27Journey) root.RBC27Journey.close(); } // or they sit on top of the match
      root.rb_college_exh_begin(m, m);
      if (!g.rbCollegeExhibition || !g.gmlexh_fix) throw Error('no scratch match');
      m.gmlplayerteamindex = o.home ? 1 : 0;
      if (!root.RBC27HighSchools.startCareerMatch(pair)) throw Error('teams');
      if (o.plain) steer(true); if (!o.plain) { steer(true); F.begin({street: o.street || null, one: o.one || null, stage: o.stage, us: o.us, them: o.them, side: o.home ? 1 : 0}); }
      if (root.RBC27Home) root.RBC27Home.close(); if (run.pro) root.RBC27Journey.close();
      return true;
    } catch (e) { console.warn('[RL27] OT7 start', e); leave(null); return false; }
  }
  // Which way the offense drives. OT7 runs on the exhibition engine, which has its own switch,
  // so your pick is copied over for the game and the exhibition's own is put back after.
  var wasDir = null;
  api.direction = function (v) {
    var m = C.master(), map = m && m.gmlmap_options, d; if (map == null) return 1;
    if (v !== undefined) { C.set(map, 'op_drivedir', v); if (wasDir === null) root.gml_Script_s_save_options(m, m); else C.set(map, 'exh_op_drivedir', v); }
    d = Number(C.get(map, 'op_drivedir')); return d === -1 || d === 0 ? d : 1;
  };
  api.turn = function () { var d = api.direction(); return api.direction(d === 1 ? -1 : d === -1 ? 0 : 1); };
  function steer(on) {
    var m = C.master(), map = m && m.gmlmap_options; if (map == null) return;
    if (on) { wasDir = C.get(map, 'exh_op_drivedir'); C.set(map, 'exh_op_drivedir', api.direction()); }
    else if (wasDir !== null) { C.set(map, 'exh_op_drivedir', wasDir); wasDir = null; root.gml_Script_s_save_options(m, m); }
  }
  // Squad and rival names go on once both rosters are built.
  var rosters = root.rb_college_exh_rosters;
  if (typeof rosters === 'function') root.rb_college_exh_rosters = function () { var out = rosters.apply(this, arguments); try { if (run && run.dress) run.dress(run.home ? root.global.gmlexh_roster_p1 : root.global.gmlexh_roster_p0, run.home ? root.global.gmlexh_roster_p0 : root.global.gmlexh_roster_p1); else if (run && run.h && root.RL27OT7Life) root.RL27OT7Life.dress(run); } catch (e) { console.warn('[RL27] OT7 names', e); } return out; };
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
  if (board) ['played', 'reopen'].forEach(function (k) { var native = board[k]; if (typeof native === 'function') board[k] = function () { if (run && (run.h || run.guest)) return; return native.apply(this, arguments); }; });
  function leave(score) {
    var x = run, m = C.master(), g = root.global; if (!x) return; run = null; if (!x.plain) F.end(); try { steer(false); } catch (e) { console.warn('[RL27] OT7 direction', e); }
    if (x.h) g.rbCareerHS = x.h; else if (x.guest) g.rbCareerHS = x.was == null ? null : x.was;
    try { if (g.rbCollegeExhibition) root.rb_college_exh_exit(m, m); } catch (e) { console.warn('[RL27] OT7 exit', e); }
    if (x.h) { x.h.stage = 'senior'; if (board) board.reopen(); }
    if (x.pro || x.hub) { var hub = (root.JSON_game.GMRooms || []).findIndex(function (r) { return r && r.pName === 'rm_home'; }); if (hub >= 0) root.room_goto(root.YYASSET_REF(0x03000000 + hub)); }
    if (score && score[0] !== score[1]) keep(x.key, null);
    if (x.done) x.done(score && score[0] !== score[1] ? score : null, x.copy && x.copy.stats || null);
  }
  root.setInterval(function () {
    if (!run) return; var here = room(), g = root.global;
    try {
      if (!run.kicked && Number(root.g_pBuiltIn.get_current_room()) === UNIFORMS) kickoff();
      if (here === MATCH) { run.seen = true; return; }
      if (run.seen && (run.score || !g.rbCollegeExhibition || Number(root.g_pBuiltIn.get_current_room()) === UNIFORMS)) { leave(run.score || null); return; }
      if (run.seen && ++run.idle > 40 || !run.seen && Date.now() - run.at > 40000) leave(null);
    } catch (e) { console.warn('[RL27] OT7', e); leave(null); }
  }, 120);
})(typeof window !== 'undefined' ? window : globalThis);
