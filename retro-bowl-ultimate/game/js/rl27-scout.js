/*
 * RL 27 dynasty recruiting, hands on. On a recruit's page (on your board)
 * CONTACT opens your texts with him and his high school season. Six texts a
 * week, and one trip a week to go and watch him on a Friday night.
 *
 * Texts and trips move his interest in the same meter hours do, and a trip
 * scouts him for real. Kept on the save as rl27_scout {year, wk, texts, trip,
 * p: {id: {wk, log, q, seen, lie, dev}}}. Rules: rl27-scout-core.js.
 * dynasty/recruit-screen.js draws the button and calls view / act.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27ScoutCore, S = root.RL27Stage, F = root.RL27Film, Core = root.RBC27RecruitCore; if (!R || !K || !S || !F || !Core || root.RL27Scout) return;
  var KEY = 'rl27_scout', num = S.num;
  function rec() { return root.RBC27Recruiting; }
  function week(m) { return num(m.gmlweek); }
  function book(m) {
    var n = S.note(m, KEY), y = num(m.gmlyear, 1); if (n.year !== y || !n.p) n = {year: y, wk: -1, texts: 0, trip: -1, p: {}}; if (n.wk !== week(m)) { n.wk = week(m); n.texts = 0; } return n;
  }
  function save(m, n) { S.note(m, KEY, n); }
  function his(n, p) { var q = n.p[p.id]; if (!q || q.name !== p.name) q = n.p[p.id] = {name: p.name, wk: -1, log: [], seen: []}; return q; }
  function push(q, me, t) { q.log.push({me: me ? 1 : 0, t: t}); q.log = q.log.slice(-7); }
  function reach(c, p) { try { return Core.reachOf(c.pool, c.byUid, c.o)(p); } catch (_) { return 1; } }
  function move(c, p, gain) { var was = p.user; p.user = K.grow(num(p.user), gain, reach(c, p), c.o.taperAt); return p.user - was; }
  function facts(c, p) { return c.me ? Core.factors(c.me, p) : null; }
  function rival(c, p) { var s = Core.race(p, c.pool.user.uid, 4).filter(function (x) { return x[0] !== c.pool.user.uid; })[0]; return s && c.byUid[s[0]] ? c.byUid[s[0]].name : 'The other school'; }
  function open(p, c) { return p.status === 0 && !Core.isOut(p, c.pool.user.uid) && p.kind !== 'T'; }
  // Anything waiting on you? For the week list.
  function news(c) { var n = book(c.m); return c.pool.prospects.filter(function (p) { return p.board && open(p, c) && n.p[p.id] && n.p[p.id].name === p.name && n.p[p.id].q; }); }
  function feel(d) { return d >= 2.5 ? ['HE LOVED THAT', 'rbc-ui-good'] : d >= 0.8 ? ['THAT HELPED', 'rbc-ui-good'] : d > -0.4 ? ['NOTHING REALLY CHANGED', 'rbc-ui-dim'] : ['THAT HURT YOU', 'rbc-ui-bad']; }
  // He finds things out between weeks.
  function catchUp(c, n, q, p) { if (q.lie != null && q.lie < n.wk) { if (K.rng(K.hash('lie:' + p.id + ':' + q.lie))() < K.K.lie) { push(q, 0, K.CAUGHT); move(c, p, -7); q.last = -7; } delete q.lie; save(c.m, n); } }

  // ---- The page ---------------------------------------------------------------------------------
  function view(p, c, u) { // u: the recruiting screen's own pieces
    var n = book(c.m), q = his(n, p), me = c.pool.user.uid, now = n.wk, hs = K.school(p), h = '', esc = u.esc, i; catchUp(c, n, q, p);
    h += u.text(16, 31, esc(p.pos + ' ' + p.name).toUpperCase() + ' &nbsp;' + u.UI.stars(p.stars), 'width:' + u.gp(300)) + u.text(316, 31, u.mood(p, c), 'width:' + u.gp(148) + ';text-align:right');
    // Texts, newest at the bottom.
    h += '<div style="' + u.at(16, 46, 232, 180) + ';background:#0d0a14;border-radius:' + u.gp(8) + '"></div><div style="' + u.at(20, 50, 224, 172) + ';background:#171326;border-radius:' + u.gp(5) + '"></div>';
    var log = q.log.length ? q.log : [{me: 0, t: 'Who is this?'}], y = 218, bubbles = ''; if (q.last != null && q.log.length) { var w = feel(q.last); y -= 12; h += u.text(26, 210, '<span class="' + w[1] + '" style="font-size:' + u.gp(7) + '">' + w[0] + '</span>', 'width:' + u.gp(212) + ';text-align:center'); }
    for (i = log.length - 1; i >= 0 && y > 60; i--) { var lines = wrap(log[i].t, 27), bh = lines.length * 9 + 7; if (y - bh < 53) break; y -= bh; bubbles += '<div style="' + u.at(log[i].me ? 238 - 160 : 26, y, 160, bh - 3) + ';background:' + (log[i].me ? '#3b7de0' : '#393352') + ';border-radius:' + u.gp(4) + '"></div>' + lines.map(function (s, k) { return u.text((log[i].me ? 238 - 160 : 26) + 6, y + 2 + k * 9, '<span style="font-size:' + u.gp(6.5) + ';text-transform:none">' + esc(s) + '</span>', 'white-space:nowrap'); }).join(''); y -= 2; }
    h += bubbles;
    // His season.
    h += u.frame(258, 50, 206, 92, esc(hs.name) + ' HIGH');
    var from = Math.max(1, Math.min(now, K.K.lastWeek) - 2); if (now < 2) h += u.text(268, 74, '<span class="rbc-ui-dim">HIS SEASON STARTS THIS WEEK.</span>', 'width:' + u.gp(186) + ';text-align:center');
    else for (i = 0; i < 3; i++) { var wk = from + i; if (wk >= now || wk > K.K.lastWeek) break; var g = K.game(p, wk); h += u.text(268, 60 + i * 26, 'WK ' + wk + ' <span class="' + (g.win ? 'rbc-ui-good' : 'rbc-ui-bad') + '">' + (g.win ? 'W ' : 'L ') + g.us + '-' + g.them + '</span> <span class="rbc-ui-dim">' + (q.seen.indexOf(wk) >= 0 ? 'YOU WERE THERE' : '') + '</span>', 'width:' + u.gp(186)) + u.text(268, 71 + i * 26, '<span class="rbc-ui-dim">' + u.fit(g.line, 160, 7) + '</span>') + u.text(440, 62 + i * 26, '<span class="' + (g.grade === 'A' ? 'rbc-ui-good' : g.grade === 'B' ? 'rbc-ui-gold' : '') + '" style="font-size:' + u.gp(14) + '">' + g.grade + '</span>'); }
    var done = q.seen.length >= K.K.seen, away = n.trip === now, live = open(p, c), f = K.foe(p, now), late = now > K.K.lastWeek;
    h += u.btn(!live ? 'NOT RECRUITING HIM' : late ? 'HIS SEASON IS OVER' : q.seen.indexOf(now) >= 0 ? 'YOU SAW HIM THIS WEEK' : away ? 'YOU TRAVELED THIS WEEK' : done ? 'SEEN HIM TWICE' : 'GO SEE HIM VS ' + esc(f.name.toUpperCase()), 'rl27', 258, 148, 206, 30, live && !late && !away && !done ? 'rbc-ui-pick' : 'rbc-ui-off', live && !late && !away && !done ? {'data-v': 'trip'} : {disabled: 'disabled'});
    // What you can say.
    var ask = q.q && K.asks(q.q); h += u.text(258, 183, '<span class="rbc-ui-dim" style="font-size:' + u.gp(7) + '">' + (ask ? 'HE IS WAITING ON AN ANSWER' : n.texts >= K.K.texts ? 'NO TEXTS LEFT THIS WEEK' : q.wk === now ? 'YOU TEXTED HIM THIS WEEK' : 'TEXT HIM &middot; ' + (K.K.texts - n.texts) + ' LEFT THIS WEEK') + '</span>', 'width:' + u.gp(206) + ';text-align:center');
    var pick = !live ? [] : ask ? ask.a.map(function (a) { return [a.t, 'a:' + a.v]; }) : q.wk === now || n.texts >= K.K.texts ? [] : K.topics(p, now).map(function (t) { return [t.t, 't:' + t.id]; });
    pick.forEach(function (a, k) { h += u.btn(a[0], 'rl27', ask ? 258 : 258 + k % 2 * 105, ask ? 194 + k * 31 : 194 + (k >> 1) * 31, ask ? 206 : 101, 28, '', {'data-v': a[1]}); });
    if (q.dev != null) h += u.text(46, 232, '<span class="rbc-ui-gold" style="font-size:' + u.gp(7) + '">HIS COACH: ' + ['WHAT YOU SEE IS WHAT YOU GET', 'STILL GROWING', 'A FUTURE STAR', 'ONCE IN A GENERATION'][q.dev] + '</span>', 'width:' + u.gp(202));
    return h + u.UI.icon('back', {label: 'Back', attrs: {'data-rc': 'vback', style: u.at(5, 230, 32, 31)}});
  }
  function wrap(s, w) { var out = [], line = ''; String(s).split(' ').forEach(function (x) { if ((line + x).length > w && line) { out.push(line.trim()); line = ''; } line += x + ' '; }); out.push(line.trim()); return out; }
  function act(v, p, c, render) {
    var m = c.m, n = book(m), q = his(n, p), r = Math.random, a; if (!open(p, c)) return render();
    if (v === 'trip') return trip(p, c, n, q, render);
    if (v.indexOf('t:') === 0) {
      if (q.wk === n.wk || n.texts >= K.K.texts || q.q) return render(); a = K.say(p, v.slice(2), facts(c, p), r); push(q, 1, a.me); push(q, 0, a.him); q.last = a.gain; move(c, p, a.gain); q.wk = n.wk; n.texts++;
      if (a.gain > 0) { q.q = K.question(p, r); if (q.q) push(q, 0, K.asks(q.q).q.replace('{R}', rival(c, p))); }
    } else if (v.indexOf('a:') === 0 && q.q) {
      var ask = K.asks(q.q), o = ask.a.filter(function (x) { return x.v === v.slice(2); })[0]; if (!o) return render(); a = K.answer(p, q.q, o.v, c.me && c.me.needs && c.me.needs[p.pos] > 0); push(q, 1, o.me); push(q, 0, a.him); q.last = a.gain; move(c, p, a.gain); if (a.lie) q.lie = n.wk; q.q = null;
    }
    save(m, n); render();
  }

  function sofar(n, i) { n = i > 2 ? n : Math.round(n * (i + 1) / 4); while (i < 3 && [1, 2, 4, 5, 8, 11].indexOf(n) >= 0) n--; return n; } // no 5-2 games

  // ---- Friday night --------------------------------------------------------------------------------
  function trip(p, c, n, q, render) {
    var now = n.wk; if (n.trip === now || q.seen.length >= K.K.seen || q.seen.indexOf(now) >= 0 || now > K.K.lastWeek || S.active) return render();
    var hs = K.school(p), foe = K.foe(p, now), g = K.game(p, now), plays = K.night(p, now), kits = [{shirt: hs.color, helmet: hs.color, pants: hs.pants, skin: ['#8a5a3c', '#e0ac84', '#5b3a28'][p.id % 3]}, {shirt: '#f0f0f0', helmet: foe.color, pants: foe.pants, skin: '#8a5a3c'}], name = String(p.name).toUpperCase(), got = null, bar = plays.filter(function (x) { return x.ok; }).length;
    n.trip = now; q.seen.push(now); p.scout = 2; save(m(), n); function m() { return c.m; }
    function finish(how) { if (got) return; got = K.visit(p, how); if (got.dev) q.dev = p.dev || 0; got.moved = move(c, p, got.gain); push(q, 0, K.type(p) === 'quiet' ? 'Thanks for coming tonight coach.' : 'You came to my game?!? That was crazy'); q.last = got.gain; save(m(), n); }
    var scenes = [{hold: 1200, sound: 'open', draw: function (t) {
      F.field(t / 40, hs.color, foe.color, t); var gg = S.g; gg.fillStyle = 'rgba(6,5,16,.55)'; gg.fillRect(0, 0, S.W, S.H); var y = S.H * 0.3; S.fade(S.span(t, 100, 500), function () { S.word('FRIDAY NIGHT', S.W / 2, y, 26, '#ffe08a', 'center'); S.word(hs.name.toUpperCase() + ' HIGH  VS  ' + foe.name.toUpperCase(), S.W / 2, y + 28, 12, '#fff', 'center', 420); }); S.fade(S.span(t, 700, 400), function () { S.word('YOU CAME TO SEE', S.W / 2, y + 62, 8, '#cfc6e0', 'center'); S.word(p.pos + '  ' + name, S.W / 2, y + 80, 15, '#fff', 'center', 400); S.word('★'.repeat(p.stars), S.W / 2, y + 99, 12, '#ffd23f', 'center'); });
    }}];
    plays.forEach(function (x, i) { scenes.push({hold: 1500, auto: F.MS + 1500, sound: i ? '' : 'card', draw: function (t) {
      F.play(x.act, x.ok, t, kits, K.last(p).toUpperCase()); var s = S.g, k = S.span(t, F.MS * 0.68, 250); s.fillStyle = 'rgba(6,5,16,.7)'; s.fillRect(0, 0, S.W, 24); S.word(['1ST QUARTER', '2ND QUARTER', '3RD QUARTER', '4TH QUARTER'][i], 12, 13, 8, '#cfc6e0'); S.word(hs.name.toUpperCase() + '  ' + sofar(g.us, i) + '     ' + foe.name.toUpperCase() + '  ' + sofar(g.them, i), S.W / 2, 13, 8, '#fff', 'center');
      S.fade(k, function () { s.fillStyle = x.ok ? 'rgba(14,70,44,.94)' : 'rgba(92,26,30,.94)'; s.fillRect(0, S.H - 34, S.W, 34); S.word(x.say, 14, S.H - 17, 12, '#fff', 'left', 340); S.word(K.ATTR[x.attr], S.W - 14, S.H - 23, 7, '#ffe9b0', 'right'); S.word(p.bars[x.attr] + ' / ' + p.pots[x.attr], S.W - 14, S.H - 11, 10, '#fff', 'right'); });
    }}); });
    scenes.push({hold: 800, sound: 'chime', draw: function (t) {
      S.hall(hs.color, 1, [240]); S.word('YOUR NOTES', S.W / 2, 22, 14, '#ffe08a', 'center'); S.word(name + '     ' + g.line, S.W / 2, 40, 8, '#fff', 'center', 440); K.ATTR.forEach(function (a, i) { S.fade(S.span(t, 150 + i * 160, 300), function () { var y = 66 + i * 30, s = S.g; S.word(a, 60, y, 10, '#fff'); s.fillStyle = '#2a2438'; s.fillRect(160, y - 7, 210, 14); s.fillStyle = '#7a7490'; s.fillRect(160, y - 7, 21 * p.pots[i], 14); s.fillStyle = plays.some(function (x) { return x.attr === i && x.ok; }) ? '#74e5bd' : '#ffa28f'; s.fillRect(160, y - 7, 21 * p.bars[i] * S.out(S.span(t, 200 + i * 160, 500)), 14); S.word(p.bars[i] + '  CAN BE ' + p.pots[i], 384, y, 9, '#ffe9b0'); }); });
      S.fade(S.span(t, 900, 400), function () { S.word(bar >= 4 ? 'HE DID EVERYTHING.' : bar === 3 ? 'THE REAL DEAL.' : bar === 2 ? 'SOME GOOD, SOME WORK TO DO.' : 'NOT HIS NIGHT.', S.W / 2, 196, 12, '#fff', 'center'); });
    }}, {hold: 400, picks: [{t: 'WAVE FROM THE FENCE', go: function () { finish('wave'); }}, {t: 'SIT WITH HIS FAMILY', go: function () { finish('family'); }}, {t: 'TALK TO HIS COACH', go: function () { finish('coach'); }}], draw: function (t) { F.field(0, hs.color, foe.color, t); F.man(F.pose('stand', 0), kits[0], 240, S.H - 44, 3.2); S.g.fillStyle = 'rgba(6,5,16,.6)'; S.g.fillRect(0, 0, S.W, 46); S.word('FINAL: ' + g.us + ' - ' + g.them, S.W / 2, 15, 12, '#fff', 'center'); S.word('YOU HAVE TIME FOR ONE THING BEFORE THE DRIVE HOME.', S.W / 2, 34, 8, '#ffe08a', 'center'); }},
    {hold: 900, sound: 'card', draw: function (t) { F.field(0, hs.color, foe.color, t); F.man(F.pose(got && got.gain > 7 ? 'cheer' : 'flex', t / 620), kits[0], 240, S.H - 26, 3.2); var s = S.g; s.fillStyle = 'rgba(6,5,16,.78)'; s.fillRect(0, 0, S.W, 82); S.wrap(got ? got.say : '', S.W / 2, 20, 11, '#fff', 420, 17, 'center'); S.fade(S.span(t, 500, 400), function () { S.word(got && got.gain > 7 ? 'HE IS THINKING ABOUT YOU A LOT MORE' : 'HE IS THINKING ABOUT YOU MORE', S.W / 2, 66, 9, '#74e5bd', 'center'); }); }});
    // SKIP still counts as going: he saw you there.
    S.open({label: 'Scouting trip', scenes: scenes, done: function () { finish('wave'); render(); }});
  }
  root.RL27Scout = {view: view, act: act, news: news, ready: function (p, c) { return !!p.board && open(p, c); }, note: function (m, p) { var n = book(m), q = n.p[p.id]; return q && q.name === p.name ? q : null; }};
})(typeof window !== 'undefined' ? window : globalThis);
