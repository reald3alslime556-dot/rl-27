/*
 * RL 27 career moments: Super Bowl week (media day), the ring ceremony after a
 * title, and the night your school retires your number.
 *
 * Kept in journey: sb27 (year of the last media day), vow27, a ring on each
 * title in titles27 {ring: {m, s, w}}, jersey27. Rings show on the phone.
 * Rules and words: rl27-moments-core.js. Load after rl27-champs so the trophy
 * comes before the ring. Off: RL27Moments.enabled = false
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RL27Stage, K = root.RL27MomentsCore, L = root.RBC27ProLeague, F = root.RL27Film; if (!H || !H.ui || !C || !S || !K || !F || root.RL27Moments) return;
  var api = root.RL27Moments = {enabled: true, media: media, ring: ceremony, jersey: jersey, draw: ring, legend: legend}, num = S.num;
  function talk(x, p) { if (root.RL27Fans) root.RL27Fans.add(x.s, p); } function touch(x, e) { if (root.RL27Fans) root.RL27Fans.apply(x.s, e); }
  function name(x) { return x.pro && x.pro.player ? x.pro.player.name : [C.get(x.p, 'fname'), C.get(x.p, 'lname')].join(' '); } function last(x) { return String(name(x)).split(' ').slice(1).join(' ') || name(x); }
  function pic(x, shirt, helmet) { return S.face({map: C.exists(x.p) ? x.p : S.stranger(name(x)), pos: x.pos, state: x.s, shirt: shirt, helmet: helmet}); }

  // ---- Super Bowl week ------------------------------------------------------------------------------
  function media(x) {
    var q = x.pro, club = S.club(q.club), foe = S.club(q.opponent), a = S.crest(q.club, true), b = S.crest(q.opponent, true), W = S.W, face = pic(x, '#' + club.primary, '#' + club.helmet), sum = {fans: 0, rep: 0}, vow = false, heard = [], said = null; x.j.sb27 = q.year; H.save();
    function podium(t) { // flashes, a wall of microphones, both logos behind him
      var g = S.g, f = S.H - 46, i; S.hall('#20305a', 1.2, [104]); for (i = 0; i < 6; i++) S.badge((i % 2 ? b : a).img, 24 + (i >> 1) * 64 + i % 2 * 30, 34 + i % 2 * 34, 24, 0.4); S.pic(face, 104, f + 2, Math.min(130, f - 26)); g.fillStyle = '#1a1a26'; g.fillRect(40, f - 22, 128, 40); g.fillStyle = '#c9a24a'; g.fillRect(40, f - 24, 128, 3); for (i = 0; i < 7; i++) { g.fillStyle = ['#e03a3a', '#3a7ae0', '#f2c230', '#3ab06a', '#e07a2a', '#8a4ae0', '#dddddd'][i]; g.fillRect(56 + i * 15, f - 36 + i % 2 * 4, 8, 9); g.fillStyle = '#333'; g.fillRect(59 + i * 15, f - 27 + i % 2 * 4, 2, 8); } S.crowd(); var n = Math.floor(t / 170); if (n * 7919 % 5 === 0) { var fx = n * 131 % W, fl = g.createRadialGradient(fx, S.H - 24, 1, fx, S.H - 24, 46); fl.addColorStop(0, 'rgba(255,255,255,.8)'); fl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = fl; g.fillRect(fx - 46, S.H - 70, 92, 70); }
    }
    var scenes = [{hold: 1300, sound: 'slam', draw: function (t) { S.stadium('#' + club.primary, t); S.g.fillStyle = 'rgba(6,5,16,.5)'; S.g.fillRect(0, 0, W, S.H); S.badge(a.img, 110, S.H * 0.5, 96 * S.pop(S.span(t, 100, 400))); S.badge(b.img, 370, S.H * 0.5, 96 * S.pop(S.span(t, 350, 400))); S.word('SUPER BOWL WEEK', W / 2 - 10, 34, 26, '#ffe08a', 'center', 350); S.word('VS', W / 2, S.H * 0.5, 22, '#fff', 'center'); S.fade(S.span(t, 800, 400), function () { S.word(club.mascot.toUpperCase() + '  AND  ' + foe.mascot.toUpperCase(), W / 2, S.H - 44, 13, '#fff', 'center', 420); S.word('FIRST, MEDIA DAY. A THOUSAND REPORTERS AND YOU.', W / 2, S.H - 24, 9, '#cfd8ff', 'center', 420); }); }}];
    K.PRESS.forEach(function (p, i) {
      scenes.push({hold: 600, sound: 'card', picks: p.a.map(function (o) { return {t: o.t, go: function () { said = o; heard.push(o); sum.fans += o.fans; sum.rep += o.rep; if (o.vow) vow = true; }}; }), draw: function (t) { podium(t); S.word('QUESTION ' + (i + 1) + ' OF 3', 204, 34, 8, '#ffe08a'); S.wrap('"' + p.q + '"', 204, 60, 12, '#fff', 256, 18); }});
      scenes.push({hold: 900, draw: function (t) { podium(t); var s = '"' + (said ? said.me : '') + '"'; S.wrap(s.slice(0, Math.floor(t / 20)), 204, 60, 12, '#ffe9b0', 256, 18); }});
    });
    scenes.push({hold: 900, sound: 'chime', draw: function (t) { podium(t); S.word(vow ? '"WE WIN ON SUNDAY." IT IS ON EVERY SCREEN.' : 'THAT IS A WRAP. GO GET SOME SLEEP.', 204, 60, 11, '#fff', 'left', 256); S.fade(S.span(t, 400, 400), function () { S.word('FOLLOWERS +' + sum.fans.toLocaleString('en-US'), 204, 90, 11, '#74e5bd'); S.word('REPUTATION ' + (sum.rep >= 0 ? '+' : '') + sum.rep, 204, 110, 11, sum.rep >= 0 ? '#74e5bd' : '#ffa28f'); if (vow) S.word('NOW YOU HAVE TO DO IT.', 204, 134, 10, '#ffe08a'); }); }});
    return S.open({label: 'Super Bowl week', scenes: scenes, done: function () { touch(x, sum); if (vow) x.j.vow27 = q.year; if (heard.length) talk(x, [{kind: 'writer', mood: vow ? 'hot' : 'good', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: vow ? 'BREAKING: ' + last(x) + ' GUARANTEES A SUPER BOWL WIN.' : last(x) + ' at media day: "' + heard[0].me + '"'}]); H.save(); H.refresh(); }});
  }
  H.week('rl27moments', function (x) { // did he keep his word?
    var q = x.pro; if (!q || !q.player || x.j.vow27 !== q.year || !q.finished) return; delete x.j.vow27; var s = L.state(), h = s && s.history && s.history[s.history.length - 1], won = h && h.champ === q.club; touch(x, won ? {fans: 5000, rep: 6} : {fans: -1200, rep: -8});
    talk(x, [won ? {kind: 'fan', mood: 'win', who: '@touchdown_tina', tag: '', text: 'HE SAID IT AND HE DID IT. ' + last(x).toUpperCase() + ' FOREVER'} : {kind: 'troll', mood: 'loss', who: '@film_dont_lie', tag: '', text: 'So about that guarantee, ' + last(x) + '...'}]);
  });

  // ---- The ring --------------------------------------------------------------------------------------
  var METAL = [['GOLD', '#f2c94c', '#8a5f14'], ['WHITE GOLD', '#eef2fa', '#7d879c'], ['ROSE GOLD', '#f0b09a', '#8f4a3a']], STONE = [['ALL DIAMONDS', '#ffffff'], ['TEAM COLOR', ''], ['BLACK DIAMONDS', '#2a2a36']];
  function words(x) { return ['FAMILY', 'NEVER DOUBT', '#' + num((x.j.build || {}).number, 7) + ' ' + last(x).toUpperCase().slice(0, 10)]; }
  // Front on, about 80 wide at k = 1. turn squeezes it like a slow spin. g: any 2d context.
  function ring(g, x, y, k, o, color, logo, year, turn, t) {
    var m = METAL[num(o.m)] || METAL[0], c = S.rgb(color), stone = o.s === 1 ? S.css(S.mix(c, [255, 255, 255], 0.15)) : (STONE[num(o.s)] || STONE[0])[1], sq = turn == null ? 1 : Math.max(0.12, Math.abs(Math.cos(turn))), i, a; g.save(); g.translate(x, y); g.scale(k * sq, k);
    var l = g.createLinearGradient(-40, 0, 40, 0); l.addColorStop(0, m[2]); l.addColorStop(0.3, m[1]); l.addColorStop(0.5, '#ffffff'); l.addColorStop(0.7, m[1]); l.addColorStop(1, m[2]);
    // the band, mostly behind the face
    g.strokeStyle = m[2]; g.lineWidth = 12; g.beginPath(); g.ellipse(0, 38, 26, 27, 0, 0, 7); g.stroke(); g.strokeStyle = l; g.lineWidth = 9; g.beginPath(); g.ellipse(0, 38, 26, 27, 0, 0, 7); g.stroke();
    // shoulders, then the face: a big cushion with two rows of stones
    g.fillStyle = l; g.beginPath(); g.moveTo(-41, 0); g.quadraticCurveTo(-40, 24, -31, 36); g.lineTo(-24, 30); g.lineTo(24, 30); g.lineTo(31, 36); g.quadraticCurveTo(40, 24, 41, 0); g.closePath(); g.fill();
    function cushion(w, h, y0) { var c0 = 15 * w / 42; g.beginPath(); g.moveTo(-w + c0, y0 - h); g.lineTo(w - c0, y0 - h); g.quadraticCurveTo(w, y0 - h, w, y0 - h + c0); g.lineTo(w, y0 + h - c0); g.quadraticCurveTo(w, y0 + h, w - c0, y0 + h); g.lineTo(-w + c0, y0 + h); g.quadraticCurveTo(-w, y0 + h, -w, y0 + h - c0); g.lineTo(-w, y0 - h + c0); g.quadraticCurveTo(-w, y0 - h, -w + c0, y0 - h); g.closePath(); g.fill(); }
    g.fillStyle = l; cushion(44, 34, -14); g.fillStyle = m[2]; cushion(40, 30, -14); g.fillStyle = S.css(S.mix(c, [0, 0, 0], 0.25)); cushion(27, 18, -14);
    var spots = [], n; for (n = -4; n <= 4; n++) spots.push([n * 7.6, -38.5], [n * 7.6, 10.5]); for (n = -2; n <= 2; n++) spots.push([-33.7, -14 + n * 8], [33.7, -14 + n * 8]);
    spots.forEach(function (q, i) { g.fillStyle = stone; g.beginPath(); g.moveTo(q[0], q[1] - 4); g.lineTo(q[0] + 4, q[1]); g.lineTo(q[0], q[1] + 4); g.lineTo(q[0] - 4, q[1]); g.fill(); g.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.6 * Math.abs(Math.sin((t || 0) / 300 + i * 2.1))) + ')'; g.fillRect(q[0] - 1.2, q[1] - 2.4, 1.8, 1.8); });
    if (logo && (logo.naturalWidth || logo.width)) { var lw = logo.naturalWidth || logo.width, lh = logo.naturalHeight || logo.height, sz = 32 / Math.max(lw, lh); g.imageSmoothingEnabled = true; g.drawImage(logo, -lw * sz / 2, -14 - lh * sz / 2, lw * sz, lh * sz); }
    g.fillStyle = m[2]; g.font = '6px RBUBoot,RBCOperator8,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(o.w || ''), 0, 24.5, 46);
    g.restore();
  }
  function colors(x, t, kits) { if (t.kind === 'nfl') { var c = S.club(t.club != null ? t.club : x.pro ? x.pro.club : 0); return '#' + c.primary; } var k = kits && kits[num(t.uid != null ? t.uid : x.m.gmlmyteam_id)]; return k ? k.shirt : '#24407a'; }
  function crestOf(x, t) { return t.kind === 'nfl' ? S.crest(t.club != null ? t.club : x.pro ? x.pro.club : 0, true) : S.crest(num(t.uid != null ? t.uid : x.m.gmlmyteam_id)); }
  function owed(x) { return (x.j.titles27 || []).filter(function (t) { return (t.kind === 'nfl' || t.kind === 'nat') && !t.ring; })[0]; }
  function ceremony(x, t) {
    if (t.kind === 'nfl') { if (t.club == null && x.pro) t.club = x.pro.club; } else if (t.uid == null) t.uid = num(x.m.gmlmyteam_id); var o = {m: 0, s: 0, w: ''}, W = S.W, crest = crestOf(x, t), say = words(x);
    S.kits().then(function (kits) {
      var color = colors(x, t, kits), f0 = pic(x, '#16161e', '#16161e');
      function stand(t0, big) { var f = S.H - 46; S.hall(color, 1.3, [W / 2]); S.g.fillStyle = '#14101e'; S.g.fillRect(W / 2 - 60, f - 20, 120, 40); S.g.fillStyle = '#c9a24a'; S.g.fillRect(W / 2 - 60, f - 22, 120, 3); ring(S.g, W / 2, f - 78, big || 0.98, o, color, crest.img, t.y, Math.sin(t0 / 1400) * 0.5, t0); }
      function step(title, list, set) { return {hold: 400, sound: 'card', picks: list.map(function (n, i) { return {t: n, go: function () { set(i); }}; }), draw: function (t0) { stand(t0); S.word(title, W / 2 - 10, 26, 14, '#ffe08a', 'center', 350); }}; }
      S.open({label: 'Ring ceremony', scenes: [
        {hold: 1100, sound: 'open', draw: function (t0) { S.hall(color, 1.3, [130, 340]); S.pic(f0, 130, S.H - 40, Math.min(136, S.H - 76)); S.badge(crest.img, 340, S.H * 0.55, 110, 0.5); S.crowd(); S.word('RING NIGHT', W / 2 - 10, 28, 24, '#ffe08a', 'center', 350); S.word('THE JEWELER WANTS TO KNOW WHAT YOU WANT ON YOURS.', W / 2 - 10, 52, 9, '#fff', 'center', 360); }},
        step('PICK YOUR METAL', METAL.map(function (m) { return m[0]; }), function (i) { o.m = i; }), step('PICK YOUR STONES', STONE.map(function (m) { return m[0]; }), function (i) { o.s = i; }), step('WHAT DOES IT SAY?', say, function (i) { o.w = say[i]; }),
        {hold: 1600, sound: 'win', enter: function () { S.confetti([color, '#ffe08a', '#ffffff'], 130); }, draw: function (t0) { var f = S.H - 46, k = S.out(S.span(t0, 0, 700)); S.hall(color, 1.6, [W / 2]); ring(S.g, W / 2, S.H * 0.47, 0.7 + k * 0.65, o, color, crest.img, t.y, t0 / 900, t0); S.word(t.kind === 'nfl' ? 'SUPER BOWL CHAMPION' : 'NATIONAL CHAMPION', W / 2 - 10, 24, 17, '#ffe08a', 'center', 350); S.word(name(x).toUpperCase(), W / 2, S.H - 20, 14, '#fff', 'center', 360); }}
      ], done: function () { if (!o.w) o.w = say[0]; t.ring = o; talk(x, [{kind: 'fan', mood: 'win', who: '@jaylen_age10', tag: '', text: 'when i grow up i want a ring like ' + last(x) + 's'}]); touch(x, {fans: 800, rep: 2}); H.save(); H.refresh(); }});
    }); return true;
  }
  H.page('rings', function (x) {
    var list = (x.j.titles27 || []).filter(function (t) { return t.ring; }), T = H.ui.text, wait = false, f = H.frame(); if (!list.length) return {title: 'RINGS', extra: H.ui.box(60, 80, 360, 60) + H.ui.para('Win a national title or a Super Bowl and your ring goes here.', 78, 98, 326, 2, 8)};
    var n = Math.min(6, list.length), wide = Math.min(150, 456 / n), out = H.ui.box(8, 34, 464, 197); list.slice(-6).forEach(function (t, i) { t.art = t.art || null; var c = art[t.y + t.kind] || (art[t.y + t.kind] = {crest: crestOf(x, t), url: ''}); if (c.crest.img || c.tries > 6) { if (!c.url) { var v = root.document.createElement('canvas'); v.width = 360; v.height = 440; ring(v.getContext('2d'), 180, 185, 3.3, t.ring, c.color || colors(x, t, kitsNow), c.crest.img, t.y, 0, 700); c.url = v.toDataURL(); } } else { c.tries = (c.tries || 0) + 1; wait = true; } delete t.art; var l = 240 - n * wide / 2 + i * wide; out += (c.url ? '<img alt="" src="' + c.url + '" style="position:absolute;' + root.RBC27UI.at(l + wide / 2 - 45, 62, 90, 110) + '">' : '') + T(t.kind === 'nfl' ? 'SUPER BOWL' : 'NATIONAL TITLE', l, 180, wide, 14, 8, H.ui.gold, 'center') + T('YEAR ' + t.y, l, 196, wide, 12, 7, H.ui.muted, 'center'); });
    if (wait && !f.poll) { f.poll = root.setTimeout(function () { f.poll = 0; if (H.current() === 'rings') H.refresh(); }, 350); } return {title: 'RINGS', extra: out};
  });
  var art = {}, kitsNow = null; root.setTimeout(function () { S.kits().then(function (k) { kitsNow = k; }); }, 9500);

  // ---- The number goes up ---------------------------------------------------------------------------------
  function legend(x) {
    var heis = 0, t = x.j.titles27 || [], s = (x.s.seasons || []), sum = function (k) { return s.reduce(function (n, q) { return n + num(q[k]); }, 0); }, who = name(x); try { var won = root.RBC27Awards.history(x.m); Object.keys(won).forEach(function (y) { if (won[y].heisman && won[y].heisman.n === who) heis++; }); } catch (_) {}
    return K.legend({heisman: heis, titles: t.filter(function (q) { return q.kind === 'nat'; }).length, conf: t.filter(function (q) { return q.kind === 'conf'; }).length, games: sum('g'), yards: sum('yds') + sum('rush'), td: sum('td'), def: sum('tackles') + sum('sacks') * 4 + sum('int') * 6});
  }
  function jersey(x) {
    var uid = num(x.m.gmlmyteam_id), school = String(C.get(x.m.gmlmyteam, 'name') || 'YOUR SCHOOL'), crest = S.crest(uid), number = num((x.j.build || {}).number, 7), W = S.W, said = null; x.j.jersey27 = 1; H.save();
    var SAY = [{t: 'MY TEAMMATES', l: 'This number was never only mine. Eleven guys wore it with me every Saturday.'}, {t: 'MY FAMILY', l: 'My mom washed this jersey by hand my whole freshman year. Mom, you can stop now.'}, {t: 'THE NEXT KID', l: 'Some kid here tonight thinks he is too small. So was I. Look up.'}];
    S.kits().then(function (kits) {
      var k = kits[uid] || {shirt: '#24407a', helmet: '#ffffff', pants: '#ffffff'}, tone = S.floor(k.shirt, k.helmet), css = S.css(tone), face = pic(x, '#16161e', '#16161e');
      function night(t) { S.stadium(css, t); }
      S.open({label: 'Jersey retirement', scenes: [
        {hold: 1100, sound: 'open', draw: function (t) { night(t); S.g.fillStyle = 'rgba(6,5,16,.55)'; S.g.fillRect(0, 0, W, S.H); S.badge(crest.img, W / 2, S.H * 0.36, 90); S.word(school.toUpperCase() + ' CALLED', W / 2, S.H * 0.64, 22, '#ffe08a', 'center', 420); S.fade(S.span(t, 500, 400), function () { S.word('YOUR OLD SCHOOL WANTS YOU BACK FOR ONE NIGHT.', W / 2, S.H * 0.64 + 26, 10, '#fff', 'center', 420); }); }},
        {hold: 500, sound: 'chime', picks: SAY.map(function (s) { return {t: s.t, go: function () { said = s; }}; }), draw: function (t) { night(t); S.pic(face, 110, S.H - 40, Math.min(140, S.H - 60)); S.g.fillStyle = '#5a3a1c'; S.g.fillRect(70, S.H - 66, 80, 66); S.word('EIGHTY THOUSAND PEOPLE STAND UP.', 190, 40, 12, '#fff', 'left', 210); S.word('WHO IS THIS FOR?', 190, 62, 13, '#ffe08a', 'left', 270); }},
        {hold: 1500, draw: function (t) { night(t); S.pic(face, 110, S.H - 40, Math.min(140, S.H - 60)); S.g.fillStyle = '#5a3a1c'; S.g.fillRect(70, S.H - 66, 80, 66); S.g.fillStyle = 'rgba(6,5,16,.72)'; S.g.fillRect(180, 54, 288, 92); S.wrap(('"' + (said || SAY[0]).l + '"').slice(0, Math.floor(t / 24)), 192, 72, 11, '#fff', 266, 18); }},
        {hold: 2200, sound: 'win', enter: function () { S.confetti([css, k.helmet, '#ffffff'], 120); }, draw: function (t) { var g = S.g, u = S.smooth(S.span(t, 300, 2200)), y = S.H - 40 + (96 - (S.H - 40)) * u; night(t); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 1; [-34, 34].forEach(function (d) { g.beginPath(); g.moveTo(W / 2 + d, 0); g.lineTo(W / 2 + d, y - 52); g.stroke(); }); S.lights(1.4, [W / 2], S.H - 62); S.shirt(W / 2, y - 60, 96, tone, k.helmet, number, last(x)); F.man(F.pose('flex', 0), Object.assign({skin: '#8a5a3c'}, k), 74, S.H - 12, 2.6); S.fade(S.span(t, 2300, 500), function () { g.fillStyle = 'rgba(6,5,16,.72)'; g.fillRect(0, S.H * 0.68 - 17, W, 52); S.word('NUMBER ' + number + ', RETIRED', W / 2, S.H * 0.68, 20, '#ffe08a', 'center', 420); S.word('NOBODY AT ' + school.toUpperCase() + ' WILL EVER WEAR IT AGAIN.', W / 2, S.H * 0.68 + 22, 9, '#fff', 'center', 420); }); }}
      ], done: function () { touch(x, {fans: 2500, rep: 5}); talk(x, [{kind: 'writer', mood: 'win', who: 'Pete Rourke', tag: 'The Beat', check: 1, text: school + ' retires number ' + number + '. ' + last(x) + ': "' + (said || SAY[0]).l + '"'}]); if (H.news) H.news(x, 'NUMBER ' + number + ' RETIRED', school + ' hung your jersey for good.'); H.save(); H.refresh(); }});
    }); return true;
  }

  S.wait('moments', function () {
    if (!api.enabled) return false; var x = H.context(), q; if (!x || x.preview || x.setup || x.j.retired) return false; q = x.pro;
    if (q && q.player && !q.finished && q.club >= 0 && q.week === 22 && q.opponent >= 0 && x.j.sb27 !== q.year) return media(x);
    var t = owed(x); if (t) return ceremony(x, t);
    if (q && q.player && !q.retired && !q.finished && num(x.j.proYear, 1) >= 2 && q.week >= 5 && q.week <= 17 && !x.j.jersey27 && legend(x) >= K.K.jersey) return jersey(x);
    return false;
  });
})(typeof window !== 'undefined' ? window : globalThis);
