/*
 * RL 27 guest spots: podcasts, radio and TV want you on.
 *
 * Shows call between games (more often when you are a star). Phone > MY STORY >
 * PODCASTS AND TV. A visit costs one block of time: three questions, and your
 * answers move followers, reputation, teammates, your coach and your rival.
 * A bold prediction is checked after the game. Saved in journey.guest27
 * {offer, seen, asked, log, bold}. Words: rl27-guest-core.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27GuestCore, S = root.RL27Stage, W = root.RBC27CareerSocial, F = root.RL27Film, A = root.RL27Story, rnd = Math.random; if (!H || !H.ui || !C || !K || !S || !W || !F || !A || root.RL27Guest) return;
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

  // ---- The studio -------------------------------------------------------------------------------------------------
  function studio(s, t, face, on) {
    var g = S.g, H0 = S.H, f = H0 - 54, i, tv = s.kind === 'TV', c = S.rgb(s.color); g.fillStyle = S.css(S.mix(c, [10, 8, 18], 0.72)); g.fillRect(0, 0, S.W, f);
    if (tv) { for (i = 0; i < 9; i++) { g.fillStyle = S.css(S.mix(c, [255, 255, 255], 0.08 + (i % 3) * 0.06), 0.5); g.fillRect(i * 56, 40, 40, f - 54); for (var j = 0; j < 8; j++) { g.fillStyle = (i * 7 + j * 3) % 5 ? 'rgba(255,236,170,.55)' : 'rgba(0,0,0,.3)'; g.fillRect(i * 56 + 6 + j % 3 * 11, 52 + Math.floor(j / 3) * 16, 5, 8); } } } else { for (i = 0; i < 40; i++) { g.fillStyle = (i + Math.floor(i / 10)) % 2 ? 'rgba(0,0,0,.24)' : 'rgba(0,0,0,.12)'; g.fillRect(i % 10 * 48, Math.floor(i / 10) * 32 + 34, 46, 30); } g.fillStyle = on ? '#ff3b2f' : '#6a1a1a'; g.fillRect(214, 40, 52, 16); S.word('ON AIR', 240, 48, 7, '#fff', 'center'); }
    g.fillStyle = '#2a1f1a'; g.fillRect(0, f, S.W, H0 - f); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(0, f, S.W, 3); // then the desk and the two of you
    F.man(F.pose('stand', 0), {shirt: '#e9e4d8', helmet: '#4a2d1c', pants: '#333', skin: '#d9a47c'}, 96, f + 10, 4.4); if (!tv) { g.strokeStyle = '#111'; g.lineWidth = 4; g.beginPath(); g.arc(101, f - 52, 15, Math.PI * 1.05, Math.PI * 1.95); g.stroke(); } if (s.co) F.man(F.pose('stand', 0), {shirt: '#8fb7d9', helmet: '#7a3b1c', pants: '#333', skin: '#8a5a3c'}, 160, f + 8, 4, false);
    S.pic(face, 372, f + 12, Math.min(112, f - 44)); g.fillStyle = S.css(S.mix(c, [20, 16, 24], 0.35)); g.fillRect(26, f - 6, 428, 32); g.fillStyle = S.css(S.mix(c, [255, 255, 255], 0.25)); g.fillRect(26, f - 8, 428, 4); S.word(s.name, 240, f + 11, 11, '#fff', 'center', 300);
    [118, 340].forEach(function (x) { g.fillStyle = '#15151a'; g.fillRect(x, f - 28, 3, 22); g.fillStyle = '#8a92a3'; g.fillRect(x - 4, f - 40, 11, 14); g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(x - 4, f - 34, 11, 1.5); });
  }
  function say(t, text, y, mine, who) { var g = S.g, w = 330, x = mine ? 126 : 24; g.fillStyle = 'rgba(8,8,16,.9)'; g.fillRect(x, y, w, 46); g.fillStyle = mine ? '#74e5bd' : '#ffe08a'; g.fillRect(mine ? x + w - 4 : x, y, 4, 46); S.word(who, x + 12, y + 9, 7, mine ? '#74e5bd' : '#ffe08a'); S.wrap(text.slice(0, Math.floor(t / 16)), x + 12, y + 22, text.length > 70 ? 7.6 : 8.6, '#fff', w - 24, 12); }
  function go(x) {
    var b = book(x), s = b.offer && K.show(b.offer.id), c = ctx(x), face = null, took = [], qs, shirt = '#24407a'; if (!s || !H.spend(1)) return false; try { if (x.pro && x.pro.club >= 0) shirt = '#' + S.club(x.pro.club).primary; else { var kk = root.RBC27TeamMenus && root.RBC27TeamMenus.colorFor && root.RBC27TeamMenus.colorFor(num(x.m.gmlmyteam_id)); if (kk && !x.setup) shirt = '#' + kk.slice(0, 3).map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); } face = S.face({map: !x.setup && C.exists(x.p) ? x.p : S.stranger((x.s.fname || 'A') + ' ' + c.last, x.s.skin), pos: x.pos, state: x.s, shirt: shirt, helmet: shirt}); } catch (_) {}
    qs = K.questions(c, b.asked, rnd, s.kind === 'TV' ? 3 : 3); b.asked = qs.map(function (q) { return q.id; }).concat(b.asked).slice(0, 7); b.seen = [s.id].concat(b.seen).slice(0, 4); b.offer = null; H.save();
    var scenes = [{hold: 900, sound: 'open', draw: function (t) { studio(s, t, face, t > 700); S.g.fillStyle = 'rgba(0,0,0,.55)'; S.g.fillRect(60, 66, 360, 46); S.word(s.name, 240, 82, 18, '#ffe08a', 'center', 340); S.word('WITH ' + s.host + (s.co ? ' AND ' + s.co : ''), 240, 101, 9, '#fff', 'center', 340); }}];
    qs.forEach(function (q, i) { var pick = null, text = K.fill(q.q, c); scenes.push({hold: Math.min(1700, text.length * 16 + 150), sound: 'card', picks: q.a.map(function (a) { return {t: a[0], go: function () { pick = a; took.push(a[1]); }}; }), draw: function (t) { studio(s, t, face, true); say(t, text, 62, false, s.host); }}, {hold: 700, sound: 'chime', draw: function (t) { studio(s, t, face, true); if (!pick) return; say(1e9, '"' + pick[0].charAt(0) + pick[0].slice(1).toLowerCase().replace(/([.?!] )([a-z])/g, function (_, a, l) { return a + l.toUpperCase(); }).replace(/\bi\b/g, 'I') + '."', 40, true, c.last.toUpperCase()); S.fade(S.span(t, 350, 350), function () { S.g.fillStyle = 'rgba(8,8,16,.9)'; S.g.fillRect(60, 92, 360, 22); S.word(pick[2], 240, 103, 9.5, '#ffe08a', 'center', 346); }); }}); });
    var end = null; scenes.push({hold: 1200, sound: 'win', enter: function () { end = finish(x, s, took); }, draw: function (t) { studio(s, t, face, false); if (!end) return; S.g.fillStyle = 'rgba(8,8,16,.9)'; S.g.fillRect(50, 40, 380, 92); S.word(end.title, 240, 56, 15, '#ffe08a', 'center', 360); end.rows.forEach(function (r, i) { S.fade(S.span(t, 250 + i * 160, 250), function () { var xx = 72 + i % 3 * 122, y = 84 + Math.floor(i / 3) * 26; S.word(r[0], xx, y, 7, '#cfd8ff'); S.word(r[1], xx, y + 12, 11, r[1].charAt(0) === '-' ? '#ff8f80' : '#74e5bd'); }); }); }});
    return S.open({label: s.name, scenes: scenes, done: function () { if (!end) finish(x, s, took); H.refresh(); }});
  }
  function finish(x, s, took) {
    var o = K.sum(took), b = book(x), R = root.RL27Fans, d = social(x), fans = R ? R.shares(o.fans * 25 * (s.kind === 'TV' ? 1.4 : 1), num(d.fans)) : 0, rows = [], pay = x.setup ? 0 : s.pay, r = x.j.rival27; if (R) R.apply(x.s, {fans: fans, rep: o.rep, team: o.team}); if (root.RL27Beef && o.hc) root.RL27Beef.trust(x.s, o.hc); if (pay) W.earn(x.s, pay, s.name); if (o.fine && x.pro) { W.earn(x.s, -15000, 'LEAGUE FINE'); pay -= 15000; }
    if (r && o.heat) r.heat = Math.max(0, Math.min(100, num(r.heat) + o.heat)); if (o.bold) b.bold = {t: num(x.j.wall27 && x.j.wall27.turn), turn: x.j.wall27 && x.j.wall27.c && x.j.wall27.c.turn}; b.log.unshift({id: s.id, g: K.grade(o)}); b.log = b.log.slice(0, 5);
    if (R) R.add(x.s, [{kind: 'crowd', mood: 'good', who: '@popcorn_pete', tag: '', text: 'Just listened to ' + ctx(x).last + ' on ' + s.name.charAt(0) + s.name.slice(1).toLowerCase() + '. ' + (o.fans >= 0.05 ? 'I had to pull the car over.' : o.rep >= 6 ? 'That is a good human being right there.' : 'Not bad. Not bad at all.')}].concat(r && !r.gone && o.heat >= 14 && root.RL27RivalCore ? [{kind: 'troll', mood: 'bad', who: root.RL27RivalCore.handle(r), tag: 'YOUR RIVAL', check: 1, text: 'Cute interview. See you on the field.'}] : []));
    [['FOLLOWERS', fans], ['REPUTATION', o.rep], ['TEAMMATES', o.team], ['COACH', o.hc], ['RIVALRY', o.heat], ['PAY', pay]].forEach(function (q) { if (q[1]) rows.push([q[0], (q[1] > 0 ? '+' : '-') + (q[0] === 'PAY' ? '$' : '') + Math.abs(Math.round(q[1])).toLocaleString('en-US')]); }); H.save(); return {title: K.grade(o), rows: rows};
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
