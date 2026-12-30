/*
 * RL 27 spring position battles (college dynasty, you as a coach).
 *
 * Before the first game, up to three jobs are open: your closest starter and backup at
 * each spot. Watch three days, choose who gets the first-team reps, then name your
 * starter and tell the other man. The pick changes the real depth chart. Get it right
 * and your starter improves; get it wrong and it comes back in week 5.
 *
 * Athletics Office > PROGRAM > POSITION BATTLES. Kept in rl27_spring. Rules:
 * rl27-battle-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27BattleCore, P = root.RL27Program, V = root.RL27ShowsArt, F = root.RL27Film, KEY = 'rl27_spring'; if (!R || !S || !K || !P || !V || !F || root.RL27Battle) return;
  var api = root.RL27Battle = {newcomers: newcomers, enabled: true, book: book, check: check, page: page, run: run, again: again, build: build}, num = S.num, kits = {}, rnd = Math.random;
  function kit() { return root.RBC27CoachDecisions.kit; }
  function book(m, v) { return S.note(m, KEY, v); }
  function yr(m) { return num(m.gmlyear, 1); }
  function wk(m) { return num(m.gmlweek); }
  function open(m) { var f; if (wk(m) > 1) return false; if (wk(m) < 1) return true; f = root.gml_Script_s_get_human_fixture_by_week(m, m, 1); if (!f || f === -4 || !root.ds_exists(f, 1)) return true; return !/^(win|loss|tie)$/.test(String(root.ds_map_find_value(f, 'human_win'))); }
  function read(p) { var k = kit(), o = {id: k.ref(p), pos: String(k.get(p, 'rb_depth_pos') || {1: 'QB', 2: 'RB', 3: 'TE', 4: 'WR', 5: 'OL', 6: 'DL', 8: 'DB', 9: 'S'}[k.num(p, 'position')] || ''), map: p, reserve: !!k.get(p, 'rb_reserve') || !!k.get(p, 'backup'), ok: !k.get(p, 'redshirt') && !k.get(p, 'rb_benched') && k.num(p, 'condition') > 0 && !!k.ref(p), name: k.first && k.last ? (String(k.get(p, 'fname') || '') + ' ' + String(k.get(p, 'lname') || '')).trim() : '', last: String(k.get(p, 'lname') || ''), age: k.num(p, 'age')}; K.KEYS.forEach(function (q) { o[q] = k.num(p, q); }); return o; }
  // The first men at a spot who aren't in reserve start (that is how the game fills the field). Everybody else is a backup.
  function men(m) { var seen = {}; return kit().roster(m).map(function (p) { var o = read(p), j = K.JOBS[o.pos]; if (o.ok && !o.reserve && j) seen[o.pos] = (seen[o.pos] || 0) + 1; o.backup = !!j && (o.reserve || o.ok && seen[o.pos] > j[2]); return o; }); }
  function man(m, id) { return men(m).filter(function (p) { return p.id === id; })[0] || null; }
  function promote(m, up, down) { var k = kit(), a = k.get(up, 'rb_reserve') ? 1 : 0, b = k.get(down, 'rb_reserve') ? 1 : 0; k.set(up, 'rb_reserve', b); k.set(down, 'rb_reserve', a); if (k.swapDepth(m, up, down)) return true; k.set(up, 'rb_reserve', a); k.set(down, 'rb_reserve', b); return false; }
  // A new dynasty has no backups yet. Then new men walk in this spring: real roster spots, close enough to push your starter.
  var NATIVE = {QB: 1, RB: 2, TE: 3, WR: 4, OL: 5, DL: 6, OLB: 7, MLB: 7, DB: 8, S: 9};
  function newcomers(m) {
    var all = men(m), room = 34 - all.length, want = K.spots(all, Math.min(3, room), rnd); if (all.some(function (p) { return p.backup && p.ok; })) return 0;
    want.forEach(function (w, i) {
      var p = root.gml_Script_s_create_player(m, m, NATIVE[w.pos], w.age, 1, 2), set = function (q, v) { root.ds_map_set(p, q, v); }; if (p == null || p === -4 || !root.ds_exists(p, 1)) return;
      set('position', NATIVE[w.pos]); set('age', w.age); set('teamid', num(m.gmlmyteam_id)); set('signed_year', yr(m)); set('condition', 100); set('rc_cost', 0); set('rb_walk_on', 1); set('rb_dynasty_id', num(m.gmlmyteam_id) + '-' + yr(m) + '-' + (9000 + all.length) + i + '-' + Math.floor(10000 + rnd() * 89999));
      try { root.gml_Script_s_college_correct_new_player(m, m, p); } catch (_) {}
      K.KEYS.forEach(function (q) { set(q, w.r[q]); set('max_' + q, w.max[q]); }); set('rb_depth_pos', w.pos); set('rb_reserve', 1); root.ds_list_add(m.gmlroster, p);
    });
    if (want.length && root.gml_Script_s_tag_backups_internal) root.gml_Script_s_tag_backups_internal(m, m, m.gmlroster); return want.length;
  }
  function build(m) { var n = book(m); if (n.y === yr(m)) return n; newcomers(m); var list = K.find(men(m), 3).map(function (q) { return K.start(q, rnd); }); if (!list.length) return n; return book(m, {y: yr(m), list: list, re: []}); }
  function save(m) { try { root.gml_Script_s_savegame(m, m); } catch (e) { console.warn('[RL27] battle save', e); } }
  var YEAR = function (a) { return ['FR', 'SO', 'JR', 'SR', 'GR'][Math.max(0, Math.min(4, a - 18))]; };

  // ---- Scenes -----------------------------------------------------------------------------------------------------
  function face(m, p) { var k = kits[num(m.gmlmyteam_id)] || {}; try { return S.face({map: p.map, pos: p.pos, shirt: k.shirt || '#24407a', helmet: k.helmet || '#ffffff'}); } catch (_) { return null; } }
  function plate(p, x, y, w, tag, c) { V.bar(x, y, w, 46); S.word(p.last.toUpperCase(), x + w / 2, y + 13, 13, '#ffe08a', 'center', w - 14); S.word(YEAR(p.age) + '   ' + K.ovr(p) + ' OVR', x + w / 2, y + 27, 8, '#fff', 'center', w - 14); S.word(tag, x + w / 2, y + 38, 6.5, c || '#cfe3ff', 'center', w - 14); }
  function film(kind, ok, x, y, w, h, t, ks) { var g = S.g, s = w / S.W; g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x, y + h - S.H * s); g.scale(s, s); g.fillStyle = '#07060d'; g.fillRect(0, 0, S.W, S.H); F.play(kind, ok, t, ks, null); g.restore(); g.strokeStyle = '#5b6178'; g.lineWidth = 3; g.strokeRect(x - 1, y - 1, w + 2, h + 2); }
  function reps(q, i, m, a, b, go) { return [{t: 'SPLIT THE REPS', v: 0}, {t: a.last.toUpperCase() + ' WITH THE ONES', v: 1}, {t: b.last.toUpperCase() + ' WITH THE ONES', v: 2}].map(function (z) { return {t: z.t, go: function () { K.day(q, a, b, z.v, rnd); if (z.v) kit().xp((z.v === 1 ? a : b).map, 10); go(); }}; }); }
  function run(m, q, done) {
    var a = man(m, q.a), b = man(m, q.b), job = K.JOBS[q.pos], fa, fb, ks, n = book(m), res = null, talk = null; if (!a || !b) { q.done = 1; book(m, n); return false; } q = n.list.filter(function (z) { return z.pos === q.pos; })[0]; q.day = 0; q.log = []; q.reps = [];
    var me = kits[num(m.gmlmyteam_id)] || {shirt: '#24407a', helmet: '#ffffff', pants: '#ffffff'}; ks = [me, {shirt: me.pants && me.pants !== me.shirt ? me.pants : '#e8e8ee', helmet: me.helmet, pants: me.shirt}]; fa = face(m, a); fb = face(m, b); function keep() { book(m, n); }
    function dayScene(i) {
      return Object.assign({hold: 2300, sound: 'card', draw: function (t) {
        var s = q.log[i] || [0, 0], W = S.W, up = S.out(S.span(t, 900, 900)), h = Math.min(96, S.H - 118); S.hall('#22304a', 0.9, [120, 360]); S.word('DAY ' + (i + 1) + ': ' + K.DAYS[i].t, W / 2, 14, 13, '#ffe08a', 'center', 300);
        [[a, 14, s[0]], [b, 248, s[1]]].forEach(function (z, k) { film(job[1], z[2] >= 66 || z[2] >= s[1 - k], z[1], 26, 218, h, (t + k * 260) % F.MS, ks); V.bar(z[1], 30 + h, 218, 24, t > 1900 && z[2] > s[1 - k] ? '#1d5a46' : null); S.word(z[0].last.toUpperCase(), z[1] + 10, 42.5 + h, 10, '#fff', 'left', 140); S.word(Math.round(z[2] * up), z[1] + 208, 42.5 + h, 14, t > 1900 && z[2] > s[1 - k] ? '#7fe08a' : '#ffe08a', 'right'); });
        S.fade(S.span(t, 1900, 300), function () { var tot = K.total(q); S.word(i ? 'SPRING GRADE SO FAR   ' + tot[0] + ' TO ' + tot[1] : Math.abs(s[0] - s[1]) < 5 ? 'YOU COULD NOT SPLIT THEM' : (s[0] > s[1] ? a : b).last.toUpperCase() + ' WON THE DAY', W / 2, 64 + h, 8.5, '#fff', 'center', 440); });
      }}, i < 2 ? {picks: reps(q, i + 1, m, a, b, keep)} : {picks: [{t: 'START ' + a.last.toUpperCase(), go: function () { choose(1); }}, {t: 'START ' + b.last.toUpperCase(), go: function () { choose(2); }}]});
    }
    function choose(v) {
      var w = v === 1 ? a : b, l = v === 1 ? b : a, ok = K.right(q, a, b, v), max = {}, up = ''; if (v === 2) promote(m, b.map, a.map); q.pick = v; q.done = 1; q.ok = ok ? 1 : 0; kit().morale(w.map, 6); kit().xp(w.map, 30); K.KEYS.forEach(function (k) { max[k] = num(kit().get(w.map, 'max_' + k), 10); });
      if (ok && (up = K.grow(w, max))) kit().set(w.map, up, Math.min(max[up], num(kit().get(w.map, up)) + 1)); res = {w: w, l: l, up: up}; keep();
    }
    var scenes = [
      {hold: 1300, sound: 'slam', picks: reps(q, 0, m, a, b, keep), draw: function (t) { var W = S.W, k = S.out(S.span(t, 0, 500)), h = Math.min(120, S.H * 0.52); S.hall('#3a2a1a', 1.3, [112, 368]); S.pic(fa, 112 - (1 - k) * 160, S.H * 0.62, h); S.pic(fb, 368 + (1 - k) * 160, S.H * 0.62, h); S.word('WHO STARTS AT ' + job[0] + '?', W / 2, 15, 14, '#ffe08a', 'center', 330); S.word('VS', W / 2, S.H * 0.36, 24, '#fff', 'center'); S.fade(S.span(t, 500, 300), function () { plate(a, 32, S.H * 0.62 - 4, 160, 'HAS THE JOB', '#7fe08a'); plate(b, 288, S.H * 0.62 - 4, 160, 'WANTS IT', '#ffb08f'); S.word('DAY 1 REPS', W / 2, S.H * 0.7, 8, '#fff', 'center', 90); }); }},
      dayScene(0), dayScene(1), dayScene(2),
      {hold: 1200, sound: 'win', enter: function () { S.confetti([me.shirt, me.helmet, '#ffe08a'], 60); }, picks: K.TALK.map(function (z) { return {t: z.t, risk: !!z.unrest, go: function () { talk = z; kit().morale(res.l.map, z.morale); if (z.unrest) kit().unrest(m, res.l.map, z.unrest, 'playing'); if (z.reopen || !q.ok) n.re = (n.re || []).concat([{pos: q.pos, a: res.w.id, b: res.l.id, wrong: q.ok ? 0 : 1, up: 1}]); keep(); }}; }), draw: function (t) { if (!res) return; var W = S.W; S.hall(me.shirt, 1.5, [W / 2]); S.pic(res.w === a ? fa : fb, W / 2, S.H * 0.66, Math.min(128, S.H * 0.52) * S.pop(S.span(t, 0, 400))); S.word(res.w.last.toUpperCase() + ' IS YOUR STARTER', W / 2, 16, 17, '#ffe08a', 'center', 440); S.fade(S.span(t, 500, 300), function () { V.bar(70, S.H * 0.66, 340, 20); S.word('NOW, WHAT DO YOU TELL ' + res.l.last.toUpperCase() + '?', W / 2, S.H * 0.66 + 10.5, 9, '#fff', 'center', 326); }); }},
      {hold: 800, sound: 'chime', draw: function (t) { if (!res || !talk) return; var W = S.W; S.hall('#22304a', 1.1, [W / 2]); S.crowd(); S.word(res.l.last.toUpperCase(), W / 2, S.H * 0.2, 17, '#ffe08a', 'center', 420); S.word(talk.d, W / 2, S.H * 0.32, 9.5, '#fff', 'center', 430); S.fade(S.span(t, 400, 300), function () { V.bar(90, S.H * 0.45, 300, 22); S.word(res.up ? res.w.last.toUpperCase() + ' EARNED +1 ' + res.up.toUpperCase() : res.w.last.toUpperCase() + ' GETS THE FIRST SNAP', W / 2, S.H * 0.45 + 11.5, 9, '#7fe08a', 'center', 286); }); }}
    ];
    return S.open({label: 'Position battle', scenes: scenes, done: function () { V.forget(); save(m); if (done) done(); }});
  }
  // Week 5: he wants it back.
  function again(m, z) {
    var w = man(m, z.a), l = man(m, z.b), n = book(m), msg = null, fl, me = kits[num(m.gmlmyteam_id)] || {shirt: '#24407a'}; n.re = (n.re || []).filter(function (q) { return !(q.pos === z.pos && q.a === z.a); }); book(m, n); if (!w || !l || w.backup || !l.backup || !l.ok) return false; fl = face(m, l);
    return S.open({label: 'He wants the job', done: function () { V.forget(); save(m); }, scenes: [
      {hold: 1300, sound: 'card', picks: [{t: 'GIVE HIM THE JOB', go: function () { var ok = promote(m, l.map, w.map); if (ok) { (n.list || []).forEach(function (q) { if (q.pos === z.pos && (q.a === z.b || q.b === z.b)) q.pick = q.a === z.b ? 1 : 2; }); book(m, n); } kit().morale(l.map, 10); kit().morale(w.map, -8); if (z.wrong && ok) { var max = {}, up; K.KEYS.forEach(function (k) { max[k] = num(kit().get(l.map, 'max_' + k), 10); }); up = K.grow(l, max); if (up) kit().set(l.map, up, Math.min(max[up], num(kit().get(l.map, up)) + 1)); } msg = [l.last.toUpperCase() + ' TAKES OVER', z.wrong ? 'He should have had it all along. The team can feel it.' : 'He gets his shot. ' + w.last + ' is not happy.', true]; }},
        {t: 'STAY WITH ' + w.last.toUpperCase(), go: function () { kit().morale(l.map, z.wrong ? -8 : -3); kit().morale(w.map, 4); if (z.wrong) kit().unrest(m, l.map, 0.08, 'playing'); msg = ['YOU STAND PAT', w.last + ' keeps the job and knows you have his back.', !z.wrong]; }}], draw: function (t) { var W = S.W; S.hall('#4a2436', 1.2, [118]); S.pic(fl, 118, S.H * 0.7, Math.min(130, S.H * 0.55)); S.word(l.last.toUpperCase() + ' WANTS THE JOB', W / 2, 18, 16, '#ffe08a', 'center', 350); S.fade(S.span(t, 300, 300), function () { V.bar(206, 44, 258, 62); S.wrap(z.wrong ? 'He has been the best man in practice for a month, and everybody in the building knows it.' : 'You told him the job was still open. He came by your office to ask about it.', 216, 58, 8.5, '#fff', 238, 13); S.word(w.last.toUpperCase() + ' ' + K.ovr(w) + '     ' + l.last.toUpperCase() + ' ' + K.ovr(l), 335, 122, 9, '#cfe3ff', 'center', 250); }); }},
      {hold: 800, sound: 'chime', draw: function (t) { if (!msg) return; S.hall(msg[2] ? '#1d5a46' : '#4a2436', 1.1, [S.W / 2]); S.crowd(); S.word(msg[0], S.W / 2, S.H * 0.3, 18, '#ffe08a', 'center', 420); S.word(msg[1], S.W / 2, S.H * 0.45, 9.5, '#fff', 'center', 430); }}
    ]});
  }
  function check(m) {
    if (!api.enabled || !P.coach(m) || P.open || num(m.gmlintro) > 0 || !root.RBC27CoachDecisions) return false; var n = book(m), z;
    if (open(m)) { n = build(m); if (n.y !== yr(m) || n.seen) return false; n.seen = 1; book(m, n); return S.open({label: 'Spring ball', done: page, scenes: [{hold: 1000, sound: 'open', draw: function (t) { S.stadium((kits[num(m.gmlmyteam_id)] || {}).shirt || '#24407a', t); S.crowd(); S.word('SPRING BALL', S.W / 2, 30, 26, '#ffe08a', 'center', 420); S.word(n.list.length === 1 ? 'ONE JOB IS UP FOR GRABS' : n.list.length + ' JOBS ARE UP FOR GRABS', S.W / 2, 54, 10, '#fff', 'center', 420); n.list.forEach(function (q, i) { var a = man(m, q.a), b = man(m, q.b); if (!a || !b) return; S.fade(S.span(t, 400 + i * 260, 300), function () { var y = 74 + i * 30; V.bar(70, y, 340, 25); S.word(K.JOBS[q.pos][0], 80, y + 13, 8, '#ffe08a', 'left', 110); S.word(a.last + ' vs ' + b.last, 400, y + 13, 9.5, '#fff', 'right', 200); }); }); }}]}); }
    if (n.y === yr(m) && wk(m) >= 5 && wk(m) <= 7 && (z = (n.re || [])[0])) return again(m, z); return false;
  }
  S.kits().then(function (k) { kits = k || {}; });
  S.wait('battle', check);
  function page() {
    var m = R.master(), n = open(m) ? build(m) : book(m), on = open(m) && n.y === yr(m); P.page('POSITION BATTLES', function (k) {
      if (n.y !== yr(m) || !n.list) return k.w('Position battles happen in the spring, before your first game. Come back next season.', 60, 100, 360, 10); return k.t(on ? 'THREE DAYS EACH. YOU NAME THE STARTER.' : 'THE JOBS ARE SET FOR THE SEASON', 10, 34, 460, 14, 8, '#d4e6fa', 'center') + n.list.map(function (q, i) {
        var y = 52 + i * 58, a = man(m, q.a), b = man(m, q.b); if (!a || !b) return ''; var tot = q.day ? K.total(q) : null, cell = function (p, x, won) { return k.t(p.name, x, y + 20, 134, 15, p.name.length > 14 ? 8 : 9.5, won ? '#7fe08a' : '#fff') + k.t(YEAR(p.age) + '   ' + K.ovr(p) + ' OVR', x, y + 35, 134, 13, 7, '#d4e6fa'); };
        return k.box(10, y, 460, 53) + k.t(K.JOBS[q.pos][0], 18, y + 3, 200, 15, 9, '#ffe577') + cell(a, 18, q.pick === 1) + k.t('VS', 156, y + 22, 26, 16, 9, '#ffe577', 'center') + cell(b, 190, q.pick === 2) + (q.done ? k.t('SPRING GRADE ' + tot[0] + ' TO ' + tot[1], 326, y + 4, 138, 14, 7, '#d4e6fa', 'flex-end') + k.t((q.pick === 1 ? a : b).last.toUpperCase() + ' STARTS', 326, y + 22, 138, 16, 9, '#7fe08a', 'flex-end') : (on ? k.btn('WATCH', function () { P.close(); run(m, q, page); }, 362, y + 12, 98, 30) : k.t(a.last.toUpperCase() + ' KEPT THE JOB', 326, y + 20, 138, 16, 8, '#d4e6fa', 'flex-end')));
      }).join('');
    }, function () { P.menu(); });
  }
  P.add({id: 'battles', t: 'POSITION BATTLES', d: function (m) { var n = book(m), left = n.y === yr(m) && n.list ? n.list.filter(function (q) { return !q.done; }).length : 0; return open(m) ? left || n.y !== yr(m) ? 'Spring ball. Decide who wins the job.' : 'Every job is decided.' : 'Two players, one job. Every spring.'; }, n: function (m) { var n = book(m); return open(m) && n.y === yr(m) && n.list ? n.list.filter(function (q) { return !q.done; }).length : 0; }, open: page});
})(typeof window !== 'undefined' ? window : globalThis);
