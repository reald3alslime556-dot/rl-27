/*
 * RL 27 start screen: an animated night stadium behind the main menu, with a
 * "tap to start" title the first time the game opens in a tab.
 *
 * RL27Stadium(canvas) draws the scene (480x270 pixel art, scaled up). menu.js
 * owns the menu itself and calls RL27Title.mount(home). Nothing here touches
 * the game or a save, and the scene stops drawing while the menu is hidden.
 */
(function (root) {
  'use strict';
  var W = 480, H = 270, HORIZON = 128, doc = root.document;
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rand(seed) { return function () { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; }
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); }

  function Stadium(canvas) {
    canvas.width = W; canvas.height = H;
    var g = canvas.getContext('2d'), r = rand(2027), back = doc.createElement('canvas'), flashes = [], embers = [], ball = null, nextBall = 1.2;
    back.width = W; back.height = HORIZON + 4;
    paintBack(back.getContext('2d'));
    for (var i = 0; i < 46; i++) embers.push({x: r() * W, y: r() * H, v: 6 + r() * 16, s: r() < 0.25 ? 2 : 1, p: r() * 6});

    // Sky, light towers and two decks of fans. Painted once.
    function paintBack(b) {
      var sky = b.createLinearGradient(0, 0, 0, HORIZON);
      sky.addColorStop(0, '#04060f'); sky.addColorStop(0.55, '#0d1838'); sky.addColorStop(1, '#2b2a5c');
      b.fillStyle = sky; b.fillRect(0, 0, W, HORIZON + 4);
      for (var i = 0; i < 60; i++) { b.fillStyle = 'rgba(255,255,255,' + (0.15 + r() * 0.4) + ')'; b.fillRect(Math.floor(r() * W), Math.floor(r() * 52), 1, 1); }
      [[56, 30, 78], [104, 8, 46]].forEach(function (d) { // [top at the middle, dip, height]
        for (var x = 0; x < W; x += 2) {
          var k = (x - W / 2) / (W / 2), top = Math.round(d[0] - k * k * d[1]);
          b.fillStyle = '#0a0f22'; b.fillRect(x, top, 2, d[2]);
          b.fillStyle = '#1b2850'; b.fillRect(x, top, 2, 2);
          for (var y = top + 4; y < top + d[2] && y < HORIZON; y += 3) {
            if (r() < 0.16) continue;
            var c = r();
            b.fillStyle = c < 0.3 ? '#c4511d' : c < 0.42 ? '#e9d9c0' : c < 0.6 ? '#34416e' : c < 0.8 ? '#232d54' : '#171f3f';
            b.fillRect(x, y + ((x >> 1) & 1), 1, 2);
          }
        }
      });
      [44, 146, 334, 436].forEach(function (x) {
        b.fillStyle = '#141b34'; b.fillRect(x - 1, 18, 3, 60);
        b.fillStyle = '#26304f'; b.fillRect(x - 13, 8, 27, 12);
        for (var i = 0; i < 5; i++) for (var j = 0; j < 2; j++) { b.fillStyle = '#fffbe6'; b.fillRect(x - 11 + i * 5, 10 + j * 5, 3, 3); }
      });
      b.fillStyle = '#0a1020'; b.fillRect(0, HORIZON - 7, W, 11);
      b.fillStyle = '#ff7a1f'; b.fillRect(0, HORIZON - 7, W, 1);
    }

    function beams(t) {
      g.save(); g.globalCompositeOperation = 'lighter';
      [44, 146, 334, 436].forEach(function (x, i) {
        var lean = Math.sin(t * 0.32 + i * 1.7) * 70, l = g.createLinearGradient(x, 14, x + lean, 220);
        l.addColorStop(0, 'rgba(190,215,255,.30)'); l.addColorStop(1, 'rgba(190,215,255,0)');
        g.fillStyle = l; g.beginPath(); g.moveTo(x - 9, 14); g.lineTo(x + 9, 14); g.lineTo(x + lean + 62, 220); g.lineTo(x + lean - 62, 220); g.fill();
        var glow = g.createRadialGradient(x, 14, 1, x, 14, 34);
        glow.addColorStop(0, 'rgba(255,250,225,.75)'); glow.addColorStop(1, 'rgba(255,250,225,0)');
        g.fillStyle = glow; g.fillRect(x - 34, -20, 68, 68);
      });
      g.restore();
    }
    // The field runs toward you: depth z becomes a row, rows keep their stripes.
    function field(t) {
      var shift = t * 0.55;
      for (var y = HORIZON; y < H; y++) {
        var z = 26 / (y - HORIZON + 5), far = 1 - (y - HORIZON) / (H - HORIZON), at = z * 5 + shift;
        var light = Math.floor(at) % 2 === 0;
        g.fillStyle = 'rgb(' + Math.round((light ? 30 : 22) * (1 - far * 0.55)) + ',' + Math.round((light ? 104 : 86) * (1 - far * 0.5)) + ',' + Math.round((light ? 52 : 46) * (1 - far * 0.25)) + ')';
        g.fillRect(0, y, W, 1);
        var line = at - Math.floor(at), thick = Math.min(0.5, z * z * 0.32 + 0.012);
        if (line < thick) { g.fillStyle = 'rgba(255,255,255,' + (0.75 - far * 0.45) + ')'; g.fillRect(0, y, W, 1); }
        // Hash marks and the numbers' lane, on their way to the vanishing point.
        var spread = (y - HORIZON + 6) * 0.62;
        if (line < 0.5) { g.fillStyle = 'rgba(255,255,255,.35)'; var w = Math.max(1, spread * 0.035); g.fillRect(W / 2 - spread, y, w, 1); g.fillRect(W / 2 + spread, y, w, 1); }
      }
      var shade = g.createRadialGradient(W / 2, 176, 40, W / 2, 176, 280);
      shade.addColorStop(0, 'rgba(255,240,200,.10)'); shade.addColorStop(0.45, 'rgba(0,0,0,0)'); shade.addColorStop(1, 'rgba(2,4,14,.72)');
      g.fillStyle = shade; g.fillRect(0, HORIZON, W, H - HORIZON);
      // Goal posts at the far end.
      g.fillStyle = '#ffcf3f';
      g.fillRect(W / 2 - 1, HORIZON - 14, 2, 17); g.fillRect(W / 2 - 17, HORIZON - 15, 34, 2); g.fillRect(W / 2 - 17, HORIZON - 44, 2, 30); g.fillRect(W / 2 + 15, HORIZON - 44, 2, 30);
    }
    function football(x, y, size, spin, dir) {
      g.save(); g.translate(x, y); g.rotate(dir);
      g.fillStyle = '#3a1808'; g.beginPath(); g.ellipse(0, 0, size + 1, size * 0.58 + 1, 0, 0, 7); g.fill();
      g.fillStyle = '#9a4a1c'; g.beginPath(); g.ellipse(0, 0, size, size * 0.56, 0, 0, 7); g.fill();
      g.fillStyle = '#c56a2c'; g.beginPath(); g.ellipse(-size * 0.05, -size * 0.2, size * 0.72, size * 0.2, 0, 0, 7); g.fill();
      g.fillStyle = '#fff'; g.fillRect(-size * 0.74, -size * 0.34, size * 0.12, size * 0.68); g.fillRect(size * 0.62, -size * 0.34, size * 0.12, size * 0.68);
      var lace = Math.sin(spin) * size * 0.4; // laces roll over the top as it spins
      if (Math.cos(spin) > 0) { g.fillRect(-size * 0.34, lace - 0.5, size * 0.68, Math.max(1, size * 0.09)); for (var i = -2; i <= 2; i++) g.fillRect(i * size * 0.15 - 0.5, lace - size * 0.13, Math.max(1, size * 0.06), size * 0.27); }
      g.restore();
    }
    // Every few seconds a deep ball crosses the sky.
    function pass(t, dt) {
      if (!ball) { nextBall -= dt; if (nextBall <= 0) ball = {t: 0, flip: r() < 0.5}; return; }
      ball.t += dt / 2.3;
      var at = function (k) { var x = -30 + k * (W + 60); return [ball.flip ? W - x : x, 150 - Math.sin(k * Math.PI) * 104, 6 + Math.sin(k * Math.PI) * 7]; };
      for (var i = 14; i > 0; i--) { var q = at(ball.t - i * 0.011); g.fillStyle = 'rgba(255,150,50,' + (0.24 * (1 - i / 15)) + ')'; g.beginPath(); g.arc(q[0], q[1], q[2] * 0.45 * (1 - i / 18), 0, 7); g.fill(); }
      var p = at(ball.t), n = at(ball.t + 0.01);
      football(p[0], p[1], p[2], t * 17, Math.atan2(n[1] - p[1], n[0] - p[0]));
      if (ball.t >= 1.06) { ball = null; nextBall = 4 + r() * 3; }
    }
    function crowd(t) {
      if (flashes.length < 7 && r() < 0.16) flashes.push({x: r() * W, y: 48 + r() * 66, at: t});
      flashes = flashes.filter(function (f) {
        var k = (t - f.at) / 0.22;
        if (k >= 1) return false;
        var a = 1 - k; g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(f.x - 1, f.y - 1, 2, 2); g.fillRect(f.x - 3, f.y - 0.5, 6, 1); g.fillRect(f.x - 0.5, f.y - 3, 1, 6);
        return true;
      });
    }
    return function draw(t, dt) {
      g.drawImage(back, 0, 0);
      crowd(t); field(t); beams(t); pass(t, dt);
      embers.forEach(function (e) {
        e.y -= e.v * dt; if (e.y < -3) { e.y = H + 3; e.x = r() * W; }
        g.fillStyle = 'rgba(255,170,80,' + (0.25 + 0.25 * Math.sin(t * 2 + e.p)) + ')'; g.fillRect(e.x + Math.sin(t + e.p) * 5, e.y, e.s, e.s);
      });
    };
  }

  function mount(home) {
    var canvas = doc.createElement('canvas'), draw = Stadium(canvas), t = 0, last = 0, still = false;
    canvas.id = 'rl27-stadium';
    home.insertBefore(canvas, home.firstChild);
    function frame(now) {
      root.requestAnimationFrame(frame);
      if (doc.hidden || home.style.display === 'none' || home.classList.contains('rbh-show-slots') && still) { last = now; return; }
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016);
      // 60 a second is plenty, and half that is plenty on a phone.
      if (now - last < (root.matchMedia('(pointer: coarse)').matches ? 30 : 14)) return;
      last = now;
      if (calm && still) return;
      t += dt; still = true;
      draw(t, dt);
    }
    root.requestAnimationFrame(frame);
    title(home);
  }

  function title(home) {
    var seen = false;
    try { seen = root.sessionStorage.getItem('rl27-title') === '1'; } catch (_) {}
    if (seen) { home.classList.add('rl27-go'); return; }
    var el = doc.createElement('button');
    el.id = 'rl27-title'; el.type = 'button'; el.setAttribute('aria-label', 'RL 27. Tap to start');
    el.innerHTML = '<img src="icons/rl27-logo.svg" alt=""><span class="rl27-line">HIGH SCHOOL. COLLEGE. THE PROS.</span><span class="rl27-start">TAP TO START</span>';
    home.appendChild(el);
    var gone = false;
    function go(e) {
      if (gone || home.style.display === 'none' || doc.getElementById('rbu-boot')) return;
      if (e) { e.preventDefault(); e.stopPropagation(); }
      gone = true;
      try { root.sessionStorage.setItem('rl27-title', '1'); } catch (_) {}
      doc.removeEventListener('keydown', key, true);
      welcome();
      el.classList.add('rl27-out');
      home.classList.add('rl27-go');
      setTimeout(function () { el.remove(); }, 900);
    }
    function key(e) { if (e.code === 'Enter' || e.code === 'Space') go(e); }
    el.addEventListener('click', go);
    doc.addEventListener('keydown', key, true);
  }
  // The booth welcomes you, unless sound or the booth is off.
  function welcome() {
    try {
      if (root.localStorage.getItem('rl27-booth-muted') === '1') return;
      var m = root.RBC27 && root.RBC27.master();
      if (m && !(Number(root.ds_map_find_value(m.gmlmap_options, 'op_soundfx')) > 0)) return;
      var a = new root.Audio('html5game/sound/rl27/open.mp3'); a.volume = 0.85; a.play().catch(function () {});
    } catch (_) {}
  }
  root.RL27Title = {mount: mount, Stadium: Stadium, ease: ease};
})(window);
