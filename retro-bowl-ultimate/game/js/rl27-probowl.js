/*
 * RL 27 Pro Bowl game: AFC against NFC, seven a side, in Super Bowl week.
 *
 * NFL career: the week the Super Bowl is set, the teams are announced. Make it
 * on your rating and your season (your followers help) and you play as
 * yourself; otherwise you can run your conference. In the Super Bowl? You are
 * named to the team but you sit this one out. PLAY, SIM or later: it stays on
 * FOOTBALL > LEAGUE until the week is over.
 * Main menu: OT7 > PRO BOWL, with the opening-day NFL rosters.
 *
 * The game itself is the OT7 engine (rl27-ot7.js, stage 'pro').
 * Saved: journey.probowl27 {y, teams, in, conf, score, mvp}; note rl27_probowl (NFL coach).
 */
(function (root) {
  'use strict';
  var K = root.RL27ProBowlCore, L = root.RL27OT7, S = root.RL27Stage, H = root.RBC27Journey, C = root.RBC27Career, P = root.RBC27ProLeague, rnd = Math.random; if (!K || !L || !S || !H || !C || root.RL27ProBowl) return;
  var api = root.RL27ProBowl = {enabled: true, quick: quick, show: show, live: live, line: line, open: reopen}, num = S.num;
  var HAIR = '1A1410', SKIN = '8A5A3C', RED = 'C8102E', BLUE = '0B3A82', INK = ['#e23a48', '#4f8dff'];
  var TEAMS = ['AFC', 'NFC'].map(function (n, i) { var c = i ? BLUE : RED; return {uid: 970100 + i, name: n, badge: n, mascot: 'PRO BOWL', state: '', stateCode: '', city: '', classification: 'NFL', conference: 'PRO BOWL', primary: c, secondary: 'FFFFFF', grade: 9.6, kit: {home: [HAIR, SKIN, c, 'FFFFFF', c, 'FFFFFF', SKIN, HAIR], away: [HAIR, SKIN, 'FFFFFF', c, 'FFFFFF', c, SKIN, HAIR]}}; });
  function clubOf(p) { return S.club(p.club); }
  function points(p) { try { var A = root.RBC27Awards, s = p.seasonStats; if (!A || !s) return 0; return {QB: 1, RB: 1, WR: 1, TE: 1}[p.pos] ? num(A.points({pos: p.pos, s: s})) : num(s.tackles) * 0.4 + num(s.sacks) * 6 + num(s.int) * 8; } catch (_) { return 0; } }
  function league(st) { var out = []; (st.teams || []).forEach(function (t, club) { (t || []).forEach(function (p) { if (p && !p.retired) out.push({id: p.id, name: p.name, pos: p.pos, club: club, ovr: p.ovr, pts: points(p), skin: p.skin}); }); }); return out; }

  // ---- On the field ---------------------------------------------------------------------
  var GROUP = {QB: 1, RB: 2, TE: 3, WR: 4, LB: 7, DB: 8, S: 9};
  function dress(list, team, skip) { // real names, real ratings, best first
    if (list == null || !root.ds_exists(list, 2)) return; Object.keys(K.SPOTS).forEach(function (g) {
      var men = (team[g] || []).filter(function (p) { return p.id !== skip; }), n = 0; for (var i = 0; i < root.ds_list_size(list) && n < men.length; i++) {
        var q = root.ds_list_find_value(list, i); if (!C.exists(q) || C.get(q, 'rb_career_hs') === 1 || num(C.get(q, 'position')) !== GROUP[g]) continue; var p = men[n++], w = p.name.split(' '), r = Math.max(7, Math.min(10, Math.round((num(p.ovr) - 38) / 6)));
        C.set(q, 'fname', w[0]); C.set(q, 'lname', w.slice(1).join(' ')); ['skill', 'speed', 'strength', 'stamina'].forEach(function (k) { C.set(q, k, r); }); if (p.skin != null) C.set(q, 'skin', p.skin);
      }
    });
  }
  // us: 0 AFC, 1 NFC. me: your player's sheet for the field, or null to run the whole team.
  function kick(o) {
    return L.play({us: o.us, them: 1 - o.us, home: true, stage: 'pro', key: o.key, h: null, guest: o.me || null, hub: !!o.x, teams: TEAMS, art: art(), dress: function (mine, his) { dress(mine, o.teams[o.us], o.skip); dress(his, o.teams[1 - o.us]); }, done: o.done});
  }
  var crest = null, mark = null;
  function art() { // the shield at midfield, twice its size like every other crest
    fetchShield(); crest = shield; if (!mark && crest.img) { var i = crest.img, w = i.naturalWidth || i.width, h = i.naturalHeight || i.height; if (w) { var k = Math.max(1, Math.floor(104 / Math.max(w, h))), g; mark = root.document.createElement('canvas'); mark.width = w * k; mark.height = h * k; g = mark.getContext('2d'); g.imageSmoothingEnabled = false; if (Math.max(w, h) > 104) { mark.width = Math.round(w * 104 / Math.max(w, h)); mark.height = Math.round(h * 104 / Math.max(w, h)); } g.drawImage(i, 0, 0, mark.width, mark.height); } }
    return {uid: 'probowl', name: 'PRO BOWL', mascot: 'PRO BOWL', primary: '#0B1B3F', secondary: '#C8102E', crest: mark};
  }
  root.setTimeout(art, 6000);
  var shield = {img: null, at: 0};
  function fetchShield() { var A = root.RBC27FranchiseArt; if (shield.img || Date.now() - shield.at < 1200 || !A || !A.customLogo) return; shield.at = Date.now(); A.customLogo('nfl').then(function (c) { if (c && !shield.img) { shield.img = c; art(); } }); }

  // ---- The announcement ---------------------------------------------------------------------
  function board(teams, c, me, t) { // one conference, three columns
    var W = S.W, tone = '#' + TEAMS[c].primary, men = K.list(teams[c]); S.stadium(tone, t); S.badge(L.logo(970100 + c), 40, 22, 42); S.word(K.CONF[c] + ' PRO BOWL TEAM', W / 2 - 2, 24, 20, '#ffe08a', 'center', 320);
    men.forEach(function (p, i) { var x = 14 + i % 3 * 153, gap = Math.min(27, (S.H - 52) / Math.ceil(men.length / 3)), y = 42 + Math.floor(i / 3) * gap, k = S.out(S.span(t, 80 + i * 45, 300)); S.fade(k, function () { S.plate(x, y, 147, gap - 3, p.id === me ? '#1f7a4c' : tone); S.word(K.group(p.pos), x + 6, y + gap / 2 - 1, 7, '#ffe9b0'); S.word(p.name.toUpperCase(), x + 27, y + gap / 2 - 1, 8, '#fff', 'left', 116); }); });
  }
  function show(o) { // {teams, me: {id, name, pos, x} or null, us, inBowl, picks: [{t, go}], done}
    var W = S.W, me = o.me, face = null; if (me && me.x) try { face = S.face({map: C.exists(me.x.p) ? me.x.p : S.stranger(me.name), pos: me.pos, state: me.x.s, shirt: '#' + TEAMS[o.us].primary, helmet: '#' + TEAMS[o.us].primary}); } catch (_) {}
    var scenes = [{hold: 900, sound: 'open', draw: function (t) { S.stadium('#16254f', t); S.crowd(); art(); if (crest && crest.img) S.badge(crest.img, W / 2, S.H * 0.6, 84); S.badge(L.logo(970100), W / 2 - 130, S.H * 0.6, 96); S.badge(L.logo(970101), W / 2 + 130, S.H * 0.6, 96); S.word('THE PRO BOWL', W / 2 - 8, S.H * 0.18, 30, '#ffe08a', 'center', 360); S.word('AFC AGAINST NFC. SEVEN ON SEVEN. SUPER BOWL WEEK.', W / 2 - 8, S.H * 0.18 + 26, 9, '#fff', 'center', 380); }},
      {hold: 1100, sound: 'card', draw: function (t) { board(o.teams, 0, o.in ? me && me.id : null, t); }}, {hold: 1100, sound: 'card', draw: function (t) { board(o.teams, 1, o.in ? me && me.id : null, t); }}];
    if (me) scenes.push({hold: 700, sound: o.in ? 'win' : 'low', enter: function () { if (o.in) S.confetti(['#' + TEAMS[o.us].primary, '#ffe08a', '#ffffff'], 110); }, picks: o.picks, draw: function (t) {
      S.stadium('#' + TEAMS[o.us].primary, t); S.pic(face, 112, S.H - 26, Math.min(150, S.H - 70)); S.word(o.in ? 'YOU ARE A PRO BOWLER' : 'NOT THIS YEAR', 206, S.H * 0.2, 19, o.in ? '#ffe08a' : '#fff', 'left', 262);
      S.wrap(o.inBowl ? 'You have a Super Bowl to win, so you sit this one out. The honor is yours for good.' : o.in ? 'Fans, players and coaches voted you onto the ' + K.CONF[o.us] + ' team. Go put on a show.' : 'You did not get the votes. You can still run the ' + K.CONF[o.us] + ' from the sideline.', 206, S.H * 0.2 + 28, 10, '#fff', 258, 16);
    }}); return S.open({label: 'Pro Bowl', scenes: scenes, done: o.done});
  }
  function ending(o) { // {score: [afc, nfc], mvp: {name, pos, line, you}, us}
    var W = S.W, win = o.score[0] > o.score[1] ? 0 : 1, c = '#' + TEAMS[win].primary; S.open({label: 'Pro Bowl result', done: o.done, scenes: [{hold: 1200, sound: 'win', enter: function () { S.confetti([c, '#ffe08a', '#ffffff'], 120); }, draw: function (t) {
      S.stadium(c, t); S.crowd(); S.word('THE ' + K.CONF[win] + ' WINS THE PRO BOWL', W / 2 - 8, S.H * 0.18, 20, '#ffe08a', 'center', 370); S.badge(L.logo(970100), W / 2 - 110, S.H * 0.18 + 34, 50); S.word(o.score[0], W / 2 - 48, S.H * 0.18 + 34, 22, '#fff', 'center'); S.word(o.score[1], W / 2 + 48, S.H * 0.18 + 34, 22, '#fff', 'center'); S.badge(L.logo(970101), W / 2 + 110, S.H * 0.18 + 34, 50);
      S.fade(S.span(t, 500, 400), function () { S.plate(W / 2 - 120, S.H * 0.46, 240, 48, c); S.word('MOST VALUABLE PLAYER', W / 2, S.H * 0.46 + 12, 8, '#ffe9b0', 'center'); S.word(o.mvp.name.toUpperCase(), W / 2, S.H * 0.46 + 29, 15, o.mvp.you ? '#74e5bd' : '#fff', 'center', 226); S.word(o.mvp.line || o.mvp.pos, W / 2, S.H * 0.46 + 42, 7, '#fff', 'center', 226); });
    }}]});
  }
  function mvp(teams, win, me, line) { // you, if you won it with a big day; otherwise one of the winners' stars
    if (me && line && num(line.g) >= 11) return {name: me.name, pos: me.pos, you: 1, line: stat(line, me.pos)}; var men = K.list(teams[win]).filter(function (p) { return ['QB', 'RB', 'WR'].indexOf(K.group(p.pos)) >= 0 && !(me && p.id === me.id); }), p = men[Math.floor(rnd() * men.length)]; return {name: p.name, pos: p.pos, line: p.pos + '   ' + String(clubOf(p).mascot || '').toUpperCase()};
  }
  function stat(line, pos) { try { return root.RBC27CareerSenior.lineText(Object.assign({position: K.group(pos)}, line)); } catch (_) { return ''; } }

  // ---- Your NFL career -------------------------------------------------------------------------
  function now() { var x = H.context && H.context(), st = P && P.state && P.state(); return x && !x.preview && !x.setup && x.pro && x.pro.player && !x.j.retired && !x.pro.retired && x.pro.club >= 0 && st ? {x: x, st: st} : null; }
  function due(st) { return st.phase === 'season' && num(st.week) === 22; }
  function record(x, st) { // named once, then it does not change
    var r = x.j.probowl27; if (r && r.y === st.year) return r; var me = x.pro.player, votes = {}, d = x.j.social; votes[me.id] = Math.min(5, num(d && d.fans) / 60000 * 5); var t = K.pick(league(st), votes), c = K.has(t, me.id);
    r = x.j.probowl27 = {y: st.year, teams: t, in: c >= 0 ? 1 : 0, conf: K.conf(x.pro.club), key: 'probowl|' + st.year + '|' + me.name}; return r;
  }
  function sheet(x) { // your player for the field, in the high school record's shape
    var me = x.pro.player, w = me.name.split(' '), pos = K.group(x.pos); if (['QB', 'RB', 'WR', 'TE', 'LB', 'DB', 'S'].indexOf(pos) < 0) return null; var skin = C.exists(x.p) ? num(C.get(x.p, 'skin')) : 0;
    return {fname: w[0], lname: w.slice(1).join(' '), position: pos, stars: 5, ability: 5, skin: skin, faceX: C.exists(x.p) ? num(C.get(x.p, 'face_x')) : 0, faceY: C.exists(x.p) ? num(C.get(x.p, 'face_y')) : 0, journey: {}};
  }
  function finish(x, r, score, line) {
    var c = r.conf, s = c ? [score[1], score[0]] : score.slice(), win = s[0] > s[1] ? 0 : 1, me = {id: x.pro.player.id, name: x.pro.player.name, pos: x.pos}, m = mvp(r.teams, win, r.in && win === c ? me : null, line), F = root.RL27Fans; r.score = s; r.mvp = m;
    if (r.in && !r.book) { r.book = 1; if (m.you) { (x.j.titles27 = x.j.titles27 || []).push({y: r.y, kind: 'award', name: 'PRO BOWL MVP'}); x.s.clout = Math.min(100, num(x.s.clout) + 4); } if (F) { F.apply(x.s, {fans: F.shares(m.you ? 6 : 2, num(x.j.social && x.j.social.fans)), rep: 1}); F.add(x.s, [{kind: 'writer', mood: 'win', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: 'Pro Bowl: AFC ' + s[0] + ', NFC ' + s[1] + '. ' + (m.you ? me.name + ' is the MVP.' : m.name + ' takes the MVP.')}]); } }
    H.save(); ending({score: s, mvp: m, done: function () { H.open('football'); }});
  }
  function playIt(x, r) {
    var me = r.in ? sheet(x) : null, ok = kick({us: r.conf, teams: r.teams, me: me, skip: me ? x.pro.player.id : null, x: x, key: r.key, done: function (score, line) { var n = now(); if (!n) return; if (!score) { H.open('football'); return; } finish(n.x, n.x.j.probowl27 || r, score, line); }}); if (!ok && H.toast) H.toast('The Pro Bowl could not start.');
  }
  function simIt(x, r) { L.dropMid(r.key); var q = K.sim(rnd), g = r.in ? 6 + rnd() * 9 : 0; finish(x, r, r.conf ? [q[1], q[0]] : q, r.in && g >= 11 ? {g: g} : null); }
  function bowl(x, st) { var g = (st.weeks[21] || [])[0]; return !!(g && (g.home === x.pro.club || g.away === x.pro.club)); }
  function announce(n) {
    var x = n.x, r = record(x, n.st), act = null, out = bowl(x, n.st), me = {id: x.pro.player.id, name: x.pro.player.name, pos: x.pos, x: x}; H.save();
    if (r.in && !r.named) { r.named = 1; (x.j.titles27 = x.j.titles27 || []).push({y: n.st.year, kind: 'award', name: 'PRO BOWL'}); if (root.RL27Fans) root.RL27Fans.apply(x.s, {fans: root.RL27Fans.shares(4, num(x.j.social && x.j.social.fans)), rep: 2}); x.s.clout = Math.min(100, num(x.s.clout) + 3); H.save(); }
    var picks = out && r.in ? [{t: 'WATCH IT', go: function () { act = 'sim'; }}, {t: 'BACK TO WORK'}] : [{t: r.in ? 'PLAY IN IT' : 'RUN THE ' + K.CONF[r.conf], go: function () { act = 'play'; }}, {t: 'SIM IT', go: function () { act = 'sim'; }}, {t: 'LATER'}];
    return show({teams: r.teams, me: me, in: r.in, us: r.conf, inBowl: out && r.in, picks: picks, done: function () { var q = now(); if (!act || !q) return H.refresh && H.refresh(); root.setTimeout(function () { if (act === 'play') playIt(q.x, r); else simIt(q.x, r); }, 60); }});
  }
  function live(x) { var n = now(), r = x && x.j && x.j.probowl27; return !!(api.enabled && n && due(n.st) && !(r && r.y === n.st.year && r.score)); }
  function line(x) { var r = x.j.probowl27, n = now(); return r && n && r.y === n.st.year ? L.mid(r.key) ? 'Finish the game you left' : r.in ? 'You made it. AFC against NFC' : 'AFC against NFC' : 'The teams are out'; }
  function reopen() { var n = now(); if (!n || !due(n.st)) return; var r = n.x.j.probowl27; if (r && r.y === n.st.year && L.mid(r.key)) return playIt(n.x, r); announce(n); }
  S.wait('probowl', function (m) {
    if (!api.enabled) return false; var n = now(), st, note, t, q; if (n) { if (!due(n.st) || n.x.j.probowlSeen === n.st.year || n.x.j.probowl27 && n.x.j.probowl27.y === n.st.year) return false; n.x.j.probowlSeen = n.st.year; return announce(n); }
    // An NFL head coach sees the teams and the result.
    var x = H.context && H.context(); st = P && P.state && P.state(); if (x && x.pro || !st || !due(st) || !P.coaching || !(P.coaching() >= 0)) return false; note = S.note(m, 'rl27_probowl'); if (note.y === st.year) return false; S.note(m, 'rl27_probowl', {y: st.year}); t = K.pick(league(st)); q = K.sim(rnd);
    return show({teams: t, me: null, us: 0, done: function () { root.setTimeout(function () { ending({score: q, mvp: mvp(t, q[0] > q[1] ? 0 : 1)}); }, 60); }});
  });

  // ---- From the main menu -------------------------------------------------------------------------
  function quick(us, back) { // opening-day rosters, you run a conference
    return root.RL27Buzz.everyone().then(function (all) {
      var t = K.pick(all.map(function (p) { return {id: p.name + p.uid, name: p.name, pos: p.pos, club: p.uid - 900000, ovr: p.ovr, pts: 0, skin: p.skin}; }));
      return kick({us: us, teams: t, me: null, key: 'probowl|menu|' + us, done: function (score) { if (!score) return back && back(); var s = us ? [score[1], score[0]] : score.slice(); ending({score: s, mvp: mvp(t, s[0] > s[1] ? 0 : 1), done: back}); }});
    });
  }
})(typeof window !== 'undefined' ? window : globalThis);
