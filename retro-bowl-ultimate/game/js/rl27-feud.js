/*
 * RL 27 rival coach feud (college dynasty, you as a coach).
 *
 * A made-up coach takes over a school on your schedule and makes it personal. He goes
 * after recruits on your board, talks to the press about you, and you play him every
 * year his school is on your schedule. Wins, losses, heat and stolen recruits are kept.
 * You can answer him, call him out, or go take one of his. He is a real coach in the
 * dynasty's own coach file, so he can be fired, and then you outlasted him.
 *
 * Shows come up by themselves when the hub is quiet, at most one a week. The page is
 * Athletics Office > PROGRAM > RIVAL COACH. Kept in rl27_feud. Rules: rl27-feud-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27FeudCore, P = root.RL27Program, V = root.RL27ShowsArt, A = root.RL27PregameArt, KEY = 'rl27_feud'; if (!R || !S || !K || !P || !V || !A || root.RL27Feud) return;
  var api = root.RL27Feud = {enabled: true, book: book, check: check, page: page, force: null}, num = S.num, kits = {}, rnd = Math.random;
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function exists(t) { return !!(t && t !== -4 && root.ds_exists(t, 1)); }
  function team(m, uid) { var t = root.gml_Script_s_get_team_by_id(m, m, uid); return exists(t) ? t : null; }
  function book(m, v) { return S.note(m, KEY, v); }
  function kit() { return root.RBC27CoachDecisions.kit; }
  function yr(m) { return num(m.gmlyear, 1); }
  function wk(m) { return num(m.gmlweek); }
  function name(m, uid) { var t = team(m, uid); return t ? String(get(t, 'name')) : 'Somebody'; }
  function pool(m) { try { return kit().pool(m); } catch (_) { return null; } }
  function find(m, id) { return root.RBC27Coaches.people(m).filter(function (c) { return c.id === id; })[0] || null; }
  function game(m, w) { // your game that week
    var f = root.gml_Script_s_get_human_fixture_by_week(m, m, w); if (!exists(f)) return null; var me = num(m.gmlmyteam_id), h = num(get(f, 'home_team'), -1), a = num(get(f, 'away_team'), -1), home = h === me, x = num(get(f, 'home_score'), -1), y = num(get(f, 'away_score'), -1), r = String(get(f, 'human_win'));
    return {uid: home ? a : h, home: home, week: w, rivalry: !!get(f, 'rivalry_name'), us: home ? x : y, them: home ? y : x, done: (r === 'win' || r === 'loss' || r === 'tie') && x >= 0 && y >= 0, r: r};
  }
  function log(n, m, t, good) { n.log = (n.log || []).concat([{y: yr(m), w: wk(m), t: t, g: good ? 1 : 0}]).slice(-7); }
  function all(m, d) { kit().roster(m).forEach(function (p) { kit().morale(p, d); }); }
  function save(m) { try { root.gml_Script_s_savegame(m, m); } catch (e) { console.warn('[RL27] feud save', e); } }

  // ---- Who he is ------------------------------------------------------------------------------------------------------
  function hire(m, n) {
    var games = [], w, t, mine = team(m, num(m.gmlmyteam_id)); for (w = Math.max(1, wk(m) + 1); w <= 14; w++) { var g = game(m, w); if (!g || g.done || !(t = team(m, g.uid))) continue; games.push({uid: g.uid, week: w, rivalry: g.rivalry, conf: get(t, 'conference') === get(mine, 'conference'), prestige: num(get(t, 'rb_nil_prestige'), 50)}); }
    var g0 = K.school(games, num(get(mine, 'rb_nil_prestige'), 50), String(m.gmlmyteam_id) + yr(m)); if (!g0) return null; var man = K.who(String(m.gmlmyteam_id) + '.' + yr(m), n.used), h = K.hash(man.n + yr(m)), c = root.RBC27Coaches.hire(m, team(m, g0.uid), {n: man.n, age: 41 + h % 15, w: 38 + h % 30, l: 14 + h % 13, q: 1.3}); if (!c) return null;
    n = {pid: c.id, uid: g0.uid, n: man.n, since: yr(m), w: 0, l: 0, heat: 15, took: 0, got: 0, games: {}, log: [], used: (n.used || []).concat([man.n]).slice(-6), past: n.past || [], raid: -9, talk: -9, after: []}; log(n, m, 'Took over at ' + name(m, g0.uid)); return book(m, n);
  }
  function look(n) { var man = K.MEN.filter(function (x) { return x.n === n.n; })[0] || K.MEN[0], k = kits[n.uid] || {}; return Object.assign({id: 'rc' + n.pid + (k.shirt || ''), seed: K.hash(n.n) % 40, name: n.n.toUpperCase(), jacket: k.shirt || '#5a2230', shirt: '#f4f4f8', tie: k.helmet && k.helmet !== k.shirt ? k.helmet : '#c9a24a'}, man, {n: undefined, name: n.n.toUpperCase()}); }
  function tone(uid, d) { var k = kits[uid]; return S.css(S.floor(k ? k.shirt : d || '#24407a', k ? k.helmet : '#ffffff')); }

  // ---- Scenes ------------------------------------------------------------------------------------------------------------
  // Him at his press table. up: how high the words sit.
  function podium(n, crest, t, talking, dim) {
    A.begin(); var B = A.B, w = B.w, f = Math.round(B.h * 0.7), c = tone(n.uid), man = look(n); A.put(V.presswall({c: c, crest: crest}, w, f), 0, 0); if (dim) A.rect(0, 0, w, f, 'rgba(6,6,18,.45)'); V.person(man, w >> 1, f + 2, t, talking, 2); V.counter(f, c); V.gesture(man, w >> 1, f, t, talking, 2); if (t < 1500 || t % 4200 < 300) V.flash(t, 5, 5); A.end();
  }
  function says(n, crest, text, more) { return Object.assign({hold: 1100, sound: 'card', draw: function (t) { podium(n, crest, t, t > 300 && t < 2600); if (t > 300) V.caption(t - 300, n.n.toUpperCase(), '"' + text + '"', S.H - (more && more.picks ? 92 : 54)); }}, more || {}); }
  function card(title, sub, good, lines, tn) { return {hold: 900, sound: good ? 'win' : 'thud', enter: function () { if (good) S.confetti(['#ffe08a', '#ffffff', '#77e0b1'], 45); }, draw: function (t) { S.hall(tn || (good ? '#1d5a46' : '#5a1f2a'), 1.2, [S.W / 2]); S.crowd(); S.word(typeof title === 'function' ? title() : title, S.W / 2, S.H * 0.24, 21, good ? '#ffe08a' : '#ff9a8f', 'center', 420); S.fade(S.span(t, 250, 300), function () { S.word(typeof sub === 'function' ? sub() : sub, S.W / 2, S.H * 0.38, 9.5, '#fff', 'center', 440); }); (typeof lines === 'function' ? lines() : lines || []).forEach(function (l, i) { S.fade(S.span(t, 500 + i * 160, 300), function () { V.bar(S.W / 2 - 130, S.H * 0.47 + i * 24, 260, 20); S.word(l, S.W / 2, S.H * 0.47 + i * 24 + 10.5, 8.5, '#fff', 'center', 246); }); }); }}; }
  function show(m, label, scenes) { return S.open({label: label, scenes: scenes, done: function () { V.forget(); A.forget(); save(m); }}); }
  function intro(m, n, moved) {
    var c = S.crest(n.uid), mine = S.crest(num(m.gmlmyteam_id)), sch = name(m, n.uid);
    return show(m, 'Rival coach', [
      {hold: 1300, sound: 'slam', draw: function (t) { var W = S.W, k = S.pop(S.span(t, 100, 420)); S.stadium(tone(n.uid), t); S.badge(c.img, W / 2, S.H * 0.42, 104 * k); S.crowd(); S.fade(S.span(t, 400, 300), function () { V.bar(70, 14, 340, 26, '#a5182a'); S.word(moved ? 'HE HAS A NEW JOB' : 'BREAKING: A NEW HEAD COACH', W / 2, 27.5, 13, '#fff', 'center', 326); }); S.fade(S.span(t, 800, 300), function () { V.bar(70, S.H - 58, 340, 38, S.css(S.mix(S.rgb(tone(n.uid)), [0, 0, 0], 0.45))); S.word(n.n.toUpperCase(), W / 2, S.H - 45, 15, '#ffe08a', 'center', 326); S.word('IS THE NEW COACH AT ' + sch.toUpperCase(), W / 2, S.H - 29, 9, '#fff', 'center', 326); }); }},
      says(n, c, K.line('hire', n.pid)),
      {hold: 900, sound: 'chime', draw: function (t) { var W = S.W; S.hall('#3a2030', 1.2, [120, 360]); S.badge(mine.img, 118, S.H * 0.38, 74); S.badge(c.img, 362, S.H * 0.38, 74); S.crowd(); S.word('VS', W / 2, S.H * 0.38, 22, '#fff', 'center'); S.word('YOU HAVE A RIVAL', W / 2, 24, 18, '#ffe08a', 'center', 400); V.bar(38, S.H * 0.6, 404, 42); S.wrap('He wants your recruits and he wants to beat you. Keep up with it in the Athletics Office, under PROGRAM.', W / 2, S.H * 0.6 + 14, 8.5, '#fff', 384, 14, 'center'); }}
    ]);
  }
  function week(m, n, g) {
    var c = S.crest(n.uid), mine = S.crest(num(m.gmlmyteam_id)), md = K.mood(n.heat); n.seen = yr(m) + '.' + wk(m); book(m, n);
    return show(m, 'Feud week', [
      {hold: 1200, sound: 'slam', draw: function (t) { var W = S.W, k = S.pop(S.span(t, 100, 400)); S.hall('#5a1f2a', 1.3, [118, 362]); S.badge(mine.img, 118, S.H * 0.4, 84 * k); S.badge(c.img, 362, S.H * 0.4, 84 * k); S.crowd(); S.word('YOU AND ' + n.n.split(' ').pop().toUpperCase() + ' THIS WEEK', W / 2, 24, 15, '#ffe08a', 'center', 336); S.word(n.w, 118, S.H * 0.68, 26, '#fff', 'center'); S.word(n.l, 362, S.H * 0.68, 26, '#fff', 'center'); S.word(K.lead(n), W / 2, S.H * 0.4, 9, '#fff', 'center', 130); S.fade(S.span(t, 700, 300), function () { S.word(md[0], W / 2, S.H - 22, 10, md[1], 'center', 420); }); }},
      says(n, c, K.line('week', n.pid + '.' + yr(m)), {hold: 1700, picks: [
        {t: 'SHOW THE TEAM', go: function () { all(m, 4); n.heat = K.clamp(n.heat + 8, 0, 100); n.fuel = yr(m) + '.' + g.week; book(m, n); }},
        {t: 'KEEP IT QUIET', go: function () { n.heat = K.clamp(n.heat - 4, 0, 100); book(m, n); }}]})
    ]);
  }
  function result(m, n, g) {
    var win = g.r === 'win', tie = g.r === 'tie', c = S.crest(n.uid), hot = n.heat, lines = []; n.games[yr(m) + '.' + g.week] = 1; if (win) n.w++; else if (!tie) n.l++; n.heat = K.clamp(n.heat + (win ? 6 : tie ? 2 : 10), 0, 100); log(n, m, (win ? 'You beat him ' : tie ? 'Tied him ' : 'He beat you ') + Math.max(g.us, g.them) + '-' + Math.min(g.us, g.them), win);
    if (win) { var h = 10 + Math.round(hot / 10), got = 0; try { got = kit().hours(m, h); } catch (_) {} kit().fans(m, 4); all(m, 3); if (got > 0) lines.push('+' + got + ' RECRUITING HOURS'); lines.push('FANS LOVED IT', 'THE TEAM IS FIRED UP'); }
    else if (!tie) { kit().fans(m, -3); all(m, n.fuel === yr(m) + '.' + g.week ? -5 : -2); lines.push('FANS TOOK IT HARD', n.fuel === yr(m) + '.' + g.week ? 'THE LOCKER ROOM IS QUIET' : 'HE WILL BRING IT UP ALL YEAR'); }
    book(m, n); if (tie) return false;
    return show(m, 'Feud result', [card(win ? 'YOU BEAT ' + n.n.split(' ').pop().toUpperCase() : n.n.split(' ').pop().toUpperCase() + ' GOT YOU', Math.max(g.us, g.them) + '-' + Math.min(g.us, g.them) + '     ' + K.lead(n), win, lines), says(n, c, K.line(win ? 'lost' : 'won', n.pid + '.' + yr(m)))]);
  }
  function out(m, n) {
    var good = n.w >= n.l; n.past = (n.past || []).concat([{n: n.n, w: n.w, l: n.l, y0: n.since, y1: yr(m)}]).slice(-5); var old = Object.assign({}, n); n.pid = 0; n.end = yr(m); book(m, n);
    return show(m, 'Rival out', [says(old, S.crest(old.uid), K.line('out', 1)), card('YOU OUTLASTED HIM', old.n + ' is out of a job. You finished ' + K.record(old) + ' against him.', true, ['HE TOOK ' + old.took + ' OF YOUR RECRUITS', 'YOU TOOK ' + old.got + ' OF HIS'])]);
  }
  // The recruit as a card, with where he stands with both of you.
  function chip(p, m, n, x, y, w, t) { V.bar(x, y, w, 62); S.word(p.pos + '  ' + String(p.name).toUpperCase(), x + 10, y + 13, 11, '#ffe08a', 'left', w - 20); for (var i = 0; i < p.stars; i++) S.word('★', x + 12 + i * 11, y + 27, 9, '#ffe08a', 'center'); var hers = (p.suitors || []).filter(function (s) { return s[0] === n.uid; })[0], a = S.out(S.span(t, 300, 600)); [['YOU', p.user, '#7fe08a'], [name(m, n.uid).toUpperCase(), hers ? hers[1] : 0, '#ff9a6a']].forEach(function (z, k) { S.word(z[0], x + 10, y + 40 + k * 13, 7, '#fff', 'left', 78); S.g.fillStyle = '#0a0c1a'; S.g.fillRect(x + 92, y + 37 + k * 13, w - 130, 6); S.g.fillStyle = z[2]; S.g.fillRect(x + 92, y + 37 + k * 13, (w - 130) * z[1] / 100 * a, 6); S.word(Math.round(z[1]), x + w - 10, y + 40 + k * 13, 8, '#fff', 'right'); }); }
  function raid(m, n, p) {
    var c = S.crest(n.uid), res = null, who = p.name, cr = kit().credits(m); K.push(p, n.uid, 13, p.user - 6); n.raid = yr(m) * 20 + wk(m); n.heat = K.clamp(n.heat + 5, 0, 100); n.after = (n.after || []).concat([[yr(m), p.id, who]]).slice(-12); log(n, m, 'Went after ' + p.pos + ' ' + who); book(m, n);
    function pick(k) { return function () { if (k === 'fly' && !kit().spend(m, 1)) k = 'call'; res = K.answer(p, n.uid, k, rnd()); if (res.good) n.heat = K.clamp(n.heat + 2, 0, 100); book(m, n); }; }
    return show(m, 'He wants your recruit', [
      says(n, c, K.line('raid', p.id, who)),
      {hold: 1200, sound: 'thud', picks: [{t: 'CALL HIM TONIGHT', go: pick('call')}].concat(cr >= 1 ? [{t: 'FLY OUT (1 CREDIT)', go: pick('fly')}] : []).concat([{t: 'LET HIM TALK', risk: true, go: pick('let')}]), draw: function (t) { S.hall('#4a2436', 1.2, [S.W / 2]); S.word('HE IS AFTER YOUR GUY', S.W / 2, 22, 17, '#ff9a8f', 'center', 340); chip(p, m, n, 100, 42, 280, t); S.fade(S.span(t, 700, 300), function () { S.word(n.n + ' was at his school this morning. What do you do?', S.W / 2, S.H * 0.6, 9, '#fff', 'center', 430); }); }},
      {hold: 900, sound: 'card', draw: function (t) { var ok = res && res.good; S.hall(ok ? '#1d5a46' : '#5a1f2a', 1.2, [S.W / 2]); S.crowd(); S.word(res ? res.t : '', S.W / 2, 24, 19, ok ? '#ffe08a' : '#ff9a8f', 'center', 420); chip(p, m, n, 100, 46, 280, t); S.fade(S.span(t, 500, 300), function () { S.word(res ? res.d : '', S.W / 2, S.H * 0.68, 9, '#fff', 'center', 440); }); }}
    ]);
  }
  function talk(m, n) {
    var c = S.crest(n.uid), res = null, kind = n.w > n.l ? 'behind' : n.l > n.w ? 'ahead' : 'talk'; if (rnd() < 0.4) kind = 'talk'; n.talk = yr(m) * 20 + wk(m); book(m, n);
    return show(m, 'He is talking', [says(n, c, K.line(kind, n.pid + '.' + n.talk), {hold: 1700, picks: [
      {t: 'FIRE BACK', risk: true, go: function () { n.heat = K.clamp(n.heat + 16, 0, 100); kit().fans(m, 3); all(m, 2); log(n, m, 'You fired back at him', true); res = ['THEY PLAYED IT ALL DAY', 'Your fans loved it. So did your players. Now you have to beat him.', true]; book(m, n); }},
      {t: 'STAY CLASSY', go: function () { n.heat = K.clamp(n.heat - 5, 0, 100); try { kit().trust(m, 'rl27feud', 2); } catch (_) {} res = ['YOU TOOK THE HIGH ROAD', 'Your athletic director noticed.', true]; book(m, n); }},
      {t: 'PRINT IT OUT', go: function () { n.heat = K.clamp(n.heat + 7, 0, 100); all(m, 4); res = ['IT IS TAPED TO EVERY LOCKER', 'The team practiced angry today.', true]; book(m, n); }}]}),
      card(function () { return res ? res[0] : ''; }, function () { return res ? res[1] : ''; }, true, [])]);
  }

  // ---- When --------------------------------------------------------------------------------------------------------------
  function check(m) {
    if (!api.enabled || !P.coach(m) || P.open || num(m.gmlintro) > 0 || !root.RBC27Coaches || !root.RBC27Coaches.hire || !root.RBC27Coaches.namedOn()) return false; var n = book(m), y = yr(m), w = wk(m), g, i, c;
    if (!n.pid) { if (n.end && y <= n.end || n.none === y + '.' + w) return false; c = hire(m, n); if (!c) { n.none = y + '.' + w; book(m, n); return false; } return intro(m, c); }
    c = find(m, n.pid); if (!c || !c.uid || c.uid === num(m.gmlmyteam_id)) return out(m, n);
    if (c.uid !== n.uid) { n.uid = c.uid; log(n, m, 'Left for ' + name(m, c.uid)); book(m, n); return intro(m, n, true); }
    n.games = n.games || {}; for (i = 1; i <= Math.max(w, 1); i++) if (!n.games[y + '.' + i] && (g = game(m, i)) && g.uid === n.uid && g.done) { if (y === n.since && i < w - 1 && !n.seen) { n.games[y + '.' + i] = 1; continue; } return result(m, n, g); }
    g = game(m, w); if (g && g.uid === n.uid && !g.done) return n.seen === y + '.' + w ? false : week(m, n, g); if (n.ev === y + '.' + w) return false; n.ev = y + '.' + w; count(m, n); book(m, n); if (w < 1) return false;
    var at = y * 20 + w, q = pool(m), p = q && w >= 2 && w <= 13 && K.target(q.prospects, n.uid, q.user.uid), r = api.force || rnd();
    if (p && (r === 'raid' || at - n.raid >= 3 && r < 0.6)) return raid(m, n, p); if (r === 'talk' || at - n.talk >= 4 && r !== 'raid' && rnd() < 0.55) return talk(m, n); return false;
  }
  function count(m, n) { // which of the ones he went after has he landed
    var q = pool(m); if (!q || !n.after) return; n.after = n.after.filter(function (a) { if (a[0] !== yr(m)) return false; var p = q.prospects.filter(function (x) { return x.id === a[1]; })[0]; if (!p || p.status === 0) return true; if (p.to === n.uid) { n.took++; log(n, m, 'He signed ' + p.pos + ' ' + p.name); } return false; });
  }
  S.kits().then(function (k) { kits = k || {}; });
  S.wait('feud', check);

  // ---- The page ------------------------------------------------------------------------------------------------------------
  function page() {
    var m = R.master(), n = book(m), back = function () { P.menu(); }; if (!n.pid) return P.page('RIVAL COACH', function (k) { return k.w(n.end ? 'Your last rival is out of coaching. Somebody new will want a piece of you next season.' : 'Nobody has made it personal yet. Play a week and see who shows up.', 60, 90, 360, 10) + (n.past || []).map(function (q, i) { return k.t(q.n.toUpperCase() + '   ' + q.w + '-' + q.l, 60, 140 + i * 16, 360, 14, 8, '#ffe577'); }).join(''); }, back);
    var c = find(m, n.pid) || {}, md = K.mood(n.heat), q = pool(m), cr = kit().credits(m), at = yr(m) * 20 + wk(m), next = null, i; for (i = Math.max(1, wk(m)); i <= 15 && !next; i++) { var g = game(m, i); if (g && g.uid === n.uid && !g.done) next = i; }
    P.page('RIVAL COACH', function (k) {
      var sc = S.crest(n.uid), wait = Math.max(0, 3 - (at - num(n.mine, -9))), can = q && wk(m) >= 1 && wk(m) <= 13 && wait === 0 && cr >= 1, out = k.box(8, 36, 172, 190) + '<div id="rl27-feudlogo"></div>' + k.t(n.n.toUpperCase(), 12, 104, 164, 18, n.n.length > 12 ? 10 : 12, '#ffe577', 'center') + k.t(name(m, n.uid).toUpperCase(), 12, 121, 164, 13, 8, '#fff', 'center') + k.t('AGE ' + (c.age || '?') + '    CAREER ' + num(c.w) + '-' + num(c.l), 12, 134, 164, 13, 7, '#d4e6fa', 'center') + k.t('YOU VS HIM', 18, 153, 80, 14, 7, '#d4e6fa') + k.t(K.record(n), 98, 150, 72, 20, 14, n.w >= n.l ? '#7fe08a' : '#ff9a8f', 'flex-end') + k.t('HE TOOK', 18, 172, 80, 13, 7, '#d4e6fa') + k.t(n.took + (n.took === 1 ? ' RECRUIT' : ' RECRUITS'), 88, 172, 82, 13, 8, '#fff', 'flex-end') + k.t('YOU TOOK', 18, 186, 80, 13, 7, '#d4e6fa') + k.t(n.got + (n.got === 1 ? ' RECRUIT' : ' RECRUITS'), 88, 186, 82, 13, 8, '#fff', 'flex-end') + k.t(next ? next === wk(m) ? 'YOU PLAY HIM THIS WEEK' : 'YOU PLAY HIM IN WEEK ' + next : 'NOT ON THE SCHEDULE NOW', 12, 206, 164, 13, 7, '#ffe577', 'center');
      out += k.box(188, 36, 284, 40) + k.t('HEAT', 196, 40, 60, 14, 9, '#ffe577') + k.t(md[0], 250, 40, 214, 14, 7.5, md[1], 'flex-end') + k.bar(196, 60, 268, 8, n.heat, md[1]) + k.box(188, 82, 284, 106) + k.t('WHAT HAS HAPPENED', 196, 85, 200, 14, 8, '#ffe577') + (n.log || []).slice(-5).reverse().map(function (l, i) { return k.t('Y' + l.y + ' W' + l.w, 196, 101 + i * 17, 46, 15, 7, '#d4e6fa') + k.t(l.t, 244, 101 + i * 17, 222, 15, 8, l.g ? '#7fe08a' : '#fff'); }).join('');
      out += k.btn(wait && q ? 'WAIT ' + wait + (wait === 1 ? ' WEEK' : ' WEEKS') : 'TAKE A RECRUIT (1 CREDIT)', can ? function () { steal(m, n); } : null, 188, 194, 176, 30) + k.btn(n.called === yr(m) ? 'CALLED OUT' : 'CALL HIM OUT', n.called === yr(m) ? null : function () { n.called = yr(m); n.heat = K.clamp(n.heat + 20, 0, 100); kit().fans(m, 3); all(m, 2); log(n, m, 'You called him out by name', true); book(m, n); save(m); page(); }, 368, 194, 104, 30);
      var tries = 0; root.setTimeout(function logo() { var el = root.document.getElementById('rl27-feudlogo'); if (!el || tries++ > 120) return; if (!sc.img || !sc.img.src && !sc.img.toDataURL) return root.setTimeout(logo, 120); el.innerHTML = k.img(sc.img.src || sc.img.toDataURL(), 62, 42, 64, 60); }, 0); return out;
    }, back);
  }
  function steal(m, n) {
    var q = pool(m), list = q ? K.prey(q.prospects, n.uid, q.user.uid) : [], pr = num(get(team(m, num(m.gmlmyteam_id)), 'rb_nil_prestige'), 50);
    P.page('HIS RECRUITS', function (k) {
      if (!list.length) return k.w('He does not have anybody you can take right now. Check again after the next game.', 60, 100, 360, 10); return k.t('ONE TRY. IT COSTS A COACH CREDIT, WIN OR LOSE.', 10, 34, 460, 14, 8, '#d4e6fa', 'center') + list.map(function (p, i) { var y = 52 + i * 44, o = K.odds(p, pr); return k.box(10, y, 460, 40) + k.t(p.pos, 18, y + 4, 36, 16, 10, '#ffe577') + k.t(p.name, 56, y + 4, 170, 16, 10) + k.stars(p.stars, 56, y + 21, 80, 14) + k.t(p.status === 1 ? 'COMMITTED TO HIM' : 'LEANING HIS WAY', 142, y + 21, 130, 14, 7, p.status === 1 ? '#ff9a8f' : '#ffe08a') + k.t(Math.round(o * 100) + '% CHANCE', 270, y + 4, 90, 32, 9, o >= 0.5 ? '#7fe08a' : '#ffe08a', 'center') + k.btn('GO GET HIM', function () { go(m, n, p, o); }, 368, y + 5, 94, 29); }).join('');
    }, page);
  }
  function go(m, n, p, o) {
    if (!kit().spend(m, 1)) return; n.mine = yr(m) * 20 + wk(m); var ok = rnd() < o, res = K.raid(p, n.uid, ok); n.heat = K.clamp(n.heat + 10, 0, 100); if (ok) n.got++; log(n, m, ok ? 'You flipped ' + p.pos + ' ' + p.name : p.name + ' turned you down', ok); book(m, n); P.close();
    show(m, 'Recruit raid', [{hold: 1100, sound: ok ? 'win' : 'thud', enter: function () { if (ok) S.confetti(['#ffe08a', '#ffffff', '#77e0b1'], 60); }, draw: function (t) { S.hall(ok ? '#1d5a46' : '#5a1f2a', 1.2, [S.W / 2]); S.crowd(); S.word(res.t, S.W / 2, 24, 19, ok ? '#ffe08a' : '#ff9a8f', 'center', 420); chip(p, m, n, 100, 46, 280, t); S.fade(S.span(t, 500, 300), function () { S.word(res.d, S.W / 2, S.H * 0.68, 9, '#fff', 'center', 440); }); }}]);
  }
  P.add({id: 'feud', t: 'RIVAL COACH', d: function (m) { var n = book(m); return n.pid ? n.n + ' at ' + name(m, n.uid) + '. ' + K.lead(n).charAt(0) + K.lead(n).slice(1).toLowerCase() + '.' : 'The coach who makes it personal.'; }, open: page});
})(typeof window !== 'undefined' ? window : globalThis);
