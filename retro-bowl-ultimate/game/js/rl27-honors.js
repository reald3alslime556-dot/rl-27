/*
 * RL 27 NFL awards night, in Super Bowl week like the real one: the red
 * carpet, both rookies of the year, defensive and offensive player, coach of
 * the year, the All-Pro team, then the MVP finalists and the envelope.
 *
 * The league already decides every winner after week 18 (dynasty/pro-news.js,
 * state.rbAwards); this only hands them out. If you win you give a speech and
 * the fans hear it. Plays once a season for NFL players and NFL coaches, and
 * again from WATCH AWARDS NIGHT on the NFL AWARDS page.
 *
 * Saved: journey.honors27 (career), note rl27_honors (coach) = the last year
 * shown; journey.suit27 = what you wore.  Off: RL27Honors.enabled = false
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RL27Stage, P = root.RL27Pixels, L = root.RBC27ProLeague, R = root.RBC27; if (!H || !C || !S || !P || !L || !R || root.RL27Honors) return;
  var api = root.RL27Honors = {enabled: true, show: show}, num = S.num;
  function talk(x, p) { if (root.RL27Fans) root.RL27Fans.add(x.s, p); } function touch(x, e) { if (root.RL27Fans) root.RL27Fans.apply(x.s, e); }
  function last(n) { return String(n || '').split(' ').slice(1).join(' ') || String(n || ''); }

  var LOOKS = [{t: 'BLACK TUXEDO', w: {kind: 'tux', color: '#17171f', tie: '#0a0a10'}}, {t: 'TEAM COLOR SUIT', w: null}, {t: 'ALL WHITE', w: {kind: 'tux', color: '#e9e6dc', shirt: '#24242e', tie: '#c9a24a'}}];
  var SAY = [{t: 'THANK MY TEAM', me: 'This has my name on it, but there are 53 of us. I love you guys.', fans: 1500, rep: 5}, {t: 'THANK MY FAMILY', me: 'Mom, Dad, everybody who drove me to practice. We did it.', fans: 1200, rep: 6}, {t: 'JUST GETTING STARTED', me: 'Get a bigger shelf ready. I am coming back for another one.', fans: 3200, rep: -2}];
  var CARDS = [['oroy', 'OFFENSIVE ROOKIE OF THE YEAR'], ['droy', 'DEFENSIVE ROOKIE OF THE YEAR'], ['dpoy', 'DEFENSIVE PLAYER OF THE YEAR'], ['opoy', 'OFFENSIVE PLAYER OF THE YEAR']];

  // Every guest gets a different suit; the winner's team shows in the tie.
  var RACK = ['#17171f', '#1f2c4d', '#4a1f2c', '#2c3f36', '#4a4b57', '#5a4630'];
  function guest(st, w, i) {
    var p = null; (st.teams || []).some(function (t) { p = (t || []).filter(function (q) { return q && q.id === w.id; })[0] || null; return p; });
    var f = {skin: 0, face_x: 0, face_y: 0}, club = S.club(w.club); try { if (p) f = root.RBC27FranchiseCore.portrait(p); } catch (_) {}
    return P.dress(S.face({map: S.stranger(w.n, f.skin, f.face_x, f.face_y), pos: w.pos, shirt: '#333333', helmet: '#333333'}), {kind: i % 2 ? 'suit' : 'tux', color: RACK[i % RACK.length], tie: i % 2 ? '#' + club.primary : '#0a0a10'});
  }
  // x: the career page's context, or null for a coach. again: a rerun changes nothing.
  function show(st, x, again) {
    var aw = st && st.rbAwards && st.rbAwards[st.year]; if (!aw || !aw.mvp || !aw.mvp[0] || S.active) return false;
    var W = S.W, me = x && x.pro && x.pro.player || null, crests = {}, faces = {}, look = x && x.j.suit27 || null, sum = {fans: 0, rep: 0}, heard = [], said = null, team = me ? S.club(x.pro.club) : null, you = me ? null : L.coaching ? L.coaching() : -1, mineFace = null, scenes = [];
    function mine(w) { return !!(me && w && w.id === me.id); } function ours(w) { return !!(w && w.club === (me ? x.pro.club : you)); }
    function crest(c) { return crests[c] || (crests[c] = S.crest(c, true)); }
    function wear(o) { look = o; mineFace = P.dress(S.face({map: C.exists(x.p) ? x.p : S.stranger(me.name), pos: x.pos, state: x.s, shirt: '#333333', helmet: '#333333'}), o); if (x) x.j.suit27 = o; }
    if (me) wear(look || LOOKS[0].w); var all = CARDS.map(function (c) { return aw[c[0]]; }).concat(aw.mvp.slice(0, 4)).filter(Boolean); all.forEach(function (w, i) { crest(w.club); if (!faces[w.id]) faces[w.id] = mine(w) ? 'me' : guest(st, w, i); });
    function face(w) { return mine(w) ? mineFace : faces[w.id]; }
    function flashes(t) { var g = S.g, n = Math.floor(t / 150), i; for (i = 0; i < 2; i++) { var q = (n * 7919 + i * 4801) % 13; if (q > 4) continue; var fx = (n * 131 + i * 247) % W, fy = 60 + (n * 37 + i * 91) % Math.max(20, S.H - 140); g.fillStyle = 'rgba(255,255,255,.95)'; g.fillRect(fx - 2, fy - 8, 4, 16); g.fillRect(fx - 8, fy - 2, 16, 4); g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(fx - 8, fy - 8, 16, 16); } }
    function carpet(t) { // ropes, photographers, a wall of little logos
      var g = S.g, H0 = S.H, f = H0 - 62, i, j; g.fillStyle = '#14101f'; g.fillRect(0, 0, W, H0); for (j = 0; j < 5; j++) for (i = 0; i < 9; i++) { g.fillStyle = (i + j) % 2 ? '#1c1730' : '#221b3a'; g.fillRect(i * 54, 50 + j * 24, 54, 24); if ((i + j) % 2) S.badge((team ? crest(x.pro.club) : crest(aw.mvp[0].club)).img, i * 54 + 27, 62 + j * 24, 16, 0.5); else S.word('RL 27', i * 54 + 27, 62 + j * 24, 7, '#c9a24a', 'center', 44); }
      g.fillStyle = '#7a1224'; g.fillRect(0, f, W, H0 - f); g.fillStyle = '#a81c34'; for (i = 0; i < 60; i++) g.fillRect(i * 8 + (i * 5 % 4), f + 2 + i * 13 % Math.max(8, H0 - f - 6), 4, 2); g.fillStyle = '#c9a24a'; g.fillRect(0, f, W, 2);
      for (i = 0; i < 6; i++) { var px = 20 + i * 88; g.fillStyle = '#c9a24a'; g.fillRect(px, H0 - 46, 4, 40); g.fillRect(px - 2, H0 - 50, 8, 5); g.fillStyle = '#4a0d1a'; for (j = 0; j < 10; j++) g.fillRect(px + 4 + j * 8.4, H0 - 42 + Math.round(Math.sin(j / 9 * Math.PI) * 9), 9, 4); }
    }
    scenes.push({hold: 900, sound: 'open', draw: function (t) { S.hall('#3a2a10', 1.3, [120, 360]); var f = S.H - 46; P.award(W / 2, f + 4, Math.min(112, f - 74) * S.out(S.span(t, 150, 600))); S.crowd(); S.word('NFL AWARDS NIGHT', W / 2 - 10, 28, 25, '#ffe08a', 'center', 350); S.word('YEAR ' + st.year + '. THE BEST OF THE SEASON, ALL IN ONE ROOM.', W / 2 - 10, 52, 9, '#fff', 'center', 360); flashes(t); }});
    if (me && !again) {
      scenes.push({hold: 700, sound: 'card', picks: LOOKS.map(function (o) { return {t: o.t, go: function () { wear(o.w || {kind: 'suit', color: '#' + team.primary, tie: '#' + (team.secondary || team.helmet), shirt: '#f4f4f8'}); }}; }), draw: function (t) { carpet(t); S.pic(mineFace, 118, S.H - 34, Math.min(150, S.H - 66)); flashes(t); S.word('THE RED CARPET', 208, 24, 16, '#ffe08a', 'left', 200); S.plate(204, 74, 264, 66, S.floor('#' + team.primary, '#' + team.helmet)); S.wrap('Every camera in the country is here. What are you wearing?', 214, 92, 12, '#fff', 240, 18); }});
      scenes.push({hold: 1100, auto: 3200, sound: 'chime', draw: function (t) { carpet(t); var k = S.out(S.span(t, 0, 900)); S.pic(mineFace, -40 + 280 * k, S.H - 28, Math.min(158, S.H - 60)); flashes(t); flashes(t + 70); S.word('OVER HERE! OVER HERE!', W / 2 - 10, 28, 16, '#ffe08a', 'center', 330); }});
    }
    function card(label, w, line, pic, i) { // one award: the envelope, then the name
      var c = '#' + S.club(w.club).primary, tone = S.floor(c, '#' + S.club(w.club).helmet), nm = w.you ? 'YOU' : String(w.n).toUpperCase();
      return {hold: 2000, sound: 'roll', draw: function (t) {
        var f = S.H - 46, late = 1300, k = S.out(S.span(t, late, 500)), g = S.g, flip = S.span(t, 500, 700); S.hall(t > late ? S.css(tone) : '#3a2a10', 1.2, t > late ? [120, 366] : [W / 2]); if (t > late && !this.rang) { this.rang = 1; S.sound(mine(w) || ours(w) || w.you ? 'win' : 'card'); if (mine(w) || w.you) S.confetti([c, '#ffe08a', '#ffffff'], 100); }
        if (t <= late) { var ex = W / 2 - 46, ey = f - 78; g.fillStyle = '#0006'; g.fillRect(ex + 4, ey + 6, 92, 58); g.fillStyle = '#f2ead6'; g.fillRect(ex, ey, 92, 58); g.fillStyle = '#d8cba8'; for (var j = 0; j < 23; j++) g.fillRect(ex + j * 2, ey + Math.round(j * 1.2 * (1 - flip)), 92 - j * 4, 2); g.fillStyle = '#b3262e'; g.fillRect(ex + 41, ey + 22 - Math.round(20 * flip), 10, 10); if (flip > 0.4) { g.fillStyle = '#fff'; g.fillRect(ex + 10, ey - Math.round(26 * (flip - 0.4)), 72, 30); } S.crowd(); S.word(label, W / 2 - 10, 28, 15, '#ffe08a', 'center', 350); S.word('AND IT GOES TO...', W / 2, 54, 10, '#fff', 'center'); return; }
        S.badge(crest(w.club).img, 120, f - 70, 130, 0.25); S.g.save(); S.g.globalAlpha = k; S.pic(pic, 120 - (1 - k) * 30, f + 4, Math.min(140, f - 26)); S.g.restore(); P.award(410, f + 4, Math.min(104, f - 80) * k); S.crowd();
        S.word(label, 204, 26, 11, '#ffe08a', 'left', 190); S.fade(k, function () { S.word(nm, 204, 62, 20, '#fff', 'left', 172); S.word((w.pos ? w.pos + '     ' : 'HEAD COACH     ') + S.club(w.club).mascot.toUpperCase(), 204, 84, 9, '#ffe9b0', 'left', 172); String(line || '').split(' · ').slice(0, 4).forEach(function (l, n) { S.word(l, 204, 106 + n * 14, 10, '#fff', 'left', 172); }); if (mine(w) || w.you) S.word('THAT IS YOU!', 204, 166, 11, '#74e5bd', 'left', 172); else if (ours(w)) S.word(me ? 'YOUR TEAMMATE' : 'YOUR PLAYER', 204, 166, 9, '#74e5bd', 'left', 172); });
      }};
    }
    function speech(label, w) { // yours: pick it, then say it
      if (!mine(w) || again) return; scenes.push({hold: 500, sound: 'chime', picks: SAY.map(function (o) { return {t: o.t, go: function () { said = o; heard.push([label, o]); sum.fans += o.fans; sum.rep += o.rep; }}; }), draw: function (t) { podium(); S.word('YOUR SPEECH', 208, 30, 14, '#ffe08a', 'left', 190); S.wrap('The room is quiet. It is all yours.', 208, 64, 12, '#fff', 250, 18); }});
      scenes.push({hold: 1500, draw: function (t) { podium(); S.wrap(('"' + (said || SAY[0]).me + '"').slice(0, Math.floor(t / 26)), 208, 50, 13, '#fff', 250, 20); }});
    }
    function podium() { var f = S.H - 46, g = S.g; S.hall('#3a2a10', 1.3, [112]); S.pic(mineFace, 112, f - 2, Math.min(136, f - 30)); g.fillStyle = '#3a2416'; g.fillRect(70, f - 26, 84, 72); g.fillStyle = '#5a3a22'; g.fillRect(70, f - 26, 6, 72); g.fillStyle = '#c9a24a'; g.fillRect(66, f - 30, 92, 4); g.fillStyle = '#22222c'; g.fillRect(110, f - 46, 2, 16); g.fillRect(107, f - 52, 8, 8); P.award(176, f + 4, 56); S.crowd(); }
    CARDS.forEach(function (c, i) { var w = aw[c[0]]; if (!w) return; scenes.push(mine(w) ? live(c[1], w, i) : card(c[1], w, w.line, face(w), i)); speech(c[1], w); });
    function live(label, w, i) { var made = null, from = null; return {hold: 2000, sound: 'roll', draw: function (t) { if (!made || from !== mineFace) { from = mineFace; var rang = made && made.rang; made = card(label, w, w.line, mineFace, i); made.rang = rang; } made.draw(t); }}; } // your suit is picked during the show
    var coy = aw.coy && aw.coy[0]; if (coy) { var cf = P.dress(S.face({map: coy.you ? S.stranger('YOU COACH', 1, 6, 3) : S.stranger(coy.n || 'Head Coach'), pos: 'QB', shirt: '#333333', helmet: '#333333'}), {kind: 'zip', color: '#' + S.club(coy.club).primary, tie: '#c9a24a'}); crest(coy.club); scenes.push(card('COACH OF THE YEAR', coy, coy.w + '-' + coy.l + (coy.t ? '-' + coy.t : ''), cf, 9)); }
    var pros = (aw.allPro || []).slice(0, 11); if (pros.length) { pros.forEach(function (p) { crest(p.club); }); scenes.push({hold: 1200, sound: 'card', draw: function (t) { S.hall('#20305a', 1, [W / 2]); S.word('THE ALL-PRO TEAM', W / 2 - 10, 26, 18, '#ffe08a', 'center', 340); pros.forEach(function (p, i) { var k = S.out(S.span(t, 100 + i * 70, 350)), cx = 14 + i % 3 * 154, y = 48 + Math.floor(i / 3) * 38, own = mine(p) || ours(p); S.fade(k, function () { S.plate(cx, y, 146, 32, S.floor('#' + S.club(p.club).primary, '#' + S.club(p.club).helmet)); S.badge(crest(p.club).img, cx + 18, y + 16, 24); S.word(last(p.n).toUpperCase(), cx + 36, y + 11, 10, own ? '#74e5bd' : '#fff', 'left', 104); S.word(p.slot + (mine(p) ? '   YOU!' : '   ' + S.club(p.club).mascot.toUpperCase()), cx + 36, y + 23, 7, '#ffe9b0', 'left', 104); }); }); }}); }
    var list = aw.mvp.slice(0, 4).sort(function (a, b) { return a.n < b.n ? -1 : 1; }), win = aw.mvp[0], n = list.length;
    function row(t, lit) { var cw = Math.min(112, 452 / n), x0 = W / 2 - cw * n / 2, f = S.H - 46; list.forEach(function (w, i) { var k = S.out(S.span(t, 100 + i * 120, 450)), x1 = x0 + cw * (i + 0.5); S.fade(k * (lit ? 0.35 + 0.65 * lit(i) : 1), function () { S.pic(face(w), x1, f - 30, Math.min(88, f - 80)); S.plate(x1 - cw / 2 + 4, f - 30, cw - 8, 36, S.floor('#' + S.club(w.club).primary, '#' + S.club(w.club).helmet)); S.word(last(w.n).toUpperCase(), x1, f - 18, 9, '#fff', 'center', cw - 16); S.word(w.pos + '  ' + S.club(w.club).mascot.toUpperCase(), x1, f - 4, 6.5, '#ffe9b0', 'center', cw - 16); }); }); }
    scenes.push({hold: 1200, sound: 'open', draw: function (t) { S.hall('#4a3a10', 1.2, [120, 360]); row(t); S.crowd(); S.word('MOST VALUABLE PLAYER', W / 2 - 10, 26, 18, '#ffe08a', 'center', 340); S.word(n + ' FINALISTS. ONE TROPHY.', W / 2 - 10, 48, 9, '#fff', 'center'); }});
    scenes.push({hold: 3400, auto: 3600, sound: 'roll', draw: function (t) { var cw = Math.min(112, 452 / n), sweep = (Math.sin(t / 400) + 1) / 2 * (n - 1); S.hall('#4a3a10', 1.3, [W / 2 - cw * n / 2 + cw * (sweep + 0.5)]); row(t + 900, function (i) { return S.clamp(1.2 - Math.abs(i - sweep), 0, 1); }); S.crowd(); S.word('AND THE MVP IS...', W / 2 - 10, 32, 19 + Math.sin(t / 180) * 0.5, '#ffe08a', 'center', 340); }});
    scenes.push({hold: 1800, sound: 'win', enter: function () { S.confetti(['#' + S.club(win.club).primary, '#ffe08a', '#ffffff'], 130); }, draw: function (t) { var f = S.H - 46, k = S.out(S.span(t, 0, 500)); S.hall('#' + S.club(win.club).primary, 1.5, [120, 404]); S.badge(crest(win.club).img, 120, f - 72, 140, 0.3); S.pic(face(win), 120, f + 6, Math.min(146, f - 20)); P.award(404, f + 6, Math.min(124, f - 66) * k); S.crowd(); S.word('MOST VALUABLE PLAYER', 206, 26, 11, '#ffe08a', 'left', 180); S.word(String(win.n).toUpperCase(), 206, 60, 21, '#fff', 'left', 156); S.word(win.pos + '     ' + S.club(win.club).mascot.toUpperCase(), 206, 83, 9, '#ffe9b0', 'left', 156); S.fade(S.span(t, 500, 400), function () { String(win.line || '').split(' · ').slice(0, 4).forEach(function (l, i) { S.word(l, 206, 106 + i * 14, 10, '#fff', 'left', 156); }); if (mine(win)) S.word('THAT IS YOU!', 206, 168, 12, '#74e5bd', 'left', 156); }); }});
    speech('MVP', win);
    return S.open({label: 'NFL awards night', scenes: scenes, done: function () {
      if (again || !x) return; var won = CARDS.filter(function (c) { return mine(aw[c[0]]); }).map(function (c) { return c[1]; }); if (mine(win)) won.push('MOST VALUABLE PLAYER'); if ((aw.allPro || []).some(mine)) sum.fans += 800;
      won.forEach(function (w) { (x.j.titles27 = x.j.titles27 || []).push({y: st.year, kind: 'award', name: w}); sum.fans += w === 'MOST VALUABLE PLAYER' ? 6000 : 2500; sum.rep += 3; }); if (won.length) x.s.clout = Math.min(100, num(x.s.clout) + won.length * 6); touch(x, sum);
      talk(x, won.length ? [{kind: 'writer', mood: 'win', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: last(me.name) + ' takes home ' + won.map(function (w) { return w.toLowerCase(); }).join(' and ') + (heard[0] ? ': "' + heard[0][1].me + '"' : '.')}] : [{kind: 'fan', mood: 'good', who: '@touchdown_tina', tag: '', text: last(me.name) + ' on that red carpet though. Robbed of nothing in that suit.'}]); C.save(x.s, x.m); H.save(); H.refresh();
    }});
  }

  // Super Bowl week, or the season's end for whoever skipped past it.
  function due(st) { return !!(st && st.rbAwards && st.rbAwards[st.year] && (st.phase !== 'season' || num(st.week) >= 22)); }
  S.wait('honors', function (m) {
    if (!api.enabled) return false; var x = H.context && H.context(), st = L.state && L.state(), note; if (!due(st)) return false;
    if (x && !x.preview && !x.setup && x.pro && x.pro.player) { if (x.j.retired || x.pro.retired || x.pro.club < 0 || x.j.honors27 === st.year) return false; x.j.honors27 = st.year; H.save(); return show(st, x); }
    if (x && x.pro || !L.coaching || !(L.coaching() >= 0)) return false; note = S.note(m, 'rl27_honors'); if (note.y === st.year) return false; if (!show(st, null)) return false; S.note(m, 'rl27_honors', {y: st.year}); return true;
  });
  api.again = function () { var x = H.context && H.context(); return show(L.state(), x && x.pro && x.pro.player ? x : null, true); };
})(typeof window !== 'undefined' ? window : globalThis);
