/*
 * RL 27 fights: shoving and swinging after the whistle in rivalry games.
 *
 * Only in rivalry games and games against your own rival (RL27Beef.match).
 * After a dead ball two players get in each other's face; it can turn into a
 * shove or a brawl with teammates running in. When your player is in it you
 * choose: walk away, shove back or swing. Officials break it up and the flags
 * are real: fifteen yards, or half the distance (applied as the next down is
 * set up). Swing a second time
 * and you are thrown out (rl27-locker.js).
 *
 * You can also start one: after the whistle, in any career game, START
 * SOMETHING (or T) walks your player over to the nearest man. Then you talk,
 * shove or swing. Twice a game; the officials blame whoever started it.
 *
 * The dead-ball countdown is held while it runs. Players' positions are moved
 * only while the ball is dead. Layers obj_player's draw event and
 * obj_camera's end step. Offline only.
 * Console: RL27Fights.force = true starts one after the next play.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, K = root.RL27BeefCore, B = root.RL27Beef, F = root.RL27Celebrations, M = root.RBC27CareerMatchday, doc = root.document, ID = 'rl27Fights', rnd = Math.random;
  if (!R || !D || !K || !B || !F || !root.JSON_game || root.RL27Fights) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 fights', default: true, online: 'off'});
  var api = root.RL27Fights = {enabled: true, force: false, log: [], choose: choose, start: pickOne, get canStart() { return !!offer; }, get now() { return f; }, get pending() { return owed; }}, f = null, owed = null, tick = 0, offer = null;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function everyone() { return list(0x6c).concat(list(0x6d)); }
  function side(p, c) { return p.gmloffense ? num(c.gmlpossession) : 1 - num(c.gmlpossession); }
  function power(p) { var m = p.gmlpmap; return m != null && m !== -4 && root.ds_exists(m, 1) ? num(root.ds_map_find_value(m, 'strength'), 5) : 5; }
  function sound(n) { try { root.global.gmlsnd_tackle_time = 0; root['gml_Script_s_sound_' + n](f.men[0].p, f.men[0].p); } catch (_) {} }
  function whistle() { // a short pea whistle, at the game's own volume
    try { var A = root.AudioContext || root.webkitAudioContext; whistle.ctx = whistle.ctx || new A(); var x = whistle.ctx, t = x.currentTime, o = x.createOscillator(), w = x.createOscillator(), d = x.createGain(), g = x.createGain(), v = root.global && root.global.gmlopt_sfx != null && !num(root.global.gmlopt_sfx, 1) ? 0 : 0.05; o.type = 'square'; o.frequency.value = 2350; w.frequency.value = 34; d.gain.value = 130; w.connect(d); d.connect(o.frequency); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + 0.02); g.gain.setValueAtTime(v, t + 0.38); g.gain.linearRampToValueAtTime(0, t + 0.46); o.connect(g); g.connect(x.destination); o.start(t); w.start(t); o.stop(t + 0.5); w.stop(t + 0.5); } catch (_) {}
  }

  // ---- The poses: the dance artist's figure, always looking right --------------------------------------
  function mix(a, b, k) { return a + (b - a) * k; } function hump(t) { return Math.sin(Math.min(1, t) * Math.PI); } function wave(t) { return Math.sin(t * Math.PI * 2); }
  function fig(x) { return Object.assign({h: [1, -14], s: [0, -11], p: [0, -7], a: [-3, -9, -3, -6], ab: [3, -9, 4, -6], l: [-2, -4, -3, -1], lb: [2, -4, 3, -1], turn: 0, x: 0, y: 0}, x); }
  var P = {
    run: {ms: 420, frames: 8, loop: 1, pose: function (t) { var k = wave(t), b = Math.abs(k); return fig({y: -b, h: [3, -14], s: [1.4, -11], a: [-2 - k * 2, -9, -1 - k * 4, -7], ab: [3 + k * 2, -9, 4 + k * 4, -7], l: [k * 3, -4, k * 4 - 1, -1 - Math.max(0, -k) * 2], lb: [-k * 3, -4, -k * 4 - 1, -1 - Math.max(0, k) * 2]}); }},
    jaw: {ms: 700, frames: 12, loop: 1, pose: function (t) { var k = wave(t), j = Math.max(0, wave(t * 2)); return fig({h: [3.4 + j, -14 + j * 0.6], s: [1.4, -11], a: [-3, -9, -5, -7], ab: [4, -10.5 - k, 7.5 + j, -11.5 - k * 1.5]}); }},
    shove: {ms: 460, frames: 10, pose: function (t) { var k = hump(t); return fig({x: k * 3, h: [mix(1, 4, k), -13.4], s: [mix(0, 2.6, k), -10.8], a: [mix(-2, 5, k), -10, mix(-1, 10, k), -10.4], ab: [mix(3, 6, k), -10.4, mix(4, 11, k), -11.4], l: [-3, -4, -6 + k, -1], lb: [mix(2, 4, k), -4, mix(3, 5, k), -1]}); }},
    reel: {ms: 520, frames: 10, pose: function (t) { var k = hump(t); return fig({x: -k * 5, h: [mix(1, -3, k), -13.6], s: [mix(0, -2, k), -10.8], a: [mix(-3, 1, k), -12, mix(-3, 4, k), mix(-6, -15, k)], ab: [mix(3, 2, k), -12, mix(4, 6, k), mix(-6, -14, k)], l: [-3, -4, -5, -1], lb: [mix(2, 3, k), -4.4, mix(3, 6, k), -1 - k * 1.6]}); }},
    punch: {ms: 520, frames: 12, loop: 1, pose: function (t) { var a = Math.max(0, wave(t)), b = Math.max(0, -wave(t)); return fig({x: (a + b) * 1.4, h: [2 + a - b * 0.4, -13.6], s: [1, -11], a: [mix(3, 5, a), -9.6, mix(4, 10.5, a), mix(-12, -13, a)], ab: [mix(4, 6, b), -10, mix(5.5, 11, b), mix(-12.4, -13.4, b)], l: [-3, -4, -4.5, -1], lb: [2.4, -4, 4, -1]}); }},
    grab: {ms: 900, frames: 12, loop: 1, pose: function (t) { var k = wave(t); return fig({x: k * 1.2, h: [3, -13.4], s: [1.6, -10.8], a: [4, -10, 8, -10.6 + k], ab: [5, -10.8, 9, -12 - k], l: [-3, -4, -5, -1], lb: [2, -4, 3.4, -1]}); }},
    fall: {ms: 420, frames: 8, pose: function (t) { var k = Math.min(1, t * 1.15); return k < 0.55 ? fig({x: -k * 14, h: [-3 * k * 2, -13 + k * 5], s: [-2 * k * 2, -10.4 + k * 5], p: [0, -6 + k * 3], a: [2, -12 + k * 5, 4, -14 + k * 5], ab: [3, -12 + k * 5, 6, -13 + k * 5], l: [2, -4, 5, -2], lb: [3, -4, 6, -3]}) : {x: -9, y: 0, turn: 0, flat: true, h: [-9, -3], s: [-5, -2.6], p: [0, -2.4], a: [-6, -2, -8, -1], ab: [-3, -3, -1, -4], l: [4, -3, 8, -1.6], lb: [4, -2.4, 8, -1]}; }},
    leave: {ms: 620, frames: 10, loop: 1, pose: function (t) { var k = wave(t); return fig({h: [1.4, -14], a: [-3, -9, -3 - k * 1.6, -6], ab: [3, -9, 4 + k * 1.6, -6], l: [k * 1.8, -4, k * 2.6, -1], lb: [-k * 1.8, -4, -k * 2.6, -1]}); }},
    stare: {ms: 900, frames: 8, loop: 1, pose: function (t) { var k = wave(t) * 0.4; return fig({h: [2, -14 + k], s: [0, -11 + k], a: [-3.4, -9, -2, -7], ab: [3.6, -9, 3, -7]}); }}
  }, art = null, ready = 0;
  function sprite(d) { if (d.id == null) d.id = root.sprite_add(F.strip(d).toDataURL('image/png'), d.frames, false, false, 22, 36); return d.id; }
  function canvas(w, h, fn) { var c = doc.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d')); return c.toDataURL('image/png'); }
  function official(d) { // the same figure in stripes and a black cap
    var n = F.SIZE; return root.sprite_add(canvas(n * d.frames, n, function (g) { for (var i = 0; i < d.frames; i++) F.draw(d.pose(i / d.frames)).forEach(function (v, k) { if (v < 0) return; var x = k % n, y = Math.floor(k / n), c = {0xff0000: '#15151a', 0x800000: '#f4f4f4', 0x0000ff: '#b97b52', 0x9e9e9e: '#b97b52', 0x8080ff: x % 2 ? '#15151a' : '#f8f8f8', 0x808080: x % 2 ? '#15151a' : '#e2e2e2', 0xff00ff: '#1c1c24', 0x000080: '#101016', 0x00ff00: '#101016', 0xffff00: '#000000'}[v] || '#ffffff'; g.fillStyle = c; g.fillRect(i * n + x, y, 1, 1); }); }), d.frames, false, false, 22, 36);
  }
  var APART = {ms: 1000, frames: 6, pose: function (t) { var k = wave(t); return fig({h: [0, -14], a: [-5, -11, -9.5, -11 + k * 0.5], ab: [5, -11, 9.5, -11 - k * 0.5], l: [-2.4, -4, -4, -1], lb: [2.4, -4, 4, -1]}); }};
  function make() { // a piece a step, so no snap ever stutters
    if (art) return true; var keys = Object.keys(P); if (ready < keys.length) { sprite(P[keys[ready++]]); return false; }
    art = {run: official(P.run), apart: official(APART), flag: root.sprite_add(canvas(14, 7, function (g) { g.fillStyle = '#ffd21f'; g.fillRect(0, 1, 5, 4); g.fillRect(4, 2, 2, 4); g.fillStyle = '#c99700'; g.fillRect(0, 5, 3, 1); g.fillStyle = '#ffd21f'; g.fillRect(8, 0, 4, 5); g.fillRect(7, 3, 6, 2); g.fillStyle = '#c99700'; g.fillRect(9, 5, 4, 1); }), 2, false, false, 3, 3)}; return true;
  }

  // ---- Starting one ----------------------------------------------------------------------------------------
  function game(c) { // lives with the match
    var g = c.rl27Bad; if (!g || !g.set) { g = c.rl27Bad = {set: 1, fights: 0, since: 3, play: 0, swings: 0, o: null}; try { g.o = B.match(c); } catch (e) { console.warn('[RL27] rivalry', e); } g.heat = g.o ? num(g.o.heat) : 0; } return g;
  }
  function off(c) { var T = root.RBC27CareerStart, m = R.master(); return !api.enabled || !R.on(ID) || R.online() || !m || num(m.gmlgamepractice) || T && T.practice && T.practice() || root.RL27OT7 && root.RL27OT7.live || root.RBC27ExhibitionSides && root.RBC27ExhibitionSides.watching && root.RBC27ExhibitionSides.watching() || root.RL27Commentary && root.RL27Commentary.practice(c); }
  function me(c) { try { return M && everyone().filter(function (p) { return M.mine(p, c); })[0] || null; } catch (_) { return null; } }
  function able(p) { return p && !p.gmldead && num(p.gmlposition) !== 6; }
  // An ordinary career game has no rivalry behind it: just your life and the two names.
  function plain(c) {
    var h = root.global && root.global.rbCareerHS, C = root.RBC27Career, m = R.master(), t = m && m.gmlteam, i = num(c.gmlhuman_team) ? 1 : 0, s = null, level = 'hs'; if (h && h.stage === 'game') s = h; else if (!root.global.gmlexhibition && !(root.RL27After && root.RL27After.coaching)) { try { s = C.playerSeason(m) ? C.state(m) : null; } catch (_) {} level = t && C.exists(t[i]) && num(C.get(t[i], 'uid')) >= 900000 ? 'pro' : 'college'; }
    if (!s || !s.journey) return null; var last = String(s.lname || ''); if (!last) try { last = String(C.get(C.player(m), 'lname') || ''); } catch (_) {} return {s: s, j: s.journey, us: String(c.gmlteam_name[i] || ''), them: String(c.gmlteam_name[1 - i] || ''), level: level, pro: level === 'pro', rival: '', handle: '', last: last, heat: 0, note: null};
  }
  function nearest(a, c) { var human = num(c.gmlhuman_team), d = function (p) { return Math.hypot(num(p.x) - num(a.x), num(p.y) - num(a.y)); }; return everyone().filter(able).filter(function (p) { return side(p, c) !== human && d(p) < 420; }).sort(function (p, q) { return d(p) - d(q); })[0] || null; }
  function pickOne() { // the button, or T
    if (!offer || f) return false; var o = offer, c = o.c, g = game(c); if (c !== R.controller() || num(c.gmlstate) !== 2 || o.play !== num(c.gmlplaystart_time)) { offered(null); return false; } if (!g.o) g.o = plain(c); offered(null); if (!g.o || !g.o.s || !begin(c, g, D.ball(), true)) return false; g.picked = num(g.picked) + 1; g.gap = 0; return true;
  }
  function begin(c, g, b, mine27) {
    var all = everyone().filter(able), you = g.o && g.o.s ? me(c) : null, near = function (p) { return Math.hypot(num(p.x) - num(b.x), num(p.y) - num(b.y)); }, a, z, spot; if (you && near(you) > 420 && !mine27) you = null; if (mine27 && !you) return false;
    var talk = mine27 || you && (g.swings < 1 || rnd() < 0.7) && rnd() < (g.o.rival ? 0.85 : 0.6) || api.force === 'me' && you, human = num(c.gmlhuman_team), mine = all.filter(function (p) { return side(p, c) === human; }), foes = all.filter(function (p) { return side(p, c) !== human; });
    if (you && !talk) mine = mine.filter(function (p) { return p !== you; }); a = talk ? you : mine.sort(function (p, q) { return near(p) - near(q); })[0]; if (!a) return false; z = foes.sort(function (p, q) { return Math.hypot(p.x - a.x, p.y - a.y) - Math.hypot(q.x - a.x, q.y - a.y); })[0]; if (!z || Math.hypot(z.x - a.x, z.y - a.y) > 420) return false;
    var pal = function (l) { return l.filter(function (p) { return p !== a && p !== z && p !== you && Math.hypot(p.x - a.x, p.y - a.y) < 330; }).slice(0, 2); }, left = num(a.x) <= num(z.x), pa = pal(mine), pz = pal(foes), n = Math.min(pa.length, pz.length);
    spot = K.clear((num(a.x) + num(z.x)) / 2, (num(a.y) + num(z.y)) / 2, all.filter(function (p) { return p !== a && p !== z; }).map(function (p) { return {x: num(p.x), y: num(p.y), down: num(p.gmlanim) === 4}; }));
    f = {c: c, g: g, x: spot.x, y: spot.y, t: 0, step: 'walk', you: !!talk, began: !!mine27, left: left, men: [], pals: [pa.slice(0, n), pz.slice(0, n)], refs: [], puffs: [], play: num(c.gmlplaystart_time), clock: [c.gmlminutes, c.gmlseconds, c.gmltime_subtract], start: api.force === 'walk' ? 'shove' : K.start(rnd())}; g.fights++; g.since = 0;
    var s = K.slots(spot.x, spot.y, 1)[0]; add(a, s[left ? 0 : 1], left ? 1 : -1, 0); add(z, s[left ? 1 : 0], left ? -1 : 1, 1); api.log.push('start'); return true;
  }
  function add(p, at, face, team) { var m = {p: p, tx: at[0], ty: at[1], face: face, team: team, pose: 'run', at: tick, pace: Math.max(2.1, Math.min(5, Math.hypot(at[0] - p.x, at[1] - p.y) / 48)), power: power(p)}; if (p.gmltackling && p.gmltackling !== -4) { try { var o = root.GetWithArray(p.gmltackling)[0]; if (o) o.gmltackling = -4; } catch (_) {} } p.gmltackling = -4; f.men.push(m); return m; }
  function pose(m, k) { if (m.pose !== k) { m.pose = k; m.at = tick; } }
  function again(m, k) { m.pose = k; m.at = tick; }
  function go(m) { // walk or run to his mark; true when he is there
    var p = m.p, dx = m.tx - num(p.x), dy = m.ty - num(p.y), d = Math.hypot(dx, dy); if (d <= m.pace) { p.x = m.tx; p.y = m.ty; m.dir = m.face; return true; } p.x = num(p.x) + dx / d * m.pace; p.y = num(p.y) + dy / d * m.pace; if (Math.abs(dx) > 2) m.dir = dx > 0 ? 1 : -1; return false;
  }
  function round(m) { // a teammate runs around the first two, never through them
    var p = m.p, dx = m.tx - num(p.x), dy = m.ty - num(p.y), d = Math.hypot(dx, dy) || 1, k = Math.max(0, Math.min(1, ((f.x - p.x) * dx + (f.y - p.y) * dy) / d / d)), off = Math.hypot((num(p.x) + dx * k - f.x) * 0.62, num(p.y) + dy * k - f.y); if (off > 27) return go(m);
    var tx = m.tx, ty = m.ty, s = num(p.x) >= f.x ? 1 : -1; m.tx = f.x + s * 96; m.ty = Math.abs(num(p.x) - f.x) < 56 && Math.abs(num(p.y) - f.y) > 30 ? num(p.y) : f.y + (ty > f.y ? 12 : -12); if (Math.hypot(m.tx - p.x, m.ty - p.y) < 6) { m.ty = ty; m.tx = f.x + s * 96; } go(m); m.tx = tx; m.ty = ty; return false;
  }
  function next(s) { f.step = s; f.t = 0; }
  function choose(k) { if (!f || f.step !== 'ask') return false; f.choice = k; shut(); api.log.push(k); next('act'); return true; }
  function rally() { // teammates run in, each to the side his team is already on
    if (f.rallied) return; f.rallied = 1; var n = f.pals[0].length, at = K.slots(f.x, f.y, n + 1).slice(1).sort(function (a, b) { return a[0][1] - b[0][1]; }); f.pals.forEach(function (l, team) { var lefty = (team === 0) === f.left; l.sort(function (a, b) { return num(a.y) - num(b.y); }).forEach(function (p, i) { add(p, at[i][lefty ? 0 : 1], lefty ? 1 : -1, team).pal = i; }); });
  }
  function hit(m) { f.puffs.push({x: m.p.x - m.face * 3, y: m.p.y - 13, t: 0}); sound('tackle'); }

  // ---- One step of it ------------------------------------------------------------------------------------------
  function run() {
    var a = f.men[0], z = f.men[1], t = f.t++, k = f.choice, c = f.c; f.men.forEach(function (m) { var p = m.p; p.hspeed = p.vspeed = 0; p.gmljforce = 0; p.gmlz = 0; if (num(p.gmlanim) === 4 || num(p.gmlanim) === 5) p.gmlanim = 0; });
    room(); c.gmlminutes = f.clock[0]; c.gmlseconds = f.clock[1]; c.gmltime_subtract = f.clock[2]; // the clock stops
    if (f.step === 'walk') { var x = go(a), y = go(z); if (x) pose(a, 'jaw'); if (y) pose(z, 'jaw'); if (x && y || t > 130) next('jaw'); return; }
    if (f.step === 'jaw') { pose(a, 'jaw'); pose(z, t > (f.began ? 44 : 20) ? 'jaw' : 'stare'); if (t === 34 && f.you && !f.began) { again(z, 'shove'); again(a, 'reel'); hit(a); } if (t < (f.you ? 66 : 54)) return; if (f.you) { ask(); next('ask'); } else { f.choice = f.start; next('act'); } return; }
    if (f.step === 'ask') { pose(a, 'stare'); pose(z, 'jaw'); if (t > 270) choose(f.began ? 'talk' : 'walk'); return; }
    if (f.step === 'act') {
      if (k === 'walk') { pose(a, 'leave'); a.dir = -a.face; if (t < 60) a.p.x = num(a.p.x) - a.face * 0.7; pose(z, 'jaw'); if (t > 74) stop(); return; }
      if (k === 'talk') { // words only, unless he takes it further
        if (t === 0) { f.re = api.react || K.react(rnd(), f.g.heat); pose(a, 'jaw'); } if (f.re === 'walk' && t > 50) { pose(z, 'leave'); z.dir = -z.face; if (t < 120) z.p.x = num(z.p.x) - z.face * 0.7; } else pose(z, t > 30 ? 'jaw' : 'stare');
        if (f.re === 'shove' && t === 64) { f.hands = 1; f.choice = 'shove'; f.t = 36; return; } if (t > 126) { f.clean = 1; stop(); } return;
      }
      if (k === 'shove') { if (t === 0 || t === 72) { again(a, 'shove'); again(z, 'reel'); hit(z); } if (t === 36) { again(z, 'shove'); again(a, 'reel'); hit(a); rally(); } if (t === 34 || t === 106) { pose(a, 'jaw'); pose(z, 'jaw'); } others(); if (t > 128) stop(); return; }
      if (t === 0) { rally(); sound('audience_catch'); f.won = K.wins(a.power, z.power, rnd()); } others();
      if (t < 150) { pose(a, 'punch'); pose(z, 'punch'); if (t % 31 === 12) hit(z); if (t % 31 === 28) hit(a); }
      if (t === 150) { var l = f.won ? z : a, w = f.won ? a : z; again(l, 'fall'); again(w, 'stare'); hit(l); sound('oof'); } if (t > 196) stop(); return;
    }
    if (f.step === 'break') { // officials, whistle, flag
      f.refs.forEach(function (r) { var dx = r.tx - r.x, dy = r.ty - r.y, d = Math.hypot(dx, dy); if (d <= 4) { r.x = r.tx; r.y = r.ty; r.there = 1; } else { r.x += dx / d * 4; r.y += dy / d * 4; r.dir = dx > 0 ? 1 : -1; } });
      if (t === 26 && !f.clean) f.flag = {t: 0, x: f.x, y: f.y - 20, to: [f.x + 4, f.y + 20]}; if (f.flag) f.flag.t++;
      f.men.forEach(function (m, i) { if (m.pose === 'fall' && t < 70) return; if (t > 18) { if (m.gone == null) { m.gone = num(m.p.x); m.face0 = m.face; } var far = i < 2 ? 17 : 6, q = Math.min(1, (t - 18) / 40); m.p.x = m.gone - m.face0 * far * q; pose(m, q < 1 ? 'grab' : i % 2 ? 'jaw' : 'stare'); if (q < 1 && m.pose === 'grab') pose(m, 'leave'); m.dir = m.face; } }); if (t > 78) { call(); next('call'); } return;
    }
    if (f.step === 'call') { f.men.forEach(function (m, i) { pose(m, i % 2 ? 'jaw' : 'stare'); }); if (t > 120) { var out = f.out, c2 = f.c, o2 = f.g.o; end(); if (out) root.RL27Locker.eject(c2, o2); } }
  }
  function others() { f.men.slice(2).forEach(function (m) { if (!m.there) { if (round(m)) { m.there = 1; m.off = Math.floor(rnd() * 40); } else pose(m, 'run'); return; } var q = (f.t + m.off) % 96; pose(m, m.pal ? 'grab' : f.choice === 'swing' && q > 48 ? 'punch' : 'grab'); }); }
  function room() { // everybody else gives them space; men on the ground stay put
    var on = f.men.map(function (m) { return m.p; }); everyone().forEach(function (p) { if (on.indexOf(p) >= 0 || p.gmldead || num(p.gmlanim) === 4) return; on.forEach(function (q) { var dx = num(p.x) - num(q.x), dy = num(p.y) - num(q.y), d = Math.hypot(dx, dy) || 1; if (d < 26) { p.x = num(p.x) + dx / d * 1.1; p.y = num(p.y) + dy / d * 1.1; } }); });
    f.men.forEach(function (m, i) { f.men.forEach(function (n, j) { if (i <= j || f.step !== 'act' || m.there && n.there) return; var dy = num(m.p.y) - num(n.p.y), d = Math.hypot(num(m.p.x) - num(n.p.x), dy); if (d < 15 && !m.there && j < 2) m.p.y = num(m.p.y) + (dy >= 0 ? 1.6 : -1.6); }); });
  }
  function stop() {
    if (f.step === 'break') return; whistle(); f.refs = [{x: f.x + 4, y: f.y - 170, tx: f.x, ty: f.y, dir: 1}, {x: f.x + 66, y: f.y - 178, tx: f.x + 46, ty: f.y - 48, dir: -1}]; // down the open lane between the pairs
    next('break');
  }

  // ---- The flag --------------------------------------------------------------------------------------------------
  function call() {
    var c = f.c, b = D.ball(), human = num(c.gmlhuman_team), poss = num(c.gmlpossession), dir = num(c.gmldrivedir) === -1 ? -1 : 1, state = num(b && b.gmlstate), at = state === 7 ? num(c.gmlscrimmage) : (num(b.gmlxdead) - 1300) * dir / 20, first = state !== 7 && (num(b.gmlxdead) - num(c.gmlx_yards)) * dir > 0, h = b && b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0], who = K.flag(f.hands ? 'talk' : f.you ? f.choice : '', rnd(), f.began && !f.hands);
    if (f.clean) { f.who = 'none'; banner(f.re === 'walk' ? 'HE WALKED AWAY' : 'JUST TALK', f.re === 'walk' ? 'YOU GOT IN HIS HEAD. NO FLAG.' : 'THE OFFICIAL SPLITS YOU UP. NO FLAG.', settle('none')); api.log.push('no flag'); return; }
    if (api.flag) who = api.flag; if (num(c.gmldown) === 4 && !first || h && !h.gmloffense && state !== 7) who = 'both'; // the ball is changing hands: they cancel out
    f.who = who; var a = 'BOTH SIDES FLAGGED', d = 'OFFSETTING FOULS. NO YARDS.', o = f.g.o || {}, foul = who === 'us' ? human : 1 - human;
    if (who !== 'both') { var w = K.walkOff({at: at, need: 10, down: 1}, foul === poss); owed = {c: c, off: foul === poss, poss: poss, drives: num(c.gmldrives)}; a = 'FLAG ON ' + String(who === 'us' ? o.us || c.gmlteam_name[human] : o.them || c.gmlteam_name[1 - human]).toUpperCase(); d = 'PERSONAL FOUL. ' + w.yards + ' YARDS' + (foul === poss ? '.' : ' AND A FIRST DOWN.'); }
    var note = []; if (f.you) note = settle(who); else if (o.s || o.j) heat(8); else heat(8); if (f.you && f.choice === 'swing' && f.g.swings >= 2 && root.RL27Locker) { f.out = 1; a = 'EJECTED'; d = 'SECOND SWING. GET OFF THE FIELD.'; owed = null; api.log.push('ejected'); } banner(a, d, note); api.log.push('flag ' + who);
  }
  function heat(n) { f.g.heat = K.clamp(f.g.heat + n, 0, 100); var o = f.g.o; if (o && o.note) o.note.heat = f.g.heat; }
  function settle(who) { // what it does to your career
    var o = f.g.o, k = f.choice, s = o.s, F2 = root.RL27Fans, e = K.cost(k, f.won, who === 'us', f.began && !f.hands), fans = F2 ? F2.shares(e.fans * 25, num(o.j.social && o.j.social.fans)) : 0; if (k === 'swing') f.g.swings++; heat(k === 'walk' ? -8 : k === 'swing' ? 15 : 8); if (F2) { F2.apply(s, {fans: fans, rep: e.rep, team: e.team}, null); F2.add(s, K.after({the: !!o.pro, last: o.last, rival: o.rival, handle: o.handle, us: o.us, them: o.them}, k, f.won, who === 'us', rnd, f.began && !f.hands)); }
    B.trust(s, e.coach); var r = o.rival && o.j.rival27; if (r) { r.heat = K.clamp(num(r.heat) + (k === 'walk' ? 3 : 12), 0, 100); r.log.unshift(k === 'talk' ? 'You went over and told him about it' : k === 'walk' ? 'You walked away from him' : k === 'shove' ? 'You two shoved at midfield' : f.won ? 'You dropped him in a fight' : 'He dropped you in a fight'); r.log = r.log.slice(0, 8); } B.save(o);
    return [['COACH', e.coach], ['TEAM', e.team], ['REPUTATION', e.rep], ['FOLLOWERS', fans]].filter(function (q) { return q[1]; }).map(function (q) { return q[0] + ' ' + (q[1] > 0 ? '+' : '') + Math.round(q[1]).toLocaleString('en-US'); });
  }
  // The yards go on as the next down is set up, when the spot and the down are final.
  R.hook('s_set_up_play', ID, function (native) { return function (c) {
    try { var w = owed; owed = null; if (w && c && w.c === c && w.poss === num(c.gmlpossession) && w.drives === num(c.gmldrives) && num(c.gmldown) >= 1 && num(c.gmldown) <= 4 && !num(c.gmlkicking)) { var n = K.walkOff({at: num(c.gmlscrimmage), need: num(c.gmlyards), down: num(c.gmldown)}, w.off); c.gmlscrimmage = n.at; c.gmlyards = n.need; c.gmldown = n.down; api.log.push('yards ' + n.yards); } } catch (e) { console.warn('[RL27] flag', e); } return native.apply(this, arguments);
  }; });

  function end() { shut(); f.men.forEach(function (m) { m.p.gmlz = 0; }); f = null; }
  function life(c, g) { if (g.life == null) g.life = plain(c) ? 1 : 0; return g.life; }
  function may(c, g, s) { // is there somebody to walk up to right now?
    var on = !f && num(c.gmlstate) === 2 && [4, 7].indexOf(s) >= 0 && c.alarm && c.alarm[0] > 0 && !(root.RL27Touchdown && root.RL27Touchdown.active) && life(c, g) && K.mayStart({kicking: num(c.gmlkicking) || c.rbLivePunt, down: num(c.gmldown), picked: g.picked, gap: g.gap}), play = num(c.gmlplaystart_time), you;
    if (on && offer && offer.play === play) return; if (on) { you = me(c); on = you && !you.gmldead && nearest(you, c); } offered(on ? {c: c, play: play} : null);
  }
  function step(c) {
    tick++; if (f && (f.c !== c || f.play !== num(c.gmlplaystart_time))) end(); if (num(c.gmlstate) === 10) return hide(true); hide(false);
    var g = game(c); if (!g.o && !api.force && !life(c, g)) return offered(null); if (off(c)) { offered(null); if (f) end(); return; } if (!make()) return; var b = D.ball && D.ball(), s = b ? num(b.gmlstate, -1) : -1; if (f) { if (num(c.gmlstate) !== 2 || [4, 7].indexOf(s) < 0) return end(); return run(); }
    may(c, g, s);
    if (num(c.gmlstate) !== 2 || g.play === num(c.gmlplaystart_time) || [4, 7].indexOf(s) < 0 || !(c.alarm && c.alarm[0] > 0)) return; g.play = num(c.gmlplaystart_time); g.since++; g.gap = num(g.gap, 9) + 1; if (!g.o && !api.force) return;
    if (root.RL27Touchdown && root.RL27Touchdown.active && !api.force) return; var p = K.chance({heat: g.heat, fights: g.fights, since: g.since, quarter: num(c.gmlquarter, 1), seconds: num(c.gmlminutes) * 60 + num(c.gmlseconds), down: num(c.gmldown), kicking: num(c.gmlkicking) || c.rbLivePunt}); if (!g.o) g.o = {us: String(c.gmlteam_name[num(c.gmlhuman_team)]), them: String(c.gmlteam_name[1 - num(c.gmlhuman_team)])}; if ((api.force || rnd() < p) && num(c.gmldown) <= 4 && begin(c, g, b)) api.force = false;
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] fight', e); f = null; shut(); } return v; });
  R.modifiers('match.deadBallDelay').add(ID, function (delay, c) { return f && f.c === c ? Math.max(num(delay), 4) : delay; });
  R.modifiers('replay.record').add(ID, function (v) { return f ? false : v; });

  // ---- The choice and the call --------------------------------------------------------------------------------------
  var menu = null, card = null, knob = null;
  function box() { var r = doc.getElementById('canvas').getBoundingClientRect(); return {r: r, u: Math.min(r.width / 480, r.height / 222)}; }
  function offered(o) { // the small button by the left edge, only while the ball is dead
    offer = o; if (!o) { if (knob) { knob.remove(); knob = null; } return; } if (knob) return; var q = box(), u = q.u, b = knob = doc.createElement('button'), touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; b.type = 'button'; b.id = 'rl27-start'; b.textContent = 'START SOMETHING' + (touch ? '' : '  T'); b.setAttribute('aria-label', 'Start something with the nearest opponent');
    b.style.cssText = 'position:fixed;z-index:70;left:' + (q.r.left + 6 * u) + 'px;top:' + (q.r.top + 80 * u) + 'px;height:' + 20 * u + 'px;padding:0 ' + 6 * u + 'px;border:' + Math.max(1, 1.2 * u) + 'px solid #ff8f80;background:rgba(110,20,28,.88);color:#fff;font:400 ' + 5.6 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre;cursor:pointer;touch-action:manipulation';
    ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'pointerdown' || k === 'click') { e.preventDefault(); pickOne(); } }); }); doc.body.appendChild(b);
  }
  function shut() { if (menu) { menu.remove(); menu = null; } }
  function hide(v) { if (knob) knob.style.visibility = v ? 'hidden' : 'visible'; if (menu) menu.style.visibility = v ? 'hidden' : 'visible'; }
  function ask() {
    shut(); var q = box(), r = q.r, u = q.u, o = f.g.o, head = doc.createElement('div'); menu = doc.createElement('div'); menu.id = 'rl27-fight'; menu.setAttribute('role', 'group'); menu.setAttribute('aria-label', 'He is in your face');
    menu.style.cssText = 'position:fixed;z-index:2147483000;width:' + 330 * u + 'px;left:' + (r.left + r.width / 2 - 165 * u) + 'px;top:' + (r.top + 13 * u) + 'px;display:grid;grid-template-columns:repeat(3,1fr);gap:' + 4 * u + 'px;font-family:RBUBoot,RBCOperator8,monospace';
    head.textContent = (o.rival ? o.rival.toUpperCase() : 'HE') + (f.began ? ' IS RIGHT THERE. WHAT NOW?' : o.rival ? ' GETS IN YOUR FACE' : ' IS IN YOUR FACE'); head.style.cssText = 'grid-column:1/4;text-align:center;color:#ffe08a;background:rgba(14,18,44,.86);padding:' + 3 * u + 'px;font-size:' + 8 * u + 'px'; menu.appendChild(head);
    [f.began ? ['talk', 'TALK TRASH', '#23456e'] : ['walk', 'WALK AWAY', '#1d5a46'], ['shove', f.began ? 'SHOVE HIM' : 'SHOVE BACK', '#6b4a12'], ['swing', f.g.swings ? 'SWING: YOU ARE OUT' : 'SWING', f.g.swings ? '#c8101c' : '#7a1c22']].forEach(function (z, i) {
      var b = doc.createElement('button'); b.type = 'button'; b.textContent = z[1]; b.setAttribute('data-fight', z[0]); b.style.cssText = 'height:' + 27 * u + 'px;padding:0;border:' + Math.max(1, 1.4 * u) + 'px solid #fff;background:' + z[2] + ';color:#fff;font:400 ' + (z[1].length > 12 ? 5.4 : 7.4) * u + 'px RBUBoot,RBCOperator8,monospace;cursor:pointer;touch-action:manipulation';
      ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'pointerdown') { e.preventDefault(); choose(z[0]); } }); }); b.addEventListener('click', function (e) { e.stopPropagation(); choose(z[0]); }); menu.appendChild(b);
    }); doc.body.appendChild(menu);
  }
  root.addEventListener('keydown', function (e) { if (e.code === 'KeyT' && offer && !e.repeat && !/INPUT|TEXTAREA/.test((e.target || {}).tagName || '')) { if (pickOne()) { e.preventDefault(); e.stopImmediatePropagation(); } return; } var k = {Digit1: f && f.began ? 'talk' : 'walk', Digit2: 'shove', Digit3: 'swing'}[e.code]; if (!menu || !k) return; if (choose(k)) { e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  root.setInterval(function () { if ((f || menu || knob) && !R.controller()) { f = null; owed = null; shut(); offered(null); } }, 500);
  function banner(a, b, notes) {
    if (card) card.remove(); var q = box(), u = q.u, k = card = doc.createElement('div'); k.id = 'rl27-flag'; k.setAttribute('role', 'status'); k.style.cssText = 'position:fixed;z-index:2147483000;pointer-events:none;width:' + 300 * u + 'px;left:' + (q.r.left + q.r.width / 2 - 150 * u) + 'px;top:' + (q.r.top + 13 * u) + 'px;background:rgba(14,14,20,.94);border-left:' + 6 * u + 'px solid #ffd21f;color:#fff;font-family:RBUBoot,RBCOperator8,monospace;padding:' + 5 * u + 'px ' + 8 * u + 'px;box-sizing:border-box';
    [[a, 10, '#ffd21f'], [b, 7, '#fff'], [notes.join('   '), 5.6, '#a9e8cf']].forEach(function (z) { if (!z[0]) return; var d = doc.createElement('div'), s = Math.min(z[1], 278 / z[0].length); d.textContent = z[0]; d.style.cssText = 'white-space:pre;line-height:1.5;color:' + z[2] + ';font-size:' + s * u + 'px'; k.appendChild(d); }); doc.body.appendChild(k); root.setTimeout(function () { k.remove(); if (card === k) card = null; }, 2300);
  }

  // ---- The camera moves in, and back out again -------------------------------------------------------------------------------
  var cam = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_camera'; }), follow = cam && cam.StepEndEvent, close = 0, at = null;
  if (typeof follow === 'function') cam.StepEndEvent = root.gml_Object_obj_camera_Step_2 = function (i) {
    var out = follow.apply(this, arguments); if (!f && close <= 0) return out;
    try {
      if (f) at = [f.x, f.y]; close = Math.max(0, Math.min(1, close + (f && !(f.step === 'call' && f.t > 85) ? 0.022 : -0.045))); if (!R.controller()) close = 0; var k = close * close * (3 - 2 * close); if (k <= 0 || !at) return out;
      var v = root.g_pBuiltIn.view_camera[0], w = root.camera_get_view_width(v), h = root.camera_get_view_height(v), x = root.camera_get_view_x(v), y = root.camera_get_view_y(v), z = 1 - 0.46 * k, nw = w * z, nh = h * z;
      x += (at[0] - nw / 2 - x) * k; y += (at[1] - 6 - nh * 0.56 - y) * k; root.camera_set_view_size(v, nw, nh); root.camera_set_view_pos(v, Math.max(0, Math.min(root.g_pBuiltIn.room_width - nw, x)), Math.max(0, Math.min(root.g_pBuiltIn.room_height - nh, y)));
    } catch (e) { console.warn('[RL27] fight camera', e); close = 0; } return out;
  };

  // ---- Drawing ----------------------------------------------------------------------------------------------------------
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent; if (typeof inner !== 'function') return;
  function extras() { // officials, the flag and the dust, after the last man
    var big = Math.abs(num(f.men[0].p.image_yscale)) || 1;
    f.refs.forEach(function (r) { root.draw_set_alpha(0.3); root.draw_set_color(0); root.draw_ellipse(r.x - 6, r.y - 2, r.x + 6, r.y + 2, false); root.draw_set_alpha(1); root.draw_set_color(16777215); root.draw_sprite_ext(f.men[0].p, r.there ? art.apart : art.run, r.there ? Math.floor(tick / 10) % 6 : Math.floor(tick / 3) % 8, r.x, r.y, (r.there ? 1 : r.dir) * big, big, 0, 16777215, 1); });
    if (f.flag) { var k = Math.min(1, f.flag.t / 26), z = Math.sin(k * Math.PI) * 26; root.draw_sprite_ext(f.men[0].p, art.flag, k < 1 ? Math.floor(f.flag.t / 4) % 2 : 0, f.flag.x + (f.flag.to[0] - f.flag.x) * k, f.flag.y + (f.flag.to[1] - f.flag.y) * k - z, 1, 1, k < 1 ? f.flag.t * 22 : 0, 16777215, 1); }
    f.puffs = f.puffs.filter(function (q) { return q.t++ < 14; }); f.puffs.forEach(function (q) { root.draw_set_alpha(1 - q.t / 15); root.draw_set_color(16777215); for (var i = 0; i < 6; i++) { var a = i * Math.PI / 3 + 0.4, d = 2 + q.t * 0.6; root.draw_rectangle(q.x + Math.cos(a) * d - 0.5, q.y + Math.sin(a) * d - 0.5, q.x + Math.cos(a) * d + 0.8, q.y + Math.sin(a) * d + 0.8, false); } }); root.draw_set_alpha(1); root.draw_set_color(16777215);
  }
  object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    if (!f || !art) return inner.apply(this, arguments); var m = null, i, out; for (i = 0; i < f.men.length; i++) if (f.men[i].p === p) m = f.men[i]; if (!m) return inner.apply(this, arguments);
    var d = P[m.pose], k = (tick - m.at) / 60 * 1000 / d.ms, was = [p.sprite_index, p.image_index, p.image_xscale, p.image_angle]; k = d.loop ? k % 1 : Math.min(0.999, k);
    p.sprite_index = d.id; p.image_index = Math.floor(k * d.frames); p.image_xscale = (m.pose === 'fall' ? m.face : m.dir || m.face) * Math.abs(num(was[2]) || 1); p.image_angle = 0;
    try { out = inner.apply(this, arguments); } finally { p.sprite_index = was[0]; p.image_index = was[1]; p.image_xscale = was[2]; p.image_angle = was[3]; }
    try { if (m === f.men[f.men.length - 1]) extras(); } catch (e) { console.warn('[RL27] fight art', e); f.refs = []; f.flag = null; f.puffs = []; } return out;
  };
})(typeof window !== 'undefined' ? window : globalThis);
