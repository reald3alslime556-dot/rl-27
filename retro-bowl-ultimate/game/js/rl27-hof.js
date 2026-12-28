/*
 * RL 27 Hall of Fame: how a career ends.
 *
 * Retire with a legacy score of 75 and you are inducted: the road you took,
 * your numbers, your bust in bronze and a speech you choose. Under 75 it is a
 * farewell night with the same career on the screen. Plays once when the
 * retired page opens (journey.hof27); the page's WATCH button shows it again.
 * Console: RL27Hof.play(RBC27Journey.context(), true)
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, H = root.RBC27Journey, C = root.RBC27Career;
  if (!S || !H || !C || root.RL27Hof) return;
  var api = root.RL27Hof = {enabled: true, play: play, due: due, totals: totals, lines: lines}, num = S.num;
  function due(x) { if (!api.enabled || !x || x.j.hof27 || !x.j.retired || S.active || due.busy) return; due.busy = true; root.setTimeout(function () { due.busy = false; var y = H.context(); if (H.current() !== 'retired' || !y || y.j.hof27) return; y.j.hof27 = 1; play(y, true); H.save(); }, 60); }
  // Every NFL season added up: the finished ones in the log, plus this one.
  function totals(log, now) { var out = {}; (log || []).map(function (r) { return r.stats; }).concat([now]).forEach(function (s) { Object.keys(s || {}).forEach(function (k) { if (Number.isFinite(s[k])) out[k] = (out[k] || 0) + s[k]; }); }); return out; }
  function commas(v) { return String(Math.round(num(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function lines(pos, s) {
    var g = {QB: [['yards', 'PASSING YARDS'], ['touchdowns', 'PASSING TDS'], ['rush_yards', 'RUSHING YARDS']], RB: [['rush_yards', 'RUSHING YARDS'], ['rush_touchdowns', 'RUSHING TDS'], ['yards', 'RECEIVING YARDS']], WR: [['yards', 'RECEIVING YARDS'], ['touchdowns', 'TOUCHDOWNS'], ['complete', 'CATCHES']]}; g.TE = g.WR;
    return (g[pos] || [['tackles', 'TACKLES'], ['sacks', 'SACKS'], ['int', 'INTERCEPTIONS']]).filter(function (r) { return num(s[r[0]]) > 0; }).map(function (r) { return [commas(s[r[0]]), r[1]]; });
  }
  function cupOf(h, titles) { // which trophy stands next to a line
    var k = /HEISMAN/.test(h) ? 'heis' : /NFL TITLE/.test(h) ? 'nfl' : /NATIONAL TITLE/.test(h) ? 'nat' : /CONFERENCE TITLE/.test(h) ? 'conf' : /BOWL WIN/.test(h) ? 'bowl' : /STATE TITLE/.test(h) ? 'hs' : ''; var t = titles.filter(function (q) { return q.kind === k; }).pop(); return {kind: k, name: t ? t.name : ''};
  }
  function bronze(face) { // the portrait as cast metal
    if (!face) return null; var c = bronze.c || (bronze.c = root.document.createElement('canvas')), g; c.width = 32; c.height = 36; g = c.getContext('2d', {willReadFrequently: true}); g.drawImage(face, 0, 0); var im = g.getImageData(0, 0, 32, 36), d = im.data;
    for (var i = 0; i < d.length; i += 4) if (d[i + 3]) { var v = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255; v = 0.16 + v * 0.84; d[i] = 60 + v * 185; d[i + 1] = 34 + v * 138; d[i + 2] = 14 + v * 62; } g.putImageData(im, 0, 0); return c;
  }
  function play(x, first) {
    var q = x.pro || {}, legacy = H.legacy(x), inn = legacy.score >= 75, W = S.W, name = q.player && q.player.name || [x.s.fname, x.s.lname].filter(Boolean).join(' ') || 'Jordan Hill', last = name.split(' ').slice(1).join(' ') || name, club = q.club >= 0 ? q.club : q.entry && q.entry.draftClub >= 0 ? q.entry.draftClub : -1, team = club >= 0 ? S.club(club) : null;
    var map = C.exists(x.p) ? x.p : S.stranger(name), shirt = team ? '#' + team.primary : '#24407a', face = S.face({map: map, pos: x.pos, state: x.s, shirt: shirt, helmet: team ? '#' + team.helmet : '#ffffff'}), gold = S.face({map: map, pos: x.pos, state: x.s, shirt: '#c9973a', helmet: '#c9973a'}), crest = club >= 0 ? S.crest(club, true) : {}, uid = x.preview ? null : num(x.m.gmlmyteam_id, -1), school = uid >= 0 ? S.crest(uid) : {}, sname = '';
    try { sname = x.preview ? '' : String(C.get(x.m.gmlmyteam, 'name') || ''); } catch (_) {}
    var seasons = (x.s.seasons || []).concat(x.s.season && x.s.season.g ? [x.s.season] : []), sum = function (k) { return seasons.reduce(function (n, r) { return n + num(r[k]); }, 0); }, logged = (x.j.proLog || []).length, years = num(x.j.proYear), nfl = totals(x.j.proLog, logged < years ? q.player && q.player.stats : null), titles = x.j.titles27 || [], trophies = 0, said = null;
    try { var won = root.RBC27Awards.history(x.m); Object.keys(won).forEach(function (y) { if (won[y].heisman && won[y].heisman.n === name) trophies++; }); } catch (_) {}
    var honors = legacy.honors.filter(function (h) { return h[1]; }).map(function (h) { return h[0]; }), big = []; if (trophies) big.push(trophies > 1 ? trophies + ' HEISMAN TROPHIES' : 'HEISMAN TROPHY'); [['nfl', 'NFL TITLE'], ['nat', 'NATIONAL TITLE'], ['conf', 'CONFERENCE TITLE'], ['bowl', 'BOWL WIN'], ['hs', 'STATE TITLE'], ['ot7', 'OT7 TITLE'], ['ot7own', 'OT7 TITLE AS OWNER']].forEach(function (k) { var n = titles.filter(function (t) { return t.kind === k[0]; }).length; if (n) big.push(n > 1 ? n + ' ' + k[1] + 'S' : k[1]); }); var rv = x.j.rival27; if (rv && num(rv.crowns && rv.crowns.me)) big.push(rv.crowns.me + 'X BEST IN YOUR CLASS'); honors = big.concat(honors);
    function chapter(label, img, title, rows) { return {hold: 900, sound: 'card', draw: function (t) {
      var f = S.H - 46, a = S.out(S.span(t, 0, 600)), top = Math.max(24, S.H * 0.12); S.hall('#4a3a20', 1, [116]); S.badge(img && img.img, 116, f - 70, 130, 0.26); S.pic(face, 116 - (1 - a) * 50, f + 5, Math.min(134, f - 16)); S.crowd();
      S.fade(S.span(t, 150, 400), function () { S.word(label, 216, top, 9, '#ffe08a'); S.word(title, 216, top + 20, 18, '#fff', 'left', 248); });
      rows.slice(0, 4).forEach(function (r, i) { S.fade(S.span(t, 450 + i * 220, 350), function () { var y = top + 46 + i * 25; S.word(r[0], 216, y, 17, '#ffe08a', 'left', 110); S.word(r[1], 334, y + 1, 9, '#fff', 'left', 132); }); });
    }}; }
    var col = [[sum('g'), 'GAMES'], [sum('w'), 'WINS']].concat(x.pos === 'QB' || x.pos === 'WR' || x.pos === 'RB' || x.pos === 'TE' ? [[commas(sum('yds')), 'YARDS'], [sum('td'), 'TOUCHDOWNS']] : [[sum('tackles'), 'TACKLES'], [sum('sacks'), 'SACKS']]).filter(function (r) { return r[0] !== 0 && r[0] !== '0'; });
    var scenes = [{sound: inn ? 'open' : 'low', hold: 900, draw: function (t) {
      S.hall(inn ? '#4a3a20' : '#2a3a5a', 1.2, [W / 2]); S.pic(face, W / 2, S.H - 42, Math.min(126, S.H - 104) * S.out(S.span(t, 100, 700))); S.crowd(); var y = Math.max(22, S.H * 0.11);
      S.fade(S.span(t, 250, 500), function () { S.word(inn ? 'HALL OF FAME' : 'ONE LAST NIGHT', W / 2, y, 26, '#ffe08a', 'center', 380); S.word(name.toUpperCase() + '     ' + x.pos, W / 2, y + 22, 11, '#fff', 'center', 380); }); S.fade(S.span(t, 900, 400), function () { S.word(inn ? 'INDUCTION CEREMONY' : 'LEGACY ' + legacy.score + '     THE HALL OPENS AT 75', W / 2, y + 37, 8, '#e8dcc0', 'center'); });
    }}];
    if (col.length) scenes.push(chapter('COLLEGE', school, (sname || 'COLLEGE').toUpperCase(), col));
    if (years && team) scenes.push(chapter('THE NFL', crest, (q.entry && q.entry.pick ? 'PICK ' + q.entry.pick : 'UNDRAFTED') + ' TO ' + years + (years === 1 ? ' SEASON' : ' SEASONS'), lines(x.pos, nfl).concat(num(x.j.proEarnings) ? [['$' + (x.j.proEarnings >= 1e6 ? (x.j.proEarnings / 1e6).toFixed(1) + 'M' : commas(x.j.proEarnings)), 'EARNED']] : [])));
    if (honors.length) scenes.push({hold: 900, sound: 'chime', draw: function (t) {
      var top = Math.max(22, S.H * 0.11), n = Math.min(10, honors.length); S.hall('#4a3a20', 1, [W / 2]); S.word('WHAT YOU WON', W / 2, top, 14, '#ffe08a', 'center'); honors.slice(0, n).forEach(function (h, i) { S.fade(S.span(t, 250 + i * 130, 300), function () { var xx = 30 + (i % 2) * 214, y = top + 16 + Math.floor(i / 2) * 29; S.plate(xx, y, 206, 24, '#5a4420'); S.prize(cupOf(h, titles), xx + 16, y + 23, 23); S.word(h, xx + 34, y + 13, 9, '#fff', 'left', 166); }); });
    }});
    if (inn) scenes.push({hold: 1300, sound: 'win', enter: function () { S.confetti(['#ffe08a', '#c9973a', '#ffffff'], 90); }, draw: function (t) {
      var g = S.g, f = S.H - 46, k = S.smooth(S.span(t, 300, 900)), top = Math.max(20, S.H * 0.1), h = Math.min(112, f - 40); S.hall('#4a3a20', 1.6, [W / 2]); g.fillStyle = '#c8bfae'; g.fillRect(W / 2 - 36, f - 16, 72, 34); g.fillStyle = '#a59b88'; g.fillRect(W / 2 - 40, f - 20, 80, 6); g.fillStyle = '#6b4a14'; g.fillRect(W / 2 - 26, f - 8, 52, 14); S.word(last.toUpperCase(), W / 2, f - 1, 8, '#ffe9b0', 'center', 48);
      S.pic(bronze(gold), W / 2, f - 19, h); if (k < 1) { g.fillStyle = '#7a1c34'; g.beginPath(); var y0 = f - 22 - h - k * (h + 60); g.moveTo(W / 2 - 34, y0); g.lineTo(W / 2 + 34, y0); g.lineTo(W / 2 + 50, y0 + h + 6); g.lineTo(W / 2 - 50, y0 + h + 6); g.closePath(); g.fill(); } S.crowd();
      S.fade(S.span(t, 1100, 400), function () { S.word('FOREVER', 90, f - 60, 20, '#ffe08a', 'center'); S.word('CLASS OF YEAR ' + num(x.m.gmlyear, 1), 90, f - 42, 7, '#fff', 'center'); S.word('LEGACY', 390, f - 72, 9, '#fff', 'center'); S.word(legacy.score, 390, f - 50, 30, '#ffe08a', 'center'); });
    }});
    var SAY = [{t: 'THE TEAMMATES', l: 'Nobody gets here alone. Every one of my linemen, my receivers, my brothers: half of this bust is yours.'}, {t: 'THE FAMILY', l: 'My people drove me to every practice before anybody knew my name. This is for the ones in the front row.'}, {t: 'THE DOUBTERS', l: rv ? 'They said I was not the best in my class. ' + rv.n + ', thank you for making me work every single day.' : 'They told me I was too small, too slow, too much. Thank you. I heard every word.'}];
    if (root.RL27Reel) { var best = root.RL27Reel.scenes(x.s, 3); if (best.length) scenes = scenes.concat([{hold: 700, auto: 2200, sound: 'open', draw: function (t) { S.hall(inn ? '#4a3a20' : '#2a3a5a', 1.4, [W / 2]); S.crowd(); S.word('ROLL THE TAPE', W / 2, S.H * 0.4, 26, '#ffe08a', 'center', 420); }}], best); }
    function podium(t) { var g = S.g, f = S.H - 46; S.hall(inn ? '#4a3a20' : '#2a3a5a', 1.2, [110]); S.pic(face, 110, f - 2, Math.min(126, f - 18)); g.fillStyle = '#5a3a1c'; g.fillRect(70, f - 26, 80, 44); g.fillStyle = '#c9a24a'; g.fillRect(70, f - 28, 80, 3); S.crowd(); }
    scenes.push({hold: 700, sound: 'chime', picks: SAY.map(function (s) { return {t: s.t, go: function () { said = s; if (first) keep(x, s, name); }}; }), draw: function (t) { podium(t); var y = Math.max(34, S.H * 0.2); S.word('THE ROOM GOES QUIET.', 208, y, 13, '#fff', 'left', 256); S.word('WHO DO YOU TALK ABOUT?', 208, y + 22, 11, '#ffe08a', 'left', 256); }});
    scenes.push({hold: 1500, sound: inn ? 'win' : 'open', draw: function (t) { podium(t); var y = Math.max(30, S.H * 0.16), s = '"' + (said ? said.l : '') + '"'; var n = S.wrap(s.slice(0, Math.floor(t / 22)), 208, y, 10, '#fff', 250, 16); S.fade(S.span(t, 2900, 500), function () { S.word(inn ? 'THEY STAND. ALL OF THEM.' : 'THANK YOU FOR THE RIDE.', 208, y + n * 16 + 8, 9, '#74e5bd', 'left', 256); }); }});
    return S.open({label: inn ? 'Hall of Fame induction' : 'Retirement night', scenes: scenes, done: function () { if (H.current && H.current() === 'retired') H.refresh(); }});
  }
  function keep(x, s, name) { x.j.speech27 = s.l; if (H.news) H.news(x, 'THE SPEECH', '"' + s.l + '"'); if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(x.s, [{kind: 'writer', mood: 'win', who: 'Pete Rourke', tag: 'The Beat', check: 1, text: name + ': "' + s.l + '"'}]); H.save(); }
})(typeof window !== 'undefined' ? window : globalThis);
