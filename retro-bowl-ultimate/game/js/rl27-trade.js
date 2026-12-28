/*
 * RL 27: request a trade in the NFL (your own player). TEAM page and phone.
 *
 * Name up to five clubs you want, or none, and ask. Your club may drag its
 * feet first. After that clubs call every week until the week 9 deadline, and
 * you choose. Every deal is a real one under the league's own trade rules:
 * the other club gives up players or picks, and both fit the cap. If it goes
 * nowhere you can ask to be released and sign with somebody yourself.
 *
 * Saved in journey.trade27. The league side: careerDeals / careerTrade /
 * careerRelease in dynasty/pro-league. Rules: rl27-trade-core.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, L = root.RBC27ProLeague, K = root.RL27TradeCore;
  if (!H || !H.ui || !C || !L || !L.careerDeals || !K || root.RL27Trade) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', rnd = Math.random, ask = '';
  function live(x) { return !!(x && x.pro && x.pro.player && x.pro.club >= 0 && !x.pro.retired && !x.j.retired && !x.preview); }
  function club(id) { return L.team(id); }
  function req(x) { return x.j.trade27 || null; }
  function late(x) { return x.pro.finished || x.pro.week > K.K.deadline; }
  function label(x) { var r = req(x); return r ? 'TRADE' + (r.offers.length && !late(x) ? ' (' + r.offers.length + ')' : ' REQUESTED') : 'REQUEST TRADE'; }
  function unread(x) { var r = req(x); return r && r.fresh && !late(x) ? r.offers.length : 0; }
  function talk(x, posts) { if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(x.s, posts); }
  function last(x) { return String(x.pro.player.name || '').split(' ').slice(1).join(' ') || 'He'; }
  function hurt(x, sign) { var d = x.s.journey.social; if (!d) return; ['rep', 'team'].forEach(function (k) { d[k] = Math.max(0, Math.min(100, d[k] + sign * K.K[k])); }); d.hc = Math.max(0, Math.min(100, d.hc + sign * K.K.coach)); }
  function calls(x, r) { // who can and will do it this week
    r.asked = x.pro.year * 100 + x.pro.week; r.offers = [];
    if (late(x) || !K.listening(r, x.pro.year, x.pro.week)) return;
    var all = []; for (var i = 0; i < 32; i++) all.push(i);
    r.offers = K.pick(L.careerDeals(x.m, all), r.wants, rnd); r.fresh = r.offers.length ? 1 : 0; r.quiet = r.offers.length ? 0 : (r.quiet || 0) + 1;
  }
  function request(x) {
    var st = L.state(), mine = (st.teams[x.pro.club] || []).slice().sort(function (a, b) { return b.ovr - a.ovr; }), rank = mine.findIndex(function (p) { return p.id === x.pro.player.id; }) + 1, d = x.s.journey.social;
    var r = x.j.trade27 = {year: x.pro.year, week: x.pro.week, club: x.pro.club, wants: picks.slice(), offers: [], stance: K.stance({rank: rank || 99, start: x.pro.player.start, trust: d ? d.hc : 50})};
    hurt(x, 1); calls(x, r);
    talk(x, [{kind: 'writer', mood: 'loss', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: 'SOURCES: ' + last(x) + ' has requested a trade from the ' + club(x.pro.club) + '.' + (r.wants.length ? ' He has a list.' : ' Anywhere will do.')},
      {kind: 'crowd', mood: 'loss', who: '@' + club(x.pro.club).replace(/[^A-Za-z0-9]/g, '') + '_section', tag: 'SEASON TICKETS', text: 'I JUST bought the ' + last(x) + ' jersey. JUST.'}]);
    H.save();
  }
  function moved(x, from, to, how) {
    x.j.left27 = {id: from, how: how === 'cut' ? 'cut' : x.j.trade27 ? 'asked' : 'trade'}; // rl27-revenge.js
    delete x.j.trade27; picks = [];
    var w = x.s.journey.wall27; if (w && w.c) w.c.school = to >= 0 ? club(to) : 'the market';
    var d = x.s.journey.social; if (d) { d.hc = 50; d.team = 45; }
    talk(x, [{kind: 'writer', mood: 'win', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: how === 'cut' ? 'The ' + club(from) + ' have released ' + last(x) + '. His phone is already ringing.' : 'TRADE: ' + last(x) + ' is headed to the ' + club(to) + '. The ' + club(from) + ' get their price.'}]
      .concat(to >= 0 ? [{kind: 'crowd', mood: 'win', who: '@' + club(to).replace(/[^A-Za-z0-9]/g, '') + '_section', tag: 'SEASON TICKETS', text: 'WELCOME TO THE ' + club(to).toUpperCase() + ', ' + last(x).toUpperCase() + '!!!'}] : []));
    H.save();
  }
  H.week('rl27trade', function (x) {
    var r = live(x) && req(x); if (!r) return;
    if (r.club !== x.pro.club) { delete x.j.trade27; return; }
    if (r.asked !== x.pro.year * 100 + x.pro.week) calls(x, r);
  });

  var picks = [];
  function side(x) {
    var q = x.pro, d = x.s.journey.social;
    return B(8, 34, 142, 197) + ui.logo(q.club, 48, 40, 60, true) + T(club(q.club), 12, 104, 134, 16, 9, gold, 'center') + T(q.player.name, 12, 124, 134, 14, 8, '#fff', 'center') + T(x.pos + '   ' + (q.rating || '') + ' OVR', 12, 138, 134, 13, 7, muted, 'center') +
      T(q.player.start ? 'STARTER' : 'BACKUP', 12, 153, 134, 14, 8, q.player.start ? green : gold, 'center') + T('WEEK', 16, 176, 60, 13, 7, muted) + T(q.finished ? 'DONE' : q.week, 76, 176, 66, 13, 8, '#fff', 'right') + T('DEADLINE', 16, 191, 70, 13, 7, muted) + T('WEEK ' + K.K.deadline, 76, 191, 66, 13, 8, late(x) ? red : '#fff', 'right') + (d ? T('COACH TRUST', 16, 206, 80, 13, 7, muted) + T(Math.round(d.hc), 96, 206, 46, 13, 8, '#fff', 'right') : '');
  }
  function tryMove(x, go, how, to) {
    var from = x.pro.club; ask = '';
    try { if (!go()) return H.toast('That deal is gone.'); } catch (e) { C.warn('trade request', e); var r = req(x); if (r) calls(x, r); H.refresh(); return H.toast(String(e && e.message || 'That deal fell through.')); }
    var y = H.context(); moved(y, from, to, how); H.home('pros');
  }
  H.page('tradeRequest', function (x) {
    if (!live(x)) return {title: 'TRADE REQUEST', extra: B(60, 80, 360, 60) + ui.para(x.pro ? 'You are not under contract with a club right now.' : 'Trade requests are for NFL players.', 78, 98, 326, 2, 8)};
    var r = req(x), out = side(x) + B(155, 34, 317, 197), foot = '';
    if (r && r.club !== x.pro.club) { delete x.j.trade27; r = null; }
    if (ask) {
      var cut = ask === 'cut', deal = !cut && r && r.offers.filter(function (o) { return o.club === ask; })[0];
      if (!cut && !deal) { ask = ''; return H.refresh() || {title: 'TRADE REQUEST', extra: out}; }
      out += T(cut ? 'ASK FOR YOUR RELEASE?' : 'GO TO THE ' + club(deal.club).toUpperCase() + '?', 165, 42, 297, 20, 12, gold);
      if (cut) out += ui.para('You become a free agent today. Up to three clubs will make offers and you sign with one. Your current contract ends.', 165, 70, 297, 5, 9);
      else out += ui.logo(deal.club, 168, 70, 60, true) + T(deal.gap >= 0 ? 'YOU WOULD START' : 'YOU WOULD COMPETE FOR A JOB', 240, 72, 226, 16, 9, deal.gap >= 0 ? green : gold) + T('THE ' + club(x.pro.club).toUpperCase() + ' GET', 240, 94, 226, 13, 7, muted) + deal.get.concat(deal.picks).slice(0, 3).map(function (v, i) { return T(v, 240, 108 + i * 15, 226, 14, 8); }).join('') + T('Your contract goes with you.', 165, 160, 297, 14, 8, muted);
      out += H.button('CANCEL', 165, 188, 120, 34, function () { ask = ''; H.refresh(); }, 'j-tab') + H.button(cut ? 'RELEASE ME' : 'ACCEPT THE TRADE', 291, 188, 172, 34, function () {
        if (cut) tryMove(x, function () { return L.careerRelease(x.m); }, 'cut', -1); else { var to = deal.club; tryMove(x, function () { return L.careerTrade(x.m, to); }, 'trade', to); }
      }, 'rbc-ui-pick');
      return {title: 'TRADE REQUEST', extra: out, back: function () { ask = ''; H.refresh(); }};
    }
    if (!r) {
      out += T(late(x) ? 'THE DEADLINE HAS PASSED' : 'WHERE DO YOU WANT TO GO?', 163, 38, 300, 17, 10, gold) + T(late(x) ? 'Trades open again in week 1 next season.' : 'Tap up to ' + K.K.wants + ' clubs, or none for anywhere.', 163, 55, 300, 13, 8, muted);
      for (var i = 0; i < 32; i++) (function (id) {
        var l = 163 + (id % 8) * 38, y = 71 + Math.floor(id / 8) * 29, on = picks.indexOf(id) >= 0, own = id === x.pro.club;
        out += H.button(ui.cell(B(0, 0, 36, 27, on ? '#2f7f57' : 'var(--j-well,#160e28)') + ui.logo(id, 6, 1, 24, true)), l, y, 36, 27, own || late(x) ? null : function () { if (on) picks = picks.filter(function (v) { return v !== id; }); else if (picks.length < K.K.wants) picks.push(id); H.refresh(); }, 'j-quiet', true, {'aria-label': club(id), 'aria-pressed': on});
      })(i);
      out += H.button('REQUEST A TRADE', 163, 192, 301, 34, late(x) ? null : function () { request(x); H.refresh(); }, 'rbc-ui-pick');
      return {title: 'TRADE REQUEST', extra: out, footer: T('Costs coach trust and a little reputation.', 156, 238, 314, 28, 8, muted, 'right')};
    }
    r.fresh = 0;
    var hears = K.listening(r, x.pro.year, x.pro.week);
    out += T(late(x) ? 'THE DEADLINE HAS PASSED' : !hears ? (r.stance === 'no' ? '"YOU ARE NOT GOING ANYWHERE."' : '"GIVE US A WEEK."') : r.offers.length ? 'CLUBS ON THE PHONE' : 'NO DEAL THIS WEEK', 163, 38, 300, 18, 11, gold);
    if (late(x)) out += ui.para('Your request stays on file. The phones open again in week 1 next season.', 163, 64, 300, 3, 9);
    else if (!hears) out += ui.para(r.stance === 'no' ? 'You are one of the best players here and the front office knows it. Keep the request in and they will have to listen by week ' + (r.week + K.wait(r.stance)) + '.' : 'The front office is asking around. Offers can come in from week ' + (r.week + K.wait(r.stance)) + '.', 163, 64, 300, 5, 9);
    else if (!r.offers.length) out += ui.para('Nobody can make the money and the price work right now. Clubs call again after the next game.', 163, 64, 300, 4, 9);
    else r.offers.forEach(function (o, i) {
      var y = 60 + i * 45;
      out += B(159, y, 309, 42, 'rgba(255,255,255,.05)') + ui.logo(o.club, 163, y + 4, 34, true) + T(club(o.club), 202, y + 3, 150, 14, 9, r.wants.indexOf(o.club) >= 0 ? gold : '#fff') + T(o.gap >= 0 ? 'YOU START' : 'YOU COMPETE', 202, y + 17, 150, 11, 7, o.gap >= 0 ? green : gold) + T('GIVES ' + o.get.concat(o.picks).join(', '), 202, y + 28, 190, 11, 6, muted) +
        H.button('LOOK', 398, y + 7, 64, 28, function () { ask = o.club; H.refresh(); }, 'j-primary');
    });
    if (r.wants.length && hears && !late(x) && r.offers.length && !r.offers.some(function (o) { return r.wants.indexOf(o.club) >= 0; })) out += T('Could not make it work this week.', 360, 205, 106, 20, 6, muted, 'right');
    if (r.wants.length) out += T('YOUR LIST', 163, 205, 60, 20, 7, muted) + r.wants.map(function (id, i) { return ui.logo(id, 226 + i * 26, 204, 22, true); }).join('');
    foot = H.button('TAKE IT BACK', 152, 238, 98, 28, function () { hurt(x, -0.5); delete x.j.trade27; talk(x, [{kind: 'fan', mood: 'good', who: '@touchdown_tina', tag: '', text: last(x).toUpperCase() + ' TOOK IT BACK. We are so back.'}]); H.save(); H.refresh(); }, 'j-tab') +
      H.button('ASK FOR RELEASE', 254, 238, 118, 28, x.pro.week <= 18 && !x.pro.finished ? function () { ask = 'cut'; H.refresh(); } : null, 'j-tab') + H.button('TEAM', 376, 238, 94, 28, function () { H.home('pros'); }, 'j-tab');
    return {title: 'TRADE REQUEST', extra: out, footer: foot};
  });
  root.RL27Trade = {live: live, label: label, unread: unread};
})(typeof window !== 'undefined' ? window : globalThis);
