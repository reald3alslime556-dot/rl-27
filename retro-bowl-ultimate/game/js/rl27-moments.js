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
  // Pixel art on a 64 x 86 grid, drawn with whole pixels only. turn squeezes it
  // like a slow spin, still on the grid. g: any 2d context.
  var RW = 64, RH = 86, marks = typeof WeakMap === 'function' ? new WeakMap() : null, sheet = null, thin = null;
  var TINY = {A: '757 55', B: '656 56', C: '744 47', D: '655 56', E: '746 47', F: '746 44', G: '745 57', H: '557 55', I: '722 27', J: '111 57', K: '556 55', L: '444 47', M: '577 55', N: '655 55', O: '755 57', P: '757 44', Q: '755 71', R: '756 55', S: '747 17', T: '722 22', U: '555 57', V: '555 52', W: '557 75', X: '552 55', Y: '557 22', Z: '712 47',
    0: '755 57', 1: '262 27', 2: '717 47', 3: '717 17', 4: '557 11', 5: '747 17', 6: '747 57', 7: '711 11', 8: '757 57', 9: '757 17', '#': '575 75', '-': '007 00', "'": '220 00', '.': '000 02'};
  function sheetOf(w, h) { var c = root.document.createElement('canvas'); c.width = w; c.height = h; return c; }
  // A logo brought down to the ring's pixels, edges hard.
  function mark(logo) {
    var lw = logo.naturalWidth || logo.width, lh = logo.naturalHeight || logo.height; if (!lw || !lh) return null; if (marks && marks.has(logo)) return marks.get(logo);
    var sz = Math.min(32 / lw, 24 / lh), c = sheetOf(Math.max(1, Math.round(lw * sz)), Math.max(1, Math.round(lh * sz))), q = c.getContext('2d'); q.imageSmoothingEnabled = true; q.imageSmoothingQuality = 'high'; q.drawImage(logo, 0, 0, c.width, c.height);
    try { var d = q.getImageData(0, 0, c.width, c.height); for (var i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; q.putImageData(d, 0, 0); } catch (_) {}
    if (marks) marks.set(logo, c); return c;
  }
  function paint(q, o, color, logo, t) {
    var m = METAL[num(o.m)] || METAL[0], c = S.rgb(color), hi = S.rgb(m[1]), lo = S.rgb(m[2]), mix = function (a, b, k) { return S.css(S.mix(a, b, k)); };
    var ramp = [mix(lo, [0, 0, 0], 0.55), m[2], mix(lo, hi, 0.5), m[1], mix(hi, [255, 255, 255], 0.7)];
    var stone = o.s === 1 ? [mix(c, [0, 0, 0], 0.4), mix(c, [255, 255, 255], 0.12), mix(c, [255, 255, 255], 0.55)] : o.s === 2 ? ['#0c0c12', '#33333f', '#8a8a9c'] : ['#7f9cc4', '#dcebff', '#ffffff'];
    function r(x, y, w, h, f) { q.fillStyle = f; q.fillRect(x, y, w, h); }
    function plate(x, y, w, h, f) { [5, 3, 2, 1, 1].forEach(function (n, i) { r(x + n, y + i, w - n * 2, 1, f); r(x + n, y + h - 1 - i, w - n * 2, 1, f); }); r(x, y + 5, w, h - 10, f); }
    q.clearRect(0, 0, RW, RH);
    // the band
    function inside(x, y, a, b) { var u = (x - 31.5) / a, v = (y - 62) / b; return u * u + v * v <= 1; }
    for (var y = 50; y < RH; y++) for (var x = 8; x < 56; x++) if (inside(x, y, 21.6, 22.6) && !inside(x, y, 13.4, 14.4)) { var a = Math.abs(x - 26), edge = !inside(x, y, 20.4, 21.4) || inside(x, y, 14.6, 15.6); r(x, y, 1, 1, edge ? ramp[0] : ramp[a < 3 ? 4 : a < 9 ? 3 : a < 16 ? 2 : 1]); }
    // shoulders and the name plate
    for (y = 44; y < 63; y++) { var w = y < 57 ? 30 : 30 - (y - 56) * 1.5 | 0; r(32 - w, y, w * 2, 1, ramp[0]); if (y < 62) { r(33 - w, y, w * 2 - 2, 1, ramp[y > 58 ? 1 : 2]); r(33 - w, y, 3, 1, ramp[3]); } }
    r(4, 47, 56, 9, ramp[0]);
    // the face
    plate(0, 0, 64, 47, ramp[0]); plate(1, 1, 62, 45, ramp[1]); plate(1, 1, 62, 43, ramp[3]); r(6, 1, 52, 1, ramp[4]); r(1, 6, 1, 32, ramp[4]); plate(3, 3, 58, 41, ramp[0]);
    plate(12, 9, 40, 29, ramp[2]); r(17, 9, 30, 1, ramp[4]); r(12, 14, 1, 19, ramp[4]); r(13, 13, 38, 21, mix(c, [0, 0, 0], 0.4)); r(16, 10, 32, 27, mix(c, [0, 0, 0], 0.4)); r(14, 11, 36, 25, mix(c, [0, 0, 0], 0.4));
    // the stones, 5 x 5, twinkling one at a time
    var spots = [], n; for (n = 0; n < 9; n++) spots.push([8 + n * 6, 6], [8 + n * 6, 41]); for (n = 0; n < 4; n++) spots.push([7, 13 + n * 7], [56, 13 + n * 7]);
    var beat = Math.floor((t || 0) / 170);
    spots.forEach(function (p, i) { var sx = p[0], sy = p[1]; r(sx - 1, sy - 2, 3, 5, stone[0]); r(sx - 2, sy - 1, 5, 3, stone[0]); r(sx - 1, sy - 1, 3, 3, stone[1]); r(sx - 1, sy - 1, 1, 1, stone[2]); r(sx, sy - 1, 1, 1, stone[2]); if ((beat + i * 7) % 13 === 0) { r(sx - 1, sy, 3, 1, '#ffffff'); r(sx, sy - 1, 1, 3, '#ffffff'); } });
    var b = logo && mark(logo); if (b) q.drawImage(b, Math.round(32 - b.width / 2), Math.round(23.5 - b.height / 2));
    // what it says, in 3 x 5 letters
    var s = String(o.w || '').toUpperCase().slice(0, 14), at = Math.round(32 - (s.length * 4 - 1 - (s.split(' ').length - 1) * 2) / 2); // a space is 2 wide
    for (n = 0; n < s.length; n++) { var rows = (TINY[s[n]] || '000 00').replace(' ', ''); for (y = 0; y < 5; y++) for (x = 0; x < 3; x++) if (+rows[y] & 4 >> x) r(at + x, 49 + y, 1, 1, ramp[4]); at += s[n] === ' ' ? 2 : 4; }
  }
  function ring(g, x, y, k, o, color, logo, year, turn, t) {
    sheet = sheet || sheetOf(RW, RH); thin = thin || sheetOf(RW, RH); paint(sheet.getContext('2d'), o, color, logo, t);
    var sq = turn == null ? 1 : Math.max(0.1, Math.abs(Math.cos(turn))), w = Math.max(6, Math.round(RW * sq / 2) * 2), q = thin.getContext('2d'); q.imageSmoothingEnabled = false; q.clearRect(0, 0, RW, RH); q.drawImage(sheet, 0, 0, RW, RH, (RW - w) / 2, 0, w, RH);
    // Every ring pixel covers the same whole number of screen pixels.
    var d = g.getTransform ? Math.abs(g.getTransform().a) || 1 : 1, u = Math.max(1, Math.round(1.45 * k * d)) / d, sn = function (v) { return Math.round(v * d) / d; };
    g.save(); g.imageSmoothingEnabled = false; g.drawImage(thin, sn(x - RW / 2 * u), sn(y - RH * u * 0.54), RW * u, RH * u); g.restore();
  }
  function colors(x, t, kits) { if (t.kind === 'nfl') { var c = S.club(t.club != null ? t.club : x.pro ? x.pro.club : 0); return '#' + c.primary; } var k = kits && kits[num(t.uid != null ? t.uid : x.m.gmlmyteam_id)]; return k ? k.shirt : '#24407a'; }
  function crestOf(x, t) { return t.kind === 'nfl' ? S.crest(t.club != null ? t.club : x.pro ? x.pro.club : 0, true) : S.crest(num(t.uid != null ? t.uid : x.m.gmlmyteam_id)); }
  function owed(x) { return (x.j.titles27 || []).filter(function (t) { return (t.kind === 'nfl' || t.kind === 'nat') && !t.ring; })[0]; }
  function ceremony(x, t) {
    if (t.kind === 'nfl') { if (t.club == null && x.pro) t.club = x.pro.club; } else if (t.uid == null) t.uid = num(x.m.gmlmyteam_id); var o = {m: 0, s: 0, w: ''}, W = S.W, crest = crestOf(x, t), say = words(x);
    S.kits().then(function (kits) {
      var color = colors(x, t, kits), f0 = pic(x, '#16161e', '#16161e');
      function stand(t0, big) { var f = S.H - 46; S.hall(color, 1.3, [W / 2]); S.g.fillStyle = '#14101e'; S.g.fillRect(W / 2 - 60, f - 20, 120, 40); S.g.fillStyle = '#c9a24a'; S.g.fillRect(W / 2 - 60, f - 22, 120, 3); ring(S.g, W / 2, f - 69, big || 0.8, o, color, crest.img, t.y, Math.sin(t0 / 1400) * 0.5, t0); }
      function step(title, list, set) { return {hold: 400, sound: 'card', picks: list.map(function (n, i) { return {t: n, go: function () { set(i); }}; }), draw: function (t0) { stand(t0); S.word(title, W / 2 - 10, 26, 14, '#ffe08a', 'center', 350); }}; }
      S.open({label: 'Ring ceremony', scenes: [
        {hold: 1100, sound: 'open', draw: function (t0) { S.hall(color, 1.3, [130, 340]); S.pic(f0, 130, S.H - 40, Math.min(136, S.H - 76)); S.badge(crest.img, 340, S.H * 0.55, 110, 0.5); S.crowd(); S.word('RING NIGHT', W / 2 - 10, 28, 24, '#ffe08a', 'center', 350); S.word('THE JEWELER WANTS TO KNOW WHAT YOU WANT ON YOURS.', W / 2 - 10, 52, 9, '#fff', 'center', 360); }},
        step('PICK YOUR METAL', METAL.map(function (m) { return m[0]; }), function (i) { o.m = i; }), step('PICK YOUR STONES', STONE.map(function (m) { return m[0]; }), function (i) { o.s = i; }), step('WHAT DOES IT SAY?', say, function (i) { o.w = say[i]; }),
        {hold: 1600, sound: 'win', enter: function () { S.confetti([color, '#ffe08a', '#ffffff'], 130); }, draw: function (t0) { var f = S.H - 46, k = S.out(S.span(t0, 0, 700)); S.hall(color, 1.6, [W / 2]); ring(S.g, W / 2, S.H * 0.53, 0.6 + k * 0.5, o, color, crest.img, t.y, t0 / 900, t0); S.word(t.kind === 'nfl' ? 'SUPER BOWL CHAMPION' : 'NATIONAL CHAMPION', W / 2 - 10, 24, 17, '#ffe08a', 'center', 350); S.word(name(x).toUpperCase(), W / 2, S.H - 20, 14, '#fff', 'center', 360); }}
      ], done: function () { if (!o.w) o.w = say[0]; t.ring = o; talk(x, [{kind: 'fan', mood: 'win', who: '@jaylen_age10', tag: '', text: 'when i grow up i want a ring like ' + last(x) + 's'}]); touch(x, {fans: 800, rep: 2}); H.save(); H.refresh(); }});
    }); return true;
  }
  H.page('rings', function (x) {
    var list = (x.j.titles27 || []).filter(function (t) { return t.ring; }), T = H.ui.text, wait = false, f = H.frame(); if (!list.length) return {title: 'RINGS', extra: H.ui.box(60, 80, 360, 60) + H.ui.para('Win a national title or a Super Bowl and your ring goes here.', 78, 98, 326, 2, 8)};
    var n = Math.min(6, list.length), wide = Math.min(150, 456 / n), out = H.ui.box(8, 34, 464, 197); list.slice(-6).forEach(function (t, i) { t.art = t.art || null; var c = art[t.y + t.kind] || (art[t.y + t.kind] = {crest: crestOf(x, t), url: ''}); if (c.crest.img || c.tries > 6) { if (!c.url) { var v = root.document.createElement('canvas'); v.width = RW; v.height = RH; paint(v.getContext('2d'), t.ring, c.color || colors(x, t, kitsNow), c.crest.img, 700); c.url = v.toDataURL(); } } else { c.tries = (c.tries || 0) + 1; wait = true; } delete t.art; var l = 240 - n * wide / 2 + i * wide; out += (c.url ? '<img alt="" src="' + c.url + '" style="position:absolute;image-rendering:pixelated;' + root.RBC27UI.at(l + wide / 2 - 42, 62, 84, 113) + '">' : '') + T(t.kind === 'nfl' ? 'SUPER BOWL' : 'NATIONAL TITLE', l, 180, wide, 14, 8, H.ui.gold, 'center') + T('YEAR ' + t.y, l, 196, wide, 12, 7, H.ui.muted, 'center'); });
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
