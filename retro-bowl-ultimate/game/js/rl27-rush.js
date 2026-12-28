/*
 * RL 27 pass rush stats: what a lineman does to a game without a sack.
 *
 * Every defender is watched on every pass (rules: rl27-rush-core.js): pressures,
 * hits, hurries, pass rush wins, throws he spoiled, double teams, tackles for
 * loss and run stops. Your own count goes on your player's map (stat_career_*,
 * like pass breakups), so the game grade, recruiting, bonuses, practice goals and
 * season totals all read it. PRESSURE! or QB HIT! shows over your man.
 *
 * Linemen's and linebackers' side of DETAILED STATS (rl27-detail.js, phone > MY STORY, or the stats page): season, last
 * game with your whole front, and the NFL leaders. Saved in journey.rush27:
 * log (last six games) and pro (NFL seasons by year). Offline only.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, C = root.RBC27Career, H = root.RBC27Journey, K = root.RL27RushCore, D = root.RBDefense, M = root.RBC27CareerMatchday, ID = 'rl27Rush'; if (!R || !C || !K || !D || !M || root.RL27Rush) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 pressures and pass rush stats', default: true, online: 'off'});
  var api = root.RL27Rush = {enabled: true, log: [], heard: [], lastSack: null, game: game, season: season}, num = K.num, p = null, busy = false;
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object') return id; try { return (root.GetWithArray(id) || [])[0] || null; } catch (_) { return null; } }
  function has(m) { return m != null && m !== -4 && m !== -1 && C.exists(m); }
  function far(a, b) { return Math.hypot(num(a.x) - num(b.x), num(a.y) - num(b.y)); }
  function off(c) { return !api.enabled || !R.on(ID) || R.online() || root.RL27OT7 && root.RL27OT7.live || num(c.gmlkicking) || c.rbLivePunt || num(c.gmldown) < 1 || num(c.gmldown) > 4; }

  // ---- The game's book: every defender by his roster map ---------------------------------------------
  function game(c) { c = c || R.controller(); return c ? c.rl27Rush || (c.rl27Rush = {men: {}}) : {men: {}}; }
  function entry(c, q) { var g = game(c), m = q.gmlpmap, k = String(m); if (!g.men[k]) g.men[k] = {n: (String(C.get(m, 'fname') || '').charAt(0) + ' ' + String(C.get(m, 'lname') || '')).trim(), pos: num(q.gmlposition), side: side(q, c), line: {}}; return g.men[k]; }
  function side(q, c) { return q.gmloffense ? num(c.gmlpossession) : 1 - num(c.gmlpossession); }
  function give(c, q, o) {
    if (!Object.keys(o).length || !has(q.gmlpmap)) return; var e = entry(c, q); K.add(e.line, o); if (!M.mine(q, c)) return; e.me = 1;
    K.KEYS.forEach(function (k) { if (o[k]) C.set(q.gmlpmap, K.map(k), num(C.get(q.gmlpmap, K.map(k))) + o[k]); });
  }
  function word(q, text) { root.gml_Script_s_fieldtxt(q, q, text); list(0x72).forEach(function (t) { if (t.gmltxt === text) t.gmlcolour = 0x4ad6ff; }); api.log.push(text); }

  // ---- One play --------------------------------------------------------------------------------------------
  function stat(q, k) { return num(C.get(q.gmlpmap, 'stat_' + k)); }
  function begin(c, t) { p = {t: t, c: c, line: num(c.gmlx_scrim), dir: num(c.gmldrivedir) === -1 ? -1 : 1, thrown: -1, held: 0, run: false, done: false, told: false, men: list(0x6d).filter(function (q) { return !q.gmloffense && has(q.gmlpmap); }).map(function (q) { return {q: q, m: K.man(), tackles: stat(q, 'tackles'), sacks: stat(q, 'sacks'), dl: num(q.gmlposition) === 6}; })}; }
  function watch(c, b, late) {
    var qb = p.qb; if (!qb || qb.gmldead) return; var ol = list(0x6c).filter(function (o) { return num(o.gmlposition) === 5 && !o.gmldead && num(o.gmlanim) !== 4; });
    p.men.forEach(function (e) {
      var q = e.q, d = far(q, qb), near; if (q.gmldead || num(q.gmlanim) === 4) return; if (late != null) { var was = e.m.hit; K.step(e.m, {late: late, d: d}); if (e.m.hit && !was) tell(c, e, 'QB HIT!'); return; }
      near = ol.filter(function (o) { return far(o, q) < 20; }); K.step(e.m, {d: d, past: (p.line - num(q.x)) * p.dir, engaged: !!(one(q.gmltackling) && one(q.gmltackling).gmloffense) || near.some(function (o) { return one(o.gmltackling) === q; }), linemen: near.length});
    });
  }
  function tell(c, e, text) { if (p.told || !M.mine(e.q, c)) return; p.told = true; word(e.q, text); }
  function step(c) {
    if (num(c.gmlstate) !== 2 || off(c)) return; var b = D.ball(), s = b ? num(b.gmlstate) : -1, t = num(c.gmlplaystart_time); if (!b || s === 0 || s === 18) return; if (!p || p.t !== t || p.c !== c) begin(c, t); if (p.done) return;
    var h = b.gmlholder && b.gmlholder !== -4 ? one(b.gmlholder) : null;
    if (s === 2 && h && h.gmloffense && num(h.gmlposition) === 1) { p.qb = h; p.held++; return watch(c, b); }
    if (s === 5 && h && h.gmloffense && h === p.qb && p.thrown < 0) { p.loose = true; if ((p.line - num(h.x)) * p.dir > 0) watch(c, b); return; } // out of the pocket, still behind the line
    if (s === 19 || s === 5 && h && h.gmloffense && h !== p.qb && p.thrown < 0) { p.run = true; return; }
    if (s === 3 && p.thrown < 0) { p.thrown = 0; p.men.forEach(function (e) { if (e.m.close) tell(c, e, 'PRESSURE!'); }); }
    if (p.thrown >= 0) { p.thrown++; watch(c, b, p.thrown); }
    if ([4, 6, 7, 9, 11].indexOf(s) < 0 || p.thrown >= 0 && p.thrown <= K.LATE && s !== 11 && s !== 9) return; p.done = true; settle(c, b, s, h);
  }
  function settle(c, b, s, h) { // the play is over: write it down
    var passed = p.held > 0 && !p.run, gain = (num(s === 4 ? b.gmlxdead : b.x) - p.line) * p.dir / 20, end = s === 7 ? 'inc' : s === 9 ? 'int' : p.thrown >= 0 ? 'done' : 'other', ran = p.run || p.loose && p.thrown < 0, told = {c: c, t: p.t, passed: passed, end: end, gain: gain, qb: p.qb || null, defense: 1 - num(c.gmlpossession), men: []};
    p.men.forEach(function (e) {
      if (!has(e.q.gmlpmap)) return; var sacked = stat(e.q, 'sacks') > e.sacks, o = passed ? K.pass(e.m, sacked ? 'sack' : end, e.dl) : {}; if (sacked) o.sacks = 1;
      if (stat(e.q, 'tackles') > e.tackles) { o.tackles = 1; if (s === 4 && !sacked) K.add(o, K.tackle(gain, ran)); } give(c, e.q, o); if (sacked) { told.end = 'sack'; api.lastSack = {c: c, t: p.t, q: e.q}; } if (o.pressures) told.men.push(Object.assign({q: e.q}, o)); if (o.pressures && !sacked && s !== 6 && !p.told) tell(c, e, 'PRESSURE!');
    });
    api.heard.forEach(function (f) { try { f(told); } catch (x) { console.warn('[RL27] rush news', x); } });
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { p = null; if (!busy) console.warn('[RL27] pass rush', e); busy = true; } return v; });

  // ---- After the game -------------------------------------------------------------------------------------------
  function life() { var h = root.global && root.global.rbCareerHS, m = R.master(); if (h && h.stage === 'game' && !(root.RL27OT7 && root.RL27OT7.run)) return h; if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return C.playerSeason(m) ? C.state(m) : null; } catch (_) { return null; } }
  function proYear() { try { var x = H.context(); return x && x.pro ? num(x.pro.year) : 0; } catch (_) { return 0; } }
  function book(c) { // before the native full time clears the stats
    var s = life(); if (!s || !s.journey || ['DL', 'LB'].indexOf(s.position) < 0) return null; var i = num(c.gmlhuman_team) ? 1 : 0, g = game(c), map = M.statMap(c, s.position), line = {}, all = Object.keys(g.men).map(function (k) { return g.men[k]; }), top = function (l) { return l.sort(function (a, b) { return num(b.line.pressures) - num(a.line.pressures) || num(b.line.rushWins) - num(a.line.rushWins); }); };
    if (has(map)) { K.KEYS.forEach(function (k) { line[k] = num(C.get(map, K.map(k))); }); line.sacks = num(C.get(map, 'stat_sacks')); line.tackles = num(C.get(map, 'stat_tackles')); } if (!line.rushes && !line.tackles) return null;
    var small = function (e) { return {n: e.n, me: e.me ? 1 : 0, p: num(e.line.pressures), h: num(e.line.qbHits), s: num(e.line.sacks), r: num(e.line.rushes), w: num(e.line.rushWins)}; };
    return {nerve: root.RL27Nerves ? Math.round(root.RL27Nerves.of(c, 1 - i)) : 0, opp: String(c.gmlteam_name[1 - i] || ''), us: num(c.gmlteam_score[i]), them: num(c.gmlteam_score[1 - i]), line: line, front: top(all.filter(function (e) { return e.side === i && (e.pos === 6 || e.me); })).slice(0, 5).map(small), foe: top(all.filter(function (e) { return e.side !== i && e.pos === 6; })).slice(0, 1).map(small)[0] || null};
  }
  var POSTS = ['Box score says {S} for {L}. The film says {P} pressures. Go watch the film.', '{L} finished with {P} pressures. That quarterback is going to hear footsteps in his sleep.', 'Everybody counts sacks. I count {P} pressures from {L}. That is how you wreck a game plan.'];
  function file(s, n, year) {
    var j = s.journey, r = j.rush27 || (j.rush27 = {log: []}); r.log.unshift(n); r.log = r.log.slice(0, 6); if (year) { r.pro = r.pro || {}; r.pro[year] = K.add(r.pro[year] || {g: 0}, n.line); r.pro[year].g++; }
    var F = root.RL27Fans; if (F && num(n.line.pressures) >= 5 && num(n.line.sacks) <= 1) { var last = String(s.lname || ''); if (!last) try { last = String(C.get(C.player(R.master()), 'lname') || ''); } catch (_) {} if (last) F.add(s, [{kind: 'hot', mood: 'good', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: POSTS[Math.floor(Math.random() * POSTS.length)].replace('{S}', num(n.line.sacks) ? '1 sack' : '0 sacks').replace('{L}', last).replace('{P}', n.line.pressures)}]); }
  }
  api.file = file;
  R.matchEnd.listen('rl27/rush', {before: function () { try { var c = R.controller(), n = c && c.gmlteam_score && !off0() ? book(c) : null; return n ? {n: n, year: proYear(), hs: !!(root.global.rbCareerHS)} : null; } catch (e) { console.warn('[RL27] pass rush', e); return null; } },
    after: function (_, q) { if (!q) return; try { var h = root.global.rbCareerHS, m = R.master(), s = q.hs ? h : C.state(m); if (!s || !s.journey) return; file(s, q.n, q.year); if (!q.hs) C.save(s, m); } catch (e) { console.warn('[RL27] pass rush', e); } }});
  function off0() { return !api.enabled || !R.on(ID) || R.online(); }

  // ---- The page --------------------------------------------------------------------------------------------------
  if (!H || !H.ui) return; var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df';
  function season(x) { // this season's line, wherever he plays
    var r = x.j.rush27 || {log: []}; if (x.pro) return r.pro && r.pro[num(x.pro.year)] || {g: 0}; var st = root.RBC27CareerRecruit && root.global.rbCareerHS && root.RBC27CareerRecruit.state && root.RBC27CareerRecruit.state();
    if (x.setup) { var out = {g: 0}; (st && st.games || []).forEach(function (g) { K.add(out, g); out.g++; }); return out; } return x.s.season || {g: 0};
  }
  function pct(v) { return Math.round(v * 100) + '%'; }
  function tiles(l, y) { return [['PRESSURES', l.pressures, gold], ['SACKS', l.sacks, '#fff'], ['QB HITS', l.qbHits, '#fff'], ['HURRIES', l.hurries, '#fff'], ['THROWS SPOILED', l.forced, mint]].map(function (q, i) { return B(10 + i * 92.5, y, 90, 50) + T(num(q[1]), 10 + i * 92.5, y + 6, 90, 24, 16, q[2], 'center') + T(q[0], 10 + i * 92.5, y + 33, 90, 12, q[0].length > 10 ? 6 : 7, dim, 'center'); }).join(''); }
  function rates(l, y) { // your bar, with a tick at what a good starter does
    return [['PASS RUSH WINS', K.rate(l), num(l.rushWins) + ' OF ' + num(l.rushes), 0.15], ['PRESSURE RATE', K.pressRate(l), num(l.pressures) + ' OF ' + num(l.rushes), 0.11]].map(function (q, i) { var x = 10 + i * 232, w = 210; return B(x, y, 228, 38) + T(q[0], x + 8, y + 3, 120, 13, 8, '#fff') + T(q[2], x + 120, y + 3, 100, 13, 7, dim, 'right') + B(x + 8, y + 19, w, 8, 'var(--j-well,#160e28)') + B(x + 8, y + 19, Math.max(0, Math.min(1, q[1] / 0.4)) * w, 8, q[1] >= q[3] ? mint : gold) + B(x + 8 + w * q[3] / 0.4, y + 17, 1.5, 12, '#fff') + T(pct(q[1]), x + 8, y + 27, 60, 10, 6, dim) + T('GOOD STARTER ' + pct(q[3]), x + 98, y + 27, 122, 10, 6, dim, 'right'); }).join('');
  }
  function more(l, y) { return [['TFL', l.tfl], ['RUN STOPS', l.runStops], ['DOUBLE TEAMS', l.doubled], ['TACKLES', l.tackles]].map(function (q, i) { return B(10 + i * 115.6, y, 113, 24) + T(q[0], 16 + i * 115.6, y, 74, 24, 7, dim) + T(num(q[1]), 88 + i * 115.6, y, 30, 24, 11, '#fff', 'right'); }).join(''); }
  function leaders(x) {
    var st = root.RBC27ProLeague && root.RBC27ProLeague.state(), l = [], me = x.pro && x.pro.player, mine = season(x), games = Math.max(0, num(x.pro && x.pro.week) - 1); (st && st.teams || []).forEach(function (t, club) { (t || []).forEach(function (q) { if (!q || q.retired || ['DL', 'EDGE', 'LB', 'OLB'].indexOf(q.pos) < 0 || me && q.id === me.id) return; var s = q.seasonStats || {}; if (num(s.sacks) || num(s.tackles)) l.push({n: q.name, club: club, s: num(s.sacks), p: K.guess(s.sacks, games, q.ovr, q.id)}); }); });
    if (num(mine.rushes)) l.push({n: 'YOU', club: x.pro.club, s: num(mine.sacks), p: num(mine.pressures), me: 1}); l.sort(function (a, b) { return b.p - a.p || b.s - a.s; }); return l;
  }
  api.page = function (x) {
    var fr = H.frame(), tabs = [['SEASON', 'season'], ['LAST GAME', 'game']], r = x.j.rush27 || {log: []}, l = season(x), out, n = r.log[Math.min(num(fr.at), Math.max(0, r.log.length - 1))], w; if (x.pos === 'LB' && root.RL27Detail) tabs.push(['COVERAGE', 'cover']); if (x.pro) tabs.push(['NFL LEADERS', 'league']); var tab = fr.tab || 'season'; w = 460 / tabs.length;
    out = tabs.map(function (q, i) { return H.button(q[0], 10 + i * w, 34, w - 4, 25, function () { fr.tab = q[1]; }, tab === q[1] ? 'j-selected' : 'j-tab'); }).join('');
    if (tab === 'cover') out += root.RL27Detail.coverage(x); else if (tab === 'season') out += tiles(l, 63) + rates(l, 117) + more(l, 159) + B(10, 187, 460, 44, 'var(--j-ink,#211930)') + T(num(l.g) + (num(l.g) === 1 ? ' GAME' : ' GAMES'), 18, 190, 200, 16, 8, gold) + T((num(l.g) ? (num(l.pressures) / num(l.g)).toFixed(1) : '0') + ' PRESSURES A GAME', 240, 190, 222, 16, 8, gold, 'right') + T(K.say(l), 18, 207, 444, 18, 8, '#fff');
    else if (tab === 'game') {
      if (!n) out += T('Play a game and your pass rush report shows up here.', 10, 110, 460, 30, 9, dim, 'center'); else {
        out += tiles(n.line, 63) + B(10, 117, 262, 114) + T('YOUR FRONT', 18, 120, 90, 13, 8, gold) + T('PRESS', 118, 120, 38, 13, 6, dim, 'right') + T('HITS', 158, 120, 30, 13, 6, dim, 'right') + T('SACKS', 190, 120, 34, 13, 6, dim, 'right') + T('WINS', 228, 120, 36, 13, 6, dim, 'right');
        n.front.forEach(function (q, i) { var y = 135 + i * 18, ink = q.me ? gold : '#fff'; out += T(q.me ? 'YOU' : q.n, 18, y, 104, 17, 8, ink) + T(q.p, 118, y, 38, 17, 9, ink, 'right') + T(q.h, 158, y, 30, 17, 9, '#fff', 'right') + T(q.s, 190, y, 34, 17, 9, '#fff', 'right') + T(q.w, 228, y, 36, 17, 9, '#fff', 'right'); });
        out += B(276, 117, 194, 114) + T((n.us > n.them ? 'W ' : n.us < n.them ? 'L ' : 'T ') + n.us + '-' + n.them + '  ' + n.opp.toUpperCase(), 284, 120, 178, 14, 8, n.us > n.them ? mint : '#ff9a8f') + [['WIN RATE', pct(K.rate(n.line))], ['TFL', num(n.line.tfl)], ['RUN STOPS', num(n.line.runStops)], ['DOUBLED', num(n.line.doubled)]].map(function (q, i) { var X = 284 + i % 2 * 92, Y = 136 + (i >> 1) * 14; return T(q[0], X, Y, 58, 13, 7, dim) + T(q[1], X + 54, Y, 30, 13, 8, '#fff', 'right'); }).join('') + ui.para(K.say(n.line), 284, 168, 178, 2, 7, '#fff') + (root.RL27NervesCore && num(n.nerve) >= 25 ? T('THEIR QB: ' + root.RL27NervesCore.word(n.nerve), 284, 198, 178, 13, 7, '#ff9a8f') : '') + (n.foe ? T('THEIR BEST: ' + n.foe.n.toUpperCase() + '  ' + n.foe.p + ' PRESSURES', 284, 214, 178, 13, 6, dim) : '');
      }
    } else { var all = leaders(x), show = all.slice(0, 7), mine = all.map(function (q) { return !!q.me; }).indexOf(true); if (mine >= 7) show = all.slice(0, 6).concat(all[mine]); out += T('PRESSURES', 330, 62, 70, 13, 7, dim, 'right') + T('SACKS', 412, 62, 50, 13, 7, dim, 'right'); if (!show.length) out += T('Leaders show up once the season starts.', 10, 110, 460, 30, 9, dim, 'center'); show.forEach(function (q, i) { var y = 76 + i * 22; out += B(10, y, 460, 20, q.me ? '#225046' : 'var(--j-pane,#281e3c)') + T(q.me ? mine + 1 : i + 1, 16, y, 24, 20, 8, q.me ? gold : dim) + ui.logo(q.club, 44, y + 1, 18, true) + T(q.n, 70, y, 240, 20, 9, q.me ? gold : '#fff') + T(q.p, 330, y, 70, 20, 10, '#fff', 'right') + T(q.s, 412, y, 50, 20, 10, '#fff', 'right'); }); }
    return {title: 'DETAILED STATS', extra: out, footer: tab === 'game' && r.log.length > 1 ? H.button('OLDER GAME', 340, 237, 130, 28, function () { fr.at = (num(fr.at) + 1) % r.log.length; }, 'j-tab') : ''};
  };
  H.page('rush27', api.page);
  api.tease = function (x) { if (x.pos !== 'DL' && x.pos !== 'LB') return ''; var l = season(x); return num(l.rushes) ? num(l.pressures) + ' pressures, ' + num(l.sacks) + ' sacks, ' + pct(K.rate(l)) + ' win rate' : ''; };
})(typeof window !== 'undefined' ? window : globalThis);
