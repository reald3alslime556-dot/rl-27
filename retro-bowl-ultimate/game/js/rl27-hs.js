/*
 * RL 27 high school recruiting: the RECRUITING pages on the high school phone,
 * the panel on the senior season page and the scouts in the stands.
 *
 * Rules and words: rl27-hs-core.js. Saved with the high school season
 * (h.journey.hs27, st.watch and three fields on a school's row: promise,
 * nilUp). The players you talked into coming with you are put on the college
 * roster once it exists. Full career only.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RBC27CareerSenior, K = root.RL27HsCore;
  if (!H || !H.ui || !C || !S || !K || root.RL27Hs) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', blue = '#8fc7ff';
  var rnd = Math.random;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function board() { var R = root.RBC27CareerRecruit; return R && R.state ? R.state() : null; }
  function knobs(st, h) { var k = C.knobs(); if (h && h.schedule && h.schedule.length) k.crSrWeeks = h.schedule.length; return k; }

  // ---- The saved part ------------------------------------------------------------------
  function book(h) {
    var j = h.journey || (h.journey = {}), d = j.hs27;
    if (!d) d = j.hs27 = {real: 2027, seed: K.hash((h.fname || '') + (h.lname || '') + (h.school && h.school.uid) + Math.random()) % 1e6, mail: {}, peers: {}, mates: {}, camps: {left: K.K.camps, week: -1, list: []}, news: []};
    return d;
  }
  function info(h, st) {
    return {seed: book(h).seed, school: h.school ? h.school.name : 'HIGH SCHOOL', state: h.school && h.school.stateCode || st.homeState || '', pos: st.position || h.position || 'QB',
      rivals: (h.schedule || []).map(function (g) { return g.name; }), schools: st.pool || [], real: book(h).real === 2027 && root.RL27Class27 ? root.RL27Class27.board() : null};
  }
  var cache = {};
  function ranks(h, st) {
    var chosen = S.committed(st), score = K.rate(st.stars, st.ability || st.stars), key = [book(h).seed, st.week, score, (st.pool || []).length].join('|');
    if (cache.key !== key) {
      var i = info(h, st), me = {name: [h.fname, h.lname].join(' '), pos: i.pos, score: score};
      var rows = K.board(i, st.week, me), mine = rows.filter(function (r) { return r.id === 'me'; })[0];
      cache = {key: key, rows: rows, me: mine};
    }
    cache.me.uid = chosen ? chosen.uid : null;
    return cache;
  }
  function who(h, st) { var m = ranks(h, st).me; return {first: h.fname || 'kid', pos: m.pos, nat: m.nat, score: m.score, stars: m.stars, two: st.two}; }
  function team(st) { var c = S.committed(st); return c ? {uid: c.uid, name: c.name, stars: c.stars, state: c.state} : null; }

  // ---- The week ----------------------------------------------------------------------------
  // Scouts are chosen before the game, so you know who is watching.
  function ensure(h, st) {
    var d = book(h);
    if (S.signingDay(st, knobs(st, h))) return d;
    if (!st.watch || st.watch.week !== st.week + 1) st.watch = {week: st.week + 1, uids: K.scouts(st.rows, st.pool || [], st.stars, rnd)};
    if (d.lastNat == null) d.lastNat = ranks(h, st).me.nat;
    return d;
  }
  function watching(st, uid) { return !!(st && st.watch && st.watch.week === st.week + 1 && st.watch.uids.indexOf(uid) >= 0); }
  var native = S.week;
  S.week = function (st, k) {
    var h = root.global && root.global.rbCareerHS, d = null, before = 0;
    try {
      if (h && C.fullAllowed()) {
        d = ensure(h, st); before = ranks(h, st).me.nat;
        // A school you had not heard from came to look: it goes on your board.
        st.watch.uids.forEach(function (uid) {
          if (st.rows.some(function (r) { return r.uid === uid; })) return;
          var sc = (st.pool || []).filter(function (s) { return s.uid === uid; })[0];
          if (sc) st.rows.push(S.rowFor(sc, st.stars, rnd));
        });
      }
    } catch (e) { C.warn('hs week', e); d = null; }
    var watch = st.watch, report = native.apply(this, arguments);
    try { if (d) after(h, st, d, watch, report, before, k); } catch (e) { C.warn('hs after', e); }
    return report;
  };
  function after(h, st, d, watch, report, before, k) {
    var grade = num(report.game && report.game.g, 8), me, chosen = team(st);
    var seen = (watch ? watch.uids : []).map(function (uid) { return st.rows.filter(function (r) { return r.uid === uid; })[0]; }).filter(Boolean)
      .map(function (r) { return K.impress(r, grade, rnd); });
    d.lastNat = before; me = who(h, st);
    d.news = seen.map(function (w) {
      var n = K.title(w.name);
      return w.promise ? [n + ': bigger role promised' + (w.nil ? ', NIL +' + Math.round(w.nil * 100) + '%' : ''), 1, 'ROLE PROMISED!'] : w.nil ? [n + ': liked it, NIL +' + Math.round(w.nil * 100) + '%', 1, 'NIL WENT UP'] :
        w.kind === 'bad' ? [n + ' left early', -1] : [n + ' watched', 0];
    });
    if (chosen) K.decide(d, ranks(h, st).rows, chosen, S.signingDay(st, k), rnd).forEach(function (r) { d.news.unshift([r.name + ' commits to join you!', 1, 'A PLAYER JOINED YOU!']); });
    K.outreach(d, st, me, seen, {committed: chosen ? chosen.uid : null, weeks: num(k && k.crSrWeeks, 10)}, rnd);
    (report.rl27news || []).slice().reverse().forEach(function (n) { d.news.unshift(n); });
    d.big = seen.some(function (w) { return w.kind === 'big'; });
  }
  // Changing schools costs you the players who were coming with you.
  var nativeCommit = S.commit;
  S.commit = function (st, uid) {
    var was = st.committedUid, row = nativeCommit.apply(this, arguments), h = root.global && root.global.rbCareerHS;
    if (row && was != null && was !== uid && h && h.journey && h.journey.hs27) K.moved(h.journey.hs27);
    return row;
  };
  function unread(x) { var d = x && x.j && x.j.hs27; return d ? Object.keys(d.mail).filter(function (u) { return d.mail[u].unread && !d.mail[u].off; }).length : 0; }

  // ---- The panel beside the schools (senior season page, 350,80 121x145) --------------------------
  function panel(h, st, lines, line, paged) {
    var d = ensure(h, st), m = ranks(h, st).me, t = T, out = '', y = 84;
    out += t(m.stars + ' STAR ' + m.pos, 354, y, 113, 13, 8, gold, 'center') + t('#' + m.nat + ' IN THE NATION', 354, y + 13, 113, 12, 7, '#fff', 'center');
    var watch = st.watch && st.watch.week === st.week + 1 ? st.watch.uids : [];
    if (lines) { // the week that was
      out += lines.slice(0, 2).map(function (l, i) { return line(356, 111 + i * 12, 108, l, 'sr-s sr-c', 'text-align:center'); }).join('');
      if (d.news[0]) out += t(d.news[0][2] || d.news[0][0], 354, 135, 113, 11, 7, d.news[0][1] > 0 ? green : d.news[0][1] < 0 ? red : muted, 'center');
    } else out += t(st.rows.filter(function (r) { return r.offer; }).length + ' OFFERS', 354, 112, 113, 12, 8, green, 'center') + t('VISITS LEFT ' + st.visitsLeft, 354, 125, 113, 11, 7, muted, 'center');
    if (watch.length) {
      out += t('AT YOUR NEXT GAME', 354, paged ? 146 : 149, 113, 10, 7, gold, 'center');
      watch.forEach(function (uid, i) { out += ui.logo(uid, 410.5 - watch.length * 13 + i * 26, paged ? 156 : 160, 20); });
    }
    var n = unread({j: h.journey || {}});
    out += root.RBC27UI.button('RECRUITING' + (n ? ' ' + n : ''), {cls: n || d.big ? 'rbc-ui-pick' : '', attrs: {'data-act': 'hsHub', style: root.RBC27UI.at(354, paged ? 177 : 187, 113, paged ? 16 : 30) + ';font-size:' + root.RBC27UI.gp(8)}});
    return out;
  }

  // ---- Pages ------------------------------------------------------------------------------------------
  function page(id, title, draw) {
    H.page(id, function (x) {
      var st = board();
      if (!x || !x.setup || !st) return {title: title, extra: B(60, 80, 360, 60) + ui.para('This belongs to your senior year of high school.', 78, 98, 326, 2, 8)};
      return Object.assign({title: title}, draw(x, x.s, st, ensure(x.s, st)));
    });
  }
  function nav(id) { return function () { H.open(id); }; }
  function hub() { return H.button('RECRUITING', 366, 237, 104, 28, nav('hsHub'), 'j-tab'); }
  function pager(f, key, pages) {
    f[key] = Math.max(0, Math.min(pages - 1, f[key] || 0));
    var go = function (n) { return function () { f[key] = (f[key] + n + pages) % pages; H.refresh(); }; };
    return pages < 2 ? '' : H.button('<', 156, 237, 32, 28, go(-1), 'j-tab') + T((f[key] + 1) + '/' + pages, 190, 237, 56, 28, 8, gold, 'center') + H.button('>', 248, 237, 32, 28, go(1), 'j-tab');
  }
  function face(x, p, l, y, n) { return ui.person ? ui.person(x, {name: p.name, pos: p.pos === 'LB' ? 'OLB' : p.pos}, l, y, n) : ''; }
  function stars(n, l, y, size) { return T('★★★★★'.slice(0, n), l, y, 60, size + 4, size, gold); }
  function moved(now, was) { return was == null || was === now ? '' : now < was ? '▲' + (was - now) : '▼' + (now - was); }

  page('hsHub', 'RECRUITING', function (x, h, st, d) {
    var m = ranks(h, st).me, chosen = team(st), mv = moved(m.nat, d.lastNat), out = '';
    out += B(8, 34, 150, 196) + ui.portrait(x, 14, 40, 50) + T(m.pos, 70, 40, 84, 14, 9, gold) + stars(m.stars, 70, 55, 9) + T(m.score.toFixed(2), 70, 71, 84, 17, 11, '#fff') +
      [['NATIONAL', m.nat], [m.pos, m.posRank], [m.state || 'STATE', m.stateRank]].map(function (r, i) { return B(14, 98 + i * 26, 138, 23, 'rgba(0,0,0,.24)') + T(r[0], 20, 98 + i * 26, 70, 23, 8, muted) + T('#' + r[1], 84, 98 + i * 26, 62, 23, 11, '#fff', 'right'); }).join('') +
      T(mv ? mv + ' THIS WEEK' : 'NO CHANGE THIS WEEK', 14, 178, 138, 13, 8, mv[0] === '▲' ? green : mv ? red : muted, 'center') +
      T(chosen ? 'COMMITTED' : 'UNCOMMITTED', 14, 194, 138, 12, 7, chosen ? green : muted, 'center') + (chosen ? ui.logo(chosen.uid, 20, 207, 19) + T(chosen.name, 42, 208, 110, 17, 8, gold) : '');
    // Who is coming, and what it is worth.
    var watch = st.watch && st.watch.week === st.week + 1 ? st.watch.uids : [];
    out += B(163, 34, 309, 62) + T(watch.length ? 'COACHES AT YOUR NEXT GAME' : 'SIGNING DAY', 171, 37, 292, 14, 8, gold);
    watch.forEach(function (uid, i) {
      var r = (st.pool || []).concat(st.rows).filter(function (s) { return s.uid === uid; })[0];
      out += ui.logo(uid, 171 + i * 100, 53, 24) + T(r ? r.name : '', 198 + i * 100, 56, 70, 18, 7);
    });
    if (watch.length) out += T('Play big: more NIL and maybe a promised role.', 171, 80, 292, 12, 7, muted);
    var war = root.RL27Bidding ? root.RL27Bidding.button(x, 163, 99, 309, 45) : '';
    out += war || B(163, 99, 309, 45) + T('LAST GAME', 171, 101, 200, 12, 7, gold);
    if (war) ; else if (d.news.length) d.news.slice(0, 2).forEach(function (n, i) { out += T(n[0], 171, 114 + i * 14, 292, 13, 8, n[1] > 0 ? green : n[1] < 0 ? red : '#fff'); });
    else out += T('Nobody has watched you yet.', 171, 116, 292, 13, 8, muted);
    var n = unread(x), got = chosen ? coming(h, st, d, chosen) : 0;
    [['RANKINGS', 'WHERE EVERYBODY STANDS', 'hsRanks', 0], ['COACH TEXTS', n ? n + ' WAITING ON YOU' : 'TALK TO SCHOOLS', 'hsMail', n], ['CAMPS', d.camps.left + ' LEFT', 'hsCamps', 0],
      ['RECRUIT PLAYERS', chosen ? got + ' COMING WITH YOU' : 'COMMIT FIRST', 'hsPeers', 0]].forEach(function (b, i) {
      var l = 163 + (i % 2) * 156, y = 148 + Math.floor(i / 2) * 42;
      out += H.button(ui.cell(T(b[0], 8, 4, 136, 16, 9, '#fff') + T(b[1], 8, 21, 136, 13, 7, b[3] ? '#fff' : muted) + (b[3] ? B(132, 5, 15, 12, '#e0485e') + T(b[3], 132, 5, 15, 12, 7, '#fff', 'center') : '')),
        l, y, 153, 39, nav(b[2]), b[3] ? 'rbc-ui-pick' : 'j-tab', true, {'aria-label': b[0]});
    });
    var foot = [root.RL27Rival && ['RIVAL', nav('rival')], root.RL27Season && ['TEAM RANKS', nav('hsTeams')], root.RL27Season && ['PLAYOFFS', nav('hsBracket')], root.RL27OT7Page && ['OT7', function () { root.RL27OT7Page.open(h); }], root.RL27OwnPlay && root.RL27OwnPlay.show(x) && ['MY PLAY', nav('ownPlay')], root.RL27AllStar && root.RL27AllStar.more(h, st) && ['UA NEXT', function () { root.RL27AllStar.open(); }], root.RL27Story && ['MY STORY', nav('story27')]].filter(Boolean), chars = foot.reduce(function (n, b) { return n + b[0].length + 3; }, 0), left = 156;
    return {extra: out, footer: foot.map(function (b, i) { var w = 316 * (b[0].length + 3) / chars, l = left; left += w; return H.button(b[0], l, 237, w - 4, 28, b[1], 'j-tab'); }).join('')};
  });

  // ---- RANKINGS -----------------------------------------------------------------------------------------
  var TABS = [['NATIONAL', 'nat'], ['POSITION', 'pos'], ['STATE', 'state'], ['TEAMMATES', 'mate'], ['RIVALS', 'rival']];
  function rankRow(x, r, y, place, d, st) {
    var mine = r.id === 'me', to = K.pledge(r, d, st.week);
    return B(8, y, 464, 24, mine ? '#225046' : 'var(--j-pane,#281e3c)') + T(place, 12, y, 38, 24, 9, mine ? gold : '#fff', 'center') + T(r.name, 54, y + 2, 146, 13, 8, mine ? gold : '#fff') + T(r.school, 54, y + 13, 146, 10, 6, muted) +
      T(r.pos, 204, y, 26, 24, 8) + T(r.state, 232, y, 24, 24, 8, muted) + T('★★★★★'.slice(0, r.stars), 260, y, 58, 24, 9, gold) + T(r.score.toFixed(2), 320, y, 48, 24, 9, '#fff', 'right') +
      (to != null ? ui.logo(to, 384, y + 2, 20) + T('COMMITTED', 407, y, 62, 24, 7, green) : T('UNDECIDED', 384, y, 85, 24, 7, muted));
  }
  page('hsRanks', 'RANKINGS', function (x, h, st, d) {
    var f = H.frame(), all = ranks(h, st), me = all.me, out = '';
    f.tab = f.tab || 'nat';
    TABS.forEach(function (t, i) {
      out += H.button(t[1] === 'pos' ? me.pos + 'S' : t[1] === 'state' ? me.state || 'STATE' : t[0], 8 + i * 93, 33, 91, 22, function () { f.tab = t[1]; f.at = 0; f.found = false; H.refresh(); }, f.tab === t[1] ? 'j-selected' : 'j-tab');
    });
    var key = f.tab === 'pos' ? 'posRank' : f.tab === 'state' ? 'stateRank' : 'nat';
    var list = all.rows.filter(function (r) { return f.tab === 'nat' || f.tab === 'pos' && r.pos === me.pos || f.tab === 'state' && r.state === me.state || r.id === 'me' && (f.tab === 'mate' || f.tab === 'rival') || r.tag === f.tab; });
    list = list.slice().sort(function (a, b) { return a[key] - b[key]; });
    var per = 7, pages = Math.max(1, Math.ceil(list.length / per)), nav1 = pager(f, 'at', pages);
    list.slice(f.at * per, f.at * per + per).forEach(function (r, i) { out += rankRow(x, r, 57 + i * 25, r[key], d, st); });
    var mine = list.indexOf(me);
    return {extra: out, footer: nav1 + H.button('FIND ME', 284, 237, 78, 28, function () { f.at = Math.floor(mine / per); H.refresh(); }, 'j-tab') + hub()};
  });

  // ---- COACH TEXTS ----------------------------------------------------------------------------------------
  var open = null, asking = false, receipt = null;
  page('hsMail', 'COACH TEXTS', function (x, h, st, d) {
    var f = H.frame(), out = '';
    var list = st.rows.filter(function (r) { var t = d.mail[r.uid]; return t && t.log.length; }).sort(function (a, b) { var p = d.mail[a.uid], q = d.mail[b.uid]; return (q.unread ? 1 : 0) - (p.unread ? 1 : 0) || q.at - p.at || b.interest - a.interest; });
    if (!list.length) return {extra: B(8, 34, 464, 90) + T('NO TEXTS YET', 20, 44, 440, 18, 10, gold) + ui.para('Coaches reach out once they have seen you. Play this week, or go to a camp and get in front of one.', 20, 70, 440, 3, 8), footer: hub()};
    var per = 6, foot = pager(f, 'at', Math.ceil(list.length / per));
    list.slice(f.at * per, f.at * per + per).forEach(function (r, i) {
      var t = d.mail[r.uid], y = 34 + i * 33, last = t.log[t.log.length - 1];
      out += H.button(ui.cell(B(0, 32, 464, 1, 'var(--j-rule,#796093)') + ui.logo(r.uid, 6, 4, 24) + T(r.name, 38, 3, 150, 14, 8, t.unread ? gold : '#fff') + T((last.me ? 'You: ' : '') + last.text, 38, 17, 296, 12, 7, muted).replace(/font-size:[^;]+;/, 'font-size:' + root.RBC27UI.gp(7) + ';') +
        T(t.off ? 'CLOSED' : r.offer ? 'OFFER' : 'INTEREST ' + r.interest, 344, 3, 84, 14, 7, t.off ? muted : r.offer ? green : '#fff', 'right') + ui.bar(344, 19, 84, 5, r.interest, 100, r.offer ? green : gold) +
        (t.unread ? B(436, 10, 22, 12, '#e0485e') + T('NEW', 436, 10, 22, 12, 7, '#fff', 'center') : T('›', 442, 4, 14, 24, 11, gold, 'right'))),
        8, y, 464, 33, function () { open = r.uid; asking = false; receipt = null; d.mail[r.uid].unread = false; H.open('hsCoach'); }, 'j-quiet', true, {'aria-label': r.name});
    });
    return {extra: out, footer: foot + hub()};
  });
  function money(n) { return '$' + num(n, 0).toLocaleString('en-US'); }
  function promise(r) { return r.promise >= 2 ? 'GUARANTEED STARTER' : r.promise ? 'IN THE ROTATION' : 'NOTHING PROMISED'; }
  page('hsCoach', 'COACH TEXTS', function (x, h, st, d) {
    var r = st.rows.filter(function (q) { return q.uid === open; })[0], out = '', back = H.button('ALL TEXTS', 284, 237, 78, 28, nav('hsMail'), 'j-tab') + hub();
    if (!r) return {extra: '', footer: back};
    var t = K.thread(d, r.uid), k = knobs(st, h), chosen = team(st), free = t.said !== st.week && !t.off;
    t.unread = false;
    out += B(8, 34, 140, 197) + ui.logo(r.uid, 16, 40, 38) + T(r.name, 58, 42, 86, 16, 8, gold) + T(chosen && chosen.uid === r.uid ? 'YOUR SCHOOL' : r.offer ? 'OFFERED' : 'NO OFFER YET', 58, 59, 86, 14, 7, r.offer ? green : muted) +
      T('INTEREST', 16, 86, 80, 12, 7, muted) + T(r.interest, 96, 86, 46, 12, 8, '#fff', 'right') + ui.bar(16, 100, 126, 5, r.interest, 100, r.offer ? green : gold) +
      T('NIL A WEEK', 16, 112, 126, 11, 7, muted) + T(money(S.nil(r, st, k)), 16, 123, 80, 16, 10, '#fff') + (r.nilUp ? T('+' + Math.round(r.nilUp * 100) + '%', 98, 123, 44, 16, 8, green, 'right') : '') +
      T('YOUR ROLE', 16, 146, 126, 11, 7, muted) + T(promise(r), 16, 158, 126, 14, 8, r.promise ? green : '#fff') +
      T(watching(st, r.uid) ? 'AT YOUR NEXT GAME' : '', 16, 180, 126, 13, 7, gold) + T(receipt || '', 12, 204, 132, 16, 8, /-/.test(receipt || '') ? red : green, 'center');
    out += ui.phone(153, 34, 319, 197, K.title(r.name).toUpperCase(), 'WEEK ' + (st.week + 1));
    t.log.slice(-2).forEach(function (e, i) { out += ui.bubble(e.text, e.me ? 189 : 160, 51 + i * 48, 276, 44, !!e.me, undefined, 7); });
    if (asking) {
      var mates = ranks(h, st).rows.filter(function (m) { return m.tag === 'mate'; });
      mates.slice(0, 5).forEach(function (m, i) {
        var has = d.mates[m.id] && d.mates[m.id].offers.indexOf(r.uid) >= 0;
        out += H.button(m.pos + ' ' + m.name + '  ' + m.stars + '★' + (has ? '  OFFERED' : ''), 160 + (i % 2) * 153, 151 + Math.floor(i / 2) * 26, 150, 24, has || !free ? null : function () {
          var o = K.vouch(d, st, r.uid, m, !!chosen && chosen.uid === r.uid, rnd); asking = false; receipt = o ? o.ok ? 'HE GOT THE OFFER!' : 'NOT YET' : null; H.refresh();
        }, 'j-primary');
      });
      out += H.button('NEVER MIND', 313, 203, 150, 24, function () { asking = false; H.refresh(); }, 'j-tab');
    } else if (t.off) out += T('You told them no.', 160, 170, 305, 16, 8, muted, 'center');
    else {
      K.ASKS.forEach(function (a, i) {
        out += H.button(a.label, 160 + (i % 2) * 153, 151 + Math.floor(i / 2) * 26, 150, 24, free ? function () {
          var o = K.answer(d, st, r.uid, a.id, rnd);
          receipt = !o ? null : o.promise ? 'ROLE PROMISED' : o.nil ? 'NIL +' + Math.round(o.nil * 100) + '%' : 'INTEREST ' + (o.interest > 0 ? '+' : '') + o.interest;
          H.refresh();
        } : null, 'j-primary');
      });
      out += H.button(free ? 'OFFER MY TEAMMATE' : 'HE WILL TEXT BACK NEXT WEEK', 160, 203, 303, 24, free ? function () { asking = true; receipt = null; H.refresh(); } : null, 'rbc-ui-pick');
    }
    return {extra: out, footer: back};
  });

  // ---- RECRUIT PLAYERS ----------------------------------------------------------------------------------------
  function mineTo(d, r, chosen) { return K.going(r, d, chosen.uid); }
  function coming(h, st, d, chosen) { return ranks(h, st).rows.filter(function (r) { return r.id !== 'me' && K.going(r, d, chosen.uid); }).length; }
  page('hsPeers', 'RECRUIT PLAYERS', function (x, h, st, d) {
    var chosen = team(st), f = H.frame(), out = '';
    if (!chosen) return {extra: B(8, 34, 464, 110) + T('BUILD YOUR CLASS', 20, 44, 440, 18, 10, gold) + ui.para('Commit to a school first. Then you can talk ranked players and your own teammates into coming with you. The real class of 2027 can be flipped too. They will be on your college team.', 20, 70, 440, 4, 8), footer: hub()};
    var real = ensure(h, st).real === 2027; f.tab = f.tab || (real ? 'real' : 'top');
    var all = ranks(h, st).rows.filter(function (r) { return r.id !== 'me'; });
    var sets = {real: all.filter(function (r) { return r.p.real != null; }).sort(function (a, b) { return a.p.rank - b.p.rank; }), top: all.filter(function (r) { return K.pledge(r, d, st.week) == null; }), near: all.filter(function (r) { return r.state === chosen.state && K.pledge(r, d, st.week) == null; }),
      mate: all.filter(function (r) { return r.tag === 'mate'; }), mine: all.filter(function (r) { return d.peers[r.id] || K.going(r, d, chosen.uid); }).sort(function (a, b) { return (mineTo(d, b, chosen) ? 1000 : 0) + (d.peers[b.id] ? d.peers[b.id].i : 0) - (mineTo(d, a, chosen) ? 1000 : 0) - (d.peers[a.id] ? d.peers[a.id].i : 0); })};
    var tabs = (real ? [['CLASS OF 27', 'real'], ['UNDECIDED', 'top']] : [['TOP UNDECIDED', 'top']]).concat([['NEAR CAMPUS', 'near'], ['TEAMMATES', 'mate'], ['MY LIST', 'mine']]), tw = 464 / tabs.length;
    tabs.forEach(function (t, i) {
      out += H.button(t[0], 8 + i * tw, 33, tw - 2, 22, function () { f.tab = t[1]; f.at = 0; H.refresh(); }, f.tab === t[1] ? 'j-selected' : 'j-tab');
    });
    var list = sets[f.tab], per = 5, foot = pager(f, 'at', Math.max(1, Math.ceil(list.length / per)));
    if (!list.length) out += T(f.tab === 'mine' ? 'You have not talked to anybody yet.' : 'Nobody left here.', 20, 110, 440, 18, 8, muted, 'center');
    list.slice(f.at * per, f.at * per + per).forEach(function (r, i) {
      var q = d.peers[r.id], y = 58 + i * 35, yes = mineTo(d, r, chosen), flip = !yes && K.flips(r, d, chosen.uid), other = !yes && !flip && K.pledge(r, d, st.week) != null, level = q ? q.i : null;
      out += H.button(ui.cell(B(0, 34, 464, 1, 'var(--j-rule,#796093)') + face(x, r, 4, 3, 28) + T('#' + r.nat + ' ' + r.name, 38, 3, 180, 14, 8, yes ? green : '#fff') + T(r.pos + '  ' + r.school + ', ' + r.state, 38, 18, 180, 12, 7, muted) +
        T('★★★★★'.slice(0, r.stars), 224, 3, 60, 28, 9, gold) + (yes ? ui.logo(chosen.uid, 296, 5, 23) + T('COMING WITH YOU', 324, 3, 116, 28, 8, green) :
          other ? ui.logo(K.pledge(r, d, st.week), 296, 5, 23) + T('PICKED ANOTHER SCHOOL', 324, 3, 116, 28, 7, muted) :
            (flip && r.p.week <= st.week ? ui.logo(r.p.uid, 270, 5, 23) : '') + T(level == null ? (flip && r.p.week <= st.week ? 'FLIP HIM' : 'NOT TALKED YET') : 'INTEREST ' + level, 296, 3, 130, level == null && flip ? 28 : 13, 7, level == null ? flip ? gold : muted : '#fff') + (level == null ? '' : ui.bar(296, 19, 130, 5, level, 100, level >= K.K.joinAt ? green : gold))) + T('›', 442, 4, 14, 24, 11, gold, 'right')),
        8, y, 464, 35, other ? null : function () { open = r.id; asking = false; receipt = null; H.open('hsPeer'); }, 'j-quiet', true, {'aria-label': r.name});
    });
    return {extra: out, footer: foot + T(coming(h, st, d, chosen) + ' COMING', 284, 237, 78, 28, 8, green, 'center') + hub()};
  });
  page('hsPeer', 'RECRUIT PLAYERS', function (x, h, st, d) {
    var chosen = team(st), r = ranks(h, st).rows.filter(function (q) { return q.id === open; })[0], back = H.button('ALL PLAYERS', 284, 237, 78, 28, nav('hsPeers'), 'j-tab') + hub(), out = '';
    if (!chosen || !r) return {extra: '', footer: back};
    var q = K.peer(d, r, chosen, st.week), yes = K.going(r, d, chosen.uid), wants = K.ANGLES.filter(function (a) { return a.id === r.p.wants; })[0], ok = K.wanted(d, r, chosen), me = who(h, st);
    out += B(8, 34, 140, 197) + face(x, r, 14, 40, 42) + T(r.pos, 62, 42, 80, 13, 8, gold) + T('★★★★★'.slice(0, r.stars), 62, 56, 80, 13, 9, gold) + T('#' + r.nat + ' NATION', 62, 71, 82, 12, 7) +
      T(r.school + ', ' + r.state, 14, 89, 130, 12, 7, muted) + T('INTEREST IN', 16, 108, 70, 12, 7, muted) + ui.logo(chosen.uid, 122, 103, 20) + ui.bar(16, 125, 126, 6, q.i, 100, q.i >= K.K.joinAt ? green : gold) + T(q.i + '/100', 16, 134, 126, 13, 8, '#fff', 'center') +
      T('CARES ABOUT', 16, 153, 126, 11, 7, muted) + T(q.i >= 40 || q.log.length > 3 ? wants.label : 'TALK TO FIND OUT', 16, 164, 126, 13, 8) +
      T(yes ? 'COMING WITH YOU' : !ok ? 'NEEDS AN OFFER FIRST' : q.i >= K.K.joinAt ? 'READY TO COMMIT' : '', 14, 184, 130, 14, 8, ok ? green : red, 'center') + T(receipt || '', 14, 206, 130, 14, 8, green, 'center');
    out += ui.phone(153, 34, 319, 197, r.name.toUpperCase(), '');
    if (!q.log.length) out += T('Say something to ' + r.name.split(' ')[0] + '.', 160, 90, 305, 16, 8, muted, 'center');
    q.log.slice(-3).forEach(function (e, i) { out += ui.bubble(e.text, e.me ? 199 : 160, 51 + i * 32, 266, 29, !!e.me, undefined, 7); });
    var said = function (o) { if (o) receipt = 'INTEREST +' + o.gain + (o.hit ? '!' : ''); H.refresh(); };
    if (yes) out += T('He is on your college team when you sign.', 160, 170, 305, 16, 8, green, 'center');
    else if (!ok) out += T(r.tag === 'mate' ? 'Text the ' + K.title(chosen.name) + ' coach: OFFER MY TEAMMATE.' : 'Your school is not after him.', 160, 165, 305, 16, 8, gold, 'center');
    else if (asking) K.ANGLES.forEach(function (a, i) {
      out += H.button(a.label, 160 + (i % 2) * 153, 155 + Math.floor(i / 2) * 34, 150, 31, function () { if (!H.spend(K.K.pitchCost)) return; asking = false; said(K.pitch(d, r, chosen, a.id, me, st.week, rnd)); }, 'j-primary');
    });
    else out += H.button(q.text === st.week ? 'TEXTED THIS WEEK' : 'TEXT HIM (FREE)', 160, 155, 150, 31, q.text === st.week ? null : function () { said(K.chat(d, r, chosen, st.week, rnd)); }, 'j-primary') +
      H.button(q.hang === st.week ? 'VISITED THIS WEEK' : 'TAKE HIM TO CAMPUS (2)', 313, 155, 150, 31, q.hang === st.week ? null : function () { if (H.spend(K.K.hangCost)) said(K.hang(d, r, chosen, st.week)); }, 'j-primary') +
      H.button(q.pitch === st.week ? 'PITCHED THIS WEEK' : 'PITCH ' + K.title(chosen.name).toUpperCase() + ' (1 TIME)', 160, 190, 303, 33, q.pitch === st.week ? null : function () { asking = true; receipt = null; H.refresh(); }, 'rbc-ui-pick');
    return {extra: out, footer: back};
  });

  // ---- CAMPS ------------------------------------------------------------------------------------------------------
  var session = null;
  function style() {
    if (root.document.getElementById('rl27-hs-style')) return;
    var s = root.document.createElement('style'); s.id = 'rl27-hs-style';
    s.textContent = '@keyframes rl27-drill{from{transform:translateX(0)}to{transform:translateX(var(--run))}}';
    root.document.head.appendChild(s);
  }
  page('hsCamps', 'COLLEGE CAMPS', function (x, h, st, d) {
    var f = H.frame(), out = '', can = K.campOpen(d, st.week), over = S.signingDay(st, knobs(st, h));
    out += T(over ? 'Camp season is over.' : d.camps.left + ' camps left. One a week, 3 time blocks. Show out and the offer gets closer.', 12, 32, 456, 14, 8, muted);
    f.tab = f.tab || (st.rows.length ? 'board' : 'fit');
    var known = {}; st.rows.forEach(function (r) { known[r.uid] = r; });
    [['ON MY BOARD', 'board'], ['MY LEVEL', 'fit'], ['DREAM SCHOOLS', 'dream'], ['CLOSE TO HOME', 'near']].forEach(function (t, i) {
      out += H.button(t[0], 8 + i * 116, 48, 114, 21, function () { f.tab = t[1]; f.at = 0; H.refresh(); }, f.tab === t[1] ? 'j-selected' : 'j-tab');
    });
    var home = h.school && h.school.stateCode, pool = (st.pool || []).slice(), list;
    if (f.tab === 'board') list = st.rows.slice().sort(function (a, b) { return (a.offer ? 1 : 0) - (b.offer ? 1 : 0) || b.interest - a.interest; });
    else if (f.tab === 'dream') list = pool.filter(function (s) { return s.stars > st.stars + 0.4; }).sort(function (a, b) { return b.stars - a.stars; });
    else if (f.tab === 'near') list = pool.filter(function (s) { return s.state === home; }).sort(function (a, b) { return b.stars - a.stars; });
    else list = pool.filter(function (s) { return Math.abs(s.stars - st.stars) <= 0.75; }).sort(function (a, b) { return b.stars - a.stars; });
    var per = 5, foot = pager(f, 'at', Math.max(1, Math.ceil(list.length / per)));
    if (!list.length) out += T('No schools here yet.', 20, 120, 440, 18, 8, muted, 'center');
    list.slice(f.at * per, f.at * per + per).forEach(function (s, i) {
      var r = known[s.uid], y = 72 + i * 32, been = d.camps.list.filter(function (c) { return c.uid === s.uid; })[0];
      out += B(8, y, 464, 30) + ui.logo(s.uid, 13, y + 3, 24) + T(s.name, 42, y + 2, 140, 14, 8) + T('★★★★★'.slice(0, Math.max(1, Math.round(s.stars))) + '  ' + (s.state || ''), 42, y + 16, 140, 12, 8, gold) +
        (r ? T(r.offer ? 'OFFERED' : 'INTEREST ' + r.interest, 190, y + 3, 100, 13, 7, r.offer ? green : '#fff') + ui.bar(190, y + 19, 100, 5, r.interest, 100, r.offer ? green : gold) : T('THEY DO NOT KNOW YOU YET', 190, y, 130, 30, 7, muted)) +
        (been ? T('CAMP ' + been.score, 326, y, 60, 30, 8, been.score >= 70 ? green : muted, 'center') : '') +
        H.button('GO TO CAMP', 390, y + 3, 78, 24, can && !over ? function () {
          if (!H.spend(K.K.campCost)) return;
          var row = r; if (!row) { row = S.rowFor(s, st.stars, rnd); st.rows.push(row); }
          session = {uid: s.uid, scores: [], started: 0, week: st.week}; H.open('hsDrill');
        } : null, 'j-primary');
    });
    return {extra: out, footer: foot + hub()};
  });
  page('hsDrill', 'COLLEGE CAMP', function (x, h, st, d) {
    var q = session, row = q && st.rows.filter(function (r) { return r.uid === q.uid; })[0], out = '', leave = H.button('CAMPS', 284, 237, 78, 28, nav('hsCamps'), 'j-tab') + hub();
    if (!row) return {extra: T('Pick a camp first.', 20, 110, 440, 20, 8, muted, 'center'), footer: leave};
    style();
    var names = K.drills(st.position || 'WR'), n = q.scores.length;
    out += B(8, 34, 464, 40) + ui.logo(row.uid, 14, 38, 32) + T(row.name + ' CAMP', 54, 38, 250, 16, 10, gold) + T('Stop the marker in the green.', 54, 55, 250, 14, 8, muted);
    names.forEach(function (name, i) { out += B(8 + i * 156, 78, 152, 40, i === n ? '#4a3a68' : 'var(--j-pane,#281e3c)') + T(name, 12 + i * 156, 81, 144, 15, 8, i === n ? gold : '#fff', 'center') + T(q.scores[i] == null ? '--' : q.scores[i], 12 + i * 156, 97, 144, 18, 11, q.scores[i] >= 80 ? green : '#fff', 'center'); });
    if (q.done) {
      var r = q.done, up = r.now - r.was;
      out += B(8, 124, 464, 106) + T('CAMP GRADE ' + r.score, 20, 131, 440, 20, 12, r.score >= 80 ? green : gold, 'center') + T('INTEREST ' + r.was + ' > ' + r.now + (up ? '  (' + (up > 0 ? '+' : '') + up + ')' : ''), 20, 155, 440, 16, 9, up >= 0 ? green : red, 'center') +
        T(r.offer ? K.title(row.name) + ' OFFERED YOU ON THE SPOT!' : row.offer ? 'THE OFFER STANDS' : r.score >= 80 ? 'THE COACHES WROTE YOUR NAME DOWN' : 'THEY WILL KEEP AN EYE ON YOU', 20, 175, 440, 16, 9, r.offer ? green : '#fff', 'center') +
        (r.nil ? T('NIL +10%', 20, 194, 440, 14, 8, green, 'center') : '');
      return {extra: out, footer: leave, back: nav('hsCamps')};
    }
    // One bar at a time. The marker is drawn by CSS and timed here, from the same start.
    q.started = root.performance.now();
    var U = root.RBC27UI;
    out += B(8, 124, 464, 106) + B(40, 142, 400, 26, '#160e28') + B(162, 142, 156, 26, '#6b5a1e') + B(204, 142, 72, 26, '#2f7f57') + B(228, 142, 24, 26, '#7ce0b5') +
      '<div style="' + U.at(37, 136, 6, 38) + ';background:#fff;pointer-events:none;--run:' + U.gp(400) + ';animation:rl27-drill ' + K.LAP[n] + 'ms linear infinite alternate"></div>' +
      H.button('STOP', 170, 184, 140, 38, function () {
        q.scores.push(K.drill(root.performance.now() - q.started, n));
        if (q.scores.length === 3) q.done = K.camp(d, st, row, q.scores, knobs(st, h), S.offers);
        H.refresh();
      }, 'rbc-ui-pick');
    // Walking out counts: the drills you skipped score nothing.
    return {extra: out, footer: '', back: function () { while (q.scores.length < 3) q.scores.push(5); q.done = K.camp(d, st, row, q.scores, knobs(st, h), S.offers); H.refresh(); }};
  });

  // ---- In the stands ------------------------------------------------------------------------------------------------
  // During a high school game: the logos of the schools watching, up in the corner. No words.
  var stand = null;
  function stands() {
    var h = root.global && root.global.rbCareerHS, st = board(), on = false;
    try { on = !!(h && st && h.stage === 'game' && C.fullAllowed() && R().controller() && st.watch && st.watch.week === st.week + 1 && st.watch.uids.length); } catch (_) {}
    if (!on) { if (stand) { stand.remove(); stand = null; } return; }
    var canvas = root.document.getElementById('canvas'), r = canvas && canvas.getBoundingClientRect(), cards = root.RBC27TeamCards;
    if (!r || !r.width || !cards || !cards.logoUrl) return;
    var key = st.watch.uids.join(), u = r.width / 480;
    if (!stand || stand.dataset.key !== key) {
      if (stand) stand.remove();
      stand = root.document.createElement('div'); stand.id = 'rl27-stands'; stand.dataset.key = key; stand.setAttribute('aria-label', 'Schools watching');
      stand.innerHTML = '<svg viewBox="0 0 24 14" aria-hidden="true"><path d="M1 7Q12-5 23 7Q12 19 1 7Z" fill="#fff" stroke="#111" stroke-width="1.5"/><circle cx="12" cy="7" r="4" fill="#111"/></svg>' +
        st.watch.uids.map(function (uid) { var url = cards.logoUrl(uid); return url ? '<img alt="" src="' + root.RBC27UI.esc(url) + '">' : ''; }).join('');
      root.document.body.appendChild(stand);
    }
    stand.style.cssText = 'position:fixed;pointer-events:none;z-index:60;display:flex;align-items:center;gap:' + 3 * u + 'px;left:' + (r.left + 5 * u) + 'px;top:' + (r.top + 2 * u) + 'px;opacity:.92';
    Array.prototype.forEach.call(stand.children, function (e, i) { e.style.height = (i ? 14 : 8) * u + 'px'; e.style.width = (i ? 14 : 13) * u + 'px'; if (i) e.style.objectFit = 'contain'; });
  }
  function R() { return root.RBC27; }

  // ---- Signing Day and after -------------------------------------------------------------------------------------------
  // Last call before the season is packed up: who really came along.
  function seal(h, st) {
    var d = h.journey && h.journey.hs27, chosen = team(st);
    if (!d || !chosen || d.join) return;
    var rows = ranks(h, st).rows;
    K.decide(d, rows, chosen, true, rnd);
    if (d.real === 2027 && root.RL27Class27) d.class27 = K.send(rows, d, chosen.uid); // the real ones sign too
    d.join = K.joined(d, chosen.uid).filter(function (id) { return !d.class27 || !rows.some(function (q) { return q.id === id && q.p && q.p.real != null; }); }).map(function (id) { var r = rows.filter(function (q) { return q.id === id; })[0]; return r && {name: r.name, pos: r.pos, stars: r.stars, school: r.school, nat: r.nat}; }).filter(Boolean);
    d.done = {nat: ranks(h, st).me.nat, stars: ranks(h, st).me.stars};
    d.peers27 = {}; rows.forEach(function (r) { if (r.p && d.peers && d.peers[r.id] && d.peers[r.id].uid === chosen.uid) d.peers27[r.name] = 1; });
    d.mail = {}; d.peers = {}; // the college save does not need the texts
  }
  // They report with you: each takes the place of the weakest backup at his position.
  function arrive(m, d) {
    var list = m.gmlroster, landed = [], taken = {};
    d.join.forEach(function (r) {
      var pos = r.pos === 'LB' ? 'OLB' : r.pos, same = [], i, p;
      for (i = 0; i < root.ds_list_size(list); i++) {
        p = root.ds_list_find_value(list, i);
        if (!C.exists(p) || p === C.player(m) || C.get(p, 'rb_career') != null || taken[p]) continue;
        var role = String(C.get(p, 'rb_depth_pos') || '');
        if (role === pos || r.pos === 'LB' && role === 'MLB') same.push(p);
      }
      if (!same.length) return;
      var power = function (q) { return ['skill', 'speed', 'strength', 'stamina'].reduce(function (a, k) { return a + num(C.get(q, k), 0); }, 0); };
      same.sort(function (a, b) { return power(a) - power(b); });
      p = same[0]; taken[p] = 1;
      var name = r.name.split(' ');
      C.set(p, 'fname', name[0]); C.set(p, 'lname', name.slice(1).join(' '));
      C.set(p, 'rb_facescan_id', ''); C.set(p, 'rb_year1_real_roster', 0); C.set(p, 'rb_reserve', 0); C.set(p, 'rb_recruit_gem', '');
      C.set(p, 'age', 18); C.set(p, 'contract', C.knob('crEligibility')); C.set(p, 'signed_year', m.gmlyear); C.set(p, 'condition', 100); C.set(p, 'attitude', 85); C.set(p, 'xp', 0); C.set(p, 'xp_level', 1);
      C.set(p, 'rb_stat_band_v2', 0);
      if (typeof root.rb_nil_set_recruit_ability === 'function') root.rb_nil_set_recruit_ability(p, r.stars);
      landed.push(r);
    });
    return landed;
  }
  // The real class of 2027 at your school: added to the roster, nobody loses his spot.
  function signees(m, d) {
    var landed = [], C27 = root.RL27Class27;
    (d.class27 || []).filter(function (r) { return r.mine; }).forEach(function (r) {
      if (root.ds_list_size(m.gmlroster) >= 40) return;
      var row = C27.row(r), pos = row[4], native = {QB: 1, RB: 2, TE: 3, WR: 4}, like = null, i, p;
      for (i = 0; i < root.ds_list_size(m.gmlroster); i++) { p = root.ds_list_find_value(m.gmlroster, i); if (C.exists(p) && String(C.get(p, 'rb_depth_pos') || '') === pos) { like = Number(C.get(p, 'position')); break; } }
      if (!(like > 0)) like = native[pos]; if (!(like > 0)) return;
      p = root.gml_Script_s_create_player(m, m, like, 18, 1, 8); if (!C.exists(p)) return;
      C.set(p, 'fname', row[1]); C.set(p, 'lname', row[2]); C.set(p, 'position', like); C.set(p, 'rb_depth_pos', pos); C.set(p, 'age', 18); C.set(p, 'teamid', m.gmlmyteam_id); C.set(p, 'signed_year', m.gmlyear);
      C.set(p, 'contract', C.knob('crEligibility')); C.set(p, 'condition', 100); C.set(p, 'attitude', 85); C.set(p, 'rc_cost', 0); C.set(p, 'rb_reserve', 0); C.set(p, 'rb_facescan_id', ''); C.set(p, 'rb_dynasty_id', 'class27-' + r.rank); C.set(p, 'rl27_class', 2027);
      try { root.gml_Script_s_college_correct_new_player(m, m, p); } catch (_) {}
      if (typeof root.rb_nil_set_recruit_ability === 'function') root.rb_nil_set_recruit_ability(p, r.stars);
      ['skill', 'strength', 'speed', 'stamina'].forEach(function (k, n) { C.set(p, k, Number(row[5 + n])); C.set(p, 'max_' + k, Number(row[9 + n])); });
      if (row[13] !== '') C.set(p, 'skin', Number(row[13]));
      root.ds_list_add(m.gmlroster, p); landed.push({name: r.name, pos: r.pos, stars: r.stars, nat: r.nat, school: r.school, own: !(d.peers27 || {})[r.name]});
    });
    d.class27 = (d.class27 || []).filter(function (r) { return !r.mine; });
    return landed;
  }
  // The rest report to their own schools, a few a second so the game never stops for it.
  function away(m, d, s) {
    var uid = d.class27[0].uid, mine = d.class27.filter(function (r) { return r.uid === uid; }), t = root.gml_Script_s_get_team_by_id && root.gml_Script_s_get_team_by_id(m, m, uid);
    d.class27 = d.class27.filter(function (r) { return r.uid !== uid; });
    if (C.exists(t) && root.rl27SignClass && uid !== Number(m.gmlmyteam_id)) root.rl27SignClass(m, t, num(m.gmlyear, 1), mine.map(function (r) { return root.RL27Class27.row(r, String(C.get(t, 'name') || '')); }));
    if (!d.class27.length) { C.save(s, m); try { root.gml_Script_s_savegame(m, m); } catch (_) {} }
  }
  function college() {
    var m = C.master();
    if (!m || root.global.rbCareerHS || !C.fullAllowed() || !C.playerSeason(m) || !C.exists(C.player(m))) return;
    var s = C.state(m), d = s && s.journey && s.journey.hs27;
    if (d && d.join && d.arrived && d.class27 && d.class27.length) { away(m, d, s); return; }
    if (!d || !d.join || d.arrived || !(root.ds_list_size(m.gmlroster) > 20)) return;
    d.arrived = true;
    var landed = arrive(m, d).concat(signees(m, d));
    try { if (root.gml_Script_s_tag_backups_internal) root.gml_Script_s_tag_backups_internal(m, m, m.gmlroster); } catch (_) {}
    d.landed = landed;
    C.save(s, m);
    landed.forEach(function (r) { try { root.RBC27CareerWeek.news(m, r.stars + '-star ' + r.pos + ' ' + r.name + ' (#' + r.nat + ' in the nation) ' + (r.own ? 'is on campus. You are in the same class.' : 'is here because of you. "He told me to come. So I came."')); } catch (_) {} });
    try { root.gml_Script_s_savegame(m, m); } catch (_) {}
  }
  root.setInterval(function () {
    try { stands(); } catch (e) { C.warn('hs stands', e); }
    try { college(); } catch (e) { C.warn('hs arrive', e); }
  }, 1000);

  root.RL27Hs = {panel: panel, watching: watching, unread: unread, seal: seal, ranks: ranks, ensure: ensure, book: book};
})(typeof window !== 'undefined' ? window : globalThis);
