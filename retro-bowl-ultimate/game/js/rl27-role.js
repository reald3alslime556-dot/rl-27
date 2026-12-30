/*
 * RL 27 new coach, new role (career, college and the NFL).
 *
 * College: the first week after your school changes head coaches. NFL: when you change
 * teams, and some years when your coordinator leaves. The new coordinator (made up, a
 * real coach never gets a line) sits you down, shows you film and gives you another job.
 * Take it, talk him into the one you want, or tell him he is wrong. Your job changes how
 * the game plays: more runs or passes, a longer reach, a faster first step, more power.
 * Three good games in it and it is yours: the effect doubles.
 * MORE > GAME WEEK > MY ROLE. Saved in journey.role27. Rules: rl27-role-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27RoleCore, V = root.RL27ShowsArt, A = root.RL27PregameArt, Z = root.RL27RoleArt, C = root.RBC27Career, H = root.RBC27Journey, M = root.RBC27CareerMatchday, G = root.RBC27CareerSenior, ID = 'rl27Role', rnd = Math.random; if (!R || !S || !K || !V || !A || !Z || !C || !H || !H.ui || !M || !G || root.RL27Role) return;
  R.feature({id: ID, area: 'career', name: 'RL 27 new coach, new role', default: true, online: 'off'});
  var api = root.RL27Role = {enabled: true, meet: meet, live: live, line: tell, stat: stat, colors: colors, life: life, name: name, force: false}, num = S.num, ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df', g = null, kits = {};
  S.kits().then(function (k) { kits = k || {}; }).catch(function () {});
  function on() { return api.enabled && R.on(ID) && !R.online(); }
  function live(x) { return !!(x && !x.setup && !x.preview && !x.j.retired && (!x.pro || x.pro.club >= 0 && !x.pro.retired)); }
  function name(x) { var n = x.pro && x.pro.player ? x.pro.player.name : [C.get(x.p, 'fname'), C.get(x.p, 'lname')].join(' '); return {full: n, last: String(n).split(' ').slice(1).join(' ') || n}; }
  function colors(x) { // his team: {c shirt, e trim, crest, kit, name}
    if (x.pro) { var t = S.club(x.pro.club); return {c: '#' + t.primary, e: '#' + t.secondary, crest: S.crest(x.pro.club, true), name: t.mascot, kit: {shirt: '#' + t.primary, helmet: '#' + t.helmet, pants: '#' + t.pants, skin: '#8a5a3c'}}; }
    var id = num(x.m.gmlmyteam_id), k = kits[id] || {shirt: '#24407a', helmet: '#ffffff', pants: '#ffffff'}; return {c: k.shirt, e: k.helmet === k.shirt ? k.pants : k.helmet, crest: S.crest(id), name: String(C.get(x.m.gmlmyteam, 'name') || ''), kit: {shirt: k.shirt, helmet: k.helmet, pants: k.pants, skin: '#8a5a3c'}};
  }
  function stamp(x) { return x.pro ? 'p' + x.pro.year + '.' + x.pro.club : 'c' + num(x.m.gmlyear, 1) + '.' + num(x.m.gmlmyteam_id); }
  function hash(n) { n = Math.sin(n * 91.7 + 3.1) * 43758.5453; return n - Math.floor(n); }
  // Is there somebody new in the building?
  function due(x) {
    var b = x.j.role27, at = stamp(x), was = b && b.at; if (api.force) return api.force === true ? 'coord' : api.force; if (was === at) return ''; if (x.pro) { if (!was || was[0] !== 'p') { x.j.role27 = Object.assign({}, b, {at: at}); if (b) delete x.j.role27.id; return ''; } var o = was.slice(1).split('.'); if (num(o[1]) !== x.pro.club) return 'team'; if (x.pro.week > 3) return ''; if (hash(x.pro.year * 7 + x.pro.club * 13) < 0.45) return 'coord'; b.at = at; return ''; }
    var y = num(x.m.gmlyear, 1); if (x.s.coach && x.s.coach.since === y && num(x.m.gmlweek) <= 4) return 'coach'; x.j.role27 = Object.assign({}, b, {at: at}); if (b && was && was.split('.')[1] !== at.split('.')[1]) delete x.j.role27.id; return '';
  }
  function trust(x, n) { var d = x.s.journey.social; if (d) d.hc = Math.max(0, Math.min(100, num(d.hc, 50) + n)); }
  function post(x, l) { if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(x.s, l); }

  // ---- The meeting -----------------------------------------------------------------------------------------------------
  function meet(x, why) {
    if (S.active) return false; var old = x.j.role27 || {}, seed = Math.floor(rnd() * 997), who = K.MEN[seed % K.MEN.length], me = name(x), k = colors(x), role = K.give(x.pos, old.id, rnd()), was = K.role(x.pos, old.id), face = S.face({map: x.p, pos: x.pos, state: x.s, shirt: '#22283a', helmet: '#ffffff'}), you = V.me(face, {id: 'role', kind: 'hoodie', color: S.css(S.floor(k.c)), trim: k.e, crest: k.crest, team: k.c}), coach = {id: 'co' + seed, seed: seed, name: who, skin: ['#e2b08a', '#8a5a3c', '#b9794e', '#5b3a28'][seed % 4], hair: ['#5a4632', '#1d1714', '#8d8a90'][seed % 3], style: seed % 3 ? 'slick' : 'short', beard: seed % 2 === 0, jacket: S.css(S.mix(S.rgb(k.c), [20, 22, 34], 0.4)), shirt: '#f0f2f8', tie: k.e}, o = {c: k.c, e: k.e, crest: k.crest, coach: coach, you: you, talk: -1}, say = null, foe = {shirt: '#e8e8ee', helmet: '#d6d9de', pants: '#9aa0ae', skin: '#b9794e'}, pair = [k.kit, foe], chance = K.talks(x.s.journey.social && x.s.journey.social.hc), end = null, title = ({coach: 'YOUR SCHOOL HAS A NEW COACH', team: 'NEW TEAM, NEW PLAYBOOK', coord: 'YOU HAVE A NEW COORDINATOR'})[why] || 'YOU HAVE A NEW COORDINATOR';
    var mine = {at: stamp(x), by: who, id: role.id, was: was ? was.id : '', g: 0, hit: 0, k: ''}, others = K.roles(x.pos).filter(function (q) { return q.id !== role.id; }), want = was && was.id !== role.id ? was : others[0];
    var L = [[1, who.toUpperCase(), me.last + ', sit down. I have been watching your film.'], [1, who.toUpperCase(), role.d]];
    function set(q, mood) { mine.id = q.id; mine.mood = mood; x.j.role27 = mine; H.save(); }
    return S.open({label: 'New coach, new role', done: function () { V.forget(); A.forget(); if (x.j.role27 !== mine) { set(role, 'buy'); } if (H.current && H.current()) H.refresh(); }, scenes: [
      {hold: 1800, sound: 'open', auto: 8600, draw: function (t) { var i = t < 4300 ? 0 : 1, at = t - 600 - i * 3700; o.talk = at > 0 && at < 2300 ? 1 : -1; A.begin(); var z = Z.meeting(t, o); A.end(); if (i) Z.film(role.film, z, t - 4300, pair); else { S.word(title.split(',')[0], z.x + z.w / 2, z.y + z.h * 0.42, 9, '#ffe08a', 'center', z.w - 12); S.word(k.name.toUpperCase(), z.x + z.w / 2, z.y + z.h * 0.64, 12, '#fff', 'center', z.w - 12); } if (at > 0) V.caption(at, L[i][1], L[i][2], S.H - 50, '#8fc7ff'); }},
      {hold: 900, sound: 'slam', picks: [{t: 'I WILL DO IT', go: function () { set(role, 'buy'); trust(x, 8); end = ['HE LIKES THAT', 'Coach trust +8. Your new job starts this week.', true]; }}, {t: 'TALK HIM OUT OF IT', go: function () { var ok = rnd() < chance; if (ok) { set(want, 'ask'); trust(x, 2); role = want; end = ['HE HEARD YOU OUT', 'You got the job you wanted: ' + want.t + '.', true]; } else { set(role, 'ask'); trust(x, -4); end = ['HE SHOOK HIS HEAD', 'Coach trust -4. The job is still ' + role.t + '.', false]; } }}, {t: 'YOU ARE WRONG', risk: true, go: function () { set(role, 'prove'); trust(x, -8); end = ['THE ROOM GOT QUIET', 'Coach trust -8. Master the job and you get it all back, twice.', false]; }}], draw: function (t) {
        A.begin(); o.talk = -1; var z = Z.meeting(t + 2000, o); A.end(); S.g.fillStyle = 'rgba(6,6,16,.86)'; S.g.fillRect(0, 0, S.W, S.H); S.word('YOUR NEW JOB', S.W / 2, 22, 9, '#cfe3ff', 'center'); S.word(role.t, S.W / 2, 44, 25 * S.pop(S.span(t, 100, 350)), '#ffe08a', 'center', 400); if (was) S.word('IT WAS: ' + was.t, S.W / 2, 64, 8, '#b9b4c9', 'center', 300);
        S.fade(S.span(t, 450, 300), function () { V.bar(90, 78, 300, 46); S.word('A GOOD GAME', 102, 91, 7.5, '#cfe3ff'); S.word(role.goal, 378, 91, 9, '#fff', 'right', 190); S.word('ON THE FIELD', 102, 110, 7.5, '#cfe3ff'); S.word(effect(role), 378, 110, 9, '#7fe08a', 'right', 190); S.word('Three good games and it doubles.', S.W / 2, 138, 7.5, '#fff', 'center'); S.word('TALK HIM OUT OF IT: ' + Math.round(chance * 100) + '% CHANCE, YOU GET "' + want.t + '"', S.W / 2, S.H - 54, 7, '#cfd8ff', 'center', 420); }); }},
      {hold: 900, sound: 'chime', draw: function (t) { if (!end) return; S.hall(end[2] ? '#1d5a46' : '#4a2436', 1.1, [S.W / 2]); S.crowd(); S.word(end[0], S.W / 2, S.H * 0.28, 20, '#ffe08a', 'center', 420); S.word(end[1], S.W / 2, S.H * 0.42, 9.5, '#fff', 'center', 430); S.fade(S.span(t, 400, 300), function () { V.bar(120, S.H * 0.52, 240, 26); S.word(role.t, S.W / 2, S.H * 0.52 + 13.5, 12, '#7fe08a', 'center', 226); }); }}
    ]});
  }
  function effect(r) { var f = r.fx, o = []; if (f.play) o.push(f.play === 'run' ? 'MORE RUNS CALLED' : 'MORE PASSES CALLED'); if (f.fast) o.push('FASTER FIRST STEP'); if (f.reach) o.push('LONGER REACH'); if (f.power) o.push('MORE POWER'); return o.join(', ') || 'COACH TRUST EVERY GOOD GAME'; }

  // ---- In the game --------------------------------------------------------------------------------------------------------
  function life() { try { if (root.global.rbCareerHS || root.global.gmlexhibition || root.RL27OT7 && root.RL27OT7.run) return null; return C.playerSeason(R.master()) ? C.state(R.master()) : null; } catch (_) { return null; } }
  function now(c) { // this game: {r, k: how strong} or null
    c = c || R.controller(); if (!c || !c.gmlteam) return null; if (g && g.c === c) return g.v; var v = null, s, b, p; try { if (on() && M.careerMatch() && (s = life()) && (b = s.journey && s.journey.role27) && b.id) { p = M.position() || s.position; var q = K.role(p, b.id); if (q) v = {r: q, k: num(b.hit) >= K.MASTER ? 2 : 1, b: b, s: s, p: p}; } } catch (_) {} g = {c: c, v: v}; return v;
  }
  function mine(p, c) { try { return !!p && M.mine(p, c || R.controller()); } catch (_) { return false; } }
  R.modifiers('ratings.matchSetup').add(ID, function (v, ctx) { var q = now(ctx && ctx.cont), p = ctx && ctx.player; if (q && q.r.fx.fast && p && num(p.gmlmy_accel) > 0 && mine(p, ctx.cont)) p.gmlmy_accel = num(p.gmlmy_accel) * (1 + q.r.fx.fast * q.k); return v; });
  R.modifiers('catch.reach').add(ID, function (v, ctx) { var q = now(); return q && q.r.fx.reach && mine(ctx && ctx.player) ? Number(v) * (1 + q.r.fx.reach * q.k) : v; });
  R.modifiers('tackle.strength').add(ID, function (v, ctx) { var q = now(), f = q && q.r.fx.power; if (!f || !ctx) return v; f *= q.k; return mine(ctx.attacker) ? Number(v) * (1 + f) : mine(ctx.target) ? Number(v) * (1 - f) : v; });
  R.modifiers('cpu.playType').add(ID, function (play, ctx) { // the coordinator calls your number
    if (play) return play; var c = ctx && ctx.cont || R.controller(), q = now(c), f = q && q.r.fx; if (!f || !f.play || num(c.gmlpossession) !== num(c.gmlhuman_team)) return play; var at = c.gmlplaystart_time; if (!g.roll || g.roll[0] !== at) g.roll = [at, rnd()]; var d = num(c.gmldown), far = num(c.gmlyards); if (f.play === 'run' && d >= 3 && far > 5) return play; return g.roll[1] < f.k * (q.k === 2 ? 1.4 : 1) ? f.play : play;
  });
  function stat(c, pos) { var m = M.statMap(c, pos); return m != null && C.exists(m) ? G.statLine(pos, function (k) { return C.get(m, k); }) : {}; }
  R.matchEnd.listen('rl27/role', {before: function () { try { var c = R.controller(), q = now(c), h; if (!q) return null; h = num(c.gmlhuman_team); var m = R.master(), P = root.RBC27ProLeague && root.RBC27ProLeague.careerStatus(m); return {q: q, l: stat(c, q.p), won: num(c.gmlteam_score[h]) > num(c.gmlteam_score[1 - h]), k: P ? 'p' + P.year + '.' + P.week : 'c' + num(m.gmlyear) + '.' + num(m.gmlweek)}; } catch (_) { return null; } }, after: function (_, e) {
    g = null; if (!e) return; try { var s = C.state(R.master()) || e.q.s, b = s.journey && s.journey.role27; if (!b || b.id !== e.q.r.id) return; var o = K.game(b, e.q.p, e.l, e.won, e.k), d = s.journey.social; if (!o) return; if (d) d.hc = Math.max(0, Math.min(100, num(d.hc, 50) + (o.ok ? 3 : -1)));
      if (o.mastered) { b.news = 1; if (d) d.hc = Math.min(100, num(d.hc) + (b.mood === 'prove' ? 16 : 6)); if (root.RL27Fans) root.RL27Fans.add(s, [{kind: 'writer', mood: 'win', who: 'Dana Whitlock', tag: 'POSTGAME', check: 1, text: 'They changed his job and he got better at it. Three big games as the "' + e.q.r.t.toLowerCase() + '" guy.'}]); } } catch (x) { console.warn('[RL27] role', x); }
  }});

  // ---- When, and the page ---------------------------------------------------------------------------------------------------
  S.wait('role', function () { if (!on()) return false; var x = H.context && H.context(); if (!live(x)) return false; var w = due(x); if (w) { api.force = false; return meet(x, w); } var b = x.j.role27; if (b && b.news) { delete b.news; var r = K.role(x.pos, b.id); H.save(); return !!r && S.open({label: 'Role mastered', scenes: [{hold: 1400, sound: 'win', enter: function () { S.confetti(['#ffd45a', '#ffffff', '#77e0b1'], 80); }, draw: function (t) { S.hall('#1d5a46', 1.5, [S.W / 2]); S.crowd(); S.word('THE JOB IS YOURS', S.W / 2, S.H * 0.22, 14, '#fff', 'center'); S.word(r.t, S.W / 2, S.H * 0.4, 27 * S.pop(S.span(t, 200, 400)), '#ffe08a', 'center', 430); S.fade(S.span(t, 700, 300), function () { S.word(effect(r) + ', TWICE AS MUCH', S.W / 2, S.H * 0.58, 9.5, '#7fe08a', 'center', 430); }); }}]}); } return false; });
  function tell(x) { var b = x.j.role27, r = b && b.id && K.role(x.pos, b.id); return r ? r.t.charAt(0) + r.t.slice(1).toLowerCase() + (num(b.hit) >= K.MASTER ? '. Mastered' : '. ' + num(b.hit) + ' of ' + K.MASTER + ' good games') : 'Changes when a new coach comes in'; }
  H.page('role27', function (x) {
    var b = x.j.role27, r = b && b.id && K.role(x.pos, b.id); if (!live(x) || !r) return {title: 'MY ROLE', extra: B(60, 76, 360, 74) + ui.para('You play your normal job for now. When a new coach comes in, or you change teams, he will sit you down and give you a new one. It shows up here.', 78, 90, 326, 4, 8.5)};
    var n = num(b.hit), done = n >= K.MASTER, out = B(10, 36, 460, 60) + T('YOUR JOB', 22, 41, 200, 13, 7.5, dim) + T(r.t, 22, 53, 330, 24, 17, gold) + T('From ' + b.by, 22, 78, 300, 13, 7.5, dim) + T(done ? 'MASTERED' : n + ' OF ' + K.MASTER, 340, 53, 118, 24, 14, done ? mint : '#fff', 'right') + T('GOOD GAMES', 340, 78, 118, 13, 7, dim, 'right');
    out += B(10, 102, 460, 58) + T('A GOOD GAME', 22, 108, 140, 16, 8, dim) + T(r.goal, 170, 108, 288, 16, 10, '#fff', 'right') + T('ON THE FIELD', 22, 133, 140, 16, 8, dim) + T(effect(r) + (done ? ', DOUBLED' : ''), 170, 133, 288, 16, 9, mint, 'right') + B(10, 166, 460, 40) + T('GAMES IN THIS JOB', 22, 178, 200, 16, 8, dim) + T(num(b.g), 170, 176, 288, 18, 12, '#fff', 'right') + T(done ? 'Coach trust goes up 3 every good game.' : 'Three good games and the effect doubles. Coach trust goes up 3 every good game.', 10, 212, 460, 14, 7, dim, 'center'); return {title: 'MY ROLE', extra: out};
  });
  if (root.RL27Story) root.RL27Story.add({t: 'MY ROLE', page: 'role27', show: function (x) { return live(x); }, line: tell});
})(typeof window !== 'undefined' ? window : globalThis);
