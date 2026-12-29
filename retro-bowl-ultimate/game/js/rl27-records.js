/*
 * RL 27 record chases. When your player gets close to a record, a tracker
 * counts it down between plays. Break one and the game stops: you get the
 * ball, and you decide what to do with it. NFL and college marks are the real
 * ones; a high school has its own.
 *
 * Page 'records27': phone > MY STORY > RECORD BOOK, with the ball case.
 * Saved: journey.rec27 {own: {id: {v, y}}, balls: [{t, d, v, y, gave}]}.
 * Only games you play count toward one-game records. RL27Records.enabled = false.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, C = root.RBC27Career, M = root.RBC27CareerMatchday, H = root.RBC27Journey, G = root.RBC27CareerSenior, K = root.RL27RecordsCore, S = root.RL27Stage, Z = root.RL27Hold, doc = root.document, ID = 'rl27Records'; if (!R || !D || !C || !M || !H || !G || !K || !S || !Z || root.RL27Records) return;
  R.feature({id: ID, area: 'career', name: 'RL 27 record chases', default: true, online: 'off'});
  var api = root.RL27Records = {enabled: true, base: base, celebrate: celebrate, book: book, log: []}, num = K.num, g = null, tag = null, was = '', warned = false;
  function book(j) { return j.rec27 || (j.rec27 = {own: {}, balls: []}); }
  function hs() { return root.global && root.global.rbCareerHS || null; }
  function life() { var h = hs(); if (h) return h.stage === 'game' && !(root.RL27OT7 && root.RL27OT7.run) ? h : null; if (root.global && root.global.gmlexhibition) return null; try { return C.playerSeason(R.master()) ? C.state(R.master()) : null; } catch (_) { return null; } }
  function plus(a, b) { Object.keys(b || {}).forEach(function (k) { if (typeof b[k] === 'number') a[k] = num(a[k]) + b[k]; }); return a; }
  function words(pos, stats) { return stats ? G.statLine(pos, function (k) { return stats[k.slice(5)]; }) : {}; }
  // What he had before today: {level, year, games, season, career}
  function base(s, x) {
    var j = s.journey || {}, pos = s.position || 'QB', d = j.detail27 && j.detail27.years || {}, o = {pos: pos, season: {}, career: {}, games: 0, year: 0, level: 'hs', name: ''};
    if (s === hs()) { o.name = s.school && s.school.name || 'HS'; plus(o.season, d.hs); o.games = num(d.hs && d.hs.g); return o; }
    var q = x && x.pro || root.RBC27ProLeague && root.RBC27ProLeague.careerStatus(R.master());
    if (q) {
      o.level = 'nfl'; o.year = num(q.year); var now = words(pos, q.player && q.player.stats), log = j.proLog || []; if (num(q.week) <= 18) plus(o.season, now); o.games = num(q.player && q.player.stats && q.player.stats.games); o.late = num(q.week) > 18;
      log.forEach(function (r) { plus(o.career, words(pos, r.stats)); }); if (log.length < num(j.proYear || 1)) plus(o.career, now); return o;
    }
    o.level = 'college'; o.year = num(R.master().gmlyear); function college(r) { return r ? {yds: num(r.yds), td: num(r.td), rushYds: num(r.rush), sacks: num(r.sacks), int: num(r.int)} : {}; }
    plus(o.season, college(s.season)); o.games = num(s.season && s.season.g); if (d['c' + o.year]) o.season.rushTd = num(d['c' + o.year].rushTd); (s.seasons || []).forEach(function (r) { plus(o.career, college(r)); }); Object.keys(d).forEach(function (k) { if (k[0] === 'c' && k !== 'c' + o.year) o.career.rushTd = num(o.career.rushTd) + num(d[k].rushTd); }); plus(o.career, o.season); return o;
  }
  function line(c, pos) { var m = M.statMap(c, pos); return m != null && C.exists(m) ? G.statLine(pos, function (k) { return C.get(m, k); }) : {}; }
  function begin(c) { var s = life(), b = s && s.journey ? base(s) : null; g = {c: c, s: s, b: b, last: {}, due: [], list: b ? K.marks(b.level, b.pos, book(s.journey).own, b.name).filter(function (e) { return !(b.late && e.span !== 'game'); }) : []}; }

  function step(c) {
    if (!api.enabled || !R.on(ID) || R.online() || !c || !M.careerMatch()) return draw(null); if (!g || g.c !== c) begin(c); if (!g.list.length) return; if (num(c.gmlstate) !== 2) { if (num(c.gmlstate) !== 10) draw(null); return; }
    var now = line(c, g.b.pos), hit; if (Object.keys(now).some(function (k) { return typeof now[k] === 'number' && now[k] !== num(g.last[k]); })) { hit = K.fell(g.list, g.last, now, g.b.season, g.b.career, g.b.year); g.last = Object.assign({}, now); hit.forEach(function (e) { keep(e, now); }); if (hit.length) g.due.push({e: hit[0], v: K.value(hit[0], now, g.b.season, g.b.career), more: hit.length - 1}); }
    if (g.due.length && Z.quiet(c) && !S.active) { var d = g.due[0]; if (celebrate(d.e, d.v, d.more, c)) g.due.shift(); }
    draw(Z.quiet(c) && !g.due.length ? K.chase(g.list, now, g.b.season, g.b.career, g.b.games, g.b.year) : null);
  }
  function keep(e, now) { var b = book(g.s.journey); b.own[e.id] = {v: K.value(e, now, g.b.season, g.b.career), y: g.b.year}; e.mine = b.own[e.id]; e.mark = e.mine.v; e.who = 'You'; e.done = true; }
  R.modifiers('match.step').add(ID, function (v, c) { try { step(c); } catch (e) { if (!warned) console.warn('[RL27] records', e); warned = true; api.enabled = false; } return v; });
  root.setInterval(function () { if (was && !R.controller()) draw(null); }, 500);
  // Full time: this year's marks grow with the rest of the season.
  R.matchEnd.listen('rl27/records', {before: function () { try { if (!g || !g.b || !g.s || R.controller() !== g.c) return; var now = line(g.c, g.b.pos), b = book(g.s.journey); g.list.forEach(function (e) { if (e.mine && (e.mine.y === g.b.year || e.span === 'career')) e.mine.v = Math.max(e.mine.v, K.value(e, now, g.b.season, g.b.career)); }); } catch (e) { console.warn('[RL27] records', e); } }, after: function () { g = null; }});

  // ---- The tracker ------------------------------------------------------------------------------------------------
  function draw(r) {
    var t = r ? K.title(r.e) + '|' + r.e.what + '|' + r.left + '|' + Math.round(r.k * 100) + '|' + r.v + '|' + r.e.mark : ''; if (S.active) t = ''; if (t === was) return; was = t; if (tag) { tag.remove(); tag = null; } if (!t) return;
    var b = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(b.width / 480, b.height / 222), d = tag = doc.createElement('div'); d.id = 'rl27-chase'; d.setAttribute('role', 'status'); d.setAttribute('aria-label', r.left + ' ' + r.e.unit + ' from the ' + K.title(r.e));
    d.style.cssText = 'position:fixed;z-index:69;pointer-events:none;right:' + (root.innerWidth - b.right + 6 * u) + 'px;top:' + (b.top + 30 * u) + 'px;padding:' + 3 * u + 'px ' + 6 * u + 'px;background:rgba(14,14,20,.86);border-left:' + 2 * u + 'px solid #ffd23f;color:#fff;font:400 ' + 5.4 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre;line-height:1.5';
    d.innerHTML = '<div style="color:#ffd23f">' + K.title(r.e) + '</div><div>' + K.commas(r.left) + ' ' + (r.left === 1 ? r.e.unit.replace(/S$/, '') : r.e.unit) + ' TO BREAK IT</div><div style="height:' + 3 * u + 'px;margin-top:' + u + 'px;background:rgba(255,255,255,.2)"><i style="display:block;height:100%;width:' + Math.min(100, r.k * 100) + '%;background:#ffd23f"></i></div>'; doc.body.appendChild(d);
  }

  // ---- The game stops -----------------------------------------------------------------------------------------------
  function ball(x, y, k, name, value) { // a game ball with the number painted on
    var q = S.g, i, w = 44 * k, h = 26 * k; q.save(); q.translate(Math.round(x), Math.round(y)); [[0.36, 1], [0.62, 0.86], [0.8, 0.66], [0.92, 0.42], [1, 0.18]].forEach(function (r) { q.fillStyle = '#7a3d1c'; q.fillRect(-w * r[0], -h * r[1], w * r[0] * 2, h * r[1] * 2); }); [[0.34, 0.9], [0.58, 0.74], [0.74, 0.54]].forEach(function (r) { q.fillStyle = '#94502a'; q.fillRect(-w * r[0], -h * r[1], w * r[0] * 2, h * r[1] * 1.1); });
    q.fillStyle = '#f4efe4'; q.fillRect(-w * 0.76, -h * 0.62, 3 * k, h * 1.24); q.fillRect(w * 0.76 - 3 * k, -h * 0.62, 3 * k, h * 1.24); q.fillRect(-w * 0.26, -h * 0.72, w * 0.52, 2 * k); for (i = 0; i < 5; i++) q.fillRect(-w * 0.22 + i * w * 0.11, -h * 0.84, 2 * k, 7 * k); q.restore(); S.word(value, x, y + 3 * k, 13 * k, '#f4efe4', 'center', w * 1.3); if (name) S.word(name, x, y + 15 * k, 4.6 * k, '#e8c98a', 'center', w * 1.2);
  }
  api.ball = ball;
  function look(s) { // colors and face for the show
    var shirt = '#24407a', helmet = '#ffffff', c = R.controller(), h = hs(), P = root.RBC27ProLeague && !h && root.RBC27ProLeague.careerStatus(R.master()), me = null; try { if (P) { var t = S.club(P.club); shirt = '#' + t.primary; helmet = '#' + t.helmet; } else { var i = num(c.gmlhuman_team), col = i ? R.master().gmlcol_shirt_home : R.master().gmlcol_shirt_away; if (col) shirt = S.css([col[2], col[1], col[0]].map(function (v) { return Math.round(v * 255); })); } } catch (_) {}
    try { var m = R.master(), p = h ? S.stranger([h.fname, h.lname].join(' '), num(h.skin), num(h.faceX), num(h.faceY)) : C.player(m); me = S.face({map: p, pos: s.position, state: s, shirt: shirt, helmet: helmet}); } catch (_) {} return {shirt: shirt, helmet: helmet, face: me};
  }
  var GIVE = {keep: {t: 'KEEP THE BALL', line: 'It goes in the case at home. Nobody touches it.', d: 'IN YOUR CASE', fx: {fans: 1500, rep: 2}}, kid: {t: 'GIVE IT TO A KID', line: 'She will never forget it. Neither will the cameras.', d: 'YOU GAVE IT TO A KID IN ROW 1', fx: {fans: 6000, rep: 6}}, line: {t: 'GIVE IT TO THE GUYS', line: '"This one is ours." The whole sideline goes crazy.', d: 'YOU GAVE IT TO YOUR TEAMMATES', fx: {fans: 800, rep: 3, team: 6}}};
  function celebrate(e, v, more, c) {
    var s = g ? g.s : life(), L = look(s), W = S.W, got = null, old = e.old || null, stop = c ? Z.show : S.open, j = s.journey; var holder = K.marks(e.level, s.position || 'QB', {}, g && g.b.name).filter(function (q) { return q.id === e.id; })[0], who = holder && v > holder.mark && (!e.was || e.was === holder.mark) ? holder : null;
    var ok = stop({label: 'New record', scenes: [{hold: 1500, auto: 3200, sound: 'slam', enter: function () { S.confetti(['#ffd23f', L.shirt, '#ffffff'], 140); }, draw: function (t) {
      var k = S.pop(S.span(t, 0, 420)); S.stadium(L.shirt, t * 1.6); S.crowd(); S.word('THEY ARE STOPPING THE GAME', W / 2 - 14, 22, 11, '#fff', 'center', 330); S.word('NEW ' + (e.level === 'nfl' ? 'NFL' : e.level === 'hs' ? 'SCHOOL' : 'COLLEGE') + ' RECORD', W / 2, S.H * 0.3, 30 * k, '#ffd23f', 'center', 440); S.word(K.commas(v), W / 2, S.H * 0.52, 46 * k, '#fff', 'center', 300); S.word((e.span === 'game' ? 'ONE GAME ' : e.span === 'season' ? 'SINGLE SEASON ' : 'CAREER ') + e.what, W / 2, S.H * 0.52 + 32, 11, '#ffe9b0', 'center', 420);
    }}, {hold: 900, sound: 'card', picks: Object.keys(GIVE).map(function (k) { return {t: GIVE[k].t, go: function () { got = k; }}; }), draw: function (t) {
      S.stadium(L.shirt, t); S.crowd(); S.pic(L.face, 92, S.H - 46, Math.min(140, S.H - 84)); ball(196, S.H - 92, 1.05 * S.pop(S.span(t, 150, 400)), '', K.commas(v)); S.word(K.title(e), 262, 34, 12, '#ffd23f', 'left', 200); S.word(e.what, 262, 52, 10, '#fff', 'left', 200);
      if (who) { S.word('THE OLD MARK', 262, 76, 8, '#b9b4c9'); S.word(K.commas(who.mark) + '   ' + who.who.toUpperCase() + (who.year ? ', ' + who.year : ''), 262, 90, 9, '#fff', 'left', 204); var w = 204 * S.span(t, 700, 400); S.g.fillStyle = '#ff5a4d'; S.g.fillRect(262, 89, w, 2); } if (more) S.word('AND ' + more + ' MORE ON THE SAME PLAY', 262, 112, 8, '#74e5bd', 'left', 204); S.word('THE REF HANDS YOU THE BALL.', 262, 134, 9, '#fff', 'left', 204);
    }}, {hold: 700, auto: 2600, sound: 'chime', draw: function (t) { S.stadium(L.shirt, t); S.crowd(); S.pic(L.face, 110, S.H - 30, Math.min(150, S.H - 66)); S.wrap(GIVE[got || 'keep'].line, 210, S.H * 0.34, 13, '#fff', 250, 20); }}], done: function () { save(e, v, got || 'keep', s, who); }});
    if (ok !== false) api.log.push(e.id + '=' + v); return ok !== false;
  }
  function save(e, v, got, s, who) {
    var G2 = GIVE[got], j = s.journey, b = book(j), F = root.RL27Fans; b.balls.unshift({t: K.title(e), d: e.what, v: v, y: g ? g.b.year : 0, l: e.level, gave: got}); b.balls = b.balls.slice(0, 40); s.clout = Math.min(100, num(s.clout) + (e.level === 'nfl' ? 8 : 5));
    if (F) { F.apply(s, {fans: G2.fx.fans * (e.level === 'hs' ? 0.1 : 1), rep: G2.fx.rep}); if (G2.fx.team && j.social) j.social.team = Math.min(100, num(j.social.team) + G2.fx.team); var last = String(s.lname || ''); try { last = last || String(C.get(C.player(R.master()), 'lname') || ''); } catch (_) {}
      F.add(s, [{kind: 'writer', mood: 'win', who: e.level === 'nfl' ? 'Lena Marsh' : 'Pete Rourke', tag: e.level === 'nfl' ? 'Sunday Wire' : 'The Beat', check: 1, text: 'HISTORY. ' + (last || 'He') + ' now owns the ' + K.title(e).toLowerCase().replace('nfl', 'NFL') + ' for ' + e.what.toLowerCase() + ': ' + K.commas(v) + '.' + (who ? ' It had belonged to ' + who.who + (who.year ? ' since ' + who.year : '') + '.' : '')}, {kind: 'fan', mood: 'win', who: '@endzone_eddie', tag: '', text: got === 'kid' ? 'HE GAVE THE RECORD BALL TO A KID. im crying at a football game' : 'I WAS THERE. I am telling my grandkids about this one.'}]); }
  }

  // ---- The page ------------------------------------------------------------------------------------------------------
  if (!H.ui) return; var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', dim = '#cbc4df';
  H.page('records27', function (x) {
    var s = x.setup ? hs() || x.s : x.s, b = book(x.j), fr = H.frame(), tab = fr.tab || 'season', d = base(s, x), list = K.marks(d.level, d.pos, b.own, d.name), tabs = [['ONE GAME', 'game'], ['SEASON', 'season'], ['CAREER', 'career'], ['BALL CASE', 'balls']], w = 115, out = tabs.map(function (q, i) { return H.button(q[0] + (q[1] === 'balls' && b.balls.length ? ' ' + b.balls.length : ''), 10 + i * w, 34, w - 4, 25, function () { fr.tab = q[1]; fr.at = 0; }, tab === q[1] ? 'j-selected' : 'j-tab'); }).join(''), foot = '';
    if (tab === 'balls') {
      var n = 6, pages = Math.max(1, Math.ceil(b.balls.length / n)), at = Math.min(num(fr.at), pages - 1); if (!b.balls.length) out += T('Break a record and the ball goes here.', 10, 120, 460, 24, 9, dim, 'center');
      b.balls.slice(at * n, at * n + n).forEach(function (q, i) { var X = 10 + i % 3 * 155, y = 66 + Math.floor(i / 3) * 84; out += B(X, y, 151, 80, 'var(--j-ink,#211930)') + B(X + 45, y + 10, 60, 24, '#7a3d1c') + B(X + 37, y + 15, 76, 14, '#7a3d1c') + B(X + 50, y + 13, 50, 8, '#94502a') + B(X + 42, y + 15, 2, 14, '#f4efe4') + B(X + 106, y + 15, 2, 14, '#f4efe4') + T(K.commas(q.v), X + 38, y + 13, 74, 18, 11, '#f4efe4', 'center') + T(q.t, X + 4, y + 40, 143, 12, 7, gold, 'center') + T(q.d, X + 4, y + 52, 143, 11, 6.5, '#fff', 'center') + T(GIVE[q.gave] ? GIVE[q.gave].d : '', X + 4, y + 64, 143, 11, 5.5, dim, 'center'); });
      if (pages > 1) foot = H.button('MORE', 366, 238, 104, 28, function () { fr.at = (at + 1) % pages; }, 'j-tab'); return {title: 'RECORD BOOK', extra: out, footer: foot};
    }
    var rows = list.filter(function (e) { return e.span === tab; }), best = tab === 'game' ? bestGame(x) : tab === 'season' ? d.season : d.career; if (!rows.length) out += T(d.level === 'hs' ? 'Your high school career is one season. Go get the season mark.' : d.pos === 'OL' ? 'Nobody keeps records for linemen. They should.' : 'No mark for this one.', 10, 120, 460, 24, 9, dim, 'center');
    rows.forEach(function (e, i) { var y = 68 + i * 78, v = num(best[e.key]), k = Math.min(1, v / e.mark); out += B(10, y, 460, 72, 'var(--j-ink,#211930)') + T(e.what, 20, y + 5, 230, 16, 10, '#fff') + T(e.mine ? 'YOUR RECORD' : e.who.toUpperCase() + (e.year ? ', ' + e.year : ''), 230, y + 5, 230, 16, 8, e.mine ? '#74e5bd' : gold, 'right') + T(K.commas(v), 20, y + 23, 160, 22, 15, k >= 1 || e.mine ? '#74e5bd' : '#fff') + T(K.commas(e.mark), 300, y + 23, 160, 22, 15, gold, 'right') + B(20, y + 50, 440, 7, 'var(--j-well,#160e28)') + B(20, y + 50, 440 * k, 7, e.mine ? '#74e5bd' : gold) + T(e.mine ? 'It is yours. Now make it harder to reach.' : v ? K.commas(e.mark - v + 1) + ' more to break it' : tab === 'game' ? 'Your best shows up after you play' : 'Nothing yet', 20, y + 59, 440, 11, 6.5, dim); });
    out += T(d.level === 'nfl' ? 'REAL NFL RECORDS. REGULAR SEASON.' : d.level === 'college' ? 'REAL COLLEGE RECORDS.' : 'YOUR SCHOOL\'S RECORDS.', 10, 222, 460, 10, 6, dim, 'center'); return {title: 'RECORD BOOK', extra: out};
  });
  function bestGame(x) { var o = {}, l = x.j.detail27 && x.j.detail27.log || [], b = x.j.best27 || {}; l.forEach(function (n) { Object.keys(n.l || {}).forEach(function (k) { o[k] = Math.max(num(o[k]), num(n.l[k])); }); }); Object.keys(b).forEach(function (k) { o[k] = Math.max(num(o[k]), num(b[k])); }); return o; }
  // Your best game ever, kept past the last six.
  R.matchEnd.listen('rl27/bestgame', {before: function () { try { var c = R.controller(), s = life(); if (!c || !s || !s.journey) return; var n = line(c, s.position || 'QB'), b = s.journey.best27 || (s.journey.best27 = {}); ['yds', 'td', 'rushYds', 'rushTd', 'sacks', 'int', 'fg'].forEach(function (k) { if (num(n[k]) > num(b[k])) b[k] = num(n[k]); }); } catch (_) {} }, after: function () {}});
  if (root.RL27Story) root.RL27Story.add({t: 'RECORD BOOK', page: 'records27', first: true, show: function () { return true; }, line: function (x) { var b = x.j.rec27; return b && b.balls.length ? b.balls.length + (b.balls.length === 1 ? ' record broken' : ' records broken') : 'The marks to beat, and your ball case'; }});
})(typeof window !== 'undefined' ? window : null);
