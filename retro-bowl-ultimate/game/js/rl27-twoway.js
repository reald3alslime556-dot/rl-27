/*
 * RL 27 two-way player: play offense AND defense in the same game.
 *
 * Pick a second position on the other side of the ball in CREATE PLAYER. It is locked
 * after that, and to keep it at the next level a school has to offer you at both
 * positions (scout, portal, signed below). Saved as journey.two. In a game career-matchday asks
 * now(c) who you are; it is settled once per snap (sync), so a turnover in the
 * middle of a play never swaps you. Your roster man really changes position for
 * the snap, which is how the native lineup, stats and controls find him.
 *
 * Some counters mean two things (an interception thrown or caught, an OL's
 * blocks and a tackle), so those are kept apart per side (SHARED) and only your
 * main position's are on the man when the game is filed. The other side's line
 * goes along as line.two and in journey.twoLog. Offline, never in practice or 7-on-7.
 */
(function (root) {
  'use strict';
  var OFF = ['QB', 'RB', 'WR', 'TE', 'OL'], DEF = ['DL', 'EDGE', 'LB', 'DB', 'S'], SHARED = ['int', 'sacks', 'tackles', 'fumbles', 'return_yards', 'return_tds'];
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function choices(pos) { return OFF.indexOf(pos) >= 0 ? DEF.slice() : DEF.indexOf(pos) >= 0 ? OFF.slice() : []; }
  function second(s) { var t = s && s.journey && s.journey.two; return t && choices(s.position || 'QB').indexOf(t) >= 0 ? t : null; }
  // (a simulated second side plays a little below your main one)
  function native(t) { return t === 'EDGE' ? 'DL' : t; }
  function onDefense(pos) { return DEF.indexOf(pos) >= 0; }
  // Which of the two you are when this team has the ball.
  function side(main, two, ours) { return onDefense(main) === !ours ? main : native(two); }
  // Two jobs, one grade: your better side, plus a fifth of the other.
  function blend(a, b) { a = num(a); b = num(b); return Math.max(0, Math.min(18, Math.max(a, b) + Math.min(a, b) * 0.2)); }
  // The keys your main position does not use itself can go on the season line.
  function extra(main) { return main === 'QB' ? ['tackles'] : main === 'OL' ? ['int'] : onDefense(main) ? [] : ['int', 'sacks', 'tackles', 'return_yards', 'return_tds']; }
  function add(t, l) { Object.keys(l || {}).forEach(function (k) { if (typeof l[k] === 'number' && ['g', 'rating', 'compPct', 'longest'].indexOf(k) < 0) t[k] = num(t[k]) + l[k]; }); t.n = num(t.n) + 1; return t; }
  function text(l) { return l ? l.replace(/(^| )0 [A-Z]+(?= |$)/g, '').trim() : ''; }
  // ---- Does a school want you on both sides? -------------------------------------------------
  // Your level against theirs, how you have graded on the second side against what a man at
  // that level usually grades there (PAR: a 3 star school, 2 more points for every star)
  // and what that staff needs, which is its own fixed number for each school and position.
  var WANT = 55, GAMES = 2, PAR = {QB: 6, RB: 6.5, WR: 6.5, TE: 6.3, OL: 7.3, DL: 9, EDGE: 9, LB: 8.2, DB: 9.3, S: 9.1};
  function performance(l) { var S = root.RBC27CareerSenior; return S && l ? num(S.performance(l)) : 0; }
  function need(uid, two) { return (num(uid) * 37 + two.charCodeAt(0) * 11 + two.charCodeAt(two.length - 1) * 5) % 21 - 10; }
  function score(mine, stars, avg, uid, two) { return Math.round(52 + 6 * (num(mine) - num(stars)) + 4 * (num(avg) - PAR[two] - 2 * (num(stars) - 3)) + need(uid, two)); }
  function form(lines) { var sum = 0, w = 0; lines.forEach(function (l, i) { var x = 1 + 0.25 * i; sum += performance(l) * x; w += x; }); return {n: lines.length, avg: w ? sum / w : 0}; }
  // High school board: an offer is for your main position until they want both. It never gets taken back.
  function scout(st, two) {
    if (!st || !Array.isArray(st.rows)) return []; if (two === undefined) two = second(root.global && root.global.rbCareerHS); if (!two) { delete st.two; return []; }
    st.two = two; var f = st.twoForm = form((st.games || []).map(function (g) { return g && g.two; }).filter(Boolean)), fresh = [];
    st.rows.forEach(function (r) {
      r.twoScore = f.n ? score(num(st.ability) || num(st.stars), r.stars, f.avg, r.uid, two) : 0;
      if (r.offer && !r.walkOn && !r.both && f.n >= GAMES && r.twoScore >= WANT) { r.both = Math.max(1, num(st.week)); fresh.push(r.name); }
    });
    return fresh;
  }
  // What to say about one school: BOTH, CLOSE or NOT YET.
  function mood(st, r) { return r.both ? 'WANTS YOU THERE' : !st.twoForm || st.twoForm.n < GAMES ? 'STILL WATCHING' : r.twoScore >= WANT ? 'LIKES YOU THERE' : r.twoScore >= WANT - 10 ? 'CLOSE' : 'NOT SOLD YET'; }
  // The transfer portal. A school can also bring back a second position you had to give up.
  function wish(s) { var j = s && s.journey; return second(s) || (j && j.twoWas && choices(s.position || 'QB').indexOf(j.twoWas) >= 0 ? j.twoWas : null); }
  function portal(s, r, mine) {
    var two = wish(s), g = two && s.journey.twoLog, all = g && g.two === two && num(g.all && g.all.n) >= GAMES ? g.all : null; if (!all) return false;
    var one = {position: native(two)}; Object.keys(all).forEach(function (k) { if (typeof all[k] === 'number' && k !== 'n') one[k] = all[k] / all.n; });
    return score(mine, r.stars, performance(one), r.uid, two) >= WANT;
  }
  // You signed. both: undefined means an offer from before schools were asked, which keeps everything.
  function signed(s, both, school) {
    var j = s && s.journey, two = wish(s); if (!j || !two || both === undefined) return null;
    if (both) { j.two = two; delete j.twoWas; delete j.twoNote; } else { delete j.two; j.twoWas = two; j.twoNote = school || 'Your school'; } return !!both;
  }
  var api = {WANT: WANT, GAMES: GAMES, need: need, score: score, form: form, scout: scout, mood: mood, wish: wish, portal: portal, signed: signed, second: second, choices: choices, side: side, blend: blend, extra: extra, add: add, native: native, text: text, SHARED: SHARED, now: function () { return null; }, sync: function () {}, finish: function () {}, sim: function (s, rnd) {
    var t = second(s), S = root.RBC27CareerSenior; return t && S ? S.simulateLine(native(t), Math.max(1, (num(s.ability) || num(s.stars) || 3) - 0.8), rnd) : null;
  }};
  if (typeof module !== 'undefined' && module.exports) { module.exports = api; root.RL27TwoWay = api; return; }
  var R = root.RBC27, C = root.RBC27Career, H = root.RBC27Journey, ID = 'rl27TwoWay'; if (!R || !C || root.RL27TwoWay) return;
  root.RL27TwoWay = api;
  R.feature({id: ID, area: 'career', name: 'RL 27 two-way players', default: true, online: 'off'});

  function state() { var h = root.global && root.global.rbCareerHS; if (h) return h; try { return C.state ? C.state() : null; } catch (_) { return null; } }
  function drill() { var S = root.RBC27CareerStart; return !!(S && S.practice && S.practice()); }
  function on() { return R.on(ID) && !R.online() && !drill() && !(root.RL27OT7 && (root.RL27OT7.live || root.RL27OT7.run)); }
  function mine(s) { return on() ? second(s || state()) : null; }
  // The man on tonight's roster, whichever position he has right now.
  function man(c) {
    var l = c && c.gmlteam_roster && c.gmlteam_roster[num(c.gmlhuman_team)], h = root.global && root.global.rbCareerHS, i, q; if (l == null || !root.ds_exists(l, 2)) return null;
    for (i = 0; i < root.ds_list_size(l); i++) { q = root.ds_list_find_value(l, i); if (C.exists(q) && (h ? num(C.get(q, 'rb_career_hs')) === 1 : C.get(q, 'rb_career') != null)) return q; } return null;
  }
  function put(q, pos, role) { C.set(q, 'position', root.RBC27CareerSenior.positionId(pos)); C.set(q, 'rb_depth_pos', role != null ? role : pos === 'LB' ? 'OLB' : pos); }
  function flip(c, w, pos) { // change jobs: position, and the counters that mean two things
    var q = w.map, away = pos !== w.main, keep = {}; if (w.away === away) { if (w.pos !== pos) { put(q, pos, away ? null : w.role); w.pos = pos; } return; }
    SHARED.forEach(function (k) { keep[k] = num(C.get(q, 'stat_' + k)); C.set(q, 'stat_' + k, num(w.other[k])); }); w.other = keep; put(q, pos, away ? null : w.role); w.away = away; w.pos = pos;
  }
  api.active = function (c) { return !!(c && c.rl27Two && !c.rl27Two.done && mine()); };
  api.edge = function () { var c = R.controller(), w = c && c.rl27Two; return !!(w && !w.done && w.away && w.two === 'EDGE'); };
  api.now = function (c, main) { var w = c && c.rl27Two; return w && !w.done && w.main === main ? w.pos : null; };
  // Once per snap, before the lineup is made.
  api.sync = function (c, main) {
    if (!c) return; var w = c.rl27Two, two = mine(), us = num(c.gmlhuman_team), ball = num(c.gmlpossession); if (w && w.done) return;
    if (!two) { if (w) flip(c, w, w.main); return; }
    if (!w) { var q = man(c); if (!q) return; w = c.rl27Two = {map: q, main: main, pos: main, two: two, away: false, other: {}, role: C.get(q, 'rb_depth_pos')}; }
    if (w.main !== main || !C.exists(w.map)) return; w.two = two; w.used = 1; flip(c, w, side(main, two, us === ball));
  };
  // Full time: back to your own position before anyone reads the box score.
  api.finish = function (c) {
    var w = c && c.rl27Two; if (!w || w.done) return; if (!C.exists(w.map)) { w.done = true; return; } var S = root.RBC27CareerSenior;
    flip(c, w, w.main); var get = function (k) { var n = k.slice(5); return SHARED.indexOf(n) >= 0 ? w.other[n] : C.get(w.map, k); };
    w.line = S.statLine(native(w.two), get); w.line.g = S.performance(w.line); extra(w.main).forEach(function (k) { C.set(w.map, 'stat_' + k, num(C.get(w.map, 'stat_' + k)) + num(w.other[k])); });
    w.done = true; api.last = w; if (!(root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active && root.RBC27FranchiseMatch.active())) note(w.line, w.two); // an NFL week files its own once the league has saved
  };
  function stage() { return root.global && root.global.rbCareerHS ? 'HIGH SCHOOL' : H && (function () { try { var x = H.context(); return x && x.pro; } catch (_) { return 0; } })() ? 'NFL' : 'COLLEGE'; }
  function note(line, two, life) {
    var s = life || state(), j = s && s.journey, m = R.master(), year = stage() + (m && !(root.global && root.global.rbCareerHS) ? ' ' + num(m.gmlyear) : ''); if (!j) return; var g = j.twoLog; if (!g || g.key !== year || g.two !== two) g = j.twoLog = {key: year, two: two, all: g && g.two === two ? g.all : {}, year: {}};
    g.last = Object.assign({}, line); add(g.year, line); add(g.all, line);
  }
  api.note = note;
  // The other side of a simulated week.
  api.simmed = function (s) { var l = mine(s) ? api.sim(s, Math.random) : null; if (l) note(l, second(s)); return l; };
  // route runs ahead of every listener's `before`, so all of them read your main line.
  R.matchEnd.listen(ID, {route: function () { try { api.finish(R.controller()); } catch (e) { console.warn('[RL27] two-way', e); } }});
  // Left a game early: never leave him at the wrong position in the save.
  root.setInterval(function () {
    try { if (R.controller()) return; var m = C.master(), s = C.state && C.state(m); if (!s || !second(s) || root.global.rbCareerHS || !C.playerSeason(m)) return; var q = C.player(m), id = root.RBC27CareerSenior.positionId(s.position); if (C.exists(q) && num(C.get(q, 'position')) !== id) put(q, s.position); } catch (_) {}
  }, 1500);

  // ---- The page --------------------------------------------------------------------------------------
  if (!H || !H.page) return; var u = H.ui, NAME = {QB: 'QUARTERBACK', RB: 'RUNNING BACK', WR: 'RECEIVER', TE: 'TIGHT END', OL: 'LINEMAN', DL: 'D TACKLE', EDGE: 'EDGE', LB: 'LINEBACKER', DB: 'CORNER', S: 'SAFETY'};
  function tag(x) { return root.RL27PosTag ? root.RL27PosTag(x) : x.pos; }
  H.page('twoWay', function (x) {
    var open = !x.pro && (H.creating() || x.preview), list = choices(x.pos), two = second(x.s), S = root.RBC27CareerSenior, g = x.j.twoLog, out = '';
    function pick(t) { return function () { if (t) x.j.two = t; else delete x.j.two; H.save(); H.refresh(); }; }
    out += u.box(10, 34, 460, 40) + u.text(two ? tag(x) + '  +  ' + two : tag(x) + ' ONLY', 20, 36, 210, 36, 15, u.gold) + u.text(two ? 'You play both sides, every snap.' : 'You stay on one side of the ball.', 230, 36, 232, 36, 8, '#fff', 'right');
    if (!list.length) return {title: 'TWO-WAY PLAYER', extra: out + u.text('Kickers stick to kicking.', 10, 110, 460, 30, 11, u.muted, 'center')};
    if (!open) {
      var st = root.global && root.global.rbCareerHS && root.RBC27CareerRecruit && root.RBC27CareerRecruit.state && root.RBC27CareerRecruit.state(), off = st ? st.rows.filter(function (r) { return r.offer; }) : [], m = tag(x);
      var l1 = two ? st ? off.length ? off.filter(function (r) { return r.both; }).length + ' OF YOUR ' + off.length + ' OFFERS ARE FOR ' + m + ' AND ' + two : 'NO OFFERS YET' : 'YOUR TEAM HAS YOU AT BOTH POSITIONS' : x.j.twoNote ? String(x.j.twoNote).toUpperCase() + ' ONLY WANTED YOU AT ' + m : 'YOU CHOSE ONE POSITION WHEN YOU MADE YOUR PLAYER';
      var l2 = two ? st ? 'Sign with a school that offers you at both, or you give up ' + two + ' in college.' : x.pro ? 'You earned both jobs on the way up.' : 'If you transfer, the new school has to want you at both.' : x.j.twoNote && !x.pro ? 'A school in the transfer portal can want you at ' + x.j.twoWas + ' again.' : 'Two-way is picked in CREATE PLAYER when a career starts.';
      out += u.box(10, 80, 460, 62) + u.text(l1, 18, 86, 444, 22, 9, two ? u.green : u.gold, 'center') + u.text(l2, 18, 112, 444, 22, 9, '#fff', 'center');
    } else out += u.text(onDefense(x.pos) ? 'ALSO PLAY ON OFFENSE' : 'ALSO PLAY ON DEFENSE', 12, 80, 300, 14, 8, u.muted) + H.button('OFF', 10, 97, 73, 44, pick(null), two ? 'j-tab' : 'j-selected');
    if (open) list.forEach(function (t, i) { out += H.button(t, 87 + i * 77, 97, 74, 28, pick(t), two === t ? 'j-selected' : 'j-tab') + u.text(NAME[t], 87 + i * 77, 126, 74, 14, 6, u.muted, 'center'); });
    out += u.box(10, 148, 460, 82);
    if (g && S) {
      var row = function (l, v, y) { return u.text(l, 18, y, 100, 18, 8, u.gold) + u.text(text(S.lineText(Object.assign({}, v, {position: native(g.two)}))) || 'NOTHING YET', 122, y, 340, 18, 9); };
      out += u.text('YOUR ' + g.two + ' STATS', 18, 151, 300, 14, 8, u.muted) + row('LAST GAME', g.last, 167) + row(g.key, g.year, 186) + row('CAREER', g.all, 205);
    } else out += u.text('Your grade is your better side, plus extra for the other one.', 18, 158, 444, 18, 9) + u.text('To play both in college, a school has to offer you at both positions.', 18, 180, 444, 18, 9) + u.text('Every snap burns gas. Tap REST before a snap to sit out a drive.', 18, 202, 444, 18, 8, u.muted);
    var P = root.RL27TwoPlan; return {title: 'TWO-WAY PLAYER', extra: out, footer: !open && two && P ? P.footer(x) : ''};
  });
})(typeof window !== 'undefined' ? window : globalThis);
