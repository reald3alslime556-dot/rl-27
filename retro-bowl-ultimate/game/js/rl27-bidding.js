/*
 * RL 27 bidding war: the BIDDING WAR page, the coaches' posts on SNAPGRAM and
 * your answers. High school seniors and players in the transfer portal.
 * Rules: rl27-bidding-core.js. Saved in journey.bids27. Load after
 * rl27-hs, rl27-fans and rl27-transfer.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RBC27CareerSenior, R = root.RBC27CareerRecruit, F = root.RL27Fans, Hs = root.RL27HsCore, K = root.RL27BiddingCore;
  if (!H || !H.ui || !C || !S || !F || !Hs || !K || root.RL27Bidding) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', rnd = Math.random, CAP = 1.6;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function money(n) { return '$' + Math.round(num(n, 0)).toLocaleString('en-US'); }
  function book(s) { var j = s.journey || (s.journey = {}); return j.bids27 || (j.bids27 = {}); }
  function like(r) { return function (n) { r.interest = Math.max(0, Math.min(100, Math.round(r.interest + n))); }; }
  // The high school board as sides of a war.
  function senior(h, st) {
    var k = C.knobs(), mail = h.journey && h.journey.hs27 && h.journey.hs27.mail || {}; if (h.schedule && h.schedule.length) k.crSrWeeks = h.schedule.length;
    return st.rows.map(function (r) {
      var p = S.pitch(r, st, k);
      return {uid: r.uid, name: Hs.title(r.name), interest: r.interest, row: r, offered: !!r.offer && !r.walkOn, out: !!(mail[r.uid] && mail[r.uid].off), money: function () { return S.nil(r, st, k); },
        raise: function (n) { var was = num(r.nilUp, 0); r.nilUp = Math.round(Math.min(CAP, was + n) * 100) / 100; return r.nilUp > was; }, role: r.promise >= 2 ? 'GUARANTEED STARTER' : r.promise ? 'IN THE ROTATION' : p['PLAYING TIME'].line,
        promise: function () { if (num(r.promise, 0) >= 2) return ''; r.promise = num(r.promise, 0) + 1; return r.promise === 2 ? 'you start from day one' : 'you will be in the rotation'; },
        like: function (n) { like(r)(n); this.interest = r.interest; }, quit: function () { like(r)(-25); this.interest = r.interest; if (h.journey && h.journey.hs27) Hs.thread(h.journey.hs27, r.uid).off = 1; this.out = true; },
        facts: {play: r.promise >= 2 ? 5 : p['PLAYING TIME'].stars, nil: p.NIL.stars, win: p.PRESTIGE.stars, coach: p['STABLE COACH'].stars, home: r.state && r.state === (h.school && h.school.stateCode || st.homeState) ? 4.5 : 1}};
    });
  }
  // The portal list. A school that made your list has an offer out.
  function portal(rows) {
    var max = rows.reduce(function (n, r) { return Math.max(n, r.nil); }, 1);
    return rows.map(function (r) {
      return {uid: r.uid, name: Hs.title(r.name), interest: r.interest, row: r, offered: true, out: !!r.off, money: function () { return r.nil; }, raise: function (n) { r.first = r.first || r.nil; var was = r.nil; r.nil = Math.min(Math.round(r.first * 2 / 50) * 50, Math.max(was + 50, Math.round(was * (1 + n) / 50) * 50)); return r.nil > was; }, role: r.spot,
        promise: function () { if (r.spot !== 'BATTLE') return ''; r.spot = 'STARTER'; return 'the job is yours'; }, like: function (n) { like(r)(n); this.interest = r.interest; }, quit: function () { r.off = 1; like(r)(-25); this.interest = r.interest; this.out = true; },
        facts: {play: r.spot === 'STARTER' ? 5 : r.spot === 'BATTLE' ? 3.5 : 1, nil: 2 + 3 * r.nil / max, win: num(r.stars, 2.5), coach: 3, home: 1}};
    });
  }
  function hsState() { return R && R.state ? R.state() : null; }
  // Everything one screen needs, or null when nobody is recruiting you.
  function scene(x) {
    if (!x || !x.s) return null;
    if (x.setup) { var st = hsState(); if (!st) return null; var c = S.committed(st); return {s: x.s, b: book(x.s), sides: senior(x.s, st), me: {first: x.s.fname || 'Kid', last: x.s.lname || 'Star', pos: st.position || x.pos, committed: c ? c.uid : null}}; }
    var rows = root.RL27Transfer && root.RL27Transfer.rows(x.s); if (!rows || !C.exists(x.p)) return null;
    return {s: x.s, b: book(x.s), sides: portal(rows), me: {first: String(C.get(x.p, 'fname') || ''), last: String(C.get(x.p, 'lname') || ''), pos: x.pos, committed: null}};
  }
  function turn(q) { var r = K.week(q.b, q.sides, q.me, rnd); if (r.posts.length) F.add(q.s, r.posts); return r; }

  // High school: a week on the season page. Runs last, so the offers of the week are in.
  var week = S.week;
  S.week = function (st) {
    var rep = week.apply(this, arguments), h = root.global && root.global.rbCareerHS;
    try { if (h && rep && C.fullAllowed()) { var q = scene({s: h, setup: true, pos: st.position}); if (q) { var r = turn(q), d = h.journey.hs27; if (d) r.news.slice().reverse().forEach(function (n) { (d.news = d.news || []).unshift(n); }); } } } catch (e) { C.warn('bidding war', e); }
    return rep;
  };
  // College: every week your name is in the portal.
  H.week('rl27bids', function (x) { if (!x || x.setup || x.pro || x.preview) return; var q = scene(x); if (q) { var r = turn(q); if (r.started && H.news) H.news(x, 'BIDDING WAR', 'Two schools in the portal are bidding against each other for you.'); } else if (x.s.journey && x.s.journey.bids27) delete x.s.journey.bids27; });

  // ---- Answers to a coach's post (rl27-fans.js calls these for kind 'case') -------------------------------
  function options() { return K.REPLIES; }
  function answer(x, post, id, shares) {
    var q = scene(x) || {b: {}, sides: [], me: {first: '', last: '', pos: ''}}, r = K.reply(q.b, q.sides, post, id, q.me, rnd); if (!r) return null;
    var e = {fans: r.fans ? shares(r.fans) : 0, rep: r.rep}; post.r = {me: r.me, back: r.back, fans: e.fans, rep: r.rep, team: 0, flop: r.flop ? 1 : 0, note: r.note}; post.seen = 1; return e;
  }
  function live(x) { var q = scene(x); return q && q.b.war && q.b.war.uids.length > 1 ? q : null; }
  function button(x, l, y, w, h) { // the way in, while a war is on
    var q = live(x); if (!q) return ''; var two = q.b.war.uids.map(function (u) { return q.sides.filter(function (s) { return s.uid === u; })[0]; }).filter(Boolean);
    return h < 26 ? H.button('BIDDING WAR', l, y, w, h, function () { H.open('bidwar'); }, 'rbc-ui-pick') : H.button(ui.cell(T('BIDDING WAR', 8, 4, 110, 16, 10, '#24183d') + T('SEE WHO IS WINNING ›', 8, 21, 120, 14, 7, '#4a3568') + two.map(function (s, i) { var a = 122 + i * 62; return ui.logo(s.uid, a, 6, 26) + T(money(s.money()), a - 16, 31, 58, 11, 7, '#24183d', 'center'); }).join('')), l, y, w, h, function () { H.open('bidwar'); }, 'rbc-ui-pick', true, {'aria-label': 'BIDDING WAR'});
  }

  // ---- The page ---------------------------------------------------------------------------------------------------
  H.page('bidwar', function (x) {
    var q = live(x), foot = H.button('SNAPGRAM', 366, 237, 104, 28, function () { H.open('snapgram'); }, 'j-tab'), out = '';
    if (!q) return {title: 'BIDDING WAR', extra: B(8, 34, 464, 90) + T('NOBODY IS BIDDING RIGHT NOW', 20, 44, 440, 18, 10, gold) + ui.para('When two schools that offered you both want you badly, they start raising their offers and posting about you. Play well and get more offers.', 20, 68, 440, 3, 8), footer: foot};
    var w = q.b.war, list = w.uids.map(function (u) { return q.sides.filter(function (s) { return s.uid === u; })[0]; }).filter(Boolean).sort(function (a, b) { return b.money() - a.money(); }), n = list.length, cw = (464 - (n - 1) * 6) / n, posts = F.wall(x.s).posts;
    list.forEach(function (s, i) {
      var l = 8 + i * (cw + 6), up = num(w.up[s.uid], 0), first = num(w.open[s.uid], s.money()), p = posts.filter(function (v) { return v.kind === 'case' && v.uid === s.uid; })[0];
      out += B(l, 34, cw, 158, i ? undefined : '#3d2f63') + ui.logo(s.uid, l + 8, 40, 34) + T(s.name.toUpperCase(), l + 47, 40, cw - 52, 16, 9, gold) + T(i ? 'BEHIND' : 'TOP OFFER', l + 47, 57, cw - 52, 14, 7, i ? muted : green) +
        T(money(s.money()), l + 8, 79, cw - 16, 24, 17, '#fff') + T('A WEEK' + (up > 1 ? '     +' + money(up) + ' THIS WEEK' : ''), l + 8, 102, cw - 16, 12, 7, up > 1 ? green : muted) + T('STARTED AT ' + money(first), l + 8, 114, cw - 16, 12, 7, muted) +
        T('INTEREST', l + 8, 130, 60, 12, 7, muted) + T(s.interest, l + cw - 48, 130, 40, 12, 8, '#fff', 'right') + ui.bar(l + 8, 143, cw - 16, 5, s.interest, 100, green) + T('YOUR ROLE', l + 8, 154, cw - 16, 11, 7, muted) + T(s.role, l + 8, 165, cw - 16, 13, 8, '#fff') +
        (p ? '' : '');
    });
    out += w.asked ? T(w.said || 'You already made your move this week.', 8, 198, 464, 34, 8, w.good ? green : red, 'center') : H.button(ui.cell(T('PLAY THEM AGAINST EACH OTHER', 10, 3, 330, 16, 9, '#fff') + T('Tell the school that is behind what the leader is paying. Once a week.', 10, 18, 380, 12, 7, muted) + T('RISKY', 392, 3, 62, 27, 8, red, 'right')), 8, 197, 464, 34, function () {
      var r = K.squeeze(q.b, q.sides, q.me, rnd); if (r) { w.good = r.ok ? 1 : 0; w.said = r.ok ? r.name + ' raised its offer to ' + money(r.money) + ' a week.' : r.name + ' did not like that. Interest down.'; } H.save(); H.refresh();
    }, 'j-tab', true, {'aria-label': 'PLAY THEM AGAINST EACH OTHER'});
    var fresh = posts.filter(function (v) { return v.kind === 'case' && !v.r && !v.old; }).length;
    return {title: 'BIDDING WAR', extra: out, footer: T('ROUND ' + w.round, 156, 237, 70, 28, 8, muted) + H.button(fresh ? 'ANSWER THE COACHES (' + fresh + ')' : 'SNAPGRAM', 290, 237, 180, 28, function () { H.open('snapgram'); }, fresh ? 'rbc-ui-pick' : 'j-tab')};
  });
  root.RL27Bidding = {options: options, answer: answer, button: button, live: live, scene: scene, turn: turn};
})(typeof window !== 'undefined' ? window : globalThis);
