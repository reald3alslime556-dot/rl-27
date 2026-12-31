/*
 * RL 27 press coverage: get your hands on him at the line.
 *
 * PRESS (career corners and safeties, before the snap): walk up on your man. It stays on
 *   until you back off, and you can change it every play.
 * JAM (any defensive back or linebacker you control, as the ball is snapped): two hands in
 *   his chest. Win it and he is stood up, ridden to the sideline, turned around, or put on the
 *   ground four different ways; the quarterback looks somewhere else. Lose it and he swims
 *   past you. Miss and you are reaching at air. Once a play, and only within five yards.
 *
 * One small button in the bottom right corner, Q on a keyboard, Y on a controller.
 * When a corner jams YOU as a receiver (rl27-routes.js) or online, it looks the same: show().
 * Drawings and the hold on him: rl27-carry.js. Odds: rl27-jam-core.js. Offline only.
 * Off: RL27Jam.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27JamCore, D = root.RBDefense, DC = root.RBC27DefenseControls, G = root.RL27Carry, M = root.RBC27CareerMatchday, X = root.RL27Matchup, doc = root.document, ID = 'rl27Jam', rnd = Math.random; if (!R || !K || !D || !DC || !DC.lib || !G || !G.kit || root.RL27Jam) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 press coverage', default: true, online: 'off'});
  var api = root.RL27Jam = {enabled: true, log: [], press: press, stance: stance, used: used, show: show, force: null, down: null, get up() { return up; }, get state() { return mode; }}, up = false, act = null, slow = null, floor = null, play = null, last = '', row = 0, mode = '', T = K.T, home = null;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function now() { return root.performance.now(); }
  function on() { return api.enabled && R.on(ID) && !R.online() && !(root.RL27Duel && root.RL27Duel.duel); }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function far(a, b) { return Math.hypot(num(a.x) - num(b.x), num(a.y) - num(b.y)); }
  function dir(c) { return num(c.gmldrivedir) === -1 ? -1 : 1; }
  function bars(p) { function a(k) { try { return num(root.gml_Script_s_get_attribute(p, p, p.gmlpmap, k), 5) || 5; } catch (_) { return 5; } } return p.gmlpmap && p.gmlpmap !== -4 ? {speed: a('speed'), strength: a('strength'), skill: a('skill')} : {speed: 5, strength: 5, skill: 5}; }
  function word(p, t, ink) { try { root.gml_Script_s_fieldtxt(p, p, t); list(0x72).forEach(function (q) { if (q.gmltxt === t) q.gmlcolour = ink || 0x30b8ff; }); } catch (_) {} }
  function catcher(q) { return q.gmloffense && !q.gmldead && [3, 4].indexOf(num(q.gmlposition)) >= 0 && num(q.gmlanim) !== 4; }
  function used(c) { return !!(play && c && play.t === c.gmlplaystart_time && play.done); }
  function theirs(c) { return num(c.gmlpossession) !== num(c.gmlhuman_team); }
  function open(c, b) { return on() && c && b && num(c.gmlstate) === 2 && !num(c.gmlkicking) && !c.rbLivePunt && num(c.gmldown) >= 1 && num(c.gmldown) <= 6 && theirs(c); }
  function mine(c) { // a career back, before the snap
    try { if (!M || !M.careerMatch() || ['DB', 'S'].indexOf(M.position()) < 0) return null; return list(0x6d).filter(function (q) { return M.mine(q, c); })[0] || null; } catch (_) { return null; }
  }
  function across(p, c, max) { // the receiver in front of him
    var q = X && X.kind === 'catcher' && X.me === p && X.man; if (q && catcher(q) && Math.abs(num(q.y) - num(p.y)) < 60) return q; return list(0x6c).filter(function (o) { return catcher(o) && Math.abs(num(o.y) - num(p.y)) < (max || 60); }).sort(function (a, b) { return Math.abs(num(a.y) - num(p.y)) - Math.abs(num(b.y) - num(p.y)); })[0] || null;
  }

  // ---- Before the snap: walk up or back off ------------------------------------------------------------------
  function stance(v) { up = v == null ? !up : !!v; api.log.push(up ? 'press' : 'off'); return up; }
  function walk(c, p) {
    var key = c.gmlplaystart_time + ':' + Math.round(num(c.gmlx_scrim)) + ':' + c.gmldown, q = across(p, c, 70); if (!home || home.key !== key || home.p !== p) { home = {key: key, p: p, n: 0}; } home.n++; if (home.n < 6) return; if (home.n === 6) { home.x = num(p.x); home.y = num(p.y); } if (!q) return;
    var tx = up ? num(c.gmlx_scrim) + dir(c) * T.off : home.x, ty = up ? num(q.y) : home.y, dx = tx - num(p.x), dy = ty - num(p.y), d = Math.hypot(dx, dy); if (d < 1.5 || up && (num(p.x) - tx) * dir(c) < 0 && Math.abs(dy) < 3) return; var v = Math.min(d, 2.4); p.x = num(p.x) + dx / d * v; p.y = num(p.y) + dy / d * v; if (!home.at || now() - home.at > 380) { home.at = now(); G.pose(p, 'jog', 400); }
  }

  // ---- Hands on him ------------------------------------------------------------------------------------------------
  function prey(c) { // the receiver you could reach right now
    var p = D.selected, b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1; if (!open(c, b) || !p || p.gmldead || p.gmloffense || [7, 8, 9].indexOf(num(p.gmlposition)) < 0 || [4, 5, 8, 10].indexOf(num(p.gmlanim)) >= 0 || [2, 5, 19].indexOf(s) < 0 || !play || play.done || play.n > T.steps || !DC.lib.liveDefense(c)) return null;
    var x0 = num(c.gmlx_scrim), w = dir(c); return list(0x6c).filter(function (q) { return catcher(q) && (num(q.x) - x0) * w < T.legal && far(p, q) < T.reach + 24 && !(q.rl27Beat && q.rl27Beat.until > now()); }).sort(function (a, b2) { return far(p, a) - far(p, b2); })[0] || null;
  }
  function press() {
    var c = R.controller(), p = D.selected, q = prey(c); if (!q || act) return false; var g = K.good(far(p, q)); play.done = true; act = {p: p, q: q, good: g, until: now() + T.lunge, t: c.gmlplaystart_time}; p.rl27HitUntil = Date.now() + T.lunge; p.gmltackling = q.gmltackling = -4; p.rl27NoGrab = now() + T.lunge + 60; G.pose(p, 'jamhands', 420, 0, -dir(c)); api.log.push('jam'); return true;
  }
  function trait(q) { try { return X && X.press ? X.press(q) : 0; } catch (_) { return 0; } }
  function land(c) {
    var a = act, p = a.p, q = a.q, me = bars(p), him = bars(q), t = now(), w = dir(c), ux = -w, uy = Math.max(-0.5, Math.min(0.5, (num(q.y) - num(p.y)) / 20)), lv = 2; /* he is going w, you are sending him back */ act = null; p.rl27HitUntil = 0; try { lv = root.RBC27Difficulty.table(c); root.gml_Script_s_sound_tackle(p, q); } catch (_) {}
    var won = (api.force != null ? api.force : rnd()) < K.win(me, him, {good: a.good, trait: trait(q), level: lv, row: row}); row++; p.gmltackling = q.gmltackling = -4; if (num(q.gmlanim) === 3) try { root.gml_Script_s_set_anim(q, p, 2); } catch (_) {} if (num(p.gmlanim) === 3) try { root.gml_Script_s_set_anim(p, q, 2); } catch (_) {}
    if (!won) { if (root.RL27Moves && root.RL27Moves.pose) root.RL27Moves.pose(q, 'swim'); G.pose(p, 'bite', 520, 0, -w); p.rl27NoGrab = t + 520; slow = {p: p, q: q, until: t + 520, t: a.t}; word(q, 'SWAM RIGHT PAST!', 0xffffff); api.log.push('jam-lost'); if (X && X.press) X.press(q, false); return; }
    if (X && X.press) X.press(q, true); var flat = api.down || rnd() < K.ground(me, him, a.good), set = flat && !K.UP[api.down] ? K.DOWN : K.UP, kind = last = set[api.down] ? api.down : K.pick(set, rnd(), last), s, out = num(q.y) < 300 ? -1 : 1, v; if (kind === 'ride' && (num(q.y) < 170 || num(q.y) > 430)) kind = 'stand'; s = set[kind]; v = kind === 'ride' ? [ux * 0.2, out * 1.7] : kind === 'turn' ? [ux * 0.7, uy * 0.4 + out * 0.6] : kind === 'stand' ? [ux * 0.55, uy * 0.3] : [ux * 1.5, uy * 0.5];
    if (kind === 'ride') slow = {p: p, ride: out, until: t + 300, t: a.t}; G.knock(q, {kind: {stand: 'jamstand', ride: 'jamride', turn: 'jamturn'}[kind] || kind, at: t, until: t + s.ms, vx: v[0], vy: v[1], skid: set === K.DOWN ? 0.3 : 0.8, feet: true, d: -w, f: w, on: p, ox: -w * (set === K.DOWN ? 20 : 14), oy: Math.max(-4, Math.min(4, num(q.y) - num(p.y))) || 1, part: 0.12, slow: 1}); p.rl27NoGrab = t + s.ms; G.pose(p, set === K.DOWN ? 'jamslam' : 'jamhands', set === K.DOWN ? 520 : 460, 90, -w);
    if (set === K.DOWN) floor = {p: p, q: q, until: t + s.ms * 0.8, t: a.t}; word(p, s.t); try { root.gml_Script_s_sound_audience_catch(p, p); } catch (_) {} api.log.push('jam-' + kind);
  }
  function step(c) {
    var b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1, t = now(), p; if (!open(c, b)) { act = slow = floor = null; return draw(''); }
    if ([0, 1, 18].indexOf(s) >= 0) { if (play && !play.done) row = 0; play = null; act = slow = floor = null; p = mine(c); if (p && across(p, c, 70)) { var gp0 = D.gamepad && D.gamepad(); if (gp0 && root.gamepad_button_check_pressed(gp0.gmlslot, 32772)) stance(); walk(c, p); return draw(up ? 'back' : 'press'); } return draw(''); }
    if (!play || play.t !== c.gmlplaystart_time) play = {t: c.gmlplaystart_time, n: 0, done: false}; play.n++;
    if (act) { var a = act, q = a.q, d = far(a.p, q); if (a.t !== c.gmlplaystart_time || a.p.gmldead || q.gmldead) act = null; else if (d < T.touch) land(c); else if (t > a.until) { act = null; a.p.rl27HitUntil = 0; slow = {p: a.p, until: t + 380, t: a.t}; G.pose(a.p, 'bite', 420); word(a.p, 'MISSED HIM', 0xffffff); api.log.push('jam-miss'); } else { var v = Math.max(1.4, num(D.controlledSpeedCap(c)) || 1.7) * 1.55, tx = num(q.x) + num(q.hspeed) * 3 - num(a.p.x), ty = num(q.y) + num(q.vspeed) * 3 - num(a.p.y), h = Math.hypot(tx, ty) || 1; a.p.hspeed = tx / h * Math.min(v, h); a.p.vspeed = ty / h * Math.min(v, h); } }
    if (floor) { // you step around the man you put down, never through him
      var fp = floor.p, fq = floor.q, ex = (num(fp.x) - num(fq.x)) / 24, ey = (num(fp.y) - num(fq.y)) / 13, r = Math.hypot(ex, ey); if (t > floor.until || floor.t !== c.gmlplaystart_time || fp.gmldead || fq.gmldead) floor = null; else if (r < 1) { if (r < 0.05) { ex = dir(c); ey = 0; r = 1; } var hop = Math.min(2.4, (1 - Math.min(1, Math.hypot(ex, ey))) * 24); fp.x = num(fp.x) + ex / r * hop; fp.y = Math.max(108, Math.min(492, num(fp.y) + ey / r * hop)); fp.hspeed *= 0.6; fp.vspeed *= 0.6; }
    }
    if (slow) { if (t > slow.until || slow.t !== c.gmlplaystart_time) slow = null; else if (slow.ride) { slow.p.hspeed *= 0.6; slow.p.vspeed = slow.ride * 1.5; } else { slow.p.hspeed *= 0.45; slow.p.vspeed *= 0.45; if (slow.q && !slow.q.gmldead) { slow.q.x = num(slow.q.x) + num(slow.q.hspeed) * 0.12; slow.q.y = num(slow.q.y) + num(slow.q.vspeed) * 0.12; } } }
    var gp = D.gamepad && D.gamepad(); if (gp && root.gamepad_button_check_pressed(gp.gmlslot, 32772)) press(); draw(prey(c) ? 'jam' : '');
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { act = slow = floor = null; console.warn('[RL27] jam', e); } return v; });
  // Nobody throws to a man on the ground.
  var score = D.passReadScore; if (typeof score === 'function') D.passReadScore = function (read) { var v = score.apply(this, arguments), q = read && read.player, e = q && q.rl27Beat; return e && e.until > now() && /^jam/.test(e.kind) ? v - 60 : v; };
  R.modifiers('catch.reach').add(ID, function (reach, x) { var e = x && x.player && x.player.rl27Beat; return e && e.until > now() && /^jam(back|face|roll|sit)$/.test(e.kind) ? 0 : reach; });
  // Somebody else's jam, for the picture alone: a corner on you, or the online game.
  function show(db, wr, ms) { if (!api.enabled) return; if (db) G.pose(db, 'jamhands', ms || 440); if (wr) G.pose(wr, 'jamstand', ms || 440); }

  // ---- The button ----------------------------------------------------------------------------------------------------------
  var btn = null, was = '', touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function tap() { if (mode === 'jam') press(); else if (mode) { stance(); draw(up ? 'back' : 'press'); } }
  function draw(m) {
    mode = m; var rush = doc.getElementById('rl27-rush'), show2 = m && (touch || m !== 'jam') && !(m === 'jam' && rush && rush.style.display !== 'none') && !doc.body.classList.contains('rl27-show'), key = show2 ? m + touch : ''; if (key === was) return; was = key; if (!key) { if (btn) btn.style.display = 'none'; return; }
    if (!btn) { btn = doc.createElement('button'); btn.type = 'button'; btn.id = 'rl27-jam'; ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { btn.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (k === 'pointerdown') try { tap(); } catch (x) { console.warn('[RL27] jam button', x); } }, {passive: false}); }); doc.body.appendChild(btn); }
    var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), w = 62; btn.textContent = {press: 'PRESS', back: 'BACK OFF', jam: 'JAM'}[m] + (touch ? '' : ' (Q)'); btn.setAttribute('aria-label', {press: 'Press your man', back: 'Back off your man', jam: 'Jam him'}[m]);
    btn.style.cssText = 'position:fixed;z-index:70;display:block;width:' + w * u + 'px;height:' + 22 * u + 'px;padding:0;right:' + (Math.max(0, root.innerWidth - r.right) + 3 * u) + 'px;bottom:' + root.RL27Clear.bottom(w * u, 3 * u, 3 * u) + 'px;border:' + Math.max(1, 1.2 * u) + 'px solid ' + (m === 'jam' ? '#ffd45a' : '#fff') + ';background:' + {press: '#1c5f8c', back: '#3a3f63', jam: '#97301f'}[m] + ';color:#fff;opacity:.92;font:400 ' + (m === 'jam' ? 9 : 6.4) * u + 'px RBUBoot,RBCOperator8,monospace;touch-action:none;user-select:none;-webkit-user-select:none;cursor:pointer';
  }
  root.addEventListener('resize', function () { was = '-'; }); root.setInterval(function () { if ((was || up) && !R.controller()) { up = false; mode = was = ''; play = home = act = slow = floor = null; row = 0; if (btn) btn.style.display = 'none'; } }, 500);
  root.addEventListener('keydown', function (e) { if (e.code !== 'KeyQ' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || !mode || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return; try { tap(); e.preventDefault(); e.stopImmediatePropagation(); } catch (_) {} }, true);

  // ---- How it looks --------------------------------------------------------------------------------------------------------------
  var k = G.kit, fig = k.fig, mix = k.mix, ease = k.ease, hump = k.hump, run = k.run, PI = Math.PI;
  function down(t, land, rise) { return ease(t / land) * (1 - ease((t - rise) / (1 - rise))); }
  Object.assign(G.POSES, {
    jog: {ms: 400, frames: 12, pose: function (t) { return fig(run(t, 1)); }},
    // Both hands out of the hips and into his chest.
    jamhands: {ms: 420, frames: 14, pose: function (t) { var q = ease(t / 0.3) * (1 - ease((t - 0.72) / 0.28)), g = run(t, 1); return fig({h: [mix(1, 3.6, q), mix(-14, -13, q)], s: [mix(0, 2.4, q), mix(-11, -10.4, q)], p: [0, mix(-7, -6.4, q)], a: [mix(-3, 6, q), mix(-9, -10.6, q), mix(-3, 10.6, q), mix(-6, -11.6, q)], ab: [mix(3, 7, q), mix(-9, -9.4, q), mix(4, 11, q), mix(-6, -9.8, q)], l: [mix(g.l[0], -3, q), -4, mix(g.l[2], -5, q), -1], lb: [mix(g.lb[0], 2.6, q), -4, mix(g.lb[2], 3.4, q), -1]}); }},
    // Hands in, then all his weight on top of it.
    jamslam: {ms: 520, frames: 18, pose: function (t) { var q = ease(t / 0.24) * (1 - ease((t - 0.74) / 0.26)), dn = ease((t - 0.2) / 0.34); return fig({h: [mix(1, 5.4, q), mix(-14, mix(-13, -10.4, dn), q)], s: [mix(0, 3.8, q), mix(-11, mix(-10.4, -8.6, dn), q)], p: [0, mix(-7, -6, q)], a: [mix(-3, 7, q), mix(-9, mix(-10.6, -6.6, dn), q), mix(-3, 11, q), mix(-6, mix(-11.6, -3, dn), q)], ab: [mix(3, 8, q), mix(-9, mix(-9.4, -6, dn), q), mix(4, 12, q), mix(-6, mix(-9.8, -2.4, dn), q)], l: [-3, -4, mix(-3, -6, q), -1], lb: [3, -4, mix(3, 4.4, q), -1]}); }},
    // Straight up, chest back, feet chopping and going nowhere.
    jamstand: {ms: 760, frames: 26, pose: function (t) { var q = ease(t / 0.14) * (1 - ease((t - 0.74) / 0.26)), w = Math.sin(t * PI * 8); return fig({turn: -0.3 * q, h: [mix(1, -0.8, q), mix(-14, -14.6, q)], s: [mix(0, -0.6, q), mix(-11, -11.6, q)], a: [mix(-3, 3, q), mix(-9, -11 - w * 0.8, q), mix(-3, 6.4, q), mix(-6, -13 - w * 1.8, q)], ab: [mix(3, 4, q), mix(-9, -9.6 + w * 0.8, q), mix(4, 7, q), mix(-6, -9 + w * 1.8, q)], l: [-1.6 + w * 1.4 * q, -4 - Math.max(0, w) * q, -2.4 + w * 2.6 * q, -1 - Math.max(0, w) * 2 * q], lb: [1.6 - w * 1.4 * q, -4 - Math.max(0, -w) * q, 2.4 - w * 2.6 * q, -1 - Math.max(0, -w) * 2 * q]}); }},
    // Leaning, running where he is pushed.
    jamride: {ms: 780, frames: 26, pose: function (t) { var q = ease(t / 0.16) * (1 - ease((t - 0.76) / 0.24)), g = run(t, 3); return fig(Object.assign({}, g, {turn: -0.34 * q, h: [mix(1, -0.4, q), -14], a: [mix(-3, 2, q), mix(-9, -11.6, q), mix(-3, 5, q), mix(-6, -14.6, q)], ab: [mix(3, 4.6, q), mix(-9, -10, q), mix(4, 8, q), mix(-6, -10.4, q)]})); }},
    jamturn: {ms: 720, frames: 24, turns: 0.62, pose: function (t) { var o = hump(t / 0.7), g = run(t, 2); return fig(Object.assign({}, g, {h: [mix(1, 0, o), -13.8], a: [mix(-3, -6, o), mix(-9, -11, o), mix(-3, -9, o), mix(-6, -10, o)], ab: [mix(3, 6, o), mix(-9, -11, o), mix(4, 9, o), mix(-6, -10, o)]})); }},
    // Flat on his back, then up slowly.
    jamback: {ms: 1550, frames: 44, land: 0.18, pose: function (t) { var q = down(t, 0.18, 0.74), b = hump((t - 0.18) / 0.14); return fig({turn: -PI / 2 * q, y: 6.4 * q - b * 1.8, a: [mix(-3, -5, q), mix(-9, -12, q), mix(-3, -8 - b, q), mix(-6, -13, q)], ab: [mix(3, 5, q), mix(-9, -12, q), mix(4, 8 + b, q), mix(-6, -13, q)], l: [mix(-2, 3 + b * 3, q), -4, mix(-3, 4 + b * 7, q), mix(-1, -1.4, q)], lb: [mix(2, 2 + b * 2, q), -4, mix(3, 2 + b * 5, q), -1]}); }},
    // Spun by the shoulder and shoved down on his face.
    jamface: {ms: 1550, frames: 44, land: 0.2, away: 1, pose: function (t) { var q = down(t, 0.2, 0.76), b = hump((t - 0.2) / 0.12), push = hump((t - 0.62) / 0.2); return fig({turn: PI / 2 * q - 0.2 * push, y: 6.4 * q - b * 1.2, h: [mix(1, 2, q), -13.8], a: [mix(-3, -4, q), mix(-9, -12, q), mix(-3, -6, q), mix(-6, -15 + push * 4, q)], ab: [mix(3, 4, q), mix(-9, -13, q), mix(4, 5, q), mix(-6, -16 + push * 5, q)], l: [mix(-2, -2 - b * 3, q), -4, mix(-3, -2 - b * 6, q), -1], lb: [mix(2, 1.6, q), -4, mix(3, 1.6 - b * 4, q), -1]}); }},
    jamroll: {ms: 1650, frames: 48, land: 0.15, pose: function (t) { var q = down(t, 0.15, 0.78), r = ease((t - 0.15) / 0.3); return fig({turn: -PI / 2 * q - PI * 2 * r, y: 6.4 * q - 2.2 * hump((t - 0.15) / 0.3), a: [mix(-3, -4.4, q), mix(-9, -10, q), mix(-3, -5, q), mix(-6, -7, q)], ab: [mix(3, 4.4, q), mix(-9, -10, q), mix(4, 5, q), mix(-6, -7, q)], l: [mix(-2, 1, q), -4, mix(-3, 1.6, q), -1], lb: [mix(2, 2.6, q), -4, mix(3, 4, q), -1]}); }},
    // Down on the seat of his pants, looking up at you.
    jamsit: {ms: 1350, frames: 40, land: 0.2, pose: function (t) { var q = down(t, 0.2, 0.74); return fig({y: 5.4 * q, turn: -0.42 * q, h: [mix(1, 0.8, q), mix(-14, -14.4, q)], a: [mix(-3, -5, q), -9, mix(-3, -7, q), mix(-6, -4, q)], ab: [mix(3, -1, q), -9, mix(4, -3, q), mix(-6, -4.4, q)], l: [mix(-2, 4, q), mix(-4, -7.4, q), mix(-3, 8.6, q), mix(-1, -5.4, q)], lb: [mix(2, 5, q), mix(-4, -6.2, q), mix(3, 9, q), mix(-1, -4, q)]}); }}
  });
})(typeof window !== 'undefined' ? window : globalThis);
