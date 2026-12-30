/*
 * RL 27 1-on-1 ladder (career). Ten men above you, one official match a week, the
 * man right above you every time. At the top there is a belt, and then they come for you.
 * Played with rl27-oneone.js. High school: made-up players in your class. After that
 * the best receivers or corners in football. MORE > GAME MODES > 1-ON-1 LADDER.
 * Saved in journey.ladder27. Rules: rl27-ladder-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27LadderCore, O = root.RL27OneOne, V = root.RL27ShowsArt, A = root.RL27PregameArt, Z = root.RL27RoleArt, C = root.RBC27Career, H = root.RBC27Journey; if (!R || !S || !K || !O || !V || !A || !Z || !C || !H || !H.ui || root.RL27Ladder) return;
  var api = root.RL27Ladder = {line: line, start: start, climb: climb, settle: settle}, num = S.num, ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df', red = '#ffa28f', loading = false, bad = false;
  function last(n) { var p = String(n).split(' '); return p.length > 1 ? p.slice(1).join(' ') : n; }
  function hs(x) { return !!x.setup; }
  function side(x) { return ['DB', 'S'].indexOf(x.pos) >= 0 ? 'DB' : 'WR'; }
  function stamp(x) { var st = hs(x) && root.RBC27CareerRecruit && root.RBC27CareerRecruit.state(); return hs(x) ? 'h' + num(x.s.season, 1) + '.' + num(st && st.week) : x.pro ? 'p' + x.pro.year + '.' + x.pro.week : 'c' + num(x.m.gmlyear) + '.' + num(x.m.gmlweek); }
  function save(x) { if (hs(x)) C.hsKeep(x.s, root.RBC27CareerRecruit.state()); else H.save(); }
  function book(x) { // yours, or a new one. Leaving high school starts you over against the pros.
    var b = x.j.ladder27, lvl = hs(x) ? 'hs' : 'pro', want = side(x) === 'WR' ? 'DB' : 'WR', me = O.career(x, side(x)); if (b && b.lvl === lvl && b.side === side(x) && b.men && b.men.length === K.SIZE) return b;
    function make(all) { var n = K.build(side(x), all, me.n); if (!n) return null; n.lvl = lvl; n.top = b ? num(b.top) : 0; x.j.ladder27 = n; save(x); return n; }
    if (hs(x)) { var l = [], seen = {}, i, q; for (i = 0; i < 60 && l.length < 11; i++) { q = root.RL27FoesCore.local(['EAST', 'WEST', 'NORTH', 'SOUTH', 'CENTRAL', 'VALLEY'][i % 6] + (x.s.school ? x.s.school.name : ''), want, i); if (!q || seen[q.n]) continue; seen[q.n] = 1; l.push({n: q.n, skin: q.skin, team: ['East', 'West', 'North', 'South', 'Central', 'Valley'][i % 6], color: ['#8a2146', '#1d5a8c', '#2f7a4a', '#a8622a', '#5b3fa8'][i % 5]}); } l.forEach(function (p, k) { p.ovr = Math.round(97 - k * 2.6); }); return make(l); }
    if (!loading && root.RL27Buzz) { loading = true; bad = false; root.RL27Buzz.everyone().then(function (l) { loading = false; var y = H.context(), all = l.filter(function (p) { return (/^(CB|DB)$/.test(p.pos) ? 'DB' : p.pos) === want; }).sort(function (a, c) { return c.ovr - a.ovr; }).map(function (p) { var c = root.RL27Buzz.club(p.uid) || {}; return {n: p.name, ovr: p.ovr, skin: p.skin, uid: p.uid, color: '#' + String(c.primary || '24407a').replace('#', ''), team: String(c.mascot || '')}; }); if (y) { x = y; bad = !make(all); } if (H.current && H.current() === 'ladder27') H.refresh(); }).catch(function () { loading = false; bad = true; if (H.current && H.current() === 'ladder27') H.refresh(); }); } return null;
  }
  function line(x) { var b = x.j.ladder27; return !b || !b.men ? 'Ten men. One belt. Start climbing' : b.at === 1 ? 'You have the belt. ' + (b.def ? b.def + (b.def === 1 ? ' defense' : ' defenses') : 'They are coming for it') : b.at > K.SIZE ? 'Next: ' + K.next(b).n : 'Number ' + b.at + '. Next: ' + K.next(b).n; }

  // ---- The match --------------------------------------------------------------------------------------------------------
  function start(x) {
    var b = book(x), foe = b && K.next(b), k = stamp(x); if (!foe || K.done(b, k)) return false; var me = O.career(x, side(x)); foe = Object.assign({}, foe, {pos: b.side === 'WR' ? 'DB' : 'WR'}); if (O.same(foe.color, me.color)) foe.color = '#6b7080';
    return O.start({me: me, foe: foe, sheet: O.sheet(x), hub: !hs(x), cover: hs(x), done: function (win, q) { back(x, win === null ? null : function (y) { return settle(y, win, q.pts, k); }); }});
  }
  function back(x, then) { // the career pages again, then the ladder
    if (hs(x)) O.home(x); var n = 0, t = root.setInterval(function () { var y = null; try { y = H.context(); } catch (_) {} if (++n > 80) return root.clearInterval(t); if (!y || hs(x) && H.current() !== 'menu27') return; root.clearInterval(t); H.open('ladder27'); if (then) then(H.context() || y); }, 120);
  }
  function settle(x, win, pts, k) {
    var b = book(x), was = K.board(b).map(function (m) { return m; }), r = K.play(b, win, k, pts), p = K.pay(r), F = root.RL27Fans, me = hs(x) ? x.s.lname : last(O.career(x, side(x)).n); if (F) { F.apply(x.s, {fans: F.shares(p.fans, num(x.j.social && x.j.social.fans)), rep: p.rep}); if (r.belt || r.lost || r.kept) F.add(x.s, [{kind: 'crowd', mood: r.lost ? 'loss' : 'win', who: '@nachos_n_stats', tag: '', text: r.belt ? me + ' HAS THE 1-ON-1 BELT. He went through ten guys to get it.' : r.kept ? me + ' kept the belt. That is ' + b.def + (b.def === 1 ? ' defense.' : ' in a row.') : me + ' lost the belt to ' + r.foe + '. Oh no.'}]); } save(x); climb(x, r, was); return r;
  }
  function climb(x, r, was) {
    var b = book(x), me = O.career(x, side(x)), now = K.board(b), k = me.color || '#24407a', scenes = [{hold: 1900, sound: r.won ? 'win' : 'low', draw: function (t) {
      var W = S.W, h = Math.min(18, (S.H - 50) / 11), e = S.smooth(S.span(t, 700, 800)); S.hall(r.won ? '#1d5a46' : '#4a2436', 1.1, [W / 2]); S.word(r.belt ? 'TO THE TOP' : r.kept ? 'STILL YOURS' : r.won ? 'MOVING UP' : r.lost ? 'THE BELT IS GONE' : 'TRY AGAIN NEXT WEEK', W / 2, 17, 15, '#ffe08a', 'center', 330);
      function at(m) { return m ? now.findIndex(function (q) { return q && q.n === m.n; }) : now.indexOf(null); } was.slice().map(function (m, i) { return {m: m, i: i, to: at(m)}; }).sort(function (a) { return a.m ? -1 : 1; }).forEach(function (z) { var y = 32 + (z.i + (z.to - z.i) * e) * h; S.g.fillStyle = z.m ? 'rgba(10,12,24,.86)' : S.css(S.floor(k)); S.g.fillRect(z.m ? 110 : 100, y, z.m ? 260 : 280, h - 2); var rank = Math.round(z.i + (z.to - z.i) * e) + 1; S.word(rank > K.SIZE ? '-' : rank, 126, y + h / 2 - 0.5, 9, rank === 1 ? '#ffe08a' : '#cfe3ff', 'center'); S.word(z.m ? z.m.n : me.n.toUpperCase(), 144, y + h / 2 - 0.5, z.m ? 8.5 : 10, '#fff', 'left', 180); S.word(z.m ? z.m.ovr : 'YOU', 362, y + h / 2 - 0.5, 8.5, z.m ? '#ffe9b0' : '#fff', 'right'); });
    }}];
    if (r.belt) scenes.push({hold: 1700, sound: 'slam', enter: function () { S.confetti(['#ffd45a', '#ffffff', k], 130); }, draw: function (t) { S.hall('#6b4a12', 1.7, [S.W / 2]); var K2 = S.out(S.span(t, 0, 450)); A.begin(true); A.clear(); Z.belt(A.B.w >> 1, Math.round(A.B.h * 0.5 - (1 - K2) * 60), t); A.end(); S.word('THE BEST THERE IS', S.W / 2, 26, 21, '#ffe08a', 'center', 330); S.fade(S.span(t, 500, 300), function () { S.word(me.n.toUpperCase(), S.W / 2, S.H * 0.74, 15, '#fff', 'center', 420); S.word('Now everybody wants a shot at you.', S.W / 2, S.H * 0.74 + 18, 8.5, '#ffe9b0', 'center', 420); }); }});
    return S.open({label: '1-on-1 ladder', done: function () { V.forget(); A.forget(); if (H.current && H.current()) H.refresh(); }, scenes: scenes});
  }

  // ---- The page -----------------------------------------------------------------------------------------------------------
  H.page('ladder27', function (x) {
    var b = book(x); if (!b) return {title: '1-ON-1 LADDER', extra: T(bad ? 'Could not get the list. Go back and try again.' : 'GETTING THE LIST...', 10, 126, 460, 20, 10, dim, 'center')}; var me = O.career(x, side(x)), foe = K.next(b), over = K.done(b, stamp(x)), h = 17.6, out = B(8, 33, 270, 198);
    K.board(b).forEach(function (m, i) { var y = 35 + i * h, up = m && m === foe; out += (m ? up ? B(10, y, 266, h - 1.4, 'rgba(255,218,118,.18)') : '' : B(10, y, 266, h - 1.4, '#1f6b52')) + T(i >= K.SIZE ? '-' : i + 1, 14, y, 20, h - 2, 9, i ? dim : gold, 'center') + T(m ? m.n : me.n.toUpperCase(), 40, y, 150, h - 2, m ? 8.5 : 9.5, '#fff') + T(m ? m.team : 'YOU', 178, y, 66, h - 2, 6.5, m ? dim : '#fff', 'right') + T(m ? m.ovr : me.ovr, 248, y, 24, h - 2, 9, m && m.ovr >= 90 ? mint : '#fff', 'right'); });
    out += B(284, 33, 188, 96) + T(b.at === 1 ? 'YOU HAVE THE BELT' : 'NEXT UP', 292, 38, 172, 14, 8.5, b.at === 1 ? gold : dim) + T(foe.n, 292, 55, 172, 18, foe.n.length > 16 ? 9.5 : 12, '#fff') + T((b.side === 'WR' ? 'CORNER' : 'RECEIVER') + '   ' + foe.ovr + ' OVR', 292, 76, 172, 14, 8, gold) + T(foe.team, 292, 92, 172, 14, 8, dim) + T(b.at === 1 ? 'He wants your belt.' : 'Beat him and take number ' + (b.at - 1) + '.', 292, 109, 172, 14, 7, mint);
    out += B(284, 135, 188, 96) + T('LADDER RECORD', 292, 141, 100, 16, 7.5, dim) + T(b.w + '-' + b.l, 392, 139, 72, 18, 12, '#fff', 'right') + T('BELTS WON', 292, 161, 100, 16, 7.5, dim) + T(num(b.top), 392, 159, 72, 18, 12, gold, 'right') + T('DEFENSES', 292, 181, 100, 16, 7.5, dim) + T(num(b.def), 392, 179, 72, 18, 12, '#fff', 'right') + (b.log[0] ? T((b.log[0].w ? 'Beat ' : 'Lost to ') + b.log[0].n + ' ' + b.log[0].p.join('-'), 292, 206, 172, 16, 7, b.log[0].w ? mint : red) : T('One official match a week.', 292, 206, 172, 16, 7, dim));
    return {title: '1-ON-1 LADDER', extra: out, footer: T(over ? 'Come back after your next game.' : '', 142, 238, 144, 28, 6.5, dim, 'right') + H.button(over ? 'PLAYED THIS WEEK' : b.at === 1 ? 'DEFEND THE BELT' : 'CHALLENGE HIM', 290, 238, 182, 28, over ? null : function () { if (!start(H.context() || x)) H.toast('Could not start the match.'); }, 'rbc-ui-pick')};
  });
})(typeof window !== 'undefined' ? window : globalThis);
