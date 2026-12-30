/*
 * RL 27 online 1-on-1: the physics. Receiver against corner, both of them people.
 *
 * Nothing in here knows about the screen, the engine or the network, so both
 * phones run exactly the same rules. x is pixels past the line of scrimmage
 * (20 to a yard), y is across the field, one step is a sixtieth of a second.
 * An input is {x, y: the stick, a, b: how many times each button was pressed}.
 * A catch has to be five yards past the line, or everybody would throw instant hitches.
 * Everybody runs the same: ratings are for show, hands win it.
 * Plain code (tests/rl27-duel.test.cjs). rl27-duel.js plays it.
 */
(function (root) {
  'use strict';
  var REPS = 7, NEED = 4, SPOTS = [25, 20, 30, 15, 25, 12, 20], TOP = 134, BOTTOM = 466, MID = 300;
  var T = {wr: 2.72, db: 2.76, close: 3.21, push: 0.15, set: 170, next: 95, done: 125, late: 190, first: 26, arm: 4.3, jukeWait: 78, jamWait: 62, jam: 28, reachW: 22, reachD: 26, jump: 15};
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function rnd(w) { var t = w.seed = w.seed + 0x6D2B79F5 | 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
  function man() { return {x: 0, y: MID, vx: 0, vy: 0, stun: 0, wait: 0, cut: 0, jump: 0, a: 0, b: 0, r: 0}; }
  function create(seed) { var w = {t: 0, seed: seed | 0, n: 0, pts: [0, 0], log: [], ph: 'set', pt: 0, wr: man(), db: man(), ball: null, res: '', won: 0, spot: 0, side: 1}; line(w); return w; }
  function line(w) { // both men back on their marks
    w.ph = 'set'; w.pt = 0; w.res = ''; w.tag = 0; w.ball = null; w.spot = SPOTS[Math.min(w.n, SPOTS.length - 1)]; w.side = rnd(w) < 0.5 ? -1 : 1;
    [w.wr, w.db].forEach(function (m, i) { m.vx = m.vy = m.stun = m.wait = m.cut = m.jump = 0; m.x = i ? 74 : -6; m.y = MID + w.side * 86 - (i ? w.side * 4 : 0); });
  }
  function stick(i) { var x = Number(i && i.x) || 0, y = Number(i && i.y) || 0, h = Math.hypot(x, y); return h > 1 ? {x: x / h, y: y / h, h: 1} : {x: x, y: y, h: h}; }
  // One step of running. The same function moves your own man ahead of the network on your screen.
  function run(m, i, top, back) {
    var s = stick(i), k = m.stun > 0 ? 0.22 : m.jump > 0 ? 0.45 : 1, max = top * k * (m.cut > 0 ? 1.12 : 1), p = m.cut > 0 ? 0.5 : T.push; if (m.stun > 0) p = 0.3;
    m.vx += (s.x * max - m.vx) * p; m.vy += (s.y * max - m.vy) * p; m.x += m.vx; m.y += m.vy;
    if (m.stun > 0) m.stun--; if (m.wait > 0) m.wait--; if (m.cut > 0) m.cut--; if (m.jump > 0) m.jump--;
    m.x = clamp(m.x, -60, back); if (m.y < TOP || m.y > BOTTOM) { m.y = clamp(m.y, TOP, BOTTOM); m.vy = 0; }
  }
  function deep(w) { return w.spot * 20 + 185; }
  function hit(m, i, k) { var n = Number(i && i[k]) || 0, f = n !== m[k]; m[k] = n; return f && n > 0; }
  function juke(m, i) { var s = stick(i); if (m.wait > 0 || m.stun > 0 || s.h < 0.3) return null; m.wait = T.jukeWait; m.cut = 13; m.vx *= 0.35; m.vy *= 0.35; return s; }
  function step(w, iw, id) {
    var W = w.wr, D = w.db, wa = hit(W, iw, 'a'), wb = hit(W, iw, 'b'), da = hit(D, id, 'a'); hit(D, id, 'b'); w.t++; w.pt++;
    if (w.ph === 'over') return w;
    if (w.ph === 'set') { var left = (w.n ? T.next : T.set) - w.pt; if (left > LOCK) { W.r = pickOf(iw, 3); D.r = pickOf(id, 2); } else if (D.r) D.x += (D.r === 1 ? 44 : 118) > D.x ? Math.min(2.2, Math.abs((D.r === 1 ? 44 : 118) - D.x)) : -Math.min(2.2, Math.abs((D.r === 1 ? 44 : 118) - D.x)); if (left <= 0) { w.ph = 'live'; w.pt = 0; release(w); } return w; }
    if (w.ph === 'done') {
      W.vx *= 0.93; W.vy *= 0.93; D.vx *= 0.9; D.vy *= 0.9; W.x = clamp(W.x + W.vx, -60, deep(w)); D.x = clamp(D.x + D.vx, -60, deep(w)); W.y = clamp(W.y + W.vy, TOP, BOTTOM); D.y = clamp(D.y + D.vy, TOP, BOTTOM); if (W.jump) W.jump--; if (D.jump) D.jump--;
      if (w.pt >= T.done) { if (w.pts[0] >= NEED || w.pts[1] >= NEED || w.n >= REPS) { w.ph = 'over'; w.pt = 0; } else line(w); } return w;
    }
    var gap = Math.hypot(W.x - D.x, W.y - D.y), s;
    if (w.ph === 'live') {
      if (wa && (s = juke(W, iw)) && gap < 48) { var v = Math.hypot(D.vx, D.vy); if (v > 0.8 && (D.vx * s.x + D.vy * s.y) / v < 0.55) D.stun = Math.max(D.stun, 11); } // he was leaning the wrong way
      if (da && D.wait <= 0 && D.stun <= 0) { D.wait = T.jamWait; if (gap < T.jam && w.pt < 80) { if (W.cut > 0) D.stun = 24; else { W.stun = 24; W.vx *= 0.2; W.vy *= 0.2; } } else D.stun = 12; }
      if (wb && w.pt >= T.first || w.pt >= T.late) launch(w);
    } else if (w.ph === 'air') { if (wa && !W.up) { W.up = w.t; W.jump = 26; } if (da && !D.up) { D.up = w.t; D.jump = 26; } }
    run(W, iw, T.wr, deep(w)); run(D, id, w.ph === 'air' ? T.close : T.db, deep(w)); // a corner breaks on the ball
    var dx = W.x - D.x, dy = W.y - D.y, g = Math.hypot(dx, dy); if (g < 13 && w.ph === 'live') { if (!g) { dx = 1; g = 1; } var f = (13 - g) / 2 / g; W.x += dx * f; W.y += dy * f; D.x -= dx * f; D.y -= dy * f; }
    if (w.ph === 'air') { var b = w.ball; b.k++; if (b.k >= b.T) land(w); }
    return w;
  }
  // Both of you pick in the dark. LOCK steps before the snap it is locked, and the corner walks up or backs off.
  // Receiver: 1 speed, 2 swim, 3 stutter. Corner: 1 press, 2 off. 0 is nobody picked.
  var LOCK = 26;
  function pickOf(i, n) { var v = Number(i && i.r) || 0; return v >= 1 && v <= n ? v | 0 : 0; }
  function release(w) {
    var W = w.wr, D = w.db, a = W.r, b = D.r; if (!a || !b) return;
    if (b === 1) { if (a === 2) { D.stun = 24; w.tag = 1; } else { W.stun = 20; w.tag = 2; } } else if (a === 1) { W.cut = 26; w.tag = 1; } else if (a === 3) { D.stun = 20; w.tag = 1; } else { W.stun = 12; w.tag = 2; }
  }
  function launch(w) {
    var W = w.wr, qx = -96, t = 40, x, y; for (var i = 0; i < 5; i++) { x = W.x + W.vx * t * 0.94; y = W.y + W.vy * t * 0.94; x = clamp(x, 6, deep(w) - 24); y = clamp(y, TOP + 14, BOTTOM - 14); t = clamp(Math.hypot(x - qx, y - MID) / T.arm, 28, 84); }
    var off = Math.min(9, t * 0.11); x += (rnd(w) - 0.5) * 2 * off; y += (rnd(w) - 0.5) * 2 * off;
    w.ball = {sx: qx, sy: MID - 6, x: clamp(x, 6, deep(w) - 20), y: clamp(y, TOP + 10, BOTTOM - 10), T: Math.round(t), k: 0}; w.ph = 'air'; w.pt = 0; W.up = w.db.up = 0; w.db.wait = 0;
  }
  // How well a jump was timed: 1 is perfect, 0 is not at all.
  function timing(up, t) { if (!up) return 0; var j = t - up; return j < 2 || j > 28 ? 0 : clamp(1.15 - Math.abs(j - 13) / 14, 0, 1); }
  function land(w) {
    var b = w.ball, W = w.wr, D = w.db, qw = timing(W.up, w.t), qd = timing(D.up, w.t), dw = Math.hypot(W.x - b.x, W.y - b.y), dd = Math.hypot(D.x - b.x, D.y - b.y);
    var rw = T.reachW + T.jump * qw, rd = T.reachD + T.jump * qd, inW = dw <= rw, inD = dd <= rd, sw = 1 - dw / 44 + qw * 0.44 + rnd(w) * 0.12, sd = 1 - dd / 44 + qd * 0.48 + rnd(w) * 0.12 - 0.02, r;
    if (inD && qd > 0.55 && dd < 13 && (!inW || sd > sw + 0.3)) r = 'PICKED OFF'; else if (inD && (!inW || sd > sw)) r = 'BROKEN UP'; else if (inW && b.x < 100) r = 'STOPPED SHORT'; else if (inW) r = b.x >= w.spot * 20 ? 'TOUCHDOWN' : b.x >= 300 ? 'BIG GAIN' : inD ? 'MOSSED HIM' : 'CAUGHT IT'; else r = 'INCOMPLETE';
    w.res = r; w.won = {TOUCHDOWN: 1, 'BIG GAIN': 1, 'MOSSED HIM': 1, 'CAUGHT IT': 1}[r] ? 0 : 1; w.pts[w.won]++; w.log.push(w.won); w.n++; w.ph = 'done'; w.pt = 0; w.has = r === 'PICKED OFF' ? 2 : r === 'STOPPED SHORT' || !w.won ? 1 : 0;
  }
  // Where the ball is right now, z is how high.
  function ball(w) {
    var b = w.ball; if (!b) return null; var k = clamp(b.k / b.T, 0, 1), up = 22 + b.T * 0.75; return {x: b.sx + (b.x - b.sx) * k, y: b.sy + (b.y - b.sy) * k, z: 22 + (14 - 22) * k + 4 * up * k * (1 - k), k: k};
  }
  // ---- On the wire: short, rounded, whole. Any one of these is enough to draw from. ----------------
  var PH = ['set', 'live', 'air', 'done', 'over'], RES = ['', 'PICKED OFF', 'BROKEN UP', 'TOUCHDOWN', 'BIG GAIN', 'MOSSED HIM', 'CAUGHT IT', 'INCOMPLETE', 'STOPPED SHORT'], KEYS = ['x', 'y', 'vx', 'vy', 'stun', 'wait', 'cut', 'jump', 'a', 'b', 'r'];
  function r2(v) { return Math.round((v || 0) * 100) / 100; }
  function pack(w) { var m = function (q) { return KEYS.map(function (k) { return r2(q[k]); }); }, b = w.ball; return [w.t, PH.indexOf(w.ph), w.pt, w.n, w.pts[0], w.pts[1], w.log.join(''), RES.indexOf(w.res), w.side, w.spot, (w.has || 0) + (w.tag || 0) * 10, m(w.wr), m(w.db), b ? [r2(b.sx), r2(b.sy), r2(b.x), r2(b.y), b.T, b.k] : 0]; }
  function good(v) { return typeof v === 'number' && Number.isFinite(v) && Math.abs(v) < 1e9; }
  function unpack(a) { // it came from somebody else's machine, so nothing is trusted
    if (!Array.isArray(a) || a.length !== 14 || !PH[a[1]] || RES[a[7]] == null || typeof a[6] !== 'string' || !/^[01]{0,7}$/.test(a[6])) return null; if ([0, 1, 2, 3, 4, 5, 7, 8, 9, 10].some(function (i) { return !good(a[i]); })) return null;
    var m = function (q) { if (!Array.isArray(q) || q.length !== KEYS.length || !q.every(good)) return null; var o = {}; KEYS.forEach(function (k, i) { o[k] = q[i]; }); return o; }, W = m(a[11]), D = m(a[12]), b = a[13]; if (!W || !D || b && (!Array.isArray(b) || b.length !== 6 || !b.every(good) || b[4] < 1)) return null;
    return {t: a[0], ph: PH[a[1]], pt: a[2], n: a[3], pts: [a[4], a[5]], log: a[6].split('').map(Number), res: RES[a[7]], side: a[8] < 0 ? -1 : 1, spot: clamp(a[9], 1, 50), has: a[10] % 10, tag: Math.floor(a[10] / 10), wr: W, db: D, ball: b ? {sx: b[0], sy: b[1], x: b[2], y: b[3], T: b[4], k: b[5]} : null};
  }
  function input(v) { if (!v || !good(v.x) || !good(v.y)) return null; var s = stick(v); return {x: s.x, y: s.y, a: good(v.a) ? v.a | 0 : 0, b: good(v.b) ? v.b | 0 : 0, r: pickOf(v, 3)}; }
  // Your own man, ahead of the network: the last word from the host, then every step you have taken since.
  function ahead(w, role, steps) {
    var m = Object.assign({}, w[role]), top = role === 'db' && w.ph === 'air' ? T.close : T[role]; if (w.ph !== 'live' && w.ph !== 'air') return m;
    steps.forEach(function (i) { if (hit(m, i, 'a') && role === 'wr' && w.ph === 'live') juke(m, i); run(m, i, top, deep(w)); }); return m;
  }
  var CODE = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // nothing that looks like something else
  function code(bytes) { return Array.prototype.map.call(bytes, function (b) { return CODE.charAt(b % CODE.length); }).join(''); }
  function clean(s) { s = String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, ''); return s.length === 5 && s.split('').every(function (c) { return CODE.indexOf(c) >= 0; }) ? s : ''; }
  // The other player's man, as sent. Only a name, a few numbers and a color ever get through.
  // How he looks (hair and so on): short words, numbers and colors, nothing else gets through.
  function look(v, deep) {
    if (!v || typeof v !== 'object' || Array.isArray(v) || deep > 1) return null; var o = {}; Object.keys(v).slice(0, 24).forEach(function (k) { if (!/^[A-Za-z0-9_]{1,16}$/.test(k) || k === '__proto__' || k === 'constructor' || k === 'prototype') return; var q = v[k]; if (typeof q === 'number' && Number.isFinite(q)) o[k] = clamp(q, -999, 999); else if (typeof q === 'boolean') o[k] = q; else if (typeof q === 'string' && /^[A-Za-z0-9 #_-]{0,24}$/.test(q)) o[k] = q; else if (Array.isArray(q) && q.length < 9 && q.every(function (n) { return typeof n === 'number' && Number.isFinite(n); })) o[k] = q.map(function (n) { return clamp(n, -999, 999); }); else if (q && typeof q === 'object') { q = look(q, (deep || 0) + 1); if (q) o[k] = q; } }); return Object.keys(o).length ? o : null;
  }
  function person(p) {
    if (!p || typeof p !== 'object') return null; var n = String(p.n || '').replace(/[^A-Za-z0-9 .'\-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 24); if (!n) return null;
    var i = function (v, a, b) { v = Number(v); return Number.isFinite(v) ? clamp(Math.round(v), a, b) : a; }, c = String(p.color || '').replace('#', ''); return {n: n, ovr: i(p.ovr, 50, 99), skin: i(p.skin, 0, 2), color: /^[0-9a-fA-F]{6}$/.test(c) ? '#' + c.toUpperCase() : '#1F4FA0', team: String(p.team || '').replace(/[^A-Za-z0-9 .&'\-]/g, '').slice(0, 20), fx: p.fx == null ? null : i(p.fx, 0, 40), fy: p.fx == null ? null : i(p.fy, 0, 40), look: look(p.look)};
  }
  var api = {LOCK: LOCK, REPS: REPS, NEED: NEED, TUNE: T, create: create, step: step, ball: ball, pack: pack, unpack: unpack, input: input, ahead: ahead, code: code, clean: clean, person: person, deep: deep, timing: timing};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27DuelCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
