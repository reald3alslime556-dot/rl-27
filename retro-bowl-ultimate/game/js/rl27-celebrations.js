/*
 * RL 27 touchdown dances: what the scorer does once he has spiked the ball.
 *
 * Every dance is a small jointed figure (DANCES below) drawn in the same flat
 * key colours as the game's own player art, so the game's shader gives it the
 * right uniform, skin and shoes. While a dance runs, the scorer's sprite is
 * swapped only for the moment he is drawn; position, state, score and replay
 * data are never touched. Teammates who are standing around cheer.
 *
 * TO ADD A DANCE: add an entry to DANCES. pose(t) gets 0..1 through one loop
 * and returns joints in pixels; (0,0) is the ground under him, up is negative.
 *
 * Layers obj_player's draw event. Load after helmet-overlay. Offline only.
 * Choose one with RL27Celebrations.choose('griddy'); '' means surprise me.
 */
(function (root) {
  'use strict';
  if (!root || root.RL27Celebrations) return;
  var SIZE = 44, OX = 22, OY = 37, PICK = 'rl27-celebration';
  var sin = Math.sin, cos = Math.cos, PI2 = Math.PI * 2;
  function wave(t, n) { return sin(t * PI2 * (n || 1)); }
  function mix(a, b, k) { return a + (b - a) * k; }
  function ease(k) { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); }
  // h head, s shoulders, p hips, [elbow, hand] and [knee, foot] for each limb; b marks the far side.
  function stand(x) {
    return Object.assign({h: [1, -14], s: [0, -11], p: [0, -7], a: [-3, -9, -3, -6], ab: [3, -9, 4, -6], l: [-1.5, -4, -2, -1], lb: [1.5, -4, 2, -1], turn: 0, y: 0, x: 0}, x);
  }

  var DANCES = {
    griddy: {name: 'THE GRIDDY', ms: 950, frames: 20, pose: function (t) {
      // Heel out, heel out, both arms swinging together, then the goggles.
      var k = wave(t, 2), bob = Math.abs(wave(t, 2)), one = Math.max(0, k), two = Math.max(0, -k), g = ease((t - 0.8) * 9) * ease((1 - t) * 12);
      var swing = wave(t, 2);
      return stand({y: -bob * 1.2, x: wave(t) * 2, h: [1, -14 + bob * 0.5],
        a: [mix(-3 + swing * 2, -4, g), mix(-9, -11, g), mix(-3 + swing * 5, 0, g), mix(-6.5, -14, g)],
        ab: [mix(3 + swing * 2, 5, g), mix(-9, -11, g), mix(3 + swing * 4, 3, g), mix(-6.5, -14, g)],
        l: [mix(-1.5, 2, one), -4, mix(-2, 5, one), mix(-1, -2, one)], lb: [mix(1.5, -2, two), -4, mix(2, -5, two), mix(-1, -2, two)]});
    }},
    backflip: {name: 'BACKFLIP', ms: 1500, frames: 30, pose: function (t) {
      // Crouch, up and all the way over, land, arms up.
      var c = ease(t / 0.16) * (1 - ease((t - 0.16) / 0.08)), air = Math.max(0, Math.min(1, (t - 0.2) / 0.42)), up = sin(air * Math.PI);
      var land = ease((t - 0.6) / 0.06) * (1 - ease((t - 0.7) / 0.1)), show = ease((t - 0.74) / 0.1) * (1 - ease((t - 0.94) / 0.06)), low = Math.max(c, land), tuck = up;
      return stand({y: -up * 13 + low * 3, turn: -PI2 * ease(air), h: [1, -14], p: [0, -7],
        a: [mix(-3, -4, show), mix(-9, -13, Math.max(show, tuck)), mix(mix(-3, -5, show), 3, tuck), mix(mix(-6, -17, show), -5, tuck)],
        ab: [4, mix(-9, -13, Math.max(show, tuck)), mix(mix(4, 6, show), 4, tuck), mix(mix(-6, -17, show), -5, tuck)],
        l: [mix(-1.5, -3 + tuck * 5, Math.max(low, tuck)), mix(-4, -5, tuck), mix(-2, 1, tuck), -1 - low * 3 - tuck],
        lb: [mix(1.5, 4, Math.max(low, tuck)), mix(-4, -5, tuck), mix(2, 3, tuck), -1 - low * 3 - tuck]});
    }},
    moonwalk: {name: 'MOONWALK', ms: 1100, frames: 22, pose: function (t) {
      // One foot flat and sliding back while the other heel comes up.
      var k = cos(t * PI2), up1 = Math.max(0, wave(t)), up2 = Math.max(0, -wave(t));
      return stand({x: -wave(t * 0.5) * 6 + 3, h: [2, -13.5], s: [0.6, -11],
        a: [-3, -9, -3.5 + k * 1.5, -6], ab: [4, -11, 3, -15],
        l: [k * 1.6 + up1 * 1.5, -4, k * 3.6, -1 - up1 * 1.2], lb: [-k * 1.6 + up2 * 1.5, -4, -k * 3.6, -1 - up2 * 1.2]});
    }},
    wings: {name: 'FLAP THE WINGS', ms: 700, frames: 16, pose: function (t) {
      var k = wave(t), bob = (1 + k) / 2;
      return stand({y: 0, x: wave(t) * 0, h: [1 + k * 0.8, -14 + bob], s: [0, -11 + bob], p: [0, -7 + bob],
        a: [-4, -11 - k * 2, -7, -10 - k * 5], ab: [4, -11 - k * 2, 7.5, -10 - k * 5],
        l: [-2 - bob, -4, -2.5, -1], lb: [2 + bob, -4, 2.5, -1]});
    }},
    night: {name: 'NIGHT NIGHT', ms: 1900, frames: 28, pose: function (t) {
      // Hands together by the cheek, head resting on them, a slow sway.
      var k = wave(t), g = ease(t / 0.12) * ease((1 - t) / 0.1);
      return stand({x: k * 0.8 * g, h: [mix(1, 2, g), mix(-14, -13.4, g)],
        a: [mix(-3, -2, g), mix(-9, -8, g), mix(-3, 3.5, g), mix(-6, -10.5, g)], ab: [mix(3, 5, g), mix(-9, -8, g), mix(4, 5, g), mix(-6, -11, g)],
        l: [-1.5, -4, -2, -1], lb: [1.5, -4, 2, -1]});
    }},
    salute: {name: 'SALUTE', ms: 1700, frames: 26, pose: function (t) {
      var g = ease(t / 0.16) * (1 - ease((t - 0.72) / 0.1));
      return stand({h: [1, -14 - g * 0.4], s: [0, -11.2],
        a: [-2.6, -9, -2.6, -6], ab: [mix(3, 6, g), mix(-9, -11.5, g), mix(3, 3.5, g), mix(-6, -15, g)],
        l: [-0.8, -4, -1, -1], lb: [0.9, -4, 1.4, -1]});
    }},
    flex: {name: 'FLEX', ms: 1300, frames: 24, pose: function (t) {
      // Double biceps, squeeze, turn it down low, back up.
      var up = ease(t / 0.14) * (1 - ease((t - 0.5) / 0.12)) + ease((t - 0.88) / 0.12) * 0, sq = Math.abs(wave(t, 3)) * 0.8;
      return stand({y: 0, h: [1, -14 + (1 - up) * 0.8], s: [0, -11 + (1 - up) * 0.8],
        a: [-4.5, mix(-8, -11, up), mix(-1, -4.5 + sq, up), mix(-6, -15 + sq, up)], ab: [5, mix(-8, -11, up), mix(2, 5.5 - sq, up), mix(-6, -15 + sq, up)],
        l: [-2, -4, -3, -1], lb: [2, -4, 3, -1]});
    }},
    worm: {name: 'THE WORM', ms: 900, frames: 20, pose: function (t) {
      // Flat on the ground, a wave running from chest to toes.
      function lift(k) { return Math.max(0, wave(t - k)) * 4; }
      return {x: 0, y: 0, turn: 0, flat: true, h: [9, -4 - lift(0)], s: [5, -3 - lift(0.12)], p: [0, -3 - lift(0.3)],
        a: [6, -2 - lift(0.12) * 0.5, 7.5, -1], ab: [4, -2 - lift(0.12) * 0.5, 5, -1],
        l: [-4.5, -2.6 - lift(0.45), -9, -2 - lift(0.6)], lb: [-4, -2 - lift(0.45), -8.5, -1.2 - lift(0.6)]};
    }},
    shuffle: {name: 'THE SHUFFLE', ms: 1500, frames: 30, pose: function (t) {
      // Two hops to the right, two to the left, a hand out to that side.
      var side = Math.max(-1, Math.min(1, sin(t * PI2) * 2.2)), hop = Math.abs(sin(t * PI2 * 2));
      return stand({x: side * 3, y: -hop * 2, h: [1 + side, -14],
        a: [mix(-3, -5, side < 0 ? -side : 0), -10, mix(-2, -8, side < 0 ? -side : 0), mix(-7, -11, side < 0 ? -side : 0)],
        ab: [mix(3, 5, side > 0 ? side : 0), -10, mix(2, 8, side > 0 ? side : 0), mix(-7, -11, side > 0 ? side : 0)],
        l: [-1.5 - Math.max(0, -side) * 2, -4, -2 - Math.max(0, -side) * 3, -1], lb: [1.5 + Math.max(0, side) * 2, -4, 2 + Math.max(0, side) * 3, -1]});
    }},
    row: {name: 'ROW THE BOAT', ms: 1200, frames: 24, pose: function (t) {
      // Sat down, legs out, a long pull.
      var k = (1 - cos(t * PI2)) / 2, lean = mix(2.5, -3, k);
      return {x: 0, y: 0, turn: 0, h: [lean + 1, -10], s: [lean * 0.8, -7.5], p: [0, -2.5],
        a: [mix(4, -3.5, k), mix(-6, -5.5, k), mix(7.5, 0, k), mix(-6, -6, k)], ab: [mix(5, -2, k), -7, mix(8, 1, k), mix(-6.5, -6.5, k)],
        l: [mix(3.5, 4.5, k), mix(-5, -3.4, k), 8, -1], lb: [mix(4, 5, k), mix(-5.4, -3.8, k), 8.6, -1.4]};
    }}
  };
  var CHEER = {name: '', ms: 620, frames: 14, pose: function (t) {
    var k = Math.abs(wave(t, 0.5)), w = wave(t);
    return stand({y: -k * 4, h: [1, -14], a: [-4, -12.5, -5 + w * 0.8, -16.5], ab: [5, -12.5, 6 + w * 0.8, -16.5], l: [-1.7, -4, -2, -1 - k * 0.6], lb: [1.7, -4, 2.2, -1 - k * 0.6]});
  }};

  // ---- The figure ------------------------------------------------------------------
  // The key colours the game's player shader recolours.
  var INK = {helmet: 0xff0000, crest: 0x800000, skin: 0x0000ff, mask: 0x9e9e9e, shirt: 0x8080ff, sleeve: 0x808080,
    pants: 0xff00ff, stripe: 0x000080, sock: 0x00ff00, shoe: 0xffff00};
  var HEAD = ['.###.', '#c###', '##ss.', '##ms.', '.#smm'], HEADS = {'#': 'helmet', c: 'crest', s: 'skin', m: 'mask'};
  // One frame as SIZE x SIZE colours, 0 for empty. Plain numbers, so node can test it.
  function draw(q) {
    var px = new Int32Array(SIZE * SIZE).fill(-1), dx = q.x || 0, dy = q.y || 0;
    function put(x, y, ink) { x = Math.round(x + dx) + OX; y = Math.round(y + dy) + OY; if (x >= 0 && y >= 0 && x < SIZE && y < SIZE) px[y * SIZE + x] = INK[ink]; }
    function blob(x, y, ink, w, h) { for (var i = 0; i < w; i++) for (var j = 0; j < h; j++) put(x + i - (w - 1) / 2, y + j - (h - 1) / 2, ink); }
    function line(x0, y0, x1, y1, ink, w) { var n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2)); for (var i = 0; i <= n; i++) blob(mix(x0, x1, i / n), mix(y0, y1, i / n), ink, w, w); }
    function arm(a, from, far) { line(from[0], from[1], a[0], a[1], far ? 'sleeve' : 'shirt', 2); line(a[0], a[1], a[2], a[3], 'skin', 2); }
    function leg(l, from, far) {
      line(from[0], from[1], l[0], l[1], far ? 'stripe' : 'pants', 2.4);
      line(l[0], l[1], l[2], l[3], 'sock', 2);
      if (q.flat) blob(l[2] - 1, l[3], 'shoe', 2, 2); else { blob(l[2] + 0.5, l[3] + 0.6, 'shoe', 3, 1); }
    }
    var s = q.s, p = q.p;
    arm(q.ab, [s[0] + 1.5, s[1] + 0.6], true);
    leg(q.lb, [p[0] + 1, p[1] + 0.6], true); leg(q.l, [p[0] - 1, p[1] + 0.6], false);
    line(p[0], p[1], s[0], s[1] + 0.6, 'shirt', 4); blob(p[0], p[1] + 0.8, 'pants', 4, 1);
    HEAD.forEach(function (row, y) { row.split('').forEach(function (c, x) { if (HEADS[c]) put(q.h[0] + x - 2, q.h[1] + y - 2, HEADS[c]); }); });
    arm(q.a, [s[0] - 1.5, s[1] + 0.6], false);
    if (!q.turn) return px;
    // Turned about his middle by looking each pixel up, so no new colours appear.
    var out = new Int32Array(SIZE * SIZE).fill(-1), cx = OX + dx, cy = OY + dy - 8, c = cos(-q.turn), n = sin(-q.turn);
    for (var y = 0; y < SIZE; y++) for (var x = 0; x < SIZE; x++) {
      var u = Math.round(cx + (x - cx) * c - (y - cy) * n), v = Math.round(cy + (x - cx) * n + (y - cy) * c);
      if (u >= 0 && v >= 0 && u < SIZE && v < SIZE) out[y * SIZE + x] = px[v * SIZE + u];
    }
    return out;
  }
  function strip(dance) {
    var c = root.document.createElement('canvas'); c.width = SIZE * dance.frames; c.height = SIZE;
    var g = c.getContext('2d'), image = g.createImageData(c.width, SIZE);
    for (var f = 0; f < dance.frames; f++) draw(dance.pose(f / dance.frames)).forEach(function (ink, i) {
      if (ink < 0) return;
      var k = ((Math.floor(i / SIZE) * dance.frames * SIZE) + f * SIZE + i % SIZE) * 4;
      image.data[k] = ink >> 16; image.data[k + 1] = ink >> 8 & 255; image.data[k + 2] = ink & 255; image.data[k + 3] = 255;
    });
    g.putImageData(image, 0, 0);
    return c;
  }

  // ---- In the game --------------------------------------------------------------------
  var names = Object.keys(DANCES), recent = [], show = null, choice = '';
  try { choice = root.localStorage.getItem(PICK) || ''; } catch (_) {}
  var api = root.RL27Celebrations = {enabled: true, DANCES: DANCES, CHEER: CHEER, SIZE: SIZE, draw: draw, strip: strip, names: names, last: '',
    choose: function (id) { choice = DANCES[id] ? id : ''; try { root.localStorage.setItem(PICK, choice); } catch (_) {} return choice; },
    get choice() { return choice; }, get active() { return show; }};
  var R = root.RBC27;
  if (!R || !root.JSON_game) return;
  var ID = 'rl27Celebrations';
  R.feature({id: ID, area: 'gameday', name: 'RL 27 touchdown dances', default: true, online: 'off'});

  function sprite(d) {
    if (d.id == null) d.id = root.sprite_add(strip(d).toDataURL('image/png'), d.frames, false, false, OX, OY - 1);
    return d.id;
  }
  function next(mine) {
    if (mine && choice) return choice;
    var pool = names.filter(function (n) { return recent.indexOf(n) < 0; });
    var id = pool[Math.floor(Math.random() * pool.length)];
    recent.push(id); if (recent.length > 5) recent.shift();
    return id;
  }
  // The first dance starts right after the spike, so its art must already be there.
  function prepare() { if (prepare.done) return; prepare.done = true; sprite(CHEER); names.forEach(function (n) { sprite(DANCES[n]); }); }

  function step(c) {
    var b = root.RBDefense && root.RBDefense.ball && root.RBDefense.ball();
    if (!api.enabled || !R.on(ID) || !c || !b || root.RL27Commentary && root.RL27Commentary.practice(c)) { show = null; return; }
    if (root.RL27OT7Pit && root.RL27OT7Pit.on()) { if (Number(c.gmlstate) === 2) prepare(); show = null; return; } // OT7 has a foam pit
    if (Number(c.gmlstate) === 2) prepare();
    if (Number(c.gmlstate) === 10) return; // paused
    if (Number(c.gmlstate) !== 2 || Number(b.gmlstate) !== 6) { show = null; return; }
    if (show) return;
    var man = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0];
    if (!man) return;
    var side = man.gmloffense ? Number(c.gmlpossession) : 1 - Number(c.gmlpossession);
    show = {man: man, start: 0, seen: root.performance.now(), id: next(side === Number(c.gmlhuman_team)), clock: 0, last: 0};
    api.last = show.id;
    if (side === Number(c.gmlhuman_team)) offer(show);
  }
  // Your score, your dance: every one of them on a button. Keys 1 to 0 work too.
  var menu = null;
  function shut() { if (menu) { menu.remove(); menu = null; } }
  function pick(id) { if (!show || !DANCES[id]) return false; show.id = id; if (show.start) show.start = root.performance.now(); api.last = id; shut(); return true; }
  api.pick = pick;
  function offer(mine) {
    shut(); var doc = root.document, r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222); menu = doc.createElement('div'); menu.id = 'rl27-dances'; menu.setAttribute('aria-label', 'Pick a celebration');
    menu.style.cssText = 'position:fixed;z-index:2147483646;display:grid;grid-template-columns:repeat(5,1fr);gap:' + 3 * u + 'px;width:' + 400 * u + 'px;left:' + (r.left + r.width / 2 - 200 * u) + 'px;top:' + (r.top + 6 * u) + 'px';
    names.forEach(function (n, i) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = DANCES[n].name.replace(/^(THE|FLAP THE) /, ''); b.setAttribute('data-dance', n);
      b.style.cssText = 'height:' + 21 * u + 'px;padding:0;border:' + Math.max(1, u) + 'px solid #fff;background:rgba(14,18,44,.82);color:#ffe08a;font:bold ' + 6.6 * u + 'px RBUBoot,RBCOperator8,monospace;cursor:pointer;touch-action:manipulation';
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'pointerdown') { e.preventDefault(); pick(n); } }); }); b.addEventListener('click', function (e) { e.stopPropagation(); pick(n); });
      menu.appendChild(b);
    });
    doc.body.appendChild(menu); (function watch() { if (!menu) return; if (show !== mine) return shut(); root.setTimeout(watch, 120); })();
  }
  root.addEventListener('keydown', function (e) { var n = /^Digit(\d)$/.exec(e.code); if (!menu || !n) return; if (pick(names[(Number(n[1]) + 9) % 10])) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  function frameOf(d, ms) { return Math.floor(ms / d.ms * d.frames) % d.frames; }
  function still(p) { return Math.hypot(Number(p.hspeed) || 0, Number(p.vspeed) || 0) < 0.6; }
  // Which picture stands in for this player right now?
  function standIn(p) {
    if (!show) return null;
    var now = root.performance.now(), anim = Number(p.gmlanim);
    if (p === show.man) {
      // 16 is the wind-up and spike; he is free once it ends.
      if (anim === 16 || anim === 17) show.spiked = true;
      if (!show.start) {
        if (anim > 2 || !still(p) || !(show.spiked || now - show.seen > 1500)) return null;
        show.start = now;
      }
      return {d: DANCES[show.id], ms: now - show.start};
    }
    if (!show.start || !!p.gmloffense !== !!show.man.gmloffense || anim > 2 || p.gmldead || !still(p)) return null;
    return {d: CHEER, ms: now - show.start + (Number(p.y) * 37 + Number(p.x) * 11) % 620};
  }
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent;
  if (typeof inner !== 'function') { console.warn('[RL27] dances: player drawing not found'); return; }
  object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p, other) {
    var s = null;
    try { s = standIn(p); } catch (e) { console.warn('[RL27] dance', e); show = null; }
    if (!s || !(sprite(s.d) >= 0)) return inner.apply(this, arguments);
    var was = p.sprite_index, at = p.image_index;
    p.sprite_index = s.d.id; p.image_index = frameOf(s.d, s.ms);
    try { return inner.apply(this, arguments); } finally { p.sprite_index = was; p.image_index = at; }
  };
  R.modifiers('match.step').add(ID, function (_, c) { try { step(c); } catch (e) { console.warn('[RL27] dance step', e); show = null; } });
})(typeof window !== 'undefined' ? window : globalThis);
