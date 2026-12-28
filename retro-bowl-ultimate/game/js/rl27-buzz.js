/*
 * RL 27 highlights: NFL players at your OT7 games, and the sports pages that
 * post you (rl27-buzz-core.js has the rules and words).
 *
 * OT7: crowd(s) is who is watching the next game, intro(s, g) shows them,
 * game(h, s, g, line) posts what they and the pages share and raises every
 * college's interest. Other games: the pages post your best nights too
 * (called by rl27-fans.js). Posts live in SNAPGRAM (journey.wall27).
 */
(function (root) {
  'use strict';
  var K = root.RL27BuzzCore, C = root.RBC27Career, rnd = Math.random; if (!K || !C || root.RL27Buzz) return;
  var all = null, stars = null, loading = null, api = root.RL27Buzz = {ready: ready, everyone: function () { return ready().then(function () { return all || []; }); }, crowd: crowd, intro: intro, game: game, extra: extra, get stars() { return stars; }};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function ready() { // the game's own NFL roster sheet
    if (stars) return Promise.resolve(stars);
    return loading || (loading = root.fetch('html5game/v2/nfl_rosters.csv').then(function (r) { if (!r.ok) throw Error('HTTP ' + r.status); return r.text(); }).then(function (t) {
      stars = t.trim().split(/\r?\n/).slice(1).map(function (l) { var a = l.split(',').map(function (v) { return v.trim(); }), b = a.slice(5, 9).map(Number); return {name: a[1] + ' ' + a[2],  pos: a[4], skin: Number(a[13]), uid: Number(a[14]), ovr: Math.min(99, Math.round(45 + (b[0] + b[1] + b[3]) / 0.55))}; }); all = stars; stars = all.filter(function (p) { return p.ovr >= 88; }); return stars;
    }).catch(function (e) { loading = null; console.warn('[RL27] NFL guests', e); return []; }));
  }
  function crowd(h, s) { // fixed for each game, so looking twice shows the same people
    var g = root.RL27OT7Core.next(s); if (!g || !stars || !stars.length) return []; var key = [s.year, g.day, g.stage, s.me].join('|');
    if (!s.crowd || s.crowd.key !== key) s.crowd = {key: key, list: K.crowd(stars, h.position || 'QB', (h.lname || '') + key, /semi|final/.test(g.stage) ? 3 : g.stage === 'group' || root.RL27OT7Life.stars() >= 4 ? 2 : 1)}; return s.crowd.list;
  }
  function club(uid) { return root.RBC27Franchise && root.RBC27Franchise.club(uid - 900000) || {name: '', mascot: 'NFL', primary: '24407A', secondary: 'FFFFFF', helmet: 'FFFFFF'}; }
  api.club = club;
  // They walk in before kickoff. done() always runs.
  function intro(list, done) {
    var S = root.RL27Stage; if (!S || !S.open || !list.length || S.active) return done(); var faces = [], over = false; function end() { if (!over) { over = true; done(); } }
    list.forEach(function (p) { var t = club(p.uid), f = null; try { f = S.face({map: S.stranger(p.name, p.skin), pos: p.pos, shirt: '#' + t.primary, helmet: '#' + t.helmet}); } catch (_) {} faces.push(f); });
    var ok = S.open({label: 'NFL players in the crowd', done: end, scenes: [{hold: 1500, sound: 'open', draw: function (q) {
      S.stadium('#1c2408', q); S.crowd(); S.fade(S.span(q, 80, 350), function () { S.word('IN THE CROWD TODAY', 240, S.H * 0.13, 22, '#c6ff00', 'center', 440); });
      list.forEach(function (p, i) { var x = 240 + (i - (list.length - 1) / 2) * 146, k = S.smooth(S.span(q, 250 + i * 260, 450)), t = club(p.uid), y = S.H * 0.72; if (k <= 0) return; S.fade(k, function () { if (faces[i]) S.pic(faces[i], x, y + (1 - k) * 26, 104); S.plate(x - 66, y - 2, 132, 34, '#' + t.primary); S.word(p.name.toUpperCase(), x, y + 9, 9.5, '#fff', 'center', 124); S.word(p.pos + '  ' + String(t.mascot || t.name).toUpperCase(), x, y + 23, 7.5, '#d9dee6', 'center', 124); }); });
      S.fade(S.span(q, 1100, 400), function () { S.word('PLAY WELL AND THEY POST IT', 240, S.H * 0.92, 9, '#fff', 'center', 440); });
    }}]});
    if (ok === false) end(); else (function watch() { if (over) return; if (!S.active) return end(); root.setTimeout(watch, 150); })();
  }
  function text(st, line, pos) { var S = root.RBC27CareerSenior; if (!line || !S || !S.lineText) return ''; var t = S.lineText(Object.assign({position: pos}, line)).replace(/,?\s*\b0 (TD|INT|SACK|YDS|FUM)\b/g, '').trim(); return /[1-9]/.test(t) ? t : ''; }
  function people(s, level) { // who comments: your rival, your teammates, coaches who follow you
    var r = s.journey && s.journey.rival27, out = {rival: r && r.n, mates: [], coaches: []}, st = root.global.rbCareerHS === s && root.RBC27CareerRecruit ? root.RBC27CareerRecruit.state() : null, d = s.journey && s.journey.social, HK = root.RL27HsCore;
    if (st) { out.coaches = st.rows.slice().sort(function (a, b) { return b.interest - a.interest; }).slice(0, 5).map(function (q) { return HK.title(q.name) + ' coach'; }); try { out.mates = root.RL27Hs.ranks(s, st).rows.filter(function (q) { return q.tag === 'mate'; }).map(function (q) { return q.name; }); } catch (_) {} }
    else if (d) { out.coaches = ['Your head coach', 'Your position coach']; out.mates = level === 'pro' ? ['Your left tackle', 'Your locker neighbor', 'Your road roommate'] : Object.keys(d.people || {}).map(function (k) { return d.people[k]; }).filter(function (p) { return p.active && p.pos !== 'HC'; }).map(function (p) { return p.name; }); }
    return out;
  }
  // An OT7 game is over. Returns the lines for the OT7 page.
  function game(h, s, g, line, list) {
    var F = root.RL27Fans, st = root.RBC27CareerRecruit.state(), mine = g.a === s.me, T = root.RL27OT7Core.TEAMS, who = people(h), c = Object.assign(who, {first: h.fname, last: h.lname, line: text(st, line, h.position), grade: line && Number.isFinite(line.g) ? line.g : null, win: mine ? g.sa > g.sb : g.sb > g.sa, opp: T[mine ? g.b : g.a].name, ot7: true, big: /semi|final/.test(g.stage), crowd: list || []});
    if (s.squad && s.squad.length) c.mates = s.squad.map(function (m) { return m.name; }); if (s.rival) c.rival = s.rival.name;
    var b = K.posts(c, rnd); if (!b.posts.length || !F) return []; F.add(h, b.posts); var before = num(h.journey.social && h.journey.social.fans); F.apply(h, {fans: F.shares(b.fans, before)});
    // College coaches follow all of them.
    if (st) st.rows.forEach(function (r) { r.interest = Math.min(100, Math.round(num(r.interest) + b.interest)); });
    var nfl = b.posts.filter(function (p) { return p.kind === 'nfl'; }), pages = b.posts.filter(function (p) { return p.kind === 'page'; }), names = (nfl.length ? nfl : pages).map(function (p) { return p.who.toUpperCase(); });
    var many = b.posts.length - 1; return [[names[0] + (many ? ' AND ' + many + ' MORE' : '') + ' POSTED YOU.  COLLEGE INTEREST +' + b.interest, 2]];
  }
  // Friday nights, Saturdays and Sundays: the pages only care about the big ones.
  function extra(s, c) { if (!(c.grade >= K.GREAT)) return {posts: [], fans: 0}; var b = K.posts(Object.assign(people(s, c.level), {first: c.first, last: c.last, line: c.line, grade: c.grade, win: c.win, opp: c.opp}), rnd); return {posts: b.posts, fans: b.fans, interest: b.interest}; }
  root.setTimeout(ready, 4000);
})(typeof window !== 'undefined' ? window : globalThis);
