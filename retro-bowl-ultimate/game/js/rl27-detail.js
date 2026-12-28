/*
 * RL 27 detailed stats, for every position: yards after contact, throws under
 * pressure, how open a receiver was, what a corner gave up, and so on
 * (rl27-detail-core.js has the lists). Counts your own player in the career
 * games you play; games you sim are not in here. Linemen and linebackers use
 * the pass rush page (rl27-rush.js); linebackers get a COVERAGE tab from here.
 *
 * Page 'detail27': phone > MY STORY > DETAILED STATS, or the stats page.
 * Saved in journey.detail27: {years: {key: line}, log: last six games}.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, C = root.RBC27Career, M = root.RBC27CareerMatchday, H = root.RBC27Journey, K = root.RL27DetailCore, S = root.RBC27CareerSenior, ID = 'rl27Detail'; if (!R || !D || !C || !M || !K || !S || root.RL27Detail) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 detailed stats', default: true, online: 'off'});
  var api = root.RL27Detail = {enabled: true, line: line, coverage: coverage}, num = K.num, p = null, warned = false;
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object') return id; try { return (root.GetWithArray(id) || [])[0] || null; } catch (_) { return null; } }
  function far(a, b) { return Math.hypot(num(a.x) - num(b.x), num(a.y) - num(b.y)); }
  function closest(q, a) { var d = 999; list(a).forEach(function (o) { if (!o.gmldead && num(o.gmlanim) !== 4) d = Math.min(d, far(o, q)); }); return d; }
  function line(c) { c = c || R.controller(); return c ? c.rl27Detail || (c.rl27Detail = {}) : {}; }
  function up(c, k, v) { var l = line(c); l[k] = num(l[k]) + (v == null ? 1 : v); }
  function top(c, k, v) { var l = line(c); l[k] = Math.max(num(l[k]), v); }
  function on(c) { return api.enabled && R.on(ID) && !R.online() && M.careerMatch() && !(root.RL27OT7 && root.RL27OT7.live); }
  function begin(c, pos) {
    var off = ['QB', 'RB', 'WR', 'TE', 'OL'].indexOf(pos) >= 0, me = list(off ? 0x6c : 0x6d).filter(function (q) { return M.mine(q, c); })[0] || null;
    p = {c: c, t: c.gmlplaystart_time, pos: pos, me: me, x: num(c.gmlx_scrim), way: num(c.gmldrivedir) === -1 ? -1 : 1, need: num(c.gmlyards), n: 0, held: 0, thrown: 0, run: false, done: false, hit: null, near: [], tight: 0};
  }
  function yards(x) { return (num(x) - p.x) * p.way / 20; }
  function guard(c) { var plan = c.rbDefenseAssignments, q = plan && plan.bySlot && plan.bySlot[num(p.me.gmlinum)]; return q && !q.gmldead ? q : null; }
  function step(c) {
    var b = D.ball(), s = b ? num(b.gmlstate) : -1, pos; if (!b || num(c.gmlstate) !== 2 || !on(c)) return; if (num(c.gmlkicking)) return kick(c, s); if (c.rbLivePunt || num(c.gmldown) < 1 || num(c.gmldown) > 4 || s === 0 || s === 18) return;
    pos = M.position(); if (!pos || pos === 'K' || pos === 'DL') return; if (!p || p.t !== c.gmlplaystart_time || p.c !== c) begin(c, pos); if (p.done || !p.me) return; p.n++; var me = p.me, h = one(b.gmlholder);
    if (s === 2) p.held++; if (s === 19 || s === 5 && !p.thrown && h && h.gmloffense && num(h.gmlposition) !== 1) p.run = true; var cover = pos === 'DB' || pos === 'S' || pos === 'LB';
    if (cover && (s === 2 || s === 3)) { if (s === 2 || !p.man) p.man = guard(c) || p.man; if (p.man) { p.near.push(far(me, p.man)); } }
    if (s === 3 && !p.thrown) release(c, pos, b, me); if (p.thrown && s === 3) p.thrown++;
    if (s === 5 && h === me && !me.gmldead) carry(c, me);
    if ([4, 6, 7, 9, 11].indexOf(s) >= 0) { p.done = true; finish(c, pos, b, s, h, me, cover); }
  }
  function release(c, pos, b, me) { // the ball is in the air
    p.thrown = 1;
    if (pos === 'QB') { up(c, 'time', p.held); up(c, 'timed'); p.hot = closest(me, 0x6d) < 40; }
    if (pos === 'WR' || pos === 'TE') { up(c, 'routes'); if (closest(me, 0x6d) >= 50) up(c, 'open'); p.tgt = num(C.get(me.gmlpmap, 'stat_career_targets')); p.was = p.was == null ? 0 : p.was; }
    if (p.man) { var at = D.passTarget, spot = D.passLanding; p.at = at ? at === p.man : !!(spot && far(spot, p.man) < 45); }
  }
  function carry(c, me) { // running with it
    var d = list(0x6d).filter(function (q) { return !q.gmldead && far(q, me) < 17; }); if (p.hit == null && d.some(function (q) { return num(q.gmlanim) !== 4; })) p.hit = num(me.x);
    d.forEach(function (q) { var a = num(q.gmlanim); if ((a === 4 || a === 5) && (p.fell = p.fell || []).indexOf(q) < 0) p.fell.push(q); });
  }
  function finish(c, pos, b, s, h, me, cover) {
    var end = s === 4 ? b.gmlxdead : b.x, gain = yards(end), mine = h === me, moved = s === 6 || gain >= p.need;
    if (pos === 'QB') {
      if (p.thrown) { var caught = (s === 4 || s === 6) && h && h.gmloffense && h !== me, air = yards(caught && num(b.gmlxreceived) ? b.gmlxreceived : b.x); if (p.hot) { up(c, 'pAtt'); if (caught) up(c, 'pComp'); } if (air >= 20) { up(c, 'deepAtt'); if (caught) up(c, 'deepComp'); } if (caught) { if (gain >= 20) up(c, 'big'); if (moved) up(c, 'firsts'); } }
      else if (mine && s !== 11) { if (gain >= 20) up(c, 'big'); if (moved) up(c, 'firsts'); }
    } else if (pos === 'RB') {
      if (mine && p.run && s !== 11) { var past = p.hit == null ? 0 : Math.max(0, Math.round((num(end) - p.hit) * p.way / 20)); up(c, 'after', past); if (gain <= 0 && s !== 6) up(c, 'stuffed'); if (gain >= 10) up(c, 'big'); if (moved) up(c, 'firsts'); top(c, 'long', Math.max(0, Math.round(gain))); if (p.fell && p.fell.length > (s === 6 ? 0 : 1)) up(c, 'missed', p.fell.length - (s === 6 ? 0 : 1)); }
    } else if (pos === 'WR' || pos === 'TE') {
      if (p.thrown) { var got = (s === 4 || s === 6) && mine, to = got || p.goal === me; if (p.sep != null && to) { up(c, 'sep', p.sep / 20); up(c, 'seps'); if (p.sep < 24) { up(c, 'cont'); if (got) up(c, 'contWon'); } } if (got) { if (gain >= 20) up(c, 'big'); if (moved) up(c, 'firsts'); } }
    } else if (pos === 'OL') {
      if (p.run) { up(c, 'runs'); up(c, 'runYds', Math.round(gain)); if (gain >= 4) up(c, 'goodRuns'); if (gain >= 10) up(c, 'big'); }
    } else if (cover && p.held && !p.run && p.man && p.near.length) {
      up(c, 'cover'); if (p.near.filter(function (d) { return d < 44; }).length >= p.near.length * 0.6) up(c, 'tight'); if (p.thrown && p.at) { up(c, 'tgt'); if ((s === 4 || s === 6) && h === p.man) { up(c, 'recA'); up(c, 'ydsA', Math.max(0, Math.round(gain))); if (s === 6) up(c, 'tdA'); } }
    }
  }
  // Pass blocking: rl27-rush.js says which rushers got home; he is yours if you were the one on him.
  R.modifiers('match.step').add(ID, function (v, c) {
    try {
      if (c) { step(c); var b = p && !p.done && p.me && D.ball(), s = b ? num(b.gmlstate) : -1; if (p && !p.done && p.pos === 'OL' && s === 2 && p.me) { var q = one(p.me.gmltackling) || list(0x6d).filter(function (o) { return !o.gmldead && far(o, p.me) < 20; }).sort(function (x, y) { return far(x, p.me) - far(y, p.me); })[0]; if (q && !q.gmloffense) (p.held27 = p.held27 || {})[q.id] = p.held; }
        if (p && !p.done && (p.pos === 'WR' || p.pos === 'TE') && s === 3 && p.me && far(b, p.me) < 60) { p.goal = p.me; p.sep = closest(p.me, 0x6d); } }
    } catch (e) { if (!warned) console.warn('[RL27] detailed stats', e); warned = true; p = null; } return v;
  });
  if (root.RL27Rush) root.RL27Rush.heard.push(function (e) { if (!p || p.pos !== 'OL' || p.c !== e.c || !e.passed || e.defense === num(e.c.gmlhuman_team)) return; up(e.c, 'snaps'); var bad = (e.men || []).filter(function (o) { return o.q && p.held27 && p.held27[o.q.id]; }); if (bad.length) { up(e.c, 'allowed'); if (bad.some(function (o) { return o.sacks; })) up(e.c, 'sacksAllowed'); } else up(e.c, 'clean'); });
  var kicked = null;
  function kick(c, s) { // one field goal, once
    if (M.position() !== 'K' || num(c.gmlkicking) !== 1 || num(c.gmlpossession) !== num(c.gmlhuman_team) || [14, 15].indexOf(s) < 0 || kicked === c.gmlplaystart_time) return; kicked = c.gmlplaystart_time; var d = Math.round(67 - num(c.gmlscrimmage)); if (!(d > 15 && d < 75)) return; if (d >= 40) { up(c, 'far'); if (s === 14) up(c, 'farIn'); } if (d >= 50) { up(c, 'bomb'); if (s === 14) up(c, 'bombIn'); }
  }

  // ---- After the game ---------------------------------------------------------------------------------------------
  function life() { var h = root.global && root.global.rbCareerHS; if (h && h.stage === 'game' && !(root.RL27OT7 && root.RL27OT7.run)) return h; if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return C.playerSeason(R.master()) ? C.state(R.master()) : null; } catch (_) { return null; } }
  function yearKey(x) { try { x = x || H.context(); return !x || x.setup || root.global.rbCareerHS ? 'hs' : x.pro ? 'n' + num(x.pro.year) : 'c' + num(R.master().gmlyear); } catch (_) { return 'hs'; } }
  R.matchEnd.listen('rl27/detail', {before: function () {
    try { var c = R.controller(), s = life(), pos = s && s.position; if (!c || !c.gmlteam_score || !s || !s.journey || !K.FROM[pos]) return null; var map = M.statMap(c, pos), l = K.join(pos, map != null && C.exists(map) ? S.statLine(pos, function (k) { return C.get(map, k); }) : null, c.rl27Detail), i = num(c.gmlhuman_team) ? 1 : 0; if (!K.any(l)) return null; return {key: root.global.rbCareerHS ? 'hs' : yearKey(), hs: !!root.global.rbCareerHS, n: {opp: String(c.gmlteam_name[1 - i] || ''), us: num(c.gmlteam_score[i]), them: num(c.gmlteam_score[1 - i]), l: l}}; } catch (e) { console.warn('[RL27] detailed stats', e); return null; }
  }, after: function (_, q) { if (!q) return; try { var m = R.master(), s = q.hs ? root.global.rbCareerHS : C.state(m); if (!s || !s.journey) return; file(s, q.key, q.n); if (!q.hs) C.save(s, m); } catch (e) { console.warn('[RL27] detailed stats', e); } }});
  function file(s, key, n) { var d = s.journey.detail27 || (s.journey.detail27 = {years: {}, log: []}); d.log.unshift(n); d.log = d.log.slice(0, 6); var y = d.years[key] || (d.years[key] = {g: 0}); K.add(y, n.l); y.g++; var keys = Object.keys(d.years); if (keys.length > 24) delete d.years[keys[0]]; }
  api.file = file;

  // ---- The page -------------------------------------------------------------------------------------------------------
  if (!H || !H.ui) return; var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df';
  function body(set, l, y0) {
    var out = set.tiles.map(function (q, i) { var v = K.show(l, q[1]); return B(10 + i * 92.5, y0, 90, 50) + T(v, 10 + i * 92.5, y0 + 6, 90, 24, v.length > 5 ? 12 : 16, i ? '#fff' : gold, 'center') + T(q[0], 10 + i * 92.5, y0 + 33, 90, 12, q[0].length > 15 ? 5.2 : q[0].length > 10 ? 6 : 7, dim, 'center'); }).join('');
    out += set.rates.map(function (r, i) { var v = K.per(l[r[1]], l[r[2]]), full = Math.max(0.4, r[3] >= 0.4 ? 1 : 0.4), x = 10 + i * 232, w = 210, y = y0 + 54; return B(x, y, 228, 38) + T(r[0], x + 8, y + 3, 150, 13, r[0].length > 20 ? 6 : 8, '#fff') + T(num(l[r[1]]) + ' OF ' + num(l[r[2]]), x + 140, y + 3, 80, 13, 7, dim, 'right') + B(x + 8, y + 19, w, 8, 'var(--j-well,#160e28)') + B(x + 8, y + 19, Math.max(0, Math.min(1, v / full)) * w, 8, K.better(r, v) ? mint : gold) + B(x + 8 + w * r[3] / full, y + 17, 1.5, 12, '#fff') + T(K.pct(v), x + 8, y + 27, 60, 10, 6, dim) + T('GOOD STARTER ' + K.pct(r[3]) + (r[4] ? ' OR LESS' : ''), x + 88, y + 27, 132, 10, 6, dim, 'right'); }).join('');
    return out + set.more.map(function (q, i) { return B(10 + i * 115.6, y0 + 96, 113, 24) + T(q[0], 16 + i * 115.6, y0 + 96, 72, 24, q[0].length > 11 ? 6 : 7, dim) + T(K.show(l, q[1]), 84 + i * 115.6, y0 + 96, 34, 24, 10, '#fff', 'right'); }).join('');
  }
  function foot(a, b, say) { return B(10, 187, 460, 44, 'var(--j-ink,#211930)') + T(a, 18, 190, 270, 16, 8, gold) + T(b, 290, 190, 172, 16, 8, gold, 'right') + T(say, 18, 207, 444, 18, 8, '#fff'); }
  function data(x) { return x.j.detail27 || {years: {}, log: []}; }
  function coverage(x) { var l = data(x).years[yearKey(x)] || {g: 0}; return body(K.SETS.DB, l, 63) + foot(num(l.g) + (num(l.g) === 1 ? ' GAME PLAYED' : ' GAMES PLAYED'), '', K.say('DB', l)); }
  H.page('detail27', function (x) {
    var pos = x.pos, set = K.set(pos), fr = H.frame(), d = data(x), tab, tabs = [['SEASON', 'season'], ['LAST GAME', 'game'], ['CAREER', 'all']], out, l, n, w = 460 / 3; if ((pos === 'DL' || pos === 'LB') && root.RL27Rush && root.RL27Rush.page) return root.RL27Rush.page(x); if (!set) return {title: 'DETAILED STATS', extra: T('Nothing to show yet.', 10, 110, 460, 30, 9, dim, 'center')}; tab = fr.tab || 'season';
    out = tabs.map(function (q, i) { return H.button(q[0], 10 + i * w, 34, w - 4, 25, function () { fr.tab = q[1]; }, tab === q[1] ? 'j-selected' : 'j-tab'); }).join('');
    if (tab === 'game') { n = d.log[Math.min(num(fr.at), Math.max(0, d.log.length - 1))]; out += n ? body(set, n.l, 63) + foot((n.us > n.them ? 'W ' : n.us < n.them ? 'L ' : 'T ') + n.us + '-' + n.them + '  ' + n.opp.toUpperCase(), '', K.say(pos, n.l)) : T('Play a game and your report shows up here.', 10, 110, 460, 30, 9, dim, 'center'); }
    else { if (tab === 'all') { l = {g: 0}; Object.keys(d.years).forEach(function (k) { K.add(l, d.years[k]); }); } else l = d.years[yearKey(x)] || {g: 0}; out += body(set, l, 63) + foot(num(l.g) + (num(l.g) === 1 ? ' GAME PLAYED' : ' GAMES PLAYED'), tab === 'all' ? 'WHOLE CAREER' : 'THIS SEASON', K.say(pos, l)); }
    return {title: 'DETAILED STATS', extra: out, footer: tab === 'game' && d.log.length > 1 ? H.button('OLDER GAME', 340, 237, 130, 28, function () { fr.at = (num(fr.at) + 1) % d.log.length; }, 'j-tab') : ''};
  });
  var TEASE = {QB: 'Throws under pressure, deep balls, time to throw', RB: 'Yards after contact and missed tackles', WR: 'How open you get, contested catches', TE: 'How open you get, contested catches', OL: 'Pressures allowed and clean pass blocks', DL: 'Pressures, hits and hurries, not just sacks', LB: 'Pass rush, run stops and coverage', DB: 'What they get when they throw at you', S: 'What they get when they throw at you', K: 'Every distance, not just the total'};
  if (root.RL27Story) root.RL27Story.add({t: 'DETAILED STATS', page: 'detail27', first: true, show: function (x) { return !!TEASE[x.pos]; }, line: function (x) { return root.RL27Rush && root.RL27Rush.tease && root.RL27Rush.tease(x) || TEASE[x.pos]; }});
})(typeof window !== 'undefined' ? window : globalThis);
