/*
 * RL 27 locker room: the talk at halftime, and what happens when you are
 * thrown out of a game.
 *
 * HALFTIME: when the third quarter comes up the match waits, the coach talks
 * and you decide what to do (a coach gives the talk himself). It makes your
 * side a little better or worse for the rest of the game: c.rl27Boost, -1 to 2.
 * EJECTION (rl27-fights.js calls eject): you watch the rest from the locker
 * room, the score is played out without you, and the league may sit you for
 * the next game (journey.susp27, college and NFL).
 *
 * Rules and words: rl27-locker-core.js. Off: RL27Locker.enabled = false.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27LockerCore, F = root.RL27Film, C = root.RBC27Career, B = root.RL27Beef, H = root.RBC27Journey, ID = 'rl27Locker', rnd = Math.random; if (!R || !S || !K || !F || !C || !B || root.RL27Locker) return;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 halftime talks and ejections', default: true, online: 'off'});
  var api = root.RL27Locker = {enabled: true, half: half, eject: eject, room: room, look: look, who: who, get held() { return hold; }}, hold = false, num = S.num, kits = {};
  root.setTimeout(function () { S.kits().then(function (k) { kits = k; }); }, 9200);
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function hs() { var h = root.global && root.global.rbCareerHS; return h && h.stage === 'game' ? h : null; }
  function state(m) { if (hs()) return hs(); if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return C.playerSeason(m) ? C.state(m) : null; } catch (_) { return null; } }
  function off(c) { var m = R.master(), T = root.RBC27CareerStart, W = root.RBC27ExhibitionSides; return !api.enabled || !R.on(ID) || R.online() || !m || num(m.gmlgamepractice) || T && T.practice && T.practice() || root.RL27OT7 && root.RL27OT7.live || W && (W.watching && W.watching() || W.localTwoPlayer && W.localTwoPlayer()) || root.RL27Commentary && root.RL27Commentary.practice(c); }
  function look(side) { // a team's colors and badge in this match
    var m = R.master(), c = R.controller(), t = m && m.gmlteam && m.gmlteam[side], uid = num(t && get(t, 'uid'), -1), k, q, h = hs(); if (uid >= 900000) { q = S.club(uid - 900000); return {shirt: '#' + q.primary, helmet: '#' + q.helmet, pants: '#' + q.pants, crest: S.crest(uid - 900000, true), name: q.mascot || q.name}; }
    if (h) { q = side === num(c && c.gmlhuman_team) ? h.school || {} : (h.schedule || [])[(h.week || 1) - 1] || {}; k = '#' + String(q.primary || q.color || (side ? '24407a' : '8a1f2b')).replace('#', ''); return {shirt: k, helmet: '#ffffff', pants: '#e8e8ee', crest: {}, name: q.name || ''}; }
    k = kits[uid] || {shirt: '#24407a', helmet: '#ffffff', pants: '#ffffff'}; return {shirt: k.shirt, helmet: k.helmet, pants: k.pants, crest: S.crest(uid), name: String(c && c.gmlteam_name && c.gmlteam_name[side] || '')};
  }
  function who(s) { var m = R.master(), last = s && s.lname || '', pos = 'QB', map = null; try { pos = root.RBC27CareerMatchday.position() || pos; } catch (_) {} try { map = C.exists(C.player(m)) && !hs() ? C.player(m) : null; if (!last && map) last = String(get(map, 'lname') || ''); } catch (_) {} return {last: last || 'You', pos: pos, map: map}; }
  function face(s, l) { var w = who(s); try { return S.face({map: w.map || S.stranger((s && s.fname || 'A') + ' ' + w.last, s && s.skin), pos: w.pos, state: s || undefined, shirt: l.shirt, helmet: l.helmet}); } catch (_) { return null; } }

  // ---- The room ----------------------------------------------------------------------------------------
  function sit(k) { return {k: 'lkrsit' + k, p: {h: [2 + k * 0.4, -11], s: [0.6, -8.5], p: [-1, -4.5], a: [2, -6.5, 4.5, -5.5], ab: [3, -7, 5.5, -5.6], l: [3, -5, 3.6, -1], lb: [4, -5, 4.8, -1], turn: 0, x: 0, y: 0}}; }
  function room(t, l, n) { // lockers in the team's color, a bench with players on it
    var g = S.g, H0 = S.H, f = H0 - 58, W = S.W, i, c = S.rgb(l.shirt), wall = g.createLinearGradient(0, 0, 0, f); wall.addColorStop(0, '#20222c'); wall.addColorStop(1, '#343845'); g.fillStyle = wall; g.fillRect(0, 0, W, f);
    for (i = 0; i < 12; i++) { var x = i * 40; g.fillStyle = S.css(S.mix(c, [20, 20, 28], 0.55)); g.fillRect(x + 2, 40, 36, f - 40); g.fillStyle = 'rgba(0,0,0,.42)'; g.fillRect(x + 6, 58, 28, f - 78); g.fillStyle = S.css(S.mix(c, [255, 255, 255], 0.18)); g.fillRect(x + 2, 40, 36, 3); if (i % 3 !== 1) { g.fillStyle = l.shirt; g.fillRect(x + 12, 64, 16, 20); g.fillRect(x + 8, 66, 24, 6); g.fillStyle = l.helmet; g.fillRect(x + 13, 47, 13, 9); } }
    g.fillStyle = '#4a4e5c'; g.fillRect(0, f, W, H0 - f); g.fillStyle = 'rgba(255,255,255,.06)'; for (i = 0; i < 16; i++) g.fillRect(i * 32, f, 1, H0 - f); if (l.crest && l.crest.img) S.badge(l.crest.img, W / 2, f + 30, 46, 0.5);
    for (i = 0; i < 3; i++) { g.save(); g.globalCompositeOperation = 'lighter'; var q = g.createRadialGradient(80 + i * 160, 6, 2, 80 + i * 160, 6, 90); q.addColorStop(0, 'rgba(255,248,220,.35)'); q.addColorStop(1, 'rgba(255,248,220,0)'); g.fillStyle = q; g.fillRect(i * 160 - 20, 0, 200, 100); g.restore(); }
    g.fillStyle = '#7b5a34'; g.fillRect(250, f + 12, 222, 6); g.fillStyle = '#4c3820'; g.fillRect(262, f + 18, 6, 14); g.fillRect(452, f + 18, 6, 14);
    for (i = 0; i < (n == null ? 5 : n); i++) F.man(sit(Math.floor(t / 700 + i) % 2), {shirt: l.shirt, helmet: l.helmet, pants: l.pants, skin: ['#8a5a3c', '#e0ac84', '#5b3a28', '#c48a5e'][i % 4]}, 276 + i * 42, f + 30, 2.3, true); return f;
  }
  function coach(t, x, y, l) { F.man(F.pose(Math.floor(t / 900) % 3 === 1 ? 'flex' : 'stand', 0), {shirt: S.css(S.floor(l.shirt, l.helmet)), helmet: '#3a2a20', pants: '#b9a27c', skin: '#d9a47c'}, x, y, 2.9); }
  function quote(t, s, x, y, w, name) { var g = S.g; g.fillStyle = 'rgba(8,8,16,.86)'; g.fillRect(x, y, w, 74); g.fillStyle = '#ffe08a'; g.fillRect(x, y, 4, 74); S.word(name, x + 14, y + 11, 8, '#ffe08a'); S.wrap(('"' + s + '"').slice(0, Math.floor(t / 20)), x + 14, y + 27, 9.5, '#fff', w - 28, 14); }
  function bar(x, y, w, v) { var g = S.g, i, n = 12, z = Math.round((v + 1) / 3 * n); for (i = 0; i < n; i++) { g.fillStyle = i < z ? v < 0 ? '#ff8f80' : '#74e5bd' : 'rgba(255,255,255,.16)'; g.fillRect(x + i * w / n, y, w / n - 2, 8); } }

  // ---- Halftime -------------------------------------------------------------------------------------------
  function half(c) {
    var m = R.master(), s = state(m), human = num(c.gmlhuman_team) ? 1 : 0, margin = num(c.gmlteam_score[human]) - num(c.gmlteam_score[1 - human]), l = look(human), w = who(s), pic = s && face(s, l), d = s && s.journey && s.journey.social, talk = K.pick(K.COACH[K.mood(margin)], rnd()), list = s ? K.PLAYER : K.STAFF, got = null;
    try { var T = root.RBC27CareerSocial; if (s && T && T.trust) T.trust(s); d = s && s.journey && s.journey.social; } catch (_) {}
    function head(t) { S.word('HALFTIME', S.W / 2, 14, 15, '#ffe08a', 'center'); S.word(String(c.gmlteam_name[human]).toUpperCase() + ' ' + num(c.gmlteam_score[human]) + '     ' + String(c.gmlteam_name[1 - human]).toUpperCase() + ' ' + num(c.gmlteam_score[1 - human]), S.W / 2, 30, 8, '#fff', 'center', 380); }
    function set(id) { got = s ? K.player(id, {team: d && d.team, hc: d && d.hc, margin: margin, grade: null}, rnd()) : K.staff(id, margin, rnd()); boost(c, human, got.boost); if (s) { if (root.RL27Fans) root.RL27Fans.apply(s, {team: got.team, rep: got.rep}, null); B.trust(s, got.hc); } }
    var scenes = [];
    if (s) scenes.push({hold: 900, sound: 'card', draw: function (t) { var f = room(t, l); head(t); coach(t, 60, S.H - 12, l); quote(t, talk, 96, Math.min(96, f - 84), 344, 'COACH'); }});
    scenes.push({hold: 400, sound: 'chime', picks: Object.keys(list).map(function (k) { return {t: list[k].t, go: function () { set(k); }}; }), draw: function (t) { var f = room(t, l); head(t); if (s) S.pic(pic, 64, S.H - 52, Math.min(118, S.H - 100)); else coach(t, 70, S.H - 50, l); S.g.fillStyle = 'rgba(8,8,16,.82)'; S.g.fillRect(126, 76, 330, 42); S.word(s ? 'EVERYBODY IS LOOKING AROUND THE ROOM.' : 'THEY ARE ALL LOOKING AT YOU.', 291, 90, 10, '#fff', 'center', 310); S.word(s ? 'DO YOU SAY SOMETHING?' : 'WHAT DO THEY NEED TO HEAR?', 291, 106, 9, '#ffe08a', 'center', 310); }});
    scenes.push({hold: 1100, draw: function (t) { if (!got) return; var f = room(t, l, got.ok ? 2 : 5), i; head(t); if (got.ok) for (i = 0; i < 4; i++) F.man(F.pose('cheer', t / 700 + i * 0.3), {shirt: l.shirt, helmet: l.helmet, pants: l.pants, skin: ['#5b3a28', '#8a5a3c', '#e0ac84'][i % 3]}, 366 + i * 32, S.H - 8, 2.3); if (s) S.pic(pic, 64, S.H - 8, Math.min(118, S.H - 96)); else coach(t, 70, S.H - 10, l); S.g.fillStyle = 'rgba(8,8,16,.86)'; S.g.fillRect(118, 60, 344, 78); S.wrap(got.line, 290, 76, 10, '#fff', 320, 15, 'center'); S.word('SECOND HALF', 132, 124, 8, '#ffe08a'); bar(236, 120, 210, got.boost); }});
    hold = true; var ok = S.open({label: 'Halftime', scenes: scenes, done: function () { hold = false; if (!got && !s) boost(c, human, 0); }}); if (ok === false) hold = false; return ok !== false;
  }
  function boost(c, side, v) { c.rl27Boost = {side: side, v: v}; var a = c.gmlteam_offense, b = c.gmlteam_defense; if (Array.isArray(a) && Number.isFinite(Number(a[side]))) a[side] = Math.max(0.5, num(a[side]) + v * 0.45); if (Array.isArray(b) && Number.isFinite(Number(b[side]))) b[side] = Math.max(0.5, num(b[side]) + v * 0.45); }
  function lift(p) { var c = R.controller(), b = c && c.rl27Boost; if (!b || !b.v || !p || R.online()) return 0; var side = p.gmloffense ? num(c.gmlpossession) : 1 - num(c.gmlpossession); return side === b.side ? b.v : 0; }
  R.modifiers('catch.reach').add(ID, function (v, x) { var k = lift(x && x.player); return k ? v * (1 + k * 0.05) : v; });
  R.modifiers('tackle.strength').add(ID, function (v, x) { var a = x && lift(x.attacker), t = x && lift(x.target); return a || t ? Number(v) * (1 + a * 0.08 - t * 0.06) : v; });
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c && num(c.gmlquarter) === 3 && !c.rl27Half && num(c.gmlstate) !== 10) { if (S.active) return v; c.rl27Half = 1; if (!off(c) && !(root.RL27Fights && root.RL27Fights.now)) half(c); } } catch (e) { hold = false; console.warn('[RL27] halftime', e); } return v; });
  // The match waits while the locker room is open.
  (function () { var key = 'gml_Script_s_update_commentary', prev = root[key]; if (typeof prev !== 'function') return; var next = function () { if (hold) { if (S.active) return; hold = false; } return prev.apply(this, arguments); }; root[key] = next; try { var i = root.JSON_game.ScriptNames.indexOf(key); if (i >= 0 && root.JSON_game.Scripts[i] === prev) root.JSON_game.Scripts[i] = next; } catch (_) {} if (R.layer) R.layer('s_update_commentary', ID, prev); })();

  // ---- Thrown out ----------------------------------------------------------------------------------------
  function eject(c, o) {
    var m = R.master(), s = o && o.s || state(m), human = num(c.gmlhuman_team) ? 1 : 0, l = look(human), w = who(s), pic = face(s, l), len = 2 + num(m.gmlop_matchlength), q = Math.min(4, num(c.gmlquarter, 1)), left = Math.max(0.04, Math.min(1, ((4 - q) * len * 60 + num(c.gmlminutes) * 60 + num(c.gmlseconds)) / (4 * len * 60))), was = [num(c.gmlteam_score[human]), num(c.gmlteam_score[1 - human])], end = K.rest(was[0], was[1], left, 0, rnd), ban = 0, j = s && s.journey, F2 = root.RL27Fans;
    if (j) { var y = hs() ? 'h' : num(m.gmlyear) + '.' + (root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active() ? 'n' : 'c'), e = j.eject27; if (!e || e.y !== y) e = j.eject27 = {y: y, n: 0}; e.n++; j.ejects = num(j.ejects) + 1; ban = hs() ? 0 : K.suspended(e.n, rnd()); if (ban) j.susp27 = {left: 1, at: 0};
      if (F2) { F2.apply(s, {rep: -8, team: -6, fans: F2.shares(0.5, num(j.social && j.social.fans))}, null); F2.add(s, [{kind: 'hot', mood: 'poor', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: K.say('out', w.last, rnd())}, {kind: 'fan', mood: 'poor', who: '@mikeyfromsection8', tag: '', text: K.say('fan', w.last, rnd())}].concat(o && o.rival ? [{kind: 'troll', mood: 'bad', who: o.handle, tag: 'YOUR RIVAL', check: 1, text: K.say('rival', w.last, rnd())}] : []).concat(ban ? [{kind: 'writer', mood: 'loss', who: 'Greg Hanley', tag: 'The Wire', check: 1, text: K.say('ban', w.last, rnd())}] : [])); } B.trust(s, -8); }
    function board(t, a, b, x, y0) { var g = S.g; g.fillStyle = '#0b0c12'; g.fillRect(x - 78, y0, 156, 62); g.strokeStyle = '#555b6d'; g.lineWidth = 3; g.strokeRect(x - 78, y0, 156, 62); S.word(String(c.gmlteam_name[human]).toUpperCase(), x - 38, y0 + 12, 7, '#cfd8ff', 'center', 70); S.word(String(c.gmlteam_name[1 - human]).toUpperCase(), x + 38, y0 + 12, 7, '#cfd8ff', 'center', 70); S.word(a, x - 38, y0 + 36, 24, '#fff', 'center'); S.word(b, x + 38, y0 + 36, 24, '#fff', 'center'); }
    var won = end[0] > end[1], scenes = [
      {hold: 1300, sound: 'low', draw: function (t) { var k = S.smooth(S.span(t, 100, 2600)), g = S.g; S.stadium(l.shirt, t); g.fillStyle = 'rgba(6,5,14,.5)'; g.fillRect(0, 0, S.W, S.H); g.fillStyle = '#06060a'; g.fillRect(392, S.H - 118, 88, 102); F.man(F.pose('run', t / 900), {shirt: l.shirt, helmet: l.helmet, pants: l.pants, skin: '#8a5a3c'}, 70 + k * 360, S.H - 20, 3); S.word('EJECTED', S.W / 2, 40, 34, '#ff6a5a', 'center'); S.word('TWO SWINGS. ' + w.last.toUpperCase() + ' IS DONE FOR THE NIGHT.', S.W / 2, 70, 10, '#fff', 'center', 420); }},
      {hold: 2600, sound: 'card', draw: function (t) { var f = room(t, l, 0), k = S.span(t, 700, 1900), a = was[0] + Math.round((end[0] - was[0]) * k), b = was[1] + Math.round((end[1] - was[1]) * k); S.pic(pic, 90, S.H - 14, Math.min(130, S.H - 70)); board(t, a, b, 322, 52); S.word(k < 1 ? 'YOU WATCH IT ON THE LOCKER ROOM TV' : won ? 'THEY WON IT WITHOUT YOU' : 'THEY COULD HAVE USED YOU', 322, 130, 10, k < 1 ? '#fff' : won ? '#74e5bd' : '#ffb0a0', 'center', 280); S.word('FINAL', 322, 44, 8, k < 1 ? 'rgba(0,0,0,0)' : '#ffe08a', 'center'); if (k >= 1 && ban) S.fade(S.span(t, 2700, 300), function () { S.word('SUSPENDED FOR THE NEXT GAME', 322, 150, 11, '#ff8f80', 'center', 280); }); }}];
    hold = true; function finish() { hold = false; c.gmlteam_score[human] = end[0]; c.gmlteam_score[1 - human] = end[1]; B.save({s: s, level: hs() ? 'hs' : ''}); root.gml_Script_s_end_match(c, c, won ? 1 : -1); }
    if (S.open({label: 'Ejected', scenes: scenes, done: finish}) === false) finish(); return {score: end, ban: ban};
  }
  // The next game: he sits. rl27-rehab.js knows how.
  if (H && H.week) H.week('rl27susp', function (x) {
    var q = x.j.susp27, P = root.RL27Rehab; if (!q || x.preview || x.setup || !P || !P.bench) return; if (!q.at) { q.at = 1; P.bench(x, 1); if (H.news) H.news(x, 'SUSPENDED', 'You sit out this week. No contact with the team on game day.'); return; }
    delete x.j.susp27; P.unbench(x); if (root.RL27Fans) root.RL27Fans.add(x.s, [{kind: 'fan', mood: 'good', who: '@endzone_ella', tag: '', text: K.say('back', who(x.s).last, rnd())}]);
  });
})(typeof window !== 'undefined' ? window : globalThis);
