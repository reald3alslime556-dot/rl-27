/*
 * RL 27 rivalry week: the hype, the talk, and what you say back.
 *
 * In the week of a rivalry game (or a game against your own career rival) the
 * feed fills up with trash talk and a short show asks how you answer. The
 * answer moves the heat, and the heat decides how many fights break out in
 * the game (rl27-fights.js reads RL27Beef.match()).
 *
 * High school: the show plays before kickoff (rl27-pregame.js asks before()).
 * College: after the rivalry show. NFL: old grudges and your own rival get the
 * show; other division games only the posts. Dynasty coaches give a speech.
 * Saved in journey.beef27, or on the league (rl27_beef) for a coach.
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, K = root.RL27BeefCore, R = root.RBC27, C = root.RBC27Career, H = root.RBC27Journey, KEY = 'rl27_beef', rnd = Math.random; if (!S || !K || !R || !C || root.RL27Beef) return;
  var api = root.RL27Beef = {enabled: true, now: now, match: match, before: before, school: school, show: show, arch: archClubs, record: record}, num = S.num;
  R.feature({id: 'rl27Beef', area: 'gameday', name: 'RL 27 rivalry week trash talk', default: true, online: 'off'});
  function on() { return api.enabled && R.on('rl27Beef') && !R.online(); }
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function hs() { return root.global && root.global.rbCareerHS || null; }
  function clubName(id) { var c = root.RBC27Franchise.club(id); return String(c && c.mascot || ''); }
  function archClubs(a, b) { return a >= 0 && b >= 0 && a !== b && K.arch(clubName(a), clubName(b)); }
  function clubOf(r) { // where he plays today: he may have been traded since the last look
    var t = r && r.pid != null && root.RBC27ProLeague && root.RBC27ProLeague.state(), i; if (t) for (i = 0; i < t.teams.length; i++) if (t.teams[i].some(function (p) { return p.id === r.pid; })) return i; return -1;
  }
  function foeOf(r) { return r && !r.gone ? r : null; }

  // ---- Is the next game a rivalry? {key, kind, name, us, them, mine: his name or '', heat, big, s, j} ----------
  function exTeam(s, pro, id) { var V = root.RL27Revenge; return V ? V.of(s, pro, id) : null; }
  function fill(o, s, r, theirs) {
    o.s = s || null; o.j = s && s.journey || null; o.ex = s && o.b != null && o.level !== 'hs' ? exTeam(s, !!o.pro, o.b) : null; if (o.ex) { o.soft = o.kind || 'ex'; if (!o.kind || o.kind === 'division') { o.kind = 'revenge'; o.name = 'REVENGE GAME'; } } o.rival = theirs && r ? r.n : ''; o.handle = theirs && r && root.RL27RivalCore ? root.RL27RivalCore.handle(r) : '';
    if (!o.kind && !o.rival) return null; if (!o.kind) o.name = 'PERSONAL'; o.base = K.base(o.kind, !!o.rival, r && r.heat); o.big = o.kind !== 'division' || !!o.rival; o.last = s ? String(s.lname || '') : ''; if (s && !o.last) try { o.last = String(C.get(C.player(R.master()), 'lname') || ''); } catch (_) {} return o;
  }
  function school(h) { // the high school game about to be played
    h = h || hs(); if (!h || !h.schedule || h.ot7) return null; var st = root.RBC27CareerRecruit && root.RBC27CareerRecruit.state && root.RBC27CareerRecruit.state(), at = h.stage === 'game' || !st ? (h.week || 1) - 1 : num(st.week), r = foeOf(h.journey && h.journey.rival27), g = h.schedule[at];
    if (!g || g.playoff || K.schoolGame(h.schedule, r && r.from) !== at) return null; return fill({key: 'h' + (h.season || 1) + '.' + at, kind: 'school', name: 'RIVALRY WEEK', us: h.school && h.school.name || 'us', them: g.name, level: 'hs'}, h, r, r && r.from && String(r.from).toLowerCase() === String(g.name).toLowerCase());
  }
  function now() {
    var m = R.master(), x = H && H.context && H.context(), i, r; if (hs()) return school(hs()); if (!m || x && (x.preview || x.j.retired)) return null; r = foeOf(x && x.j.rival27);
    if (x && x.pro) {
      var q = x.pro, a = q.club, b = q.opponent; if (q.finished || a < 0 || !(b >= 0) || q.week > 18) return null; var old = archClubs(a, b);
      return fill({key: 'n' + q.year + '.' + q.week, kind: old ? 'named' : a >> 2 === b >> 2 ? 'division' : '', name: old ? 'OLD GRUDGES' : 'DIVISION RIVALRY', us: clubName(a), them: clubName(b), a: a, b: b, pro: true, level: 'pro'}, x.s, r, r && clubOf(r) === b);
    }
    i = root.RL27Rivalry && root.RL27Rivalry.next(m); if (x && x.setup) return null; if (!i) { // not a rivalry, but he may still be over there
      if (!r && !(x && x.j.ex27 && x.j.ex27.length)) return null; var f = root.gml_Script_s_get_human_fixture_by_week(m, m, num(m.gmlweek)); if (!C.exists(f)) return null; var me = num(m.gmlmyteam_id), foe = num(get(f, 'home_team'), -1); if (foe === me) foe = num(get(f, 'away_team'), -1); if (!(r && foe === r.uid) && !exTeam(x && x.s, false, foe)) return null;
      var t = root.gml_Script_s_get_team_by_id(m, m, foe); if (!C.exists(t) || String(get(f, 'human_win')) !== 'unplayed' && num(get(f, 'home_score'), -1) >= 0) return null; i = {me: me, foe: foe, mine: String(C.get(m.gmlmyteam, 'name') || ''), theirs: String(get(t, 'name')), f: f, year: num(m.gmlyear, 1), week: num(m.gmlweek), none: true};
    } else if (String(get(i.f, 'human_win')) !== 'unplayed' && num(get(i.f, 'home_score'), -1) >= 0) return null;
    return fill({key: 'c' + i.year + '.' + i.week, kind: i.none ? '' : i.name === 'RIVALRY WEEK' ? 'set' : 'named', name: i.name, us: i.mine, them: i.theirs, a: i.me, b: i.foe, level: 'college', seenPoster: !i.none}, x ? x.s : null, r, r && r.uid === i.foe);
  }
  function record(o, put) { // this week's note; a new week starts a new one
    var m = R.master(), n = o.j ? o.j.beef27 : S.note(m, KEY); if (!n || n.key !== o.key) n = {key: o.key, heat: o.base, them: o.them}; if (put) Object.assign(n, put); if (o.j) o.j.beef27 = n; else S.note(m, KEY, n); return n;
  }
  function save(o) { try { if (o.level === 'hs') { if (H && H.save) H.save(); } else if (o.s) { if (H && H.context()) H.save(); else C.save(o.s, R.master()); } } catch (e) { console.warn('[RL27] rivalry save', e); } }

  // The match on the field: how hot is it? Exhibitions between rivals count too.
  function match(c) {
    var m = R.master(), t = m && m.gmlteam, a, b, h = hs(), o = null, heat, s = null, r, life = null; if (!on() || !t || !C.exists(t[0]) || !C.exists(t[1])) return null;
    if (h && h.stage === 'game') { o = school(h); return o ? Object.assign(o, {heat: record(o).heat}) : null; }
    var human = num(c.gmlhuman_team) ? 1 : 0; a = num(get(t[human], 'uid'), -1); b = num(get(t[1 - human], 'uid'), -2);
    if (!root.global.gmlexhibition && !(root.RL27After && root.RL27After.coaching)) { try { life = C.playerSeason(m) ? C.state(m) : null; } catch (_) {} } r = foeOf(life && life.journey && life.journey.rival27);
    var pro = a >= 900000 && b >= 900000, ca = a - 900000, cb = b - 900000, named = !pro && root.RBC27Rivalries && root.RBC27Rivalries.name(a, b), set = !pro && (num(get(t[human], 'rival'), -3) === b || num(get(t[1 - human], 'rival'), -3) === a), old = pro && archClubs(ca, cb);
    o = fill({key: '', kind: old || named ? 'named' : set ? 'set' : pro && ca !== cb && ca >> 2 === cb >> 2 ? 'division' : '', name: String(named || ''), us: pro ? clubName(ca) : String(c.gmlteam_name[human] || ''), them: pro ? clubName(cb) : String(c.gmlteam_name[1 - human] || ''), a: pro ? ca : a, b: pro ? cb : b, pro: pro, level: pro ? 'pro' : 'college'}, life, r, r && (pro ? clubOf(r) === cb : r.uid === b)); if (!o) return null;
    var n = root.global.gmlexhibition ? null : life ? o.j.beef27 : S.note(m, KEY); heat = n && n.them === o.them ? n.heat : o.base; o.heat = heat; o.note = n && n.them === o.them ? n : null; return o;
  }

  // ---- The show ----------------------------------------------------------------------------------------------
  function meter(x, y, w, v) { var g = S.g, i, n = 20; for (i = 0; i < n; i++) { g.fillStyle = i / n * 100 < v ? i < 7 ? '#ffd45a' : i < 14 ? '#ff8a3a' : '#ff3b2f' : 'rgba(255,255,255,.16)'; g.fillRect(x + i * w / n, y, w / n - 2, 9); } S.word(K.warm(v), x + w / 2, y + 19, 9, v >= 60 ? '#ff8f80' : '#ffe08a', 'center', w); }
  function backdrop(t, a, b) { var g = S.g, W = S.W, H = S.H; g.fillStyle = '#0a0812'; g.fillRect(0, 0, W, H); [[a, 0, 1], [b, W / 2, -1]].forEach(function (z) { var f = g.createLinearGradient(z[1], 0, z[1] + W / 2, 0); f.addColorStop(z[2] > 0 ? 0 : 1, S.css(S.mix(z[0], [0, 0, 0], 0.35))); f.addColorStop(z[2] > 0 ? 1 : 0, 'rgba(10,8,18,0)'); g.fillStyle = f; g.fillRect(z[1], 0, W / 2, H); });
    for (var i = 0; i < 26; i++) { var k = (t * 0.00022 * (1 + i % 3 * 0.4) + i * 0.137) % 1; g.globalAlpha = (1 - k) * 0.7; g.fillStyle = i % 2 ? '#ff8a3a' : '#ffd45a'; g.fillRect((i * 83) % W + Math.sin(k * 9 + i) * 8, H - k * H * 0.75, 3, 3); } g.globalAlpha = 1; }
  function bubble(k, y, who, text, mine, color) { if (k <= 0) return 0; var g = S.g, W = 372, x = mine ? S.W - W - 20 : 20, e = S.smooth(Math.min(1, k)), h = 48; S.fade(e, function () { x += (mine ? 1 : -1) * (1 - e) * 30; g.fillStyle = 'rgba(0,0,0,.45)'; g.fillRect(x + 3, y + 3, W, h); g.fillStyle = '#1b1530'; g.fillRect(x, y, W, h); g.fillStyle = color; g.fillRect(mine ? x + W - 5 : x, y, 5, h); S.word(who, x + 14, y + 11, 8, color, 'left', W - 28); text.length > 76 ? S.wrap(text, x + 14, y + 23, 7, '#fff', W - 28, 10) : S.wrap(text, x + 14, y + 25, 8.5, '#fff', W - 28, 13); }); return h; }
  function show(o, done) {
    if (S.active || !o) return false; var rec = record(o), from = rec.heat, said = null, picks = o.s ? K.ANSWERS : K.SPEECH, r = rnd(), words = {the: !!o.pro, last: o.last, rival: o.rival, us: o.us, them: o.them, name: o.name}, crest = o.a != null ? [S.crest(o.a, !!o.pro), S.crest(o.b, !!o.pro)] : [{}, {}];
    var talk = [[o.rival ? o.rival.toUpperCase() : 'THEIR LINEBACKER', K.say(o.rival ? 'rival' : 'player', words, r), 0, '#ff8f80'], [K.tag(o.them), K.say('theirs', words, rnd()), 0, '#ffb27a'], o.s ? ['YOUR TEAMMATE', K.say('mate', words, rnd()), 1, '#8fe3c0'] : ['YOUR FANS', K.say('ours', words, rnd()), 1, '#8fe3c0']];
    S.kits().then(function (kits) {
      function hue(id, d) { if (o.pro) { var c = S.club(id); return S.floor('#' + c.primary, '#' + c.helmet); } var k = id != null && kits[id]; return S.floor(k ? k.shirt : d, k ? k.helmet : '#ffffff'); } var ca = hue(o.a, '#24407a'), cb = hue(o.b, '#8a1f2b'), W = S.W;
      function top(a, b) { S.word(a, W / 2, 24, 18, '#ffe08a', 'center', 336); if (b) S.word(b, W / 2, 42, 9, '#fff', 'center', 400); }
      var poster = {hold: 900, sound: 'slam', draw: function (t) { backdrop(t, ca, cb); var H = S.H, k = S.pop(S.span(t, 0, 420)), q = S.pop(S.span(t, 420, 420)); if (crest[0].img) S.badge(crest[0].img, W * 0.2, H * 0.44, 96 * k); if (crest[1].img) S.badge(crest[1].img, W * 0.8, H * 0.44, 96 * q);
        S.word(o.kind === 'revenge' ? 'REVENGE GAME' : o.rival && !o.kind ? 'IT IS PERSONAL' : o.level === 'pro' ? 'NO LOVE LOST' : 'RIVALRY WEEK', W / 2, 30, 26, '#ffe08a', 'center', 420); S.word(o.us.toUpperCase(), W * 0.2, H * 0.72, 13, '#fff', 'center', 170); S.word(o.them.toUpperCase(), W * 0.8, H * 0.72, 13, '#fff', 'center', 170); S.word('VS', W / 2, H * 0.46, 24, '#fff', 'center'); if (o.rival) S.fade(S.span(t, 800, 400), function () { S.word(o.rival.toUpperCase() + ' IS ON THE OTHER SIDELINE', W / 2, H * 0.84, 10, '#ff8f80', 'center', 420); }); }};
      var scenes = [{hold: 2300, sound: 'card', draw: function (t) { backdrop(t, ca, cb); top('THEY HAVE BEEN TALKING', o.us.toUpperCase() + ' VS ' + o.them.toUpperCase()); talk.forEach(function (z, i) { bubble(S.span(t, 250 + i * 700, 350), 56 + i * 55, z[0], z[1], z[2], z[3]); }); }},
        {hold: 400, sound: 'chime', picks: Object.keys(picks).map(function (k) { return {t: picks[k].t, go: function () { said = k; answer(o, picks[k], k); }}; }), draw: function (t) { backdrop(t, ca, cb); if (o.ex) from = record(o).heat; top(o.s ? 'WHAT DO YOU SAY BACK?' : 'WHAT DO YOU TELL THE TEAM?', 'THE HOTTER IT GETS, THE MORE FIGHTS BREAK OUT ON THE FIELD'); bubble(1, 62, talk[0][0], talk[0][1], 0, talk[0][3]); meter(90, 128, 300, from); }},
        {hold: 1500, sound: 'low', draw: function (t) { backdrop(t, ca, cb); var p = picks[said] || {line: '', heat: 0}, to = K.clamp(from + p.heat, 5, 100); top(p.t || '', ''); S.wrap(p.line, W / 2, 74, 12, '#fff', 380, 18, 'center'); meter(90, 122, 300, from + (to - from) * S.smooth(S.span(t, 400, 1000))); S.fade(S.span(t, 1200, 400), function () { S.word(to >= 60 ? 'EXPECT FLAGS. EXPECT FISTS.' : 'KEEP YOUR HEAD ON A SWIVEL ANYWAY.', W / 2, 172, 10, '#ffe08a', 'center', 400); }); }}];
      if (!o.seenPoster) scenes.unshift(poster);
      if (o.ex) { // the building that used to be yours
        var V = root.RL27RevengeCore, pos = 'QB', done2 = null, love = o.ex.mood; try { pos = root.RBC27Journey.context().pos; } catch (_) {} o.pos = pos; function kit(id) { if (o.pro) { var q = S.club(id); return {shirt: '#' + q.primary, helmet: '#' + q.helmet, pants: '#' + q.pants, skin: '#8a5a3c'}; } var z = kits[id] || {shirt: '#24407a', helmet: '#ffffff', pants: '#ffffff'}; return {shirt: z.shirt, helmet: z.helmet, pants: z.pants, skin: '#8a5a3c'}; }
        var pair = love === 'love' ? [kit(o.b), kit(o.a)] : [kit(o.a), kit(o.b)], paint = root.RL27Revenge.scene(o, pair);
        talk[0] = ['THEIR FRONT OFFICE', V.SAY.front[o.ex.how] || V.SAY.front.left, 0, '#ff8f80']; talk[1] = [K.tag(o.them), V.say(love + 'Fan', words, rnd()), 0, '#ffb27a'];
        scenes.splice(o.seenPoster ? 0 : 1, 0, {hold: 1400, sound: love === 'love' ? 'chime' : 'low', picks: Object.keys(V.ACTS).map(function (k) { return {t: V.ACTS[k].t, go: function () { done2 = V.ACTS[k][love]; answer(o, done2, 'act'); }}; }), draw: paint}, {hold: 1000, draw: function (t) { backdrop(t, ca, cb); if (done2) S.wrap(done2.line, W / 2, S.H * 0.42, 13, '#fff', 380, 20, 'center'); }});
      }
      if (S.open({label: 'Rivalry week trash talk', scenes: scenes, done: function () { if (done) done(); else if (H && H.current && H.current()) H.refresh(); }}) === false && done) done();
    }).catch(function (e) { console.warn('[RL27] rivalry week', e); if (done) done(); }); return true;
  }
  function answer(o, p, k) {
    var n = record(o), F = root.RL27Fans; record(o, {heat: K.clamp(n.heat + p.heat, 5, 100), said: k}); if (!o.s) return; if (F) F.apply(o.s, {fans: F.shares(p.fans * 25, num(o.j.social && o.j.social.fans)), rep: p.rep}); trust(o.s, p.coach);
    if (o.rival && o.j.rival27) o.j.rival27.heat = K.clamp(num(o.j.rival27.heat) + (k === 'talk' ? 8 : k === 'quiet' ? -4 : 2), 0, 100); save(o);
  }
  function trust(s, n) { try { var T = root.RBC27CareerSocial; if (T && T.trust) T.trust(s); var d = s.journey && s.journey.social; if (d && n && Number.isFinite(Number(d.hc))) d.hc = K.clamp(Number(d.hc) + n, 0, 100); } catch (_) {} }
  api.trust = trust; api.save = save;

  // ---- When ---------------------------------------------------------------------------------------------------------
  function posts(o) { var n = record(o); if (n.posted || !o.s || !root.RL27Fans) return false; record(o, {posted: 1}); var p = root.RL27BuzzCore && root.RL27BuzzCore.PAGES, id = o.level === 'hs' ? 'ot' : rnd() < 0.5 ? 'espn' : 'br', g = p && p[id]; root.RL27Fans.add(o.s, K.week({the: !!o.pro, last: o.last, rival: o.rival, handle: o.handle, us: o.us, them: o.them, name: o.name, page: id, pageWho: g && g.who, pageTag: g && g.at}, rnd)); save(o); return true; }
  S.wait('beef', function () { if (!on()) return false; var o = now(); if (!o) return false; posts(o); if (!o.big || record(o).shown) return false; record(o, {shown: 1}); return show(o); });
  root.setInterval(function () { try { var h = hs(); if (!on() || !h || h.stage === 'game' || !h.journey) return; var o = school(h); if (o) posts(o); } catch (_) {} }, 3000);
  function before(x, go) { // high school: on the way to the field
    try { if (!on() || !x || x.kind !== 'hs') return false; var o = school(hs()); if (!o || record(o).shown) return false; posts(o); record(o, {shown: 1}); return show(o, go); } catch (e) { console.warn('[RL27] rivalry week', e); return false; }
  }
})(typeof window !== 'undefined' ? window : globalThis);
