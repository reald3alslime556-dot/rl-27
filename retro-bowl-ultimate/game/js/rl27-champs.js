/*
 * RL 27 championship celebration: win a title and the confetti comes down.
 *
 * Works for a bowl win, a conference or national title (coach or player), a state title in
 * high school and the NFL title (career or coaching a club), played or
 * simulated. The trophy goes up, the final score is read out and the best
 * player of the game is named MVP. Shown once, on the hub right after.
 *
 * Titles are kept with the save: rl27_titles on the league's first team map,
 * and in a career also journey.titles27 (the Hall of Fame speech reads those).
 * Console: RL27Champs.play({kind: 'nat', name: 'National Championship', us: 31, them: 24, uid: 71, opp: 'Texas'})
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, R = root.RBC27, A = root.RBC27Awards, C = root.RBC27Career, K = root.RL27CommentaryCore, KEY = 'rl27_titles';
  if (!S || !R || !A || !K || root.RL27Champs) return;
  var api = root.RL27Champs = {enabled: true, play: play, settle: settle, best: best}, num = S.num;
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function exists(t) { return !!(t && t !== -4 && root.ds_exists(t, 1)); }
  function career(m) { try { return !!(C && C.playerSeason(m) && C.exists(C.player(m))); } catch (_) { return false; } }
  var KEYS = ['attempts', 'complete', 'yards', 'touchdowns', 'int', 'sacks', 'tackles', 'rush_attempts', 'rush_yards', 'rush_touchdowns'], POS = ['', 'QB', 'RB', 'TE', 'WR', 'OL', 'DL', 'OLB', 'DB', 'S', 'K', 'P'];
  // The best line of the day. list: [{n, pos, s, me}] -> {n, pos, line, me}
  function best(list) { var top = null; list.forEach(function (p) { var v = A.points(p); if (p.me) v *= 1.1; if (v > 0 && (!top || v > top.v)) top = {v: v, n: p.n, pos: p.pos, line: A.statLine(p), me: p.me ? 1 : 0}; }); if (top) delete top.v; return top; }
  function roster(m) {
    var out = [], me = career(m) ? C.player(m) : null; if (!m.gmlroster || !root.ds_exists(m.gmlroster, 2)) return out;
    for (var i = 0; i < root.ds_list_size(m.gmlroster); i++) { var p = root.ds_list_find_value(m.gmlroster, i), s = {}; if (!exists(p)) continue; KEYS.forEach(function (k) { s[k] = num(get(p, 'stat_' + k)); }); out.push({n: (String(get(p, 'fname') || '') + ' ' + String(get(p, 'lname') || '')).trim(), pos: String(get(p, 'rb_depth_pos') || POS[num(get(p, 'position'))] || ''), s: s, me: p === me}); }
    return out;
  }
  function log(m) { var n = S.note(m, KEY); if (!Array.isArray(n.list)) n.list = []; return n; }
  function add(m, t) {
    var n = log(m); if (n.list.some(function (q) { return q.id === t.id; })) return; n.list.push(t); n.list = n.list.slice(-14); S.note(m, KEY, n);
    if (career(m) && t.kind !== 'coach') { var s = C.state(m), j = s.journey || (s.journey = {}); (j.titles27 = j.titles27 || []).push({y: t.y, kind: t.kind, name: t.name, mvp: t.mvp && t.mvp.me ? 1 : 0}); if (t.mvp && t.mvp.me) { s.clout = Math.min(100, num(s.clout) + 8); if (j.social) j.social.fans = Math.round(num(j.social.fans) * 1.1 + 800); } C.save(s, m); }
  }
  // ---- College: this week's game, once its score is in ------------------------------------------
  function settle(m, week, men) {
    if (!m || !m.gmlteamlist || root.global.gmlexhibition || R.online()) return null;
    var hs = root.RBC27HighSchools; if (hs && hs.active && hs.active()) return null;
    var f = root.gml_Script_s_get_human_fixture_by_week(m, m, week); if (!exists(f) || String(get(f, 'human_win')) !== 'win') return null;
    var g = K.gameKind({cat: get(f, 'cat'), mid: get(f, 'mid'), cid: num(get(f, 'cid')), name: named(m, get(f, 'cid'))}); var bowl = g.kind !== 'title' && !!S.bowlFor(g.name); if (g.kind !== 'title' && !bowl) return null;
    var home = num(get(f, 'home_team')) === num(m.gmlmyteam_id), foe = num(get(f, home ? 'away_team' : 'home_team')), t = root.gml_Script_s_get_team_by_id(m, m, foe), y = num(m.gmlyear, 1);
    var a = num(get(f, 'home_score')), b = num(get(f, 'away_score')), row = {id: 'c' + y + '.' + week, y: y, kind: bowl ? 'bowl' : String(get(f, 'cat')).toLowerCase() === 'cc' ? 'conf' : 'nat', name: g.name, us: home ? a : b, them: home ? b : a, uid: num(m.gmlmyteam_id), opp: exists(t) ? String(get(t, 'name')) : '', mvp: best(men || roster(m))};
    add(m, row); return row;
  }
  function named(m, cid) { try { var c = root.gml_Script_s_get_competition(m, m, cid); return c && c !== -4 ? String(root.yyInst(m, m, c).gmlname || '') : ''; } catch (_) { return ''; } }
  if (R.matchEnd) R.matchEnd.listen('rl27/champs', {before: function () { var m = R.master(); return m ? roster(m) : null; }, after: function (_, men) { var m = R.master(); if (m) settle(m, num(m.gmlweek), men); }});
  if (R.week) R.week.listen('rl27/champs', {before: function (ctx) { settle(ctx.master, num(ctx.week != null ? ctx.week : ctx.master.gmlweek)); }});
  // ---- The NFL: the league keeps who won it all ---------------------------------------------------------
  function pro(m) {
    var L = root.RBC27ProLeague, s = L && L.state && L.state(), last = s && s.history && s.history[s.history.length - 1]; if (!last || last.champ == null || s.phase === 'season' || num(last.year) !== num(s.year)) return;
    var q = career(m) ? L.careerStatus(m) : null, club = q ? q.club : s.user >= 0 && s.user < 32 ? s.user : -1; if (club < 0 || last.champ !== club || q && !q.player) return;
    var foe = last.home === club ? last.away : last.home, men = (s.teams[club] || []).map(function (p) { return {n: p.name, pos: p.pos, s: p.lastGame || {}, me: !!(q && p.id === q.player.id)}; });
    var home = last.home === club, hs = pick(last, ['hs', 'homeScore', 'h']), as = pick(last, ['as', 'awayScore', 'a']); if (Array.isArray(last.score)) { as = last.score[0]; hs = last.score[1]; }
    add(m, {id: 'n' + s.year, y: s.year, kind: 'nfl', name: 'NFL Championship', us: home ? hs : as, them: home ? as : hs, club: club, opp: S.club(foe).mascot, mvp: best(men)});
  }
  function pick(o, ks) { for (var i = 0; i < ks.length; i++) if (Number.isFinite(o[ks[i]])) return o[ks[i]]; return null; }
  S.wait('titles', function (m) {
    if (!api.enabled) return false; pro(m); var n = log(m), t = n.list.filter(function (q) { return !q.shown; }).pop(); if (!t) return false;
    n.list.forEach(function (q) { q.shown = 1; }); S.note(m, KEY, n); return play(t);
  });

  // ---- The show ------------------------------------------------------------------------------------------------
  var TITLE = {nat: 'NATIONAL CHAMPIONS', conf: 'CONFERENCE CHAMPIONS', hs: 'STATE CHAMPIONS', nfl: 'NFL CHAMPIONS'};
  function play(t) {
    var m = R.master(), isPro = t.club != null, crest = isPro ? S.crest(t.club, true) : t.uid != null ? S.crest(t.uid) : {}, name = '', color, kit, W = S.W, mvp = t.mvp, pic = null, map = null;
    if (isPro) { var c = S.club(t.club); name = c.name + ' ' + c.mascot; kit = {shirt: '#' + c.primary, helmet: '#' + c.helmet, pants: '#' + c.pants}; } else { name = t.school || (function () { var q = root.gml_Script_s_get_team_by_id(m, m, t.uid); return exists(q) ? String(get(q, 'name')) : 'YOUR TEAM'; })(); kit = t.kit || {shirt: '#24407a', helmet: '#ffffff', pants: '#ffffff'}; }
    function paint() { color = S.floor(kit.shirt, kit.helmet); if (mvp) { map = person(m, mvp, isPro); pic = S.face({map: map || S.stranger(mvp.n), pos: mvp.pos, state: mvp.me && t.state || mvp.me && career(m) && C.state(m) || null, shirt: kit.shirt, helmet: kit.helmet}); } }
    function scene1(t0) {
      var g = S.g, f = S.H - 62, k = S.out(S.span(t0, 200, 700)), top = Math.max(17, S.H * 0.08), i, base = S.H - 12; S.stadium(kit.shirt, t0); S.badge(crest.img, W / 2, f - 40, 130, 0.22);
      for (i = 0; i < 9; i++) if (i !== 4) S.man(S.cheer(t0, i), Object.assign({skin: ['#8a5a3c', '#e0ac84', '#5b3a28'][i % 3]}, kit), 1.5, 60 + i * 45, base - (i % 2 ? 0 : 13));
      var lift = S.smooth(S.span(t0, 900, 900)), bob = lift === 1 ? Math.sin(t0 / 210) * 2 : 0; S.man({k: 'up' + (lift > 0.5), p: up(lift > 0.5)}, Object.assign({skin: '#8a5a3c'}, kit), 2.1, W / 2, base); S.prize(t, W / 2 + 1, base - 14 - 24 * lift + bob, 28 + 12 * lift);
      S.fade(k, function () { S.word(TITLE[t.kind] || (t.kind === 'bowl' ? String(t.name).toUpperCase().replace(/ (GAME|CLASSIC)$/, '') + ' ' : '') + 'CHAMPIONS', W / 2, top + (1 - k) * -20, 24, '#ffe08a', 'center', 350); S.word(String(name).toUpperCase(), W / 2, top + 21, 12, '#fff', 'center', 340); });
      if (t.us != null) S.fade(S.span(t0, 800, 400), function () { S.word('FINAL     ' + t.us + ' - ' + t.them + (t.opp ? '     OVER ' + String(t.opp).toUpperCase() : ''), W / 2, top + 37, 9, '#fff', 'center', 380); if (t.name && t.kind !== 'hs' && t.kind !== 'bowl') S.word(String(t.name).toUpperCase(), W / 2, top + 50, 7, '#cfd8ff', 'center', 340); });
      S.fade(1 - S.span(t0, 0, 350), function () { g.fillStyle = '#fff'; g.fillRect(0, 0, W, S.H); });
    }
    var scenes = [{hold: 1900, sound: 'win', enter: function () { S.confetti([kit.shirt, kit.pants, '#ffe08a', '#ffffff'], 140); }, draw: scene1}];
    if (mvp) scenes.push({hold: 1200, sound: 'chime', draw: function (t0) {
      var f = S.H - 46, a = S.out(S.span(t0, 0, 600)), top = Math.max(26, S.H * 0.13); S.hall(kit.shirt, 1.4, [126]); S.badge(crest.img, 126, f - 72, 130, 0.22); S.pic(pic, 126 - (1 - a) * 60, f + 5, Math.min(140, f - 16)); S.crowd();
      S.fade(S.span(t0, 200, 400), function () { S.word('MOST VALUABLE PLAYER', 336, top, 12, '#ffe08a', 'center', 260); S.plate(212, top + 14, 248, 44, color); S.word(mvp.n.toUpperCase(), 336, top + 30, 18, '#fff', 'center', 236); S.word(mvp.pos + '     ' + String(name).toUpperCase(), 336, top + 47, 8, '#ffe9b0', 'center', 236); });
      S.fade(S.span(t0, 700, 400), function () { String(mvp.line || '').split(' · ').forEach(function (l, i, all) { S.word(l, 336, top + 74 + i * (all.length > 3 ? 14 : 17), all.length > 3 ? 11 : 13, '#fff', 'center', 240); }); if (mvp.me) S.word('THAT IS YOU', 336, top + 140, 10, '#74e5bd', 'center'); });
    }});
    if (isPro || t.kit) { paint(); return S.open({label: 'Championship celebration', scenes: scenes}); }
    S.kits().then(function (all) { var k = all[t.uid]; if (k) kit = {shirt: k.shirt, helmet: k.helmet, pants: k.pants}; paint(); S.open({label: 'Championship celebration', scenes: scenes}); }); return true;
  }
  function up(high) { return high ? {h: [1, -14], s: [0, -11], p: [0, -7], a: [-4, -13, -3, -18], ab: [5, -13, 4, -18], l: [-2, -4, -3, -1], lb: [2, -4, 3, -1], turn: 0, x: 0, y: 0} : {h: [1, -14], s: [0, -11], p: [0, -7], a: [-4, -9, 0, -8], ab: [4, -9, 3, -8], l: [-1.5, -4, -2, -1], lb: [1.5, -4, 2, -1], turn: 0, x: 0, y: 0}; }
  function person(m, mvp, isPro) {
    if (mvp.me && career(m)) return C.player(m);
    if (isPro) { var s = root.RBC27ProLeague.state(), p = null; (s && s.teams || []).some(function (r) { p = r.filter(function (q) { return q.name === mvp.n; })[0]; return !!p; }); return p ? S.stranger(mvp.n, num(p.skin)) : null; }
    for (var i = 0; m.gmlroster && root.ds_exists(m.gmlroster, 2) && i < root.ds_list_size(m.gmlroster); i++) { var q = root.ds_list_find_value(m.gmlroster, i); if (exists(q) && (String(get(q, 'fname') || '') + ' ' + String(get(q, 'lname') || '')).trim() === mvp.n) return q; } return null;
  }
  // ---- High school: the season page tells us ------------------------------------------------------------------------
  var Sr = root.RBC27CareerSenior, week = Sr && Sr.week;
  if (week) Sr.week = function (st) {
    var r = week.apply(this, arguments), h = root.global && root.global.rbCareerHS;
    try { if (api.enabled && h && r && r.season && r.season.champion && !h.journey.state27) {
      h.journey.state27 = 1; var g = r.game || {}, foe = h.schedule && h.schedule[st.week - 1], q = h.school || {}, col = q.colors || [], n = ((h.fname || '') + ' ' + (h.lname || '')).trim();
      (h.journey.titles27 = h.journey.titles27 || []).push({y: 0, kind: 'hs', name: 'State Championship', mvp: num(g.g) >= 10.5 ? 1 : 0});
      root.setTimeout(function () { play({kind: 'hs', school: q.name || 'YOUR SCHOOL', state: h, kit: {shirt: hue(q.primary || col[0], '#7a1f2b'), helmet: hue(q.secondary || col[1], '#ffffff'), pants: '#ffffff'}, us: g.us, them: g.them, opp: foe && foe.name || '', mvp: num(g.g) >= 10.5 ? {n: n, pos: st.position, me: 1, line: Sr.lineText(Object.assign({position: st.position}, g)).replace(/, /g, ' · ').toUpperCase()} : null}); }, 900);
    } } catch (e) { console.warn('[RL27] state title', e); }
    return r;
  };
  function hue(c, d) { if (Array.isArray(c)) return c; return /[0-9a-f]{6}/i.test(String(c || '')) ? c : d; }
})(typeof window !== 'undefined' ? window : globalThis);
