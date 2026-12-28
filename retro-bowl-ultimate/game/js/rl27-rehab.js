/*
 * RL 27 injuries and comebacks (your own player, college and NFL).
 *
 * When you get hurt you choose: rest until it is right, work for a faster
 * return (it can also set you back), or play through it and risk something
 * worse. You sit until you are cleared. Miss two games, come back and play
 * well, and you can win Comeback Player of the Year.
 *
 * College injuries come from the game's own roll (career-matchday). NFL ones
 * are rolled here, once per game you start. Saved in journey.rehab27.
 * Rules: rl27-moments-core.js. Off: RL27Rehab.enabled = false
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, S = root.RL27Stage, K = root.RL27MomentsCore, F = root.RL27Film, L = root.RBC27ProLeague, E = root.RL27EndorseCore; if (!H || !C || !S || !K || !F || !L || !E || root.RL27Rehab) return;
  var api = root.RL27Rehab = {enabled: true, out: function (x) { var q = x && x.j.rehab27; return q && q.left > 0 ? q.left : 0; }}, num = S.num, r = Math.random;
  function live(x) { return !!(x && api.enabled && !x.preview && !x.setup && !x.j.retired && (x.pro ? x.pro.player && x.pro.club >= 0 && !x.pro.retired : C.exists(x.p) && !x.j.declaring)); }
  function talk(x, p) { if (root.RL27Fans) root.RL27Fans.add(x.s, p); } function last(x) { return String(x.pro ? x.pro.player.name : C.get(x.p, 'lname') || 'He').split(' ').pop(); }
  function games(x) { return x.pro ? num((x.pro.player.stats || {}).games) : num(x.s.season && x.s.season.g); }
  function sit(x) { if (x.pro) native.call(L, x.m, 'battle', 0, false); else { C.set(x.p, 'condition', -x.j.rehab27.left); C.set(x.p, 'injury_week', num(x.m.gmlweek)); } }
  // A suspension (rl27-locker.js) sits you the same way.
  api.bench = function (x, n) { x.j.suspWas = x.pro && x.pro.player ? !!x.pro.player.start : true; if (x.pro) native.call(L, x.m, 'battle', 0, false); else { C.set(x.p, 'condition', -n); C.set(x.p, 'injury_week', num(x.m.gmlweek)); } };
  api.unbench = function (x) { if (x.pro) { if (x.j.suspWas) native.call(L, x.m, 'battle', 0, true); } else C.set(x.p, 'condition', Math.max(85, num(C.get(x.p, 'condition')))); delete x.j.suspWas; };
  // Winning a practice battle cannot put a hurt player back on the field.
  var native = L.careerPractice; if (native) L.careerPractice = function (m, kind) { var x = null; try { x = H.context(); } catch (_) {} if (x && x.pro && (x.j.rehab27 && x.j.rehab27.left > 0 || x.j.susp27 && x.j.susp27.at) && kind !== 'film') return; return native.apply(this, arguments); };
  function clock(x) { return x.pro ? 'n' + x.pro.year : 'c' + x.m.gmlyear; }

  H.week('rl27rehab', function (x) {
    if (!live(x)) return; var q = x.j.rehab27, g = games(x), what, line;
    if (q && q.season !== clock(x)) { q = null; delete x.j.rehab27; } // a new year heals everything
    if (q && q.left > 0 && q.plan) { what = K.heal(q, r); if (what === 'back') { q.show = 'back'; q.from = g; q.games = q.bigs = 0; if (!x.pro) C.set(x.p, 'condition', Math.max(70, num(C.get(x.p, 'condition')))); } else { sit(x); if (what && H.news) H.news(x, what === 'setback' ? 'A SETBACK' : 'AHEAD OF SCHEDULE', what === 'setback' ? 'The ' + q.part.toLowerCase() + ' flared up. Another week.' : 'The doctors cannot believe it. A week early.'); } q.seen = g; return; }
    if (q && q.left > 0) { sit(x); return; }
    var played = x.j.gp27 != null && g > x.j.gp27; x.j.gp27 = g;
    if (q && q.show !== 'back' && played) { q.games = num(q.games) + 1; line = x.pro ? x.pro.player.last : null; if (x.pro ? E.big(x.pro.player.pos, line) : good(x)) q.bigs = num(q.bigs) + 1; if (q.risk > 0) { q.risk--; if (x.pro && r() < K.K.hurt) return fresh(x, 0, true); } }
    if (q && !q.won && (x.pro ? x.pro.finished : num(x.m.gmlweek) >= 15) && K.award(q)) { q.won = 1; q.show = 'award'; x.s.clout = Math.min(100, num(x.s.clout) + 10); if (root.RL27Fans) root.RL27Fans.apply(x.s, {fans: 3000, rep: 8}); (x.j.titles27 = x.j.titles27 || []).push({y: x.pro ? x.pro.year : num(x.m.gmlyear), kind: 'comeback', name: 'Comeback Player of the Year'}); return; }
    if (x.pro) { if (played && !x.pro.finished && x.pro.week <= 18 && x.pro.player.start && r() < K.K.chance) fresh(x, 0, false); }
    else { var c = num(C.get(x.p, 'condition')); if (c < 0 && !x.j.susp27 && num(x.m.gmlweek) > 0 && num(x.m.gmlweek) < 15) fresh(x, Math.min(8, -c), !!(q && num(q.games) < 4)); }
  });
  function good(x) { var s = x.s.season || {}, was = num(x.j.rt27), now = num(s.rating); x.j.rt27 = now; return now - was >= 7; }
  function fresh(x, weeks, again) { var q = x.j.rehab27 = K.injury(r, weeks, again); q.season = clock(x); q.was = x.pro ? x.pro.player.start : true; q.show = 'hurt'; q.again = again ? 1 : 0; sit(x); talk(x, [{kind: 'writer', mood: 'loss', who: x.pro ? 'Lena Marsh' : 'Pete Rourke', tag: x.pro ? 'Sunday Wire' : 'The Beat', check: 1, text: last(x) + ' left with a ' + q.part.toLowerCase() + ' injury. Tests coming.'}, {kind: 'fan', mood: 'loss', who: '@touchdown_tina', tag: '', text: again ? 'NOT AGAIN. please no' : 'no no no no no'}]); }

  // ---- The shows -----------------------------------------------------------------------------------
  function face(x) { var c = x.pro ? S.club(x.pro.club) : null, k = !x.pro && kits[num(x.m.gmlmyteam_id)]; var o = {shirt: c ? '#' + c.primary : k ? k.shirt : '#24407a', helmet: c ? '#' + c.helmet : k ? k.helmet : '#ffffff', pants: c ? '#' + c.pants : k ? k.pants : '#eeeeee'}; o.pic = S.face({map: C.exists(x.p) ? x.p : S.stranger(last(x)), pos: x.pos, state: x.s, shirt: o.shirt, helmet: o.helmet}); return o; }
  var kits = {}; function room(t, tone, bare) { var g = S.g, H0 = S.H, f = H0 - 46; g.fillStyle = tone || '#d9e4ea'; g.fillRect(0, 0, S.W, f); g.fillStyle = 'rgba(0,0,0,.06)'; for (var i = 0; i < 12; i++) g.fillRect(i * 42, 0, 1.5, f); g.fillStyle = '#8fa3ad'; g.fillRect(0, f, S.W, H0 - f); g.fillStyle = '#6d828c'; g.fillRect(0, f, S.W, 3); if (bare) return; g.fillStyle = '#fff'; g.fillRect(330, 34, 120, 76); g.fillStyle = '#10202c'; g.fillRect(334, 38, 112, 68); }
  function xray(part, x, y, t) { // a light box with the sore spot blinking
    var g = S.g; g.strokeStyle = '#bfe6ff'; g.lineWidth = 7; g.lineCap = 'round'; g.beginPath(); g.moveTo(x - 30, y - 22); g.lineTo(x - 2, y); g.lineTo(x + 30, y + 20); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(x - 26, y - 12); g.lineTo(x - 4, y + 7); g.stroke(); g.lineCap = 'butt'; g.fillStyle = 'rgba(255,70,60,' + (0.35 + Math.abs(Math.sin(t / 260)) * 0.5) + ')'; g.beginPath(); g.arc(x, y + 2, 10 + Math.sin(t / 260) * 2, 0, 7); g.fill(); S.word(part, x, y + 28, 7, '#bfe6ff', 'center');
  }
  function hurt(x) {
    var q = x.j.rehab27, o = face(x), said = '', W = S.W; function choose(plan) { q.plan = plan; if (plan === 'rush') { q.left = 0; q.risk = K.K.risk; q.from = games(x); q.games = q.bigs = 0; if (x.pro) back(x); else { C.set(x.p, 'condition', 45); x.s.hurt = K.K.risk; } said = 'YOU TAPE IT UP. EVERYBODY SEES YOU LIMP. NOBODY SAYS ANYTHING.'; } else said = plan === 'work' ? 'FIVE IN THE MORNING. EVERY MORNING.' : 'YOU WATCH, YOU LISTEN, YOU HEAL.'; q.show = ''; H.save(); if (!x.pro) C.save(x.s, x.m); }
    return S.open({label: 'Injury', scenes: [{hold: 1100, sound: 'low', draw: function (t) { var f = S.H - 46; S.stadium(o.shirt, t); S.g.fillStyle = 'rgba(6,5,14,.45)'; S.g.fillRect(0, 0, W, S.H); F.man(F.pose('fall', S.span(t, 0, 400)), Object.assign({skin: '#8a5a3c'}, o), 240, S.H - 20, 3); [170, 310].forEach(function (mx, i) { F.man(F.pose(i ? 'set' : 'set', 0), {shirt: '#f4f4f4', helmet: '#4a2c18', pants: '#2a3a5a', skin: '#e0ac84'}, mix(i ? 520 : -40, mx + (i ? -28 : 28), S.out(S.span(t, 500, 900))), S.H - 16, 2.4, !!i); }); S.fade(S.span(t, 700, 500), function () { S.word(q.again ? 'IT HAPPENED AGAIN.' : 'THE WHOLE STADIUM GOES QUIET.', W / 2, 40, 14, '#fff', 'center', 440); }); }},
      {hold: 700, sound: 'card', picks: [{t: 'REST IT', go: function () { choose('rest'); }}, {t: 'WORK TO GET BACK', go: function () { choose('work'); }}, {t: 'PLAY THROUGH IT', go: function () { choose('rush'); }}], draw: function (t) { var f = S.H - 46; room(t); xray(q.part, 390, 66, t); S.pic(o.pic, 74, f + 6, Math.min(130, f - 40)); S.word(q.part + ' INJURY', 146, 34, 16, '#1c2a3a', 'left', 176); S.word('OUT ' + q.weeks + (q.weeks === 1 ? ' WEEK' : ' WEEKS'), 146, 54, 12, '#b3262e', 'left', 176); S.g.shadowColor = 'transparent'; ['REST: BACK IN ' + q.weeks + ', GOOD AS NEW.', 'WORK: MAYBE SOONER. MAYBE A SETBACK.', 'PLAY: NOW. IT COULD GET MUCH WORSE.'].forEach(function (s, i) { S.g.fillStyle = 'rgba(28,42,58,.88)'; S.g.fillRect(146, 122 + i * 21, 308, 18); S.word(s, 154, 131 + i * 21, 8, '#fff', 'left', 294); }); }},
      {hold: 1000, draw: function (t) { room(t, '#22324a', true); S.pic(o.pic, 100, S.H - 40, Math.min(140, S.H - 80)); S.wrap(said, 330, S.H * 0.45, 12, '#fff', 250, 18, 'center'); }}], done: function () { if (!q.plan) choose('rest'); H.refresh(); }});
  }
  function mix(a, b, k) { return a + (b - a) * k; }
  function back(x) { if (!x.j.rehab27.was) return; try { native.call(L, x.m, 'battle', 0, true); } catch (e) { C.warn('rehab', e); } }
  function returned(x) { var q = x.j.rehab27, o = face(x), W = S.W, crest = x.pro ? S.crest(x.pro.club, true) : S.crest(num(x.m.gmlmyteam_id)); q.show = ''; if (x.pro) back(x); H.save(); talk(x, [{kind: 'fan', mood: 'win', who: '@endzone_eddie', tag: '', text: 'HE IS BACK HE IS BACK HE IS BACK'}]);
    return S.open({label: 'The comeback', scenes: [{hold: 1400, sound: 'win', enter: function () { S.confetti([o.shirt, '#ffffff'], 50); }, draw: function (t) { S.stadium(o.shirt, t * 1.5); S.badge(crest.img, W / 2, S.H - 120, 120, 0.3); F.man(F.pose('run', t / 420), Object.assign({skin: '#8a5a3c'}, o), mix(-40, 240, S.out(S.span(t, 200, 1500))), S.H - 16, 3.6); S.fade(S.span(t, 500, 500), function () { S.word(last(x).toUpperCase() + ' IS BACK', W / 2, 34, 24, '#ffe08a', 'center', 330); S.word(q.missed + (q.missed === 1 ? ' WEEK' : ' WEEKS') + ' AWAY. ONE LOUD WALK TO THE HUDDLE.', W / 2, 60, 9, '#fff', 'center', 420); }); }}], done: function () { H.refresh(); }}); }
  function prize(x) { var q = x.j.rehab27, o = face(x), W = S.W; q.show = ''; H.save(); return S.open({label: 'Comeback Player of the Year', scenes: [{hold: 1500, sound: 'win', enter: function () { S.confetti(['#ffe08a', '#ffffff', o.shirt], 90); }, draw: function (t) { var f = S.H - 46; S.hall('#4a3a20', 1.4, [150, 340]); S.pic(o.pic, 150, f + 6, Math.min(140, f - 40)); S.trophy(340, f + 2, 100 * S.out(S.span(t, 300, 700))); S.crowd(); S.word('COMEBACK PLAYER OF THE YEAR', W / 2 - 24, 24, 15, '#ffe08a', 'center', 380); S.word('MISSED ' + q.missed + '. CAME BACK FOR ' + q.games + '. ' + q.bigs + ' BIG ONES.', W / 2 - 24, 44, 9, '#fff', 'center', 380); }}], done: function () { H.refresh(); }}); }
  S.wait('rehab', function () { var x = H.context(), q = x && x.j.rehab27; if (!live(x) || !q || !q.show) return false; S.kits().then(function (k) { kits = k; }); return q.show === 'hurt' ? hurt(x) : q.show === 'back' ? returned(x) : prize(x); });
  api.fresh = fresh; api.hurt = hurt;
})(typeof window !== 'undefined' ? window : globalThis);
