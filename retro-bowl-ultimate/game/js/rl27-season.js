/*
 * RL 27 high school season: national and state team rankings, and the state
 * playoffs after the last regular game. Rules: rl27-season-core.js.
 *
 * A playoff game is one more row in h.schedule, so the season page, SIM, PLAY
 * and Signing Day (one week after the last row) need no special case.
 * Loaded before rl27-hs.js: its week wraps this one, so scouts, coach texts
 * and interest carry on through the playoffs. Full career only.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RBC27CareerSenior, K = root.RL27SeasonCore, HS = root.RBC27HighSchools, TOP = root.RL27Top300;
  if (!H || !H.ui || !C || !S || !K || !HS || !TOP || root.RL27Season) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', rnd = Math.random;
  function hs() { return root.global && root.global.rbCareerHS; }
  function board() { var R = root.RBC27CareerRecruit; return R && R.state ? R.state() : null; }

  // ---- The saved part --------------------------------------------------------------
  function book(h, st) {
    var j = h.journey || (h.journey = {}), s = j.season27;
    if (!s) {
      var base = K.strength(TOP, h.school);
      s = j.season27 = {seed: K.hash(h.school.uid + ':' + Math.random()) % 1e6, rating: base, start: base, was: null, bracket: null};
      (st && st.games || []).forEach(function (g, i) { var f = h.schedule[i]; if (f) s.rating = K.moved(s.rating, foeRating(f), g.us, g.them); });
    }
    return s;
  }
  function foeRating(f) { return f.rating || K.strength(TOP, f); }
  function wins(st) { return st.games.filter(function (g) { return g.win; }).length; }
  function regular(h) { return h.schedule.filter(function (f) { return !f.playoff; }).length; }
  var cache = {};
  function table(h, st) {
    var s = book(h, st), w = wins(st), key = [s.seed, st.week, s.rating, h.school.uid].join('|');
    if (cache.key !== key) cache = {key: key, rows: K.table(TOP, st.week, s.seed, {uid: h.school.uid, name: h.school.name, state: h.school.stateCode, rating: s.rating, w: w, l: st.games.length - w, primary: h.school.primary, secondary: h.school.secondary})};
    return cache.rows;
  }
  function mine(h, st) { return table(h, st).filter(function (r) { return r.me; })[0]; }
  function rankOf(h, st, uid) { var r = uid && table(h, st).filter(function (t) { return t.uid === uid; })[0]; return r ? r.rank : null; }

  // The schools you can meet: your class in your state. Read once, ahead of time.
  var pool = {uid: 0, rows: null, busy: false};
  function load(h) {
    var me = h.school; if (!me || pool.uid === me.uid && (pool.rows || pool.busy)) return;
    pool = {uid: me.uid, rows: null, busy: true}; var mineNow = pool;
    HS.loadState({id: me.state, code: me.stateCode, name: '', available: true}).then(function (data) {
      mineNow.rows = data.teams.filter(function (t) { return t.uid !== me.uid && HS.classGap(me.classification, t.classification) === 0; }); mineNow.busy = false;
    }).catch(function (e) { mineNow.busy = false; mineNow.uid = 0; C.warn('playoff pool', e); });
  }
  function rivals(h) { // no list (offline): the schools already on your schedule
    var rows = pool.uid === h.school.uid && pool.rows || [];
    return rows.length >= 3 ? rows : h.schedule.filter(function (f) { return !f.playoff; });
  }
  function fixture(h, b) {
    var n = K.next(b); if (!n) return null;
    var t = rivals(h).filter(function (q) { return q.uid === n.foe.uid; })[0] || h.schedule.filter(function (q) { return q.uid === n.foe.uid; })[0];
    if (!t) return null;
    return Object.assign({}, t, {regionGame: false, homeGame: n.home, playoff: n.name, short: n.short, seed: n.foe.seed, rating: n.foe.r, grade: K.grade(n.foe.r)});
  }

  // ---- The week ------------------------------------------------------------------------
  var native = S.week;
  S.week = function (st, k) {
    var h = hs(), on = false;
    try { on = !!(h && h.school && Array.isArray(h.schedule) && h.schedule.length && st.week < h.schedule.length && C.fullAllowed()); } catch (_) {}
    if (!on) return native.apply(this, arguments);
    var s = book(h, st), f = h.schedule[st.week], foe = foeRating(f), before = mine(h, st).rank;
    st.foeGap = K.gap(s.rating, foe);
    // Whether this was the last week is only known after the final whistle.
    var last = k.crSrWeeks, args = Array.prototype.slice.call(arguments); k.crSrWeeks = 99;
    try { var report = native.apply(this, args); } finally { k.crSrWeeks = last; delete st.foeGap; }
    try { after(h, st, s, f, foe, report, before); } catch (e) { C.warn('hs season', e); }
    k.crSrWeeks = h.schedule.length;
    if (S.signingDay(st, k)) { var walk = S.walkOns(st, k); if (walk.length) { report.fresh = report.fresh.concat(walk); report.walkOn = true; } }
    return report;
  };
  function after(h, st, s, f, foe, report, before) {
    var g = report.game, news = [], b = s.bracket, n = b && K.next(b);
    s.rating = K.moved(s.rating, foe, g.us, g.them);
    if (f.playoff && n) {
      K.advance(b, g.us, g.them, rnd);
      if (b.result === 'CHAMPION') { s.rating = Math.min(99.9, s.rating + 1); news.push(['STATE CHAMPIONS!', 1, 'STATE CHAMPIONS!']); }
      else if (b.result) news.push(['Season over in the ' + n.name.toLowerCase(), -1, 'SEASON OVER']);
      else push();
    } else if (!b && st.week === h.schedule.length) {
      if (K.qualifies(wins(st), st.week)) {
        b = s.bracket = K.bracket(TOP, {uid: h.school.uid, name: h.school.name, rating: s.rating, wins: wins(st), games: st.week}, rivals(h), rnd);
        if (b) push(); else s.bracket = null;
      } else { s.missed = true; news.push(['Missed the playoffs', -1, 'MISSED PLAYOFFS']); }
    }
    function push() {
      var next = fixture(h, b); if (!next) return;
      h.schedule.push(next);
      news.push([next.playoff + ' VS ' + next.name.toUpperCase(), 1, next.short + ': ' + next.name.toUpperCase()]);
    }
    s.was = before;
    var now = mine(h, st).rank;
    report.season = {rank: now, was: before, round: f.playoff || '', champion: !!(b && b.result === 'CHAMPION'), out: !!(b && b.result === 'OUT'), made: !f.playoff && !!b, missed: !!s.missed, foeRank: rankOf(h, st, f.uid), opp: f.name, next: h.schedule[st.week] ? h.schedule[st.week].name : ''};
    report.rl27news = news;
  }

  // ---- For the season page -----------------------------------------------------------------
  function live() { var h = hs(), st = board(); return h && h.school && st && C.fullAllowed() ? {h: h, st: st} : null; }
  function title(name) { var x = live(); if (!x) return name; load(x.h); var r = mine(x.h, x.st).rank; return r <= K.FIELD ? '#' + r + ' ' + name : name; }
  function week(h, i) { var f = h.schedule && h.schedule[i]; return f && f.playoff ? f : null; }

  // ---- Pages -------------------------------------------------------------------------------------
  function page(id, name, draw) {
    H.page(id, function (x) {
      var st = board();
      if (!x || !x.setup || !st || !x.s.school) return {title: name, extra: B(60, 80, 360, 60) + ui.para('This belongs to your senior year of high school.', 78, 98, 326, 2, 8)};
      load(x.s);
      return Object.assign({title: name}, draw(x, x.s, st, book(x.s, st)));
    });
  }
  function nav(id) { return function () { H.open(id); }; }
  function badge(t, l, y, size) { return B(l, y, size, size, '#' + (t.primary || '0B3069')) + B(l, y + size - 3, size, 3, '#' + (t.secondary || 'FFFFFF')) + T(HS.shortName({name: t.name}).slice(0, 3), l, y, size, size - 2, 7, '#fff', 'center'); }
  function tabs(f, list) {
    var w = 464 / list.length;
    return list.map(function (t, i) { return H.button(t[0], 8 + i * w, 33, w - 2, 22, function () { f.tab = t[1]; f.at = 0; H.refresh(); }, f.tab === t[1] ? 'j-selected' : 'j-tab'); }).join('');
  }
  page('hsTeams', 'TEAM RANKINGS', function (x, h, st, s) {
    var f = H.frame(), all = table(h, st), me = mine(h, st), code = h.school.stateCode, out = '';
    f.tab = f.tab || 'nat';
    out += tabs(f, [['NATIONAL 300', 'nat'], ['BEST IN ' + code, 'state'], ['MY SCHEDULE', 'mine']]);
    var list = f.tab === 'nat' ? all : f.tab === 'state' ? all.filter(function (r) { return r.state === code; }) :
      h.schedule.map(function (g, i) { var r = all.filter(function (q) { return q.uid === g.uid; })[0]; return {name: g.name, state: g.playoff ? g.short : 'WK ' + (i + 1), primary: g.primary, secondary: g.secondary, rank: r ? r.rank : null, game: st.games[i], rating: foeRating(g)}; });
    var per = 7, pages = Math.max(1, Math.ceil(list.length / per));
    f.at = Math.max(0, Math.min(pages - 1, f.at || 0));
    list.slice(f.at * per, f.at * per + per).forEach(function (r, i) {
      var y = 57 + i * 25, d = r.real && !r.me ? r.real - r.rank : r.me && s.was ? s.was - r.rank : 0;
      out += B(8, y, 464, 24, r.me ? '#225046' : 'var(--j-pane,#281e3c)') + T(r.rank ? '#' + r.rank : 'NR', 12, y, 44, 24, 9, r.me ? gold : r.rank ? '#fff' : muted, 'center') + badge(r, 60, y + 3, 18) +
        T(r.name, 86, y, 170, 24, 9, r.me ? gold : '#fff') + T(r.state, 262, y, 46, 24, 8, muted);
      if (f.tab === 'mine') out += r.game ? T((r.game.win ? 'W ' : 'L ') + r.game.us + '-' + r.game.them, 330, y, 130, 24, 9, r.game.win ? green : red, 'right') : T('TO PLAY', 330, y, 130, 24, 8, muted, 'right');
      else out += T(r.w + '-' + r.l, 312, y, 50, 24, 9, '#fff', 'center') + T(r.rating.toFixed(1), 364, y, 46, 24, 8, muted, 'right') + (d ? T((d > 0 ? '▲' : '▼') + Math.abs(d), 416, y, 50, 24, 8, d > 0 ? green : red, 'right') : T('-', 416, y, 50, 24, 8, muted, 'right'));
    });
    if (f.tab === 'state' && list.length < 7) out += T('Schools outside the national 300 are not listed.', 12, 57 + list.length * 25 + 6, 456, 16, 8, muted, 'center');
    var go = function (n) { return function () { f.at = (f.at + n + pages) % pages; H.refresh(); }; };
    var foot = pages > 1 ? H.button('<', 156, 237, 28, 28, go(-1), 'j-tab') + T((f.at + 1) + '/' + pages, 185, 237, 46, 28, 8, gold, 'center') + H.button('>', 232, 237, 28, 28, go(1), 'j-tab') : '';
    if (f.tab !== 'mine') foot += H.button('MY TEAM #' + me.rank, 264, 237, 102, 28, function () { f.at = Math.floor(Math.max(0, list.indexOf(me)) / per); H.refresh(); }, 'j-tab');
    return {extra: out, footer: foot + H.button('PLAYOFFS', 370, 237, 100, 28, nav('hsBracket'), 'j-tab')};
  });

  page('hsBracket', 'STATE PLAYOFFS', function (x, h, st, s) {
    var b = s.bracket, out = '', foot = H.button('TEAM RANKINGS', 346, 237, 124, 28, nav('hsTeams'), 'j-tab'), cls = h.school.stateCode + ' ' + (h.school.classification || '');
    if (!b) {
      var w = wins(st), games = regular(h), need = K.needed(games), left = games - st.week;
      out += B(8, 34, 464, 110) + T(cls + ' PLAYOFFS', 20, 42, 440, 20, 12, gold) + T(s.missed ? 'NOT THIS YEAR' : w >= need ? 'YOU ARE IN' : (need - w) + ' MORE ' + (need - w === 1 ? 'WIN' : 'WINS') + ' GETS YOU IN', 20, 66, 440, 20, 11, s.missed ? red : w >= need ? green : '#fff') +
        ui.para('Up to 16 schools from your class play one game a week after week ' + games + '. Lose and your season is over. More wins means a better seed and home games.', 20, 92, 440, 3, 8) +
        B(8, 150, 464, 60) + T('RECORD ' + w + '-' + (st.games.length - w), 20, 156, 200, 20, 11) + T(left + (left === 1 ? ' GAME LEFT' : ' GAMES LEFT'), 260, 156, 200, 20, 9, muted, 'right') + ui.bar(20, 184, 440, 8, Math.min(w, need), need, w >= need ? green : gold);
      return {extra: out, footer: foot};
    }
    var cols = b.names.length, cw = 464 / cols, n = K.next(b);
    b.names.forEach(function (name, c) {
      var count = b.size / Math.pow(2, c + 1), step = 170 / count, l = 8 + c * cw;
      out += T(name, l, 32, cw - 4, 12, 7, c === b.round && !b.result ? gold : muted, 'center');
      for (var i = 0; i < count; i++) {
        var y = 46 + step * i + step / 2 - 10, game = b.rounds[c] && b.rounds[c][i], ids = game ? [game[0], game[1]] : c === b.round && !b.result ? [b.alive[i * 2], b.alive[i * 2 + 1]] : [null, null], here = ids.some(function (q) { return q != null && b.slots[q].me; });
        out += B(l, y, cw - 5, 20, here ? '#225046' : 'var(--j-pane,#281e3c)');
        ids.forEach(function (q, k) {
          var t = q == null ? null : b.slots[q], won = game && (k ? game[3] > game[2] || game[2] === game[3] && b.rounds[c + 1] == null : game[2] > game[3]), color = !t ? muted : t.me ? gold : game && !won ? muted : '#fff';
          out += T(t ? t.seed + ' ' + t.name : '-', l + 3, y + k * 10, cw - 30, 10, 7, color) + (game ? T(game[2 + k], l + cw - 26, y + k * 10, 18, 10, 7, color, 'right') : '');
        });
      }
    });
    out += T(b.result === 'CHAMPION' ? cls + ' STATE CHAMPIONS!' : b.result ? 'STATE CHAMPION: ' + b.slots[b.alive[0]].name.toUpperCase() : 'NEXT: ' + (n.home ? 'VS ' : 'AT ') + n.foe.seed + ' ' + n.foe.name.toUpperCase(), 8, 218, 464, 15, 9, b.result === 'CHAMPION' ? green : gold, 'center');
    return {extra: out, footer: foot};
  });

  root.RL27Season = {book: book, table: table, mine: mine, rankOf: rankOf, title: title, week: week, load: load};
})(typeof window !== 'undefined' ? window : globalThis);
