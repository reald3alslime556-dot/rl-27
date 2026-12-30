/*
 * RL 27 rivals you earn. Win or lose a one on one and the man across from you
 * has something to say online. Answer him, call somebody out, and your next
 * meeting is hyped all week. The game keeps your record against every one.
 *
 * Receivers face corners and corners face receivers, by the numbers (rl27-foes-core.js);
 * every other position is judged on the game you had. High school, college and the NFL.
 * In the game your man is really across from you: the coverage puts him on you, or you
 * on him. Rivals from high school sign with a team on your college schedule, and
 * rivals from college come into the league with you.
 *
 * Pages: rivals27 (rivals, record, call somebody out) and foeMan. Saved: journey.foes27.
 * RL27Foes.enabled = false turns it off.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, C = root.RBC27Career, H = root.RBC27Journey, K = root.RL27FoesCore, D = root.RBDefense, M = root.RBC27CareerMatchday, S = root.RBC27CareerSenior, G = root.RL27Stage, X = root.RL27Matchup, V = root.RL27Rival, doc = root.document, rnd = Math.random, num = K && K.num;
  if (!R || !C || !H || !H.ui || !K || !D || !M || !S || !V || root.RL27Foes) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', dim = '#cbc4df', mint = '#77e0b1', red = '#ffa28f';
  var api = root.RL27Foes = {enabled: true, wants: wants, foes: foes, line: line, unread: unread, open: function (tab) { want = tab || ''; H.open('rivals27'); }, reps: function (x, m, win, pts) { var t = told(m, me(x.s, x.m), x.pos, pts[0] + ' TO ' + pts[1] + ' IN 1-ON-1S'); post(x.s, [speak(win ? 'down' : 'talk', m, t), {kind: 'fan', mood: 'ok', who: '@nachos_n_stats', tag: '1-ON-1S', text: [win ? '1-on-1s today: {me} {s}, {him} {o}. No help over the top, no excuses.' : '1-on-1s today: {him} {o}, {me} {s}. {him} is going to talk about this for a month.', win ? 'Somebody filmed {me} cooking {him} in 1-on-1s. {s} to {o}. It is everywhere.' : '{him} locked {me} up in 1-on-1s, {o} to {s}. The video is out.'][Math.floor(rnd() * 2)].replace(/\{(\w+)\}/g, function (_, k) { return {me: last(t.me), him: last(m.n), s: pts[0], o: pts[1]}[k]; })}], win ? 1.4 : -0.4, 0); }, look: look, get day() { var c = R.controller(); return c && c.rl27Foes || null; }, week: week};
  function real(n) { var N = root.RL27Numbers, k = String(n || '').toLowerCase().replace(/-/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().replace(/ (jr|sr|ii|iii|iv|v)$/, ''); return !!(N && N.table && N.table[k] != null); }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function full(map) { return (String(C.get(map, 'fname') || '') + ' ' + String(C.get(map, 'lname') || '')).trim(); }
  function me(s, m) { if (s && s.lname) return String(s.lname); try { return String(C.get(C.player(m || R.master()), 'lname') || 'You'); } catch (_) { return 'You'; } }
  function jobs(s) { var p = s.position || 'QB', two = root.RL27TwoWay && root.RL27TwoWay.second(s); return two ? [p, root.RL27TwoWay.native(two)] : [p]; }
  function level(x) { return x.setup ? 'hs' : x.pro ? 'pro' : 'college'; }
  function year(x) { return x.setup ? 'h' : x.pro ? 'n' + num(x.pro.year) : 'c' + num(x.m && x.m.gmlyear, 1); }
  function stars(x) { return x.setup ? num(x.s.ability, 0) || num(x.s.stars, 3) : Math.max(1, Math.min(5, num(x.s.ability, 0) || num(x.s.stars, 3))); }

  // ---- Who they have ----------------------------------------------------------------------------------
  // The men at the position you fight, best first. uid for a real roster, a name for a high school.
  function foes(x, pos, uid, name) {
    var want = K.KIN[K.FACE[pos] || 'DB'] || ['DB'], b = K.book(x.j), out;
    if (x.setup) { out = [0, 1, 2].map(function (i) { return K.local(name || 'THEM', K.FACE[pos] || 'DB', i); }); b.men.forEach(function (m) { if (m.lvl === 'hs' && m.team === String(name).toUpperCase() && !out.some(function (q) { return q.n === m.n; }) && m.pos === (K.FACE[pos] || 'DB')) out[2] = {n: m.n, pos: m.pos, ovr: 84, skin: m.skin, team: name, lvl: 'hs'}; }); return out.sort(function (a, c) { return c.ovr - a.ovr; }); }
    var Ro = root.RL27Rosters, t = Ro && uid != null && Ro.teams(x).filter(function (q) { return q.uid === uid; })[0]; if (!t) return []; out = Ro.players(x, t).filter(function (p) { return want.indexOf(p.pos) >= 0; }).map(function (p) { return {n: p.name, pos: K.FACE[pos] || 'DB', ovr: p.ovr, skin: p.skin, team: String(t.pro ? t.mascot : t.name).toUpperCase(), uid: uid, lvl: x.pro ? 'pro' : 'college'}; });
    return out.sort(function (a, c) { return c.ovr - a.ovr; }).slice(0, 4);
  }
  function next(x) { if (x.setup) { var st = root.RBC27CareerRecruit && root.RBC27CareerRecruit.state(), g = x.s.schedule && x.s.schedule[num(st && st.week)]; return g ? {uid: null, name: g.name} : null; } var m = ui.matchup(x); return m && m.uid != null ? {uid: m.uid, name: x.pro ? root.RBC27Franchise.club(m.uid).mascot : m.name} : null; }
  function past(x) { // who you just played
    if (x.pro) { try { var s = root.RBC27ProLeague.state(), my = x.pro.club, g = s.weeks[num(x.pro.week) - 2 + (x.pro.finished ? 1 : 0)], f = g && g.filter(function (q) { return q.home === my || q.away === my; })[0]; return f ? {uid: f.home === my ? f.away : f.home} : null; } catch (_) { return null; } }
    var w = num(x.m.gmlweek) - 1; if (w < 1) return null; var m = ui.matchup(x, w); return m && m.uid != null ? {uid: m.uid} : null;
  }
  function known(x, l) { // a man in this list you have history with, or called out
    var b = K.book(x.j); return l.map(function (q) { var m = K.find(b, q.n); return m && (m.call || m.on) ? {q: q, m: m, k: (m.call ? 200 : 0) + m.heat} : null; }).filter(Boolean).sort(function (a, c) { return c.k - a.k; })[0] || null;
  }

  // ---- Online -----------------------------------------------------------------------------------------------
  function speak(kind, m, o) { // his post, or his fans' if he is a real player
    var r = real(m.n), k = r && {down: 'fandown', talk: 'fantalk', call: 'fancall'}[kind] || (r && (kind === 'respect' || kind === 'squash') ? null : kind); if (!k) return null;
    return {kind: 'troll', mood: kind === 'talk' || kind === 'call' ? 'bad' : 'ok', who: r ? K.fans(m.n) : K.handle(m.n), tag: r ? K.last(m.n).toUpperCase() + ' FANS' : m.pos + (m.team ? ', ' + m.team : ''), check: r ? 0 : 1, beef: m.n, text: line2(k, o)};
  }
  var used = [];
  function line2(k, o) { var t = '', i; for (i = 0; i < 8; i++) { t = K.say(k, o, rnd()); var id = t.replace(o.me, '').slice(-30); if (used.indexOf(id) < 0) { used.push(id); if (used.length > 14) used.shift(); break; } } return t; } // nobody repeats what was just said
  function look(m) { var n = ui.hash(m.n); return {position: m.pos, journey: {build: {look: {skin: n % 3, face: n % 8, row: 0, set: 0}}}}; } // the same face as on his card
  function last(n) { var p = String(n).split(' '); if (p.length > 2 && /^[A-Z]\.$/.test(p[1])) p.splice(1, 1); return p.length > 1 ? p.slice(1).join(' ') : n; }
  function told(m, name, pos, t) { return {me: name, him: m.n, pos: pos, t: t, s: K.line(m), team: m.team}; }
  function post(s, posts, fans, rep) { var F = root.RL27Fans; if (!F) return; posts = posts.filter(Boolean); if (posts.length) F.add(s, posts); if (fans || rep) F.apply(s, {fans: F.shares(fans || 0, num(s.journey.social && s.journey.social.fans)), rep: rep || 0}, null); }
  // The result of one matchup goes in the book and online.
  function settle(s, q, o, name) {
    var b = K.book(s.journey), was = K.find(b, q.n), hot = was ? was.heat : 0, r = K.play(b, q, o, rnd()), m = r.m, t = told(m, name, o.pos, o.card), out = []; if (r.v === 'quiet') return r; if (r.said) out.push(speak(r.said, m, t));
    if (r.v !== 'even' && (hot >= 30 || r.called || o.duel && o.big)) out.unshift({kind: 'hot', mood: r.v === 'won' ? 'good' : 'poor', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: K.say(r.v, t, rnd())});
    var loud = 1 + hot / 40 + (r.called ? 1 : 0); post(s, out, r.v === 'won' ? 1.5 * loud : r.v === 'lost' && r.said ? -0.6 * loud : 0.3, r.called ? r.v === 'won' ? 3 : r.v === 'lost' ? -3 : 0 : 0);
    if (r.said) b.news = num(b.news) + 1; b.last = {n: m.n, v: r.v}; return r;
  }
  // Your answers on SNAPGRAM reach him too.
  var FC = root.RL27FansCore; if (FC && FC.reply) { var native = FC.reply; FC.reply = function (d, p, tone) { var out = native.apply(this, arguments); try { if (out && p && p.beef) { var s = life() || pageState(), b = s && s.journey && s.journey.foes27, m = b && K.find(b, p.beef); if (m) K.answer(m, tone); } } catch (e) { console.warn('[RL27] rival answer', e); } return out; }; }
  function pageState() { try { return H.context().s; } catch (_) { return null; } }

  // ---- The game -------------------------------------------------------------------------------------------------
  function life() { var h = root.global && root.global.rbCareerHS; if (root.RL27OT7 && root.RL27OT7.run) return null; if (h && h.stage === 'game') return h; if (!root.global || root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return C.playerSeason(R.master()) ? C.state(R.master()) : null; } catch (_) { return null; } }
  function on(c) { return api.enabled && !R.online() && c && !(root.RL27OT7 && root.RL27OT7.live) && !(root.RBC27CareerStart && root.RBC27CareerStart.practice && root.RBC27CareerStart.practice()); }
  function opp(c) { return 1 - num(c.gmlhuman_team); }
  function men(c, side, pos) { var l = c.gmlteam_roster && c.gmlteam_roster[side], out = [], i, q; if (l == null || !root.ds_exists(l, 2)) return out; for (i = 0; i < root.ds_list_size(l); i++) { q = root.ds_list_find_value(l, i); if (C.exists(q) && num(C.get(q, 'position')) === S.positionId(pos)) out.push(q); } return out.sort(function (a, b) { return num(C.get(b, 'skill')) + num(C.get(b, 'speed')) - num(C.get(a, 'skill')) - num(C.get(a, 'speed')); }); }
  function begin(c, s) { // the man for each of your jobs, found once
    var day = c.rl27Foes = {men: {}, seen: {}, who: null, shown: 0, base: null}, b = K.book(s.journey), hs = !!root.global.rbCareerHS, team = String(c.gmlteam_name && c.gmlteam_name[opp(c)] || ''); day.team = team.toUpperCase(); day.lvl = hs ? 'hs' : root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active() ? 'pro' : 'college';
    jobs(s).forEach(function (pos) {
      var want = K.FACE[pos]; if (!want || pos === 'K') return; var l = men(c, opp(c), want), map = null, n;
      if (hs && l.length) { var x = {setup: true, s: s, j: s.journey}, f = foes(x, pos, null, team), k = known(x, f); n = (k ? k.q : f[0]).n; map = l.filter(function (q) { return full(q) === n; })[0]; if (!map) { map = l[0]; var w = n.split(' '); C.set(map, 'fname', w[0]); C.set(map, 'lname', w.slice(1).join(' ')); } }
      else { map = l.map(function (q) { var m = K.find(b, full(q)); return {q: q, k: m && (m.call || m.on) ? 100 + m.heat + (m.call ? 100 : 0) : 0}; }).sort(function (p, q) { return q.k - p.k; })[0]; map = map && map.k ? map.q : l[0] || null; }
      if (map) day.men[pos] = {map: map, n: full(map), hot: !!(K.find(b, full(map)) || {}).on || !!(K.find(b, full(map)) || {}).call};
    });
    return day;
  }
  // Shadow duty asks about your rival first (rl27-matchup.js star()).
  function wants(q) { var c = R.controller(), d = c && c.rl27Foes, m = d && (d.men.DB || d.men.S); return m && m.hot && q.gmlpmap === m.map ? 1 : 0; }
  function job() { try { return M.position(); } catch (_) { return null; } }
  function mine(c, off) { return list(off ? 0x6c : 0x6d).concat(list(0x6b)).filter(function (q) { return q && !q.gmldead && M.mine(q, c); })[0] || null; }
  // Their coverage puts him on you: his job and his spot trade with whoever had you.
  function cover(c, my, map) {
    var q = list(0x6d).filter(function (p) { return p.gmlpmap === map && !p.gmldead; })[0], plan = c.rbDefenseAssignments; if (!q || !plan || !plan.bySlot || c.rl27Foes.moved === c.gmlplaystart_time + ':' + c.gmldown + ':' + Math.round(num(c.gmlscrimmage))) return q;
    var slot = String(num(q.gmlinum)), had = Object.keys(plan.bySlot).filter(function (k) { return plan.bySlot[k] === my; })[0]; if (had && had !== slot) { var old = plan.bySlot[slot] || null, other = list(0x6d).filter(function (p) { return String(num(p.gmlinum)) === had; })[0]; plan.bySlot[slot] = my; plan.bySlot[had] = old; if (other && other !== q) { var x = num(q.x), y = num(q.y); q.x = num(other.x); q.y = num(other.y); other.x = x; other.y = y; } }
    c.rl27Foes.moved = c.gmlplaystart_time + ':' + c.gmldown + ':' + Math.round(num(c.gmlscrimmage)); return q;
  }
  function word(q, t, ink) { root.gml_Script_s_fieldtxt(q, q, t); list(0x72).forEach(function (z) { if (z.gmltxt === t) z.gmlcolour = ink || 0x4ad6ff; }); }
  function stat(map, k) { return num(C.get(map, 'stat_' + k)); }
  function caught(map, l) { l = l || {}; return {t: Math.max(stat(map, 'career_targets'), stat(map, 'attempts') + num(l.pb) + num(l.int)), r: stat(map, 'attempts'), y: stat(map, 'yards'), td: stat(map, 'touchdowns'), pb: num(l.pb), int: num(l.int)}; }
  function step(c) {
    var b = D.ball && D.ball(), s, pos, day, my, man, q; if (!on(c) || num(c.gmlstate) !== 2 || !b || num(c.gmlkicking) || c.rbLivePunt || num(c.gmldown) < 1 || num(c.gmldown) > 4 || !M.careerMatch()) return hide(); s = life(); if (!s || !s.journey) return hide(); pos = job(); if (pos === 'EDGE') pos = 'DL';
    day = c.rl27Foes || begin(c, s); man = day.men[pos]; if (!man || !C.exists(man.map)) return hide(); var pre = [0, 1, 18].indexOf(num(b.gmlstate)) >= 0, now = c.gmlplaystart_time;
    if (pre) {
      if (day.was !== now) { day.was = now; chirp(c, s, day, pos, man); }
      if (K.side(pos) === 'catch') { my = mine(c, false) || null; if (my) { q = cover(c, my, man.map); if (q) day.seen[man.n] = num(day.seen[man.n]) + 1; } }
      if (!day.shown) { day.shown = 1; banner(s, man, pos, day); } return chip(day, man, pos);
    }
    if (K.side(pos) === 'cover' && X && X.man && day.count !== now && C.exists(X.man.gmlpmap)) { day.count = now; var id = full(X.man.gmlpmap); day.guard = day.guard || {}; day.guard[id] = day.guard[id] || {map: X.man.gmlpmap, n: 0}; day.guard[id].n++; }
    hide();
  }
  // He has something to say after a play that went one way or the other.
  var TALK = {up: ['TOO EASY', 'ALL DAY LONG', 'CAN\'T GUARD ME', 'WHO IS THIS GUY?'], down: ['NOT ON ME', 'LOCKED UP', 'OVERRATED', 'GO SIT DOWN']};
  function chirp(c, s, day, pos, man) {
    var sd = K.side(pos), map, l, was = day.base, q, t = null; if (sd === 'game') return; map = sd === 'catch' ? own(c) : man.map; if (!map) return; l = caught(map); day.base = l; if (!was || was.of !== undefined) return;
    var good = l.td > was.td || l.y - was.y >= 18, bad = l.t > was.t && l.r === was.r; q = sd === 'catch' ? list(0x6d) : list(0x6c); q = q.filter(function (p) { return p.gmlpmap === man.map && !p.gmldead; })[0]; if (!q || !man.hot && rnd() > 0.35) return;
    if (sd === 'catch' && bad) t = TALK.down[Math.floor(rnd() * 4)]; else if (sd === 'cover' && good) t = TALK.up[Math.floor(rnd() * 4)]; if (t) word(q, t, 0xffffff);
  }
  function own(c) { var l = c.gmlteam_roster[num(c.gmlhuman_team)], i, q, h = root.global.rbCareerHS; for (i = 0; l != null && i < root.ds_list_size(l); i++) { q = root.ds_list_find_value(l, i); if (C.exists(q) && (h ? num(C.get(q, 'rb_career_hs')) === 1 : C.get(q, 'rb_career') != null)) return q; } try { return M.statMap(c, job()); } catch (_) { return null; } }
  R.modifiers('match.step').add('rl27Foes', function (v, c) { try { if (c) step(c); } catch (e) { api.enabled = false; hide(); console.warn('[RL27] rivals', e); } return v; });

  // ---- On the screen in a game ---------------------------------------------------------------------------------------
  var tag = null, note = '', card = null;
  function unit() { var r = doc.getElementById('canvas').getBoundingClientRect(); return {r: r, u: Math.min(r.width / 480, r.height / 222)}; }
  function hide() { if (tag) { tag.remove(); tag = null; note = ''; } }
  function chip(day, man, pos) { // your numbers against him, between plays
    var sd = K.side(pos), t = ''; if (sd === 'catch' && num(day.seen[man.n]) > 1) { var m = own(R.controller()), l = m && caught(m); if (l && l.t) t = 'YOU VS ' + man.n.toUpperCase() + '   ' + K.card(l); } if (t === note && (tag || !t)) return; hide(); note = t; if (!t) return;
    var q = unit(), u = q.u; tag = doc.createElement('div'); tag.id = 'rl27-foesline'; tag.textContent = t; tag.style.cssText = 'position:fixed;z-index:69;pointer-events:none;left:' + (q.r.left + 6 * u) + 'px;top:' + (q.r.top + 42 * u) + 'px;padding:' + 2.4 * u + 'px ' + 5 * u + 'px;background:rgba(14,14,20,.8);border-left:' + 2.5 * u + 'px solid #ff8f5a;color:#fff;font:400 ' + 5.2 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; doc.body.appendChild(tag);
  }
  function banner(s, man, pos, day) { // first snap: who you have today
    if (!man.hot && !K.duel(pos)) return; var m = K.find(K.book(s.journey), man.n), q = unit(), u = q.u; if (card) card.remove(); card = doc.createElement('div'); card.id = 'rl27-foescard'; card.setAttribute('role', 'status');
    card.style.cssText = 'position:fixed;z-index:70;pointer-events:none;left:50%;top:' + (q.r.top + 26 * u) + 'px;transform:translate(-50%,-6px);opacity:0;transition:opacity .3s,transform .3s;background:rgba(14,14,24,.9);border:' + 1.4 * u + 'px solid ' + (man.hot ? '#ff6a3d' : '#ffd45a') + ';padding:' + 1.5 * u + 'px ' + 9 * u + 'px;text-align:center;color:#fff;font:400 ' + 7.5 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre;line-height:1.5';
    var a = doc.createElement('div'), b = doc.createElement('div'); a.textContent = me(s).toUpperCase() + '  VS  ' + K.last(man.n).toUpperCase(); b.textContent = m ? 'YOU ARE ' + K.line(m) + (man.hot ? '   ' + K.mood(m.heat) : '') : 'FIRST MEETING'; b.style.cssText = 'font-size:' + 4.8 * u + 'px;color:' + (man.hot ? '#ffb08f' : '#ffd45a'); card.appendChild(a); card.appendChild(b); doc.body.appendChild(card); var el = card;
    root.setTimeout(function () { el.style.opacity = 1; el.style.transform = 'translate(-50%,0)'; }, 30); root.setTimeout(function () { el.style.opacity = 0; }, 3400); root.setTimeout(function () { el.remove(); if (card === el) card = null; }, 3900);
  }
  root.setInterval(function () { if ((tag || card) && !R.controller()) { hide(); if (card) { card.remove(); card = null; } } }, 700);

  R.modifiers('match.step').add('rl27FoesCard', function (v, c) { try { if (card && c && num(c.gmlstate) === 2) { var b = root.RBDefense.ball(), s = b ? num(b.gmlstate) : 0; if (s >= 2 && s !== 18) { card.remove(); card = null; } } } catch (_) {} return v; }); // the ball is snapped: off the screen

  // ---- After it ----------------------------------------------------------------------------------------------------------
  R.matchEnd.listen('rl27/foes', {before: function () {
    try {
      var c = R.controller(), s = life(), day = c && c.rl27Foes; if (!s || !s.journey || !day || !on(c)) return null; var out = [], us = own(c), at = 'VS ' + day.team, shadow = c.rl27Match && c.rl27Match.shadow; if (!us) return null;
      jobs(s).forEach(function (pos) {
        var sd = K.side(pos), man = day.men[pos], l, def, w = c.rl27Two, away = w && pos !== w.main; if (!man || !C.exists(man.map)) return;
        if (sd === 'catch') { l = caught(us); if (!num(day.seen[man.n]) && !l.t) return; }
        else if (sd === 'cover') { def = {pb: num(C.get(us, 'stat_career_pbu')), int: away || w ? num(w.away === away ? C.get(us, 'stat_int') : w.other.int) : stat(us, 'int')}; if (shadow && shadow.on) { man = {map: shadow.map, n: full(shadow.map)}; l = shadow.book; } else { var g = day.guard || {}, id = Object.keys(g).sort(function (a, b) { return g[b].n - g[a].n; })[0]; if (id && !man.hot) man = {map: g[id].map, n: id}; l = caught(man.map, def); } }
        else { l = null; } var native = w && !w.done && w.away; out.push({pos: pos, n: man.n, l: l, at: at, team: day.team, lvl: day.lvl, uid: null, line: sd === 'game' && !native ? S.statLine(pos === 'EDGE' ? 'DL' : pos, function (k) { return C.get(us, k); }) : null, skin: num(C.get(man.map, 'skin'))});
      }); return {hs: !!root.global.rbCareerHS, out: out};
    } catch (e) { console.warn('[RL27] rival result', e); return null; }
  }, after: function (_, q) {
    if (!q || !q.out.length) return; try {
      var m = R.master(), s = q.hs ? root.global.rbCareerHS : C.state(m); if (!s || !s.journey) return; var b = K.book(s.journey); b.live = 1;
      q.out.forEach(function (o) { var g = o.line ? S.performance(o.line) : null, v = K.verdict(o.pos, o.l, g); settle(s, {n: o.n, pos: K.FACE[o.pos], team: o.team, lvl: o.lvl, skin: o.skin}, {v: v, big: K.big(o.pos, o.l, g), duel: K.duel(o.pos), card: o.l ? K.card(o.l) : o.line ? S.lineText(o.line) : '', at: o.at, pos: o.pos}, me(s, m)); }); if (!q.hs) C.save(s, m);
    } catch (e) { console.warn('[RL27] rival result', e); }
  }});

  // ---- The week turns ----------------------------------------------------------------------------------------------------------
  var KEYS = ['attempts', 'yards', 'touchdowns', 'int', 'tackles', 'games'];
  function delta(x, b) { // your season line since last week
    var src = {}, out = {}, p; if (x.pro) src = x.pro.player && x.pro.player.stats || {}; else { p = C.player(x.m); KEYS.forEach(function (k) { src[k] = num(C.get(p, 'season_' + k)); }); } var o = b.base && b.base.key === year(x) ? b.base : {}; KEYS.forEach(function (k) { out[k] = Math.max(0, num(src[k]) - num(o[k])); }); b.base = {key: year(x)}; KEYS.forEach(function (k) { b.base[k] = num(src[k]); }); return out;
  }
  function simmed(x, pos, q, d, grade) { // a game nobody watched
    var his = Math.max(1, (num(q.ovr, 75) - 45) / 10.4), sd = K.side(pos), l = null; if (sd === 'catch' && (d.attempts || d.yards)) l = {t: d.attempts + Math.floor(rnd() * 4), r: d.attempts, y: d.yards, td: d.touchdowns, pb: 0, int: 0}; else if (sd !== 'game') { l = K.sim(stars(x), his, pos, rnd); if (sd === 'cover') l.int = d.int; }
    settle(x.s, q, {v: K.verdict(pos, l, grade), big: K.big(pos, l, grade), duel: K.duel(pos), card: l ? K.card(l) : 'A ' + num(grade, 8).toFixed(1) + ' GRADE', at: 'VS ' + q.team, pos: pos}, me(x.s, x.m));
  }
  // Somebody you called out who is not on your schedule: your nights get compared.
  function away(x, b, grade) { b.men.forEach(function (m) { if (m.call !== 2) return; m.call = 0; var his = 4.5 + num(m.ovr, 80) / 14 + (rnd() + rnd() - 1) * 5, won = num(grade, 8) >= his, t = told(m, me(x.s, x.m), x.pos, ''); m.nights = m.nights || {w: 0, l: 0}; m.nights[won ? 'w' : 'l']++; m.heat = Math.min(100, m.heat + 10); m.on = 1; t.t = won ? 'One good night' : 'My night was better than his'; post(x.s, [speak(won ? 'down' : 'talk', m, t)], won ? 1.5 : -0.5, won ? 2 : -2); b.news = num(b.news) + 1; }); }
  function week(x, foe, d, grade) {
    var b = K.book(x.j); K.cool(b); if (b.live) b.live = 0; else if (foe) jobs(x.s).forEach(function (pos) { if (pos === 'K' || !K.FACE[pos]) return; var l = foes(x, pos, foe.uid, foe.name), k = known(x, l), q = k ? k.q : l[0]; if (q) simmed(x, pos, q, d, grade); }); away(x, b, grade); hype(x);
  }
  H.week('rl27foes', function (x) {
    if (!api.enabled || !x || x.setup || x.preview || x.j.retired || !V.live(x)) return; try { follow(x); var b = K.book(x.j), foe = past(x), d = delta(x, b), w = x.j.wall27 && x.j.wall27.c; if (x.pro && !d.games && !Object.keys(d).some(function (k) { return d[k]; })) foe = b.live ? foe : null; week(x, foe, d, w ? w.grade : 8); } catch (e) { console.warn('[RL27] rivals week', e); }
  });
  var old = S.week; S.week = function (st) { var out = old.apply(this, arguments), h = root.global && root.global.rbCareerHS; try { if (api.enabled && h && h.journey && out && out.game && C.fullAllowed()) { var g = out.game, f = h.schedule && h.schedule[st.week - 1], line = Object.assign({position: st.position}, g); week({setup: true, s: h, j: h.journey, pos: st.position, m: C.master()}, f ? {name: f.name} : null, {attempts: num(line.rec), yards: num(line.yds), touchdowns: num(line.td), int: num(line.int), tackles: num(line.tackles)}, num(g.g, 8)); } } catch (e) { console.warn('[RL27] rivals week', e); } return out; };
  // Your two hottest rivals move up with you.
  function follow(x) {
    var b = K.book(x.j), lvl = level(x), hot; if (b.moved === lvl || b.lvl === undefined) { if (b.lvl === undefined) b.lvl = lvl; if (b.moved === lvl) return; } if (b.moved === undefined && !b.men.length) { b.moved = lvl; return; } b.moved = lvl; if (x.preview) return;
    hot = K.rivals(b).filter(function (m) { return m.lvl !== lvl && !real(m.n); }).slice(0, 2); b.men.forEach(function (m) { if (m.lvl !== lvl) m.off = 1; });
    hot.forEach(function (m, i) { var r = {n: m.n, pos: m.pos, stars: 4, log: [], uid: null}; try { var ok = x.pro ? V.draft(x, r) : V.enroll(x, r, i + 1); if (!ok) return; m.off = 0; m.lvl = lvl; m.uid = x.pro ? r.club : r.uid; m.team = String(x.pro ? r.club >= 0 ? root.RBC27Franchise.club(r.club).mascot : 'FREE AGENT' : r.school || '').toUpperCase(); m.heat = Math.max(20, m.heat); if (H.news) H.news(x, 'HE FOLLOWED YOU', m.n + (x.pro ? ' was drafted by the ' + m.team : ' signed with ' + m.team + '. They are on your schedule') + '.'); } catch (e) { console.warn('[RL27] rival moving up', e); } });
  }

  // ---- The hype ----------------------------------------------------------------------------------------------------------------------
  function ahead(x) { // the matchup coming up, if people should care
    var n = next(x), out = null; if (!n) return null; jobs(x.s).forEach(function (pos) { if (out && out.k >= 100 || !K.FACE[pos] || pos === 'K') return; var l = foes(x, pos, n.uid, n.name), k = known(x, l), q = k ? k.q : l[0]; if (!q) return; var m = K.find(K.book(x.j), q.n), star = K.duel(pos) && num(q.ovr) >= 88 && stars(x) >= 4; if (k || star) out = {q: q, m: m, pos: pos, at: n, k: k ? 100 + k.m.heat : 0}; }); return out;
  }
  function hype(x) {
    var a = ahead(x), b = K.book(x.j), key = year(x) + ':' + (x.setup ? 's' + num(root.RBC27CareerRecruit.state() && root.RBC27CareerRecruit.state().week) : x.pro ? num(x.pro.week) : num(x.m.gmlweek)); if (!a || b.hyped === key) return; b.hyped = key; b.show = a.k ? key : null;
    var name = me(x.s, x.m), m = a.m || {n: a.q.n, w: 0, l: 0, team: a.q.team, pos: a.q.pos}, t = told(m, name, a.pos, ''), posts = [{kind: 'hot', mood: 'ok', who: 'Rick Vance', tag: 'MATCHUP OF THE WEEK', check: 1, text: K.say('hype', t, rnd())}]; if (a.k) { posts.push({kind: 'fan', mood: 'ok', who: rnd() < 0.5 ? '@go4it_on4th' : '@nachos_n_stats', tag: '', text: K.say('take', t, rnd())}); if (a.k >= 130) posts.push({kind: 'fan', mood: 'ok', who: rnd() < 0.5 ? '@endzone_ella' : '@blitz_betty', tag: '', text: K.say('take', t, rnd())}); } post(x.s, posts, a.k ? 0.8 : 0.3, 0);
  }
  // The night before: both of them on one screen.
  if (G && G.wait) G.wait('foes27', function () {
    var x = H.context && H.context(); if (!api.enabled || !x || x.setup || x.preview || !V.live(x)) return false; var b = x.j.foes27; if (!b || !b.show) return false; b.show = null; var a = ahead(x); H.save(); if (!a || !a.k || !a.m) return false; var m = a.m, name = me(x.s, x.m), club = ui.team(x), cols = V.colors(x, {uid: a.q.uid, club: a.q.uid}), tone = (V.colors(x, {uid: x.pro ? null : num(x.m.gmlmyteam_id), club: x.pro ? x.pro.club : -1}) || {}).primary || '#24407a', left = null, right = null;
    try { left = G.face({map: x.p, pos: x.pos, state: x.s, shirt: tone}); } catch (_) {} try { right = G.face({map: G.stranger(m.n, num(a.q.skin)), pos: m.pos, state: look(m), shirt: cols.primary, helmet: cols.helmet}); } catch (_) {}
    var quote = '"' + K.say('hype', told(m, name, a.pos, ''), 0) + '"', q2 = K.say('take', told(m, name, a.pos, ''), rnd());
    return G.open({label: name + ' against ' + m.n, scenes: [{hold: 1200, sound: 'open', draw: function (t) {
      var g = G.g, W = 480, HH = G.H, k = G.out(G.span(t, 100, 600)), k2 = G.out(G.span(t, 350, 600)), y = HH * 0.66; g.fillStyle = '#17070a'; g.fillRect(0, 0, W, HH); g.fillStyle = tone; g.beginPath(); g.moveTo(0, 0); g.lineTo(262 * k, 0); g.lineTo(218 * k, HH); g.lineTo(0, HH); g.fill(); g.fillStyle = cols.primary; g.beginPath(); g.moveTo(W, 0); g.lineTo(W - 214 * k2, 0); g.lineTo(W - 258 * k2, HH); g.lineTo(W, HH); g.fill();
      g.fillStyle = 'rgba(8,6,16,.5)'; g.fillRect(0, 0, W, HH); g.fillStyle = 'rgba(0,0,0,.28)'; for (var i = 0; i < 12; i++) g.fillRect(0, i * 26, W, 2); if (left) G.pic(left, 112 - (1 - k) * 180, y, 118); if (right) G.pic(right, 368 + (1 - k2) * 180, y, 118);
      G.plate(20, y - 2, 184, 34, 'rgba(10,8,16,.85)'); G.plate(276, y - 2, 184, 34, 'rgba(10,8,16,.85)'); G.word(name.toUpperCase(), 112, y + 10, 13, '#fff', 'center', 170); G.word(a.pos + '  ' + String(club.name || '').toUpperCase(), 112, y + 25, 7, '#ffe08a', 'center', 170); G.word(K.last(m.n).toUpperCase(), 368, y + 10, 13, '#fff', 'center', 170); G.word(m.pos + '  ' + (m.team || ''), 368, y + 25, 7, '#ffe08a', 'center', 170);
      G.fade(G.span(t, 700, 250), function () { var z = 1 + (1 - G.span(t, 700, 220)) * 0.8; G.word('VS', 240, HH * 0.42, 34 * z, '#ffd45a', 'center'); G.word(K.line(m), 240, HH * 0.42 + 30, 14, '#fff', 'center'); G.word(K.mood(m.heat), 240, HH * 0.42 + 47, 8, '#ff9a7a', 'center'); });
      G.word('MATCHUP OF THE WEEK', 240, HH * 0.07, 12, '#fff', 'center'); G.fade(G.span(t, 1100, 400), function () { G.word(quote, 240, HH * 0.85, 7.5, '#fff', 'center', 450); G.word(q2, 240, HH * 0.905, 6.5, '#cbc4df', 'center', 330); });
    }}]});
  });

  // ---- The pages -------------------------------------------------------------------------------------------------------------------------
  function line(x) { var b = x.j.foes27, l = b ? K.rivals(b) : [], t = b && K.total(b); return l.length ? l.length + (l.length === 1 ? ' rival' : ' rivals') + ', you are ' + K.line(t) + ' one on one' : 'Win your matchup and somebody will get mad'; }
  function unread(x) { return num(x.j.foes27 && x.j.foes27.news); }
  function face(x, m, l, y, n) { return ui.person(Object.assign({}, x, {teamColors: V.colors(x, {uid: num(m.uid, -1), club: num(m.uid, -1)})}), {name: m.n, pos: m.pos}, l, y, n); }
  function wcol(r) { return r.w > r.l ? mint : r.l > r.w ? red : '#fff'; }
  function foot(x) { return H.button('SNAPGRAM', 366, 237, 104, 28, function () { H.open('snapgram'); }, 'j-tab'); }
  var pick = '', want = '';
  function callout(x, q) { // online, before you have done anything about it
    var b = K.book(x.j), n = next(x), here = n && (x.setup ? String(n.name).toUpperCase() === String(q.team).toUpperCase() : n.uid === q.uid), m = K.meet(b, q); m.ovr = q.ovr; m.call = here ? 1 : 2; m.heat = Math.min(100, m.heat + 18); m.on = 1; m.off = 0; post(x.s, [speak('call', m, told(m, me(x.s, x.m), x.pos, '')), {kind: 'fan', mood: 'ok', who: '@popcorn_pete', tag: '', text: K.say('take', told(m, me(x.s, x.m), x.pos, ''), rnd())}], 1.4, -1); if (here) { b.hyped = null; b.show = null; } H.save(); H.toast(here ? 'He saw it. You line up against him this week.' : 'He saw it. Your nights get compared this week.');
  }
  H.page('rivals27', function (x) {
    var f = H.frame(); if (want) { f.tab = want; f.at = 0; want = ''; } var b = K.book(x.j), tab = f.tab || 'rivals', out = '', t = K.total(b); b.news = 0;
    [['rivals', 'RIVALS'], ['book', 'MY RECORD'], ['call', 'CALL SOMEBODY OUT']].forEach(function (q, i) { out += H.button(q[1], 8 + i * 155, 33, 152, 24, function () { f.tab = q[0]; f.at = 0; H.refresh(); }, tab === q[0] ? 'j-selected' : 'j-tab'); });
    if (tab === 'book') {
      var rows = [['ALL TIME', t]].concat([['HIGH SCHOOL', 'hs'], ['COLLEGE', 'college'], ['NFL', 'pro']].filter(function (q) { return b.rec[q[1]]; }).map(function (q) { return [q[0], b.rec[q[1]]]; })), w = 464 / rows.length; rows.forEach(function (q, i) { out += B(8 + i * w, 61, w - 4, 42) + T(q[0], 8 + i * w, 63, w - 4, 13, 7, dim, 'center') + T(K.line(q[1]), 8 + i * w, 77, w - 4, 22, 15, wcol(q[1]), 'center'); });
      var per = 6, pages = Math.max(1, Math.ceil(b.log.length / per)), at = Math.min(num(f.at), pages - 1); if (!b.log.length) out += T('Play a game and your first one on one goes here.', 8, 150, 464, 20, 8, dim, 'center');
      b.log.slice(at * per, at * per + per).forEach(function (q, i) { var y = 107 + i * 21; out += B(8, y, 464, 19, i % 2 ? '#281e3c' : '#30244a') + T(q.v === 'won' ? 'WON' : q.v === 'lost' ? 'LOST' : 'EVEN', 12, y, 40, 19, 8, q.v === 'won' ? mint : q.v === 'lost' ? red : dim) + T(q.n.toUpperCase(), 56, y, 138, 19, 8) + T(q.pos + (q.team ? '  ' + q.team : ''), 198, y, 106, 19, 6.5, dim) + T(q.c, 306, y, 160, 19, 7, gold, 'right'); });
      return {title: 'ONE ON ONE RECORD', extra: out, footer: (pages > 1 ? H.button('NEXT PAGE', 250, 237, 104, 28, function () { f.at = (at + 1) % pages; H.refresh(); }, 'j-tab') : '') + foot(x)};
    }
    if (tab === 'call') {
      var n = next(x), l = n ? foes(x, x.pos, n.uid, n.name).slice(0, 3) : [], who = {DB: 'corner', WR: 'receiver', LB: 'linebacker', DL: 'lineman', OL: 'lineman', RB: 'running back'}[K.FACE[x.pos]] || 'player';
      out += T(n ? 'NEXT UP: ' + String(n.name).toUpperCase() : 'NO GAME THIS WEEK', 10, 61, 300, 16, 8, gold) + T('COSTS 1 TIME', 330, 61, 140, 16, 7, dim, 'right'); l.forEach(function (q, i) { var m = K.find(b, q.n), X = 8 + i * 156; out += B(X, 79, 152, 108) + face(x, q, X + 4, 82, 52) + T(q.n.toUpperCase(), X + 58, 84, 92, 14, q.n.length > 13 ? 6 : 7.5) + T(q.pos + '   ' + q.ovr + ' OVR', X + 58, 99, 92, 13, 7, dim) + T(m ? 'YOU ARE ' + K.line(m) : 'NEVER MET', X + 58, 113, 92, 13, 7, m ? wcol(m) : dim) + H.button(m && m.call ? 'CALLED OUT' : 'CALL HIM OUT', X + 5, 154, 142, 28, m && m.call || x.time < 1 ? null : function () { if (!H.spend(1)) return; callout(x, q); H.refresh(); }, 'j-primary'); });
      if (!l.length) out += B(8, 79, 464, 108) + T('Nobody to line up against yet.', 8, 122, 464, 20, 8, dim, 'center');
      out += B(8, 191, 464, 40) + T('CALL OUT A RANDOM ' + who.toUpperCase(), 18, 194, 270, 16, 9) + T('Anybody in the country. Your nights get compared this week.', 18, 211, 290, 13, 6.5, dim) + H.button(pick === year(x) + num(x.m && x.m.gmlweek) ? 'ONE A WEEK' : 'PICK ONE', 338, 196, 128, 30, x.time < 1 || pick === year(x) + num(x.m && x.m.gmlweek) ? null : function () { var q = random(x); if (!q) return H.toast('Nobody answered. Try again.'); if (!H.spend(1)) return; pick = year(x) + num(x.m && x.m.gmlweek); callout(x, q); f.tab = 'rivals'; H.toast('You called out ' + q.n + ' of ' + q.team + '.'); H.refresh(); }, 'j-primary');
      return {title: 'CALL SOMEBODY OUT', extra: out, footer: foot(x)};
    }
    var men = K.rivals(b), first = V.of(x.s), items = (first ? [{class: first}] : []).concat(men.map(function (m) { return {m: m}; })), pp = 4, pg = Math.max(1, Math.ceil(items.length / pp)), a = Math.min(num(f.at), pg - 1);
    if (!items.length) out += B(8, 61, 464, 100) + ui.para('No rivals yet. Win or lose a big one on one and the man across from you will have something to say about it online. Or start one yourself: CALL SOMEBODY OUT.', 24, 80, 432, 5, 9);
    items.slice(a * pp, a * pp + pp).forEach(function (q, i) {
      var y = 61 + i * 43, m = q.m, r = q.class, nm = m ? m.n : r.n, hh = m ? m.heat : r.heat, mood = m ? K.mood(hh) : 'SAME CLASS', rec = m ? K.line(m) : r.duel.me + '-' + r.duel.him, ww = m ? m : {w: r.duel.me, l: r.duel.him};
      out += H.button(ui.cell(face(x, m || {n: r.n, pos: r.pos, uid: x.pro ? r.club : r.uid}, 2, 1, 38) + T(nm.toUpperCase(), 48, 4, 170, 16, 10) + T((m ? m.pos : r.pos) + '   ' + (m ? m.team || '' : r.school || r.from || ''), 48, 21, 170, 13, 7, dim) + T(mood, 222, 4, 110, 14, 8, hh >= 55 ? red : gold, 'center') + ui.bar(232, 21, 90, 5, hh, 100, hh >= 55 ? red : gold) + T(rec, 344, 3, 100, 20, 14, wcol(ww), 'right') + T(m ? 'ONE ON ONE' : 'WEEKS WON', 344, 23, 100, 12, 6, dim, 'right')), 8, y, 464, 40, function () { if (r) return H.open('rival'); chosen = m.n; H.open('foeMan'); }, 'j-tab', true, {'aria-label': nm});
    });
    return {title: 'RIVALS', extra: out, footer: (pg > 1 ? H.button('NEXT PAGE', 250, 237, 104, 28, function () { f.at = (a + 1) % pg; H.refresh(); }, 'j-tab') : '') + foot(x)};
  });
  function random(x) {
    if (x.setup) { var l = ['Mater Dei Prep', 'Lakeview', 'Southside', 'Central Catholic', 'Riverbend', 'Northgate', 'St. Augustine', 'Eastwood']; return K.local(l[Math.floor(rnd() * l.length)].toUpperCase(), K.FACE[x.pos] || 'DB', Math.floor(rnd() * 3)); }
    var mineId = x.pro ? x.pro.club : num(x.m.gmlmyteam_id), ts = root.RL27Rosters.teams(x).filter(function (t) { return t.uid !== mineId && (x.pro || num(t.power) >= 0); }); for (var i = 0; i < 6; i++) { var t = ts[Math.floor(rnd() * ts.length)], f = t && foes(x, x.pos, t.uid, t.name)[Math.floor(rnd() * 2)]; if (f) return f; } return null;
  }
  var chosen = '';
  H.page('foeMan', function (x) {
    var b = K.book(x.j), m = K.find(b, chosen); if (!m) return {title: 'RIVAL', extra: T('He is long gone.', 10, 120, 460, 20, 9, dim, 'center')}; var n = next(x), here = n && (x.setup ? String(n.name).toUpperCase() === m.team : n.uid === m.uid && m.uid != null || String(n.name).toUpperCase() === m.team), club = ui.team(x), out;
    out = B(8, 34, 150, 116) + ui.portrait(x, 45, 38, 72) + T(me(x.s, x.m).toUpperCase(), 12, 113, 142, 15, 9, gold, 'center') + T(x.pos + '   ' + club.name, 12, 129, 142, 13, 7, dim, 'center') + B(322, 34, 150, 116) + face(x, m, 361, 38, 72) + T(m.n.toUpperCase(), 326, 113, 142, 15, m.n.length > 15 ? 7 : 9, red, 'center') + T(m.pos + '   ' + (m.team || ''), 326, 129, 142, 13, 7, dim, 'center');
    out += B(163, 34, 154, 116) + T('ONE ON ONE', 163, 38, 154, 13, 7, dim, 'center') + T(K.line(m), 163, 52, 154, 34, 26, wcol(m), 'center') + T(K.mood(m.heat), 163, 90, 154, 14, 9, m.heat >= 55 ? red : gold, 'center') + ui.bar(173, 107, 134, 5, m.heat, 100, m.heat >= 55 ? red : gold) + T(here ? 'YOU PLAY HIM THIS WEEK' : m.nights ? 'NIGHTS COMPARED ' + m.nights.w + '-' + m.nights.l : '', 163, 120, 154, 14, 7, here ? mint : dim, 'center');
    out += B(8, 154, 230, 78) + T('LAST MEETINGS', 16, 157, 214, 13, 8, gold) + (m.log.length ? '' : T('You have not lined up yet.', 16, 176, 214, 14, 8, dim)); m.log.slice(0, 3).forEach(function (g, i) { var y = 173 + i * 18; out += T(g.v === 'won' ? 'W' : g.v === 'lost' ? 'L' : '-', 16, y, 14, 16, 9, g.v === 'won' ? mint : g.v === 'lost' ? red : dim) + T(g.c, 34, y, 198, 16, 8); });
    var used = m.call || m.talked === (x.setup ? num(root.RBC27CareerRecruit.state() && root.RBC27CareerRecruit.state().week) : year(x) + num(x.m.gmlweek)); function done(fn) { return function () { if (!H.spend(1)) return; m.talked = x.setup ? num(root.RBC27CareerRecruit.state() && root.RBC27CareerRecruit.state().week) : year(x) + num(x.m.gmlweek); fn(); H.save(); H.refresh(); }; }
    out += H.button(ui.cell(T(m.call ? 'CALLED OUT' : 'CALL HIM OUT', 8, 4, 210, 15, 9) + T(here ? 'You line up against him this week. Win it big.' : 'Everybody compares your nights this week.', 8, 21, 214, 12, 6, dim)), 243, 154, 229, 37, used || x.time < 1 ? null : done(function () { callout(x, {n: m.n, pos: m.pos, team: m.team, uid: here && !x.setup ? n.uid : m.uid, ovr: m.ovr, lvl: m.lvl}); }), m.call ? 'j-selected' : 'j-tab', true, {'aria-label': 'CALL HIM OUT'});
    out += H.button(ui.cell(T('SQUASH IT', 8, 4, 210, 15, 9) + T('Shake hands. Cools it off and helps your name.', 8, 21, 214, 12, 6, dim)), 243, 195, 229, 37, used || x.time < 1 ? null : done(function () { m.heat = Math.max(0, m.heat - 35); if (m.heat < 12) m.on = 0; post(x.s, [speak('squash', m, told(m, me(x.s, x.m), x.pos, ''))], 0.2, 3); H.toast('You shook hands. The internet is disappointed.'); }), 'j-tab', true, {'aria-label': 'SQUASH IT'});
    return {title: 'YOU AND ' + K.last(m.n).toUpperCase(), extra: out, footer: foot(x)};
  });
})(typeof window !== 'undefined' ? window : globalThis);
