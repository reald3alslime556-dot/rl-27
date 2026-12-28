/*
 * RL 27 revenge games: your old teams remember you.
 *
 * Every team your player leaves (transfer portal, trades, cuts, free agency)
 * is kept in journey.ex27. When you play one of them the week gets the
 * rivalry treatment (rl27-beef.js asks of()), the crowd gives you a tribute
 * or lets you have it, they boo your touches when you are the visitor, and a
 * win gets talked about. Words: rl27-revenge-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27RevengeCore, C = root.RBC27Career, H = root.RBC27Journey, F = root.RL27Film, D = root.RBDefense, M = root.RBC27CareerMatchday, ID = 'rl27Revenge', rnd = Math.random; if (!R || !S || !K || !C || !H || !F || !D || root.RL27Revenge) return;
  var api = root.RL27Revenge = {enabled: true, of: of, track: track, scene: scene, acts: K.ACTS}, num = S.num;
  function of(s, pro, id) { var e = api.enabled && s && s.journey && K.find(s.journey.ex27, pro, id); if (!e) return null; return Object.assign({mood: K.feel(e, s.journey.social && s.journey.social.rep)}, e); }
  function here(x) { return x.pro ? x.pro.club >= 0 && !x.pro.retired ? {pro: 1, id: x.pro.club, name: String(root.RBC27Franchise.club(x.pro.club).mascot)} : null : {pro: 0, id: num(x.m.gmlmyteam_id, -1), name: String(C.get(x.m.gmlmyteam, 'name') || '')}; }
  function track(x) { // notices that you play somewhere else now
    if (!x || x.preview || x.setup || x.j.retired) return; var h = here(x), was = x.j.home27, y = x.pro ? num(x.pro.year) : num(x.m.gmlyear, 1); if (!h || h.id < 0 || !h.name) return;
    if (was && was.pro === h.pro && was.id === h.id) return; var t = (x.j.titles27 || []).filter(function (q) { return q.kind === (was && was.pro ? 'nfl' : 'nat'); }).length;
    if (was && was.pro === h.pro) { x.j.ex27 = K.note(x.j.ex27, {pro: was.pro, id: was.id, name: was.name, how: x.j.left27 && x.j.left27.id === was.id ? x.j.left27.how : 'left', yrs: Math.max(1, y - num(was.y, y) + (was.pro ? 0 : 1)), titles: t}); delete x.j.left27; }
    if (x.j.ex27) x.j.ex27 = x.j.ex27.filter(function (q) { return !(q.pro === h.pro && q.id === h.id); }); x.j.home27 = Object.assign(h, {y: y});
  }
  root.setInterval(function () { try { if (root.room_get_name(root.g_pBuiltIn.get_current_room()) !== 'rm_home' || R.online()) return; var x = H.context(); if (x) track(x); } catch (_) {} }, 4000);
  H.week('rl27revenge', function (x) { track(x); });

  // The big screen before kickoff: your old plays with a nice song, or a crowd full of signs.
  var SIGNS = ['WHO?', 'NEVER LIKED YOU', 'THANKS FOR NOTHING', 'WE KEPT THE RECEIPT', 'BOOOOO', 'WRONG SIDELINE', '{L} WHO?', 'BENCH WARMER'];
  function scene(o, kits) { // the draw function rl27-beef.js puts in its show
    var e = o.ex, love = e.mood === 'love', play = {QB: 'throw', RB: 'run', WR: 'catch', TE: 'catch', OL: 'block', EDGE: 'sack', DL: 'sack'}[o.pos] || 'tackle';
    return function (t) {
      var g = S.g, W = S.W, H0 = S.H; if (love) {
        g.fillStyle = '#07060d'; g.fillRect(0, 0, W, H0); g.save(); g.beginPath(); g.rect(60, 40, 360, H0 - 104); g.clip(); g.save(); g.translate(60, 40 - (H0 * 0.75 - (H0 - 104)) * 0.7); g.scale(0.75, 0.75); F.play(play, true, t % F.MS, kits, null); g.restore(); g.restore(); g.strokeStyle = '#5b6178'; g.lineWidth = 5; g.strokeRect(58, 38, 364, H0 - 100); S.crowd();
        S.word('THANK YOU, ' + String(o.last || '').toUpperCase(), W / 2, 22, 15, '#ffe08a', 'center', 360); S.fade(S.span(t, 700, 500), function () { S.word(e.yrs + (e.yrs === 1 ? ' SEASON' : ' SEASONS') + ' WITH ' + e.name.toUpperCase(), W / 2, H0 - 48, 9, '#fff', 'center', 420); });
      } else {
        S.stadium(kits[1].shirt, t); g.fillStyle = 'rgba(5,4,12,.35)'; g.fillRect(0, 0, W, H0); for (var i = 0; i < 8; i++) { var k = S.pop(S.span(t, 150 + i * 160, 300)), x = 66 + (i % 4) * 116, y = 86 + Math.floor(i / 4) * 62 + Math.sin(t / 240 + i * 1.7) * 4, s = SIGNS[i].replace('{L}', String(o.last || '').toUpperCase()); if (k <= 0) continue; g.save(); g.translate(x, y); g.rotate(Math.sin(t / 400 + i) * 0.06); g.scale(k, k); g.fillStyle = '#6b4a2a'; g.fillRect(-2, 12, 4, 30); g.fillStyle = i % 3 ? '#f6f1e2' : '#ffe08a'; g.fillRect(-50, -15, 100, 30); S.word(s, 0, 0, 9, '#1a1420', 'center', 92); g.restore(); }
        S.crowd(); S.word('WELCOME BACK, ' + String(o.last || '').toUpperCase(), W / 2, 24, 17, '#ff8f80', 'center', 360); S.word('THEY REMEMBER YOU', W / 2, 44, 9, '#fff', 'center');
      }
    };
  }

  // ---- In the game: they boo every touch ----------------------------------------------------------------------
  R.modifiers('match.step').add(ID, function (v, c) {
    try {
      var g = c && c.rl27Bad, o = g && g.o; if (!o || !o.ex || num(c.gmlstate) !== 2 || c.rl27Booed === c.gmlplaystart_time) return v; var b = D.ball(); if (!b || num(b.gmlstate) !== 5 || !b.gmlholder || b.gmlholder === -4) return v; var p = root.GetWithArray(b.gmlholder)[0]; if (!p || !M || !M.mine(p, c)) return v;
      c.rl27Booed = c.gmlplaystart_time; if (num(c.gmlhuman_team) === 1) return v; root.gml_Script_s_sound_audience_dis(p, p); root.gml_Script_s_fieldtxt(p, p, 'BOOOO!');
    } catch (_) {} return v;
  });
  if (R.matchEnd) R.matchEnd.listen('rl27/revenge', {before: function () { try { var c = R.controller(), g = c && c.rl27Bad, o = g && g.o, h; if (!o || !o.ex || !o.s) return; h = num(c.gmlhuman_team); var q = {o: o, w: num(c.gmlteam_score[h]) - num(c.gmlteam_score[1 - h])}; root.setTimeout(function () { try { settle(q); } catch (e) { console.warn('[RL27] revenge', e); } }, 60); } catch (_) {} }});
  function settle(q) {
    if (!q || !q.o || !q.w) return; var s = q.o.s, F2 = root.RL27Fans, won = q.w > 0, e = K.find(s.journey.ex27, q.o.pro, q.o.b); if (!F2) return; F2.apply(s, {fans: F2.shares(won ? 1.25 : 0, num(s.journey.social && s.journey.social.fans)), rep: won ? 3 : -1}, null);
    F2.add(s, [{kind: 'crowd', mood: won ? 'win' : 'loss', who: won ? '@nachos_n_stats' : '@' + String(q.o.them).replace(/[^A-Za-z]/g, '') + 'Forever', tag: '', text: K.say(won ? 'win' : 'loss', {last: q.o.last, them: q.o.them}, rnd())}]); if (e) e[won ? 'w' : 'l'] = num(e[won ? 'w' : 'l']) + 1;
  }
  api.settle = settle;
})(typeof window !== 'undefined' ? window : globalThis);
