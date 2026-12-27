/*
 * RL 27 Heisman ceremony: the night the trophy is handed out.
 *
 * dynasty/awards.js decides the winner after the conference title games and
 * keeps him and the finalists in the save. The next time you are resting on
 * the hub this plays once: the hall, each finalist, the envelope, the winner.
 * Tap to move on; SKIP leaves. When your own career player wins you give the
 * speech, and what you say counts (team, coach or reputation, plus fame).
 * WATCH THE CEREMONY on both awards pages plays it again (no second speech).
 *
 * Shown years: rl27_heisman on the league's first team map. College only,
 * offline. Try it: RL27Heisman.play(RBC27.master())  Off: RL27Heisman.enabled = false
 */
(function (root) {
  'use strict';
  var R = root.RBC27, A = root.RBC27Awards, C = root.RBC27Career, doc = root.document, ID = 'rl27Heisman', KEY = 'rl27_heisman', W = 480, H = 270;
  if (!R || !A || !A.history || root.RL27Heisman) return;
  R.feature({id: ID, area: 'dynasty', name: 'RL 27 Heisman ceremony', default: true, online: 'off'});
  var api = root.RL27Heisman = {enabled: true, play: play, ready: function (m) { return !!night(m); }, stop: finish, get active() { return !!show; }};
  var calm = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canvas, g, layer, show = null, kits = null, trophy = null;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function exists(t) { return !!(t && t !== -4 && root.ds_exists(t, 1)); }
  function clamp(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function span(t, at, len) { return clamp((t - at) / len, 0, 1); }
  function out(k) { return 1 - Math.pow(1 - k, 4); }
  function smooth(k) { return k * k * (3 - 2 * k); }
  function pop(k) { var c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
  function rgb(h) { var m = /([0-9a-f]{6})/i.exec(String(h || '')), n = m ? parseInt(m[1], 16) : 0x24407a; return [n >> 16, n >> 8 & 255, n & 255]; }
  function css(c, a) { return 'rgba(' + c.map(Math.round).join(',') + ',' + (a == null ? 1 : a) + ')'; }
  function mix(a, b, k) { return a.map(function (v, i) { return v + (b[i] - v) * k; }); }

  // ---- Who is in the room -------------------------------------------------------------------
  function holder(m) { var t = m && m.gmlteamlist && root.ds_list_size(m.gmlteamlist) ? root.ds_list_find_value(m.gmlteamlist, 0) : null; return exists(t) ? t : null; }
  function night(m) {
    if (!m || !holder(m)) return null; var w = null;
    try { w = A.history(m)[num(m.gmlyear, 1)]; } catch (_) {}
    return w && w.heisman && Array.isArray(w.finalists) && w.finalists.length > 1 ? w : null;
  }
  function team(m, uid) { try { var t = root.gml_Script_s_get_team_by_id(m, m, uid); return exists(t) ? t : null; } catch (_) { return null; } }
  function career(m) { try { return !!(C && C.playerSeason(m) && C.exists(C.player(m))); } catch (_) { return false; } }
  function mine(m, p) {
    if (num(p.uid) !== num(m.gmlmyteam_id)) return '';
    if (!career(m)) return 'team'; var me = C.player(m);
    return (String(get(me, 'fname') || '') + ' ' + String(get(me, 'lname') || '')).trim() === p.n ? 'me' : 'team';
  }
  function person(m, p) { // his real face, on a throwaway map for a CPU school's player
    var own = num(p.uid) === num(m.gmlmyteam_id), map = null, i, q;
    if (own) { for (i = 0; i < root.ds_list_size(m.gmlroster); i++) { q = root.ds_list_find_value(m.gmlroster, i); if (exists(q) && (String(get(q, 'fname') || '') + ' ' + String(get(q, 'lname') || '')).trim() === p.n) return {map: q, own: true}; } return null; }
    var ros = team(m, p.uid) && root.rb_dynasty_from_team ? root.rb_dynasty_from_team(team(m, p.uid)) : null;
    q = (Array.isArray(ros) ? ros : []).filter(function (x) { return x && x.name === p.n; })[0]; if (!q) return null;
    map = root.ds_map_create(); ['skin', 'face_x', 'face_y', 'age'].forEach(function (k) { root.ds_map_set(map, k, num(q[k])); });
    root.ds_map_set(map, 'fname', p.n.split(' ')[0]); root.ds_map_set(map, 'lname', p.n.split(' ').slice(1).join(' ')); root.ds_map_set(map, 'rb_dynasty_id', String(q.id || '')); root.ds_map_set(map, 'position', 1);
    return {map: map, own: false};
  }
  function face(m, f) {
    var L = root.RBC27CareerLook, who = person(m, f), c = doc.createElement('canvas'); if (!L || !L.render || !who) return null;
    c.width = 32; c.height = 36; c.style.display = 'none'; doc.body.appendChild(c); f.faces.push(c);
    var st = f.mine === 'me' ? C.state(m) : {position: f.pos, journey: {build: {}}};
    try { L.render({p: who.map, m: null, pos: f.pos, s: st, teamColors: {primary: f.shirt, helmet: f.helmet}}, null, c); } catch (e) { console.warn('[RL27] ceremony portrait', e); }
    if (!who.own) root.setTimeout(function () { try { root.ds_map_destroy(who.map); } catch (_) {} }, 4000);
    return c;
  }
  function loadKits() {
    if (kits) return Promise.resolve(kits);
    return root.fetch('html5game/v2/uniforms_default_CO.txt').then(function (r) { return r.text(); }).then(function (s) {
      var rows = s.split(/\r?\n/).map(function (l) { return l.split('\t'); }), at = {}; rows[0].forEach(function (k, i) { at[k] = i; }); kits = {};
      rows.slice(1).forEach(function (r) { kits[r[0]] = {shirt: '#' + String(r[at.home_shirt] || '').replace('$', ''), helmet: '#' + String(r[at.home_helmet] || '').replace('$', '')}; }); return kits;
    }).catch(function () { return kits = {}; });
  }

  // ---- Start, step, stop ------------------------------------------------------------------------
  function play(m) {
    var w = night(m); if (!api.enabled || show || !w) return false;
    var first = num(get(holder(m), KEY)) !== num(m.gmlyear, 1); root.ds_map_set(holder(m), KEY, num(m.gmlyear, 1));
    show = {m: m, first: first, wait: true, scene: 0, at: root.performance.now(), bits: [], year: num(m.gmlyear, 1)}; build();
    if (!trophy) { trophy = new root.Image(); trophy.src = 'html5game/trophies/heisman.png'; }
    var mark = show;
    loadKits().then(function () {
      if (show !== mark) return;
      var win = w.heisman, list = w.finalists.slice(0, 4).map(function (p) {
        var k = kits[p.uid] || {}, f = {n: p.n, uid: p.uid, school: p.school, pos: p.pos, line: String(p.line || '').replace(/ · /g, '   '), pts: num(p.pts, 1), shirt: k.shirt || '#24407a', helmet: k.helmet || '#ffffff', faces: [], mine: mine(m, p)};
        f.color = rgb(f.shirt); if (f.color[0] + f.color[1] + f.color[2] > 620) f.color = mix(rgb(f.helmet), [40, 50, 80], 0.3); if (f.color[0] + f.color[1] + f.color[2] < 90) f.color = mix(f.color, [90, 100, 130], 0.4);
        f.face = face(m, f); f.logo = null;
        Promise.resolve(root.RBC27Home && root.RBC27Home.collegeLogo ? root.RBC27Home.collegeLogo(p.uid) : null).then(function (src) { if (src) { var i = new root.Image(); i.src = src; f.logo = i; } }).catch(function () {});
        return f;
      });
      show.list = list.sort(function (a, b) { return a.n < b.n ? -1 : 1; }); // no hint of the order
      show.win = Math.max(0, show.list.findIndex(function (f) { return f.n === win.n && f.uid === win.uid; })); show.wait = false; show.at = root.performance.now(); show.last = 2 + list.length; sound('open');
    });
    root.requestAnimationFrame(frame); return true;
  }
  // scenes: 0 the hall, 1..n each finalist, n+1 the envelope, n+2 the winner
  function next() {
    if (!show || show.wait || show.asked) return; var t = root.performance.now() - show.at, n = show.list.length;
    if (t < (show.scene === n + 1 ? 1800 : 450)) return;
    if (show.scene >= n + 2) { if (t < 1500) return; if (speech()) return; return finish(); }
    show.scene++; show.at = root.performance.now(); show.told = false;
    if (show.scene <= n) sound('card'); else if (show.scene === n + 1) sound('roll'); else { sound('win'); if (!calm) confetti(); }
  }
  function build() {
    if (!canvas) {
      canvas = doc.createElement('canvas'); canvas.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; g = canvas.getContext('2d');
      layer = doc.createElement('div'); layer.id = 'rl27-heisman'; layer.setAttribute('role', 'dialog'); layer.setAttribute('aria-label', 'Heisman ceremony');
      layer.style.cssText = 'position:fixed;inset:0;z-index:2147483600;background:#07060d;touch-action:manipulation;cursor:pointer;--rbc-gp:min(100vw / 480,100vh / 270)'; layer.className = 'rbc-ui-screen'; layer.appendChild(canvas);
      var skip = doc.createElement('button'); skip.type = 'button'; skip.textContent = 'SKIP'; skip.className = 'rl27-skip'; skip.style.cssText = 'position:absolute;right:max(10px,env(safe-area-inset-right));top:10px;padding:8px 14px;background:#0008;color:#fff;border:2px solid #fff8;font:inherit;font-size:13px;cursor:pointer';
      skip.addEventListener('click', function (e) { e.stopPropagation(); if (!show || show.asked) return; if (!show.wait && show.scene <= show.list.length + 1) { show.scene = show.list.length + 2; show.at = root.performance.now(); sound('win'); if (!calm) confetti(); } else if (!speech()) finish(); }); layer.appendChild(skip);
      layer.addEventListener('click', next);
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) { layer.addEventListener(k, function (e) { e.stopPropagation(); }); });
      root.addEventListener('keydown', function (e) { if (!show) return; if (/^(Space|Enter|ArrowRight|Escape)$/.test(e.code)) { e.preventDefault(); if (!e.repeat) next(); } e.stopImmediatePropagation(); }, true);
    }
    var ui = doc.querySelector('.rbc-ui-screen'); if (ui) layer.style.fontFamily = root.getComputedStyle(ui).fontFamily;
    layer.style.display = 'block'; doc.body.appendChild(layer);
  }
  function finish() {
    if (!show) return; (show.list || []).forEach(function (f) { f.faces.forEach(function (c) { c.remove(); }); });
    var box = layer.querySelector('.rl27-say'); if (box) box.remove(); hush(); layer.style.display = 'none'; layer.remove(); show = null;
  }

  // ---- Your speech ---------------------------------------------------------------------------------
  var SAY = [
    ['THANK YOUR TEAMMATES', 'I do not stand up here without those guys. This one goes in our locker room.', {team: 8, coach: 2, rep: 2}],
    ['THANK YOUR COACHES', 'Coach believed in me before anybody knew my name.', {team: 2, coach: 8, rep: 2}],
    ['THANK YOUR FAMILY', 'Mom, I told you I would. This is yours.', {team: 2, coach: 2, rep: 8}]
  ];
  function speech() {
    if (!show.first || show.done || !show.list[show.win] || show.list[show.win].mine !== 'me') return false;
    show.asked = true; var box = doc.createElement('div'), px = 'min(100vw / 480,100vh / 270)'; box.className = 'rl27-say';
    box.style.cssText = 'position:absolute;left:0;right:0;bottom:calc(' + px + ' * 8);display:flex;justify-content:center;gap:calc(' + px + ' * 6)';
    SAY.forEach(function (s) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = s[0]; b.style.cssText = 'width:calc(' + px + ' * 138);height:calc(' + px + ' * 34);background:#c9a24a;color:#1b1407;border:3px solid #fff;font:inherit;font-weight:bold;font-size:calc(' + px + ' * 8);cursor:pointer';
      b.addEventListener('click', function (e) { e.stopPropagation(); if (!show || show.done) return; show.done = true; show.said = s[1]; show.asked = false; show.at = root.performance.now() - 1200; box.remove(); reward(s); }); box.appendChild(b);
    });
    layer.appendChild(box); return true;
  }
  function reward(s) {
    var m = show.m, st = C.state(m), W2 = root.RBC27CareerWeek, d = st && st.journey && st.journey.social, name = show.list[show.win].n, last = name.split(' ').slice(1).join(' ');
    try {
      if (W2 && W2.applyNative) W2.applyNative(m, {coach: s[2].coach, team: s[2].team});
      if (d) d.rep = Math.min(100, num(d.rep) + s[2].rep); st.clout = Math.min(100, num(st.clout) + 12);
      if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(st, [{kind: 'writer', mood: 'win', who: 'Pete Rourke', tag: 'The Beat', check: 1, text: 'HEISMAN WINNER: ' + name + '. "' + s[1] + '"'}, {kind: 'crowd', mood: 'win', who: '@' + String(show.list[show.win].school).replace(/[^A-Za-z0-9]/g, '') + '_section', tag: 'STUDENT SECTION', text: last.toUpperCase() + ' WON THE HEISMAN. CLASSES ARE CANCELED (they are not).'}, {kind: 'fan', mood: 'win', who: '@touchdown_tina', tag: '', text: 'I am crying at a football award. Again.'}]);
      C.save(st, m);
    } catch (e) { console.warn('[RL27] speech', e); }
  }

  // ---- Sound: a small synth, on the game's own Sound FX setting ----------------------------------------
  var nodes = [];
  function hush() { nodes.forEach(function (n) { try { n.stop(); } catch (_) {} }); nodes = []; }
  function sound(kind) {
    hush(); var ctx = root.g_WebAudioContext, V = root.RL27Voice;
    try { if (!ctx || ctx.state !== 'running' || !(num(get(show.m.gmlmap_options, 'op_soundfx')) > 0)) return; } catch (_) { return; }
    var to = V && V.bus ? V.bus(ctx) : ctx.destination, t0 = ctx.currentTime + 0.02;
    function tone(f, at, len, vol, type) { var o = ctx.createOscillator(), a = ctx.createGain(); o.type = type || 'triangle'; o.frequency.value = f; a.gain.setValueAtTime(0, t0 + at); a.gain.linearRampToValueAtTime(vol, t0 + at + 0.03); a.gain.exponentialRampToValueAtTime(0.0008, t0 + at + len); o.connect(a); a.connect(to); o.start(t0 + at); o.stop(t0 + at + len + 0.05); nodes.push(o); }
    function noise(at, len, from, end, freq) { var n = Math.floor(ctx.sampleRate * len), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), i; for (i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; var s = ctx.createBufferSource(), a = ctx.createGain(), f = ctx.createBiquadFilter(); s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.7; a.gain.setValueAtTime(Math.max(0.0008, from), t0 + at); a.gain.linearRampToValueAtTime(Math.max(0.0008, end), t0 + at + len); s.connect(f); f.connect(a); a.connect(to); s.start(t0 + at); nodes.push(s); }
    if (kind === 'open') [262, 330, 392].forEach(function (f, i) { tone(f, i * 0.05, 2.4, 0.07); });
    else if (kind === 'card') { tone(392, 0, 0.5, 0.06); tone(523, 0.09, 0.8, 0.06); noise(0.1, 0.9, 0.05, 0.001, 1500); }
    else if (kind === 'roll') for (var i = 0; i < 74; i++) noise(i * 0.052, 0.05, 0.05 + i * 0.0012, 0.001, 240);
    else { [[392, 0], [392, 0.16], [392, 0.32], [523, 0.48], [659, 0.48], [784, 0.48], [1047, 0.95], [784, 0.95], [659, 0.95]].forEach(function (n) { tone(n[0], n[1], n[1] > 0.9 ? 2 : 0.5, 0.075, 'sawtooth'); }); noise(0.4, 0.5, 0.01, 0.16, 1300); noise(0.9, 3.6, 0.16, 0.001, 1300); }
  }
  function confetti() {
    for (var i = 0; i < 110; i++) show.bits.push({x: Math.random() * W, y: -10 - Math.random() * 160, vx: (Math.random() - 0.5) * 26, vy: 38 + Math.random() * 46, w: 2 + Math.random() * 3, h: 1.5 + Math.random() * 2, a: Math.random() * 6, spin: 2 + Math.random() * 5, k: i % 3});
  }

  // ---- Drawing ----------------------------------------------------------------------------------------------
  function font(px) { return px + 'px RBUBoot,RBCOperator8,monospace'; }
  function word(s, x, y, px, color, al, wide) { g.font = font(px); if (wide) { var w = g.measureText(s).width; if (w > wide) { px *= wide / w; g.font = font(px); } } g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillText(s, x + px * 0.07, y + px * 0.09); g.fillStyle = color; g.fillText(s, x, y); }
  function fade(a, fn) { if (a <= 0) return; g.save(); g.globalAlpha *= a; fn(); g.restore(); }
  function hall(t, glow, at) {
    var i, f = H - 46, wall = g.createLinearGradient(0, 0, 0, f); wall.addColorStop(0, '#120b1f'); wall.addColorStop(1, '#2b1636'); g.fillStyle = wall; g.fillRect(0, 0, W, f);
    for (i = 0; i < 24; i++) { var x = i * 20, c = g.createLinearGradient(x, 0, x + 20, 0); c.addColorStop(0, 'rgba(0,0,0,.45)'); c.addColorStop(0.5, 'rgba(120,28,52,.5)'); c.addColorStop(1, 'rgba(0,0,0,.45)'); g.fillStyle = c; g.fillRect(x, 0, 20.5, f); }
    g.fillStyle = '#c9a24a'; g.fillRect(0, 0, W, 3); g.fillRect(0, f - 1.5, W, 1.5);
    var fl = g.createLinearGradient(0, f, 0, H); fl.addColorStop(0, '#4a2c1c'); fl.addColorStop(1, '#170c0b'); g.fillStyle = fl; g.fillRect(0, f, W, H - f);
    g.save(); g.globalCompositeOperation = 'lighter';
    (at || [W * 0.5]).forEach(function (sx, n) {
      var top = W * 0.5 + (sx - W * 0.5) * 0.35, cone = g.createLinearGradient(0, 0, 0, f + 8), a = 0.2 * (glow == null ? 1 : glow); cone.addColorStop(0, 'rgba(255,236,190,' + a * 1.6 + ')'); cone.addColorStop(1, 'rgba(255,226,160,' + a * 0.25 + ')');
      g.fillStyle = cone; g.beginPath(); g.moveTo(top - 5, 0); g.lineTo(top + 5, 0); g.lineTo(sx + 48, f + 8); g.lineTo(sx - 48, f + 8); g.closePath(); g.fill();
      g.fillStyle = 'rgba(255,230,170,' + a * 0.9 + ')'; g.beginPath(); g.ellipse(sx, f + 9, 50, 9, 0, 0, 7); g.fill();
    });
    g.restore();
  }
  function crowd() { for (var i = 0; i < 25; i++) { var x = i * 20 + (i % 2) * 6, y = H - 7 + (i * 7 % 5); g.fillStyle = i % 2 ? '#0a0710' : '#100a18'; g.beginPath(); g.arc(x, y - 4, 6, 0, 7); g.fill(); g.fillRect(x - 9, y, 18, 14); } }
  function pic(f, x, y, h) { if (f.face) { g.imageSmoothingEnabled = false; g.drawImage(f.face, x - h * 16 / 36, y - h, h * 32 / 36, h); g.imageSmoothingEnabled = true; } }
  function badge(f, x, y, s, a) { if (f.logo && f.logo.complete && f.logo.naturalWidth) { var k = s / Math.max(f.logo.naturalWidth, f.logo.naturalHeight), w = f.logo.naturalWidth * k, h = f.logo.naturalHeight * k; g.save(); g.globalAlpha *= a == null ? 1 : a; g.imageSmoothingEnabled = false; g.drawImage(f.logo, x - w / 2, y - h / 2, w, h); g.restore(); } }
  function plate(x, y, w, h, color) { var b = g.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, css(mix(color, [255, 255, 255], 0.12))); b.addColorStop(1, css(mix(color, [0, 0, 0], 0.5))); g.fillStyle = 'rgba(0,0,0,.4)'; g.fillRect(x + 2, y + 3, w, h); g.fillStyle = b; g.fillRect(x, y, w, h); g.strokeStyle = '#c9a24a'; g.lineWidth = 1.2; g.strokeRect(x + 0.6, y + 0.6, w - 1.2, h - 1.2); }
  function cup(x, y, h, a) { if (trophy && trophy.complete && trophy.naturalWidth) { g.save(); g.globalAlpha *= a == null ? 1 : a; g.imageSmoothingEnabled = false; g.drawImage(trophy, x - h * 100 / 154, y - h, h * 200 / 154, h); g.restore(); } }
  // the four of them side by side
  function lineup(t, lit) {
    var n = show.list.length, cw = Math.min(104, 440 / n), x0 = W / 2 - cw * n / 2, f = H - 46;
    show.list.forEach(function (p, i) {
      var k = out(span(t, 80 + i * 90, 500)), x = x0 + cw * (i + 0.5), a = lit == null ? 1 : 0.35 + 0.65 * lit(i);
      fade(k * a, function () { pic(p, x, f - 26 + (1 - k) * 22, 74); plate(x - cw / 2 + 5, f - 26, cw - 10, 30, p.color); word(p.n.toUpperCase(), x, f - 17, 7, '#fff', 'center', cw - 18); word(p.school.toUpperCase(), x, f - 6, 6, '#ffe9b0', 'center', cw - 18); });
    });
  }
  function frame() {
    if (!show) return;
    var r = layer.getBoundingClientRect(), k = Math.min(3, r.width / W * Math.min(2, root.devicePixelRatio || 1)), w = Math.round(W * k), h = Math.round(w * r.height / Math.max(1, r.width));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; } H = W * r.height / Math.max(1, r.width);
    // tall windows keep the picture wide and centered
    var pad = 0; if (H > 320) { pad = (H - 300) / 2; H = 300; }
    g.setTransform(w / W, 0, 0, w / W, 0, pad * w / W); g.fillStyle = '#07060d'; g.fillRect(0, -pad, W, H + pad * 2); g.save(); g.beginPath(); g.rect(0, 0, W, H); g.clip();
    var now = root.performance.now(), dt = Math.min(0.05, (now - (show.tick || now)) / 1000), t = now - show.at, n = show.list ? show.list.length : 0, s = show.scene, floor = H - 46; show.tick = now;
    if (show.wait) hall(t, span(t, 0, 600));
    else if (s === 0) {
      hall(t, 1); cup(W / 2, floor + 6, 92, span(t, 200, 700)); crowd();
      fade(span(t, 500, 500), function () { word('THE HEISMAN TROPHY', W / 2, H * 0.17, 22, '#ffe08a', 'center', 350); word('YEAR ' + show.year + '     NEW YORK CITY', W / 2, H * 0.17 + 21, 9, '#fff', 'center'); });
      fade(span(t, 1300, 500), function () { word(n + ' FINALISTS. ONE WINNER.', W / 2, H * 0.17 + 36, 9, '#d9c7ff', 'center'); });
    } else if (s <= n) {
      var p = show.list[s - 1], a = out(span(t, 0, 520)), b = out(span(t, 160, 520)); hall(t, 1, [118]); crowd();
      fade(a, function () { badge(p, 118, floor - 74, 118, 0.22); pic(p, 118 - (1 - a) * 40, floor + 4, Math.min(138, floor - 26)); });
      fade(b, function () {
        var x = 214 + (1 - b) * 50, y = Math.max(32, H * 0.17); word('FINALIST ' + s + ' OF ' + n, x, y, 9, '#ffe08a'); plate(x - 4, y + 11, 250, 42, p.color);
        word(p.n.toUpperCase(), x + 6, y + 26, 17, '#fff', 'left', 194); word(p.pos + '     ' + p.school.toUpperCase(), x + 6, y + 43, 8, '#ffe9b0', 'left', 194); badge(p, x + 222, y + 32, 34);
        fade(span(t, 520, 400), function () { word('THIS SEASON', x + 2, y + 70, 8, '#c8b8e8'); p.line.split('   ').forEach(function (l, i) { word(l, x + 2, y + 85 + i * (p.line.split('   ').length > 3 ? 14 : 16), p.line.split('   ').length > 3 ? 11 : 12, '#fff', 'left', 240); }); });
        if (p.mine) fade(span(t, 900, 400), function () { word(p.mine === 'me' ? 'THAT IS YOU' : 'YOUR PLAYER', x + 246, y, 9, '#74e5bd', 'right'); });
      });
    } else if (s === n + 1) {
      var sweep = (Math.sin(t / 430) + 1) / 2 * (n - 1), cw = Math.min(104, 440 / n), sx = W / 2 - cw * n / 2 + cw * (sweep + 0.5); hall(t, 1.2, [sx]); lineup(t + 600, function (i) { return smooth(clamp(1.25 - Math.abs(i - sweep), 0, 1)); }); crowd();
      word('AND THE WINNER IS...', W / 2, Math.max(24, H * 0.13), 19 + Math.sin(t / 180) * 0.5, '#ffe08a', 'center');
      if (t > 3900) next();
    } else {
      var v = show.list[show.win], q = pop(span(t, 0, 620)); hall(t, 1.5, [118, 394]); fade(1 - span(t, 0, 420), function () { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); });
      show.bits.forEach(function (c) { c.x += (c.vx + Math.sin(now / 500 + c.a) * 12) * dt; c.y += c.vy * dt; c.a += c.spin * dt; if (c.y > H + 8 && t < 9000) { c.y = -8; c.x = Math.random() * W; } g.save(); g.translate(c.x, c.y); g.rotate(c.a); g.fillStyle = c.k ? c.k === 1 ? '#ffe08a' : '#ffffff' : css(mix(v.color, [255, 255, 255], 0.2)); g.fillRect(-c.w / 2, -c.h / 2, c.w, c.h); g.restore(); });
      badge(v, 118, floor - 74, 120, 0.25 * span(t, 100, 400)); g.save(); g.translate(118, floor + 4); g.scale(q, q); pic(v, 0, 0, Math.min(138, floor - 26)); g.restore();
      cup(394, floor + 6, Math.min(104, floor * 0.55) * out(span(t, 250, 600)), 1); crowd();
      fade(span(t, 300, 400), function () { word('HEISMAN TROPHY WINNER', 292, Math.max(18, H * 0.08), 9, '#ffe08a', 'center'); word(v.n.toUpperCase(), 292, Math.max(18, H * 0.08) + 21, 20, '#fff', 'center', 260); word(v.pos + '     ' + v.school.toUpperCase(), 292, Math.max(18, H * 0.08) + 39, 9, '#ffe9b0', 'center', 320); });
      fade(span(t, 900, 500), function () { // the vote
        var top = Math.max(18, H * 0.08) + 58, sum = show.list.reduce(function (z, f) { return z + Math.pow(f.pts, 2); }, 0) || 1, rows = show.list.slice().sort(function (a, b) { return a === v ? -1 : b === v ? 1 : b.pts - a.pts; }), best = Math.pow(rows[0].pts, 2) / sum;
        if (show.said) { var line = '', y = top + 6; g.font = font(9); ('"' + show.said + '"').split(' ').forEach(function (wd) { g.font = font(9); if (g.measureText(line + wd).width > 128) { word(line, 192, y, 9, '#fff'); y += 14; line = ''; } line += wd + ' '; }); word(line, 192, y, 9, '#fff'); }
        else rows.forEach(function (f, i) { var share = Math.pow(f.pts, 2) / sum, y = top + i * 18; word(f.n.split(' ').slice(1).join(' ').toUpperCase() || f.n.toUpperCase(), 192, y, 7, f === v ? '#ffe08a' : '#fff', 'left', 90); word(Math.round(share * 100) + '%', 318, y, 7, '#fff', 'right'); g.fillStyle = '#0008'; g.fillRect(192, y + 5, 126, 5); g.fillStyle = f === v ? '#ffe08a' : css(mix(f.color, [255, 255, 255], 0.35)); g.fillRect(192, y + 5, 126 * share / Math.max(share, best) * (share / Math.max(best, share)) * out(span(t, 1000 + i * 120, 700)), 5); });
      });
    }
    if (!show.wait && !show.asked && t > (s === n + 2 ? 3200 : 1800) && s !== n + 1) fade(0.55 + Math.sin(now / 350) * 0.3, function () { word(s === n + 2 && speechDue() ? 'TAP TO GIVE YOUR SPEECH' : 'TAP TO CONTINUE', W - 12, H - 10, 8, '#fff', 'right'); });
    g.restore(); root.requestAnimationFrame(frame);
  }
  function speechDue() { return show.first && !show.done && show.list[show.win].mine === 'me'; }

  // ---- When: once a year, resting on the hub --------------------------------------------------------------------
  function resting(m) {
    if (!m || !m.gmlco_mode || m.rbHS || R.online() || num(m.gmlintro) > 0 || root.room_get_name(root.g_pBuiltIn.get_current_room()) !== 'rm_home') return false;
    if (root.global && root.global.gmlexhibition || (root.GetWithArray(root.YYASSET_REF(0x4f)) || []).length || root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active()) return false;
    if (root.RBC27CareerWeek && root.RBC27CareerWeek.pending && root.RBC27CareerWeek.pending() || root.RBC27CareerOffseason && root.RBC27CareerOffseason.running()) return false;
    var home = root.RBC27Home && root.RBC27Home.state; if (home && (home.visible || home.away)) return false;
    return !Array.prototype.some.call(doc.querySelectorAll('.rbc-ui-screen'), function (n) { return n.id !== 'rbc-journey' && n.offsetWidth && n.offsetHeight; });
  }
  var calmFor = 0;
  root.setInterval(function () {
    try {
      if (show || !api.enabled || !R.on(ID)) return; var m = R.master(); if (!resting(m)) { calmFor = 0; return; }
      if (num(m.gmlweek) < 10 || num(get(holder(m), KEY)) === num(m.gmlyear, 1)) return;
      if (!night(m)) { A.season(m, num(m.gmlweek)); if (!night(m)) return; }
      if (++calmFor >= 2) { calmFor = 0; play(m); }
    } catch (e) { console.warn('[RL27] ceremony', e); }
  }, 700);
})(typeof window !== 'undefined' ? window : globalThis);
