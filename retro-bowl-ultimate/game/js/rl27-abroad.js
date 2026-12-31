/*
 * RL 27 GAMES OVERSEAS: the NFL in London, Munich, Rio, Paris, Mexico City, Madrid and
 * Melbourne. Who goes and when: rl27-abroad-core.js. Pictures: rl27-abroad-art.js.
 *
 * A neutral field with the league's shield, both teams' colors in the stands, flags
 * waving over them, the light of a kickoff over there (9:30 in the morning back home), and
 * a crowd that sings: before kickoff, after a touchdown and when the quarter turns. In
 * career the week opens with the flight and a choice about the jet lag, and your passport
 * keeps the stamps (MORE > GAME WEEK > PASSPORT). Main menu > GAME MODES > OVERSEAS plays
 * any two clubs in any of the cities.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27AbroadCore, A = root.RL27AbroadArt, S = root.RL27Stage, C = root.RBC27Career, H = root.RBC27Journey, U = root.RBC27UI, M = root.RBC27CareerMatchday, P = root.RBC27FranchiseMatch, D = root.RBDefense, doc = root.document, ID = 'rl27Abroad', rnd = Math.random; if (!R || !K || !A || !S || !C || !H || !U || !P || root.RL27Abroad) return;
  R.feature({id: ID, area: 'pro', name: 'RL 27 NFL games overseas', default: true, online: 'off'});
  var api = root.RL27Abroad = {enabled: true, trip: trip, city: city, sing: sing, hush: hush, start: start, open: open, get singing() { return now ? now.id : null; }, get friendly() { return friendly; }}, num = S.num, friendly = null, g = null, ids = {};
  function on() { return api.enabled && R.on(ID) && !R.online(); }
  function trip(s, week) { return on() ? K.trip(s, week) : null; } // read by the schedule
  function city(c) { try { c = c || R.controller(); var v = c && on() && P.matchVenue(c); return v && v.abroad && K.CITIES[v.abroad] || null; } catch (_) { return null; } }

  // ---- The light over there ---------------------------------------------------------------------------------------
  R.modifiers('lighting.slot').add(ID, function (v, ctx) { var q = city(ctx && ctx.controller); return q ? q.slot : v; });

  // ---- Flags over the stands, eight frames, each a little behind the next ------------------------------------------------------
  function spr(id) { if (ids[id] == null) ids[id] = root.sprite_add(A.flag(id).toDataURL('image/png'), 8, false, false, 3, 29); return ids[id]; }
  function flags() {
    var q = city(); if (!q) return; var c = R.controller(), t = root.performance.now() / 95, id = spr(q.id); root.draw_set_alpha(1); root.draw_set_color(16777215);
    for (var i = 0; i < 11; i++) { var x = 190 + i * 222, sway = Math.sin(t / 7 + i * 1.7) * 5; root.draw_sprite_ext(c, id, Math.floor(t + i * 3) % 8, x, 66 - (i % 2 ? 4 : 0), 2, 2, sway, 16777215, 1); }
  }
  (function () { var key = 'gml_Script_s_obj_controller_draw_begin', prev = root[key]; if (typeof prev !== 'function') return; var next = function () { var out = prev.apply(this, arguments); try { flags(); } catch (e) { console.warn('[RL27] flags', e); } return out; }; root[key] = next; var J = root.JSON_game; [J.Scripts].concat(J.GMObjects).forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (o[k] === prev) o[k] = next; }); }); if (R.layer) R.layer('s_obj_controller_draw_begin', ID, prev); })();

  // ---- The crowd sings: a few hundred people, more or less in tune -----------------------------------------------------------------
  var RATE = 22050, made = {}, now = null;
  function build(id) {
    var s = K.SONGS[id], beat = 60 / s.bpm, long = K.beats(id) * beat, O = root.OfflineAudioContext || root.webkitOfflineAudioContext, x = new O(1, Math.ceil((long + 1.6) * RATE), RATE), mix = x.createGain(), lim = x.createDynamicsCompressor(), i; mix.gain.value = 0.5; lim.threshold.value = -12; lim.ratio.value = 4; mix.connect(lim); lim.connect(x.destination);
    // The bowl: three late, dull copies.
    [[0.09, 0.3], [0.19, 0.2], [0.33, 0.13]].forEach(function (e) { var d = x.createDelay(1), f = x.createBiquadFilter(), v = x.createGain(); d.delayTime.value = e[0]; f.type = 'lowpass'; f.frequency.value = 1500; v.gain.value = e[1]; mix.connect(d); d.connect(f); f.connect(v); v.connect(lim); });
    // An "oh": the throat is a sawtooth, the mouth two bands.
    var throat = x.createGain(); [[430, 3.2, 1], [820, 4.5, 0.62], [2500, 5, 0.1]].forEach(function (f) { var b = x.createBiquadFilter(), v = x.createGain(); b.type = 'bandpass'; b.frequency.value = f[0]; b.Q.value = f[1]; v.gain.value = f[2]; throat.connect(b); b.connect(v); v.connect(mix); });
    var hiss = x.createBuffer(1, RATE, RATE), h = hiss.getChannelData(0); for (i = 0; i < h.length; i++) h[i] = rnd() * 2 - 1; var at = 0;
    s.n.forEach(function (n) {
      var t = at * beat, l = n[1] * beat; at += n[1]; if (!n[0]) return;
      [[-12, 0.24], [-12, 0.22], [-12, 0.2], [0, 0.17], [0, 0.15], [-12, 0.2], [-24, 0.1]].forEach(function (w) { var o = x.createOscillator(), v = x.createGain(), a = t + 0.01 + rnd() * 0.055, e = Math.max(a + 0.09, t + l - 0.02 + rnd() * 0.04), hz = 440 * Math.pow(2, (n[0] + w[0] - 69 + (rnd() - 0.5) * 0.34) / 12); o.type = 'sawtooth'; o.frequency.setValueAtTime(hz * 0.975, a); o.frequency.linearRampToValueAtTime(hz, a + 0.07); if (l > 0.6) o.frequency.linearRampToValueAtTime(hz * (1 + (rnd() - 0.5) * 0.012), e); v.gain.setValueAtTime(0, a); v.gain.linearRampToValueAtTime(w[1], a + 0.045); v.gain.setValueAtTime(w[1] * 0.9, Math.max(a + 0.05, e - 0.05)); v.gain.linearRampToValueAtTime(0, e); o.connect(v); v.connect(throat); o.start(a); o.stop(e + 0.02); });
    });
    // Feet on the seats and hands in the air.
    var steps = Math.floor(K.beats(id) * 4); for (i = 0; i < steps; i++) { var ch = s.drum[i % 16], t = i * beat / 4; if (ch === 'x') { var o = x.createOscillator(), v = x.createGain(); o.frequency.setValueAtTime(105, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.13); v.gain.setValueAtTime(0.75, t); v.gain.exponentialRampToValueAtTime(0.001, t + 0.24); o.connect(v); v.connect(mix); o.start(t); o.stop(t + 0.25); } else if (ch === 'o') for (var k = 0; k < 3; k++) { var b = x.createBufferSource(), f = x.createBiquadFilter(), u = x.createGain(), q = t + rnd() * 0.03; b.buffer = hiss; f.type = 'bandpass'; f.frequency.value = 1100 + k * 420; f.Q.value = 1.1; u.gain.setValueAtTime(0.3, q); u.gain.exponentialRampToValueAtTime(0.001, q + 0.09); b.connect(f); f.connect(u); u.connect(mix); b.start(q, rnd() * 0.8); b.stop(q + 0.1); } }
    return x.startRendering();
  }
  function sounds() { try { return num(root.ds_map_find_value(R.master().gmlmap_options, 'op_soundfx')) > 0; } catch (_) { return false; } }
  function sing(id, loud) {
    var ctx = root.g_WebAudioContext; if (!ctx || !K.SONGS[id] || !sounds()) return false; hush(0.2); var me = now = {id: id}; if (!made[id]) made[id] = build(id).catch(function (e) { delete made[id]; throw e; });
    made[id].then(function (buf) { if (now !== me) return; var s = ctx.createBufferSource(), v = ctx.createGain(); s.buffer = buf; v.gain.setValueAtTime(0, ctx.currentTime); v.gain.linearRampToValueAtTime(loud || 0.42, ctx.currentTime + 0.7); s.connect(v); v.connect(ctx.destination); s.start(); me.s = s; me.v = v; s.onended = function () { if (now === me) now = null; }; }).catch(function (e) { if (now === me) now = null; console.warn('[RL27] crowd song', e); }); return true;
  }
  function hush(over) { var n = now; now = null; if (!n || !n.v) return; try { var c = n.v.context, t = c.currentTime, d = over || 1.6; n.v.gain.cancelScheduledValues(t); n.v.gain.setValueAtTime(n.v.gain.value, t); n.v.gain.linearRampToValueAtTime(0, t + d); n.s.stop(t + d + 0.05); } catch (_) {} }
  R.modifiers('match.step').add(ID, function (v, c) {
    try {
      if (!c || !c.gmlteam_score) return v; if (!g || g.c !== c) { if (g) hush(0.3); g = {c: c, q: city(c), n: 0, score: 0, quarter: 1, down: 0}; if (g.q) sing(g.q.id, 0.5); } if (!g.q) return v; g.n++;
      var sum = num(c.gmlteam_score[0]) + num(c.gmlteam_score[1]), qt = num(c.gmlquarter, g.quarter); if (sum >= g.score + 6) sing(g.q.id, 0.5); else if (qt !== g.quarter && qt > 0) sing(g.q.id, 0.38); g.score = sum; g.quarter = qt;
      var b = D && D.ball && D.ball(), live = num(c.gmlstate) === 2 && b && num(b.gmlstate) > 0; if (live && now && now.v && ++g.down > 90) { g.down = 0; hush(2.2); } else if (!live) g.down = 0; // the ball is live: they stop to watch
    } catch (e) { console.warn('[RL27] overseas', e); } return v;
  });

  // ---- Career: the week you fly ------------------------------------------------------------------------------------------------------
  function book(j) { return j.abroad27 || (j.abroad27 = {seen: '', call: null, stamps: {}}); }
  function away(x) { try { var st = root.RBC27ProLeague.state(), q = x.pro; if (!on() || !q || q.finished || !(q.opponent >= 0)) return null; var t = K.trip(st, q.week); if (!t || t.game.home !== q.club && t.game.away !== q.club) return null; return {k: q.year + '.' + q.week, id: t.abroad, city: K.CITIES[t.abroad], foe: q.opponent, club: q.club, week: q.week}; } catch (_) { return null; } }
  function cover(im, t, id) { var G = S.g, z = 2 + Math.min(1, t / 9000) * 0.05, w = im.width * z, h = im.height * z, y = Math.max(0, S.H - h); G.imageSmoothingEnabled = false; G.fillStyle = '#17181d'; G.fillRect(0, 0, S.W, S.H); if (S.H > h) z = S.H / im.height; w = im.width * z; h = im.height * z; G.drawImage(im, Math.round((S.W - w) / 2), Math.round((S.H - h) / 2), Math.round(w), Math.round(h)); }
  function bar(x, y, w, h, a) { S.g.fillStyle = 'rgba(12,14,24,' + (a || 0.78) + ')'; S.g.fillRect(x, y, w, h); }
  var clouds = null;
  function flight(t, o) { // up through the clouds, left to right
    var G = S.g, y, i; G.imageSmoothingEnabled = false; for (y = 0; y < S.H; y += 6) { var k = y / S.H; G.fillStyle = 'rgb(' + [60 + 120 * k, 120 + 90 * k, 200 + 40 * k].map(Math.round) + ')'; G.fillRect(0, y, S.W, S.H - y); } if (!clouds) clouds = A.canvas(70, 30, function (p) { A.cloud(p, 2, 18, 3, 'rgba(255,255,255,.92)'); });
    for (i = 0; i < 9; i++) { var far = i % 3, sp = [0.02, 0.045, 0.09][far], w = [70, 110, 170][far], X = ((i * 97 - t * sp) % (S.W + w) + S.W + w) % (S.W + w) - w; G.globalAlpha = [0.5, 0.75, 1][far]; if (far < 2) G.drawImage(clouds, X, S.H * (0.1 + (i * 0.23) % 0.8), w, w * 0.43); } G.globalAlpha = 1;
    var im = A.plane(o.a, o.b), pw = 222, px = -240 + (S.W * 0.5 + 240 - pw / 2) * S.out(S.span(t, 0, 2200)) + Math.sin(t / 900) * 4, py = S.H * 0.42 + Math.sin(t / 700) * 5 - 48; G.drawImage(im, px, py, pw, 96); if (o.crest && o.crest.img) S.badge(o.crest.img, px + 40, py + 36, 17); for (i = 2; i < 9; i += 3) { X = ((i * 97 - t * 0.09) % (S.W + 170) + S.W + 170) % (S.W + 170) - 170; G.globalAlpha = 0.85; G.drawImage(clouds, X, S.H * 0.76 + i * 3, 170, 73); } G.globalAlpha = 1;
  }
  function show(x, e) {
    if (S.active) return false; var b = book(x.j), q = e.city, me = S.club(e.club), foe = S.club(e.foe), ca = S.crest(e.club, true), cb = S.crest(e.foe, true), im = A.place(e.id), got = null; b.seen = e.k; H.save();
    return S.open({label: 'Game in ' + q.n, done: function () { hush(1.2); if (H.current && H.current()) H.refresh(); }, scenes: [
      {hold: 1500, sound: 'open', draw: function (t) { flight(t, {a: '#' + me.primary, b: '#' + (me.secondary || 'ffffff'), crest: ca}); S.fade(S.span(t, 1300, 400), function () { S.word('PACK YOUR BAGS', S.W / 2, 28, 24, '#fff', 'center', 440); bar(100, S.H - 40, 280, 26); S.word(q.hours + ' HOURS TO ' + q.n, S.W / 2, S.H - 27, 11, '#ffe08a', 'center', 270); }); }},
      {hold: 1900, sound: 'slam', enter: function () { sing(e.id, 0.3); }, picks: ['early', 'sleep', 'city'].map(function (k) { return {t: K.FLY[k].t, go: function () { got = K.fly(k, rnd()); b.call = {k: e.k, legs: got.legs, d: got.d, id: k}; if (got.fans) { var F = root.RL27Fans; if (F && F.apply) F.apply(x.s, {fans: F.shares(1.5, num(x.j.social && x.j.social.fans))}); } H.save(); }}; }), draw: function (t) {
        cover(im, t); S.word(q.n, S.W / 2, 26, 30 * S.pop(S.span(t, 0, 420)), '#fff', 'center', 440); S.fade(S.span(t, 500, 350), function () { bar(70, 46, 340, 62); if (ca.img) S.badge(ca.img, 98, 77, 21); if (cb.img) S.badge(cb.img, 382, 77, 21); S.word(me.mascot.toUpperCase() + ' VS ' + foe.mascot.toUpperCase(), S.W / 2, 59, 11, '#fff', 'center', 220); S.word(q.at.toUpperCase(), S.W / 2, 75, 8, '#cfe3ff', 'center', 220); S.word(q.et.replace(' ET', '') + ' BACK HOME, ' + q.local + ' HERE', S.W / 2, 91, 8, '#ffe08a', 'center', 224); }); S.fade(S.span(t, 1200, 350), function () { bar(110, 114, 260, 20); S.word('HOW DO YOU BEAT THE JET LAG?', S.W / 2, 124.5, 9, '#fff', 'center', 250); }); }},
      {hold: 800, sound: 'chime', draw: function (t) { cover(im, t + 4000); var k = got || K.fly('early'), up = k.legs > 1; bar(50, S.H * 0.34, 380, 58); S.word(up ? 'FRESH LEGS' : 'TIRED LEGS', S.W / 2, S.H * 0.34 + 20, 17, up ? '#8fe08a' : '#ffb08a', 'center', 360); S.word(k.d, S.W / 2, S.H * 0.34 + 42, 8.5, '#fff', 'center', 366); }}
    ]});
  }
  S.wait('abroad', function () { if (!on()) return false; var x = H.context && H.context(); if (!x || !x.pro || x.setup || !x.pro.player) return false; var e = away(x); if (!e || book(x.j).seen === e.k) return false; return show(x, e); });
  api.show = show; api.away = away; api.cover = function (id, t) { cover(A.place(id), t); };
  function live() { try { var c = R.controller(); if (g && g.c === c && g.legs !== undefined) return g.legs; var q = city(c), s = q && M && M.careerMatch() && C.state(R.master()), b = s && s.journey && s.journey.abroad27, L = root.RBC27ProLeague && root.RBC27ProLeague.state(), v = b && b.call && L && b.call.k === L.year + '.' + L.week ? b.call.legs : 1; if (g && g.c === c) g.legs = v; return v; } catch (_) { return 1; } }
  R.modifiers('ratings.matchSetup').add(ID, function (v, ctx) { var p = ctx && ctx.player, k; if (p && num(p.gmlmy_accel) > 0 && city(ctx.cont) && (k = live()) !== 1) try { if (M.mine(p, ctx.cont)) p.gmlmy_accel = num(p.gmlmy_accel) * k; } catch (_) {} return v; });
  R.matchEnd.listen('rl27/abroad', {pro: true, before: function () { hush(1.5); try { var c = R.controller(), q = city(c), h, L; if (!q || !M || !M.careerMatch()) return null; h = num(c.gmlhuman_team); L = root.RBC27ProLeague.state(); return {id: q.id, us: num(c.gmlteam_score[h]), them: num(c.gmlteam_score[1 - h]), foe: String(c.gmlteam_name && c.gmlteam_name[1 - h] || ''), k: L.year + '.' + L.week}; } catch (_) { return null; } }, after: function (_, e) { g = null; if (!e) return; // the league writes its own week first
    (function go(n) { if (P.active() && n < 400) return root.setTimeout(function () { go(n + 1); }, 150); try { stamp(e); } catch (x) { console.warn('[RL27] passport', x); } })(0); }});
  function stamp(e) { var s = C.state(R.master()), b; if (!s || !s.journey) return; b = book(s.journey); var o = b.stamps[e.id] || (b.stamps[e.id] = {w: 0, l: 0}); if (o.k === e.k) return; o.k = e.k; o[e.us > e.them ? 'w' : 'l']++; o.last = e.us + '-' + e.them + ' vs ' + e.foe; b.call = null; H.save(); } api.stamp = stamp;

  // ---- The passport ----------------------------------------------------------------------------------------------------------------------
  function thumb(id) { return ids['t' + id] || (ids['t' + id] = A.place(id).toDataURL('image/png')); } function small(id) { return ids['s' + id] || (ids['s' + id] = A.flat(id).toDataURL('image/png')); }
  function pic(u, x, y, w, h, more) { return '<img alt="" src="' + u + '" style="position:absolute;pointer-events:none;image-rendering:pixelated;object-fit:cover;' + U.at(x, y, w, h) + (more || '') + '">'; }
  function stamps(x) { var b = x.j.abroad27; return b ? Object.keys(b.stamps).length : 0; }
  function line(x) { var e = away(x), n = stamps(x), m; if (e) return 'This week. ' + e.city.n; if (n) return n + (n === 1 ? ' stamp' : ' stamps') + ' so far'; m = next(x); return m ? m.city.n + ' in week ' + m.week : 'Seven cities. No stamps yet.'; }
  function next(x) { try { var st = root.RBC27ProLeague.state(), m = K.mine(st); return m && x.pro && m.week >= x.pro.week ? {city: K.CITIES[m.id], week: m.week} : null; } catch (_) { return null; } }
  H.page('passport27', function (x) {
    var b = x.j.abroad27 || {stamps: {}}, T = H.ui.text, B = H.ui.box, m = next(x), out = ''; K.ORDER.forEach(function (id, i) { var X = 10 + i % 4 * 116, y = 36 + Math.floor(i / 4) * 98, q = K.CITIES[id], o = b.stamps[id]; out += B(X, y, 112, 94) + pic(thumb(id), X + 3, y + 3, 106, 50, o ? '' : ';filter:grayscale(1) brightness(.55)') + pic(small(id), X + 6, y + 6, 21, 14) + T(q.n, X, y + 56, 112, 14, 8.5, o ? '#ffda76' : '#cbc4df', 'center') + T(o ? o.w + '-' + o.l : 'NOT YET', X, y + 71, 112, 18, o ? 12 : 8, o ? '#fff' : '#8d86a6', 'center'); });
    out += B(358, 134, 112, 94) + T(m ? 'NEXT TRIP' : 'THIS SEASON', 358, 146, 112, 14, 8, '#cbc4df', 'center') + T(m ? m.city.n : 'NO MORE TRIPS', 358, 164, 112, 18, m ? 11 : 8.5, '#77e0b1', 'center') + T(m ? 'WEEK ' + m.week : 'New city next year', 358, 186, 112, 14, 8, '#fff', 'center') + T('One trip a season. Your week away is on the schedule.', 10, 236, 460, 14, 7.5, '#cbc4df', 'center'); return {title: 'PASSPORT', extra: out};
  });
  if (root.RL27Story) root.RL27Story.add({t: 'PASSPORT', page: 'passport27', show: function (x) { return on() && !!x.pro && !x.setup; }, line: line});

  // ---- GAME MODES > OVERSEAS ----------------------------------------------------------------------------------------------------------------
  var page = null, st = null, acts = [], at = U.at, gp = U.gp, F = root.RBC27FranchiseCore;
  function start(id, us, them) {
    var q = K.CITIES[id]; if (!q || us === them || friendly || !F) return Promise.resolve(false); friendly = {id: id, us: us, them: them};
    return F.ensureRosters().then(function () {
      var s = F.create(us, 'Coach', Math.floor(rnd() * 1e9)), w = q.weeks[0]; s.week = w; s.phase = 'season'; s.pendingResult = null; s.rl27Trip = id; s.weeks[w - 1] = [{home: us, away: them, h: null, a: null}]; try { s.difficulty = root.RBC27Difficulty.setting(); s.realism = root.RBC27Difficulty.realismOn(); s.matchLength = num(R.master().gmlop_matchlength); } catch (_) {}
      var clubs = s.teams.map(function (_, i) { return root.RBC27Franchise.club(i); }), kicked = true; if (root.RL27Modes && root.RL27Modes.close) root.RL27Modes.close(); if (root.RBC27Home) root.RBC27Home.close(); P.play(s, clubs, function (score, error) { friendly = null; kicked = false; hush(0.5); var back = function () { if (root.RBC27Home) try { root.RBC27Home.open(); } catch (_) {} if (root.RL27Modes) root.RL27Modes.open(); }; root.setTimeout(function () { if (!score) { if (error) console.warn('[RL27] overseas', error); return back(); } result(id, us, them, [num(score[1]), num(score[0])], back); }, 450); }); return kicked;
    }).catch(function (e) { friendly = null; console.warn('[RL27] overseas', e); return false; });
  }
  function result(id, us, them, s, done) {
    var win = s[0] > s[1], tie = s[0] === s[1], w = S.club(win ? us : them), im = A.place(id), pic1 = S.crest(win ? us : them, true); if (S.open({label: 'Overseas result', done: done, scenes: [{hold: 1000, sound: win ? 'win' : 'low', enter: function () { if (win) S.confetti(['#' + w.primary, '#' + w.secondary, '#ffffff'].concat(K.CITIES[id].flag), 120); }, draw: function (t) { cover(im, t); S.g.fillStyle = 'rgba(10,12,26,.45)'; S.g.fillRect(0, 0, S.W, S.H); if (pic1.img) S.badge(pic1.img, S.W / 2, S.H * 0.4, 30 + 20 * S.out(S.span(t, 60, 500))); S.word(tie ? 'ALL SQUARE' : w.mascot.toUpperCase() + (/S$/i.test(w.mascot) ? ' WIN IN ' : ' WINS IN ') + K.CITIES[id].n, S.W / 2, 26, 21, '#ffe08a', 'center', 450); S.word(s[0] + ' - ' + s[1], S.W / 2, S.H * 0.72, 34, '#fff', 'center'); }}]}) === false) done();
  }
  function T(t, x, y, w, s, c, al) { return '<div style="position:absolute;pointer-events:none;white-space:nowrap;overflow:hidden;' + at(x, y, w, s + 5) + ';font-size:' + gp(s) + ';line-height:' + gp(s + 5) + ';color:' + (c || '#fff') + ';text-align:' + (al || 'left') + '">' + U.esc(String(t)) + '</div>'; }
  function box(x, y, w, h, c) { return '<div style="position:absolute;pointer-events:none;' + at(x, y, w, h) + ';background:' + c + '"></div>'; }
  function Bn(t, x, y, w, h, fn, fill, s, label) { acts.push(fn); return U.button(t, {attrs: {'data-n': acts.length - 1, 'aria-label': label || t, style: at(x, y, w, h) + ';font-size:' + gp(s || 8) + (fill ? ';background:' + fill : '')}}); }
  function open() {
    if (!st) { var a = Math.floor(rnd() * 32), b = (a + 1 + Math.floor(rnd() * 31)) % 32; st = {id: null, us: a, them: b}; } st.id = null; st.busy = false;
    if (!page) { page = doc.createElement('div'); page.id = 'rl27-abroad'; page.className = 'rbc-ui-screen'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Games overseas'); page.style.cssText = 'z-index:2147483610;--rbc-ui-fill:#10182c;background:#10182c;color:#fff'; page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'), f = b && acts[Number(b.dataset.n)]; if (f) f(); }); ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); doc.body.appendChild(page); }
    page.style.display = 'flex'; draw();
  }
  function shut() { hush(0.4); if (page) { page.style.display = 'none'; page.innerHTML = ''; } }
  function step(k, d) { do st[k] = (st[k] + d + 32) % 32; while (st.us === st.them); draw(); }
  var crests = {};
  function side(k, X) {
    var id = st[k], c = root.RBC27Franchise.club(id), cr = crests[id] || (crests[id] = S.crest(id, true)), u = null; try { if (cr && cr.img) u = cr.img.src || cr.img.toDataURL('image/png'); } catch (_) {} if (!u && !side.wait) { side.wait = root.setTimeout(function () { side.wait = 0; if (page && page.style.display !== 'none' && st && st.id) draw(); }, 500); }
    return box(X, 120, 200, 100, '#1a2440') + box(X, 120, 200, 4, '#' + c.primary) + T(k === 'us' ? 'YOU' : 'THEM', X, 127, 200, 8, k === 'us' ? '#8fe08a' : '#cbd6ee', 'center') + (u ? pic(u, X + 70, 141, 60, 50, ';object-fit:contain') : '') + T(c.mascot.toUpperCase(), X + 36, 197, 128, 11, '#fff', 'center') + Bn('<', X + 6, 148, 34, 36, function () { step(k, -1); }, '#2a3a66', 12, 'Previous team') + Bn('>', X + 160, 148, 34, 36, function () { step(k, 1); }, '#2a3a66', 12, 'Next team');
  }
  function draw() {
    acts = []; var o = box(0, 0, 480, 28, '#0a1020') + T('OVERSEAS', 12, 6, 240, 12, '#ffd45a') + box(0, 28, 480, 1.5, '#5a8ff0') + Bn('BACK', 414, 5, 58, 19, function () { if (st.id) { st.id = null; hush(0.4); draw(); } else shut(); }, null, 7), q = st.id && K.CITIES[st.id];
    if (!q) { o += T('WHERE IS THE GAME?', 200, 10, 206, 7, '#cbd6ee', 'right'); K.ORDER.forEach(function (id, i) { var X = (i < 4 ? 8 : 66) + (i < 4 ? i : i - 4) * 117, y = i < 4 ? 38 : 152, c = K.CITIES[id]; o += Bn('', X, y, 112, 106, function () { st.id = id; sing(id, 0.32); draw(); }, '#1a2440', 8, c.n) + pic(thumb(id), X + 4, y + 4, 104, 56) + pic(small(id), X + 7, y + 7, 21, 14) + T(c.n, X, y + 64, 112, 10, '#fff', 'center') + T(c.local + ' KICKOFF', X, y + 82, 112, 6.5, '#ffd45a', 'center'); }); }
    else o += T('PICK THE TEAMS', 200, 10, 206, 7, '#cbd6ee', 'right') + pic(thumb(st.id), 12, 36, 146, 76) + pic(small(st.id), 168, 40, 33, 22) + T(q.n, 208, 41, 260, 17, '#fff') + T(q.at, 168, 70, 300, 8.5, '#cbd6ee') + T(q.local + ' there, ' + q.et.replace(' ET', '') + ' in New York', 168, 85, 300, 7.5, '#ffd45a') + T('They sing ' + q.song + '.', 168, 99, 300, 7.5, '#cbd6ee') + side('us', 12) + T('VS', 212, 160, 56, 15, '#ffd45a', 'center') + side('them', 268) + Bn(st.busy ? 'LOADING...' : 'KICK OFF', 150, 227, 180, 36, function () { if (st.busy) return; st.busy = true; draw(); start(st.id, st.us, st.them).then(function (ok) { st.busy = false; if (ok) shut(); else if (page.style.display !== 'none') draw(); }); }, '#1f7a4c', 12);
    page.innerHTML = '<div class="rbc-ui-stage">' + o + '</div>';
  }
  if (root.RL27Modes) root.RL27Modes.add({id: 'abroad', n: 7, t: 'OVERSEAS', d: 'LONDON, RIO, MUNICH', c: '#5a9ad8', fresh: 1, ink: {w: '#f6f8fc', r: '#d8283c', g: '#a9b6c8', k: '#2c4460', c: '#ffffff', y: '#ffe08a', b: '#3f9a5c'}, art: ['..cccc..............yy..', '.cccccc............yyyy.', '..r.....................', '..rr..............cccc..', '..rrr............cccccc.', '..wwwwwwwwwwwwwwww......', '.gwwkwkwkwkwkwkwwkkw....', '..rrrrrrrrrrrrrrrrwww...', '....ggggwwwggggggg......', '......gwwwwg............', '.....gwwwg..............', 'bb...gggg.....bbbb....bb', 'bbbbbbbbbbbbbbbbbbbbbbbb'], open: open});
})(typeof window !== 'undefined' ? window : globalThis);
