/*
 * RL 27 hit stick, big hits and helmets.
 *
 * HIT STICK (you, on defense): the HIT button above SWITCH, F or K on a
 * keyboard, a flick of the right stick or R1 on a gamepad. Your defender
 * throws his shoulder: land it and the runner is down with a good chance of a
 * fumble; miss and your man is on the ground.
 * BIG HITS: any tackle in the game can turn into one, both teams.
 * HELMETS: a big hit can knock the runner's helmet off. It bounces away in his
 * team's colours and he lies there bareheaded until the next play.
 *
 * Offline only. Nothing is written to a player beyond the tackle and fumble
 * the game itself counts. Odds: rl27-hits-core.js. Star hitters:
 * RL27XFactor.hitter(p). Contact comes from tackling.js (onContact); layers
 * obj_player's draw event. Off: RL27Hits.enabled = false in the console.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27HitsCore, D = root.RBDefense, DC = root.RBC27DefenseControls, ID = 'rl27Hits';
  if (!R || !K || !D || !DC || !DC.lib || !root.RBC27Tackling || !root.JSON_game || root.RL27Hits) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 hit stick and helmets', default: true, online: 'off'});
  var lib = DC.lib, api = root.RL27Hits = {enabled: true, log: [], hit: function () { return press(null); }}, rnd = Math.random;
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function live() { return api.enabled && R.on(ID) && !R.online(); }
  function now() { return root.performance.now(); }
  function attr(p, k) { var m = p && p.gmlpmap; return m != null && m !== -4 && root.ds_exists(m, 1) ? num(root.ds_map_find_value(m, k)) || 6 : 6; }
  function star(p) { var x = root.RL27XFactor; try { return x && x.hitter ? x.hitter(p) : 0; } catch (_) { return 0; } }
  function hitter(p) { return {power: (attr(p, 'strength') + attr(p, 'skill')) / 2, star: star(p)}; }
  function target(t) { return {tough: (attr(t, 'strength') + attr(t, 'stamina')) / 2, arms: num(t.gmlstiff_arm)}; }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object' && id.gmlanim != null) return id; try { return (root.GetWithArray(id) || [])[0] || null; } catch (_) { return null; } }
  function holder(b) { return b && !b.gmlis_dead ? one(b.gmlholder) : null; }

  // ---- What a big hit looks like -----------------------------------------------------------
  var bangs = [], helmets = [];
  function shake() {
    var c = root.document.getElementById('canvas'); if (!c || !c.animate) return;
    try { c.animate([{translate: '0 0'}, {translate: '-5px 3px'}, {translate: '5px -3px'}, {translate: '-3px -2px'}, {translate: '2px 2px'}, {translate: '0 0'}], {duration: 260}); } catch (_) {}
  }
  function word(p, text, ink) {
    root.gml_Script_s_fieldtxt(p, p, text);
    var list = root.GetWithArray(root.YYASSET_REF(0x72)) || [];
    Object.keys(list).forEach(function (k) { if (list[k] && list[k].gmltxt === text) list[k].gmlcolour = ink; });
  }
  function hex(c) { // the shader's [blue, green, red], 0..1, or a GameMaker number (also BGR)
    if (Array.isArray(c)) return [c[2], c[1], c[0]].map(function (v) { return Math.round(num(v) * 255); });
    c = num(c); return [c & 255, c >> 8 & 255, c >> 16 & 255];
  }
  // 9 x 8 pixels, eight turns: shell, stripe, face mask.
  var SHELL = ['..####...', '.######..', '##cc####.', '#cccc###.', '########m', '#####..mm', '.####.mm.', '..###mm..'], shells = {};
  function shell(p) {
    var a = hex(p.gmlhelmet), b = hex(p.gmllogo), key = a.join() + '|' + b.join();
    if (shells[key] != null) return shells[key];
    var N = 14, cv = root.document.createElement('canvas'); cv.width = N * 8; cv.height = N;
    var g = cv.getContext('2d'), ink = {'#': 'rgb(' + a + ')', c: 'rgb(' + b + ')', m: '#9e9e9e'};
    for (var f = 0; f < 8; f++) for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var r = f * Math.PI / 4, u = x - 6.5, v = y - 6.5, sx = Math.round(u * Math.cos(r) + v * Math.sin(r) + 4), sy = Math.round(-u * Math.sin(r) + v * Math.cos(r) + 3.5), q = SHELL[sy] && SHELL[sy][sx];
      if (q && q !== '.') { g.fillStyle = ink[q]; g.fillRect(f * N + x, y, 1, 1); }
    }
    return shells[key] = root.sprite_add(cv.toDataURL('image/png'), 8, false, false, 7, 7);
  }
  function pop(t, vx, vy) {
    var dir = Math.hypot(vx, vy) || 1;
    t.rl27Bare = true;
    helmets.push({p: t, sprite: shell(t), x: num(t.x), y: num(t.y), z: 15, vx: vx / dir * (1.3 + rnd() * 0.9), vy: vy / dir * 0.8 + (rnd() - 0.5) * 1.3, vz: 2.3 + rnd() * 1.1, turn: rnd() * 8, spin: (rnd() < 0.5 ? -1 : 1) * (0.35 + rnd() * 0.25), at: now(), play: play()});
    api.log.push('helmet');
  }
  function play() { var c = R.controller(); return c ? c.gmlplaystart_time : 0; }
  // Everything around a big hit but the tackle itself.
  function boom(p, t, vx, vy, mine, chances) {
    var c = R.controller(), b = lib.currentBall();
    bangs.push({p: t, x: (num(p.x) + num(t.x)) / 2, y: (num(p.y) + num(t.y)) / 2 - 9, at: now()});
    word(p, mine ? 'HIT STICK!' : 'BIG HIT!', mine ? 0x30b8ff : 0xffffff);
    try { root.global.gmlsnd_tackle_time = 0; root.gml_Script_s_sound_tackle(p, t); } catch (_) {}
    shake(); api.log.push(mine ? 'stick' : 'big');
    if (rnd() < chances.helmet && !t.rl27Bare) pop(t, vx, vy);
    // The game's own fumble, under the game's own limits: a live runner, not on a kickoff or at the goal line.
    if (b && num(b.gmlstate) === 5 && one(b.gmlholder) === t && t.gmloffense && num(t.gmlposition) !== 1 && t.x > 400 && t.x < 2200 && !num(c.gmlkicking) && !num(b.gmlfumble_time) && rnd() < chances.fumble) {
      root.gml_Script_s_drop_ball(t, p, true); api.log.push('fumble');
    }
    if (root.RL27XFactor && root.RL27XFactor.hit) root.RL27XFactor.hit(p);
  }

  // ---- Your hit stick --------------------------------------------------------------------------
  var charge = null, last = 0;
  function prey(b) { // the runner, or a quarterback still holding the ball
    var t = holder(b), s = b ? num(b.gmlstate) : -1;
    return t && t.gmloffense && !t.gmldead && (s === 5 || s === 2) && num(t.gmlanim) !== 4 ? t : null;
  }
  function ready() {
    var c = R.controller(), p = D.selected;
    return !!(live() && c && lib.liveDefense(c) && p && !p.gmldead && !p.gmloffense && [4, 5, 8, 10].indexOf(num(p.gmlanim)) < 0);
  }
  function press(aim) {
    if (!ready() || charge || now() - last < K.K.cooldown) return false;
    var c = R.controller(), p = D.selected, t = prey(lib.currentBall());
    if (!t) return false;
    var vx = aim ? aim.x : num(p.hspeed), vy = aim ? aim.y : num(p.vspeed), v = Math.hypot(vx, vy), tx = num(t.x) + num(t.hspeed) * 5 - num(p.x), ty = num(t.y) + num(t.vspeed) * 5 - num(p.y), d = Math.hypot(tx, ty) || 1;
    // Standing still or roughly facing him: go at him. Facing away: you go where you were going.
    if (v < 0.25 || d < 90 && (vx * tx + vy * ty) / (v * d) > 0.5) { vx = tx / d; vy = ty / d; } else { vx /= v; vy /= v; }
    var pace = Math.max(1.2, num(D.controlledSpeedCap(c)) || 1.6) * K.K.pace;
    if (p.gmltackling && p.gmltackling !== -4) { var held = one(p.gmltackling); if (held && held !== t) { held.gmltackling = -4; root.gml_Script_s_set_anim(held, p, 2); } if (held !== t) p.gmltackling = -4; }
    root.gml_Script_s_set_anim(p, c, 2);
    last = now(); charge = {p: p, vx: vx * pace, vy: vy * pace, until: last + K.K.window, play: play()};
    p.rl27HitUntil = Date.now() + K.K.window;
    return true;
  }
  var cap = D.capControlledVelocity;
  if (typeof cap === 'function') D.capControlledVelocity = function (p) { if (p && p.rl27HitUntil && Date.now() < p.rl27HitUntil) return; return cap.apply(this, arguments); };
  function credit(p) {
    var m = p.gmlpmap; if (p.gmldone_tackle || m == null || m === -4) return;
    root.ds_map_set(m, 'stat_tackles', num(root.ds_map_find_value(m, 'stat_tackles')) + 1); p.gmldone_tackle = true;
  }
  function land(t) {
    var p = charge.p, a = hitter(p), q = target(t), vx = charge.vx, vy = charge.vy, c = R.controller();
    charge = null; p.rl27HitUntil = 0; p.gmltackling = -4; t.gmltackling = -4;
    if (rnd() < K.stiffed(a, q)) { // he saw you coming
      t.gmlstiff_arm = Math.max(0, num(t.gmlstiff_arm) - 1);
      root.gml_Script_s_set_anim(p, t, 4); root.gml_Script_s_set_anim(t, p, 9); word(t, 'STIFF ARM', 0xffffff); api.log.push('stiffed'); return;
    }
    settling = true;
    try { t.gmljdir = root.point_direction(0, 0, vx, vy); root.gml_Script_s_set_anim(t, p, 4); } finally { settling = false; }
    t.hspeed = vx * 0.95; t.vspeed = vy * 0.95; p.hspeed = vx * 0.3; p.vspeed = vy * 0.3;
    if (t.gmlmy_route != null) try { if (root.path_exists(t.gmlmy_route)) root.path_delete(t.gmlmy_route); } catch (_) {}
    credit(p);
    boom(p, t, vx, vy, true, {fumble: K.fumble(a, q), helmet: K.helmet(a, q)});
  }
  function step(c) {
    if (helmets.length || bangs.length) tidy();
    pad();
    if (!charge) return;
    var p = charge.p, t = prey(lib.currentBall());
    if (!live() || charge.play !== play() || p.gmldead || num(c.gmlstate) !== 2) { p.rl27HitUntil = 0; charge = null; return; }
    if (t && Math.hypot(num(t.x) - num(p.x), num(t.y) - num(p.y)) < K.K.reach) return land(t);
    if (now() > charge.until) { // nothing there: he is on his face
      charge = null; p.rl27HitUntil = 0; root.gml_Script_s_set_anim(p, c, 5); p.hspeed *= 0.5; p.vspeed *= 0.5; api.log.push('miss'); return;
    }
    if (t) { // a little homing, so a juke still beats you
      var tx = num(t.x) - num(p.x), ty = num(t.y) - num(p.y), d = Math.hypot(tx, ty) || 1, v = Math.hypot(charge.vx, charge.vy);
      if (d < 80 && (charge.vx * tx + charge.vy * ty) > 0) { charge.vx += tx / d * v * 0.07; charge.vy += ty / d * v * 0.07; var w = Math.hypot(charge.vx, charge.vy); charge.vx *= v / w; charge.vy *= v / w; }
    }
    p.hspeed = charge.vx; p.vspeed = charge.vy;
  }
  R.modifiers('match.step').add(ID, function (_, c) { try { if (c) step(c); } catch (e) { charge = null; console.warn('[RL27] hit', e); } });

  // ---- Everybody else's tackles -------------------------------------------------------------------
  var settling = false;
  // tackling.js calls this before each contact check, and what it returns after.
  root.RBC27Tackling.onContact(function (p) {
    if (settling || !live() || !p || num(p.gmlposition) === 1) return null;
    var b = lib.currentBall(), t = b && num(b.gmlstate) === 5 ? holder(b) : null;
    if (!t || t === p || !!t.gmloffense === !!p.gmloffense || num(t.gmlanim) === 4 || Math.abs(num(t.x) - num(p.x)) > 45) return null;
    var vx = num(p.hspeed), vy = num(p.vspeed), met = Math.hypot(vx - num(t.hspeed), vy - num(t.vspeed));
    if (p.rl27MetPlay !== play()) { p.rl27MetPlay = play(); p.rl27Met = 0; }
    p.rl27Met = met = Math.max(met, num(p.rl27Met)); // the speed they came together at, not the wrestling after
    return function () {
      if (num(t.gmlanim) !== 4) return;
      try {
        var a = hitter(p), q = target(t); p.rl27Met = 0;
        if (rnd() < K.big(a, q, met)) boom(p, t, vx || (num(t.x) - num(p.x)), vy || (num(t.y) - num(p.y)), false, {fumble: K.fumble(a, q) * 0.5, helmet: K.helmet(a, q) * 1.5});
      } catch (e) { console.warn('[RL27] big hit', e); }
    };
  });

  // ---- Buttons ------------------------------------------------------------------------------------------
  var button = null, W = 84, HGT = 40;
  function place() {
    var on = ready() && !charge && !!prey(lib.currentBall()) || !!charge;
    if (!on) { if (button) button.style.display = 'none'; return; }
    if (!button) {
      button = root.document.createElement('button'); button.id = 'rl27-hit'; button.type = 'button'; button.textContent = 'HIT'; button.setAttribute('aria-label', 'Hit stick');
      button.style.cssText = 'position:fixed;z-index:70;touch-action:none;user-select:none;-webkit-user-select:none;border:2px solid #fff;background:rgba(176,32,38,.86);color:#fff;font-family:inherit;font-weight:bold;letter-spacing:.06em;padding:0;border-radius:4px;cursor:pointer';
      ['pointerdown', 'mousedown', 'touchstart'].forEach(function (n) { button.addEventListener(n, function (e) { e.preventDefault(); e.stopPropagation(); if (n === 'pointerdown') press(null); }, {passive: false}); });
      ['pointerup', 'mouseup', 'touchend', 'click'].forEach(function (n) { button.addEventListener(n, function (e) { e.preventDefault(); e.stopPropagation(); }, {passive: false}); });
      root.document.body.appendChild(button);
      var ui = root.document.querySelector('.rbc-ui-screen'); if (ui) button.style.fontFamily = root.getComputedStyle(ui).fontFamily;
    }
    var r = root.document.getElementById('canvas').getBoundingClientRect(), k = r.width / num(root.display_get_gui_width()), s = root.RBC27Switch && root.RBC27Switch.rect(), x = s ? s[0] : lib.cornerX(), y = (s ? s[1] - 6 : lib.cornerY(HGT) + HGT - 12) - HGT;
    button.style.left = r.left + x * k + 'px'; button.style.top = r.top + y * k + 'px'; button.style.width = W * k + 'px'; button.style.height = HGT * k + 'px'; button.style.fontSize = 17 * k + 'px'; button.style.opacity = now() - last < K.K.cooldown ? '.45' : '1'; button.style.display = 'block';
  }
  DC.onFrame(function () { try { place(); } catch (_) { if (button) button.style.display = 'none'; } });
  root.addEventListener('keydown', function (e) {
    if (e.repeat || !/^Key[FK]$/.test(String(e.code || '')) || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return;
    try { if (press(null)) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {}
  }, true);
  var flicked = false;
  function pad() { // right stick, like the console games; R1 goes straight ahead
    var gp = D.gamepad && D.gamepad(); if (!gp) return;
    var x = num(root.gamepad_axis_value(gp.gmlslot, 32787)), y = num(root.gamepad_axis_value(gp.gmlslot, 32788)), m = Math.hypot(x, y);
    if (m < 0.4) flicked = false; else if (m > 0.8 && !flicked) { flicked = true; press({x: x, y: y}); }
    if (root.gamepad_button_check_pressed(gp.gmlslot, 32774)) press(null);
  }

  // ---- Drawing ---------------------------------------------------------------------------------------------
  function tidy() {
    var n = play(), t = now();
    helmets = helmets.filter(function (h) { if (h.play === n) return true; h.p.rl27Bare = false; return false; });
    bangs = bangs.filter(function (b) { return t - b.at < 260; });
    helmets.forEach(function (h) {
      if (h.z <= 0 && Math.abs(h.vz) < 0.5) { h.z = 0; h.vx *= 0.86; h.vy *= 0.86; if (Math.hypot(h.vx, h.vy) > 0.08) h.turn += h.spin * 0.6; h.x += h.vx; h.y += h.vy; return; }
      h.x += h.vx; h.y += h.vy; h.z += h.vz; h.vz -= 0.16; h.turn += h.spin;
      if (h.z < 0) { h.z = 0; h.vz = -h.vz * 0.48; h.vx *= 0.68; h.vy *= 0.68; h.spin *= 0.7; }
    });
  }
  var HAIR = [0x1a1410, 0x20304a, 0x141414, 0x2a4a78]; // BGR
  function bare(p) { // his head, where the helmet was in this very frame
    var H = root.RBC27Helmet, s = p.sprite_index, at = H && H.head && H.head(s, p.image_index); if (!at) return;
    var sx = num(p.image_xscale) || 1, sy = num(p.image_yscale) || 1, ox = num(root.sprite_get_xoffset(s)), oy = num(root.sprite_get_yoffset(s)), y0 = num(p.y) - num(p.gmlz), tone = [p.gmlcol_skin_b, p.gmlcol_skin_g, p.gmlcol_skin_r].reduce(function (c, v) { return c * 256 + Math.round(num(v) * 255); }, 0);
    var l = num(p.x) + (at.minX - ox) * sx, r = num(p.x) + (at.maxX + 1 - ox) * sx, u = y0 + (at.minY - oy) * sy, d = y0 + (at.maxY + 1 - oy) * sy, a = Math.min(l, r), b = Math.max(l, r), mid = u + (d - u) * 0.45;
    root.draw_set_alpha(1); root.draw_set_color(tone); root.draw_rectangle(a, u, b - 0.5, d - 0.5, false);
    root.draw_set_color(HAIR[num(p.gmlinum) % 4]); root.draw_rectangle(a, u, b - 0.5, mid - 0.5, false); root.draw_set_color(16777215);
  }
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent;
  if (typeof inner !== 'function') return;
  object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    var out = inner.apply(this, arguments);
    if (!helmets.length && !bangs.length) return out;
    try {
      if (p.rl27Bare) bare(p);
      helmets.forEach(function (h) {
        if (h.p !== p || !(h.sprite >= 0)) return;
        root.draw_set_alpha(0.35); root.draw_set_color(0); root.draw_ellipse(h.x - 6, h.y - 1, h.x + 6, h.y + 3, false); root.draw_set_alpha(1); root.draw_set_color(16777215);
        root.draw_sprite_ext(p, h.sprite, (Math.floor(h.turn) % 8 + 8) % 8, h.x, h.y - h.z - 4, 1.35, 1.35, 0, 16777215, 1);
      });
      bangs.forEach(function (b) {
        if (b.p !== p) return; var k = (now() - b.at) / 260;
        for (var i = 0; i < 8; i++) { var r = i * Math.PI / 4 + 0.3, a = 4 + k * 12, z = a + 6 * (1 - k); root.draw_set_color(i % 2 ? 0x30d8ff : 16777215); root.draw_line_width(b.x + Math.cos(r) * a, b.y + Math.sin(r) * a, b.x + Math.cos(r) * z, b.y + Math.sin(r) * z, 2); }
        root.draw_set_color(16777215);
      });
    } catch (e) { helmets = []; bangs = []; console.warn('[RL27] helmet', e); }
    return out;
  };
  api.state = function () { return {helmets: helmets, charge: charge, ready: ready()}; };
})(typeof window !== 'undefined' ? window : globalThis);
