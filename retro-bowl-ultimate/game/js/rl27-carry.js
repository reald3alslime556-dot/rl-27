/*
 * RL 27 ball carrier moves: JUKE, DOUBLE MOVE, SPIN and HURDLE for whoever you are running
 * with, on runs, catches and returns, and what happens to the man you run over.
 *
 * JUKE: a hard cut up or down. A tackler closing in can bite and slide right past.
 * DOUBLE MOVE: sell one way, go the other. Fools more people, but he can be hit during the fake.
 * ANKLE BREAKERS: a well timed juke, double move or spin can put him on the ground, six ways.
 * SPIN: off whoever reaches him. HURDLE: over whoever is in front; best on a man who is diving.
 * STIFF ARM: a hand in his face. Time it and he is slammed into the ground, four ways.
 *
 * Phone: five small buttons in the bottom right corner, only while you have the ball, or a
 * flick up or down for the juke and a flick back the other way for the double move.
 * Keyboard Q, E, R, SPACE (and F). Controller: X spin, Y hurdle, L1 juke, R1 double move,
 * B stiff arm. The native juke (gameplay/offense-touch) lands here too, so they are one move.
 * TRUCK is still the dive into a man right in front (trucking.js); it asks trucked() here
 * for one of seven ways to go down.
 *
 * Offline only. Odds: rl27-carry-core.js. Off: RL27Carry.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27CarryCore, D = root.RBDefense, F = root.RL27Celebrations, doc = root.document, ID = 'rl27Carry', rnd = Math.random; if (!R || !K || !D || !F || !F.strip || !root.JSON_game || root.RL27Carry) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 ball carrier moves', default: true, online: 'off'});
  var api = root.RL27Carry = {enabled: true, log: [], go: go, busy: busy, again: again, juked: juked, trucked: trucked, carrier: carrier, get act() { return act; }, get beaten() { return beaten; }, force: null}, act = null, beaten = [], rest = 0, carry = {key: '', used: 0}, lastHit = '', lastFall = '', lastSlam = '', PI = Math.PI;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function now() { return root.performance.now(); }
  function play() { var c = R.controller(); return c ? c.gmlplaystart_time : 0; }
  function on() { return api.enabled && R.on(ID) && !R.online(); }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object' && id.gmlanim != null) return id; try { return (root.GetWithArray(id.id || id) || [])[0] || null; } catch (_) { return null; } }
  function word(p, t, ink) { try { root.gml_Script_s_fieldtxt(p, p, t); list(0x72).forEach(function (q) { if (q.gmltxt === t) q.gmlcolour = ink || 0x30b8ff; }); } catch (_) {} }
  function bars(p) { function a(k) { try { return num(root.gml_Script_s_get_attribute(p, p, p.gmlpmap, k), 5) || 5; } catch (_) { return 5; } } return p.gmlpmap && p.gmlpmap !== -4 ? {speed: a('speed'), strength: a('strength'), skill: a('skill')} : {speed: 5, strength: 5, skill: 5}; }
  function level(c) { try { return root.RBC27Difficulty.table(c); } catch (_) { return 2; } }
  // The way he is running, not the way he is turned.
  function dir(p, c) { if (act && act.p === p && Math.abs(act.vx) > 0.5) return Math.sign(act.vx); if (Math.abs(num(p.hspeed)) > 0.5) return Math.sign(p.hspeed); var f = num(p.gmlfacing); return f === 1 || f === -1 ? f : num(c.gmldrivedir) === -1 ? -1 : 1; }

  // ---- Is the ball in your hands? ---------------------------------------------------------------------------
  function carrier() {
    var c = R.controller(), b = D.ball && D.ball(), p; if (!on() || !c || num(c.gmlstate) !== 2 || num(c.gmlkicking) || !b || num(b.gmlstate) !== 5 || b.gmlis_dead || num(c.gmlpossession) !== num(c.gmlhuman_team)) return null;
    p = one(b.gmlholder); if (!p || !p.gmloffense || p.gmldead || !R.modifiers('control.localPlayer').apply(true, {player: p, cont: c})) return null; var S = root.RBC27ExhibitionSides; if (S && S.watching && S.watching()) return null; return p;
  }
  function free(p) { return [0, 1, 2, 7, 9].indexOf(num(p.gmlanim)) >= 0 && !one(p.gmltackling); }
  function rushers(me, reach) { return list(0x6d).filter(function (q) { return !q.gmloffense && !q.gmldead && num(q.gmlanim) !== 4 && !lost(q) && Math.hypot(num(q.x) - num(me.x), num(q.y) - num(me.y)) < reach; }); }
  function lost(q) { return q.rl27Beat && q.rl27Beat.until > now() ? q.rl27Beat : null; }
  function busy(p) { return !!(act && act.p === p); }

  // ---- Making a move --------------------------------------------------------------------------------------------
  function go(kind, side, keep) {
    var p = carrier(), c = R.controller(), m = K.MOVES[kind], t = now(); if (!p || !m || act || t < rest || !free(p)) return false;
    var key = num(c.rbDefensePlanSerial) + ':' + num(c.gmlplaystart_time) + ':' + p.id; if (carry.key !== key) carry = {key: key, used: 0};
    var d = dir(p, c), foe = rushers(p, 90).filter(function (q) { return (num(q.x) - num(p.x)) * d > -6; }).sort(function (a, b) { return Math.hypot(a.x - p.x, a.y - p.y) - Math.hypot(b.x - p.x, b.y - p.y); })[0];
    var fast = Math.max(1.1, keep != null ? Math.abs(keep) : Math.abs(num(p.hspeed))), vx = keep != null ? keep : num(p.hspeed); if (Math.abs(vx) < 0.5) vx = d * fast;
    act = {kind: kind, p: p, c: c, at: t, until: t + m.ms, way: side || K.way({y: num(p.y), vy: num(p.vspeed), foe: foe ? num(foe.y) : null}), vx: vx, vy: num(p.vspeed), side: Math.max(1.35, Math.min(2.3, num(p.gmlmy_sidestep, 2))), met: [], bit: false, play: c.gmlplaystart_time};
    rest = t + m.ms + m.rest; stop(p); pose(p, kind === 'juke' || kind === 'double' ? kind + (act.way < 0 ? 'U' : 'D') : kind, m.ms); if (kind === 'juke' && !keep && p.gmlmy_sidestep) p.gmlmy_sidestep = num(p.gmlmy_sidestep) * 0.925; api.log.push(kind); return true;
  }
  function stop(p) { p.gmljforce = 0; try { if (p.gmlmy_route != null && root.path_exists(p.gmlmy_route)) root.path_delete(p.gmlmy_route); } catch (_) {} }
  // The native juke just fired (a flick, W/S twice, the right stick): make it this one.
  function juked(p, side, keep) { if (carrier() !== p) return false; rest = Math.min(rest, now()); return go('juke', side, keep); }
  // A flick back the other way while he is still cutting: that was the fake.
  function again(side) { if (!act || act.kind !== 'juke' || side === act.way || now() - act.at > K.again) return false; var m = K.MOVES.double; act.kind = 'double'; act.way = side; act.at = now() - m.from; act.until = now() + m.ms - m.from; act.bit = false; rest = act.until + m.rest; pose(act.p, 'double' + (side < 0 ? 'U' : 'D'), m.ms, m.from); api.log.push('double'); return true; }
  function drive(t) { // the feet, every step of the move
    var a = act, p = a.p, m = K.MOVES[a.kind], k = t - a.at, u = k / m.ms, hump = Math.sin(Math.min(1, u) * PI), vx = a.vx, vy = a.vy * 0.3; stop(p);
    if (a.kind === 'juke') { vx *= 0.42 + 0.4 * u; vy = a.way * a.side * (1.12 - 0.5 * u); if (!a.bit && k > 70) bite(a, -a.way); }
    else if (a.kind === 'double') { if (k < m.from) { vx *= 0.62; vy = -a.way * a.side * 0.62 * Math.sin(k / m.from * PI); if (!a.bit && k > 110) bite(a, -a.way); } else { var w = (k - m.from) / (m.ms - m.from); vx *= 0.6 + 0.4 * w; vy = a.way * a.side * (1.3 - 0.55 * w); } }
    else if (a.kind === 'spin') { vx *= 0.88; vy = a.vy * 0.5 + a.way * 0.85 * hump; } else if (a.kind === 'stiff') { vx *= 0.92; if (a.slam) vy = a.slam * (0.4 + 0.6 * Math.max(0, Math.min(1, (a.until - t) / 330))); } // around him, not through him
     else if (a.kind === 'hurdle') vx *= 0.98;
    var y = num(p.y) + vy; if (y < 124 && vy < 0 || y > 476 && vy > 0) vy = 0; p.hspeed = vx; p.vspeed = vy;
  }
  function bite(a, toward) { // who buys it?
    a.bit = true; var p = a.p, d = dir(p, a.c), me = bars(p), m = K.MOVES[a.kind]; rushers(p, m.bite).filter(function (q) { return (num(q.x) - num(p.x)) * d > 2 && Math.abs(num(q.y) - num(p.y)) < 44 && !one(q.gmltackling); }).sort(function (x, y) { return Math.abs(x.x - p.x) - Math.abs(y.x - p.x); }).slice(0, 2).forEach(function (q) { roll(a, q, me, toward); });
  }
  function roll(a, q, me, toward) {
    var o = a.met.filter(function (x) { return x.q === q; })[0]; if (o) return o.won; var chance = K.beat(a.kind, me || bars(a.p), bars(q), {used: carry.used, level: level(a.c), diving: num(q.gmlanim) === 5}), won = (api.force != null ? api.force : rnd()) < chance; a.met.push({q: q, won: won}); carry.used++;
    if (won) { var g = K.good(a.kind, {gap: Math.hypot(num(q.x) - num(a.p.x), num(q.y) - num(a.p.y)), ms: now() - a.at}); if (a.kind === 'stiff' && num(q.gmlanim) !== 4 && (api.slam || K.slam(rnd(), g, (me || bars(a.p)).strength - bars(q).strength))) { slam(a, q); return true; } var down = num(q.gmlanim) !== 5 && (api.fall || K.ankles(a.kind, chance, rnd(), g)); beat(a, q, down ? lastFall = api.fall || K.broken(a.kind, rnd(), lastFall) : '', toward); } return won;
  }
  function beat(a, q, down, toward) {
    var p = a.p, t = now(), kind = down || {juke: 'bite', double: 'bite', spin: 'grab', hurdle: 'under', stiff: 'shoved'}[a.kind], side = toward || -a.way, dx = num(p.x) - num(q.x), d = Math.sign(dx) || 1, ms = POSES[kind].ms;
    p.gmltackling = q.gmltackling = -4; p.gmltacklecount = q.gmltacklecount = 0; if (num(p.gmlanim) === 3) try { root.gml_Script_s_set_anim(p, q, 2); } catch (_) {} var dive = num(q.gmlanim) === 5; if (!dive && num(q.gmlanim) !== 2) try { root.gml_Script_s_set_anim(q, p, 2); } catch (_) {}
    var v = a.kind === 'hurdle' ? [d * 0.5, 0] : a.kind === 'stiff' ? [-d * 1.5, (num(q.y) < num(p.y) ? -1 : 1) * 1.3] : a.kind === 'spin' ? [d * 1.1, (num(q.y) < num(p.y) ? -1 : 1) * 0.5] : [d * 0.9, side * (a.kind === 'double' ? 1.9 : 1.5)];
    knock(q, {kind: kind, at: t, until: t + ms, vx: v[0], vy: v[1], dive: dive, feet: !dive, skid: down ? 0.34 : 0}); if (down) try { root.gml_Script_s_sound_oof(q, p); root.gml_Script_s_sound_audience_catch(q, q); } catch (_) {} word(p, down ? 'ANKLE BREAKER!' : {juke: 'JUKED!', double: 'DOUBLE MOVE!', spin: 'SPUN HIM!', hurdle: 'HURDLED HIM!', stiff: 'STIFF ARM!'}[a.kind]); try { root.gml_Script_s_sound_audience_catch(p, p); } catch (_) {} api.log.push(a.kind + '-win' + (down ? '-' + down : ''));
  }
  // His helmet in your hand, and down.
  function slam(a, q) {
    var p = a.p, t = now(), kind = lastSlam = api.slam && K.SLAMS[api.slam] ? api.slam : K.slammed(rnd(), lastSlam), s = K.SLAMS[kind], d = Math.sign(a.vx) || 1, side = num(q.y) < num(p.y) ? -1 : 1; p.gmltackling = q.gmltackling = -4; p.gmltacklecount = q.gmltacklecount = 0; if (num(p.gmlanim) === 3) try { root.gml_Script_s_set_anim(p, q, 2); } catch (_) {}
    try { root.gml_Script_s_set_anim(q, p, 4); root.gml_Script_s_sound_tackle(q, p); root.gml_Script_s_sound_audience_catch(p, p); } catch (_) {} q.gmltackle_time = num(root.g_pBuiltIn.get_current_time());
    knock(q, {kind: kind, at: t, until: t + s.ms, vx: d * (kind === 'buried' ? 1.3 : 0.5), vy: side * 0.9, on: p, ox: d * 14, oy: side * 11, part: 0.2, slow: 0.985, d: d, skid: 0.75}); a.until = Math.max(a.until, t + 330); a.slam = -side * 1.7; pose(p, 'slam', 430); word(p, s.t); api.log.push('stiff-win-' + kind);
  }
  function knock(q, e) { e.q = q; e.x = num(q.x); e.y = num(q.y); e.ms = e.until - e.at; e.play = (R.controller() || {}).gmlplaystart_time; q.rl27Beat = e; beaten = beaten.filter(function (b) { return b.q !== q; }); beaten.push(e); if (!e.dive) pose(q, e.kind, e.ms, 0, e.f); } // already in the air: he just sails by
  function hold(e, t) { // he goes where the move sent him, slowing down all the way
    var k = Math.max(0, 1 - (t - e.at) / (e.ms * (e.skid || 0.8))); if (e.on) { var p = e.on; if (p.gmldead || num(p.gmlanim) === 4) e.on = null; else if (t - e.at < e.ms * (e.part || 0.55)) { var to = Math.min(1, (t - e.at) / 90); e.x = mix(e.x, num(p.x) + (e.ox || -e.d * 9), to); e.y = mix(e.y, num(p.y) + (e.oy || 3), to); p.hspeed = num(p.hspeed) * (e.slow || 0.93); } else e.on = null; } else { e.x += e.vx * k; e.y = Math.max(104, Math.min(496, e.y + e.vy * k)); }
    e.q.x = e.x; e.q.y = e.y; e.q.hspeed = e.q.vspeed = 0; e.q.gmljforce = 0; e.q.gmltackling = -4; if (e.feet && num(e.q.gmlanim) === 5) try { root.gml_Script_s_set_anim(e.q, e.q, 2); } catch (_) {} // no diving while he is beaten
  }
  function caught(a, q) { // in the air when he got there
    var p = a.p, c = a.c, m = q.gmlpmap, t = now(), d = Math.sign(a.vx) || 1; act = null; rest = t + 1500; pose(p, 'clipped', 620); try { p.gmljdir = root.point_direction(0, 0, d, 0); root.gml_Script_s_set_anim(p, q, 4); root.gml_Script_s_sound_tackle(q, p); } catch (_) {} p.hspeed = d * 1.5; p.vspeed = num(p.vspeed) * 0.3; q.hspeed = num(q.hspeed) * 0.3; q.vspeed = num(q.vspeed) * 0.3;
    if (!q.gmldone_tackle && m != null && m !== -4) { root.ds_map_set(m, 'stat_tackles', num(root.ds_map_find_value(m, 'stat_tackles')) + 1); q.gmldone_tackle = true; } var b = D.ball(); word(q, 'CAUGHT HIM IN THE AIR!', 0xffffff); api.log.push('clipped');
    if (b && one(b.gmlholder) === p && num(p.gmlposition) !== 1 && p.x > 400 && p.x < 2200 && !num(b.gmlfumble_time) && num(c.gmldown) !== 99 && rnd() < K.clipped(bars(p), bars(q))) root.gml_Script_s_drop_ball(p, q, true);
  }
  // A tackler reaches him in the middle of it.
  function meet(q) {
    var a = act; if (!a || q === a.p || q.gmloffense || q.gmldead || num(q.gmlanim) === 4) return false; var m = K.MOVES[a.kind], k = now() - a.at, p = a.p, d = dir(p, a.c), dx = (num(q.x) - num(p.x)) * d, near = Math.hypot(num(q.x) - num(p.x), num(q.y) - num(p.y)), arms = num(q.gmlanim) === 5 ? 32 : 21; if (near > arms + 5) return false; // a dive covers more ground
    if (k < m.from) return false; // still selling the fake
    var met = a.met.filter(function (x) { return x.q === q; })[0]; if (met) { if (met.won) return true; } if (a.kind === 'hurdle' && dx < -4) return false; if (near > arms && !met) return a.kind === 'hurdle';
    if (!met && roll(a, q)) return true; if (a.kind === 'hurdle') { caught(a, q); return true; } act = null; return false;
  }
  // Shoulder down: a man diving at it is met head on, trucking.js settles it when they touch.
  function lowered(q) { var p = carrier(); return !!(p && p.rbTruckUntil > num(root.g_pBuiltIn.get_current_time()) && (num(q.x) - num(p.x)) * num(p.rbTruckDir, 1) > 0 && Math.abs(num(q.y) - num(p.y)) < 14); }
  (function () { var key = 'gml_Script_s_check_tackling', prev = root[key], next = function (p) {
    try { if (p) { var e = lost(p); if (e) { p.x = e.x; p.y = e.y; p.gmltackling = -4; return; } if (p.rl27NoGrab && !p.gmloffense && p.rl27NoGrab > now() && num((D.ball() || {}).gmlstate) === 2) { p.gmltackling = -4; return; } if (act && meet(p)) return; if (num(p.gmlanim) === 5 && !p.gmloffense && lowered(p)) return; } } catch (x) { console.warn('[RL27] carry', x); act = null; } return prev.apply(this, arguments);
  }; root[key] = next; [root.JSON_game.Scripts].concat(root.JSON_game.GMObjects).forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (o[k] === prev) o[k] = next; }); }); })();

  // ---- Trucked: seven ways to go down (trucking.js calls this when you win the collision) -----------------------------
  function trucked(q, p, d) {
    if (!on() || !q || !p) return false; var t = now(), gap = bars(p).strength - bars(q).strength, kind = api.hit && K.HITS[api.hit] ? api.hit : K.hit(gap, rnd(), lastHit), h = K.HITS[kind], side = num(q.y) < num(p.y) ? -1 : 1; lastHit = kind; q.gmltackling = -4; p.gmltacklecount = 0;
    if (!h.up) try { root.gml_Script_s_set_anim(q, p, 4); } catch (_) {} else try { root.gml_Script_s_set_anim(q, p, 2); } catch (_) {} q.gmltackle_time = num(root.g_pBuiltIn.get_current_time()); knock(q, {kind: kind === 'helmet' ? 'pancake' : kind, at: t, until: t + h.ms, vx: d * h.v, vy: side * h.side, feet: !!h.up, on: kind === 'drag' ? p : null, d: d}); pose(p, 'lower', 340);
    if (kind === 'helmet' && root.RL27Hits && root.RL27Hits.pop) try { root.RL27Hits.pop(q, d * 2, side); } catch (_) {} word(p, h.t); api.log.push('truck-' + kind); return h.keep;
  }

  // ---- Every step ------------------------------------------------------------------------------------------------------------
  function step(c) {
    var t = now(); if (beaten.length) beaten = beaten.filter(function (e) { if (e.until <= t || e.play !== c.gmlplaystart_time || num(c.gmlstate) !== 2) { if (e.q.rl27Beat === e) e.q.rl27Beat = null; return false; } hold(e, t); return true; });
    if (act) { var a = act, p = a.p; if (a.play !== c.gmlplaystart_time || carrier() !== p || num(p.gmlanim) === 4) act = null; else if (t >= a.until) { act = null; if (Math.abs(num(p.hspeed)) < Math.abs(a.vx) * 0.85) p.hspeed = a.vx * 0.85; p.vspeed = num(p.vspeed) * 0.5; } else if (num(p.gmlanim) === 3) { act = null; } else drive(t); }
    pads(); draw();
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { act = null; console.warn('[RL27] carry', e); } return v; });

  // ---- Controls --------------------------------------------------------------------------------------------------------------------
  root.addEventListener('keydown', function (e) {
    var k = {KeyQ: 'juke', KeyE: 'double', KeyR: 'spin', Space: 'hurdle', KeyF: 'stiff'}[e.code]; if (!k || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(String(e.target && e.target.tagName))) return; try { if (carrier()) { go(k); e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {}
  }, true);
  function pads() { var gp = D.gamepad && D.gamepad(); if (!gp || !carrier()) return; [[32771, 'spin'], [32772, 'hurdle'], [32773, 'juke'], [32774, 'double'], [32770, 'stiff']].forEach(function (b) { if (root.gamepad_button_check_pressed(gp.gmlslot, b[0])) go(b[1]); }); }
  var box = null, shown = '', touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function pill(id, text) { var b = doc.createElement('button'); b.type = 'button'; b.setAttribute('data-move', id); b.setAttribute('aria-label', {juke: 'Juke', double: 'Double move', spin: 'Spin', hurdle: 'Hurdle', stiff: 'Stiff arm'}[id]); b.textContent = text; ['pointerdown', 'pointerup', 'touchstart', 'touchmove', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (k === 'pointerdown') try { go(id); draw(); } catch (x) { console.warn('[RL27] move button', x); } }, {passive: false}); }); return b; }
  // Two short rows in the corner beside the scoreboard. A wide scoreboard makes them a little smaller, never on top of it.
  function draw() {
    var p = touch && carrier(), RT = root.RL27Returns, kneel = p && RT && RT.info && RT.info() === 'kneel', key = !p || kneel || doc.body.classList.contains('rl27-show') ? '' : (now() >= rest && !act ? 'hot' : 'rest'); if (key === shown) return; shown = key; if (!key) { if (box) box.style.display = 'none'; return; }
    if (!box) { box = doc.createElement('div'); box.id = 'rl27-carry'; box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Ball carrier moves'); [['juke', 'JUKE'], ['double', 'DOUBLE'], ['spin', 'SPIN'], ['hurdle', 'HURDLE'], ['stiff', 'STIFF ARM']].forEach(function (m) { box.appendChild(pill(m[0], m[1])); }); doc.body.appendChild(box); }
    var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), bug = doc.getElementById('rbc-scorebug'), q = bug && bug.style.display !== 'none' ? bug.getBoundingClientRect() : null, edge = Math.min(r.right, root.innerWidth), room = q && q.height ? edge - q.right - 7 * u : 1e4, w = Math.max(20, Math.min(29, (room / u - 4) / 3)), h = 14, wide = 3 * w + 4;
    box.style.cssText = 'position:fixed;z-index:70;display:grid;grid-template-columns:repeat(3,' + w * u + 'px);gap:' + 2 * u + 'px;opacity:' + (key.indexOf('hot') === 0 ? 0.88 : 0.4) + ';right:' + (Math.max(0, root.innerWidth - r.right) + 3 * u) + 'px;bottom:' + root.RL27Clear.bottom(wide * u, 3 * u, 1 * u) + 'px';
    [].forEach.call(box.children, function (b) { var id = b.getAttribute('data-move'); b.style.cssText = 'height:' + h * u + 'px;padding:0;border:' + Math.max(1, u) + 'px solid rgba(255,255,255,.85);background:' + INK[id] + ';color:#fff;font:400 ' + Math.min(4.6, w * 0.17) * u + 'px RBUBoot,RBCOperator8,monospace;touch-action:none;user-select:none;-webkit-user-select:none;' + (id === 'stiff' ? 'grid-column:2 / 4' : ''); });
  }
  var INK = {juke: '#1c5f8c', double: '#1d6b4a', spin: '#6a2f86', hurdle: '#a3591c', stiff: '#97301f'};
  root.addEventListener('resize', function () { shown = '-'; }); root.setInterval(function () { if (shown && !R.controller()) { shown = ''; act = null; beaten = []; if (box) box.style.display = 'none'; } }, 500);

  // ---- How it looks: the dance artist's figure, frame by frame -------------------------------------------------------------------------
  function mix(a, b, k) { return a + (b - a) * k; } function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); } function hump(t) { return Math.sin(Math.max(0, Math.min(1, t)) * PI); }
  function fig(x) { return Object.assign({h: [1, -14], s: [0, -11], p: [0, -7], a: [-3, -9, -3, -6], ab: [3, -9, 4, -6], l: [-2, -4, -3, -1], lb: [2, -4, 3, -1], turn: 0, x: 0, y: 0}, x); }
  function run(t, n) { var k = Math.sin(t * PI * 2 * (n || 1)); return {l: [k * 3, -4 - Math.max(0, -k), k * 5 - 0.5, -1 - Math.max(0, -k) * 2], lb: [-k * 3, -4 - Math.max(0, k), -k * 5 - 0.5, -1 - Math.max(0, k) * 2]}; }
  var BALL = [3.6, -9.4], TUCK = {ab: [3.6, -8, 4.4, -9], ball: BALL};
  function juke(w) { return function (t) { var k = hump(t), g = run(t, 1); return fig(Object.assign({}, TUCK, {turn: w * 0.42 * k, y: k * 1.2, h: [1.6, mix(-14, -12.6, k)], s: [0.8, mix(-11, -9.8, k)], p: [0, mix(-7, -6, k)], a: [mix(-3, -5.4, k), -9.4, mix(-3, -7, k), mix(-6, -9, k)], ball: [BALL[0], mix(-9.4, -8.2, k)], l: [mix(g.l[0], -3.6, k), -4, mix(g.l[2], -6, k), -1], lb: [mix(g.lb[0], 2.6, k), -4, mix(g.lb[2], 4.4, k), -1]})); }; }
  function twice(w) { var f = 200 / 470; return function (t) { if (t < f) { var k = hump(t / f); return fig(Object.assign({}, TUCK, {turn: -w * 0.34 * k, y: k * 1.4, h: [mix(1, 3, k), mix(-14, -12.4, k)], s: [mix(0, 1.6, k), mix(-11, -9.8, k)], a: [-4, -9, mix(-3, 1, k), mix(-6, -11, k)], l: [-3, -4, mix(-3, -5.4, k), -1], lb: [3, -4, mix(3, 6, k), -1]})); } return juke(w)((t - f) / (1 - f)); }; }
  function lie(k, back, more) { return Object.assign({turn: (back ? -1 : 1) * PI / 2 * k, y: 6.4 * k}, more); }
  var POSES = {
    jukeU: {ms: 270, frames: 9, pose: juke(-1)}, jukeD: {ms: 270, frames: 9, pose: juke(1)}, doubleU: {ms: 470, frames: 16, pose: twice(-1)}, doubleD: {ms: 470, frames: 16, pose: twice(1)},
    hurdle: {ms: 540, frames: 18, pose: function (t) { var k = Math.pow(hump(t), 0.7), g = run(t, 0.5); return fig(Object.assign({}, TUCK, {h: [mix(1, 2.6, k), -14], s: [mix(0, 1.4, k), -11], a: [mix(-3, -5, k), mix(-9, -12, k), mix(-3, -8, k), mix(-6, -13, k)], lb: [mix(g.lb[0], 5, k), mix(-4, -8, k), mix(g.lb[2], 8.6, k), mix(-1, -6.4, k)], l: [mix(g.l[0], -3.6, k), mix(-4, -6, k), mix(g.l[2], -8.4, k), mix(-1, -5.4, k)]})); }},
    stiff: {ms: 470, frames: 9, pose: function (t) { var k = hump(t), g = run(t, 1); return fig(Object.assign({}, g, {s: [1, -11], a: [mix(-2, 5, k), -11, mix(-1, 12, k), mix(-8, -11.6, k)], ab: [0.6, -8, 1.4, -8.6], ball: [0.8, -8.6]})); }},
    // Reach, grab, and drive him down.
    slam: {ms: 430, frames: 14, pose: function (t) { var k = ease(t / 0.4) * (1 - ease((t - 0.72) / 0.28)), dn = ease((t - 0.18) / 0.3), g = run(t, 1); return fig(Object.assign({}, g, {h: [mix(1, 4, k), mix(-14, -12.2, k)], s: [mix(0.6, 3, k), mix(-11, -9.8, k)], a: [mix(-1, 7, k), mix(-9, mix(-11, -7.6, dn), k), mix(-1, 12, k), mix(-7, mix(-12, -3.4, dn), k)], ab: [0.8, -8, 1.6, -8.6], ball: [1, -8.6]})); }},
    // Head goes back first, then all of him, legs flying up.
    planted: {stay: 1, ms: 820, frames: 26, land: 0.34, pose: function (t) { var k = ease(t / 0.34), b = hump((t - 0.34) / 0.26); return fig(lie(k, true, {y: 6.4 * k - b * 1.8, h: [mix(1, -1.6, hump(t / 0.34)), -14], a: [mix(-3, -5, k), mix(-9, -12, k), mix(-3, -8 - b, k), mix(-6, -13, k)], ab: [mix(3, 5, k), mix(-9, -12, k), mix(4, 8 + b, k), mix(-6, -13, k)], l: [mix(-2, 3 + b * 3, k), mix(-4, -4.4, k), mix(-3, 4 + b * 7, k), mix(-1, -1.4 - b * 2, k)], lb: [mix(2, 2 + b * 2, k), -4, mix(3, 2 + b * 5, k), mix(-1, -1 - b, k)]})); }},
    // Turned round and pushed down by the back of the helmet, face first.
    facedown: {stay: 1, ms: 860, frames: 28, land: 0.36, away: 1, pose: function (t) { var k = ease(t / 0.36), b = hump((t - 0.36) / 0.22); return fig(lie(k, false, {y: 6.4 * k - b * 1.2, h: [mix(1, 2.4, hump(t / 0.36)), -13.6], a: [mix(-3, -4, k), mix(-9, -12, k), mix(-3, -6, k), mix(-6, -15, k)], ab: [mix(3, 4, k), mix(-9, -13, k), mix(4, 5, k), mix(-6, -17, k)], l: [mix(-2, -2 - b * 3, k), -4, mix(-3, -2 - b * 6, k), mix(-1, -1 - b * 2, k)], lb: [mix(2, 1.6 - b * 2, k), -4, mix(3, 1.6 - b * 4, k), -1]})); }},
    // Knees go, he sits on his heels, then he is folded flat.
    folded: {stay: 1, ms: 900, frames: 30, land: 0.52, pose: function (t) { var a = ease(t / 0.24), k = ease((t - 0.24) / 0.28), b = hump((t - 0.52) / 0.2); return fig(lie(k, true, {y: mix(3.4 * a, 6.4, k) - b * 1.2, h: [mix(1, -0.6, a), -14], a: [mix(-3, -4, a), mix(-9, -12, a), mix(-3, -5, a), mix(-6, -15, a)], ab: [mix(3, 4, a), mix(-9, -12, a), mix(4, 6, a), mix(-6, -15, a)], l: [mix(-2, 2, a), mix(-4, -5, a), mix(-3, -2.4, a), mix(-1, -3.6, a)], lb: [mix(2, 4, a), mix(-4, -5, a), mix(3, 0, a), mix(-1, -3.6, a)]})); }},
    // Down hard and rolled over by the shove.
    buried: {stay: 1, ms: 940, frames: 32, land: 0.26, pose: function (t) { var k = ease(t / 0.26), r = ease((t - 0.26) / 0.5); return fig({turn: -PI / 2 * k - PI * 2 * r, y: 6.4 * k - 2.2 * hump((t - 0.26) / 0.5), a: [mix(-3, -4.4, k), mix(-9, -10, k), mix(-3, -5, k), mix(-6, -7, k)], ab: [mix(3, 4.4, k), mix(-9, -10, k), mix(4, 5, k), mix(-6, -7, k)], l: [mix(-2, 1, k), -4, mix(-3, 1.6, k), -1], lb: [mix(2, 2.6, k), -4, mix(3, 4, k), mix(-1, -1.6, k)]}); }},
    lower: {ms: 340, frames: 10, pose: function (t) { var k = hump(t), g = run(t, 1.5); return fig(Object.assign({}, g, {h: [mix(1, 6, k), mix(-14, -10.6, k)], s: [mix(0, 4, k), mix(-11, -9.4, k)], p: [0, mix(-7, -6.4, k)], a: [mix(-3, 5, k), mix(-9, -7.4, k), mix(-3, 7, k), -7], ab: [2.6, -7, 3.4, -7.6], ball: [2.8, -7.6]})); }},
    clipped: {stay: 1, ms: 620, frames: 20, pose: function (t) { var k = ease(t / 0.8); return fig({turn: PI * 1.5 * k, y: -9 * hump(t / 0.85) + 6.4 * ease(t / 0.9), a: [-4, -12, -7, -14], ab: [4, -8, 4.6, -9], ball: BALL, l: [-3, -5, -5, -3], lb: [3, -5, 5, -2]}); }},
    bite: {ms: 520, frames: 14, pose: function (t) { var k = hump(t), g = run(t, 1.5); return fig(Object.assign({}, g, {turn: 0.3 * k, h: [mix(1, 5, k), mix(-14, -12, k)], s: [mix(0, 3.4, k), mix(-11, -9.8, k)], a: [mix(-3, 6, k), mix(-9, -9, k), mix(-3, 10, k), mix(-6, -7, k)], ab: [mix(3, 7, k), -10, mix(4, 11, k), mix(-6, -10, k)]})); }},
    fall: {ms: 1150, frames: 34, pose: function (t) { // legs tangle, down on the seat, a look around, back up
      var d = ease(t / 0.3), up = ease((t - 0.74) / 0.26), k = d * (1 - up), g = run(t * 2.4, 1), w = 1 - ease(t / 0.24); return fig({y: 5.4 * k, turn: -0.42 * k, h: [mix(1, 0.4 + (t > 0.4 && t < 0.72 ? Math.sin((t - 0.4) * 19.6) * 1.2 : 0), k), -14], a: [mix(-3, -5, k), -9, mix(-3, -7, k), mix(-6, -4, k)], ab: [3, mix(-9, -10, k), mix(4, 6, k), mix(-6, -12 + 5 * ease((t - 0.3) / 0.15), k)], l: [mix(g.l[0] * w, 4, k), mix(-4, -7.4, k), mix(g.l[2] * w - 2 * (1 - w), 8.6, k), mix(-1, -5.4, k)], lb: [mix(g.lb[0] * w, 5, k), mix(-4, -6.2, k), mix(g.lb[2] * w + 2 * (1 - w), 9, k), mix(-1, -4, k)]}); }},
    // Feet slide apart, all the way down, then he gathers himself.
    splits: {ms: 1250, frames: 36, pose: function (t) { var k = ease(t / 0.26) * (1 - ease((t - 0.74) / 0.26)), w = Math.sin(t * 40) * (t > 0.3 && t < 0.7 ? 0.5 : 0); return fig({y: 4.6 * k, h: [mix(1, 0.4, k), mix(-14, -13.4, k) + w], a: [mix(-3, -5, k), mix(-9, -11, k), mix(-3, -8, k), mix(-6, -12 + w * 2, k)], ab: [mix(3, 5, k), mix(-9, -11, k), mix(4, 8, k), mix(-6, -12 - w * 2, k)], l: [mix(-2, -5, k), mix(-4, -5.6, k), mix(-3, -10, k), mix(-1, -4.8, k)], lb: [mix(2, 5, k), mix(-4, -5.6, k), mix(3, 10, k), mix(-1, -4.8, k)]}); }},
    // Both feet go out from under him: flat on his back, legs in the air.
    slip: {ms: 1250, frames: 36, pose: function (t) { var k = ease(t / 0.24), up = ease((t - 0.74) / 0.26), d = k * (1 - up), hop = hump(t / 0.24) * 4; return fig({turn: -PI / 2 * d, y: 6.4 * d - hop, a: [mix(-3, -5, d), mix(-9, -11, d), mix(-3, -8, d), mix(-6, -12, d)], ab: [mix(3, 5, d), mix(-9, -12, d), mix(4, 7, d), mix(-6, -14, d)], l: [mix(-2, 3, d), -4, mix(-3, 6 - 4 * ease((t - 0.3) / 0.2), d), mix(-1, -2, d)], lb: [mix(2, 4, d), mix(-4, -5, d), mix(3, 8 - 5 * ease((t - 0.34) / 0.2), d), mix(-1, -4, d)]}); }},
    // One leg catches the other: two crossed steps and down on his face.
    tangle: {ms: 1300, frames: 38, pose: function (t) { var c = hump(t / 0.3), k = ease((t - 0.2) / 0.2), up = ease((t - 0.76) / 0.24), d = k * (1 - up); return fig(lie(d, false, {h: [mix(1, 3, c), -13.6], a: [mix(-3, 2, d), mix(-9, -13, d), mix(-3 - c * 4, 3, d), mix(-6 - c * 5, -17, d)], ab: [mix(3, 4, d), mix(-9, -13, d), mix(4 + c * 4, 4, d), mix(-6 - c * 4, -17, d)], l: [mix(-2 + c * 5, -1.6, d), -4, mix(-3 + c * 8, -2, d), -1], lb: [mix(2 - c * 5, 1.6, d), -4, mix(3 - c * 8, 2, d), -1]})); }},
    // Pitches forward and scrambles after him on his hands.
    crawl: {ms: 1300, frames: 40, pose: function (t) { var k = ease(t / 0.2) * (1 - ease((t - 0.78) / 0.22)), w = Math.sin(t * PI * 8); return fig({turn: 1.02 * k, y: 4.4 * k, h: [mix(1, 0, k), -14], a: [mix(-3, 3.4, k), mix(-9, -10, k), mix(-3, 7 + w * 1.4, k), mix(-6, -9.6 - w * 1.6, k)], ab: [mix(3, 4, k), mix(-9, -9.4, k), mix(4, 7 - w * 1.4, k), mix(-6, -9 + w * 1.6, k)], l: [mix(-2, 1.4 + w * 1.2, k), -4, mix(-3, 0.4 + w * 2.4, k), mix(-1, -1, k)], lb: [mix(2, 2 - w * 1.2, k), -4, mix(3, 1 - w * 2.4, k), mix(-1, -1, k)]}); }},
    // Turned all the way round looking for him, dizzy, down on a knee.
    whirl: {ms: 1350, frames: 40, turns: 0.42, pose: function (t) { var o = hump(t / 0.42), k = ease((t - 0.36) / 0.16) * (1 - ease((t - 0.78) / 0.22)), w = Math.sin((t - 0.4) * 24) * k; return fig({y: 3.4 * k, turn: 0.3 * k + w * 0.12, h: [mix(1, 2, k) + w, mix(-14, -13, k)], a: [mix(-3 - o * 3, 3, k), mix(-9 - o * 2, -7.6, k), mix(-3 - o * 7, 6, k), mix(-6 - o * 5, -3.4, k)], ab: [mix(3 + o * 3, 2, k), mix(-9 - o * 2, -9, k), mix(4 + o * 6, 3, k), mix(-6 - o * 5, -13, k)], l: [mix(-2, -1, k), mix(-4, -4.4, k), mix(-3, -5.4, k), mix(-1, -4.4, k)], lb: [mix(2, 4, k), mix(-4, -7, k), mix(3, 4, k), mix(-1, -4.4, k)]}); }},
    grab: {ms: 560, frames: 16, pose: function (t) { var k = hump(t), g = run(t, 1); return fig(Object.assign({}, g, {h: [mix(1, 3.4, k), -13], s: [mix(0, 2, k), -10.4], a: [mix(-3, 5, k), -10, mix(-3, 5 + Math.cos(t * 9) * 4, k), mix(-6, -8, k)], ab: [mix(3, 5, k), -9, mix(4, 6 + Math.cos(t * 9 + 1) * 4, k), mix(-6, -6, k)]})); }},
    under: {ms: 760, frames: 20, pose: function (t) { var k = ease(t / 0.2) * (1 - ease((t - 0.72) / 0.28)); return fig({y: 4 * k, turn: 0.55 * k, h: [mix(1, 3, k), mix(-14, -12, k)], s: [mix(0, 1.8, k), mix(-11, -10, k)], a: [mix(-3, 2, k), mix(-9, -13, k), mix(-3, 5, k), mix(-6, -16, k)], ab: [mix(3, 5, k), mix(-9, -12, k), mix(4, 7, k), mix(-6, -15, k)], l: [mix(-2, 0, k), mix(-4, -5, k), mix(-3, -4, k), mix(-1, -4, k)], lb: [mix(2, 3, k), mix(-4, -5, k), mix(3, 0, k), mix(-1, -4, k)]}); }},
    shoved: {ms: 640, frames: 18, pose: function (t) { var k = hump(t), g = run(1 - t, 1.5); return fig(Object.assign({}, g, {turn: -0.36 * k, h: [mix(1, -1.6, k), -14], a: [mix(-3, -5, k), mix(-9, -12, k), mix(-3, -8, k), mix(-6, -13, k)], ab: [mix(3, 4, k), mix(-9, -12, k), mix(4, 7, k), mix(-6, -14, k)]})); }},
    pancake: {stay: 1, ms: 620, frames: 20, land: 0.4, pose: function (t) { var k = ease(t / 0.42), b = hump((t - 0.42) / 0.3) * 1.6; return fig(lie(k, true, {y: 6.4 * k - b, a: [mix(-3, -5, k), mix(-9, -11, k), mix(-3, -8, k), mix(-6, -12, k)], ab: [mix(3, 6, k), mix(-9, -11, k), mix(4, 9, k), mix(-6, -11, k)], l: [mix(-2, 3 + b * 2, k), -4, mix(-3, 4 + b * 2.6, k), -1], lb: [mix(2, 2, k), -4, mix(3, 1.6, k), -1]})); }},
    flip: {stay: 1, ms: 760, frames: 26, land: 0.7, pose: function (t) { var k = ease(t / 0.72), up = hump(t / 0.72); return fig({turn: -PI * 2.5 * k, y: -11 * up + 6.4 * ease(t / 0.74), a: [mix(-3, -6, up), mix(-9, -12, up), mix(-3, -9, up), mix(-6, -14, up)], ab: [mix(3, 6, up), mix(-9, -12, up), mix(4, 9, up), mix(-6, -13, up)], l: [mix(-2, -4, up), -4, mix(-3, -7, up), mix(-1, -2, up)], lb: [mix(2, 4, up), -4, mix(3, 7, up), mix(-1, -2, up)]}); }},
    spinout: {stay: 1, ms: 720, frames: 24, turns: 0.6, pose: function (t) { var u = hump(t / 0.62), k = ease((t - 0.52) / 0.36); return fig(lie(k, false, {h: [mix(1, 0, u), -14], a: [mix(-3, -6, u), mix(-9, -11, u), mix(-3, -10, u), mix(-6, -11, u)], ab: [mix(3, 6, u), mix(-9, -11, u), mix(4, 10, u), mix(-6, -11, u)], l: [-2, -4, mix(-3, -1, u), -1], lb: [mix(2, 3, u), -4, mix(3, 5, u), mix(-1, -2.4, u)]})); }},
    slide: {stay: 1, ms: 820, frames: 24, pose: function (t) { var k = ease(t / 0.22), f = ease((t - 0.66) / 0.3); return fig({turn: mix(-0.5 * k, -PI / 2, f), y: mix(5.4 * k, 6.4, f), a: [mix(-3, -6, k), -9, mix(-3, -9, k), mix(-6, -4 - Math.sin(t * 26) * 0.8, k)], ab: [mix(3, 4, k), mix(-9, -12, k), mix(4, 7, k), mix(-6, -15, k)], l: [mix(-2, 4, k), mix(-4, -7.6, k), mix(-3, 9, k), mix(-1, -7 + Math.sin(t * 22), k)], lb: [mix(2, 5, k), mix(-4, -6, k), mix(3, 10, k), mix(-1, -5 - Math.sin(t * 22), k)]}); }},
    stagger: {ms: 900, frames: 28, pose: function (t) { var k = ease(t / 0.12) * (1 - ease((t - 0.1) / 0.9)), w = Math.sin(t * PI * 5), g = run(1 - t, 3); return fig(Object.assign({}, g, {turn: -0.42 * k + w * 0.16 * k, h: [mix(1, -1, k), -14], a: [mix(-3, -6, k), mix(-9, -11 - w * 2, k), mix(-3, -9, k), mix(-6, -12 - w * 4, k)], ab: [mix(3, 6, k), mix(-9, -11 + w * 2, k), mix(4, 9, k), mix(-6, -12 + w * 4, k)]})); }},
    drag: {stay: 1, ms: 780, frames: 24, pose: function (t) { var k = ease(t / 0.18); return fig(lie(k, false, {a: [mix(-3, -1, k), mix(-9, -14, k), mix(-3, 0, k), mix(-6, t < 0.56 ? -18 : -15, k)], ab: [mix(3, 3, k), mix(-9, -14, k), mix(4, 3, k), mix(-6, t < 0.56 ? -18 : -16, k)], l: [-1.6, -4, -2 + Math.sin(t * 30) * 0.8, -1], lb: [1.6, -4, 2 - Math.sin(t * 30) * 0.8, -1]})); }}
  };
  var acting = []; api.POSES = POSES; api.pose = pose; api.knock = knock; api.kit = {fig: fig, mix: mix, ease: ease, hump: hump, run: run};
  function pose(p, kind, ms, from, f) { // f: which way he faces, or his own way
    acting = acting.filter(function (a) { return a.p !== p; }); acting.push({p: p, kind: kind, f: f || 0, d: p.rl27Beat ? p.rl27Beat.d : 0, play: play(), at: now() - (from || 0), ms: ms || (POSES[kind] || {}).ms || 430}); }
  function sprite(d) { if (d.id == null) d.id = root.sprite_add(F.strip(d).toDataURL('image/png'), d.frames, false, false, 22, 36); return d.id; }
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent; if (typeof inner !== 'function') return;
  function turf(p, k) { // grass and dirt coming up where he lands
    if (!(k < 1)) return; for (var i = 0; i < 10; i++) { var r = (i * 0.618 % 1), x = num(p.x) + (i - 4.5) * (2 + 3.6 * k), y = num(p.y) - (7 + r * 11) * 4 * k * (1 - k) + 1, z = i % 3 ? 2.6 : 3.8; root.draw_set_alpha(1 - k * k); root.draw_set_color(i % 2 ? 0x3c6a96 : i % 4 ? 0x1c3a58 : 0x50b46a); root.draw_rectangle(x, y, x + z, y + z, false); } root.draw_set_alpha(1); root.draw_set_color(16777215);
  }
  function turned(t) { var c = Math.cos(t); return Math.abs(c) < 0.28 ? (c < 0 ? -0.28 : 0.28) : c; } // never thinner than a sliver
  object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    if (!acting.length) return inner.apply(this, arguments); var t = now(), a; acting = acting.filter(function (q) { return t - q.at < q.ms || (POSES[q.kind] || {}).stay && num(q.p.gmlanim) === 4 && q.play === play(); }); // once down he lies the way he landed
    a = acting.filter(function (q) { return q.p === p; })[0]; if (!a) return inner.apply(this, arguments); var k = (t - a.at) / a.ms, sx = p.image_xscale, z = p.gmlz, was = p.sprite_index, at = p.image_index, d = POSES[a.kind], wide = a.f ? Math.abs(sx) * a.f : sx;
    try {
      if (a.kind === 'spin') p.image_xscale = sx * turned(ease(k) * PI * 2); else if (d && sprite(d) >= 0) { p.image_xscale = wide; p.sprite_index = d.id; p.image_index = Math.min(d.frames - 1, Math.floor(k * d.frames)); if (d.turns) p.image_xscale = wide * turned(Math.min(1, k / d.turns) * PI * 4); }
      if (d && d.away && a.d) p.image_xscale = Math.abs(sx) * a.d;
      if (a.kind === 'drag' && a.d) p.image_xscale = Math.abs(sx) * a.d; // hanging on behind him
      if (a.kind === 'hurdle') p.gmlz = num(z) + 23 * Math.sin(Math.min(1, k) * PI); var out = inner.apply(this, arguments); if (d && d.land && k > d.land) turf(p, (k - d.land) * a.ms / 380); return out;
    } finally { p.image_xscale = sx; p.gmlz = z; p.sprite_index = was; p.image_index = at; }
  };
  R.modifiers('match.step').add(ID + 'Art', function (v, c) { if (c && num(c.gmlstate) === 2) for (var k in POSES) if (POSES[k].id == null) { sprite(POSES[k]); break; } return v; }); // one a step, so nothing stutters
})(typeof window !== 'undefined' ? window : globalThis);
