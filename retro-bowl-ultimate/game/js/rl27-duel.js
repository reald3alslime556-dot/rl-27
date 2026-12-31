/*
 * RL 27 ONLINE 1-ON-1: you against a friend, one receiver, one corner, first to four.
 *
 * One of you makes a room and shares the code (or the link). The host's machine
 * is the referee: it runs rl27-duel-core.js and sends the whole picture thirty
 * times a second. The other side sends its stick and buttons, and runs its own
 * man ahead of the network so he moves the moment you do.
 * The engine only supplies the field, the crowd and the drawings: while a duel is
 * on, its players and ball don't think for themselves, they stand where they're told.
 * Rooms and connections: rl27-net.js. No chat, no public list.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27DuelCore, N = root.RL27Net, O = root.RL27OneOne, L = root.RL27OT7, S = root.RL27Stage, C = root.RBC27Career, U = root.RBC27UI, D = root.RBDefense, doc = root.document; if (!R || !K || !N || !O || !L || !S || !C || !U || !D || root.RL27Duel) return;
  var V = 3, num = S.num, d = null, api = root.RL27Duel = {open: open, get duel() { return d; }, get room() { return st; }}, STEP = 1000 / 60, touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches;
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function up(s) { return String(s || '').toUpperCase(); }
  function mates(a, b) { return a.replace('#', '').toUpperCase() === b.replace('#', '').toUpperCase(); }

  // ---- The game ---------------------------------------------------------------------------------------
  // st.me / st.foe: the two men. role: 'wr' or 'db'. The receiver is always the team with the ball.
  function begin() {
    var role = st.role, wr = Object.assign({}, role === 'wr' ? st.me : st.foe, {pos: 'WR'}), db = Object.assign({}, role === 'wr' ? st.foe : st.me, {pos: 'DB'}); if (mates(wr.color, db.color)) db.color = mates(db.color, '#6B7080') ? '#A8323E' : '#6B7080';
    d = {role: role, host: st.host, wr: wr, db: db, w: K.create(st.seed), last: 0, acc: 0, in: {x: 0, y: 0, a: 0, b: 0, r: 1}, far: {x: 0, y: 0, a: 0, b: 0}, tick: 0, hist: [], ack: 0, got: -1, here: false, there: false, sent: 0, show: {}, over: 0, state: 'load'};
    shut(); var ok = O.scene({wr: wr, db: db, rules: rules, x: st.x, done: ended}); if (!ok) { d = null; N.close(); st = null; root.setTimeout(function () { open(); note('COULD NOT START THE GAME'); }, 300); return; }
    root.requestAnimationFrame(loop);
  }
  function ended(quit) { // the match screen is gone
    var q = d; d = null; hud(null); if (!q || !st) return; if (q.state !== 'over' || !q.w) { N.close(); var left = q.state === 'left', x = st.x; st = null; return root.setTimeout(function () { if (left) { open(x); note(up(q.role === 'wr' ? q.db.n : q.wr.n) + ' LEFT THE GAME'); } else O.after(x); }, 350); }
    var mine = q.role === 'wr' ? q.w.pts : [q.w.pts[1], q.w.pts[0]], win = mine[0] > mine[1], b = book(); b[win ? 'w' : 'l']++; book(b);
    O.result({me: q.role === 'wr' ? q.wr : q.db, foe: q.role === 'wr' ? q.db : q.wr, x: st.x, pts: mine, log: q.w.log.map(function (v) { return (v === 0) === (q.role === 'wr') ? 1 : 0; }), done: function () { if (!st) return; st.step = 'again'; st.ready = false; paint(); }});
  }
  var rules = {
    net: true, place: function (c) { c.gmlpossession = num(c.gmlhuman_team); c.gmldown = 1; c.gmlkicking = 0; c.gmlquarter = 1; c.gmlminutes = 1; c.gmlseconds = 59; c.gmly_down = 300; spot(c); },
    lineup: function (c, each) {
      if (!d || num(c.gmlstate) !== 2) return; var wr = null, db = null, qb = null, ce = null;
      each(0x6c, function (p) { var k = num(p.gmlposition); if (!p.gmloffense) return; if (k === 4 && (!wr || O.marked(p))) wr = p; if (k === 1) qb = p; if (k === 5) ce = p; }); each(0x6d, function (p) { if (!p.gmloffense && num(p.gmlposition) === 8 && (!db || O.marked(p))) db = p; });
      [0x6c, 0x6d].forEach(function (a) { each(a, function (p) { if (p !== wr && p !== db && p !== qb && p !== ce) root.instance_destroy(c, p.id); }); }); root.instance_destroy(c, root.YYASSET_REF(0x7c));
      if (!wr || !db || !qb || !ce) return stop('left'); d.men = {wr: wr, db: db, qb: qb, ce: ce}; [wr, db, qb, ce].forEach(function (p) { try { if (root.path_exists(p.gmlmy_route)) root.path_clear_points(p.gmlmy_route); } catch (_) {} p.gmlmy_route_alpha = 0; });
      d.c = c; if (!d.here) { d.here = true; d.state = 'wait'; }
    },
    talk: function (c) { O.dry(); if (d && d.state !== 'over' && d.state !== 'left') O.go(c); return true; }
  };
  function spot(c) { var n = d ? d.w.spot : 25, dir = num(c.gmldrivedir, 1) === -1 ? -1 : 1; c.gmlyards = 5; c.gmlminutes = 2; c.gmlseconds = 0; c.gmlscrimmage = 50 - n; c.gmlx_scrim = dir === 1 ? 2300 - n * 20 : 300 + n * 20; c.gmlx_yards = c.gmlx_scrim + dir * 100; if (d && c.gmlteam_score) { c.gmlteam_score[num(c.gmlhuman_team)] = d.w.pts[0]; c.gmlteam_score[1 - num(c.gmlhuman_team)] = d.w.pts[1]; } }
  function stop(state) { // off the field, whatever is going on
    if (!d || d.state === 'over' || d.state === 'left') return; d.state = state; var c = d.c || R.controller(); if (c) try { root.gml_Script_s_end_match(c, c, 1); } catch (e) { console.warn('[RL27] duel end', e); }
  }
  function loop(now) {
    if (!d) return; root.requestAnimationFrame(loop); try { frame(now); } catch (e) { console.warn('[RL27] duel', e); stop('left'); }
  }
  function frame(now) {
    if (!d.here) { if (d.state === 'load' && (d.wait = d.wait || now) && now - d.wait > 45000) stop('left'); return; }
    if (d.state === 'over' || d.state === 'left') return; hands(); if (!d.last) d.last = now; d.acc += Math.min(200, now - d.last); d.last = now;
    if (now - d.sent > 30) { d.sent = now; if (d.host) N.send({k: 's', w: d.there ? K.pack(d.w) : null, ack: d.ack}); else N.send({k: 'i', t: d.tick, i: [Math.round(d.in.x * 100) / 100, Math.round(d.in.y * 100) / 100, d.in.a, d.in.b, d.in.r]}); }
    if (d.there) d.state = 'play'; else { d.acc = 0; hud(); return; }
    while (d.acc >= STEP) { d.acc -= STEP; d.host ? referee() : guess(); }
    if (d.w.ph === 'over' && ++d.over > 40) { if (d.host) for (var i = 0; i < 4; i++) N.send({k: 's', w: K.pack(d.w), ack: d.ack}); return stop('over'); } hud();
  }
  function referee() { if (N.quiet > 2500) return; d.w = K.step(d.w, d.role === 'wr' ? d.in : d.far, d.role === 'wr' ? d.far : d.in); }
  function guess() { // the guest: keep the picture moving between the host's words
    d.tick++; d.hist.push({t: d.tick, i: {x: d.in.x, y: d.in.y, a: d.in.a, b: d.in.b}}); if (d.hist.length > 90) d.hist.shift(); if (N.quiet > 2500) return; var w = d.w, foe = d.role === 'wr' ? w.db : w.wr;
    if (d.fresh < 12) { d.fresh++; if (w.ph !== 'set' && w.ph !== 'over') { foe.x += foe.vx; foe.y += foe.vy; } if (w.ball && w.ph === 'air' && w.ball.k < w.ball.T) w.ball.k++; }
    d.mine = K.ahead(w, d.role, d.hist.filter(function (h) { return h.t > d.ack; }).map(function (h) { return h.i; }));
  }
  function data(m) {
    if (!st) return; var i, w;
    if (m.k === 'hello') { if (st.host) return; if (m.v !== V) { N.close(); st.step = 'home'; st.note = 'YOU TWO HAVE DIFFERENT VERSIONS. BOTH REFRESH.'; return paint(); } st.role = m.role === 'wr' ? 'db' : 'wr'; st.foe = K.person(m.me); if (!st.foe) return; st.step = 'pick'; return pick(); }
    if (m.k === 'me') { if (!st.host || d) return; i = K.person(m.me); if (!i || m.v !== V) return; st.foe = i; st.seed = root.crypto.getRandomValues(new Int32Array(1))[0]; N.send({k: 'go'}); return begin(); }
    if (m.k === 'go') { if (st.host || d || !st.me) return; st.seed = 1; return begin(); }
    if (m.k === 'again') { st.want = true; return again(); }
    if (!d) return;
    if (m.k === 'i' && d.host) { d.there = true; if (!Array.isArray(m.i) || !(num(m.t) > d.ack)) return; i = K.input({x: m.i[0], y: m.i[1], a: m.i[2], b: m.i[3], r: m.i[4]}); if (i) { d.far = i; d.ack = num(m.t); } return; }
    if (m.k === 's' && !d.host) { if (!m.w) return; w = K.unpack(m.w); if (!w || w.t < d.got) return; d.there = true; d.got = w.t; d.ack = num(m.ack); d.w = w; d.fresh = 0; if (w.ph === 'over' && d.here && d.state === 'load') d.state = 'play'; }
  }
  function left() { if (d) { if (d.w && d.w.ph === 'over') return stop('over'); return stop('left'); } if (!st) return; var n = st.foe ? up(st.foe.n) + ' LEFT' : 'YOUR FRIEND LEFT', x = st.x; if (O.picking) O.close(); st = null; if (S.active) S.close(); open(x); note(n); }

  // ---- The engine's bodies, moved by us -----------------------------------------------------------------
  function on(p) { return d && d.men && d.here; }
  function mute(name, keys, after) { var o = root.JSON_game.GMObjects.find(function (x) { return x && x.pName === name; }); if (!o) return; keys.forEach(function (k) { var f = o[k]; if (typeof f !== 'function') return; o[k] = function (p, q) { return on() ? after && k === 'StepNormalEvent' ? after(p) : undefined : f.apply(this, arguments); }; }); }
  function dir() { return num(d.c.gmldrivedir, 1) === -1 ? -1 : 1; }
  function who(p) { var m = d.men; return p === m.wr ? 'wr' : p === m.db ? 'db' : p === m.qb ? 'qb' : p === m.ce ? 'ce' : ''; }
  function body(m, id, n, face, z) { m.sprite_index = id; m.image_speed = 0; m.image_index = n; m.image_xscale = 2 * face; m.image_yscale = 2; m.gmlz = z || 0; }
  function puppet(p) {
    var k = who(p), w = d.w, f = dir(), sx = num(d.c.gmlx_scrim), t = w.t, m, v, z; p.hspeed = p.vspeed = p.speed = 0; p.gmljforce = 0; p.gmlmy_route_alpha = 0; p.gmldead = 0; p.gmltackling = -4;
    if (k === 'qb') { p.x = sx - 96 * f; p.y = 300; return w.ph === 'live' ? body(p, 42, Math.floor(t / 7) % 7, f) : w.ph === 'air' && w.ball.k < 22 ? body(p, 43, 0, f) : body(p, 37, Math.floor(t / 14) % 3, f); }
    if (k === 'ce') { p.x = sx - 8 * f; p.y = 300; return body(p, 37, Math.floor(t / 14) % 3, f); } if (!k) return;
    m = k === d.role && !d.host && d.mine && (w.ph === 'live' || w.ph === 'air') ? d.mine : w[k]; v = Math.hypot(m.vx, m.vy); var s = d.show[k] = d.show[k] || {x: m.x, y: m.y, run: 0, face: 1, n: w.n}, far = Math.hypot(s.x - m.x, s.y - m.y);
    if (s.n !== w.n && w.ph === 'set' || far > 90) { s.x = m.x; s.y = m.y; s.n = w.n; } else { var e = d.host ? 1 : 0.45; s.x += (m.x - s.x) * e; s.y += (m.y - s.y) * e; }
    p.x = sx + s.x * f; p.y = s.y; p.depth = (p.y - 600) * 10; s.run += v * 0.075; if (w.ph === 'set' || v < 0.35) s.face = k === 'wr' ? 1 : -1; else if (Math.abs(m.vx) > 0.5) s.face = m.vx > 0 ? 1 : -1;
    var has = w.ph === 'done' && w.has === (k === 'wr' ? 1 : 2), face = s.face * f; z = 0;
    if (w.ph === 'done' && w.pt > 40 && w.won === (k === 'wr' ? 0 : 1)) return body(p, 76, Math.floor(t / 10) % 2, face);
    if (w.ph === 'done' && w.pt < 70 && (w.res === 'BROKEN UP' || w.res === 'INCOMPLETE') && k === 'wr') return body(p, 62, w.pt < 12 ? 0 : 1, face);
    if (m.jump > 0) { z = Math.sin(Math.PI * (26 - m.jump) / 26) * 20; return body(p, 58, m.jump > 17 ? 0 : m.jump > 8 ? 1 : 2, face, z); }
    if (k === 'wr' && m.stun > 0 && !s.jam && w.pt < 85 && root.RL27Jam && root.RL27Carry) root.RL27Jam.show(d.men.db, p, 420); s.jam = m.stun > 0; // hands on him at the line
    if (m.stun > 0) return body(p, 60, Math.floor(t / 4) % 4, face); if (v < 0.35) return body(p, has ? 38 : 37, Math.floor(t / 14) % 3, face); body(p, has ? 46 : 45, Math.floor(s.run) % 6, face);
  }
  function ball(b) {
    var w = d.w, f = dir(), sx = num(d.c.gmlx_scrim), q; d.ball = b; spot(d.c); sx = num(d.c.gmlx_scrim); b.speed = b.hspeed = b.vspeed = 0; b.gmlvelocity = 0; b.gmlis_dead = false; b.gmlholder = 0; b.gmlhidden = false; b.gmlstate = 2; b.image_speed = 0; b.depth = -90000;
    if (w.ph === 'air') { q = K.ball(w); b.gmlstate = 3; b.x = sx + q.x * f; b.y = q.y; b.gmlheight = q.z; b.gmlrotation = f * (24 - 48 * q.k); b.image_index = Math.floor(w.t / 4) % Math.max(1, num(b.image_number, 1)); }
    else if (w.ph === 'live') { b.x = sx - 91 * f; b.y = 299; b.gmlheight = 20; b.gmlhidden = true; }
    else if (w.ph === 'done' && w.has) { var m = d.men[w.has === 1 ? 'wr' : 'db']; b.x = m.x; b.y = m.y; b.gmlheight = 12; b.gmlhidden = true; }
    else if (w.ph === 'done' && w.ball) { var k = Math.min(1, w.pt / 40), s = w.side; b.x = sx + (w.ball.x + 34 * k) * f; b.y = Math.max(140, Math.min(460, w.ball.y + 26 * k * s)); b.gmlheight = 12 * Math.abs(Math.cos(k * 4.7)) * (1 - k) + 2; b.gmlrotation = 200 * k; }
    else { b.x = sx; b.y = 300; b.gmlheight = 4; b.gmlrotation = 0; }
    for (var i = 0; b.gmll_blur && i < 21; i++) if (b.gmll_blur[i]) { b.gmll_blur[i][0] = b.x; b.gmll_blur[i][1] = b.y - b.gmlheight; } if (d.c.alarm) d.c.alarm[0] = 0; d.c.gmltap_msg = '';
  }
  mute('obj_player', ['StepNormalEvent', 'StepEndEvent', 'AnimationEndEvent'], puppet); mute('obj_ball', ['StepNormalEvent', 'StepEndEvent'], ball);
  // Rings on the grass: gold is you, white is where the ball comes down.
  function ring(x, y, r, c, a) { root.draw_set_alpha(a); root.draw_set_color(c); [0, 1, 1.8].forEach(function (g) { root.draw_ellipse(x - r - g, y - (r + g) * 0.5, x + r + g, y + (r + g) * 0.5, true); }); root.draw_set_alpha(1); root.draw_set_color(16777215); }
  (function () { var o = root.JSON_game.GMObjects.find(function (x) { return x && x.pName === 'obj_player'; }), under = o && o.DrawEventBegin; if (typeof under !== 'function') return; o.DrawEventBegin = function (p) {
    if (!on()) return under.apply(this, arguments); var w = d.w; if (p === d.men[d.role]) ring(p.x, p.y, 13, 0x5AD4FF, 0.95); if (p === d.men.ce && w.ph === 'air') { var q = K.ball(w), bx = num(d.c.gmlx_scrim) + w.ball.x * dir(); ring(bx, w.ball.y, 9 + 26 * (1 - q.k), 16777215, 0.85); root.draw_set_alpha(0.7); root.draw_set_color(16777215); root.draw_ellipse(bx - 4, w.ball.y - 2, bx + 4, w.ball.y + 2, false); root.draw_set_alpha(1); }
  }; })();
  var cam = root.gml_Script_s_update_camera; if (typeof cam === 'function') { root.gml_Script_s_update_camera = function () {
    if (!on() || !d.c) return cam.apply(this, arguments); var B = root.g_pBuiltIn, v = B.view_camera[0], vw = root.camera_get_view_width(v), vh = root.camera_get_view_height(v), f = dir(), sx = num(d.c.gmlx_scrim), w = d.w, me = d.men[d.role], foe = d.men[d.role === 'wr' ? 'db' : 'wr'], tx = me.x * 0.7 + foe.x * 0.3 + 40 * f, ty = 300;
    if (w.ph === 'set') { tx = sx + 20 * f; } else if (w.ph === 'air') { tx = tx * 0.6 + (sx + w.ball.x * f) * 0.4; } tx = Math.max(0, Math.min(B.room_width - vw, tx - vw / 2)); ty = Math.max(0, Math.min(B.room_height - vh, ty - vh * 0.46)); if (d.cx == null) { d.cx = tx; d.cy = ty; } d.cx += (tx - d.cx) * 0.09; d.cy += (ty - d.cy) * 0.09; root.camera_set_view_pos(v, d.cx, d.cy);
  }; if (R.layer) R.layer('s_update_camera', 'rl27Duel', cam); }
  // No pausing somebody else's game: the pause screen still opens, the play goes on behind it.

  // ---- Your hands ------------------------------------------------------------------------------------------
  var keys = {}, hold = null, pads = {}, el = {};
  function hands() {
    var x = 0, y = 0; if (hold) { var r = Math.hypot(hold.x, hold.y), dead = 6; if (r > dead) { var k = Math.min(1, (r - dead) / 26); x = hold.x / r * k; y = hold.y / r * k; } }
    if (keys.ArrowLeft || keys.KeyA) x = -1; if (keys.ArrowRight || keys.KeyD) x = 1; if (keys.ArrowUp || keys.KeyW) y = -1; if (keys.ArrowDown || keys.KeyS) y = 1;
    var gs = root.navigator.getGamepads ? root.navigator.getGamepads() : [], g = Array.prototype.find.call(gs, function (q) { return q && q.connected && q.axes.length > 1; }); if (g) { if (Math.hypot(g.axes[0], g.axes[1]) > 0.25) { x = g.axes[0]; y = g.axes[1]; } [['a', 0], ['b', 2]].forEach(function (b) { var p = g.buttons[b[1]] && g.buttons[b[1]].pressed; if (p && !pads[b[0]]) press(b[0]); pads[b[0]] = p; }); }
    var h = Math.hypot(x, y); if (h > 1) { x /= h; y /= h; } d.in.x = x * dir(); d.in.y = y; // the field may run the other way on your screen
  }
  function press(k) { if (d && d.state === 'play') d.in[k]++; }
  root.addEventListener('keydown', function (e) { if (!on() || e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return; if (!keys[e.code]) { if (/^Digit[1-3]$/.test(e.code) && d.w.ph === 'set') d.in.r = Math.min(picks().length, Number(e.code.charAt(5))); if (e.code === 'Space' || e.code === 'KeyJ') press('a'); if (e.code === 'KeyE' || e.code === 'KeyK' || e.code === 'Enter') press('b'); } keys[e.code] = true; }, true);
  root.addEventListener('keyup', function (e) { delete keys[e.code]; }, true); root.addEventListener('blur', function () { keys = {}; hold = null; });
  root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; if (!on() || hold || !(e.target && e.target.id === 'canvas')) return; hold = {id: e.pointerId, ox: e.clientX, oy: e.clientY, x: 0, y: 0}; }, true);
  root.addEventListener('pointermove', function (e) { if (!hold || e.pointerId !== hold.id) return; hold.x = e.clientX - hold.ox; hold.y = e.clientY - hold.oy; var r = Math.hypot(hold.x, hold.y); if (r > 46) { hold.ox += hold.x * (1 - 46 / r); hold.oy += hold.y * (1 - 46 / r); hold.x *= 46 / r; hold.y *= 46 / r; } }, true);
  ['pointerup', 'pointercancel'].forEach(function (n) { root.addEventListener(n, function (e) { if (hold && e.pointerId === hold.id) hold = null; }, true); });
  function picks() { return d.role === 'wr' ? [['SPEED', 'BEATS OFF'], ['SWIM', 'BEATS PRESS'], ['STUTTER', 'FREEZES OFF']] : [['PRESS', 'JAMS SPEED'], ['PLAY OFF', 'EATS THE SWIM']]; }
  // Two buttons, and they change with the play.
  function names() { var w = d.w, a = w.ph === 'air'; return d.role === 'wr' ? [a ? 'JUMP' : 'JUKE', a ? '' : 'THROW'] : [a ? 'JUMP' : 'JAM', '']; }
  function unit() { var r = doc.getElementById('canvas').getBoundingClientRect(); return {r: r, u: Math.min(r.width / 480, r.height / 222)}; }
  function put(id, tag) { var e = el[id]; if (!e) { e = el[id] = doc.createElement(tag || 'div'); e.id = 'rl27-duel-' + id; doc.body.appendChild(e); } return e; }
  var FONT = 'RBUBoot,RBCOperator8,monospace', was = '';
  function hud(off) {
    if (off === null || !d) { was = ''; hold = null; keys = {}; Object.keys(el).forEach(function (k) { el[k].remove(); }); el = {}; return; }
    var w = d.w, me = d.role === 'wr' ? 0 : 1, q = unit(), u = q.u, n = names(), foe = d.role === 'wr' ? d.db : d.wr, word = '', ink = '#14161c', left;
    if (!d.there) word = 'WAITING FOR ' + up(last(foe.n)); else if (N.quiet > 2500) word = up(last(foe.n)) + ' IS LAGGING'; else if (w.ph === 'set') { left = (w.n ? 95 : 170) - w.pt; word = left > 105 ? d.role === 'wr' ? 'YOU ARE THE RECEIVER' : 'YOU ARE THE CORNER' : String(Math.max(1, Math.ceil(left / 35))); } else if (w.ph === 'done' || w.ph === 'over') { word = w.res; ink = w.won === me ? '#1f7a4c' : '#97301f'; }
    if (!word && w.ph === 'live' && w.tag && w.pt < 45) { word = w.tag === 1 ? me ? 'HE BEAT YOU OFF THE LINE' : 'WON THE RELEASE' : me ? 'JAMMED HIM' : 'JAMMED'; ink = (w.tag === 1) === !me ? '#1f7a4c' : '#97301f'; }
    var set = w.ph === 'set' && d.there && (w.n ? 95 : 170) - w.pt > K.LOCK;
    var key = [set ? d.in.r : '', w.log.join(''), n.join(), word, Math.round(q.r.width), Math.round(q.r.height), Math.round(q.r.top), w.ph].join('|'); if (key !== was) {
      was = key; var bar = put('bar'), out = '<b>YOU ' + w.pts[me] + '</b>'; for (var i = 0; i < K.REPS; i++) out += '<i style="width:' + 8 * u + 'px;height:' + 8 * u + 'px;box-sizing:border-box;border:' + Math.max(1, 0.8 * u) + 'px solid ' + (i === w.log.length ? '#ffd45a' : '#0a0c12') + ';background:' + (i < w.log.length ? w.log[i] === me ? '#3fbf7f' : '#e0485e' : '#2b2f3d') + '"></i>'; bar.innerHTML = out + '<b>' + w.pts[1 - me] + ' ' + U.esc(up(last(foe.n)).slice(0, 12)) + '</b>';
      bar.style.cssText = 'position:fixed;z-index:66;pointer-events:none;display:flex;align-items:center;gap:' + 3 * u + 'px;left:50%;transform:translateX(-50%);top:' + (q.r.top + 4 * u) + 'px;padding:' + 3 * u + 'px ' + 6 * u + 'px;background:rgba(12,14,22,.88);color:#fff;white-space:nowrap;font:400 ' + 6 * u + 'px ' + FONT;
      var sh = put('word'); sh.setAttribute('role', 'status'); sh.textContent = word; sh.style.cssText = 'position:fixed;z-index:67;pointer-events:none;white-space:nowrap;' + (w.ph === 'set' && d.there ? 'left:' + (q.r.left + 6 * u) + 'px' : 'left:50%;transform:translateX(-50%)') + ';top:' + (q.r.top + 28 * u) + 'px;padding:' + 5 * u + 'px ' + 12 * u + 'px;background:' + ink + ';border:' + 1.4 * u + 'px solid #fff;color:#fff;font:400 ' + (word.length > 12 ? 8 : 11) * u + 'px ' + FONT + (word ? '' : ';display:none');
      ['a', 'b'].forEach(function (k, j) {
        var b = el[k]; if (!b) { b = put(k, 'button'); b.type = 'button'; ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (t === 'pointerdown') press(k); }); }); }
        b.innerHTML = n[j] + (touch || !n[j] ? '' : '<small style="display:block;opacity:.75;font-size:' + 4.5 * u + 'px">' + (j ? 'E' : 'SPACE') + '</small>'); b.style.cssText = 'position:fixed;z-index:68;touch-action:none;-webkit-user-select:none;user-select:none;right:' + (root.innerWidth - q.r.right + (j ? 60 : 4) * u) + 'px;bottom:' + (root.innerHeight - q.r.bottom + 3 * u) + 'px;width:' + 50 * u + 'px;height:' + 27 * u + 'px;border:' + 1.4 * u + 'px solid #fff;background:' + (j ? '#b8862b' : '#1c5f8c') + ';color:#fff;font:400 ' + (j ? 5.6 : 7) * u + 'px ' + FONT + (n[j] && (w.ph === 'live' || w.ph === 'air') ? '' : ';display:none');
      });
    }
    if (key !== d.pillKey) { d.pillKey = key; ['p1', 'p2', 'p3'].forEach(function (id, i) { var o = set && picks()[i], b = el[id]; if (!o) { if (b) b.style.display = 'none'; return; } if (!b) { b = put(id, 'button'); b.type = 'button'; ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (t) { b.addEventListener(t, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (t === 'pointerdown' && d) d.in.r = i + 1; }); }); } var n0 = picks().length, sel = d.in.r === i + 1; b.innerHTML = o[0] + '<small style="display:block;opacity:.8;font-size:' + 4.4 * u + 'px">' + o[1] + '</small>'; b.style.cssText = 'position:fixed;z-index:68;touch-action:none;left:' + (q.r.right - ((n0 - i) * 73 + 3) * u) + 'px;top:' + (q.r.top + 28 * u) + 'px;width:' + 70 * u + 'px;height:' + 26 * u + 'px;padding:0;border:' + 1.6 * u + 'px solid ' + (sel ? '#ffd45a' : '#8a8fa6') + ';background:' + (sel ? '#1f7a4c' : 'rgba(20,22,36,.92)') + ';color:#fff;font:400 ' + 7 * u + 'px ' + FONT; }); }
    var s = put('stick'); if (!hold || !touch) { s.style.display = 'none'; return; } s.style.cssText = 'position:fixed;z-index:65;pointer-events:none;width:92px;height:92px;box-sizing:border-box;border:3px solid rgba(255,255,255,.5);background:rgba(12,14,22,.25);left:' + (hold.ox - 46) + 'px;top:' + (hold.oy - 46) + 'px'; s.innerHTML = '<i style="position:absolute;width:30px;height:30px;background:rgba(255,212,90,.85);left:' + (28 + hold.x * 0.8) + 'px;top:' + (28 + hold.y * 0.8) + 'px"></i>';
  }
  function last(n) { var p = String(n).split(' '); return p.length > 1 ? p.slice(1).join(' ') : n; }

  // ---- The room ----------------------------------------------------------------------------------------------
  var st = null, page = null, acts = [], at = U.at, gp = U.gp;
  function T(t, x, y, w, s, c, al) { return '<div style="position:absolute;pointer-events:none;white-space:nowrap;overflow:hidden;' + at(x, y, w, s + 5) + ';font-size:' + gp(s) + ';line-height:' + gp(s + 5) + ';color:' + (c || '#fff') + ';text-align:' + (al || 'left') + '">' + U.esc(String(t)) + '</div>'; }
  function box(x, y, w, h, c) { return '<div style="position:absolute;pointer-events:none;' + at(x, y, w, h) + ';background:' + c + '"></div>'; }
  function Bn(t, x, y, w, h, fn, fill, s) { acts.push(fn); return U.button(t, {attrs: {'data-n': acts.length - 1, style: at(x, y, w, h) + ';font-size:' + gp(s || 8) + (fill ? ';background:' + fill : '')}}); }
  function book(v) { try { if (v) root.localStorage.setItem('rl27-duel', JSON.stringify(v)); return JSON.parse(root.localStorage.getItem('rl27-duel') || 'null') || {w: 0, l: 0}; } catch (_) { return {w: 0, l: 0}; } }
  function note(t) { if (st) { st.note = t; paint(); } }
  function open(x, code) {
    st = {x: x || null, step: 'home', role: x && ['DB', 'S'].indexOf(x.pos) >= 0 ? 'db' : 'wr', note: '', typed: K.clean(code), host: false, me: null, foe: null};
    if (!page) { page = doc.createElement('div'); page.id = 'rl27-duel'; page.className = 'rbc-ui-screen'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Online 1-on-1'); page.style.cssText = 'z-index:2147483610;--rbc-ui-fill:#11131b;background:#11131b;color:#fff'; page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'), f = b && acts[Number(b.dataset.n)]; if (f) f(); }); ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup', 'keypress'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); doc.body.appendChild(page); }
    paint();
  }
  function shut() { if (page) { page.style.display = 'none'; page.innerHTML = ''; } }
  function out() { N.close(); var x = st && st.x; st = null; shut(); O.after(x, true); }
  var wire = {room: function (c) { if (st) { st.code = c; st.step = 'room'; paint(); } }, join: function () { if (!st) return; if (st.host) { st.near = true; N.send({k: 'hello', v: V, role: st.role, me: sent(st.me)}); } else { st.step = 'hello'; } paint(); }, data: data, left: left, fail: function (t) { if (!st) return; if (d) return stop('left'); st.step = 'home'; st.note = t; paint(); }};
  function sent(p) { return {n: p.n, ovr: p.ovr, skin: p.skin, color: p.color, team: p.team, fx: p.fx, fy: p.fy, look: p.look}; }
  function pick() { // your career player, or any star receiver or corner
    var go = function (p) { st.me = Object.assign({}, p, K.person(p) || {n: 'Player One', ovr: 80, skin: 1, color: '#1F4FA0', team: ''}); if (st.host) { st.step = 'opening'; paint(); N.host(wire); } else { st.step = 'ready'; paint(); N.send({k: 'me', v: V, me: sent(st.me)}); } };
    if (st.x) { O.remember(st.x); var his = O.career(st.x, st.role === 'wr' ? 'WR' : 'DB'), card = O.mine().filter(function (q) { return q.n === his.n; })[0]; return go(Object.assign({}, card || {}, his)); } shut(); O.pick({side: st.role === 'wr' ? 'WR' : 'DB', lock: !st.host, title: st.host ? 'PICK YOUR MAN' : 'PICK YOUR ' + (st.role === 'wr' ? 'RECEIVER' : 'CORNER'), back: function () { N.close(); st.step = 'home'; paint(); }, done: function (p, side) { if (st.host) st.role = side === 'WR' ? 'wr' : 'db'; go(p); }});
  }
  function make() { st.host = true; st.note = ''; if (st.x && !st.sided) { st.step = 'side'; return paint(); } pick(); }
  function join() { var i = page.querySelector('input'), c = K.clean(i ? i.value : st.typed); st.typed = i ? i.value : c; if (!c) { st.note = 'A CODE IS FIVE LETTERS AND NUMBERS'; return paint(); } st.host = false; st.note = ''; st.step = 'joining'; paint(); N.join(c, wire); }
  function again() { if (!st || !st.ready || !st.want || d) return paint(); st.ready = st.want = false; st.role = st.role === 'wr' ? 'db' : 'wr'; if (st.host) { st.seed = root.crypto.getRandomValues(new Int32Array(1))[0]; } else st.seed = 1; if (S.active) S.close(); begin(); }
  function link() { var l; try { l = root.top.location; l = l.origin + l.pathname; } catch (_) { l = root.location.origin + root.location.pathname; } return l + '?room=' + st.code; }
  function share() { var url = link(), t = 'Line up. 1-on-1s, first to four. Room ' + st.code; if (touch && root.navigator.share) return root.navigator.share({title: 'RL 27 1-on-1', text: t, url: url}).catch(function () {}); var ok = function () { note('LINK COPIED. SEND IT TO YOUR FRIEND.'); }, no = function () { note(url); }; try { root.navigator.clipboard.writeText(url).then(ok, no); } catch (_) { no(); } }
  function paint() {
    if (!st) return; if (!page) return open(st.x); acts = []; var b = book(), o = box(0, 0, 480, 28, '#000') + T('ONLINE 1-ON-1', 12, 6, 220, 12, '#ffd45a') + T(b.w || b.l ? 'YOUR RECORD ' + b.w + '-' + b.l : '', 230, 8, 176, 8, '#cbc4df', 'right') + box(0, 28, 480, 1.5, '#ffd45a') + Bn(st.step === 'home' ? 'BACK' : 'LEAVE', 414, 5, 58, 19, st.step === 'home' ? out : function () { var x = st.x; N.close(); open(x); }, null, 7), big = function (t, s, c) { return T(t, 0, 104, 480, 16, c || '#fff', 'center') + T(s || '', 0, 132, 480, 8, '#cbc4df', 'center'); };
    if (st.step === 'home') o += box(14, 44, 220, 150, '#1b1f2c') + T('MAKE A ROOM', 14, 58, 220, 12, '#77e0b1', 'center') + T('You get a code. Send it to', 14, 84, 220, 7, '#cbc4df', 'center') + T('a friend and wait for them.', 14, 97, 220, 7, '#cbc4df', 'center') + Bn('MAKE A ROOM', 44, 140, 160, 34, make, '#1f7a4c', 9) +
      box(246, 44, 220, 150, '#1b1f2c') + T('JOIN A ROOM', 246, 58, 220, 12, '#8fc7ff', 'center') + '<input aria-label="Room code" maxlength="7" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="CODE" value="' + U.esc(st.typed || '') + '" style="position:absolute;box-sizing:border-box;' + at(286, 84, 140, 34) + ';font:400 ' + gp(15) + ' ' + FONT + ';text-align:center;text-transform:uppercase;background:#0a0c12;color:#ffd45a;border:' + gp(1.4) + ' solid #5d6378;border-radius:0;letter-spacing:' + gp(2) + '">' + Bn('JOIN', 276, 140, 160, 34, join, '#1c5f8c', 9) + T('First to four. Catches under 5 yards don\'t count. Sides swap on a rematch.', 0, 208, 480, 6.5, '#cbc4df', 'center');
    if (st.step === 'side') o += T('WHICH SIDE DO YOU WANT?', 0, 62, 480, 12, '#ffd45a', 'center') + Bn('RECEIVER', 60, 100, 170, 60, function () { st.role = 'wr'; st.sided = true; make(); }, '#1f7a4c', 11) + Bn('CORNER', 250, 100, 170, 60, function () { st.role = 'db'; st.sided = true; make(); }, '#1c5f8c', 11);
    if (st.step === 'opening') o += big('MAKING YOUR ROOM...'); if (st.step === 'joining') o += big('LOOKING FOR THE ROOM...'); if (st.step === 'hello' || st.step === 'pick') o += big('YOU ARE IN'); if (st.step === 'ready') o += big('LINING UP...', 'You against ' + (st.foe ? st.foe.n : ''));
    if (st.step === 'room') o += T('YOUR ROOM CODE', 0, 44, 480, 9, '#cbc4df', 'center') + box(120, 62, 240, 58, '#000') + T(String(st.code).split('').join(' '), 120, 74, 240, 26, '#ffd45a', 'center') + (st.near ? T('YOUR FRIEND IS HERE. PICKING A MAN...', 0, 138, 480, 10, '#77e0b1', 'center') : T('WAITING FOR YOUR FRIEND', 0, 134, 480, 10, '#fff', 'center') + Bn(touch && root.navigator.share ? 'SEND THE LINK' : 'COPY THE LINK', 150, 158, 180, 32, share, '#1f7a4c', 9)) + T('You are ' + st.me.n + ', ' + (st.role === 'wr' ? 'receiver' : 'corner') + '. Only play people you know.', 0, 206, 480, 6.5, '#cbc4df', 'center');
    if (st.step === 'again') o += big(st.want ? up(last(st.foe.n)) + ' WANTS A REMATCH' : 'RUN IT BACK?', 'Next game you play ' + (st.role === 'wr' ? 'corner' : 'receiver') + '.', st.want ? '#77e0b1' : '#fff') + (st.ready ? T('WAITING FOR ' + up(last(st.foe.n)), 0, 172, 480, 9, '#ffd45a', 'center') : Bn('REMATCH', 150, 160, 180, 36, function () { st.ready = true; N.send({k: 'again'}); again(); }, '#1f7a4c', 10));
    if (st.note) o += T(st.note, 0, 236, 480, st.note.length > 44 ? 7 : 9, '#ff9a7a', 'center'); page.innerHTML = '<div class="rbc-ui-stage">' + o + '</div>'; page.style.display = 'flex'; var i = page.querySelector('input'); if (i) i.addEventListener('keydown', function (e) { e.stopPropagation(); if (e.key === 'Enter') join(); });
  }

  // A friend's link: straight to the room once the game is awake.
  var asked = ''; try { asked = K.clean(new URLSearchParams(root.top.location.search).get('room')); } catch (_) {} if (!asked) try { asked = K.clean(new URLSearchParams(root.location.search).get('room')); } catch (_) {}
  if (asked) { var tries = 0, wait = root.setInterval(function () { if (++tries > 240) return root.clearInterval(wait); if (!C.master() || !root.RL27Buzz || C.room() < 2) return; root.clearInterval(wait); try { var h = root.top.history, l = root.top.location; h.replaceState(null, '', l.pathname); } catch (_) {} open(null, asked); }, 500); }
})(typeof window !== 'undefined' ? window : globalThis);
