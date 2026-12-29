/*
 * RL 27 guest spots: podcasts, radio and TV want you on.
 *
 * Shows call between games (more often when you are a star). Phone > MY STORY >
 * PODCASTS AND TV. A visit costs one block of time: two questions the
 * host likes and the show's own bit, all spoken. Your answers move followers, reputation, teammates, your coach and your rival.
 * A bold prediction is checked after the game. Saved in journey.guest27
 * {offer, seen, asked, log, bold}. Words: rl27-guest-core.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27GuestCore, S = root.RL27Stage, W = root.RBC27CareerSocial, A = root.RL27Story, rnd = Math.random; if (!H || !H.ui || !C || !K || !S || !W || !A || !root.RL27ShowsArt || root.RL27Guest) return;
  var ui = H.ui, T = ui.text, B = ui.box, num = S.num, api = root.RL27Guest = {call: call, go: go, live: live};
  function live(x) { return !!(x && !x.preview && !x.j.retired && !x.j.after27 && (!x.pro || x.pro.player && !x.pro.retired)); }
  function book(x) { return x.j.guest27 || (x.j.guest27 = {offer: null, seen: [], asked: [], log: []}); }
  function social(x) { W.mood(x.s); return x.s.journey.social; }
  function ctx(x) {
    var d = social(x), q = x.pro, r = x.j.rival27, star = 0, next = '', E = root.RL27EndorseCore, w = x.j.wall27 && x.j.wall27.c; try { star = q ? E.star({fame: x.s.clout, rep: d.rep, fans: d.fans, ovr: q.rating, start: q.player.start, pos: q.player.pos}) : Math.min(75, 12 + num(x.s.clout) * 0.5 + Math.log(num(d.fans) / 300 + 1) * 9); } catch (_) {}
    try { if (q) next = q.opponent >= 0 ? 'the ' + root.RBC27Franchise.club(q.opponent).mascot : ''; else if (x.setup) { var st = root.RBC27CareerRecruit.state(), g = x.s.schedule && x.s.schedule[num(st.week)]; next = g ? g.name : ''; } else next = w && w.next || ''; } catch (_) {}
    var team = q ? q.club >= 0 ? 'the ' + root.RBC27Franchise.club(q.club).mascot : 'the league' : x.setup ? x.s.school && x.s.school.name || 'your school' : String(C.get(x.m.gmlmyteam, 'name') || ''); var P = {QB: 'quarterback', RB: 'running back', WR: 'receiver', TE: 'tight end', OL: 'lineman', EDGE: 'edge rusher', DL: 'defensive tackle', LB: 'linebacker', OLB: 'linebacker', DB: 'corner', CB: 'corner'};
    return {lvl: x.setup ? 'hs' : q ? 'pro' : 'college', star: star, win: !!(w && w.win), rival: r && !r.gone ? r.n : '', next: next, team: team, last: x.setup ? x.s.lname : q ? q.player.name.split(' ').slice(1).join(' ') : String(C.get(x.p, 'lname') || ''), pos: P[root.RL27PosTag ? root.RL27PosTag(x) : x.pos] || 'player'};
  }
  function call(x) { var b = book(x), c = ctx(x), s; if (b.offer) { if (--b.offer.left <= 0) b.offer = null; return; } s = K.invite(c, b.seen, rnd(), rnd()); if (s) { b.offer = {id: s.id, left: 2}; if (H.news) H.news(x, s.name, s.host + ' wants you on the show. ' + s.line); } }
  function settle(x) { // you called your shot
    var b = book(x), w = x.j.wall27 && x.j.wall27.c, o = b.bold; if (!o || !w || w.win == null || w.turn === o.turn && num(x.j.wall27.turn) === o.t) return; delete b.bold; var won = w.win && num(w.us) - num(w.them) >= 17, R = root.RL27Fans; if (!R) return; R.apply(x.s, {fans: R.shares(won ? 1.5 : -0.25, num(social(x).fans)), rep: won ? 4 : w.win ? 0 : -4});
    R.add(x.s, [{kind: 'hot', mood: won ? 'good' : 'poor', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: won ? 'He CALLED it. Three scores. On a podcast. I need to lie down.' : w.win ? 'Three scores, he said. They won. It was not three scores.' : 'Somebody play the podcast clip again. "We win by three scores." Oh, this is delicious.'}]);
  }
  H.week('rl27guest', function (x) { if (!live(x) || x.setup) return; settle(x); if (!x.j.phase) call(x); });
  var Sr = root.RBC27CareerSenior, native = Sr && Sr.week; if (native) Sr.week = function () { var out = native.apply(this, arguments), h = root.global && root.global.rbCareerHS; try { if (h && h.journey && C.fullAllowed()) { var x = {s: h, j: h.journey, setup: true, m: R0(), pos: h.position || 'QB'}; settle(x); call(x); } } catch (e) { console.warn('[RL27] guest', e); } return out; }; function R0() { return root.RBC27.master(); }

  // ---- The studio (rl27-shows-art.js paints it) ----------------------------------------------------------------------
  // Two hosts share a set, one asks. phones: headphones, for anything without a camera.
  var CAST = {
    pizza: [{id: 'don', seed: 1, skin: '#e8b48c', hair: '#3a2a20', style: 'bald', beard: true, jacket: '#a83232', shirt: '#f4f4f8', tie: '#2c6a3c', phones: '#ff6a5a'}, {id: 'marla', seed: 2, skin: '#c98a5a', hair: '#2c1a14', style: 'long', jacket: '#2f6a58', shirt: '#f8f4e6', phones: '#ffd45a'}],
    prep: [{id: 'lutz', seed: 3, skin: '#d99a78', hair: '#d9d9de', brow: [190, 190, 196], style: 'bald', stache: true, jacket: '#1f5f64', shirt: '#f2efe2', tie: '#c9a24a', phones: '#50d0c8'}],
    tape: [{id: 'simone', seed: 4, skin: '#7a4a30', hair: '#17110f', style: 'long', glasses: true, jacket: '#2f4f98', shirt: '#eef2fa', phones: '#6aa0ff'}],
    hot: [{id: 'rickhot', seed: 1, skin: '#b9794e', hair: '#1d1714', style: 'slick', beard: true, jacket: '#5a2420', shirt: '#1e1e26', tie: '#e0a030', phones: '#ff5a3c'}],
    morning: [{id: 'lenam', seed: 2, skin: '#f0c6a4', hair: '#c98a2e', style: 'long', eye: [64, 124, 150], jacket: '#d8643c', shirt: '#fff6e8'}, {id: 'cal', seed: 6, skin: '#d9a47c', hair: '#7a4a24', style: 'slick', glasses: true, jacket: '#3c78a8', shirt: '#f4f4f8', tie: '#e8a83c'}],
    late: [{id: 'trudy', seed: 5, skin: '#6b412a', hair: '#1a0f16', style: 'long', eye: [96, 60, 30], jacket: '#6a3fc0', shirt: '#ffe08a'}]
  }, V = root.RL27ShowsArt, P = root.RL27PregameArt;
  function said(a) { return '"' + a.charAt(0) + a.slice(1).toLowerCase().replace(/([.?!] )([a-z])/g, function (_, p, l) { return p + l.toUpperCase(); }).replace(/\bi\b/g, 'I').replace(/\bmom\b/g, 'Mom').replace(/\bdad\b/g, 'Dad').replace(/\btrudy\b/g, 'Trudy') + (/[.?!]$/.test(a) ? '"' : '."'); }
  function go(x) {
    var b = book(x), s = b.offer && K.show(b.offer.id), c = ctx(x), took = [], qs, tv; if (!s || !H.spend(1)) return false; tv = s.kind === 'TV';
    qs = K.rundown(s.id, c, b.asked, rnd); b.asked = qs.map(function (q) { return q.id; }).concat(b.asked).slice(0, 7); b.seen = [s.id].concat(b.seen).slice(0, 4); b.offer = null; H.save();
    var cast = CAST[s.id], host = cast[0], pal = cast[1], you = V.self(x, tv ? 'suit' : 'hoodie'), W = S.W, name = c.last.toUpperCase(), says = K.SAYS[s.id]; if (!tv) you.phones = s.color;
    V.ready(['hi', 'laugh', 'wow', 'warm', 'bye'].concat(qs.map(function (q) { return q.id; })).map(function (n) { return s.id + '-' + n; }).concat(tv ? ['fx-laugh', 'fx-clap', 'fx-ooh'] : []));
    // Everybody in the room. who: 'host', 'you' or ''.
    function wide(t, voice, walk) {
      P.begin(); var z = V.set(s.id, t), f = z.f, w = P.B.w, on = voice && voice.on(), hx = Math.round(w * 0.24), px = Math.round(w * 0.42), yx = Math.round(w * 0.76), k = walk ? S.smooth(S.span(t, 900, 1500)) : 1;
      if (pal) V.person(pal, px, f + 1, t, false, 1); V.person(host, hx, f + 1, t, on, 1); if (k > 0) V.person(you, yx + (1 - k) * 130, f + 1 + (k < 1 ? Math.round(Math.abs(Math.sin(t / 110)) * -2) : 0), t, false, 1);
      V.counter(f, s.color); V.props(s.id, f, t); if (!tv) { V.mic(hx + 17, f - 14, 1, 0, s.color); if (pal) V.mic(px + 17, f - 14, 1, 0, s.color); V.mic(yx - 17, f - 14, 1, 0, s.color); } V.gesture(host, hx, f, t, on, 1); if (k === 1) V.gesture(you, yx, f, t, false, 1); if (s.id === 'late') V.heads(t, walk && t < 3200); if (tv) P.truss(t); P.end(); sign(z); return f;
    }
    function sign(z) { if (z.sign) S.word('ON AIR', z.sign.x, z.sign.y, 7, z.sign.on ? '#fff' : '#a05050', 'center'); }
    // One person, close, and the other one in a box. at: where he sits. shake: a big laugh.
    function close(t, o, at, voice, shake, other) {
      P.begin(); var z = V.set(s.id, t, true), w = P.B.w, f = Math.round(P.B.h * 0.86), x = Math.round(w * at), on = voice && voice.on(), hop = shake ? Math.round(Math.abs(Math.sin(t / 90)) * 3) : 0;
      V.person(o, x, f + 2 - hop, t, on || shake, 2); V.counter(f, s.color); if (!tv) V.mic(x + (at < 0.5 ? 46 : -46), f - 40, 2, at < 0.5 ? 1 : -1, s.color); if (tv) P.truss(t); other = other || (o === you ? host : you); var label = V.box(other, at < 0.5 ? 0.76 : 0.25, t, false, function (bx, by, bw, bh) { P.put(V.still('set' + s.id + w + z.f, w, z.f, function () {}), bx - Math.round((w - bw) * (other === you ? 0.8 : 0.16)), by + bh - z.f); P.rect(bx, by, bw, bh, 'rgba(6,6,18,.25)'); }, other === you ? name : other === pal ? s.co : s.host, shake); P.end(); label(); sign(z);
    }
    function live() { if (tv && Math.floor(root.performance.now() / 700) % 2) { S.g.fillStyle = '#ff4030'; S.g.fillRect(14, 15, 5, 5); } if (tv) { S.g.fillStyle = 'rgba(12,13,32,.9)'; S.g.fillRect(9, 11, 0, 0); S.word('LIVE', 22, 18, 8, '#fff'); } }
    var hi = null, scenes = [{hold: 900, enter: function () { S.sound('open'); hi = V.say(s.id + '-hi', says.hi, 700); if (tv) V.say('fx-clap', '', 300, 0.5); }, draw: function (t) {
      wide(t, hi, true); var k = S.pop(S.span(t, 150, 480)), g = S.g; g.save(); g.translate(196, 26); g.scale(k, k); V.bar(-150, -17, 300, 26, S.css(S.mix(S.rgb(s.color), [6, 6, 16], 0.6))); S.word(s.name, 0, -4, 15, '#ffe08a', 'center', 284); g.restore(); if (t > 700) V.caption(t - 700, s.host + (s.co ? ' WITH ' + s.co : ''), says.hi, S.H - 58);
    }}];
    qs.forEach(function (q, i) {
      var pick = null, asked = null, back = null, how = '', start = 0;
      scenes.push({hold: Math.min(1800, q.text.length * 22 + 100), enter: function () { V.quiet(); asked = V.say(s.id + '-' + q.id, q.text, 150); if (i === 2) S.sound('card'); }, picks: q.a.map(function (a) { return {t: a[0], go: function () { pick = a; took.push(a[1]); how = K.take(a[1]); }}; }), draw: function (t) {
        if (i === 2 && t < 900) wide(t, asked); else if (Math.floor(t / 3400) % 2) close(t, you, 0.68, null); else close(t, host, 0.32, asked); live(); if (i === 2) { V.bar(150, 8, 180, 16); S.word({pizza: 'THE BIG QUESTION', prep: 'PREP TALK POP QUIZ', tape: 'PAUSE THE TAPE', hot: 'THE HOT SEAT', morning: 'KITCHEN AND WEATHER', late: 'ONE MORE THING'}[s.id], 240, 16, 8, '#ffe08a', 'center', 168); } V.caption(t, s.host, q.text, S.H - 92);
      }}, {hold: 1900, enter: function () { V.quiet(); start = 1500; you.talk = V.say('', pick ? pick[0] : '', 0); back = V.say(s.id + '-' + how, says[how], start); if (tv && how !== 'warm') V.say(how === 'wow' ? 'fx-ooh' : 'fx-laugh', '', start - 200, 0.42); else if (tv) V.say('fx-clap', '', start + 200, 0.32); }, draw: function (t) {
        if (!pick) return wide(t, null); if (t < start) { close(t, you, 0.68, you.talk); live(); V.caption(t * 1.6, name, said(pick[0]), S.H - 58, '#74e5bd'); return; }
        close(t, host, 0.32, back, how === 'laugh' && t < start + 1500, pal && t > start + 1600 && t < start + 3400 ? pal : null); live(); V.caption(t - start, s.host, says[how], S.H - 82); S.fade(S.span(t, start + 700, 300), function () { V.bar(60, S.H - 37, 360, 20, '#2a2208'); S.word(pick[2], 240, S.H - 27, 9.5, '#ffe08a', 'center', 344); });
      }});
    });
    var end = null, bye = null; scenes.push({hold: 1200, sound: 'win', enter: function () { V.quiet(); end = finish(x, s, took); bye = V.say(s.id + '-bye', says.bye, 500); if (tv) V.say('fx-clap', '', 900, 0.4); }, draw: function (t) {
      wide(t, bye); if (!end) return; V.bar(40, 8, 356, end.rows.length > 3 ? 88 : 62, 'rgba(12,13,32,.95)'); S.word(end.title, 218, 23, 14, '#ffe08a', 'center', 336); end.rows.forEach(function (r, i) { S.fade(S.span(t, 250 + i * 160, 250), function () { var xx = 58 + i % 3 * 116, y = 42 + Math.floor(i / 3) * 27; S.word(r[0], xx, y, 7, '#cfd8ff'); S.word(r[1], xx, y + 12, 11, r[1].charAt(0) === '-' ? '#ff8f80' : '#74e5bd'); }); }); V.caption(t - 500, s.host, says.bye, S.H - 58);
    }});
    return S.open({label: s.name, scenes: scenes, done: function () { V.forget(); P.forget(); if (!end) finish(x, s, took); H.refresh(); }});
  }
  function finish(x, s, took) {
    var o = K.sum(took), b = book(x), R = root.RL27Fans, d = social(x), fans = R ? R.shares(o.fans * 25 * (s.kind === 'TV' ? 1.4 : 1), num(d.fans)) : 0, rows = [], pay = x.setup ? 0 : s.pay, r = x.j.rival27; if (R) R.apply(x.s, {fans: fans, rep: o.rep, team: o.team}); if (root.RL27Beef && o.hc) root.RL27Beef.trust(x.s, o.hc); if (pay) W.earn(x.s, pay, s.name); if (o.fine && x.pro) { W.earn(x.s, -15000, 'LEAGUE FINE'); pay -= 15000; }
    if (r && o.heat) r.heat = Math.max(0, Math.min(100, num(r.heat) + o.heat)); if (o.bold) b.bold = {t: num(x.j.wall27 && x.j.wall27.turn), turn: x.j.wall27 && x.j.wall27.c && x.j.wall27.c.turn}; b.log.unshift({id: s.id, g: K.grade(o, s.kind === 'TV')}); b.log = b.log.slice(0, 5);
    if (R) R.add(x.s, [{kind: 'crowd', mood: 'good', who: '@popcorn_pete', tag: '', text: 'Just listened to ' + ctx(x).last + ' on ' + s.name.charAt(0) + s.name.slice(1).toLowerCase() + '. ' + (o.fans >= 0.05 ? 'I had to pull the car over.' : o.rep >= 6 ? 'That is a good human being right there.' : 'Not bad. Not bad at all.')}].concat(r && !r.gone && o.heat >= 14 && root.RL27RivalCore ? [{kind: 'troll', mood: 'bad', who: root.RL27RivalCore.handle(r), tag: 'YOUR RIVAL', check: 1, text: 'Cute interview. See you on the field.'}] : []));
    [['FOLLOWERS', fans], ['REPUTATION', o.rep], ['TEAMMATES', o.team], ['COACH', o.hc], ['RIVALRY', o.heat], ['PAY', pay]].forEach(function (q) { if (q[1]) rows.push([q[0], (q[1] > 0 ? '+' : '-') + (q[0] === 'PAY' ? '$' : '') + Math.abs(Math.round(q[1])).toLocaleString('en-US')]); }); H.save(); return {title: K.grade(o, s.kind === 'TV'), rows: rows};
  }

  A.add({t: 'PODCASTS AND TV', page: 'guest', show: live, line: function (x) { var o = book(x).offer, s = o && K.show(o.id); return s ? s.name + ' wants you on' : 'Shows call when you are worth talking about'; }, unread: function (x) { return book(x).offer ? 1 : 0; }});
  H.page('guest', function (x) {
    if (!live(x)) return {title: 'PODCASTS AND TV', extra: ''}; var b = book(x), s = b.offer && K.show(b.offer.id), c = ctx(x), out = '';
    if (s) out += B(8, 34, 464, 98, '#3b2a55') + B(8, 34, 5, 98, s.color) + T(s.kind, 22, 39, 120, 13, 8, ui.muted) + T(s.name, 22, 52, 440, 22, s.name.length > 22 ? 12 : 15, ui.gold) + ui.para(s.line, 22, 76, 300, 2, 8, '#fff') + T('HOST   ' + s.host + (s.co ? ' AND ' + s.co : ''), 22, 108, 300, 14, 8, ui.muted) + T(s.pay && !x.setup ? '$' + s.pay.toLocaleString('en-US') : 'FREE PIZZA', 340, 40, 120, 18, 11, ui.green, 'right') + H.button('GO ON (1 TIME)', 336, 92, 128, 33, x.time >= 1 ? function () { go(x); } : null, 'rbc-ui-pick') ;
    else out += B(8, 34, 464, 98) + ui.para('Nobody has called this week. Win, play well and grow your following. The bigger you get, the bigger the show.', 26, 56, 426, 3, 9);
    K.SHOWS.filter(function (q) { return q.lvl.indexOf(c.lvl) >= 0; }).slice(0, 6).forEach(function (q, i) { var l = 8 + i % 2 * 235, y = 137 + Math.floor(i / 2) * 32, on = c.star >= q.need, seen = b.log.filter(function (z) { return z.id === q.id; })[0]; out += B(l, y, 229, 29) + B(l, y, 3, 29, q.color) + T(q.name, l + 10, y + 1, 214, 15, q.name.length > 20 ? 7 : 9, on ? '#fff' : ui.muted) + T(seen ? seen.g : on ? q.kind : 'NOT FAMOUS ENOUGH YET', l + 10, y + 15, 214, 12, 6, seen ? ui.green : ui.muted); });
    return {title: 'PODCASTS AND TV', extra: out};
  });
})(typeof window !== 'undefined' ? window : globalThis);
