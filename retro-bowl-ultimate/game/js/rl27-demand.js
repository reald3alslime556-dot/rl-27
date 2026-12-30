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
  function who(x) { var n = x.pro && x.pro.player && x.pro.player.name || 'Jordan Hill', b = x.j.build || {}; return {name: n, last: n.split(' ').slice(1).join(' ') || n, no: b.number != null ? b.number : 7}; }
  function full(t) { return String(t.name + ' ' + t.mascot).toUpperCase(); }
  function strip(t, text, c) { var g = S.g, W = S.W, y = S.H - 26; g.fillStyle = c || '#a5182a'; g.fillRect(0, y, W, 26); g.fillStyle = '#fff'; g.fillRect(0, y, 92, 26); S.word('BREAKING', 46, y + 13.5, 11, '#a5182a', 'center', 84); S.word(text, 102, y + 13.5, 10, '#fff', 'left', W - 112); }
  // Two at the desk. who talks: 0 or 1, or -1.
  function desk(t, talk, crest, tone) {
    A.begin(); var B = A.B, w = B.w, z = V.theater({c: tone}, t), f = Math.round(B.h * 0.7); if (crest) A.crest(crest, z.x + z.w / 2, z.y + z.h / 2, z.w - 24, z.h - 16, 0.6); A.rect(0, 0, w, f, 'rgba(6,6,20,.3)'); [VANCE, MARSH].forEach(function (h, i) { V.person(h, Math.round(w * (0.3 + i * 0.4)), f + 1, t, i === talk, 1); }); V.counter(f, '#1d3f8a'); [VANCE, MARSH].forEach(function (h, i) { V.gesture(h, Math.round(w * (0.3 + i * 0.4)), f, t, i === talk, 1); }); A.end();
  }
  function talkers(lines, crest, tone, text) { return {hold: 1100, sound: 'chime', draw: function (t) { var i = Math.min(lines.length - 1, Math.max(0, Math.floor((t - 300) / 3000))), on = t > 300 && (t - 300) % 3000 < 2100 && t < 300 + lines.length * 3000; desk(t, on ? lines[i][0] : -1, crest, tone); if (t > 300) V.caption(t - 300 - i * 3000, lines[i][0] ? 'LENA MARSH' : 'RICK VANCE', lines[i][1], S.H - 72); strip(t, text); }}; }
  function wants(x, r) { // you went public
    if (!api.enabled || S.active || !x.pro) return; var me = who(x), team = S.club(x.pro.club), crest = S.crest(x.pro.club, true), tone = '#' + team.primary, list = r.wants.slice(0, 3).map(function (id) { return {c: S.crest(id, true), t: S.club(id)}; }), why = K.WHY[r.why] || K.WHY.win, line = me.last.toUpperCase() + ' WANTS OUT';
    S.open({label: 'Trade demand', done: function () { V.forget(); A.forget(); if (H.current && H.current() === 'tradeRequest') H.refresh(); }, scenes: [
      {hold: 1500, sound: 'slam', draw: function (t) {
        var W = S.W, k = S.pop(S.span(t, 100, 450)), drop = S.span(t, 1400, 500), g = S.g; S.hall(tone, 1.1, [120]); g.save(); g.translate(0, drop * drop * 16); S.shirt(122, 44, 118 * k, team.primary, team.secondary, me.no, me.last); g.restore(); if (t > 1400) { g.strokeStyle = '#a5182a'; g.lineWidth = 6; var n = S.span(t, 1400, 260); g.beginPath(); g.moveTo(70, 70); g.lineTo(70 + 104 * n, 70 + 104 * n); g.stroke(); }
        S.fade(S.span(t, 350, 300), function () { V.bar(226, 30, 240, 48, '#a5182a'); S.word(me.last.toUpperCase(), 346, 44, 17, '#fff', 'center', 226); S.word('DEMANDS A TRADE', 346, 64, 15, '#ffe08a', 'center', 226); });
        S.fade(S.span(t, 800, 300), function () { S.word('"' + why.t + '"', 346, 92, 11, '#fff', 'center', 236); }); S.word(list.length ? 'HIS LIST' : 'HE WILL GO ANYWHERE', 346, 110, 8, '#cfd8ff', 'center', 226);
        list.forEach(function (q, i) { var p = S.pop(S.span(t, 1300 + i * 350, 350)), X = 346 + (i - (list.length - 1) / 2) * 78; if (p <= 0) return; V.bar(X - 34, 120, 68, 58, S.css(S.mix(S.rgb(q.t.primary), [0, 0, 0], 0.35))); S.badge(q.c.img || q.c, X, 144, 36 * p); S.word(String(i + 1), X - 27, 128, 9, '#ffe08a', 'center'); S.word(String(q.t.mascot).toUpperCase(), X, 171, 6.5, '#fff', 'center', 62); }); strip(t, line);
      }},
      talkers([[1, 'He told the ' + team.mascot + ' this morning, and then he told everybody else. ' + why.news], [0, list.length ? 'You do not name teams unless somebody already picked up the phone.' : 'When a man says anywhere, he means it.']], crest, tone, line)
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
