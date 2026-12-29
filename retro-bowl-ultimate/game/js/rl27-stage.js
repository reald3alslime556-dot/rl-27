/*
 * RL 27 stage: the full-screen shows (draft night, titles, rivalry week, the
 * Hall of Fame) all play here. A show is a list of scenes; tap moves on, SKIP
 * leaves. Nothing here touches a save.
 *
 *   RL27Stage.open({label, scenes: [{draw(t), hold, auto, sound, enter, picks: [{t, go}]}], done})
 *     draw   paints one frame; t = ms since the scene began. Space is 480 x S.H.
 *     hold   ms before a tap counts. auto: ms until it moves on by itself.
 *     picks  buttons; the scene waits for one. go() may return a line.
 *   RL27Stage.wait(fn)  runs fn once the hub is quiet (no message, page or match).
 * Drawing helpers hang off the same object. Load before the shows.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, doc = root.document, W = 480;
  if (!R || root.RL27Stage) return;
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches, canvas, g, layer, show = null, faces = [], bits = [], kits = null;
  var S = root.RL27Stage = {W: W, H: 270, enabled: true, open: open, close: close, next: next, get active() { return !!show; }, get scene() { return show ? show.at : -1; }};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function span(t, at, len) { return clamp((t - at) / len, 0, 1); }
  function out(k) { return 1 - Math.pow(1 - k, 4); }
  function smooth(k) { return k * k * (3 - 2 * k); }
  function pop(k) { var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function rgb(h) { var css = typeof h === 'string' && /^rgba?\(([^)]+)\)/.exec(h); if (css) return css[1].split(',').slice(0, 3).map(Number); if (Array.isArray(h)) return h; var m = /([0-9a-f]{6})/i.exec(String(h || '')), n = m ? parseInt(m[1], 16) : 0x24407a; return [n >> 16, n >> 8 & 255, n & 255]; }
  function css(c, a) { return 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')'; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }
  function sum(c) { return c[0] + c[1] + c[2]; }
  function floor(c, alt) { c = rgb(c); if (sum(c) > 620) c = mix(rgb(alt || '#24407a'), [40, 50, 80], 0.3); return sum(c) < 90 ? mix(c, [90, 100, 130], 0.4) : c; } // white text needs a floor, black needs a shape

  // ---- Running a show -----------------------------------------------------------------------
  function open(o) {
    if (!S.enabled || show || !o || !o.scenes || !o.scenes.length) return false;
    show = {o: o, at: -1, start: 0, tick: 0}; bits = []; build(o.label || 'Show'); go(0); root.requestAnimationFrame(frame); return true;
  }
  function go(n) {
    var c; clear(); if (!show) return; if (n >= show.o.scenes.length) return close();
    show.at = n; show.start = root.performance.now(); show.asked = false; c = show.o.scenes[n]; if (c.enter) c.enter(); if (c.sound) sound(c.sound);
  }
  function next() {
    if (!show) return; var c = show.o.scenes[show.at], t = root.performance.now() - show.start;
    if (c.picks && !c.picked || t < (c.hold == null ? 500 : c.hold)) return; go(show.at + 1);
  }
  function close() {
    if (!show) return; var o = show.o; show = null; clear(); hush(); bits = []; faces.forEach(function (c) { c.remove(); }); faces = [];
    layer.style.display = 'none'; layer.remove(); doc.body.classList.remove('rl27-show'); if (o.done) try { o.done(); } catch (e) { console.warn('[RL27] show end', e); }
  }
  function clear() { var b = layer && layer.querySelector('.rl27-say'); if (b) b.remove(); }
  function ask(c) {
    show.asked = true; var px = 'min(100vw / 480,100vh / 270)', box = doc.createElement('div'); box.className = 'rl27-say';
    box.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(' + px + ' * 8);display:flex;justify-content:center;gap:calc(' + px + ' * 6)';
    c.picks.forEach(function (p) {
      var b = doc.createElement('button'), w = Math.min(150, 444 / c.picks.length); b.type = 'button'; b.textContent = p.t;
      b.style.cssText = 'width:calc(' + px + ' * ' + w + ');height:calc(' + px + ' * 34);background:' + (p.risk ? '#a8432f' : '#c9a24a') + ';color:' + (p.risk ? '#fff' : '#1b1407') + ';border:3px solid #fff;font:inherit;font-weight:bold;font-size:calc(' + px + ' * ' + Math.min(8.5, (w - 10) / Math.max(1, p.t.length) * 1.02) + ');cursor:pointer;padding:0';
      b.addEventListener('click', function (e) { e.stopPropagation(); if (!show || c.picked) return; c.picked = p; try { if (p.go) p.go(); } catch (x) { console.warn('[RL27] choice', x); } go(show.at + 1); });
      box.appendChild(b);
    });
    layer.appendChild(box);
  }
  function build(label) {
    if (!canvas) {
      canvas = doc.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; g = S.g = canvas.getContext('2d');
      layer = doc.createElement('div'); layer.id = 'rl27-stage'; layer.className = 'rbc-ui-screen'; layer.setAttribute('role', 'dialog');
      layer.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#07060d;touch-action:manipulation;cursor:pointer;--rbc-gp:min(100vw / 480,100vh / 270)'; layer.appendChild(canvas);
      var skip = doc.createElement('button'); skip.type = 'button'; skip.textContent = 'SKIP'; skip.className = 'rl27-skip';
      skip.style.cssText = 'position:absolute;right:max(10px,env(safe-area-inset-right));top:10px;padding:8px 14px;background:#0008;color:#fff;border:2px solid #fff8;font:inherit;font-size:13px;cursor:pointer;z-index:2';
      skip.addEventListener('click', function (e) { e.stopPropagation(); close(); }); layer.appendChild(skip);
      layer.addEventListener('click', next);
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) { layer.addEventListener(k, function (e) { e.stopPropagation(); }); });
      root.addEventListener('keydown', function (e) {
        if (!show) return; var on = doc.activeElement; if (/^(Space|Enter)$/.test(e.code) && on && layer.contains(on) && on.tagName === 'BUTTON') { e.stopImmediatePropagation(); return; }
        if (e.code === 'Tab') return; if (/^(Space|Enter|ArrowRight|Escape)$/.test(e.code)) { e.preventDefault(); if (!e.repeat) next(); } e.stopImmediatePropagation();
      }, true);
    }
    var ui = doc.querySelector('.rbc-ui-screen'); if (ui) layer.style.fontFamily = root.getComputedStyle(ui).fontFamily;
    layer.setAttribute('aria-label', label); layer.style.display = 'block'; doc.body.appendChild(layer);
    // During a match the scoreboard sits above everything: out of the way while a show is on.
    if (!doc.getElementById('rl27-stage-css')) { var css = doc.createElement('style'); css.id = 'rl27-stage-css'; css.textContent = 'body.rl27-show #rbc-scorebug,body.rl27-show #rl27-ot7-bug,body.rl27-show #rl27-ask{visibility:hidden!important}'; doc.head.appendChild(css); } doc.body.classList.add('rl27-show');
  }
  function frame() {
    if (!show) return;
    var r = layer.getBoundingClientRect(), k = Math.min(3, r.width / W * Math.min(2, root.devicePixelRatio || 1)), w = Math.round(W * k), h = Math.round(w * r.height / Math.max(1, r.width)), H = W * r.height / Math.max(1, r.width), pad = 0;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    if (H > 320) { pad = (H - 300) / 2; H = 300; } S.H = H;
    g.setTransform(w / W, 0, 0, w / W, 0, pad * w / W); g.globalAlpha = 1; g.fillStyle = '#07060d'; g.fillRect(0, -pad, W, H + pad * 2); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    var now = root.performance.now(), t = now - show.start, c = show.o.scenes[show.at], dt = Math.min(0.05, (now - (show.tick || now)) / 1000); show.tick = now;
    try { c.draw(t); paper(now, dt); } catch (e) { console.warn('[RL27] show', e); g.restore(); close(); return; }
    if (c.picks && !show.asked && t > (c.hold == null ? 500 : c.hold)) ask(c);
    if (!c.picks && !c.auto && t > (c.hold || 500) + 900) fade(0.55 + Math.sin(now / 350) * 0.3, function () { word('TAP TO CONTINUE', W - 12, H - 9, 7, '#fff', 'right'); });
    g.restore(); root.requestAnimationFrame(frame);
    if (c.auto && t > c.auto && show) go(show.at + 1);
  }

  // ---- Drawing ----------------------------------------------------------------------------------
  function font(px) { return px + 'px RBUBoot,RBCOperator8,monospace'; }
  function word(s, x, y, px, color, al, wide) {
    s = String(s); g.font = font(px); if (wide) { var w = g.measureText(s).width; if (w > wide) { px *= wide / w; g.font = font(px); } }
    g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(s, x + px * 0.07, y + px * 0.09); g.fillStyle = color || '#fff'; g.fillText(s, x, y); return px;
  }
  function wrap(s, x, y, px, color, wide, lead, al) {
    var line = '', n = 0; g.font = font(px);
    String(s).split(' ').forEach(function (w) { g.font = font(px); if (line && g.measureText(line + w).width > wide) { word(line.trim(), x, y + n++ * lead, px, color, al); line = ''; } line += w + ' '; });
    word(line.trim(), x, y + n * lead, px, color, al); return n + 1;
  }
  function fade(a, fn) { if (a <= 0) return; g.save(); g.globalAlpha *= Math.min(1, a); fn(); g.restore(); }
  // A hall with curtains and spotlights. tone: the curtain color. at: where the lights land.
  function hall(tone, glow, at) {
    var H = S.H, f = H - 46, i, c = rgb(tone || '#7a1c34'), wall = g.createLinearGradient(0, 0, 0, f); wall.addColorStop(0, css(mix(c, [8, 6, 16], 0.88))); wall.addColorStop(1, css(mix(c, [8, 6, 16], 0.66))); g.fillStyle = wall; g.fillRect(0, 0, W, f);
    for (i = 0; i < 24; i++) { var x = i * 20, l = g.createLinearGradient(x, 0, x + 20, 0); l.addColorStop(0, 'rgba(0,0,0,.45)'); l.addColorStop(0.5, css(c, 0.42)); l.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = l; g.fillRect(x, 0, 20.5, f); }
    g.fillStyle = '#c9a24a'; g.fillRect(0, 0, W, 3); g.fillRect(0, f - 1.5, W, 1.5);
    var fl = g.createLinearGradient(0, f, 0, H); fl.addColorStop(0, '#3a3140'); fl.addColorStop(1, '#120f1a'); g.fillStyle = fl; g.fillRect(0, f, W, H - f); lights(glow, at, f);
  }
  function lights(glow, at, f) {
    g.save(); g.globalCompositeOperation = 'lighter';
    (at || [W / 2]).forEach(function (sx) {
      var top = W / 2 + (sx - W / 2) * 0.35, cone = g.createLinearGradient(0, 0, 0, f + 8), a = 0.2 * (glow == null ? 1 : glow); cone.addColorStop(0, 'rgba(255,236,190,' + a * 1.6 + ')'); cone.addColorStop(1, 'rgba(255,226,160,' + a * 0.25 + ')');
      g.fillStyle = cone; g.beginPath(); g.moveTo(top - 5, 0); g.lineTo(top + 5, 0); g.lineTo(sx + 48, f + 8); g.lineTo(sx - 48, f + 8); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,230,170,' + a * 0.9 + ')'; g.beginPath(); g.ellipse(sx, f + 9, 50, 9, 0, 0, 7); g.fill();
    }); g.restore();
  }
  // A stadium at night: stands full of dots, tower lights, turf.
  function stadium(color, t) {
    var H = S.H, f = H - 62, i, j, c = rgb(color), sky = g.createLinearGradient(0, 0, 0, f); sky.addColorStop(0, '#050812'); sky.addColorStop(1, css(mix(c, [12, 18, 40], 0.7))); g.fillStyle = sky; g.fillRect(0, 0, W, f);
    for (j = 0; j < 9; j++) for (i = 0; i < 80; i++) { var n = (i * 7349 + j * 9151) % 97, y = f - 58 + j * 6.4 + Math.abs(i - 40) * -0.22; g.fillStyle = n < 40 ? css(mix(c, [255, 255, 255], 0.12)) : n < 60 ? '#e8dcc8' : n < 80 ? css(mix(c, [0, 0, 0], 0.5)) : '#1c2340'; g.fillRect(i * 6 + (j % 2) * 3, y + (n % 5 === 0 ? Math.sin((t || 0) / 160 + n) * 1.6 : 0), 3.4, 4); }
    [40, 150, 330, 440].forEach(function (x) { g.fillStyle = '#1a2038'; g.fillRect(x - 1, 14, 2, f - 74); g.fillStyle = '#fff7d8'; g.fillRect(x - 11, 8, 22, 6); g.save(); g.globalCompositeOperation = 'lighter'; var gl = g.createRadialGradient(x, 11, 1, x, 11, 60); gl.addColorStop(0, 'rgba(255,248,214,.4)'); gl.addColorStop(1, 'rgba(255,248,214,0)'); g.fillStyle = gl; g.fillRect(x - 60, -50, 120, 122); g.restore(); });
    for (i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#2c6b35' : '#327a3c'; g.fillRect(i * 40, f, 40.5, H - f); } g.fillStyle = 'rgba(255,255,255,.55)'; for (i = 1; i < 12; i++) g.fillRect(i * 40 - 0.5, f, 1, H - f);
  }
  function crowd() { var H = S.H; for (var i = 0; i < 25; i++) { var x = i * 20 + (i % 2) * 6, y = H - 7 + (i * 7 % 5); g.fillStyle = i % 2 ? '#0a0710' : '#100a18'; g.beginPath(); g.arc(x, y - 4, 6, 0, 7); g.fill(); g.fillRect(x - 9, y, 18, 14); } }
  function plate(x, y, w, h, color) { var c = rgb(color), b = g.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, css(mix(c, [255, 255, 255], 0.12))); b.addColorStop(1, css(mix(c, [0, 0, 0], 0.5))); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 2, y + 3, w, h); g.fillStyle = b; g.fillRect(x, y, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 1; g.strokeRect(x + 0.5, y + 0.5, w - 1, h - 1); }
  function pic(c, x, y, h) { if (!c) return; g.imageSmoothingEnabled = false; g.drawImage(c, x - h * 16 / 36, y - h, h * 32 / 36, h); g.imageSmoothingEnabled = true; }
  function badge(img, x, y, s, a) { if (!img || !img.complete && img.tagName === 'IMG') return; var iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height; if (!iw) return; var k = s / Math.max(iw, ih); g.save(); g.globalAlpha *= a == null ? 1 : a; g.imageSmoothingEnabled = k > 1 ? false : true; g.drawImage(img, x - iw * k / 2, y - ih * k / 2, iw * k, ih * k); g.restore(); }
  function shirt(x, y, s, c, trim, number, name) { // a jersey held up to the cameras
    c = rgb(c); trim = rgb(trim); g.save(); g.translate(x, y); g.scale(s / 100, s / 100);
    g.beginPath(); [[-18, 0], [18, 0], [34, 6], [50, 34], [34, 44], [29, 34], [29, 96], [-29, 96], [-29, 34], [-34, 44], [-50, 34], [-34, 6]].forEach(function (p, i) { if (i) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); }); g.closePath();
    var f = g.createLinearGradient(-40, 0, 40, 0); f.addColorStop(0, css(mix(c, [0, 0, 0], 0.25))); f.addColorStop(0.5, css(c)); f.addColorStop(1, css(mix(c, [0, 0, 0], 0.32))); g.fillStyle = f; g.fill(); g.strokeStyle = css(trim); g.lineWidth = 3; g.stroke();
    g.fillStyle = css(trim); g.beginPath(); g.ellipse(0, 1, 13, 6, 0, 0, Math.PI); g.fill(); [-1, 1].forEach(function (d) { g.save(); g.translate(d * 42, 34); g.rotate(d * 0.62); g.fillRect(-9, -2, 18, 3); g.restore(); });
    var ink = Math.abs(sum(c) - sum(trim)) < 180 ? sum(c) > 380 ? '#10131f' : '#fff' : css(trim); word(String(name || '').toUpperCase(), 0, 20, 10, ink, 'center', 54); word(number, 0, 57, 44, ink, 'center', 56); g.restore();
  }
  // The RL 27 trophy: a golden football on a tall stand. silver: runner's metal.
  function trophy(x, y, h, silver) {
    var a = silver ? ['#f4f7ff', '#8d97b3', '#454d66'] : ['#fff2b8', '#d9a53a', '#7a5212'], k = h / 100; g.save(); g.translate(x, y); g.scale(k, k);
    var l = g.createLinearGradient(-26, 0, 26, 0); l.addColorStop(0, a[2]); l.addColorStop(0.35, a[1]); l.addColorStop(0.5, a[0]); l.addColorStop(0.68, a[1]); l.addColorStop(1, a[2]);
    g.fillStyle = '#231a14'; g.fillRect(-24, -13, 48, 13); g.fillStyle = l; g.fillRect(-24, -15, 48, 3); g.fillRect(-14, -8, 28, 4);
    g.beginPath(); g.moveTo(-17, -15); g.quadraticCurveTo(-4, -28, -5, -58); g.lineTo(5, -58); g.quadraticCurveTo(4, -28, 17, -15); g.closePath(); g.fill();
    g.save(); g.translate(0, -74); g.rotate(-0.42); g.beginPath(); g.moveTo(-27, 0); g.quadraticCurveTo(0, -29, 27, 0); g.quadraticCurveTo(0, 29, -27, 0); g.closePath(); g.fill(); g.strokeStyle = a[2]; g.lineWidth = 1.4; g.beginPath(); g.moveTo(-9, -5); g.lineTo(9, -5); [-6, -2, 2, 6].forEach(function (n) { g.moveTo(n, -8); g.lineTo(n, -2); }); g.stroke(); g.restore(); g.restore();
  }
  // The trophy that was really won. t: {kind, name}. The game's own pictures come first (conference, national, Heisman);
  // a picture you put in html5game/trophies wins: rose-bowl.png, nfl.png, hs.png, iron-bowl-trophy.png (small letters, dashes). A bowl gets a gold stand with that bowl's picture. Else: the RL 27 trophy.
  var CUPS = [['conf', /^(atlantic coast|acc)\b/, 'acc'], ['conf', /^big 12\b/, 'big12'], ['conf', /^big ten\b/, 'big10'], ['conf', /^sun belt\b/, 'sunbelt'], ['conf', /^pac-?\s?12\b/, 'pac12'], ['conf', /^(southeastern|sec)\b/, 'sec'], ['conf', /^mountain west\b/, 'mw'], ['conf', /^(conference usa|c-?usa)\b/, 'cusa'], ['conf', /^(mid-american|mac)\b/, 'mac'], ['conf', /^american\b/, 'american'], ['nat', /^(?!.*(fcs|division|d2|naia))/, 'ncaa'], ['heis', /./, 'heisman']], cups = {};
  function cupFile(t) {
    var n = String(t && t.name || '').toLowerCase().trim(), k = t && t.kind, hit = CUPS.filter(function (c) { return c[0] === k && c[1].test(n); })[0]; return hit ? hit[2] : '';
  }
  // The names your own file could have for this trophy.
  function ownCups(t) { var B = root.RL27Bowls, sl = B && B.slug, k = t && t.kind, r = k === 'bowl' && bowlFor(t.name), n = sl ? sl(t && t.name).replace(/^the-/, '') : ''; return (k === 'bowl' && r ? [sl(r.w.join(' '))] : k === 'nfl' || k === 'hs' ? [k] : k === 'rivalry' ? [t.pic, n, n.replace(/-trophy$/, ''), root.RL27Cups && root.RL27Cups.other] : k === 'nat' && !cupFile(t) ? ['fcs-championship'] : k === 'nat' ? ['national-championship'] : []).filter(Boolean); }
  function cup(name) { if (!cups[name]) { cups[name] = new root.Image(); cups[name].src = 'html5game/trophies/' + encodeURI(name) + '.png'; } return cups[name]; }
  function bowlFor(name) { var B = root.RL27Bowls, n = String(name || '').toUpperCase().replace(/[^A-Z0-9]/g, ''), f; if (!B) return null; f = Object.keys(B.fields).filter(function (k) { var w = B.fields[k].w.join('').replace(/[^A-Z0-9]/g, ''); return /BOWL$/.test(w) && n.indexOf(w) >= 0; })[0]; return f ? B.fields[f] : null; }
  function prize(t, x, y, h) { // base at x, y
    var f = cupFile(t), im = ownCups(t).map(cup).filter(function (q) { return q.complete && q.naturalWidth; })[0] || f && cup(f); if (im && im.complete && im.naturalWidth) { var w = h * im.naturalWidth / im.naturalHeight; g.save(); g.imageSmoothingEnabled = h < im.naturalHeight; g.drawImage(im, x - w / 2, y - h, w, h); g.restore(); return; }
    var r = t && t.kind === 'bowl' && bowlFor(t.name), k = h / 100; if (!r) return trophy(x, y, h, t && t.kind === 'conf');
    g.save(); g.translate(x, y); g.scale(k, k); var l = g.createLinearGradient(-30, 0, 30, 0); l.addColorStop(0, '#7a5212'); l.addColorStop(0.4, '#fff2b8'); l.addColorStop(1, '#8a5f18');
    g.fillStyle = '#231a14'; g.fillRect(-26, -16, 52, 16); g.fillStyle = l; g.fillRect(-26, -18, 52, 3); g.fillRect(-15, -11, 30, 6); g.beginPath(); g.moveTo(-18, -18); g.quadraticCurveTo(-4, -26, -5, -38); g.lineTo(5, -38); g.quadraticCurveTo(4, -26, 18, -18); g.fill();
    g.beginPath(); g.arc(0, -68, 33, 0, 7); g.fill(); g.fillStyle = r.c1; g.beginPath(); g.arc(0, -68, 29, 0, 7); g.fill(); g.translate(0, -68); g.scale(0.78, 0.78); root.RL27Bowls.art[r.art](g, r); g.restore();
  }
  // Little players in a team's colors, from the touchdown dances' own artist.
  var squads = {};
  function man(pose, kit, scale, x, y) {
    var D = root.RL27Celebrations; if (!D || !D.draw) return; var key = JSON.stringify([pose.k, kit.shirt, kit.pants, kit.helmet, kit.skin]), c = squads[key], n = D.SIZE;
    if (!c) {
      c = doc.createElement('canvas'); c.width = c.height = n; var q = c.getContext('2d'), im = q.createImageData(n, n), sh = rgb(kit.shirt), pa = rgb(kit.pants || '#ffffff'), he = rgb(kit.helmet || kit.shirt), sk = rgb(kit.skin || '#8a5a3c');
      var map = {0xff0000: he, 0x800000: mix(he, [255, 255, 255], 0.5), 0x0000ff: sk, 0x9e9e9e: [158, 158, 158], 0x8080ff: sh, 0x808080: mix(sh, [0, 0, 0], 0.25), 0xff00ff: pa, 0x000080: mix(pa, [0, 0, 0], 0.25), 0x00ff00: sh, 0xffff00: [24, 24, 30]};
      D.draw(pose.p).forEach(function (v, i) { if (v < 0) return; var z = map[v] || [255, 255, 255]; im.data[i * 4] = z[0]; im.data[i * 4 + 1] = z[1]; im.data[i * 4 + 2] = z[2]; im.data[i * 4 + 3] = 255; }); q.putImageData(im, 0, 0); squads[key] = c;
    }
    g.imageSmoothingEnabled = false; g.drawImage(c, x - 22 * scale, y - 37 * scale, n * scale, n * scale); g.imageSmoothingEnabled = true;
  }
  function cheer(t, i) { var D = root.RL27Celebrations, n = 14, f = Math.floor((t + i * 173) / 620 * n) % n; return {k: 'cheer' + f, p: D.CHEER.pose(f / n)}; }
  function confetti(colors, many) { if (calm) return; for (var i = 0; i < (many || 110); i++) bits.push({x: Math.random() * W, y: -10 - Math.random() * 170, vx: (Math.random() - 0.5) * 26, vy: 38 + Math.random() * 46, w: 2 + Math.random() * 3, h: 1.5 + Math.random() * 2, a: Math.random() * 6, spin: 2 + Math.random() * 5, c: css(rgb(colors[i % colors.length])), until: root.performance.now() + 9000}); }
  function paper(now, dt) { bits.forEach(function (c) { c.x += (c.vx + Math.sin(now / 500 + c.a) * 12) * dt; c.y += c.vy * dt; c.a += c.spin * dt; if (c.y > S.H + 8 && now < c.until) { c.y = -8; c.x = Math.random() * W; } g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.fillStyle = c.c; g.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); g.restore(); }); }

  // ---- People, crests and colors ------------------------------------------------------------------
 
  function crest(uid, pro) { // draw with badge(crest.img || crest)
    var box = {img: null}; var got = pro ? null : root.RBC27Home && root.RBC27Home.collegeLogo ? root.RBC27Home.collegeLogo(uid) : null;
    if (pro) { var A = root.RBC27FranchiseArt, c = uid === 'nfl' ? {mascot: 'nfl'} : club(uid); got = A && A.customLogo && c ? A.customLogo(String(c.mascot || '').toLowerCase()) : null; }
    Promise.resolve(got).then(function (u) { if (!u) return; if (u.tagName) box.img = u; else { var i = new root.Image(); i.onload = function () { box.img = i; }; i.src = u; } }).catch(function () {}); return box;
  }
  function club(id) { return root.RBC27Franchise && root.RBC27Franchise.club(id) || {name: '', mascot: '', primary: '24407A', secondary: 'FFFFFF', helmet: 'FFFFFF', pants: 'FFFFFF'}; }
  function face(o) { // {map, pos, state, shirt, helmet}
    var L = root.RBC27CareerLook, c = doc.createElement('canvas'); if (!L || !L.render || o.map == null) return null;
    c.width = 32; c.height = 36; c.style.display = 'none'; doc.body.appendChild(c); faces.push(c);
    try { L.render({p: o.map, m: null, pos: o.pos, s: o.state || {position: o.pos, journey: {build: {}}}, teamColors: {primary: css6(o.shirt), helmet: css6(o.helmet)}}, null, c); } catch (e) { console.warn('[RL27] portrait', e); }
    return c;
  }
  function css6(c) { c = rgb(c); return '#' + c.map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join(''); }
  function stranger(name, skin, fx, fy) { // a throwaway map for somebody with no native one
    var h = 0, map = root.ds_map_create(); String(name).split('').forEach(function (ch) { h = (h * 31 + ch.charCodeAt(0)) >>> 0; });
    [['skin', skin == null ? h % 3 : skin], ['face_x', fx == null ? h % 8 : fx], ['face_y', fy || 0], ['age', 21], ['position', 1], ['fname', name.split(' ')[0]], ['lname', name.split(' ').slice(1).join(' ')]].forEach(function (k) { root.ds_map_set(map, k[0], k[1]); });
    root.setTimeout(function () { try { root.ds_map_destroy(map); } catch (_) {} }, 6000); return map;
  }
  function loadKits() { // the uniform sheet: {uid: {shirt, helmet, pants}}
    if (kits) return Promise.resolve(kits);
    return root.fetch('html5game/v2/uniforms_default_CO.txt').then(function (r) { return r.text(); }).then(function (s) {
      var rows = s.split(/\r?\n/).map(function (l) { return l.split('\t'); }), at = {}; rows[0].forEach(function (k, i) { at[k] = i; }); kits = {};
      function hex(r, k) { return '#' + String(r[at[k]] || '').replace('$', ''); }
      rows.slice(1).forEach(function (r) { kits[r[0]] = {shirt: hex(r, 'home_shirt'), helmet: hex(r, 'home_helmet'), pants: hex(r, 'home_pants')}; }); return kits;
    }).catch(function () { return kits = {}; });
  }

  // ---- Sound: a small synth on the game's own Sound FX setting -----------------------------------------
  var nodes = [];
  function hush() { nodes.forEach(function (n) { try { n.stop(); } catch (_) {} }); nodes = []; }
  function sound(kind) {
    hush(); var ctx = root.g_WebAudioContext, V = root.RL27Voice, i;
    try { if (!ctx || ctx.state !== 'running' || !(num(root.ds_map_find_value(R.master().gmlmap_options, 'op_soundfx')) > 0)) return; } catch (_) { return; }
    var to = V && V.bus ? V.bus(ctx) : ctx.destination, t0 = ctx.currentTime + 0.02;
    function tone(f, at, len, vol, type) { var o = ctx.createOscillator(), a = ctx.createGain(); o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(0, t0 + at); a.gain.linearRampToValueAtTime(vol, t0 + at + 0.03); a.gain.exponentialRampToValueAtTime(0.0008, t0 + at + len); o.connect(a); a.connect(to); o.start(t0 + at); o.stop(t0 + at + len + 0.05); nodes.push(o); }
    function noise(at, len, from, end, freq) { var n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), j; for (j = 0; j < n; j++) d[j] = Math.random() * 2 - 1; var s = ctx.createBufferSource(), a = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.6; a.gain.setValueAtTime(from, t0 + at); a.gain.exponentialRampToValueAtTime(Math.max(0.0008, end), t0 + at + len); s.connect(f); f.connect(a); a.connect(to); s.start(t0 + at); nodes.push(s); }
    if (kind === 'open') [262, 330, 392, 523].forEach(function (f, j) { tone(f, j * 0.06, 2.4, 0.06); });
    else if (kind === 'chime') { [523, 659, 784].forEach(function (f, j) { tone(f, j * 0.13, 1.1, 0.07); }); }
    else if (kind === 'ring') for (i = 0; i < 4; i++) [0, 0.1, 0.2, 0.3].forEach(function (d, j) { tone(j % 2 ? 1175 : 988, i * 1.5 + d, 0.12, 0.05, 'square'); });
    else if (kind === 'card') { tone(392, 0, 0.5, 0.06); tone(523, 0.09, 0.8, 0.06); noise(0.1, 0.9, 0.05, 0.001, 1500); }
    else if (kind === 'slam') { tone(70, 0, 0.5, 0.2, 'sine'); noise(0, 0.35, 0.16, 0.001, 300); tone(70, 0.42, 0.5, 0.2, 'sine'); noise(0.42, 0.35, 0.16, 0.001, 300); noise(0.7, 2.4, 0.1, 0.001, 1100); }
    else if (kind === 'roll') for (i = 0; i < 60; i++) noise(i * 0.052, 0.05, 0.05 + i * 0.0012, 0.001, 240);
    else if (kind === 'low') { tone(196, 0, 1.4, 0.08); tone(233, 0.05, 1.4, 0.05); tone(147, 0.6, 2, 0.08); }
    else { [[392, 0], [392, 0.16], [392, 0.32], [523, 0.48], [659, 0.48], [784, 0.48], [1047, 0.95], [784, 0.95], [659, 0.95]].forEach(function (n) { tone(n[0], n[1], n[1] > 0.9 ? 2 : 0.5, 0.075, 'sawtooth'); }); noise(0.4, 0.5, 0.01, 0.16, 1300); noise(0.9, 3.6, 0.16, 0.001, 1300); }
  }

  // ---- When the hub is quiet --------------------------------------------------------------------------------
  function resting(m) {
    var J = root.RBC27Journey, at = J && J.current && J.current(); if (at && !/^(hub|pros|football|player|social|offseason)$/.test(at)) return false;
    if (!m || R.online() || num(m.gmlintro) > 0 || root.room_get_name(root.g_pBuiltIn.get_current_room()) !== 'rm_home') return false;
    if (root.global && root.global.gmlexhibition || (root.GetWithArray(root.YYASSET_REF(0x4f)) || []).length || root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active()) return false;
    var K = root.RBC27CareerWeek, O = root.RBC27CareerOffseason, home = root.RBC27Home && root.RBC27Home.state;
    if (K && K.pending && K.pending() || O && O.running() || home && (home.visible || home.away)) return false;
    return !Array.prototype.some.call(doc.querySelectorAll('.rbc-ui-screen'), function (n) { return n.id !== 'rbc-journey' && n.offsetWidth && n.offsetHeight; });
  }
  var checks = [], quiet = 0;
  // fn(master) returns true when it opened something. Asked about twice a second, in order.
  S.wait = function (id, fn) { checks.push([id, fn]); };
  root.setInterval(function () {
    var m = R.master(); if (show || !S.enabled || !resting(m)) { quiet = 0; return; } if (!kits) { loadKits(); return; } if (++quiet < 2) return;
    checks.some(function (c) { try { return c[1](m); } catch (e) { console.warn('[RL27] show ' + c[0], e); return false; } });
  }, 600);
  // Saved notes on the league's first team map, as JSON.
  S.note = function (m, key, value) {
    var t = m && m.gmlteamlist && root.ds_list_size(m.gmlteamlist) ? root.ds_list_find_value(m.gmlteamlist, 0) : null, raw; if (!(t && t !== -4 && root.ds_exists(t, 1))) return value || {};
    if (value !== undefined) { root.ds_map_set(t, key, JSON.stringify(value)); return value; }
    raw = root.ds_map_find_value(t, key); try { return raw && JSON.parse(raw) || {}; } catch (_) { return {}; }
  };
  Object.assign(S, {num: num, clamp: clamp, span: span, out: out, smooth: smooth, pop: pop, rgb: rgb, css: css, mix: mix, floor: floor, word: word, wrap: wrap, fade: fade, hall: hall, lights: lights, stadium: stadium, crowd: crowd, plate: plate, pic: pic, badge: badge,
    shirt: shirt, trophy: trophy, prize: prize, cupFile: cupFile, bowlFor: bowlFor, man: man, cheer: cheer, confetti: confetti, crest: crest, club: club, face: face, stranger: stranger, kits: loadKits, sound: sound, resting: resting});
})(typeof window !== 'undefined' ? window : globalThis);
