/*
 * RL 27 trade demand: the parts you see. The breaking news when you go public, the
 * phone call and the new jersey when a deal is done, and a home crowd that boos while
 * you want out. Everything else is rl27-trade.js (page) and rl27-trade-core.js (rules).
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, V = root.RL27ShowsArt, A = root.RL27PregameArt, H = root.RBC27Journey, C = root.RBC27Career, D = root.RBDefense, M = root.RBC27CareerMatchday, L = root.RBC27ProLeague, K = root.RL27TradeCore; if (!R || !S || !V || !A || !H || !C || !D || !L || !K || root.RL27Demand) return;
  var api = root.RL27Demand = {enabled: true, wants: wants, traded: traded, cold: cold}, num = S.num;
  var VANCE = {id: 'p0', seed: 1, name: 'RICK VANCE', skin: '#b9794e', hair: '#1d1714', style: 'slick', beard: true, jacket: '#22335c', shirt: '#f4f4f8', tie: '#b3262e'}, MARSH = {id: 'p1', seed: 2, name: 'LENA MARSH', skin: '#f0c6a4', hair: '#c98a2e', style: 'long', eye: [64, 124, 150], jacket: '#8a2146', shirt: '#f8f4f6'}, AGENT = {id: 'agent', seed: 13, skin: '#c98a5a', hair: '#1f1512', style: 'slick', glasses: true, jacket: '#2c3a5c', shirt: '#f8f4f6', tie: '#2f8a6a'};
  var GM = {id: 'gm', seed: 21, skin: '#e2b08a', hair: '#8d8a90', style: 'slick', jacket: '#33302f', shirt: '#eef0f6', tie: '#5b2333'}; // made up, like everybody who talks here
  var TALK = {win: 'I did not come here to lose every Sunday. Trade me.', ball: 'You are not using me. Send me to a team that will. Trade me.', pay: 'You know what I am worth and you are not paying it. Trade me.', fresh: 'It is nothing personal. I need a fresh start. Trade me.'};
  function who(x) { var n = x.pro && x.pro.player && x.pro.player.name || 'Jordan Hill', b = x.j.build || {}; return {name: n, last: n.split(' ').slice(1).join(' ') || n, no: b.number != null ? b.number : 7}; }
  function full(t) { return String(t.name + ' ' + t.mascot).toUpperCase(); }
  function strip(t, text, c) { var g = S.g, W = S.W, y = S.H - 26; g.fillStyle = c || '#a5182a'; g.fillRect(0, y, W, 26); g.fillStyle = '#fff'; g.fillRect(0, y, 92, 26); S.word('BREAKING', 46, y + 13.5, 11, '#a5182a', 'center', 84); S.word(text, 102, y + 13.5, 10, '#fff', 'left', W - 112); }
  // Two at the desk. who talks: 0 or 1, or -1.
  function desk(t, talk, crest, tone) {
    A.begin(); var B = A.B, w = B.w, z = V.theater({c: tone}, t), f = Math.round(B.h * 0.7); if (crest) A.crest(crest, z.x + z.w / 2, z.y + z.h / 2, z.w - 24, z.h - 16, 0.6); A.rect(0, 0, w, f, 'rgba(6,6,20,.3)'); [VANCE, MARSH].forEach(function (h, i) { V.person(h, Math.round(w * (0.3 + i * 0.4)), f + 1, t, i === talk, 1); }); V.counter(f, '#1d3f8a'); [VANCE, MARSH].forEach(function (h, i) { V.gesture(h, Math.round(w * (0.3 + i * 0.4)), f, t, i === talk, 1); }); A.end();
  }
  function talkers(lines, crest, tone, text, more) { // more: logos for the screen while the second line is said
     return {hold: 1100, sound: 'chime', draw: function (t) { var i = Math.min(lines.length - 1, Math.max(0, Math.floor((t - 300) / 3000))), on = t > 300 && (t - 300) % 3000 < 2100 && t < 300 + lines.length * 3000; desk(t, on ? lines[i][0] : -1, i && more && more.length ? more[Math.floor((t - 3300) / 1000) % more.length] : crest, tone); if (t > 300) V.caption(t - 300 - i * 3000, lines[i][0] ? 'LENA MARSH' : 'RICK VANCE', lines[i][1], S.H - 72); strip(t, text); }}; }
  function wants(x, r) { // you went public
    if (!api.enabled || S.active || !x.pro) return; var me = who(x), team = S.club(x.pro.club), crest = S.crest(x.pro.club, true), tone = '#' + team.primary, list = r.wants.slice(0, 3).map(function (id) { return {c: S.crest(id, true), t: S.club(id)}; }), why = K.WHY[r.why] || K.WHY.win, line = me.last.toUpperCase() + ' WANTS OUT';
    var Z = root.RL27DemandArt, W = S.W, face = S.face({map: x.p, pos: x.pos, state: x.s, shirt: '#22283a', helmet: '#ffffff'}), you = V.me(face, {id: 'demand', kind: 'suit', color: '#2a3350', shirt: '#f4f4f8', tie: '#' + team.primary}), o = {team: team, crest: crest, no: me.no, you: you, gm: GM}, down = 0;
    // What gets said in the office, and when. The jersey lands on "I'm done".
    var talk = [[0, me.last.toUpperCase(), TALK[r.why] || TALK.win, 2700], [1, 'THE GM', 'You signed a contract here. We are not moving you.', 2700], [0, me.last.toUpperCase(), 'Then I will tell everybody myself. I am done here.', 2600], [1, 'THE GM', 'You walk out that door and I cannot help you with the fans.', 2700]], from = 1000, LAND = from + talk[0][3] + talk[1][3] + 700;
    function part(t) { var at = t - from; for (var i = 0; i < talk.length; i++) { if (at < talk[i][3]) return {i: i, t: at}; at -= talk[i][3]; } return {i: talk.length - 1, t: talk[talk.length - 1][3] + at}; }
    var posts = [['BREAKING', me.last + ' wants a trade.', '#ff5b62'], ['YOUR AGENT', 'Do not answer anybody. I am on it.', '#7fe08a'], ['TEAM CHAT', '53 new messages', '#8fc7ff'], ['A FAN', 'I just bought this jersey!', '#ffe08a'], ['MOM', 'Call me.', '#ffb0d8']];
    S.open({label: 'Trade demand', done: function () { V.forget(); A.forget(); if (H.current && H.current() === 'tradeRequest') H.refresh(); }, scenes: [
      {hold: 1400, sound: 'open', auto: from + 10900, draw: function (t) { // his office
        var p = part(t), q = talk[p.i], on = t > from && p.t < Math.min(q[3] - 300, 300 + q[2].length * 34); o.talk = on ? q[0] : -1; o.drop = t < LAND ? -1 : Math.min(1, (t - LAND) / 480); o.since = t - LAND - 480; if (o.since > 0 && !down) { down = 1; S.sound('slam'); }
        A.begin(); Z.office(t, o); A.end(); V.bar(9, 9, 150, 16); S.word('THE GM\'S OFFICE, 9:40 PM', 84, 17.2, 7, '#ffe9b0', 'center', 138); if (t > from) V.caption(p.t, q[1], q[2], S.H - 50, q[0] ? '#ffb08f' : '#ffe08a');
      }},
      {hold: 2200, sound: 'ring', auto: 6600, draw: function (t) { // the phone
        A.begin(); var z = Z.phone(t, o); A.end(); var u = z.u, n = S.span(t, 900, 4200), seen = Math.round(18400000 * n * n); if (z.on) { S.word(me.name, z.x + 17 * u, z.y + 4 * u, 7, '#14161f', 'left', z.w - 18 * u); S.word('just now', z.x + 17 * u, z.y + 10 * u, 5.5, '#5b6178', 'left'); S.word(seen.toLocaleString('en-US'), z.x + 15 * u, z.y + 82 * u, 8, '#14161f', 'left', z.w - 18 * u); S.wrap('"' + why.t + '"', z.x + 4 * u, z.y + 95 * u, 6.8, '#14161f', z.w - 8 * u, 9); }
        S.word('IT IS OUT', 336, 24, 21, '#fff', 'center', 230); posts.forEach(function (v, i) { var k = Z.ease(S.span(t, 900 + i * 720, 380)), y = 46 + i * ((S.H - 62) / 5), hh = Math.min(33, (S.H - 62) / 5 - 5); if (k <= 0) return; S.fade(k, function () { V.bar(214 + (1 - k) * 90, y, 254, hh); S.g.fillStyle = v[2]; S.g.fillRect(216 + (1 - k) * 90, y + 1.5, 4, hh - 3); S.word(v[0], 227 + (1 - k) * 90, y + hh * 0.31, 7, v[2], 'left', 200); S.word(v[1], 227 + (1 - k) * 90, y + hh * 0.7, 9, '#fff', 'left', 234); }); });
      }},
      {hold: 2400, sound: 'slam', draw: function (t) { // the logo comes apart behind you
        A.begin(); Z.split(t, o); A.end(); var g = S.g, a = Z.ease(S.span(t, 1000, 320)), b = Z.ease(S.span(t, 1160, 320)); g.save(); g.beginPath(); g.rect(232, 0, W, S.H); g.clip(); if (a > 0) { g.fillStyle = '#0c0d18'; g.fillRect(W + 10 - 248 * a, 40, 260, 34); S.word(me.last.toUpperCase(), W + 22 - 248 * a, 58, 25, '#fff', 'left', 218); } if (b > 0) { g.fillStyle = '#a5182a'; g.fillRect(W + 10 - 248 * b, 76, 260, 30); S.word('DEMANDS A TRADE', W + 22 - 248 * b, 92, 20, '#ffe08a', 'left', 218); } g.restore();
        S.fade(S.span(t, 1650, 300), function () { S.word(list.length ? 'WHERE HE WANTS TO GO' : 'HE WILL GO ANYWHERE', 354, 121, 9, '#fff', 'center', 226); });
        list.forEach(function (q, i) { var p = S.pop(S.span(t, 1900 + i * 300, 350)), X = 354 + (i - (list.length - 1) / 2) * 76; if (p <= 0) return; V.bar(X - 34, 131, 68, 62, S.css(S.mix(S.rgb(q.t.primary), [0, 0, 0], 0.35))); S.badge(q.c.img || q.c, X, 157, 38 * p); S.word(String(q.t.mascot).toUpperCase(), X, 185, 6.5, '#fff', 'center', 62); }); strip(t, line);
      }},
      talkers([[1, 'He told the ' + team.mascot + ' to their face, and then he told everybody else. ' + why.news], [0, list.length ? 'You do not name teams unless somebody already picked up the phone.' : 'When a man says anywhere, he means it.']], crest, tone, line, list.map(function (q) { return q.c; })),
      {hold: 3000, sound: 'card', draw: function (t) { // your locker
        A.begin(); var z = Z.locker(t, o); A.end(); S.word(me.last.toUpperCase(), z.x, z.y, 9, z.off ? '#8a8fa6' : '#fff', 'center', z.w); if (t > 2600 && down < 2) { down = 2; S.sound('slam'); } S.fade(S.span(t, 3000, 500), function () { V.bar(84, S.H - 60, 312, 40); S.word('NOW YOU WAIT FOR THE CALL', W / 2, S.H - 46, 13, '#ffe08a', 'center', 296); S.word('Every game you play from here makes your price go up or down.', W / 2, S.H - 29, 8, '#fff', 'center', 296); });
      }}
    ]});
  }
  function traded(x, from, to, deal) { // the call, then the jersey
    if (!api.enabled || S.active || !x || !x.pro) return; var me = who(x), a = S.club(from), b = S.club(to), ca = S.crest(from, true), cb = S.crest(to, true), tone = '#' + b.primary, face = S.face({map: x.p, pos: x.pos, state: x.s, shirt: '#22283a', helmet: '#ffffff'}), you = V.me(face, {id: 'traded', kind: 'suit', color: '#2a3350', shirt: '#f4f4f8', tie: '#c9a24a'}), back = deal ? deal.get.concat(deal.picks).slice(0, 3) : [], say = 'It is done. Pack a bag. You are going to the ' + b.mascot + '.', line = 'TRADE: ' + me.last.toUpperCase() + ' TO THE ' + String(b.mascot).toUpperCase();
    S.open({label: 'Traded', done: function () { V.forget(); A.forget(); }, scenes: [
      {hold: 1200, sound: 'ring', draw: function (t) {
        A.begin(); var B = A.B, w = B.w, f = V.livingroom(t, true), base = f + 6; V.person(you, Math.round(w * 0.3), base, t, false, 1); V.person(AGENT, Math.round(w * 0.72), base, t, t > 400 && t < 3000, 1); A.rect(Math.round(w * 0.51) - 1, 0, 3, B.h, [232, 200, 112]); A.end(); V.bar(9, 9, 130, 16); S.word(me.last.toUpperCase(), 74, 17, 8, '#fff', 'center', 118); V.bar(258, 9, 130, 16); S.word('YOUR AGENT', 323, 17, 8, '#fff', 'center', 118); if (t > 400) V.caption(t - 400, 'YOUR AGENT', say, S.H - 58);
      }},
      {hold: 2200, sound: 'win', enter: function () { S.confetti(['#' + b.primary, '#' + b.secondary, '#ffffff', '#ffe08a'], 90); }, draw: function (t) {
        var W = S.W, out = S.span(t, 500, 500), k = S.pop(S.span(t, 1000, 500)); S.hall(t > 900 ? tone : '#' + a.primary, 1.4, [122]); if (out < 1) { S.g.save(); S.g.globalAlpha = 1 - out; S.shirt(122 - out * 160, 50, 124, a.primary, a.secondary, me.no, me.last); S.g.restore(); } if (k > 0) S.shirt(122, 50 + (1 - k) * 30, 124 * Math.max(0.05, k), b.primary, b.secondary, me.no, me.last); S.crowd();
        S.fade(S.span(t, 1100, 300), function () { V.bar(226, 34, 240, 58, S.css(S.mix(S.rgb(b.primary), [0, 0, 0], 0.35))); S.badge(ca.img || ca, 256, 63, 34, 0.55); S.word('>', 284, 63, 16, '#ffe08a', 'center'); S.badge(cb.img || cb, 318, 63, 44); S.word('NEW TEAM', 346, 52, 8, '#ffe9b0', 'left', 114); S.word(String(b.mascot).toUpperCase(), 346, 70, 13, '#fff', 'left', 114); });
        if (back.length) S.fade(S.span(t, 1600, 300), function () { V.bar(226, 100, 240, 20 + back.length * 15); S.word('THE ' + String(a.mascot).toUpperCase() + ' GET', 236, 110, 7.5, '#ffe08a', 'left', 220); back.forEach(function (v, i) { S.word(v, 236, 124 + i * 15, 8.5, '#fff', 'left', 220); }); }); strip(t, line);
      }},
      talkers([[0, (deal && deal.gap >= 0 ? 'He starts right away. ' : 'He will have to win the job. ') + 'The ' + b.mascot + ' just got better.'], [1, 'And circle the next time he plays the ' + a.mascot + '. I know I did.']], cb, tone, line)
    ]});
  }
  // ---- Your own crowd, while you want out ------------------------------------------------------------------------
  function cold(c) { // this game: does the home crowd want you gone?
    if (c.rl27Cold != null) return c.rl27Cold; c.rl27Cold = false; try { if (R.online() || root.RL27OT7 && root.RL27OT7.run || num(c.gmlhuman_team) !== 1) return false; if (!H.proMatch || !H.proMatch()) return false; var m = C.master(), s = C.state(m), r = s && s.journey && s.journey.trade27, q = r && L.careerStatus(m); c.rl27Cold = !!(r && r.loud && num(r.heat) >= 35 && q && r.club === q.club); } catch (_) {} return c.rl27Cold;
  }
  R.modifiers('match.step').add('rl27Demand', function (v, c) {
    try { if (!api.enabled || !c || num(c.gmlstate) !== 2 || c.rl27Hiss === c.gmlplaystart_time || !cold(c) || c.rl27Bad && c.rl27Bad.o && c.rl27Bad.o.ex) return v; var b = D.ball(); if (!b || num(b.gmlstate) !== 5 || !b.gmlholder || b.gmlholder === -4) return v; var p = root.GetWithArray(b.gmlholder)[0]; if (!p || !M || !M.mine(p, c)) return v; c.rl27Hiss = c.gmlplaystart_time; if (Math.random() < 0.55) { root.gml_Script_s_sound_audience_dis(p, p); root.gml_Script_s_fieldtxt(p, p, 'BOOOO!'); } } catch (_) {} return v;
  });
})(typeof window !== 'undefined' ? window : globalThis);
