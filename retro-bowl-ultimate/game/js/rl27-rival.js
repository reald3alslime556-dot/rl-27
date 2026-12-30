/*
 * RL 27 career rival: one player from your class who follows you for life.
 *
 * High school: the recruit at your position ranked closest to you. Every week
 *   his night is compared with yours.
 * College: he signs with your school's rival (or another school on your
 *   schedule). He is a real player there: a freshman at your position takes
 *   his name and enough talent to start, so his stats, the Heisman race, the
 *   awards and the game against him are the game's own.
 * NFL: he is drafted near you. A rookie at your position from the same draft
 *   takes his name, and he plays out his career in the league.
 *
 * Weekly duel: season points (the awards' own formula) since last week, yours
 * against his. Best season total takes the class crown. Rules and words:
 * rl27-rival-core.js. Saved in journey.rival27.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27RivalCore, A = root.RBC27Awards, S = root.RBC27CareerSenior, R = root.RBC27;
  if (!H || !H.ui || !C || !K || !A || root.RL27Rival) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', rnd = Math.random;
  var api = root.RL27Rival = {enabled: true, of: function (s) { return s && s.journey && s.journey.rival27 || null; }, draft: draft, live: live, find: find, ensure: ensure, enroll: enroll, colors: colors};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function live(x) { return !!(api.enabled && x && !x.preview && x.s && !x.j.retired && (x.setup ? root.RL27Hs : C.playerSeason(x.m) && C.exists(C.player(x.m)))); }
  function name(x) { if (x.setup) return (x.s.fname || 'You') + ' ' + (x.s.lname || ''); var p = C.player(x.m); return (String(C.get(p, 'fname') || '') + ' ' + String(C.get(p, 'lname') || '')).trim(); }
  function post(s, r, kind, me, line) { if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(s, [{kind: 'troll', mood: 'bad', who: K.handle(r), tag: 'YOUR RIVAL', check: 1, text: K.say(kind, r, me, rnd(), line)}]); }
  function apply(s, fx) { var d = s.journey.social; if (!d || !fx) return; d.fans = Math.max(0, Math.round(num(d.fans) * (1 + num(fx.fans)) + (fx.fans > 0 ? 250 : 0))); d.rep = Math.max(0, Math.min(100, num(d.rep, 50) + num(fx.rep))); }

  // ---- High school -------------------------------------------------------------------------------
  function school(h, st) {
    if (h.journey.rival27 || !root.RL27Hs) return h.journey.rival27 || null;
    var all = root.RL27Hs.ranks(h, st), row = K.choose(all.rows, all.me); return row ? h.journey.rival27 = K.make(row, all.me.pos) : null;
  }
  if (S && S.week) { var native = S.week; S.week = function (st) {
    var out = native.apply(this, arguments), h = root.global && root.global.rbCareerHS;
    try { if (api.enabled && h && h.journey && out && out.game && C.fullAllowed()) {
      var r = school(h, st); if (r) {
        var g = num(out.game.g, 7), his = K.night(r.stars, rnd(), rnd()), q = K.decide(r, g, his), me = (h.fname || 'You') + ' ' + (h.lname || ''); r.hs = r.hs || {n: 0, me: 0, him: 0}; r.hs.n++; r.hs.me += g; r.hs.him += his; r.lastLine = K.line(r.pos, his); r.lastWon = q.won; apply(h, q.fx);
        if (q.won != null && (q.stake || rnd() < 0.5)) post(h, r, q.won ? 'behind' : 'ahead', me, r.lastLine);
      }
    } } catch (e) { console.warn('[RL27] rival', e); }
    return out;
  }; }

  // ---- College: put him on a real roster ------------------------------------------------------------
  var FIRST = 'Jalen,Marcus,Trey,Caleb,Dominic,Isaiah,Malik,Xavier'.split(','), LAST = 'Whitfield,Okafor,Mercer,Holloway,Dorsey,Gaines,Lockett,Winslow'.split(',');
  function fresh(x) { var h = ui.hash(name(x) + num(x.m && x.m.gmlmyteam_id)); return K.make({name: FIRST[h % 8] + ' ' + LAST[(h >>> 4) % 8], stars: Math.max(3, Math.min(5, Math.round(num(x.s.stars, 4))))}, x.pos); }
  function same(a, b) { var g = {OLB: 'LB', MLB: 'LB', LB: 'LB', CB: 'DB', DB: 'DB', FS: 'S', SS: 'S'}; return (g[a] || a) === (g[b] || b); }
  function teams(m) { var out = []; for (var i = 0; i < root.ds_list_size(m.gmlteamlist); i++) { var t = root.ds_list_find_value(m.gmlteamlist, i); if (C.exists(t)) out.push(t); } return out; }
  function roster(m, t) { var r = root.rb_dynasty_from_team(t); return Array.isArray(r) ? r : null; }
  function find(m, r) { // his roster entry now: his school first, then everywhere (he may have transferred)
    var list = teams(m), i, ros, p; list.sort(function (a, b) { return (num(C.get(b, 'uid')) === r.uid) - (num(C.get(a, 'uid')) === r.uid); });
    for (i = 0; i < list.length; i++) { ros = roster(m, list[i]); p = ros && ros.filter(function (q) { return q && q.name === r.n && (!r.id || String(q.id) === r.id); })[0]; if (p) { r.uid = num(C.get(list[i], 'uid')); r.school = String(C.get(list[i], 'name') || ''); r.id = String(p.id); return p; } }
    return null;
  }
  function choose(m, n) { // a named rivalry on the schedule, else your set rival, else the best team you play
    var me = num(m.gmlmyteam_id), foes = [], w, f, t, i; for (w = 1; w <= 20; w++) { try { f = root.gml_Script_s_get_human_fixture_by_week(m, m, w); if (!C.exists(f)) continue; i = num(C.get(f, 'home_team'), -1); if (i === me) i = num(C.get(f, 'away_team'), -1); t = i >= 0 && root.gml_Script_s_get_team_by_id(m, m, i); if (t && C.exists(t)) foes.push({uid: i, t: t, named: !!(root.RBC27Rivalries && root.RBC27Rivalries.name(me, i)), set: num(C.get(m.gmlmyteam, 'rival'), -3) === i, pr: num(C.get(t, 'rb_nil_prestige'), 50)}); } catch (_) {} }
    return foes.sort(function (a, b) { return b.set - a.set || b.named - a.named || b.pr - a.pr; })[n || 0] || null;
  }
  function enroll(x, r, nth) { // nth: another team on your schedule (rl27-beef.js)
    var m = x.m, foe = choose(m, nth), year = num(m.gmlyear, 1); if (!foe) return false;
    var ros = roster(m, foe.t); if (!ros && root.rb_dynasty_generate_roster) ros = root.rb_dynasty_generate_roster(m, foe.t, year); if (!Array.isArray(ros)) return false;
    var men = ros.filter(function (p) { return p && same(p.pos, r.pos); }).sort(function (a, b) { return num(a.age) - num(b.age); }), p = men[0]; if (!p) return false;
    var bars = ['Speed', 'Strength', 'Skill', 'Stamina'], top = {}, mine = C.player(m), key = {Speed: 'speed', Strength: 'strength', Skill: 'skill', Stamina: 'stamina'};
    bars.forEach(function (k) { top[k] = Math.max.apply(null, men.map(function (q) { return num(q['rb' + k], 3); })); });
    p.name = r.n; p.age = Math.min(num(p.age, 18), Math.max(18, num(C.get(mine, 'age'), 18))); p.stars = Math.max(num(p.stars), r.stars); p.potential = Math.max(num(p.potential), 4.5); r.pos = p.pos;
    bars.forEach(function (k) { p['rb' + k] = Math.min(10, Math.max(num(p['rb' + k], 3), top[k], Math.round((num(C.get(mine, key[k]), 5) + top[k]) / 2))); p['rbMax' + k] = Math.min(10, Math.max(num(p['rbMax' + k], 6), p['rb' + k] + 2)); });
    root.rb_dynasty_save_roster(foe.t, ros, year); r.uid = foe.uid; r.id = String(p.id); r.school = String(C.get(foe.t, 'name') || ''); r.log.unshift('Signed with ' + r.school); return true;
  }
  function ensure(x) {
    if (!live(x)) return null; var r = x.j.rival27; if (x.setup) { var st = root.RBC27CareerRecruit && root.RBC27CareerRecruit.state(); return r || (st ? school(x.s, st) : null); }
    if (!r) r = x.j.rival27 = fresh(x); if (x.pro) { if (r.pid == null) draft(x); return r; } if (r.uid == null) enroll(x, r); else if (!r.gone && num(x.m.gmlmyteam_id) === r.uid) find(x.m, r); return r;
  }
  var KEYS = ['attempts', 'complete', 'yards', 'touchdowns', 'int', 'sacks', 'tackles', 'rush_attempts', 'rush_yards', 'rush_touchdowns'];
  function mine(x) { var p = C.player(x.m), s = {}; if (x.pro) s = x.pro.player && x.pro.player.stats || {}; else KEYS.forEach(function (k) { s[k] = num(C.get(p, 'season_' + k)); }); return {pos: x.pos, s: s}; }
  function his(x, r) { var p = x.pro ? pro(r) : find(x.m, r); return p ? {pos: p.pos, s: (x.pro ? p.seasonStats : p.stats) || {}, p: p} : null; }

  // ---- The NFL -------------------------------------------------------------------------------------------
  function pro(r) { var s = root.RBC27ProLeague && root.RBC27ProLeague.state(), out = null; r.club = -1; if (!s) return null; s.teams.some(function (t, i) { var p = t.filter(function (q) { return q.id === r.pid; })[0]; if (p) { out = p; r.club = i; } return !!p; }); return out || s.market.filter(function (q) { return q.id === r.pid; })[0] || null; }
  // You both enter the same draft. Called before draft night, so his pick is on the board.
  function draft(x, other) { // other: a rival you earned, he comes in with your class too
    var r = other || x.j.rival27, s = !x.preview && root.RBC27ProLeague && root.RBC27ProLeague.state(), log = s && (s.rbDrafts || []).slice(-1)[0], q = x.pro; if (!r || !s || !q || r.pid != null) return null;
    var me = name(x), all = {}; s.teams.concat([s.market]).forEach(function (t) { t.forEach(function (p) { all[p.name + '|' + p.pos] = p; }); });
    var picks = (log && log.picks || []).filter(function (k) { return k.name !== me && !(x.j.rival27 && other && k.name === x.j.rival27.n) && all[k.name + '|' + k.pos]; }), mine = num(q.entry && q.entry.pick) || 224, k = picks.filter(function (p) { return p.name === r.n; })[0];
    if (!k) { k = picks.filter(function (p) { return same(p.pos, r.pos); }).sort(function (a, b) { return Math.abs(a.n - mine) - Math.abs(b.n - mine); })[0] || picks.sort(function (a, b) { return Math.abs(a.n - mine) - Math.abs(b.n - mine); })[0]; if (!k) return null; }
    var p = all[k.name + '|' + k.pos]; p.name = r.n; p.last = r.n.split(' ').slice(1).join(' ') || r.n; k.name = r.n; r.pos = p.pos; if (r.school) { k.school = r.school; k.uid = r.uid; if (p.college) { p.college.school = r.school; p.college.uid = r.uid; } }
    p.ovr = Math.max(num(p.ovr), 79); r.pid = p.id; r.pick = k.n; r.club = k.club; r.log.unshift('Drafted #' + k.n + ' by the ' + root.RBC27Franchise.club(k.club).mascot); if (!other) post(x.s, r, 'drafted', me); return r;
  }

  // ---- The week turns -----------------------------------------------------------------------------------------
  function played(x, r) { // did you just face each other? {us, them}
    try {
      if (x.pro) { var s = root.RBC27ProLeague.state(), me = x.pro.club, g = s.weeks[num(x.pro.week) - 2 + (x.pro.finished ? 1 : 0)], f = g && g.filter(function (q) { return q.home === me && q.away === r.club || q.away === me && q.home === r.club; })[0]; return f && Number.isFinite(f.h) && Number.isFinite(f.a) ? {us: f.home === me ? f.h : f.a, them: f.home === me ? f.a : f.h} : null; }
      var w = num(x.m.gmlweek) - 1, fx = w >= 1 && root.gml_Script_s_get_human_fixture_by_week(x.m, x.m, w); if (!C.exists(fx)) return null; var h = num(C.get(fx, 'home_team')), a = num(C.get(fx, 'away_team')); if (h !== r.uid && a !== r.uid) return null;
      var hs = num(C.get(fx, 'home_score'), -1), as = num(C.get(fx, 'away_score'), -1); return hs < 0 || as < 0 ? null : h === r.uid ? {us: as, them: hs} : {us: hs, them: as};
    } catch (_) { return null; }
  }
  H.week('rl27rival', function (x) {
    if (!live(x) || x.setup) return; var r = ensure(x); if (!r || r.gone) return; var a = mine(x), b = his(x, r), me = name(x);
    if (!b) { r.lost = num(r.lost) + 1; if (r.lost > 3) { r.gone = 1; r.log.unshift('He left football'); } return; } r.lost = 0;
    var year = x.pro ? 'n' + num(x.pro.year) : 'c' + num(x.m.gmlyear, 1), met = played(x, r), q = K.week(r, A.points(a), A.points(b), year), won = met ? K.met(r, met.us, met.them) : null; r.lastWon = q.won; r.lastLine = A.statLine(b); apply(x.s, q.fx);
    if (q.crown) { x.s.clout = Math.max(0, Math.min(100, num(x.s.clout) + (q.crown === 'me' ? 6 : -1))); post(x.s, r, q.crown === 'me' ? 'lostcrown' : 'crown', me); if (q.crown === 'me' && H.news) H.news(x, 'BEST IN THE CLASS', me + ' outplays ' + r.n + ' over the season.'); }
    else if (won != null) post(x.s, r, won ? 'lost' : 'beat', me); else if (q.won != null && (q.stake || rnd() < 0.4)) post(x.s, r, q.won ? 'behind' : 'ahead', me, r.lastLine);
  });

  function colors(x, r) { // his shirt, not yours
    var c; if (x.setup) return {primary: '#7a2430', helmet: '#ffffff'}; if (x.pro) { c = r.club >= 0 && root.RBC27Franchise.club(r.club); return c ? {primary: '#' + c.primary, helmet: '#' + c.helmet} : {primary: '#444a5c', helmet: '#ffffff'}; }
    c = root.RBC27TeamMenus && root.RBC27TeamMenus.colorFor && root.RBC27TeamMenus.colorFor(r.uid); return c ? {primary: '#' + c.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''), helmet: '#ffffff'} : {primary: '#444a5c', helmet: '#ffffff'};
  }
  // ---- His page ---------------------------------------------------------------------------------------------------
  function act(x, r, kind) { return function () { if (!H.spend(1)) return; r.stake = kind; post(x.s, r, kind, name(x)); H.save(); H.toast(kind === 'call' ? 'He saw it. Now outplay him this week.' : 'Class act. The league noticed.'); H.refresh(); }; }
  H.page('rival', function (x) {
    var r = null; try { r = ensure(x); } catch (e) { C.warn('rival', e); } if (!r) return {title: 'YOUR RIVAL', extra: B(60, 80, 360, 60) + ui.para('Nobody in your class is close enough yet. Play a game and check back.', 78, 98, 326, 2, 8)};
    var hs = x.setup, a = hs ? null : mine(x), b = hs ? null : his(x, r), me = name(x), q = b && b.p, look = {name: r.n, pos: r.pos === 'LB' ? 'OLB' : r.pos}; if (q && q.skin != null) look.face = [num(q.skin), num(q.face_x), num(q.face_y), 0];
    var club = ui.team(x), out = '', pa = hs ? r.hs ? r.hs.me / r.hs.n : 0 : A.points(a), pb = hs ? r.hs ? r.hs.him / r.hs.n : 0 : b ? A.points(b) : 0;
    out += B(8, 34, 150, 122) + ui.portrait(x, 45, 38, 72) + T(me.toUpperCase(), 12, 112, 142, 14, 9, gold, 'center') + T(club.name, 12, 126, 142, 12, 7, muted, 'center') + T(x.pos, 12, 139, 142, 12, 8, '#fff', 'center') + (hs ? '' : ui.logo(club.uid, 12, 38, 26, !!x.pro));
    out += B(322, 34, 150, 122) + ui.person(Object.assign({}, x, {teamColors: colors(x, r)}), look, 361, 38, 72) + T(r.n.toUpperCase(), 326, 112, 142, 14, 9, red, 'center') + T(hs ? r.from : x.pro ? r.club >= 0 ? root.RBC27ProLeague.team(r.club) : 'FREE AGENT' : r.school || '', 326, 126, 142, 12, 7, muted, 'center') + T(r.pos + '   ' + '★★★★★'.slice(0, r.stars), 326, 139, 142, 12, 8, '#fff', 'center') + (hs ? '' : ui.logo(x.pro ? r.club : r.uid, 442, 38, 26, !!x.pro));
    out += B(163, 34, 154, 122) + T(K.mood(r.heat), 163, 38, 154, 15, 10, r.heat >= 55 ? red : gold, 'center') + ui.bar(173, 55, 134, 5, r.heat, 100, r.heat >= 55 ? red : gold);
    [['WEEKS WON', r.duel.me, r.duel.him], ['HEAD TO HEAD', r.h2h.me, r.h2h.him], ['CLASS CROWNS', r.crowns.me, r.crowns.him], [hs ? 'AVG GRADE' : 'SEASON PTS', hs ? pa.toFixed(1) : Math.round(pa), hs ? pb.toFixed(1) : Math.round(pb)]].forEach(function (v, i) { var y = 65 + i * 22; out += T(v[0], 163, y, 154, 20, 7, muted, 'center') + T(v[1], 170, y, 40, 20, i === 3 ? 9 : 12, num(v[1]) >= num(v[2]) ? green : '#fff') + T(v[2], 270, y, 40, 20, i === 3 ? 9 : 12, num(v[2]) > num(v[1]) ? red : '#fff', 'right'); });
    out += B(8, 160, 230, 72) + T(hs ? 'HIS LAST GAME' : 'THIS SEASON', 16, 163, 214, 13, 8, gold) + (hs ? T(r.lastLine || 'Kickoff is still ahead.', 16, 178, 214, 14, 8) : T('YOU  ' + (A.statLine(a) || 'No stats yet'), 16, 178, 214, 13, 7) + T('HIM  ' + (b && A.statLine(b) || 'No stats yet'), 16, 192, 214, 13, 7)) + T(r.log[0] || (r.pick ? 'Drafted #' + r.pick : 'Same class, same position.'), 16, 212, 214, 13, 7, muted);
    var used = !!r.stake; out += H.button(ui.cell(T(r.stake === 'call' ? 'CALLED OUT' : 'CALL HIM OUT', 8, 3, 210, 15, 9) + T('Outplay him this week for fans. Lose and it costs you.', 8, 18, 214, 12, 6, muted)), 243, 160, 229, 34, used || x.time < 1 || r.gone ? null : act(x, r, 'call'), r.stake === 'call' ? 'j-selected' : 'j-tab', true, {'aria-label': 'CALL HIM OUT'}) +
      H.button(ui.cell(T(r.stake === 'respect' ? 'RESPECT SHOWN' : 'SHOW RESPECT', 8, 3, 210, 15, 9) + T('Cools things down. Good for your reputation if you win.', 8, 18, 214, 12, 6, muted)), 243, 198, 229, 34, used || x.time < 1 || r.gone ? null : act(x, r, 'respect'), r.stake === 'respect' ? 'j-selected' : 'j-tab', true, {'aria-label': 'SHOW RESPECT'});
    return {title: 'YOUR RIVAL', extra: out, footer: H.button('SNAPGRAM', 366, 237, 104, 28, function () { H.open('snapgram'); }, 'j-tab')};
  });
  api.line = function (x) { var r = api.of(x.s); return r ? r.n + '   ' + r.duel.me + '-' + r.duel.him : 'Somebody in your class wants your spot'; };
})(typeof window !== 'undefined' ? window : globalThis);
