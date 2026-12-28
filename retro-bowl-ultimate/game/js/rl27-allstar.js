/*
 * RL 27 All-American Game. High school career, after your last game and before
 * you sign: four stars or a top 150 ranking gets you in. East against West,
 * eleven a side, the best recruits on your own national board. Play it or sim
 * it, then sit down in front of the cameras and pick up a hat.
 *
 * The match runs on the scratch match engine (rl27-ot7.js, plain: true).
 * Picking a hat is the same commitment as the button on your board.
 * Opens by itself once; after that, ALL-AMERICAN on the RECRUITING page.
 * Saved: h.journey.allstar27 {in, seen, score, mvp, hat}.
 */
(function (root) {
  'use strict';
  var K = root.RL27AllStarCore, L = root.RL27OT7, S = root.RL27Stage, C = root.RBC27Career, H = root.RBC27Journey, G = root.RBC27CareerSenior, N = root.RL27HsCore, Q = root.RBC27CareerRecruit, R = root.RBC27, doc = root.document, rnd = Math.random; if (!K || !L || !S || !C || !G || !N || !Q || root.RL27AllStar) return;
  var api = root.RL27AllStar = {enabled: true, ready: ready, more: more, open: open, due: due}, num = S.num, UID = 970300, TONE = ['1B2F6B', '8E1B26'], GOLD = 'E8B93A';
  R.feature({id: 'rl27AllStar', area: 'gameday', name: 'RL 27 All-American Game', default: true, online: 'off'});
  var TEAMS = K.NAMES.map(function (n, i) { var c = TONE[i]; return {uid: UID + i, name: n, badge: i ? 'WEST' : 'EAST', mascot: 'ALL-AMERICANS', state: '', stateCode: '', city: '', classification: 'ALL-STAR', conference: 'ALL-AMERICAN', primary: c, secondary: GOLD, grade: 9.4, kit: {home: [GOLD, c, c, GOLD, c, GOLD, c, GOLD], away: [GOLD, c, 'FFFFFF', c, 'FFFFFF', c, 'FFFFFF', c]}}; });
  // The marks: a star over a letter, drawn a pixel at a time.
  function mark(i) { // 27 x 27, four times up
    var c = doc.createElement('canvas'), g, y, x, a, r, k; c.width = c.height = 108; g = c.getContext('2d'); function dot(x, y, ink) { g.fillStyle = ink; g.fillRect(x * 4, y * 4, 4, 4); }
    function star(cx, cy, R1, ink) { for (y = 0; y < 27; y++) for (x = 0; x < 27; x++) { a = Math.atan2(x - cx, cy - y); r = Math.hypot(x - cx, y - cy); k = Math.abs(((a / (Math.PI * 2) * 5) % 1 + 1.5) % 1 - 0.5) * 2; if (r <= R1 * (0.42 + 0.58 * Math.pow(1 - k, 1.25))) dot(x, y, ink); } }
    star(13, 14, 14, '#ffffff'); star(13, 14, 12.4, '#' + TONE[i]); (i ? ['#...#', '#...#', '#.#.#', '##.##', '#...#'] : ['####.', '#....', '###..', '#....', '####.']).forEach(function (row, j) { row.split('').forEach(function (q, n) { if (q === '#') dot(11 + n, 12 + j, '#' + GOLD); }); }); return c;
  }
  var art = null; function field() { if (!art) { var c = doc.createElement('canvas'), g; c.width = c.height = 104; g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(mark(0), 0, 25, 51, 51); g.drawImage(mark(1), 53, 25, 51, 51); art = c; } return {uid: 'allstar', name: 'ALL-AMERICANS', mascot: 'ALL-AMERICAN', primary: '#16181f', secondary: '#' + GOLD, crest: art}; }
  TEAMS.forEach(function (t, i) { if (L.addMark) L.addMark(t.uid, mark(i)); });

  function hs() { return root.global && root.global.rbCareerHS || null; }
  function book(h) { return h.journey.allstar27 || (h.journey.allstar27 = {}); }
  function board(h, st) { var j = h.journey.hs27 || {}, me = {name: [h.fname, h.lname].join(' '), pos: st.position || h.position || 'QB', score: N.rate(st.stars, st.ability || st.stars)}; return N.board({seed: j.seed || 1, school: h.school ? h.school.name : 'HIGH SCHOOL', state: h.school && h.school.stateCode || st.homeState || '', pos: me.pos, rivals: (h.schedule || []).map(function (g) { return g.name; }), schools: st.pool || []}, st.week, me); }
  function due(h, st) { // the season is over and nothing is signed
    h = h || hs(); st = st || Q.state(); if (!api.enabled || !R.on('rl27AllStar') || !h || !st || !h.journey || h.stage !== 'senior' || !C.fullAllowed()) return false; var k = C.knobs(); if (h.schedule && h.schedule.length) k.crSrWeeks = h.schedule.length; return !!G.signingDay(st, k);
  }
  function ready(h, st) { // worked out once
    h = h || hs(); st = st || Q.state(); if (!due(h, st)) return null; var b = book(h); if (b.in == null) { var rows = board(h, st), me = rows.filter(function (r) { return r.id === 'me'; })[0]; b.in = K.invited(me) ? 1 : 0; b.nat = me && me.nat; } return b.in ? b : null;
  }
  function more(h, st) { var b = ready(h, st); return !!b && !b.hat && (!b.score || K.hats(st.rows).length > 0); } // anything left to do there?
  function field11(h, st) { var rows = board(h, st), me = rows.filter(function (r) { return r.id === 'me'; })[0]; return {teams: K.teams(rows, me), us: K.side(me.state), me: me}; }

  // ---- The match -----------------------------------------------------------------------------------
  var GROUP = {QB: 1, RB: 2, TE: 3, WR: 4, OL: 5, DL: 6, LB: 7, DB: 8, S: 9, K: 10};
  function dress(list, team) { // real names off your board, and all of them can play
    if (list == null || !root.ds_exists(list, 2)) return; Object.keys(K.SPOTS).forEach(function (g) {
      var men = (team[g] || []).filter(function (r) { return r.id !== 'me'; }), n = 0; for (var i = 0; i < root.ds_list_size(list) && n < men.length; i++) { var q = root.ds_list_find_value(list, i); if (!C.exists(q) || C.get(q, 'rb_career_hs') === 1 || num(C.get(q, 'position')) !== GROUP[g]) continue; var r = men[n++], w = r.name.split(' '), v = r.stars >= 5 ? 9 : 8; C.set(q, 'fname', w[0]); C.set(q, 'lname', w.slice(1).join(' ')); ['skill', 'speed', 'strength', 'stamina'].forEach(function (k, z) { C.set(q, k, Math.max(6, Math.min(10, v + (N.hash(r.id + k) % 3) - 1))); }); }
    });
  }
  function play(h, st, f) {
    var ok = L.play({us: f.us, them: 1 - f.us, home: true, stage: 'allstar', plain: true, h: h, key: null, teams: TEAMS, art: field(), dress: function (mine, his) { dress(mine, f.teams[f.us]); dress(his, f.teams[1 - f.us]); }, done: function (score, line) { root.setTimeout(function () { var s2 = Q.state(); if (!score || !s2) return; finish(h, s2, f, score, line); }, 500); }}); if (!ok) { Q.reopen(); }
  }
  function name(h) { return [h.fname, h.lname].join(' '); }
  function star(f, win, h, line) { if (line && win === f.us && num(line.g) >= 10) { var t = ''; if (line.sim) t = h.school ? h.school.name.toUpperCase() : ''; else try { t = G.lineText(Object.assign({position: f.me.pos}, line)); } catch (_) {} return {n: name(h), pos: f.me.pos, you: 1, line: t}; } var men = K.list(f.teams[win]).filter(function (r) { return r.id !== 'me' && ['QB', 'RB', 'WR', 'DL', 'LB'].indexOf(r.pos) >= 0; }), r = men[Math.floor(rnd() * Math.min(6, men.length))]; return {n: r.name, pos: r.pos, line: r.pos + '  ' + r.school.toUpperCase() + ', ' + r.state}; }
  function finish(h, st, f, score, line) { // score: mine first
    var b = book(h), s = f.us ? [score[1], score[0]] : score.slice(), win = s[0] > s[1] ? 0 : 1, m = star(f, win, h, line), F = root.RL27Fans; b.score = s; b.mvp = m;
    if (!b.paid) { b.paid = 1; (h.journey.titles27 = h.journey.titles27 || []).push({y: 0, kind: 'award', name: m.you ? 'ALL-AMERICAN MVP' : 'ALL-AMERICAN'}); if (F) { F.apply(h, {fans: F.shares(m.you ? 14 : 6, num(h.journey.social && h.journey.social.fans)), rep: 2}, null); F.add(h, [{kind: 'writer', mood: 'win', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: 'All-American Game: East ' + s[0] + ', West ' + s[1] + '. ' + (m.you ? m.n + ' is the MVP, and every coach in the country saw it.' : m.n + ' takes home the MVP.')}]); } if (m.you) (st.rows || []).forEach(function (r) { if (r.offer) N.raise(r, 0.1); }); }
    keep(h, st); show(h, st, f, 'result');
  }
  function keep(h, st) { try { if (C.hsKeep) C.hsKeep(h, st); else if (H && H.save) H.save(); } catch (e) { console.warn('[RL27] all-star save', e); } }

  // ---- The shows -------------------------------------------------------------------------------------------
  function face(h, shirt) { try { return S.face({map: S.stranger(name(h), num(h.skin), num(h.faceX), num(h.faceY)), pos: h.position, state: h, shirt: shirt, helmet: shirt}); } catch (_) { return null; } }
  function squad(f, i, t, room) { // one team on a board, three columns
    var W = S.W, tone = '#' + TONE[i], men = K.list(f.teams[i]), rows = Math.ceil(men.length / 3), gap = Math.min(24, (S.H - 54 - (room || 0)) / rows); S.stadium(tone, t); S.badge(L.logo(UID + i), 36, 23, 40); S.word(K.NAMES[i], W / 2, 24, 20, '#ffe08a', 'center', 320);
    men.forEach(function (r, n) { var x = 14 + n % 3 * 153, y = 44 + Math.floor(n / 3) * gap, k = S.out(S.span(t, 60 + n * 28, 260)), me = r.id === 'me'; S.fade(k, function () { S.plate(x, y, 147, gap - 3, me ? '#1f7a4c' : tone); S.word(r.pos, x + 5, y + gap / 2 - 1, 6.5, '#ffe9b0'); S.word(r.name.toUpperCase(), x + 23, y + gap / 2 - 1, 7, '#fff', 'left', 82); S.word('★'.repeat(r.stars), x + 143, y + gap / 2 - 1, 5.5, '#ffd23f', 'right', 36); }); });
  }
  function show(h, st, f, from) {
    var W = S.W, b = book(h), scenes = [], act = null, me = face(h, '#' + TONE[f.us]);
    if (from === 'invite') scenes.push({hold: 900, sound: 'open', draw: function (t) { S.stadium('#1a1c26', t); S.crowd(); S.badge(L.logo(UID), W / 2 - 128, S.H * 0.6, 112); S.badge(L.logo(UID + 1), W / 2 + 128, S.H * 0.6, 112); S.word('THE ALL-AMERICAN GAME', W / 2, S.H * 0.17, 26, '#ffe08a', 'center', 430); S.word('EAST AGAINST WEST. THE BEST SENIORS IN THE COUNTRY.', W / 2, S.H * 0.17 + 25, 9, '#fff', 'center', 420); S.plate(W / 2 - 56, S.H * 0.6 - 10, 112, 20, '#8E1B26'); S.word('LIVE ON TV', W / 2, S.H * 0.6, 9, '#fff', 'center', 100); }},
      {hold: 900, sound: 'win', enter: function () { S.confetti(['#' + TONE[f.us], '#' + GOLD, '#ffffff'], 110); }, draw: function (t) { S.stadium('#' + TONE[f.us], t); S.pic(me, 112, S.H - 26, Math.min(150, S.H - 70)); S.word('YOU ARE INVITED', 206, S.H * 0.2, 21, '#ffe08a', 'left', 220); S.plate(198, S.H * 0.2 + 16, 272, 78, '#' + TONE[f.us]); S.wrap('Number ' + num(b.nat) + ' in the nation. ' + name(h) + ' is an All-American, and he plays for ' + K.NAMES[f.us].replace('TEAM ', 'Team ').replace(/EAST|WEST/, function (x) { return x[0] + x.slice(1).toLowerCase(); }) + '.', 206, S.H * 0.2 + 28, 10, '#fff', 258, 16); }},
      {hold: 1000, sound: 'card', draw: function (t) { squad(f, f.us, t); }}, {hold: 900, sound: 'card', picks: [{t: 'PLAY IN IT', go: function () { act = 'play'; }}, {t: 'SIM IT', go: function () { act = 'sim'; }}, {t: 'LATER'}], draw: function (t) { squad(f, 1 - f.us, t, 40); }});
    else scenes.push({hold: 1200, sound: 'win', enter: function () { S.confetti(['#' + TONE[b.score[0] > b.score[1] ? 0 : 1], '#' + GOLD, '#ffffff'], 120); }, draw: function (t) { var w = b.score[0] > b.score[1] ? 0 : 1; S.stadium('#' + TONE[w], t); S.crowd(); S.word(K.NAMES[w] + ' WINS IT', W / 2, S.H * 0.16, 22, '#ffe08a', 'center', 420); S.badge(L.logo(UID), W / 2 - 112, S.H * 0.16 + 38, 54); S.word(b.score[0], W / 2 - 46, S.H * 0.16 + 38, 24, '#fff', 'center'); S.word(b.score[1], W / 2 + 46, S.H * 0.16 + 38, 24, '#fff', 'center'); S.badge(L.logo(UID + 1), W / 2 + 112, S.H * 0.16 + 38, 54);
      S.fade(S.span(t, 500, 400), function () { S.plate(W / 2 - 120, S.H * 0.48, 240, 48, '#' + TONE[w]); S.word('MOST VALUABLE PLAYER', W / 2, S.H * 0.48 + 12, 8, '#ffe9b0', 'center'); S.word(b.mvp.n.toUpperCase(), W / 2, S.H * 0.48 + 29, 15, b.mvp.you ? '#74e5bd' : '#fff', 'center', 226); S.word(b.mvp.line || b.mvp.pos, W / 2, S.H * 0.48 + 42, 7, '#fff', 'center', 226); }); }});
    if (!S.open({label: 'All-American Game', scenes: scenes, done: function () { root.setTimeout(function () { if (act === 'play') play(h, st, f); else if (act === 'sim') { var q = K.sim(rnd); finish(h, st, f, q, num(st.ability) >= 4 && rnd() < 0.4 ? {g: 11, sim: 1} : null); } else if (from === 'result') tv(h, st); else redraw(); }, 60); }})) redraw();
  }
  function redraw() { try { if (hs() && hs().stage === 'senior') Q.reopen(); } catch (_) {} }

  // ---- The hats: this is the real thing --------------------------------------------------------------------
  function tv(h, st) {
    var b = book(h), was = G.committed(st), list = K.hats(st.rows), W = S.W; if (b.hat || !list.length) return redraw(); if (was && list.indexOf(was) < 0) list = [was].concat(list.slice(0, 2));
    S.kits().then(function (kits) {
      var plain = face(h, '#2a2a36'), crests = list.map(function (r) { return S.crest(r.uid); }), colors = list.map(function (r) { return kits[r.uid] ? kits[r.uid].shirt : '#444a66'; }), pick = -1, gap = list.length > 2 ? 104 : 140;
      function X(i) { return 290 + (i - (list.length - 1) / 2) * gap; }
      function room(lift) { var g = S.g, f = S.H - 46; S.hall('#24407a', 1.1, [92, 280]); S.pic(plain, 92, f + 4, Math.min(132, f - 26)); g.fillStyle = '#5a3a1c'; g.fillRect(24, f - 22, 432, 40); g.fillStyle = '#c9a24a'; g.fillRect(24, f - 24, 432, 3); S.crowd(); list.forEach(function (r, i) { root.RL27Pixels.hat(X(i), f - 37, 1.25, colors[i], crests[i], lift && pick === i ? lift : 0); S.word(r.name.toUpperCase(), X(i), f - 8, 7, pick === i ? '#ffe08a' : '#fff', 'center', gap - 8); }); return f; }
      var scenes = [{hold: 700, sound: 'open', draw: function () { room(); S.word('LIVE', 34, 18, 9, '#ff6a5a'); S.word(name(h).toUpperCase() + ' HAS SOMETHING TO SAY', 240, 26, 14, '#fff', 'center', 320); S.word(was ? 'He gave his word to ' + was.name + '. Is it still them?' : (list.length > 2 ? 'Three hats. ' : list.length > 1 ? 'Two hats. ' : 'One hat. ') + 'The whole country is watching.', 240, 46, 9, '#ffe9b0', 'center', 320); }},
        {hold: 500, sound: 'roll', picks: list.map(function (r, i) { return {t: r.name.toUpperCase(), go: function () { pick = i; G.commit(st, r.uid); b.hat = r.uid; keep(h, st); }}; }).concat([{t: 'NOT YET'}]), draw: function () { room(); S.word('WHICH HAT?', 240, 26, 16, '#ffe08a', 'center', 340); S.word('This is your commitment. You can still change it before you sign.', 240, 46, 8, '#fff', 'center', 340); }},
        {hold: 1100, auto: 2200, sound: 'roll', draw: function (t) { if (pick < 0) { room(); return S.word('"I NEED A LITTLE MORE TIME."', 240, 36, 13, '#fff', 'center', 340); } room(S.out(S.span(t, 500, 900)) * 24); S.word('"FOR THE NEXT FEW YEARS I WILL BE PLAYING AT..."', 240, 36, 10, '#ffe9b0', 'center', 350); }}];
      scenes.push({hold: 1300, sound: 'win', enter: function () { if (pick >= 0) S.confetti([colors[pick], '#ffffff', '#ffe08a'], 140); }, draw: function (t) { if (pick < 0) { S.hall('#24407a', 1.1, [240]); S.pic(plain, 240, S.H - 40, 130); return S.word('THE CAMERAS CAN WAIT', 240, 30, 16, '#fff', 'center', 400); } var f = S.H - 46, q = Math.min(150, S.H - 66), k = S.out(S.span(t, 0, 400)); S.hall(colors[pick], 1.4, [120]); S.badge(crests[pick].img, 120, f - 74, 150, 0.25); S.pic(plain, 120, f + 6, q); root.RL27Pixels.hat(120, f + 6 - q * 0.93 - (1 - k) * 40, q / 86, colors[pick], crests[pick], 0, true); S.crowd(); S.word(list[pick].name.toUpperCase(), 336, S.H * 0.24, 26, '#fff', 'center', 260); S.fade(S.span(t, 450, 400), function () { S.word(was && was.uid === list[pick].uid ? 'HE KEPT HIS WORD' : was ? 'HE FLIPPED ON LIVE TV' : 'IT IS OFFICIAL', 336, S.H * 0.24 + 28, 12, '#74e5bd', 'center', 260); S.wrap('Your board is updated. Sign whenever you are ready.', 336, S.H * 0.24 + 54, 9, '#fff', 240, 14, 'center'); }); }});
      if (!S.open({label: 'Commitment', scenes: scenes, done: function () { if (pick >= 0 && root.RL27Fans) { var r = list[pick], flip = was && was.uid !== r.uid; root.RL27Fans.add(h, [{kind: 'page', page: 'espn', mood: flip ? 'ok' : 'good', who: 'ESPN', check: 1, tag: '@espn', text: (flip ? 'FLIPPED: ' : 'COMMITTED: ') + name(h) + ' picks ' + r.name + ' live at the All-American Game.', likes: 60000 + Math.round(rnd() * 90000)}]); keep(h, st); } redraw(); }})) redraw();
    });
  }

  function open() { var h = hs(), st = Q.state(), b = ready(h, st); if (!b || S.active) return false; if (b.score) return b.hat ? false : (tv(h, st), true); if (H && H.close) H.close(); b.seen = 1; show(h, st, field11(h, st), 'invite'); return true; }
  // It opens by itself the first time you are on your board with the season done.
  root.setInterval(function () { try { var h = hs(); if (!h || h.stage !== 'senior' || S.active || L.live || L.run || !Q.visible || root.RBC27Journey && root.RBC27Journey.current && root.RBC27Journey.current()) return; var b = ready(h); if (b && !b.seen && !b.score) { b.seen = 1; open(); } } catch (e) { api.enabled = false; console.warn('[RL27] all-star', e); } }, 1500);
})(typeof window !== 'undefined' ? window : globalThis);
