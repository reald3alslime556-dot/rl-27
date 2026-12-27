/*
 * RL 27 Signing Day: the hat ceremony. Up to four recruits off your board who
 * had not picked a school sit down with three hats. dynasty/recruit-screen.js
 * calls before() when the offseason opens and show() once the class is signed.
 * Nothing here changes a result.
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, Core = root.RBC27RecruitCore, K = root.RL27ScoutCore; if (!S || !Core || !K || root.RL27Hats) return;
  var MOST = 4;
  function waiting(pool) { return pool.prospects.filter(function (p) { return p.board && p.status === 0 && p.kind !== 'T' && !Core.isOut(p, pool.user.uid); }).sort(function (a, b) { return b.stars - a.stars || b.user - a.user; }).slice(0, 12).map(function (p) { return p.id; }); }
  // The three hats: who he was closest to, and always the one he picks.
  function hats(p, me) { var list = Core.race(p, me).map(function (x) { return x[0]; }).filter(function (u) { return u !== p.to; }), out = list.slice(0, 2); if (me !== p.to && out.indexOf(me) < 0 && list.indexOf(me) >= 0) out[out.length - 1] = me; out.splice(K.hash('hat:' + p.id + p.name) % (out.length + 1), 0, p.to); return out; }
  function hat(x, y, k, color, crest, lift, worn) { // a cap, front on
    var g = S.g, c = S.rgb(color); y -= lift || 0; if (!worn) { g.fillStyle = 'rgba(0,0,0,.3)'; g.beginPath(); g.ellipse(x, y + 12 * k + (lift || 0), 19 * k, 3 * k, 0, 0, 7); g.fill(); } g.fillStyle = S.css(c); g.beginPath(); g.moveTo(x - 15 * k, y + 5 * k); g.quadraticCurveTo(x - 15 * k, y - 14 * k, x, y - 14 * k); g.quadraticCurveTo(x + 15 * k, y - 14 * k, x + 15 * k, y + 5 * k); g.closePath(); g.fill(); g.fillStyle = S.css(S.mix(c, [255, 255, 255], 0.18)); g.fillRect(x - 2 * k, y - 16 * k, 4 * k, 2.5 * k); g.fillStyle = S.css(S.mix(c, [0, 0, 0], 0.3)); g.beginPath(); g.ellipse(x, y + 6 * k, 18 * k, 4.5 * k, 0, 0, 7); g.fill(); S.badge(crest && crest.img, x, y - 4 * k, 17 * k, 1);
  }
  function show(c, ids, done) {
    var pool = c.pool, me = pool.user.uid, list = ids.map(function (id) { return pool.prospects.filter(function (p) { return p.id === id; })[0]; }).filter(function (p) { return p && p.status === 2 && p.to >= 0 && !p.walkOn; }).sort(function (a, b) { return (b.to === me) - (a.to === me) || b.stars - a.stars; });
    // Yours and the ones that got away, best last.
    list = list.filter(function (p) { return p.stars >= 3 || p.to === me; }).slice(0, MOST).sort(function (a, b) { return a.stars - b.stars; }); if (!list.length || S.active) return done();
    S.kits().then(function (kits) {
      var W = S.W, scenes = [{hold: 800, auto: 2600, sound: 'open', draw: function (t) { S.hall('#24407a', 1.2, [W / 2]); S.crowd(); S.fade(S.span(t, 150, 500), function () { S.word('SIGNING DAY', W / 2, S.H * 0.36, 32, '#ffe08a', 'center'); S.word(list.length + (list.length === 1 ? ' RECRUIT YOU WANTED IS ABOUT TO PICK A HAT' : ' RECRUITS YOU WANTED ARE ABOUT TO PICK A HAT'), W / 2, S.H * 0.36 + 32, 9, '#fff', 'center', 440); }); }}];
      list.forEach(function (p) {
        var map = S.stranger(p.name, p.id % 3), plain = S.face({map: map, pos: p.pos, shirt: '#2a2a36', helmet: '#2a2a36'}), uids = hats(p, me), crests = uids.map(function (u) { return S.crest(u); }), win = uids.indexOf(p.to), fake = (win + 1) % uids.length, colors = uids.map(function (u) { return kits[u] ? kits[u].shirt : '#444a66'; }), names = uids.map(function (u) { return String((c.byUid[u] || {}).name || 'School'); }), mine = p.to === me, note = root.RL27Scout && root.RL27Scout.note(c.m, p), gap = uids.length > 2 ? 104 : 140;
        function X(i) { return 290 + (i - (uids.length - 1) / 2) * gap; }
        function room(tone, on) { var g = S.g, f = S.H - 46; S.hall(tone, 1.1, [92, 280]); S.pic(plain, 92, f + 4, Math.min(132, f - 26)); g.fillStyle = '#5a3a1c'; g.fillRect(24, f - 22, 432, 40); g.fillStyle = '#c9a24a'; g.fillRect(24, f - 24, 432, 3); S.crowd(); uids.forEach(function (u, i) { if (on && on.gone === i) return; hat(X(i), f - 37, 1.25, colors[i], crests[i], on && on.i === i ? on.lift : 0); S.word(names[i].toUpperCase(), X(i), f - 8, 7, on && on.i === i ? '#ffe08a' : '#fff', 'center', gap - 8); }); return f; }
        function title() { S.word(p.pos + '  ' + String(p.name).toUpperCase(), 280, 26, 15, '#fff', 'center', 340); S.word('★'.repeat(p.stars) + '     ' + K.school(p).name.toUpperCase() + ' HIGH, ' + p.st, 280, 44, 9, '#ffd23f', 'center', 340); }
        scenes.push({hold: 900, sound: 'card', draw: function () { room('#24407a'); title(); }});
        scenes.push({hold: 3300, auto: 4300, sound: 'roll', draw: function (t) { // his hand drifts, grabs one, puts it back
          var k = t < 1500 ? Math.floor(t / 300) % uids.length : t < 2700 ? fake : win, lift = t < 1500 ? 3 : t < 2700 ? Math.sin(S.span(t, 1500, 1200) * Math.PI) * 26 : S.out(S.span(t, 3300, 700)) * 12; room('#24407a', {i: k, lift: lift}); title(); S.word(t < 1500 ? '...' : t < 2700 ? 'HE PICKS UP ' + names[fake].toUpperCase() + '...' : t < 3300 ? 'AND PUTS IT BACK DOWN.' : '', 280, 66, 9, '#ffe9b0', 'center', 340); }});
        scenes.push({hold: 1300, sound: mine ? 'win' : 'low', enter: function () { if (mine) S.confetti([colors[win], '#ffffff', '#ffe08a'], 120); }, draw: function (t) {
          var g = S.g, f = S.H - 46, h = Math.min(150, S.H - 66), k = S.out(S.span(t, 0, 400)); S.hall(colors[win], 1.4, [120]); S.badge(crests[win].img, 120, f - 74, 150, 0.25); S.pic(plain, 120, f + 6, h); hat(120, f + 6 - h * 0.93 - (1 - k) * 40, h / 86, colors[win], crests[win], 0, true); S.crowd();
          S.word(names[win].toUpperCase(), 336, S.H * 0.24, 26, '#fff', 'center', 260); S.fade(S.span(t, 450, 400), function () { S.word(mine ? 'HE IS YOURS, COACH' : p.stars >= 4 ? 'THAT ONE HURTS' : 'HE GOT AWAY', 336, S.H * 0.24 + 28, 12, mine ? '#74e5bd' : '#ffa28f', 'center', 260);
            S.wrap(mine ? note && note.seen && note.seen.length ? '"He drove out to watch me on a Friday night. Nobody else did that."' : note && note.log && note.log.length > 3 ? '"He texted me every week. It felt like I already knew him."' : '"It just felt like home."' : '"I want to thank every coach who believed in me. It was a hard choice."', 336, S.H * 0.24 + 56, 9, '#fff', 240, 14, 'center'); });
        }});
      });
      if (!S.open({label: 'Signing Day', scenes: scenes, done: done})) done();
    });
  }
  root.RL27Hats = {waiting: waiting, show: show, hats: hats, hat: hat};
})(typeof window !== 'undefined' ? window : globalThis);
