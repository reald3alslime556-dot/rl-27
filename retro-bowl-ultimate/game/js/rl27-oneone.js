/*
 * RL 27 1-ON-1: a receiver, a corner and a passer. Nobody else out there.
 *
 * Main menu: pick any star receiver or corner in the league and somebody to go at.
 * Career (MORE > GAME MODES): go at your rivals, a teammate, or a star. Beat a rival
 * and it goes on your record against him and online (rl27-foes.js).
 * Runs on the OT7 field (rl27-ot7-field.js asks place/lineup/talk): a guest player
 * for you, and every rep starts fresh. Rules: rl27-oneone-core.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27OneOneCore, L = root.RL27OT7, F = root.RL27OT7Field, D = root.RBDefense, S = root.RL27Stage, C = root.RBC27Career, M = root.RBC27CareerMatchday, H = root.RBC27Journey, U = root.RBC27UI, doc = root.document, rnd = Math.random; if (!R || !K || !L || !F || !D || !S || !C || !M || !U || root.RL27OneOne) return;
  var api = root.RL27OneOne = {mine: mine, remember: remember, open: open, start: start, sheet: sheet, aside: aside, home: home, scene: scene, result: result, pick: pick, career: function (x, side) { return career(x, side); }, same: function (a, b) { return !!a && !!b && hex(a) === hex(b); }, close: function () { shut(); }, after: after, marked: marked, dry: dry, go: go, get picking() { return !!(st && st.cb && page && page.style.display !== 'none'); }, get game() { return g; }}, g = null, num = S.num, UID = 970400, SKIN = ['8A5A3C', 'BE8559', 'E8B48C'], HAIR = '1A1410';
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function last(n) { var p = String(n).split(' '); if (p.length > 2 && /^[A-Z]\.$/.test(p[1])) p.splice(1, 1); return p.length > 1 ? p.slice(1).join(' ') : n; }
  function hex(c) { return String(c || '24407a').replace('#', '').slice(0, 6).toUpperCase(); }

  // ---- Setting it up ------------------------------------------------------------------------------
  // me, foe: {n, pos: 'WR'|'DB', ovr, skin, color}. sheet: your career player, or null to borrow a star.
  function start(o) {
    var catching = o.me.pos === 'WR', teams = [o.me, o.foe].map(function (p, i) { var c = hex(p.color || (i ? 'A8323E' : '1F4FA0')), s = SKIN[num(p.skin) % 3]; mark(i, p, c); return {uid: UID + i, name: last(p.n).toUpperCase().slice(0, 14), badge: last(p.n).slice(0, 3).toUpperCase(), mascot: '', state: '', stateCode: '', city: '', classification: '1-ON-1', conference: '1-ON-1', primary: c, secondary: 'FFFFFF', grade: 9, kit: {home: [HAIR, s, c, 'FFFFFF', '20242E', 'FFFFFF', s, HAIR], away: [HAIR, s, 'FFFFFF', c, '20242E', c, s, HAIR]}}; });
    var guest = o.sheet || {position: o.me.pos, fname: o.me.n.split(' ')[0], lname: last(o.me.n), stars: 5, ability: 5, skin: o.me.skin, journey: {}, first: true}; guest = Object.assign({}, guest, {position: o.me.pos, ability: Math.max(num(guest.ability), (o.me.ovr - 45) / 10.4)});
    if (o.cover) aside(); var was = root.global.rbCareerHS || null; g = {me: o.me, foe: o.foe, catching: catching, pts: [0, 0], log: [], n: 0, state: 'ready', at: 0, done: o.done, spots: K.SPOTS};
    var ok = L.play({one: api.rules, us: 0, them: 1, home: true, stage: 'regular', guest: guest, hub: !!o.hub, teams: teams, dress: function (mine, his) { man(mine, catching ? 1 : 1, null, 9); star(mine, catching ? 4 : 8, o.me, true); man(his, 1, null, 9); star(his, catching ? 8 : 4, o.foe, false); }, art: {uid: 'one', name: '1-ON-1', mascot: '1-ON-1', primary: '#14161C', secondary: '#FFD45A', crest: crest()}, done: function () { var q = g; g = null; bar(null); if (was && root.global.rbCareerHS !== was) root.global.rbCareerHS = was; if (was && was.stage !== 'game' && root.RBC27CareerRecruit) try { root.RBC27CareerRecruit.reopen(); } catch (_) {} root.setTimeout(function () { finish(q); }, 450); }});
    if (!ok) g = null; return ok;
  }
  // An online game (rl27-duel.js): the same field and uniforms, its own rules. The receiver's team is always the home side.
  function scene(o) {
    var wr = o.wr, db = o.db, c = [hex(wr.color), hex(db.color)], teams = [wr, db].map(function (p, i) { var s = SKIN[num(p.skin) % 3]; mark(i, p, c[i]); return {uid: UID + i, name: last(p.n).toUpperCase().slice(0, 14), badge: last(p.n).slice(0, 3).toUpperCase(), mascot: '', state: '', stateCode: '', city: '', classification: '1-ON-1', conference: '1-ON-1', primary: c[i], secondary: 'FFFFFF', grade: 9, kit: {home: [HAIR, s, c[i], 'FFFFFF', '20242E', 'FFFFFF', s, HAIR], away: [HAIR, s, 'FFFFFF', c[i], '20242E', c[i], s, HAIR]}}; });
    if (o.x && o.x.setup) aside(); var was = root.global.rbCareerHS || null, first = wr.n.split(' ')[0];
    return L.play({one: o.rules, us: 0, them: 1, home: true, stage: 'regular', hub: !!(o.x && !o.x.setup), teams: teams, guest: {position: 'WR', fname: first, lname: last(wr.n), stars: 5, ability: 5, skin: wr.skin, journey: {}, first: true}, dress: function (a, b) { man(a, 1, null, 9); star(a, 4, wr, true); star(b, 8, db, false); }, art: {uid: 'one', name: '1-ON-1', mascot: '1-ON-1', primary: '#14161C', secondary: '#FFD45A', crest: crest()}, done: function () { if (was && root.global.rbCareerHS !== was) root.global.rbCareerHS = was; if (was && was.stage !== 'game' && root.RBC27CareerRecruit) try { root.RBC27CareerRecruit.reopen(); } catch (_) {} root.setTimeout(o.done, 450); }});
  }
  function result(q) { finish({me: q.me, foe: q.foe, pts: q.pts, log: q.log, state: 'over', done: q.done}); }
  function marked(p) { return p.gmlpmap && p.gmlpmap !== -4 && C.exists(p.gmlpmap) && num(C.get(p.gmlpmap, 'rl27_one')) === 1; }
  function after(x, still) { if (x) { if (!still) api.home(x); } else if (root.RBC27Home) try { root.RBC27Home.open(); } catch (_) {} }
  // Somebody else needs a man picked: {side, lock, title, done(p, side), back()}
  function pick(o) { open(null); st.step = 'me'; st.side = o.side; st.cb = o; draw(); }
  function aside() { try { root.RBC27CareerRecruit.close(); } catch (_) {} try { H.close(); } catch (_) {} } // the career pages would sit on top of the field
  // Back to MORE > GAME MODES. In high school the recruiting board has to come up first.
  function home(x) {
    if (!x.setup) return root.RL27Menu.open('modes'); var n = 0, t = root.setInterval(function () { var b = doc.querySelector('#rbc-recruit [data-act="hsHub"]'); if (++n > 40) root.clearInterval(t); if (!b || !b.offsetWidth) return; root.clearInterval(t); b.click(); if (H.context()) root.RL27Menu.open('modes'); }, 100);
  }
  function men(l, pos) { var out = [], i, q; if (l == null || !root.ds_exists(l, 2)) return out; for (i = 0; i < root.ds_list_size(l); i++) { q = root.ds_list_find_value(l, i); if (C.exists(q) && num(C.get(q, 'position')) === pos) out.push(q); } return out; }
  function bars(q, v) { ['skill', 'speed', 'strength', 'stamina'].forEach(function (k) { C.set(q, k, v); }); }
  function man(l, pos, _, v) { men(l, pos).forEach(function (q) { bars(q, v); }); }
  function star(l, pos, p, mine) { var m = men(l, pos), q = mine ? m.filter(function (x) { return C.get(x, 'rb_career_hs') === 1; })[0] || m[0] : m[0]; if (!q) return; m.forEach(function (x) { if (x !== q && C.get(x, 'rb_career_hs') !== 1) bars(x, 3); }); var w = p.n.split(' '); C.set(q, 'fname', w[0]); C.set(q, 'lname', w.slice(1).join(' ') || w[0]); bars(q, K.bars(p.ovr)); C.set(q, 'rl27_one', 1); if (p.skin != null) C.set(q, 'skin', p.skin); }
  function letter(k, t, x, y, n, c) { k.fillStyle = c; k.font = n + 'px RBUBoot,RBCOperator8,monospace'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(t, x, y); }
  function mark(i, p, c) { var a = doc.createElement('canvas'), k; a.width = a.height = 108; k = a.getContext('2d'); k.fillStyle = '#0a0c12'; k.fillRect(8, 0, 92, 108); k.fillRect(0, 8, 108, 92); k.fillStyle = '#' + c; k.fillRect(12, 6, 84, 96); k.fillRect(6, 12, 96, 84); letter(k, last(p.n).charAt(0).toUpperCase(), 56, 58, 70, '#ffffff'); L.addMark(UID + i, a); }
  var badge = null; function crest() { if (badge) return badge; badge = doc.createElement('canvas'); badge.width = badge.height = 104; var k = badge.getContext('2d'); k.globalAlpha = 0.55; letter(k, '1V1', 52, 54, 26, '#ffffff'); k.globalAlpha = 1; return badge; /* painted small on the grass, no box: nothing big behind the play */ }

  // ---- The reps: asked by rl27-ot7-field.js -----------------------------------------------------------
  api.rules = {
    place: function (c) { // same offense every time, one play, straight at the end zone
      if (!g) return; var me = num(c.gmlhuman_team); c.gmlpossession = g.catching ? me : 1 - me; c.gmldown = 1; c.gmlkicking = 0; c.gmlquarter = 1; c.gmlminutes = 1; c.gmlseconds = 59; c.gmlyards = g.spots[Math.min(g.n, 6)]; c.gmlscrimmage = 50 - c.gmlyards; c.gmly_down = 300;
    },
    lineup: function (c, each) {
      if (!g || num(c.gmlstate) !== 2) return; g.state = 'ready'; g.caught = false; g.thrown = false; g.pbu = 0; g.live = false; g.side = rnd() < 0.5 ? -1 : 1; var wr = null, db = null; function want(p) { return p.gmlpmap && p.gmlpmap !== -4 && C.exists(p.gmlpmap) && num(C.get(p.gmlpmap, 'rl27_one')) === 1; }
      each(0x6c, function (p) { if (p.gmloffense && num(p.gmlposition) === 4 && (!wr || want(p))) wr = p; }); each(0x6d, function (p) { if (!p.gmloffense && num(p.gmlposition) === 8 && (!db || want(p))) db = p; });
      each(0x6c, function (p) { var k = num(p.gmlposition); if (p.gmloffense && p !== wr && k !== 1 && k !== 5) root.instance_destroy(c, p.id); }); each(0x6d, function (p) { if (!p.gmloffense && p !== db) root.instance_destroy(c, p.id); });
      if (!wr || !db) return; var dir = num(c.gmldrivedir, 1) === -1 ? -1 : 1, y = num(c.gmly_scrim, 300) + g.side * 84; wr.x = num(c.gmlx_scrim) - dir * 6; wr.y = y; db.x = num(c.gmlx_scrim) + dir * (g.catching ? 104 : 96); db.y = y - g.side * 5; g.wr = wr; g.db = db; g.dir = dir;
      try { if (wr.gmlmy_route != null && root.path_exists(wr.gmlmy_route)) route(wr, dir, g.side); } catch (_) {} pair(c);
    },
    talk: function (c) { dry(); if (g && g.state !== 'over') go(c); return true; }
  };
  // Their receiver runs something different every rep, and the ball waits for his break (rl27-oneone-core.js: BOOK).
  function route(p, dir, side) {
    var id = p.gmlmy_route, deep = g.spots[Math.min(g.n, 6)] * 20 + 130, r = K.route(g.ran || (g.ran = []), deep, rnd()), k = 0.94 + rnd() * 0.12; g.route = r; g.cut = -1; root.path_clear_points(id); root.path_add_point(id, 0, 0, 100);
    r.pts.forEach(function (q) { root.path_add_point(id, Math.min(deep, q[0] * k) * dir, Math.max(-58, q[1] * k), 100); }); p.gmlmy_route_startx = p.x; p.gmlmy_route_starty = p.y; p.gmlmy_route_point = 0; g.brk = [p.x + Math.min(deep, r.pts[r.b][0] * k) * dir, p.y + (p.y > 300 ? -1 : 1) * Math.max(-58, r.pts[r.b][1] * k)];
  }
  // Has he made his cut? Go routes have none: the ball goes up once he is running.
  function open2(D0) { if (g.catching || !g.brk || !g.wr) return true; if (!g.live) return false; if (g.cut < 0 && (Math.hypot(g.wr.x - g.brk[0], g.wr.y - g.brk[1]) < 24 || (g.wr.x - g.brk[0]) * (num(g.dir) || 1) > 0)) g.cut = clock(); return g.cut > 0 && clock() - g.cut > g.route.wait || clock() - g.t0 > 3800; }
  function dry() { list(0x76).forEach(function (w) { w.gmltype = 0; w.gmlwind = 0; }); }
  R.modifiers('cpu.passDelay').add('rl27OneOne', function (d) { return g ? d * (g.catching ? 1.75 + rnd() * 0.9 : 1.1) : d; }); // nobody is rushing him, so he lets it develop
  // One read. He never runs or throws it away: covered or not, late in the rep it goes up.
  function clock() { return num(root.g_pBuiltIn.get_current_time()); } // the game's own clock: passStart is on it, Date.now() is not
  function late(D0) { return !!g.live && clock() - g.t0 > 2300; }
  function over(k, make) { var prev = D[k]; if (typeof prev !== 'function') return; D[k] = make(prev); if (R.layer) R.layer('RBDefense.' + k, 'rl27OneOne', prev); }
  ['scrambleQB', 'throwAway'].forEach(function (k) { over(k, function (prev) { return function () { if (g) return; return prev.apply(this, arguments); }; }); });
  R.modifiers('cpu.playType').add('rl27OneOne', function (v) { return g ? 'pass' : v; }); // nobody to hand it to
  over('qbDecisionMatrix', function (prev) { return function (qb, cont, elapsed) { if (!g || g.catching || !g.wr) return prev.apply(this, arguments); var ok = open2(this); return {target: ok ? g.wr : null, forced: ok, hasCandidate: true, deadline: num(elapsed) + 600}; }; });
  ['chooseReceiver', 'extremeDownfieldReceiver'].forEach(function (k) { over(k, function (prev) { return function () { if (g && !g.catching && !open2(this)) return null; var v = prev.apply(this, arguments); return !v && g && g.wr && (g.catching ? late(this) : true) ? g.wr : v; }; }); });
  over('finalPassSafety', function (prev) { return function () { var v = prev.apply(this, arguments); if (g && v && !v.safe && (g.catching ? late(this) : open2(this))) v = Object.assign({}, v, {safe: true}); return v; }; });
  function pair(c) { var a = c.rbDefenseAssignments; if (a && a.bySlot && g.db && g.wr) { Object.keys(a.bySlot).forEach(function (k) { a.bySlot[k] = null; }); a.bySlot[String(num(g.db.gmlinum))] = g.wr; } }
  function go(c) { // next rep, right now
    root.gml_Script_s_destroy_match_objects(c, c); c.gmlstate = 2; if (c.alarm) for (var i = 0; i < 4; i++) c.alarm[i] = 0; root.global.gmlreplay_do = false; root.gml_Script_s_set_up_play(c, c, true);
  }
  function step(c) {
    if (!g || !c || !c.gmlteam_score) return; var me = num(c.gmlhuman_team), b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1; c.gmlteam_score[me] = g.pts[0]; c.gmlteam_score[1 - me] = g.pts[1]; bar(c); if (g.state === 'over') return;
    if (g.state === 'called') { if (c.alarm) c.alarm[0] = 0; if (++g.at < 95) return; if (K.over(g.pts[0], g.pts[1]) || g.n >= K.REPS) { g.state = 'over'; root.gml_Script_s_end_match(c, c, 1); return; } go(c); return; }
    if (num(c.gmlstate) !== 2 || !b) return; pair(c); if ([0, 1, 18].indexOf(s) < 0) { if (!g.live) g.t0 = clock(); g.live = true; } if (!g.live) return; if (s === 5) { var h = num(b.gmlholder, -1); if (g.wr && h === num(g.wr.id, -2)) g.caught = true; else if (!g.thrown) s = 11; } if (s === 3) g.thrown = true; if (s === 7 && g.db && C.exists(g.db.gmlpmap)) { var n = num(C.get(g.db.gmlpmap, 'stat_career_pbu')); if (n > num(g.was)) g.pbu = 1; g.was = n; }
    if ([4, 6, 7, 8, 9, 11, 20].indexOf(s) < 0) return; var dir = num(c.gmldrivedir, 1) === -1 ? -1 : 1, r = K.rep(s, {caught: g.caught, yards: (num(b.gmlxdead || b.x) - num(c.gmlx_scrim)) * dir / 20, pbu: g.pbu}), mine; if (s === 11) r = K.rep(4, {}); mine = (r.w === 'catch') === g.catching; g.pts[mine ? 0 : 1]++; g.log.push(mine ? 1 : 0); g.n++; g.state = 'called'; g.at = 0; g.told = r.t; call(r.t, mine);
  }
  R.modifiers('match.step').add('rl27OneOne', function (v, c) { try { step(c); } catch (e) { console.warn('[RL27] 1-on-1', e); if (g && g.state !== 'over') { g.state = 'over'; try { root.gml_Script_s_end_match(c, c, 1); } catch (_) {} } } return v; });

  // ---- On the screen -----------------------------------------------------------------------------------------
  var el = null, was = '', shout = null;
  function unit() { var r = doc.getElementById('canvas').getBoundingClientRect(); return {r: r, u: Math.min(r.width / 480, r.height / 222)}; }
  function bar(c) {
    var key = c && g ? g.log.join('') + g.state : ''; if (key === was) return; was = key; if (!key) { if (el) el.style.display = 'none'; return; } var q = unit(), u = q.u; if (!el) { el = doc.createElement('div'); el.id = 'rl27-one'; el.setAttribute('role', 'status'); doc.body.appendChild(el); }
    var out = '<b>1-ON-1</b>', i; for (i = 0; i < K.REPS; i++) out += '<i style="width:' + 9 * u + 'px;height:' + 9 * u + 'px;background:' + (i < g.log.length ? g.log[i] ? '#3fbf7f' : '#e0485e' : '#2b2f3d') + ';border:' + Math.max(1, 0.8 * u) + 'px solid ' + (i === g.log.length ? '#ffd45a' : '#0a0c12') + ';box-sizing:border-box"></i>'; el.innerHTML = out + '<b>FIRST TO ' + K.NEED + '</b>';
    el.style.cssText = 'position:fixed;z-index:66;pointer-events:none;display:flex;align-items:center;gap:' + 3 * u + 'px;right:' + (root.innerWidth - q.r.right + 6 * u) + 'px;top:' + (q.r.top + 17 * u) + 'px;padding:' + 3 * u + 'px ' + 6 * u + 'px;background:rgba(12,14,22,.85);color:#fff;font:400 ' + 5.5 * u + 'px RBUBoot,RBCOperator8,monospace';
  }
  function call(t, mine) { var q = unit(), u = q.u; if (shout) shout.remove(); shout = doc.createElement('div'); shout.id = 'rl27-onecall'; shout.setAttribute('role', 'status'); shout.textContent = t; shout.style.cssText = 'position:fixed;z-index:67;pointer-events:none;left:50%;top:' + (q.r.top + 28 * u) + 'px;transform:translateX(-50%);padding:' + 5 * u + 'px ' + 12 * u + 'px;background:' + (mine ? '#1f7a4c' : '#97301f') + ';border:' + 1.4 * u + 'px solid #fff;color:#fff;font:400 ' + 10 * u + 'px RBUBoot,RBCOperator8,monospace'; doc.body.appendChild(shout); var e = shout; root.setTimeout(function () { e.remove(); }, 1400); }
  function face(p, shirt) { try { return S.face(p.look || p.fx != null ? {map: S.stranger(p.n, num(p.skin), num(p.fx), num(p.fy)), pos: p.real || p.pos, state: {position: p.real || p.pos, skin: num(p.skin), journey: {build: {look: p.look || undefined}}}, shirt: shirt, helmet: shirt} : p.x ? {map: C.exists(p.x.p) ? p.x.p : S.stranger(p.n, num(p.x.s.skin), num(p.x.s.faceX), num(p.x.s.faceY)), pos: p.x.pos, state: p.x.s, shirt: shirt, helmet: shirt} : {map: S.stranger(p.n, num(p.skin)), pos: p.pos, state: p.rival && root.RL27Foes ? root.RL27Foes.look(p) : null, shirt: shirt, helmet: shirt}); } catch (_) { return null; } }
  function finish(q) {
    if (!q) return; var played = q.state === 'over' || K.over(q.pts[0], q.pts[1]), win = q.pts[0] > q.pts[1], a = face(q.me, '#' + hex(q.me.color || '1F4FA0')), b = face(q.foe, '#' + hex(q.foe.color || 'A8323E')); if (!played) return q.done && q.done(null);
    S.open({label: '1-on-1 result', scenes: [{hold: 900, sound: win ? 'win' : 'low', enter: function () { if (win) S.confetti(['#ffd45a', '#ffffff', '#3fbf7f'], 90); }, draw: function (t) { var HH = S.H, k = S.out(S.span(t, 60, 500)); S.stadium(win ? '#1d5a46' : '#4a1c22', t); S.pic(a, 104 - (1 - k) * 90, HH * 0.84, 128); S.pic(b, 376 + (1 - k) * 90, HH * 0.84, 128); S.word(win ? 'YOU WIN' : 'HE GOT YOU', 240, HH * 0.13, 26, win ? '#ffe08a' : '#ffffff', 'center'); S.word(q.pts[0] + ' - ' + q.pts[1], 240, HH * 0.42, 40, '#fff', 'center'); q.log.forEach(function (v, i) { S.g.fillStyle = v ? '#3fbf7f' : '#e0485e'; S.g.fillRect(240 - q.log.length * 9 + i * 18, HH * 0.56, 13, 13); }); S.word(last(q.me.n).toUpperCase(), 104, HH * 0.91, 10, '#fff', 'center', 170); S.word(last(q.foe.n).toUpperCase(), 376, HH * 0.91, 10, '#fff', 'center', 170); }}], done: function () { if (q.done) q.done(win, q); }});
  }

  // ---- Picking who you go at ---------------------------------------------------------------------------------------
  var page = null, st = null, acts = [];
  var at = U.at, gp = U.gp; function T(t, x, y, w, s, c, al) { return '<div style="position:absolute;pointer-events:none;white-space:nowrap;overflow:hidden;' + at(x, y, w, s + 5) + ';font-size:' + gp(s) + ';line-height:' + gp(s + 5) + ';color:' + (c || '#fff') + ';text-align:' + (al || 'left') + '">' + U.esc(String(t)) + '</div>'; }
  function box(x, y, w, h, c) { return '<div style="position:absolute;pointer-events:none;' + at(x, y, w, h) + ';background:' + c + '"></div>'; }
  function Bn(t, x, y, w, h, fn, fill, s) { acts.push(fn); return U.button(t, {attrs: {'data-n': acts.length - 1, style: at(x, y, w, h) + ';font-size:' + gp(s || 8) + (fill ? ';background:' + fill : '')}}); }
  function open(x) { // x: a career page context, or nothing from the main menu
    st = {x: x || null, me: null, foes: [], side: x && ['DB', 'S'].indexOf(x.pos) >= 0 ? 'DB' : 'WR', at: 0, step: 'mode', all: []}; if (x) { st.me = career(x); } if (!page) { page = doc.createElement('div'); page.id = 'rl27-onepage'; page.className = 'rbc-ui-screen'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', '1-on-1'); page.style.cssText = 'z-index:2147483610;--rbc-ui-fill:#11131b;background:#11131b;color:#fff'; page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'), f = b && acts[Number(b.dataset.n)]; if (f) f(); }); ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); doc.body.appendChild(page); }
    page.style.display = 'flex'; draw(); if (root.RL27Buzz) root.RL27Buzz.everyone().then(function (l) { st.all = l.map(function (p) { return {n: p.name, pos: /^(CB|DB)$/.test(p.pos) ? 'DB' : p.pos, ovr: p.ovr, skin: p.skin, uid: p.uid, color: '#' + hex(root.RL27Buzz.club(p.uid).primary), team: root.RL27Buzz.club(p.uid).mascot}; }).filter(function (p) { return p.pos === 'WR' || p.pos === 'DB'; }).sort(function (a, b) { return b.ovr - a.ovr; }); if (page.style.display !== 'none') draw(); });
  }
  function shut() { if (page) { page.style.display = 'none'; page.innerHTML = ''; } }
  function career(x, side) { var s = x.s, n = x.setup ? [s.fname, s.lname].join(' ') : [C.get(x.p, 'fname'), C.get(x.p, 'lname')].join(' '), club = {}; try { club = H.ui.team(x); } catch (_) {} var t = null; try { t = root.RL27Rival.colors(x, {uid: x.pro ? null : num(x.m.gmlmyteam_id), club: x.pro ? x.pro.club : -1}); } catch (_) {} return {n: n, pos: side || st.side, ovr: Math.max(66, Math.min(99, Math.round(45 + Math.max(num(s.ability), num(s.stars), 3) * 10.4))), skin: num(s.skin), color: x.setup ? s.school && s.school.primary : t && t.primary, x: x, team: club.name}; }
  // Your career players on this device, so one can play online or from the main menu without opening his career.
  // One card a save slot: who he is, how good, what he looks like.
  var MINE = 'rl27-mymen';
  function mine() { try { var o = JSON.parse(root.localStorage.getItem(MINE) || '{}') || {}; return Object.keys(o).map(function (k) { return o[k]; }).filter(function (p) { return p && p.n; }).sort(function (a, b) { return num(b.at) - num(a.at); }); } catch (_) { return []; } }
  function remember(x) {
    if (!x || x.preview || L.run) return; var p = career(x, ['DB', 'S'].indexOf(x.pos) >= 0 ? 'DB' : 'WR'), B = x.j && x.j.build || {}, map = !x.setup && C.exists(x.p) ? x.p : null, k = x.setup ? 'hs' : 's' + num(root.RBC27Saves && root.RBC27Saves.active && root.RBC27Saves.active()), o = {}; if (!p.n || p.n === 'undefined undefined') return; try { o = JSON.parse(root.localStorage.getItem(MINE) || '{}') || {}; } catch (_) {}
    var team = x.setup ? x.s.school && x.s.school.name : p.team, c = {n: p.n, real: x.pos, ovr: p.ovr, skin: p.skin, color: p.color, team: String(team || '').slice(0, 20), lvl: x.setup ? 'HIGH SCHOOL' : x.pro ? 'NFL' : 'COLLEGE', fx: num(map ? C.get(map, 'face_x') : x.s.faceX), fy: num(map ? C.get(map, 'face_y') : x.s.faceY), look: B.look || null, at: Date.now()}; var h = 0; p.n.split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) >>> 0; }); if (!(c.skin >= 0)) c.skin = h % 3; if (!(c.fx >= 0)) { c.fx = h % 8; c.fy = 0; } c.color = '#' + hex(c.color); Object.keys(o).forEach(function (q) { if (q !== k && o[q] && o[q].n === c.n) delete o[q]; }); // the same man, now in college
    o[k] = c; try { root.localStorage.setItem(MINE, JSON.stringify(o)); } catch (_) {}
  }
  root.setInterval(function () { try { if (st === null && !g || !page || page.style.display === 'none') remember(H.context && H.context()); } catch (_) {} }, 5000);
  function sheet(x) { if (!x) return null; if (x.setup) return Object.assign({}, x.s, {first: true}); var g0 = function (k) { return C.get(x.p, k); }; return {fname: String(g0('fname') || ''), lname: String(g0('lname') || ''), position: x.pos, stars: x.s.stars, ability: x.s.ability, skin: num(g0('skin')), faceX: num(g0('face_x')), faceY: num(g0('face_y')), journey: {build: x.j.build, equipment: x.j.equipment, gear: x.j.gear}, first: true}; }
  function choices() {
    var want = st.side === 'WR' ? 'DB' : 'WR', x = st.x, out = [], b, seen = {}; function add(p, note) { if (!p || seen[p.n] || p.n === (st.me && st.me.n)) return; seen[p.n] = 1; out.push(Object.assign({note: note}, p, {pos: want})); }
    if (x) {
      b = x.j.foes27; if (b && root.RL27FoesCore) root.RL27FoesCore.rivals(b).filter(function (m) { return m.pos === want; }).slice(0, 4).forEach(function (m) { add({n: m.n, ovr: num(m.ovr, 82), skin: m.skin, team: m.team, rival: 1}, 'RIVAL  ' + root.RL27FoesCore.line(m)); });
      if (!x.setup) try { var ids = [], R0 = root.RL27Rosters, tm = R0.teams(x).filter(function (t) { return t.uid === (x.pro ? x.pro.club : num(x.m.gmlmyteam_id)); })[0]; R0.players(x, tm).filter(function (p) { return !p.me && (want === 'DB' ? /^(DB|CB)$/ : /^WR$/).test(p.pos); }).slice(0, 3).forEach(function (p) { add({n: p.name, ovr: p.ovr, skin: p.skin, team: 'TEAMMATE', color: st.me.color}, 'TEAMMATE'); }); } catch (_) {}
      else [0, 1, 2].forEach(function (i) { var q = root.RL27FoesCore.local(x.s.school ? x.s.school.name : 'HOME', want, i); add({n: q.n, ovr: q.ovr, skin: q.skin, team: 'TEAMMATE', color: st.me.color}, 'TEAMMATE'); });
    }
    if (!x || !x.setup) st.all.filter(function (p) { return p.pos === want; }).slice(0, 60).forEach(function (p) { add(p, p.team ? String(p.team).toUpperCase() : 'STAR'); }); return out;
  }
  function draw() {
    if (st.step === 'mode') { // the computer, or a person
      acts = []; var r0 = book(), two = root.RL27Duel; page.innerHTML = '<div class="rbc-ui-stage">' + box(0, 0, 480, 28, '#000') + T('1-ON-1', 12, 6, 200, 12, '#ffd45a') + T('FIRST TO FOUR WINS', 150, 8, 200, 8, '#cbc4df', 'center') + box(0, 28, 480, 1.5, '#ffd45a') + Bn('BACK', 414, 5, 58, 19, shut, null, 7) +
        box(14, 50, 220, 160, '#1b1f2c') + T('VS COMPUTER', 14, 72, 220, 13, '#8fc7ff', 'center') + T(st.x ? 'Rivals, teammates and stars' : 'Any receiver or corner', 14, 102, 220, 7, '#cbc4df', 'center') + T(r0.w || r0.l ? 'YOUR RECORD ' + r0.w + '-' + r0.l : '', 14, 118, 220, 7, '#cbc4df', 'center') + Bn('PLAY', 44, 152, 160, 38, function () { st.step = st.x ? 'foe' : 'me'; draw(); }, '#1c5f8c', 10) +
        box(246, 50, 220, 160, '#1b1f2c') + T('ONLINE', 246, 72, 220, 13, '#77e0b1', 'center') + T('You against a friend, live', 246, 102, 220, 7, '#cbc4df', 'center') + T('Phone or computer', 246, 118, 220, 7, '#cbc4df', 'center') + (two ? Bn('PLAY A FRIEND', 276, 152, 160, 38, function () { var x = st.x; shut(); two.open(x); }, '#1f7a4c', 10) : '') + '</div>'; return;
    }
    acts = []; var out = box(0, 0, 480, 28, '#000') + T('1-ON-1', 12, 6, 200, 12, '#ffd45a') + box(0, 28, 480, 1.5, '#ffd45a'), picking = st.step === 'me', l, per = 9, pages, rec = book();
    out += T(rec.w || rec.l ? 'YOUR RECORD ' + rec.w + '-' + rec.l : 'FIRST TO FOUR WINS', 150, 8, 200, 8, '#cbc4df', 'center') + Bn('BACK', 414, 5, 58, 19, function () { if (st.cb) { var b0 = st.cb.back; shut(); st.cb = null; return b0(); } if (st.step === 'foe' && !st.x) { st.step = 'me'; st.at = 0; draw(); } else { st.step = 'mode'; draw(); } }, null, 7);
    if (st.me && !picking) out += T('YOU:  ' + st.me.n.toUpperCase() + '   ' + st.side + '   ' + st.me.ovr, 12, 35, 300, 9, '#77e0b1'); else out += T(st.cb && st.cb.title || 'PICK YOUR MAN', 12, 35, 200, 9, '#77e0b1');
    if (picking && !(st.cb && st.cb.lock) || st.x && ['WR', 'TE', 'DB', 'S'].indexOf(st.x.pos) < 0 || st.x && root.RL27TwoWay && root.RL27TwoWay.second(st.x.s)) out += Bn('PLAY RECEIVER', 262, 33, 102, 20, function () { st.side = 'WR'; st.at = 0; if (st.me) st.me.pos = 'WR'; draw(); }, st.side === 'WR' ? '#1f7a4c' : null, 7) + Bn('PLAY CORNER', 368, 33, 104, 20, function () { st.side = 'DB'; st.at = 0; if (st.me) st.me.pos = 'DB'; draw(); }, st.side === 'DB' ? '#1f7a4c' : null, 7);
    l = picking ? mine().map(function (p) { return Object.assign({}, p, {pos: st.side, me: 1, note: 'MY ' + p.lvl + ' GUY'}); }).concat(st.all.filter(function (p) { return p.pos === st.side; }).slice(0, 72)) : choices(); pages = Math.max(1, Math.ceil(l.length / per)); st.at = Math.min(st.at, pages - 1); out += T(picking ? '' : 'WHO DO YOU WANT?', 12, 52, 200, 9, '#ffd45a');
    l.slice(st.at * per, st.at * per + per).forEach(function (p, i) { var X = 8 + i % 3 * 156, y = 70 + Math.floor(i / 3) * 52; out += Bn('', X, y, 152, 48, function () { if (st.cb) { var c0 = st.cb; shut(); st.cb = null; return c0.done(p, st.side); } if (picking) { st.me = p; st.step = 'foe'; st.at = 0; draw(); return; } go2(p); }, '#1b1f2c') + box(X + 3, y + 3, 5, 42, p.rival ? '#ff6a3d' : p.me ? '#ffd45a' : p.color || '#5d6378') + T(p.n.toUpperCase(), X + 13, y + 5, 136, p.n.length > 17 ? 6.5 : 8) + T(p.note || String(p.team || '').toUpperCase(), X + 13, y + 19, 100, 6.5, p.rival ? '#ffb08f' : p.me ? '#ffd45a' : '#cbc4df') + T(p.pos, X + 13, y + 31, 60, 7, '#cbc4df') + T(p.ovr, X + 104, y + 21, 40, 15, p.ovr >= 90 ? '#77e0b1' : '#fff', 'right'); });
    if (!l.length) out += T('GETTING THE LIST...', 0, 130, 480, 9, '#cbc4df', 'center'); if (pages > 1) out += Bn('<', 160, 232, 34, 26, function () { st.at = (st.at + pages - 1) % pages; draw(); }) + T((st.at + 1) + ' / ' + pages, 196, 238, 88, 9, '#ffd45a', 'center') + Bn('>', 286, 232, 34, 26, function () { st.at = (st.at + 1) % pages; draw(); });
    page.innerHTML = '<div class="rbc-ui-stage">' + out + '</div>';
  }
  function book(v) { try { if (v) root.localStorage.setItem('rl27-one', JSON.stringify(v)); return JSON.parse(root.localStorage.getItem('rl27-one') || 'null') || {w: 0, l: 0}; } catch (_) { return {w: 0, l: 0}; } }
  function go2(foe) {
    var x = st.x, me = Object.assign({}, st.me, {pos: st.side}), home = root.RBC27Home; shut(); if (foe.color && me.color && hex(foe.color) === hex(me.color)) foe = Object.assign({}, foe, {color: '#6b7080'});
    var ok = start({me: me, foe: foe, sheet: sheet(x), hub: !!(x && !x.setup), cover: x && x.setup, done: function (win, q) {
      var r = book(); if (win !== null) { r[win ? 'w' : 'l']++; book(r); var y = x && H.context && (H.context() || (x.setup ? x : null)); if (y && foe.rival && root.RL27FoesCore) { var b = y.j.foes27, m = b && root.RL27FoesCore.find(b, foe.n); if (m) { m.ones = m.ones || {w: 0, l: 0}; m.ones[win ? 'w' : 'l']++; m.heat = Math.min(100, m.heat + 12); if (root.RL27Foes.reps) root.RL27Foes.reps(y, m, win, q.pts); if (x.setup && root.RBC27CareerRecruit) C.hsKeep(x.s, root.RBC27CareerRecruit.state()); else H.save(); } } }
      if (x) api.home(x); else if (home && home.open) try { home.open(); } catch (_) {}
    }}); if (!ok) { st.step = 'foe'; page.style.display = 'flex'; draw(); }
  }
})(typeof window !== 'undefined' ? window : globalThis);
