/*
 * RL 27 joystick: DRAG TO RUN, drawn on the screen.
 *
 * Shows only with DRAG TO RUN (TOUCH STICK) on, and only while somebody is yours to
 * move: a ball carrier, a career receiver, a kick or punt returner, your defender. It
 * waits at the bottom left; put a thumb down anywhere and it comes to your thumb. The
 * running itself is gameplay/offense-touch and RBDefense, this draws what they read.
 * It never takes a touch. Off: RL27Joystick.enabled = false
 */
(function (root) {
  'use strict';
  // The base trails the thumb at radius r, the same way the steering does.
  function trail(b, x, y, r) { var dx = x - b.x, dy = y - b.y, d = Math.hypot(dx, dy); if (d > r) { b.x = x - dx / d * r; b.y = y - dy / d * r; } return b; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {trail: trail}; return; }
  var R = root.RBC27, D = root.RBDefense, T = root.RBC27OffenseTouch, doc = root.document; if (!R || !D || !T || !T.steering || root.RL27Joystick) return;
  var api = root.RL27Joystick = {enabled: true, get shown() { return shown; }, get base() { return base; }, get thumb() { return thumb; }};
  var S = 48, K = 22, box = null, knob = null, shown = false, thumb = null, base = null, touch = !!(root.matchMedia && root.matchMedia('(pointer: coarse)').matches);
  function art(n, paint) { var c = doc.createElement('canvas'); c.width = c.height = n; paint(c.getContext('2d')); c.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none'; return c; }
  // A disc drawn pixel by pixel: rings are [radius, colour] from the outside in.
  function disc(g, n, rings) { for (var y = 0; y < n; y++) for (var x = 0; x < n; x++) { var d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5), c = null; rings.forEach(function (r) { if (d <= r[0]) c = r[1]; }); if (c) { g.fillStyle = c; g.fillRect(x, y, 1, 1); } } }
  function make() {
    box = doc.createElement('div'); box.id = 'rl27-joystick'; box.setAttribute('aria-hidden', 'true'); box.style.cssText = 'position:fixed;left:0;top:0;z-index:60;pointer-events:none;display:none;will-change:transform';
    box.appendChild(art(S, function (g) {
      disc(g, S, [[23.5, '#0A1420'], [22.5, '#E8EEF6'], [20.5, '#0A1420'], [19.5, '#22344C']]);
      g.fillStyle = '#E8EEF6'; for (var i = 0; i < 4; i++) { [[23 - i, 7 + i, 2 + i * 2, 1], [23 - i, 40 - i, 2 + i * 2, 1], [7 + i, 23 - i, 1, 2 + i * 2], [40 - i, 23 - i, 1, 2 + i * 2]].forEach(function (r) { g.fillRect(r[0], r[1], r[2], r[3]); }); }
    }));
    knob = doc.createElement('div'); knob.style.cssText = 'position:absolute;will-change:transform'; box.appendChild(knob);
    knob.appendChild(art(K, function (g) { disc(g, K, [[10.8, '#0A1420'], [9.6, '#B9821F'], [8.4, '#FFD86B']]); g.fillStyle = '#FFF3C4'; g.fillRect(7, 5, 5, 1); g.fillRect(6, 6, 3, 1); g.fillRect(5, 7, 2, 2); }));
    doc.body.appendChild(box);
  }
  function rect() { var c = doc.getElementById('canvas'); return c && c.getBoundingClientRect(); }
  // Your defender, once the ball is snapped.
  function defending(c) { return !!(D.selected && !D.selected.gmldead && !D.waitingForSelection && D.liveSnap && D.playing && D.playing(c)); }
  function wanted() {
    var c = R.controller(); if (!api.enabled || !c || Number(c.gmlstate) !== 2 || !T.on()) return false;
    if (doc.body.classList.contains('rl27-show')) return false; var b = D.ball && D.ball(); if (!b || b.gmlis_dead) return false; return T.steering() || defending(c);
  }
  function reach(r) { var w = 960; try { w = Number(root.camera_get_view_width(root.view_get_camera(0))) || w; } catch (_) {} return T.radius * r.width / w; } // how far the steering lets the thumb get from the middle
  function draw() {
    root.requestAnimationFrame(draw); var r, size, x, y, kx = 0, ky = 0, go; try { go = wanted(); } catch (_) { go = false; }
    if (!go || !(r = rect()) || !thumb && !touch) { if (shown) { shown = false; box.style.display = 'none'; } if (!thumb) base = null; return; }
    if (!box) make(); if (!shown) { shown = true; box.style.display = 'block'; }
    size = Math.max(66, Math.min(112, r.height * 0.24)); var lim = reach(r), half = size * 0.3;
    if (thumb) { if (!base) base = {x: thumb.x, y: thumb.y}; trail(base, thumb.x, thumb.y, lim); x = base.x; y = base.y; kx = (thumb.x - x) / lim * half; ky = (thumb.y - y) / lim * half; }
    else { base = null; x = r.left + Math.max(size * 0.72, r.width * 0.09); y = r.bottom - r.height * 0.24 - size * 0.58; }
    box.style.width = box.style.height = size + 'px'; box.style.opacity = thumb ? 0.72 : 0.4; box.style.transform = 'translate(' + (x - size / 2).toFixed(1) + 'px,' + (y - size / 2).toFixed(1) + 'px)';
    var ks = size * K / S; knob.style.width = knob.style.height = ks + 'px'; knob.style.transform = 'translate(' + (size / 2 - ks / 2 + kx).toFixed(1) + 'px,' + (size / 2 - ks / 2 + ky).toFixed(1) + 'px)';
  }
  var id = null;
  function field(e) { var t = e.target; return !(t && t.closest && t.closest('button,a,input,select,textarea,[role=button]')); }
  root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; if (id !== null || !field(e)) return; id = e.pointerId; thumb = {x: e.clientX, y: e.clientY}; base = null; }, true);
  root.addEventListener('pointermove', function (e) { if (e.pointerId === id) { thumb.x = e.clientX; thumb.y = e.clientY; } }, true);
  ['pointerup', 'pointercancel'].forEach(function (k) { root.addEventListener(k, function (e) { if (e.pointerId === id) { id = null; thumb = null; } }, true); });
  root.addEventListener('blur', function () { id = null; thumb = null; });
  root.requestAnimationFrame(draw);
})(typeof window !== 'undefined' ? window : globalThis);
