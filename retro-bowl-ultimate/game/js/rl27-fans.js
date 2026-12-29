/*
 * RL 27 social media: SNAPGRAM and the PRESS ROOM. After every game reporters,
 * fans, rivals and kids react to you and your team, and you can answer them.
 * Rules and words: rl27-fans-core.js. Works in high school, college and the pros.
 *
 * Saved in journey.wall27 {posts, c (the last game), vow, press, posted}.
 * Followers, reputation, team trust and mood live where they always did
 * (journey.social), so deals and the mood page feel your answers.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RBC27CareerSenior, F = root.RBC27CareerFeed, W = root.RBC27CareerWeek, L = root.RBC27CareerSocial, K = root.RL27FansCore;
  if (!H || !H.ui || !C || !S || !L || !K || root.RL27Fans) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', blue = '#8fc7ff', rnd = Math.random;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function clamp(v) { return Math.max(0, Math.min(100, v)); }
  function social(s) { L.mood(s); return s.journey.social; }
  function wall(s) { var j = s.journey || (s.journey = {}); return j.wall27 || (j.wall27 = {n: 0, posts: []}); }
  function big(n) { n = Math.round(n); return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? (n / 1e3).toFixed(1) + 'K' : n.toLocaleString('en-US'); }
  function plus(n) { return (n > 0 ? '+' : n < 0 ? '-' : '') + big(Math.abs(n)); }

  // m: a live college game's master, so the coach's opinion is the game's own number.
  function apply(s, e, m) {
    var d = social(s);
    d.fans = Math.max(0, Math.round(num(d.fans, 0) + num(e.fans, 0)));
    ['rep', 'team', 'joy', 'stress', 'belief'].forEach(function (k) { if (e[k]) d[k] = clamp(num(d[k], 50) + e[k]); });
    if (e.coach) { if (m && W && W.applyNative) W.applyNative(m, {coach: e.coach}); else d.hc = clamp(num(d.hc, 50) + e.coach); }
    if (e.fans) s.clout = clamp(num(s.clout, 0) + (e.fans > 0 ? Math.min(1.5, 0.4 + e.fans / 2000) : -0.5));
  }
  function game(s, c, m) {
    var w = wall(s), d = social(s);
    c.fans = d.fans; c.rep = d.rep;
    var posts = K.react(c, w, rnd), e = K.after(c, w);
    e.fans = K.shares(e.fans, d.fans);
    apply(s, e, m);
    if (w.vow && c.win != null) { w.vowed = 1; w.vow = null; }
    // Two weeks to answer; after that people have moved on.
    w.turn = num(w.turn, 0) + 1;
    w.posts.forEach(function (p) { p.seen = 1; if (!p.r && num(p.t, 0) < w.turn - 1) p.old = 1; });
    // ESPN, Overtime and Bleacher Report post your best nights (rl27-buzz.js).
    try { var hot = root.RL27Buzz && root.RL27Buzz.extra(s, c); if (hot && hot.posts.length) { hot.posts.forEach(function (p) { p.id = ++w.n; p.w = c.week; }); posts = hot.posts.concat(posts); var more = K.shares(hot.fans, d.fans); apply(s, {fans: more}, m); e.fans += more; } } catch (x) { C.warn('highlights', x); }
    posts.forEach(function (p) { p.t = w.turn; });
    w.posts = posts.concat(w.posts).slice(0, K.MAX);
    w.c = c; w.press = null; w.week = {fans: e.fans, rep: num(e.rep, 0)};
  }

  // ---- High school: the week on the season page ------------------------------------------
  var native = S.week;
  S.week = function (st, k) {
    var report = native.apply(this, arguments), h = root.global && root.global.rbCareerHS;
    try {
      if (h && report && report.game && C.fullAllowed()) {
        var g = report.game, r = report.season || {}, f = h.schedule && h.schedule[st.week - 1];
        game(h, {level: 'hs', first: h.fname || 'Kid', last: h.lname || 'You', school: h.school ? h.school.name : 'HS', opp: r.opp || f && f.name || '', win: !!g.win, us: g.us, them: g.them, grade: num(g.g, 7),
          line: S.lineText(Object.assign({position: st.position}, g)), pos: st.position, rank: r.rank, was: r.was, round: r.round, champion: r.champion, out: r.out, made: r.made, next: r.next || '', week: st.week});
        // Recruiters read your page too.
        var pull = K.pull(social(h).rep);
        if (pull) st.rows.forEach(function (q) { q.interest = clamp(q.interest + pull); });
      }
    } catch (e) { C.warn('hs fans', e); }
    return report;
  };
  // ---- College: the same facts the news feed gets ----------------------------------------------
  if (F && F.week) {
    var feed = F.week;
    F.week = function (w) {
      try {
        var m = C.master(), s = m && C.fullAllowed() && C.state(m);
        if (s && w && w.played && C.playerSeason(m)) {
          var l = w.line || {}, p = C.player(m);
          game(s, {level: 'college', first: String(C.get(p, 'fname') || ''), last: w.last || 'You', school: w.school, opp: w.opp, coach: w.coach, win: !!l.win, us: num(l.us, 0), them: num(l.them, 0), grade: w.benched ? 7 : num(l.rating, 7),
            line: w.benched ? 'a night on the sideline' : S.lineText(Object.assign({position: s.position}, l)), pos: s.position, rival: w.rival, week: w.week}, m);
        }
      } catch (e) { C.warn('college fans', e); }
      return feed.apply(this, arguments);
    };
  }
  // ---- Pros: no score in reach here, so they talk about you -----------------------------------------
  H.week('rl27fans', function (x) {
    if (!x || !x.pro || x.preview) return;
    var st = x.pro.player && x.pro.player.stats || {}, w = wall(x.s), games = num(st.g || st.games, 0), was = w.pro || {g: games, r: num(st.rating, 0)};
    if (games > was.g || games && games < was.g) {
      var grade = games > was.g ? (num(st.rating, 0) - was.r) / (games - was.g) : num(st.rating, 0) / games, c = base(x);
      game(x.s, Object.assign(c, {win: null, grade: grade, line: 'a ' + grade.toFixed(1) + ' game grade', week: games}));
    }
    w.pro = {g: games, r: num(st.rating, 0)};
  });

  function base(x) {
    var s = x.s, name = x.setup ? [s.fname, s.lname] : [C.exists(x.p) && C.get(x.p, 'fname') || x.pro && x.pro.player && x.pro.player.fname, C.exists(x.p) && C.get(x.p, 'lname') || x.pro && x.pro.player && x.pro.player.lname];
    var t = null; try { t = x.setup ? s.school : ui.team(x); } catch (_) {}
    return {level: x.setup ? 'hs' : x.pro ? 'pro' : 'college', first: name[0] || 'Rookie', last: name[1] || 'You', school: t ? t.name : 'the team', opp: '', win: null, us: 0, them: 0, grade: 7, line: '', pos: x.pos, week: 0, next: ''};
  }
  function ctx(x) {
    var w = wall(x.s), d = social(x.s), c = Object.assign(base(x), w.c && w.c.level === base(x).level ? w.c : {});
    if (!x.setup) { c.next = ''; try { var n = ui.matchup(x); c.next = n && n.name && !/TRAINING CAMP|OFFSEASON|DRAFT PREP|BYE/i.test(n.name) ? n.name : ''; } catch (_) {} }
    else if (!c.next && x.s.schedule && !w.c && x.s.schedule[0]) c.next = x.s.schedule[0].name;
    c.fans = d.fans; c.rep = d.rep; return c;
  }
  function master(x) { return !x.setup && !x.pro && !x.preview ? x.m : null; }
  function start(x) { // something to read before the first game
    var w = wall(x.s); if (w.posts.length || w.n) return w;
    var c = ctx(x);
    [['fan', 'good', '@touchdown_tina', '', 'Cannot wait to see {L} this year. {S} is going to be fun.'], ['hot', 'ok', 'Rick Vance', 'Hot Mic', '{L}? I will believe it when I see it.'], ['kid', 'ok', '@jaylen_age10', '', '{L} do you ever get nervous? I have my first game Saturday']].forEach(function (p) {
      w.posts.push({id: ++w.n, kind: p[0], mood: p[1], who: p[2], tag: p[3], text: K.fill(p[4], c), w: 0, likes: 12 + Math.floor(rnd() * 60), check: p[0] === 'hot' ? 1 : 0});
    });
    return w;
  }
  function unread(x) { if (!x || !x.s || !x.s.journey) return 0; var w = x.s.journey.wall27; return w ? w.posts.filter(function (p) { return !p.seen; }).length : 0; }
  function press(x) { var w = x && x.s && x.s.journey && x.s.journey.wall27; return !!(w && w.c && !(w.press && w.press.done)); }

  // ---- Drawing ----------------------------------------------------------------------------------------
  var COLOR = {writer: '#3f6fc2', hot: '#c24747', fan: '#3c9a5b', crowd: '#d88a35', kid: '#3e9fb0', troll: '#666a78', poll: '#b3952e', scout: '#7c4fb0', round: '#3f6fc2', promise: '#c2477e', case: '#2f7f8f', me: '#5a3d86', story: '#3f6fc2'};
  function face(p, l, y, n) { if (p.kind === 'nfl') return ui.logo(p.uid - 900000, l, y, n, true); if (p.kind === 'page') { var g = root.RL27BuzzCore.PAGES[p.page]; return B(l, y, n, n, g.color) + T(g.mark, l, y, n, n, Math.round(n * (g.mark.length > 2 ? 0.34 : g.mark.length > 1 ? 0.42 : 0.6)), '#fff', 'center'); } if (p.kind === 'case') return ui.logo(p.uid, l, y, n); return B(l, y, n, n, COLOR[p.kind] || '#666a78') + T(p.kind === 'poll' ? '#' : String(p.who).replace('@', '').charAt(0).toUpperCase(), l, y, n, n, Math.round(n * 0.5), '#fff', 'center'); }
  function named(p, l, y, w, size) { return T(p.who + (p.check ? ' ✓' : ''), l, y, w, size + 5, size, p.check ? blue : gold); }
  function tierColor(rep) { return rep >= 68 ? green : rep >= 45 ? gold : red; }
  function result(r) { return [['FOLLOWERS', r.fans], ['REPUTATION', r.rep], ['TEAM', r.team]].filter(function (q) { return q[1]; }); }
  function nav(id) { return function () { H.open(id); }; }
  function go(f, n, pages) { return function () { f.at = (f.at + n + pages) % pages; H.refresh(); }; }
  function answerable(p) { return p.kind !== 'story' && p.kind !== 'me' && !p.r && !p.old; }
  var open = 0;

  H.page('snapgram', function (x) {
    var s = x.s, w = start(x), d = social(s), f = H.frame(), out = '', per = 4, pages = Math.max(1, Math.ceil(w.posts.length / per));
    f.at = Math.max(0, Math.min(pages - 1, f.at || 0));
    out += B(8, 32, 143, 201) + ui.portrait(x, 14, 37, 40) + T(big(d.fans), 60, 39, 88, 18, 11, '#fff') + T('FOLLOWERS', 60, 57, 88, 11, 7, muted) +
      T(w.week && w.week.fans ? plus(w.week.fans) + ' THIS WEEK' : '', 60, 67, 88, 11, 7, w.week && w.week.fans < 0 ? red : green) +
      T('REPUTATION', 16, 84, 80, 12, 7, muted) + T(Math.round(d.rep), 96, 84, 46, 12, 8, '#fff', 'right') + ui.bar(16, 97, 126, 6, d.rep, 100, tierColor(d.rep)) + T(K.tier(d.rep), 16, 105, 126, 13, 8, tierColor(d.rep), 'center');
    out += H.button(w.posted === num(w.turn, 0) ? 'POSTED THIS WEEK' : 'MAKE A POST', 14, 123, 131, 33, nav('snapPost'), 'j-primary') + H.button(press(x) ? 'PRESS IS WAITING' : 'PRESS ROOM', 14, 159, 131, 33, nav('media'), press(x) ? 'rbc-ui-pick' : 'j-tab') + H.button('DIRECT MESSAGES', 14, 195, 131, 33, nav('dm'), 'j-tab');
    w.posts.slice(f.at * per, f.at * per + per).forEach(function (p, i) {
      var y = 32 + i * 51, can = answerable(p), fresh = !p.seen; p.seen = 1;
      out += H.button(ui.cell(B(0, 0, 317, 48, fresh ? '#382a55' : 'var(--j-pane,#281e3c)') + face(p, 5, 5, 22) + named(p, 33, 2, 128, 8) + T(p.tag, 164, 2, 86, 13, 6, muted) + T('♥ ' + big(p.likes || 0), 254, 2, 58, 13, 7, muted, 'right') +
        ui.para(p.text, 33, 15, 216, 2, 7) + (p.re && !p.r ? T(p.re.length + ' COMMENTS', 236, 34, 76, 12, 6, muted, 'right') : '') + (can ? T('REPLY ›', 254, p.re ? 18 : 22, 58, 16, 8, gold, 'right') : p.r ? T(plus(p.r.fans) + ' FANS', 246, 17, 66, 13, 7, p.r.fans < 0 ? red : green, 'right') + (p.r.rep ? T(plus(p.r.rep) + ' REP', 246, 30, 66, 13, 7, p.r.rep < 0 ? red : green, 'right') : '') : '')),
        155, y, 317, 48, p.kind === 'story' ? null : function () { open = p.id; H.open('snapThread'); }, 'j-quiet', true, {'aria-label': p.who});
    });
    H.save();
    var left = w.posts.filter(answerable).length;
    return {title: 'SNAPGRAM', extra: out, footer: (pages > 1 ? H.button('<', 156, 237, 32, 28, go(f, -1, pages), 'j-tab') + T((f.at + 1) + '/' + pages, 190, 237, 56, 28, 8, gold, 'center') + H.button('>', 248, 237, 32, 28, go(f, 1, pages), 'j-tab') : '') + T(left ? left + ' WITHOUT AN ANSWER' : 'ALL CAUGHT UP', 290, 237, 180, 28, 8, muted, 'right')};
  });

  function choices(list, y, pick) {
    return list.map(function (o, i) {
      return H.button(ui.cell(T(o.label, 8, 4, 166, 15, 9, '#fff') + T(o.risky ? 'RISKY' : 'SAFE', 8, 19, 166, 12, 7, o.risky ? red : green)), 8 + (i % 2) * 234, y + Math.floor(i / 2) * 39, 230, 36, function () { pick(o.id); }, 'j-tab', true, {'aria-label': o.label});
    }).join('');
  }
  function effects(r, y) {
    var list = result(r); if (!list.length) return T('Nothing changed.', 8, y, 464, 20, 8, muted, 'center');
    var w = 464 / list.length;
    return list.map(function (q, i) { return B(8 + i * w, y, w - 4, 27) + T(q[0], 14 + i * w, y, w * 0.55, 27, 8, muted) + T(plus(q[1]), 8 + i * w + w * 0.5, y, w * 0.5 - 12, 27, 11, q[1] < 0 ? red : green, 'right'); }).join('');
  }
  H.page('snapThread', function (x) {
    var w = wall(x.s), p = w.posts.filter(function (q) { return q.id === open; })[0], foot = H.button('ALL POSTS', 366, 237, 104, 28, H.back, 'j-tab'), c = ctx(x);
    if (!p) return {title: 'SNAPGRAM', extra: T('That post is gone.', 20, 110, 440, 20, 8, muted, 'center'), footer: foot};
    var out = B(8, 32, 464, 66) + face(p, 15, 39, 34) + named(p, 57, 36, 260, 9) + T(p.tag, 320, 36, 145, 14, 7, muted, 'right') + ui.para(p.text, 57, 52, 406, 3, 9);
    if (p.re) return {title: 'SNAPGRAM', extra: out + thread(p, x, w, c), footer: foot};
    if (p.r) {
      out += (p.r.me ? ui.bubble(p.r.me, 150, 104, 318, 38, true, undefined, 8) : '') + ui.bubble(p.r.back, 12, p.r.me ? 148 : 110, 318, 38, false, undefined, 8) + (p.r.flop ? T('THAT DID NOT LAND', 336, p.r.me ? 158 : 120, 134, 16, 8, red, 'center') : '') + (p.r.note ? T(p.r.note, 8, 190, 464, 14, 8, p.r.flop ? red : green, 'center') : '') + (p.r.note && !result(p.r).length ? '' : effects(p.r, p.r.note ? 205 : 198));
    } else if (p.old) out += T('That was weeks ago. Everybody has moved on.', 8, 130, 464, 18, 8, muted, 'center');
    else if (answerable(p)) {
      out += T('HOW DO YOU ANSWER?', 8, 104, 464, 16, 8, gold, 'center') + choices(p.kind === 'case' && root.RL27Bidding ? root.RL27Bidding.options() : K.options(p, c), 123, function (t) {
        if (p.kind === 'case') { var b = root.RL27Bidding.answer(x, p, t, function (n) { return K.shares(n, c.fans); }); if (b) { apply(x.s, b, master(x)); H.save(); } return H.refresh(); }
        var r = K.reply(w, p, t, c, rnd); if (r) { apply(x.s, r.effect, master(x)); H.save(); } H.refresh();
      }) + H.button('LEAVE IT ALONE', 164, 203, 152, 27, H.back, 'j-quiet');
    }
    return {title: 'SNAPGRAM', extra: out, footer: foot};
  });

  // A highlight: the comments under it, then your answer.
  var ROLE = {FAN: green, RIVAL: red, COACH: blue, TEAMMATE: gold};
  function thread(p, x, w, c) {
    var out = p.re.slice(0, 4).map(function (q, i) { var y = 101 + i * 25; return B(8, y, 464, 23, i % 2 ? '#281e3c' : '#30244a') + T(q.role, 14, y, 58, 23, 7, ROLE[q.role] || muted) + T(q.who, 74, y, 118, 23, 7, '#fff') + T(q.text, 196, y, 270, 23, 7.5, '#fff'); }).join('');
    if (p.r) return out + T('YOU: ' + p.r.me, 8, 203, 464, 13, 7.5, gold) + T((p.r.fans ? plus(p.r.fans) + ' FANS   ' : '') + (p.r.rep ? plus(p.r.rep) + ' REPUTATION   ' : '') + (p.r.team ? plus(p.r.team) + ' TEAM' : ''), 8, 217, 464, 14, 8, p.r.flop ? red : green);
    if (p.old) return out + T('That was weeks ago. Everybody has moved on.', 8, 208, 464, 16, 8, muted, 'center');
    return out + K.options(p, c).map(function (o, i, l) { var wide = 464 / l.length; return H.button(o.label, 8 + i * wide, 204, wide - 4, 27, function () { var r = K.reply(w, p, o.id, c, rnd); if (r) { apply(x.s, r.effect, master(x)); H.save(); } H.refresh(); }, 'j-tab'); }).join('');
  }

  H.page('snapPost', function (x) {
    var w = wall(x.s), c = ctx(x), used = w.posted === num(w.turn, 0), out = B(8, 32, 464, 24) + T(used ? 'You already posted this week. Play a game first.' : 'One post a week. Costs 1 time. What do you want to say?', 16, 32, 448, 24, 8, used ? muted : gold);
    K.POSTS.forEach(function (p, i) {
      var off = used || x.time < 1 || !c.next && (p.id === 'rival' || p.id === 'vow') || p.id === 'clip' && !c.line;
      out += H.button(ui.cell(T(K.fill(p.label, Object.assign({}, c, {next: String(c.next || 'NEXT OPPONENT').toUpperCase()})), 10, 3, 330, 15, 9, off ? muted : '#fff') + T(p.note, 10, 17, 330, 12, 7, muted) + T(p.flop || p.promise ? 'RISKY' : 'SAFE', 380, 3, 74, 26, 8, p.flop || p.promise ? red : green, 'right')), 8, 60 + i * 34, 464, 32, off ? null : function () {
        if (!H.spend(1)) return;
        var r = K.publish(w, p.id, c, rnd); if (!r) return;
        w.posted = num(w.turn, 0); w.posts.unshift(r.post); w.posts = w.posts.slice(0, K.MAX); apply(x.s, r.effect, master(x)); open = r.post.id; H.save(); H.open('snapThread');
      }, 'j-tab', true, {'aria-label': p.label});
    });
    return {title: 'MAKE A POST', extra: out, footer: H.button('SNAPGRAM', 366, 237, 104, 28, nav('snapgram'), 'j-tab')};
  });

  // ---- PRESS ROOM --------------------------------------------------------------------------------------------------
  H.page('media', function (x) {
    var w = start(x), d = social(x.s), c = ctx(x), q = w.press, out = '', foot = (x.setup ? '' : H.button('NEWS ARCHIVE', 250, 237, 110, 28, nav('news'), 'j-tab')) + H.button('SNAPGRAM', 366, 237, 104, 28, nav('snapgram'), 'j-tab');
    if (q && !q.done) {
      var i = q.list.findIndex(function (v) { return !v.r; }), now = q.list[i < 0 ? q.list.length - 1 : i], last = i > 0 ? q.list[i - 1] : null;
      out += B(8, 32, 464, 74) + face({kind: 'writer', who: q.who}, 15, 39, 34) + T(q.who + ' ✓', 57, 36, 200, 14, 9, blue) + T('QUESTION ' + (i + 1) + '/' + q.list.length, 330, 36, 134, 14, 8, muted, 'right') + ui.para(now.text, 57, 54, 406, 3, 10) +
        (last ? T('LAST ANSWER: ' + (last.r.fans ? plus(last.r.fans) + ' FANS  ' : '') + (last.r.rep ? plus(last.r.rep) + ' REP  ' : '') + (last.r.team ? plus(last.r.team) + ' TEAM' : ''), 8, 109, 464, 14, 8, last.r.rep < 0 ? red : green, 'center') : T('Every reporter in the room is writing this down.', 8, 109, 464, 14, 8, muted, 'center')) +
        choices(K.options(now, c), 128, function (t) {
          var r = K.answer(w, now, t, c, rnd); if (!r) return;
          apply(x.s, r.effect, master(x));
          if (q.list.every(function (v) { return v.r; })) finish(x, w, c);
          H.save(); H.refresh();
        });
      return {title: 'PRESS ROOM', extra: out, footer: foot, back: function () { finish(x, w, c); H.save(); H.refresh(); }};
    }
    var stories = w.posts.filter(function (p) { return p.check; }).slice(0, 4);
    out += B(8, 32, 200, 201) + T('PRESS ROOM', 18, 38, 180, 16, 10, gold) + T('REPUTATION ' + Math.round(d.rep) + '  ' + K.tier(d.rep), 18, 56, 180, 13, 8, tierColor(d.rep));
    if (!w.c) out += ui.para('Reporters show up after your first game.', 18, 80, 180, 4, 8, muted);
    else if (q && q.done) out += T('TODAY\'S HEADLINE', 18, 78, 180, 13, 7, muted) + ui.para(q.headline, 18, 92, 180, 4, 9) + (q.total ? T(plus(q.total.fans) + ' FANS', 18, 150, 180, 14, 9, q.total.fans < 0 ? red : green) + T(plus(q.total.rep) + ' REPUTATION', 18, 166, 180, 14, 9, q.total.rep < 0 ? red : green) + (q.total.team ? T(plus(q.total.team) + ' TEAM', 18, 182, 180, 14, 9, q.total.team < 0 ? red : green) : '') : '') + T('They will be back after your next game.', 18, 208, 182, 14, 7, muted);
    else out += ui.para(w.vowed ? 'They want to talk about your guarantee.' : 'Three questions about ' + (c.win == null ? 'your week.' : c.win ? 'the win.' : 'the loss.') + ' Say the wrong thing and it is a headline.', 18, 80, 180, 5, 8) +
      H.button('TAKE QUESTIONS (1 TIME)', 16, 150, 184, 36, x.time >= 1 ? function () { if (!H.spend(1)) return; w.press = {who: (stories[0] && stories[0].kind !== 'poll' ? stories[0].who : 'Dana Whitlock'), list: K.questions(c, w, rnd)}; H.save(); if (!podium(x, w, c)) H.refresh(); } : null, 'rbc-ui-pick') +
      H.button('SKIP IT', 16, 190, 184, 34, function () { w.press = {done: 1, headline: K.headline([], c, rnd), total: {fans: 0, rep: -2, team: 0}}; apply(x.s, {rep: -2}, master(x)); story(w, w.press.headline, c); H.save(); H.refresh(); }, 'j-tab');
    out += T('WHAT THEY ARE WRITING', 216, 33, 250, 14, 8, gold);
    stories.forEach(function (p, i) {
      out += H.button(ui.cell(B(0, 0, 256, 43, 'var(--j-pane,#281e3c)') + face(p, 5, 6, 20) + named(p, 31, 2, 130, 7) + T(p.tag, 160, 2, 90, 12, 6, muted, 'right') + ui.para(p.text, 31, 14, 218, 2, 7)), 216, 49 + i * 46, 256, 43, p.kind === 'story' ? null : function () { open = p.id; p.seen = 1; H.open('snapThread'); }, 'j-quiet', true, {'aria-label': p.who});
    });
    return {title: 'PRESS ROOM', extra: out, footer: foot};
  });
  // The same questions at a real podium (rl27-press.js). Skip it and whatever is left waits on the page.
  function podium(x, w, c) {
    var q = w.press; return !!(root.RL27Press && root.RL27Press.play({x: x, c: c, who: q.who, list: q.list, options: function (v) { return K.options(v, c); },
      answer: function (v, t) { var r = K.answer(w, v, t, c, rnd); if (r) apply(x.s, r.effect, master(x)); if (q.list.length && q.list.every(function (z) { return z.r; })) finish(x, w, c); H.save(); return v.r; },
      result: function () { return q.done ? {headline: q.headline, total: q.total} : null; }, done: function () { H.refresh(); }}));
  }
  function story(w, text, c) { w.posts.unshift({id: ++w.n, kind: 'story', who: 'The Morning Paper', tag: 'HEADLINE', text: text, w: c.week, check: 1, likes: Math.round(40 + num(c.fans, 0) * 0.08)}); w.posts = w.posts.slice(0, K.MAX); }
  function finish(x, w, c) {
    var q = w.press, done = q.list.filter(function (v) { return v.r; });
    q.done = 1; q.headline = K.headline(done.map(function (v) { return v.r.tone; }), c, rnd);
    q.total = done.reduce(function (a, v) { a.fans += v.r.fans; a.rep += v.r.rep; a.team += v.r.team; return a; }, {fans: 0, rep: 0, team: 0});
    if (done.length < q.list.length) { q.total.rep -= 2; apply(x.s, {rep: -2}, master(x)); } // walked out
    q.list = []; story(w, q.headline, c);
  }
  // News that is not about a game (rl27-transfer.js).
  function add(s, posts) {
    var w = wall(s), d = social(s);
    posts.slice().reverse().forEach(function (p) { w.posts.unshift(Object.assign({id: ++w.n, w: w.c ? w.c.week : 0, t: num(w.turn, 0), likes: Math.round(30 + num(d.fans, 100) * (0.05 + rnd() * 0.1))}, p)); });
    w.posts = w.posts.slice(0, K.MAX);
  }
  root.RL27Fans = {add: add, apply: apply, shares: K.shares, unread: unread, press: press, wall: wall, game: game, reply: function (s, p, tone) { var w = wall(s), d = social(s), c = Object.assign({first: s.fname, last: s.lname, win: true, grade: 12, next: ''}, w.c, {fans: d.fans, rep: d.rep}), r = K.reply(w, p, tone, c, rnd); if (r) apply(s, r.effect, null); return r; }, options: function (p) { return K.options(p, {win: true, grade: 12}); }, count: function (h) { return h && h.journey ? unread({s: h}) : 0; }};
})(typeof window !== 'undefined' ? window : globalThis);
