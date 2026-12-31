/*
 * RL 27 MORE: every extra in one place. A tab at the bottom of every career
 * screen (and a button on the high school pages), five sections, a line under
 * each one that says what it is, and a NEW tag until you have opened it.
 *
 * Features with their own MY STORY line (RL27Story.add) show up by themselves;
 * HOME says which section they go in, anything unknown goes under HISTORY.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career; if (!H || !H.ui || !C || root.RL27Menu) return; var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', dim = '#cbc4df', mint = '#77e0b1';
  var TABS = [['week', 'GAME WEEK'], ['player', 'MY PLAYER'], ['life', 'ONLINE + LIFE'], ['modes', 'GAME MODES'], ['history', 'HISTORY']], HOME = {'FILM ROOM': 'week', PASSPORT: 'week', 'GAME DAY': 'week', 'MY HAIR': 'player', 'SIGNATURE CLEATS': 'player', 'PODCASTS AND TV': 'life', FAMILY: 'life', 'MY ROLE': 'week', 'NIGHT GAMES': 'week', 'LIFE AFTER FOOTBALL': 'life'}, FRESH = ['RIVALS', 'MY RECORD', 'TWO-WAY', '1-ON-1', 'LEGEND GAME', 'MASCOT GAME', 'AWARD RACE', '1-ON-1 LADDER', 'BACKYARD FOOTBALL', 'NIGHT GAMES', 'MY ROLE'];
  function call(fn, x, d) { try { return fn(x); } catch (_) { return d; } }
  function open(id) { return function () { H.open(id); }; }
  // [section, title, line, go, unread]
  function items(x) {
    var l = [], hs = !!x.setup, pro = !!x.pro, add = function (tab, t, line, go, n) { if (go) l.push({tab: tab, t: t, line: line || '', go: go, n: n || 0}); }, has = function (id) { return H.ids().indexOf(id) >= 0; }, two = root.RL27TwoWay;
    if (root.RL27Foes) add('week', 'RIVALS', call(root.RL27Foes.line, x, ''), open('rivals27'), call(root.RL27Foes.unread, x, 0));
    if (root.RL27OwnPlay && call(root.RL27OwnPlay.show, x)) add('week', 'MY OWN PLAY', call(root.RL27OwnPlay.line, x, ''), open('ownPlay'));
    if (two && (two.second(x.s) || x.j.twoNote)) add('week', 'TWO-WAY', root.RL27TwoPlan ? 'Rest, stamina and stats on both sides' : 'Your stats on both sides', open('twoWay'));
    if (hs) { if (has('hsTeams')) add('week', 'TEAM RANKS', 'Every team in the country', open('hsTeams')); if (has('hsBracket')) add('week', 'PLAYOFFS', 'The road to state', open('hsBracket')); if (has('hsRanks')) add('week', 'PLAYER RANKS', 'Where you stand in your class', open('hsRanks')); if (has('hsMail')) add('week', 'COACH TEXTS', 'Talk to the schools that want you', open('hsMail')); if (has('hsCamps')) add('week', 'CAMPS', 'Work out in front of coaches', open('hsCamps')); if (has('hsPeers')) add('week', 'RECRUIT PLAYERS', 'Bring them to college with you', open('hsPeers')); }
    else { if (root.RL27Rosters) add('week', 'TEAM ROSTERS', 'Every player on every team', function () { root.RL27Rosters.open(); }); add('week', 'POSITION BATTLE', 'Compete for your job', open('battle')); }
    if (root.RL27Bidding && has('bidwar') && (hs || call(function () { return root.RL27Transfer && root.RL27Transfer.rows(x.s); }, x))) add('week', 'BIDDING WAR', 'Schools raising their offers', open('bidwar'));
    if (root.RL27Transfer && call(root.RL27Transfer.live, x)) add('week', 'TRANSFER PORTAL', root.RL27Transfer.rows(x.s) ? 'Your name is in' : 'Look at other schools', open('transfer'));
    if (pro && root.RL27Trade && call(root.RL27Trade.live, x)) add('week', 'DEMAND A TRADE', 'Say why, name three teams, turn up the heat', open('tradeRequest'), call(root.RL27Trade.unread, x, 0));
    if (root.RL27Contract && call(root.RL27Contract.live, x)) add('week', 'CONTRACT TALK', call(root.RL27Contract.line, x, 'Ask for a new deal'), open('contractTalk'));
    if (!hs && has('starAbility')) add('player', 'STAR ABILITY', 'Your X-Factor and what it does', open('starAbility')); if (['WR', 'TE'].indexOf(x.pos) >= 0 && root.RL27Routes) add('player', 'ROUTE RUNNING', 'Your releases, cuts and grade', open('routes27')); add('player', 'LOCKER', 'Looks, gear and the store', open('equipment')); if (!hs) add('player', 'TALENTS', 'Spend points and pick signatures', open('talents')); add('player', 'NAME AND SIZE', 'Number, height, weight and build', open(hs ? 'identity' : 'builder'));
    if (has('snapgram')) add('life', 'SNAPGRAM', 'What they say about you', open('snapgram'), root.RL27Fans ? call(root.RL27Fans.unread, x, 0) : 0); add('life', 'PRESS ROOM', 'Three questions after every game', open('media')); add('life', 'MESSAGES', 'Texts waiting on you', open('messages'), call(function () { return H.inbox(x).unread; }, x, 0)); add('life', pro ? 'DEALS' : 'NIL', pro ? 'Sponsors and money' : 'Get paid for your name', open(pro && root.RL27Endorse && call(root.RL27Endorse.live, x) ? 'endorse' : 'nil')); if (!hs && !pro && root.RL27Recruit) add('life', 'RECRUIT FRIENDS', 'Talk players into your school', open('recruits'), call(root.RL27Recruit.unread, x, 0));
    if (root.RL27OneOne) add('modes', '1-ON-1', 'Receiver against corner, nobody else', function () { root.RL27OneOne.open(x); }); if (root.RL27Ladder) add('modes', '1-ON-1 LADDER', call(root.RL27Ladder.line, x, ''), open('ladder27')); if (root.RL27OT7Page) add('modes', pro ? 'OT7 CLUB' : 'OT7', pro ? 'Run your own 7-on-7 team' : 'The 7-on-7 season', hs ? function () { root.RL27OT7Page.open(x.s); } : pro ? function () { root.RL27OT7Page.open({pro27: x}); } : null);
    if (hs && root.RL27AllStar) add('modes', 'UA NEXT GAME', 'The All-America Game', call(function () { return root.RL27AllStar.more(x.s, root.RBC27CareerRecruit.state()); }, x) ? function () { root.RL27AllStar.open(); } : null); if (root.RL27ProBowl && call(root.RL27ProBowl.live, x)) add('modes', 'PRO BOWL', call(root.RL27ProBowl.line, x, ''), function () { root.RL27ProBowl.open(); });
    if (root.RL27Yard && ['OL', 'K'].indexOf(x.pos) < 0) add('modes', 'BACKYARD FOOTBALL', call(root.RL27Yard.line, x, ''), function () { root.RL27Yard.open(x); }); if (root.RL27Specials) { add('modes', 'LEGEND GAME', 'All-time greats, one game', function () { root.RL27Specials.open('legends', x); }); add('modes', 'MASCOT GAME', 'Mascots in pads, one game', function () { root.RL27Specials.open('mascots', x); }); }
    if (root.RL27Foes) add('history', 'MY RECORD', 'Every one on one you won or lost', function () { root.RL27Foes.open('book'); }); if (root.RL27TwoAwards) add('history', 'AWARD RACE', call(root.RL27TwoAwards.line, x, ''), open('race27')); if (!hs) { add('history', 'AWARDS', 'Trophies and finalists', open('awards')); add('history', 'CAREER RECORD', 'Every season you have played', open('legacy')); }
    if (root.RL27Rival && call(root.RL27Rival.live, x)) add('history', 'CLASS RIVAL', call(root.RL27Rival.line, x, ''), open('rival'));
    if (root.RL27Story) root.RL27Story.items(x).forEach(function (i) { add(HOME[i.t] || 'history', i.t, i.line ? call(i.line, x, '') : '', i.go ? function () { i.go(x); } : open(i.page), i.unread ? call(i.unread, x, 0) : 0); });
    return l;
  }
  var want = '';
  function seen(x) { return x.j.seen27 || (x.j.seen27 = {}); }
  function count(x) { return items(x).reduce(function (n, i) { return n + (i.tab === 'life' ? 0 : Number(i.n) || 0); }, 0); }
  root.RL27Menu = {items: items, count: function (x) { return call(count, x, 0); }, open: function (tab) { want = tab || ''; H.open('menu27'); }};
  H.page('menu27', function (x) {
    var f = H.frame(); if (want) { f.tab = want; f.at = 0; want = ''; } var tab = f.tab || 'week', all = items(x), got = seen(x), l = all.filter(function (i) { return i.tab === tab; }), out = B(8, 33, 464, 26, 'var(--j-head,#241934)'), per = 10, pages = Math.max(1, Math.ceil(l.length / per)), at = Math.min(f.at || 0, pages - 1);
    function fresh(i) { return FRESH.indexOf(i.t) >= 0 && !got[i.t]; }
    TABS.forEach(function (t, i) { var dot = all.some(function (q) { return q.tab === t[0] && (fresh(q) || Number(q.n) > 0); }); out += H.button(t[1], 8 + i * 93, 33, 92, 26, function () { f.tab = t[0]; f.at = 0; H.refresh(); }, 'j-quiet j-destination', false, tab === t[0] ? {'aria-current': 'page'} : undefined) + (dot && tab !== t[0] ? B(92 + i * 93, 37, 5, 5, '#e0485e') : ''); });
    l.slice(at * per, at * per + per).forEach(function (i, k) {
      var X = 8 + k % 2 * 234, y = 63 + Math.floor(k / 2) * 34, n = Number(i.n) || 0, tag = fresh(i) ? 'NEW' : n ? n : '';
      out += H.button(ui.cell(T(i.t, 9, 3, 170, 15, 9.5, '#fff') + T(i.line, 9, 18, 212, 11, i.line.length > 40 ? 5.4 : 6.5, dim) + (tag ? B(194, 4, 30, 12, tag === 'NEW' ? '#1f6b52' : '#e0485e') + T(tag, 194, 4, 30, 12, 7, '#fff', 'center') : '')), X, y, 230, 32, function () { got[i.t] = 1; H.save(); i.go(); }, 'j-tab', true, {'aria-label': i.t});
    });
    if (!l.length) out += T('Nothing here yet. Play your next game.', 8, 130, 464, 20, 9, dim, 'center');
    return {title: 'MORE', extra: out, destinations: true, footer: pages > 1 ? H.button('PAGE ' + (at + 1) + ' OF ' + pages, 366, 237, 104, 28, function () { f.at = (at + 1) % pages; H.refresh(); }, 'j-tab') : ''};
  });
})(typeof window !== 'undefined' ? window : globalThis);
