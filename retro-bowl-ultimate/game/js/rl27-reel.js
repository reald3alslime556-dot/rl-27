/*
 * RL 27 highlight reel: your best ten plays, saved as they really happened.
 *
 * Every play is recorded (where all the men and the ball were, ten times a
 * second). When it was yours and it was big it is kept: journey.reel27 has
 * the list, localStorage 'rl27-reel:<career>:<play>' has the movement, on this
 * device only. HIGHLIGHT REEL (phone, MY STORY) plays them back with the
 * little figures, and the best three run at your Hall of Fame night.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, S = root.RL27Stage, K = root.RL27ReelCore, F = root.RL27Film, M = root.RBC27CareerMatchday, H = root.RBC27Journey, C = root.RBC27Career, ID = 'rl27Reel'; if (!R || !D || !S || !K || !F || !M || !H || !C || root.RL27Reel) return;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 highlight reel', default: true, online: 'off'});
  var api = root.RL27Reel = {enabled: true, scenes: scenes, list: function (s) { return s && s.journey && s.journey.reel27 && s.journey.reel27.list || []; }, show: show, last: null}, num = S.num, rec = null, tick = 0;
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function state() { var h = root.global && root.global.rbCareerHS, m = R.master(); if (h && h.stage === 'game') return h; if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return C.playerSeason(m) ? C.state(m) : null; } catch (_) { return null; } }
  function off(c) { var m = R.master(), T = root.RBC27CareerStart; return !api.enabled || !R.on(ID) || R.online() || !m || num(m.gmlgamepractice) || T && T.practice && T.practice() || root.RL27OT7 && root.RL27OT7.live || root.RL27Commentary && root.RL27Commentary.practice(c); }
  function put(k, v) { try { if (v == null) root.localStorage.removeItem(k); else root.localStorage.setItem(k, v); return true; } catch (_) { return false; } }
  function key(r, id) { return 'rl27-reel:' + r.id + ':' + id; }

  // ---- Recording ----------------------------------------------------------------------------------------
  function start(c) { var men = list(0x6c).concat(list(0x6d)).slice(0, 24), me = men.filter(function (p) { return M.mine(p, c); })[0] || null; rec = {play: num(c.gmlplaystart_time), men: men, off: men.map(function (p) { return p.gmloffense ? 1 : 0; }), me: me, frames: [], thrown: false, done: 0, scrim: num(c.gmlx_scrim), dir: num(c.gmldrivedir) === -1 ? -1 : 1, poss: num(c.gmlpossession), score: [num(c.gmlteam_score[0]), num(c.gmlteam_score[1])]}; }
  function shot(b) { var h = -1; rec.men.forEach(function (p, i) { if (b.gmlholder && b.gmlholder !== -4 && (p === b.gmlholder || p.id === b.gmlholder)) h = i; }); rec.frames.push({b: [num(b.x), num(b.y), Math.max(0, num(b.gmlz))], h: h, m: rec.men.map(function (p) { return p.gmldead ? null : [num(p.x), num(p.y)]; })}); if (rec.frames.length > 110) rec.frames.shift(); }
  function step(c) {
    tick++; if (rec && rec.done === 1 && (num(c.gmlstate) !== 2 && num(c.gmlstate) !== 10 || rec.play !== num(c.gmlplaystart_time))) { rec.done = 2; if (rec.keep) save(c, rec.keep); } // you tapped past the celebration
    if (num(c.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt) return; var b = D.ball(), s = b ? num(b.gmlstate) : -1; if (!b) return; if ([0, 1, 18].indexOf(s) >= 0) { if (rec && rec.play !== num(c.gmlplaystart_time)) rec = null; return; }
    if (!rec || rec.play !== num(c.gmlplaystart_time)) { if (off(c) || !state()) return; start(c); } if (rec.done > 1) return; if (s === 3) rec.thrown = true; if (tick % 6 === 0) shot(b);
    if (!rec.done && [4, 6, 9, 11].indexOf(s) >= 0) { var p = judge(c, b, s); if (s === 9 && !p) return; if (s === 9) { rec.pick = p; if (!rec.wait) rec.wait = tick + 90; if (tick < rec.wait) return; } if (s !== 9 && rec.pick) { p = rec.pick; if (s === 6) { p.kind = 'inttd'; p.worth = K.worth(p); } } rec.done = 1; rec.keep = p; rec.until = tick + 36; }
    if (rec.done === 1 && tick >= rec.until) { rec.done = 2; if (rec.keep) save(c, rec.keep); }
  }
  function judge(c, b, s) {
    var me = rec.me, man = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0], p = null, human = num(c.gmlhuman_team), y = (num(s === 4 ? b.gmlxdead : b.x) - rec.scrim) * rec.dir / 20, qb = me && me.gmloffense && num(me.gmlposition) === 1; if (!me) return null;
    if (s === 6 && man && man.gmloffense && (man === me || qb && rec.thrown)) p = {kind: 'td', yards: rec.dir > 0 ? (2300 - rec.scrim) / 20 : (rec.scrim - 300) / 20};
    else if (s === 4 && man && man.gmloffense && (man === me || qb && rec.thrown) && y >= 20) p = {kind: 'gain', yards: y};
    else if (s === 9 && man === me && !me.gmloffense) p = {kind: 'int'}; else if (s === 11 && !me.gmloffense && Math.hypot(num(me.x) - num(b.x), num(me.y) - num(b.y)) < 30) p = {kind: 'sack'};
    if (!p) return null; p.pass = rec.thrown; p.qb = !!qb; var game = root.RL27Commentary && root.RL27Commentary.game && root.RL27Commentary.game() || {}, us = rec.score[human], them = rec.score[1 - human]; p.late = num(c.gmlquarter) >= 4 && num(c.gmlminutes) * 60 + num(c.gmlseconds) <= 60 || num(c.gmlquarter) > 4; p.ahead = p.kind === 'td' && us <= them && us + 7 > them; p.big = /title|semi|playoff|bowl/.test(game.kind || ''); p.rivalry = !!(c.rl27Bad && c.rl27Bad.o); p.worth = K.worth(p); return p.worth ? p : null;
  }
  function save(c, p) {
    var s = state(), human = num(c.gmlhuman_team), L = root.RL27Locker, j, r, w, h = root.global.rbCareerHS; if (!s || !L) return; j = s.journey || (s.journey = {}); r = j.reel27 || (j.reel27 = {id: Date.now().toString(36), n: 0, list: []}); p.id = ++r.n; w = L.who(s); var a = L.look(human), z = L.look(1 - human);
    Object.assign(p, {me: rec.men.indexOf(rec.me), men: rec.men.length, off: rec.off.join(''), mine: rec.me.gmloffense ? 1 : 0, dir: rec.dir, scrim: rec.scrim, kits: [[a.shirt, a.helmet, a.pants], [z.shirt, z.helmet, z.pants]], us: a.name || String(c.gmlteam_name[human]), them: z.name || String(c.gmlteam_name[1 - human]), who: w.last, lvl: h && h.stage === 'game' ? 'HIGH SCHOOL' : root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active() ? 'NFL' : 'COLLEGE', q: num(c.gmlquarter)}); delete p.pass0;
    var out = K.add(r.list, p); if (!out.in) return; if (!put(key(r, p.id), K.pack(rec.frames))) return; out.drop.forEach(function (id) { put(key(r, id), null); }); r.list = out.list; api.last = p;
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] reel', e); rec = null; } return v; });

  // ---- Playing it back ------------------------------------------------------------------------------------
  var SKIN = ['#8a5a3c', '#5b3a28', '#c48a5e', '#e0ac84'], Z = 1.15;
  function turf(cx, cy, a, b) {
    var g = S.g, W = S.W, Hh = S.H, x, i; function X(v) { return (v - cx) * Z + W / 2; } function Y(v) { return (v - cy) * Z + Hh / 2; } g.fillStyle = '#17361d'; g.fillRect(0, 0, W, Hh);
    for (i = 0; i < 26; i++) { g.fillStyle = i % 2 ? '#2f7a38' : '#2b7133'; g.fillRect(X(300 + i * 100 - 300), Y(118), 100 * Z + 1, 364 * Z); } g.fillStyle = b[0]; g.fillRect(X(100), Y(118), 200 * Z, 364 * Z); g.fillRect(X(2300), Y(118), 200 * Z, 364 * Z);
    g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(X(100), Y(114), 2400 * Z, 4 * Z); g.fillRect(X(100), Y(482), 2400 * Z, 4 * Z); for (x = 300; x <= 2300; x += 100) g.fillRect(X(x) - 1, Y(118), 2, 364 * Z); for (x = 300; x < 2300; x += 20) { g.fillRect(X(x), Y(236), 1, 4 * Z); g.fillRect(X(x), Y(360), 1, 4 * Z); }
    for (x = 500; x < 2300; x += 200) { var n = Math.round((x - 300) / 20); S.word(n > 50 ? 100 - n : n, X(x), Y(172), 15, 'rgba(255,255,255,.7)', 'center'); S.word(n > 50 ? 100 - n : n, X(x), Y(428), 15, 'rgba(255,255,255,.7)', 'center'); } return [X, Y];
  }
  function mix(a, b, k) { return a + (b - a) * k; }
  function reel(r, p) { // {draw, ms} for one play
    var raw = null; try { raw = root.localStorage.getItem(key(r, p.id)); } catch (_) {} if (!raw) return null; var f = K.unpack(raw, p.men), n = f.length, cam = null; if (n < 5) return null; f = f.slice(Math.max(0, n - 75)); n = f.length;
    var kits = p.kits.map(function (k) { return {shirt: k[0], helmet: k[1], pants: k[2]}; }), ms = n * 100 + 1100;
    return {ms: ms, draw: function (t) {
      var u = Math.max(0, t - 500) / 100, slow = n - 12; if (u > slow) u = slow + (u - slow) * 0.55; u = Math.min(n - 1.001, u); var i = Math.floor(u), k = u - i, a = f[i], b = f[Math.min(n - 1, i + 1)], bx = mix(a.b[0], b.b[0], k), by = mix(a.b[1], b.b[1], k), bz = mix(a.b[2], b.b[2], k), g = S.g; if (!cam || t < 40) cam = [bx, by]; cam[0] += (bx - cam[0]) * 0.12; cam[1] += (by - cam[1]) * 0.08; var V = turf(Math.max(90 + S.W / 2 / Z, Math.min(2510 - S.W / 2 / Z, cam[0])), Math.max(104 + S.H / 2 / Z - 10, Math.min(494 - S.H / 2 / Z + 32, cam[1])), kits[0], p.mine ? p.kits[1] : p.kits[0]), men = [];
      f[0].m.forEach(function (_, q) { var m0 = a.m[q], m1 = b.m[q] || m0; if (!m0) return; var dx = m1[0] - m0[0], dy = m1[1] - m0[1], v = Math.hypot(dx, dy); men.push({x: mix(m0[0], m1[0], k), y: mix(m0[1], m1[1], k), v: v, dx: dx, q: q, mine: (p.off.charAt(q) === '1') === !!p.mine}); });
      men.sort(function (m, z) { return m.y - z.y; }).forEach(function (m) { var x = V[0](m.x), y = V[1](m.y); if (x < -30 || x > S.W + 30 || y < -20 || y > S.H + 50) return; var has = a.h === m.q; if (m.q === p.me) { g.strokeStyle = '#ffe08a'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y, 12, 4, 0, 0, 7); g.stroke(); } F.man(F.pose(m.v < 1.2 ? 'set' : has ? 'carry' : 'run', t / 420 + m.q * 0.27), Object.assign({skin: SKIN[m.q % 4]}, kits[m.mine ? 0 : 1]), x, y, 1.45, m.dx < -0.5 || Math.abs(m.dx) <= 0.5 && (p.off.charAt(m.q) === '1' ? p.dir < 0 : p.dir > 0)); if (m.q === p.me) S.word(p.who.toUpperCase(), x, y - 31, 7, '#ffe08a', 'center'); });
      if (a.h < 0 || b.h < 0) F.ball(V[0](bx), V[1](by) - 8 - bz * Z * 0.8, t / 120);
      g.fillStyle = 'rgba(8,8,16,.84)'; g.fillRect(0, S.H - 38, S.W, 38); g.fillStyle = '#ffe08a'; g.fillRect(0, S.H - 38, S.W, 2); S.word(K.title(p), 14, S.H - 24, 13, '#ffe08a', 'left', 300); S.word([K.sub(p), p.us.toUpperCase() + ' VS ' + p.them.toUpperCase()].filter(Boolean).join('   '), 14, S.H - 9, 7, '#fff', 'left', 330); S.word(p.lvl, S.W - 12, S.H - 22, 8, '#cfd8ff', 'right');
    }};
  }
  function scenes(s, count) { var r = s && s.journey && s.journey.reel27; if (!r) return []; return r.list.slice(0, count || K.KEEP).map(function (p) { var q = reel(r, p); return q && {hold: 700, auto: q.ms, sound: 'card', draw: q.draw}; }).filter(Boolean); }
  function show(s, id) { var r = s.journey.reel27, l = id == null ? scenes(s) : [r.list.filter(function (p) { return p.id === id; })[0]].map(function (p) { return p && reel(r, p); }).filter(Boolean).map(function (q) { return {hold: 700, auto: q.ms, sound: 'card', draw: q.draw}; }); if (!l.length) { H.toast && H.toast('That play is saved on another device'); return false; } return S.open({label: 'Highlight reel', scenes: l}); }

  if (root.RL27Story) root.RL27Story.add({t: 'HIGHLIGHT REEL', page: 'reel', line: function (x) { var l = api.list(x.s); return l.length ? l.length + ' saved. Best: ' + K.title(l[0]) + ' vs ' + l[0].them : 'Your ten best plays, saved as they happened'; }});
  var ui = H.ui, T = ui.text, page = 0;
  H.page('reel', function (x) {
    var l = api.list(x.s), n = 5, pages = Math.max(1, Math.ceil(l.length / n)), out = ''; page = Math.min(page, pages - 1); if (!l.length) return {title: 'HIGHLIGHT REEL', extra: ui.box(60, 80, 360, 74) + ui.para('Your ten best plays are saved here on their own. Score, break a long one, or make a big stop and come back.', 78, 98, 326, 3, 8)};
    l.slice(page * n, page * n + n).forEach(function (p, i) { out += H.button(ui.cell(T(page * n + i + 1, 6, 4, 22, 27, 13, ui.gold, 'center') + T(K.title(p), 36, 4, 250, 16, 10, '#fff') + T([p.lvl, 'VS ' + p.them.toUpperCase(), K.sub(p)].filter(Boolean).join('   '), 36, 20, 300, 12, 7, ui.muted) + T('WATCH', 372, 4, 82, 27, 8, ui.gold, 'right')), 8, 36 + i * 39, 464, 36, function () { show(x.s, p.id); }, 'j-tab', true, {'aria-label': 'Watch ' + K.title(p)}); });
    return {title: 'HIGHLIGHT REEL', extra: out, footer: (pages > 1 ? H.button('MORE', 152, 238, 90, 28, function () { page = (page + 1) % pages; H.refresh(); }, 'j-tab') : '') + H.button('PLAY THE WHOLE REEL', 262, 238, 210, 28, function () { show(x.s); }, 'rbc-ui-pick')};
  });
})(typeof window !== 'undefined' ? window : globalThis);
