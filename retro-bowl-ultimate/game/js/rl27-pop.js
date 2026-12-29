/*
 * RL 27 crowd pops: the whole stadium goes off when the home team makes a play.
 * Recorded crowds (html5game/sound/rl27/crowd), picked by how big the play was:
 *   td      touchdown                          take   interception, fumble, fourth down stop, their missed kick
 *   hit     sack, 15+ yards, third down stop   rise   a runner in the clear with the end zone ahead
 * While it lasts everybody in the home stands is jumping (dynamic-crowd.js reads
 * wild) and the picture shakes (stadium-pulse.js jolt). Bigger stadiums are louder.
 * Off in practice, spring games and online. storm() is the noise for rl27-storm.js.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, ID = 'rl27Pop'; if (!R || !D || root.RL27Pop) return;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 crowd pops', default: true, online: 'off'});
  var DIR = 'html5game/sound/rl27/crowd/', SETS = {td: ['td1', 'td2'], take: ['take1', 'take2'], hit: ['hit1', 'hit2', 'hit3'], rise: ['rise'], storm: ['storm']}, LONG = {td: 7500, take: 5000, hit: 2300, rise: 2600}, bufs = {}, last = {}, now = [], until = 0, play = null, scores = null, turn = {};
  var api = root.RL27Pop = {enabled: true, live: live, pop: pop, storm: storm, get wild() { return until > Date.now() ? Math.min(1, (until - Date.now()) / 700) : 0; }, log: []};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function sound() { var c = root.g_WebAudioContext; try { return c && c.state === 'running' && !root.document.hidden && num(root.ds_map_find_value(R.master().gmlmap_options, 'op_soundfx')) > 0 ? c : null; } catch (_) { return null; } }
  function live() { var m = R.master(), S = root.RBC27CareerStart; return !!(api.enabled && R.on(ID) && !R.online() && m && !m.gmlgamepractice && !(S && S.practice && S.practice()) && !(root.RL27OT7 && root.RL27OT7.run) && !(root.RL27Commentary && root.RL27Commentary.practice && root.RL27Commentary.practice(R.controller()))); }
  function load(name) {
    if (bufs[name]) return bufs[name]; var A = root.OfflineAudioContext || root.webkitOfflineAudioContext, x = new A(2, 1, 32000);
    return bufs[name] = root.fetch(DIR + name + '.mp3').then(function (r) { if (!r.ok) throw new Error(name); return r.arrayBuffer(); }).then(function (b) { return new Promise(function (ok, no) { var p = x.decodeAudioData(b, ok, no); if (p && p.catch) p.catch(no); }); }).catch(function (e) { delete bufs[name]; console.warn('[RL27] crowd', e); return null; });
  }
  function ready() { ['td', 'take', 'hit', 'rise'].forEach(function (k) { SETS[k].forEach(load); }); }
  function out(ctx) { var T = root.RBC27TouchdownAudio; return T && T.mix ? T.mix(ctx) : ctx.destination; }
  function hush(sec) { now.forEach(function (v) { try { v.g.gain.cancelScheduledValues(v.c.currentTime); v.g.gain.setTargetAtTime(0, v.c.currentTime, sec / 3); v.s.stop(v.c.currentTime + sec); } catch (_) {} }); now = []; }
  function start(name, gain, loop, asked) {
    return load(name).then(function (b) {
      var ctx = sound(); if (!b || !ctx || !loop && Date.now() - asked > 900) return null; var s = ctx.createBufferSource(), g = ctx.createGain(), v = {s: s, g: g, c: ctx}; s.buffer = b; s.loop = !!loop; s.playbackRate.value = 0.97 + Math.random() * 0.06; g.gain.value = gain; s.connect(g); g.connect(out(ctx)); s.onended = function () { now = now.filter(function (q) { return q !== v; }); s.disconnect(); g.disconnect(); }; if (loop) { g.gain.value = 0; g.gain.linearRampToValueAtTime(gain, ctx.currentTime + 0.5); } s.start(); return v;
    });
  }
  function size(c) { var h = root.global && root.global.rbCareerHS; return h && h.stage === 'game' ? 0.62 : 0.62 + 0.38 * Math.min(1, num(c && c.rbCrowdLevel, 5) / 8); }
  function pop(kind, k) { // k: how hard, 0 to 1
    var set = SETS[kind], c = R.controller(), i, name, was = until - Date.now(); if (!set || !c) return; k = k || 1; i = turn[kind] = ((turn[kind] == null ? Math.floor(Math.random() * set.length) : turn[kind]) + 1) % set.length; name = set[i];
    if (kind === 'td' || kind === 'take') hush(0.5); until = Math.max(until, Date.now() + LONG[kind] * (0.6 + 0.4 * k)); api.log.push(kind); if (api.log.length > 40) api.log.shift();
    if (root.RBC27Pulse && root.RBC27Pulse.jolt) root.RBC27Pulse.jolt(kind === 'td' ? 900 : kind === 'take' ? 700 : 320, (kind === 'td' ? 5 : kind === 'take' ? 4 : 2) * k * size(c));
    if (sound()) start(name, (kind === 'td' ? 1.15 : kind === 'take' ? 1.1 : kind === 'rise' ? 0.75 : 0.95) * k * size(c), false, Date.now()).then(function (v) { if (v) now.push(v); });
  }
  function storm() { var v = null, off = false; if (sound()) { hush(0.8); start('storm', 1, true, 0).then(function (q) { if (off && q) { q.s.stop(); return; } v = q; }); start('td1', 1, false, Date.now()); } return function () { off = true; if (v) try { v.g.gain.setTargetAtTime(0, v.c.currentTime, 0.45); v.s.stop(v.c.currentTime + 2); } catch (_) {} v = null; }; }

  // ---- What just happened -------------------------------------------------------------------------------
  function man(b) { try { return b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0] || null; } catch (_) { return null; } }
  function cheers(side) { var d = root.RL27GameDay && root.RL27GameDay.day; return side === 1 ? 1 : d && d.neutral ? 0.85 : 0; } // half the building on neutral ground
  function step(c) {
    var s = num(c.gmlstate), b, bs, off, k, gain, p, h, dir; if (!c.gmlteam_score || !live()) { play = null; return; } if (s === 10) { if (now.length) hush(0.2); until = 0; return; }
    if (!last.c || last.c !== c) { last = {c: c}; scores = null; ready(); } if (s !== 2) return; b = D.ball(); if (!b) return; bs = num(b.gmlstate);
    if (!play || play.b !== b) play = {b: b, off: num(c.gmlpossession), down: num(c.gmldown), need: num(c.gmlyards), x: num(c.gmlx_scrim), dir: num(c.gmldrivedir) < 0 ? -1 : 1, kick: num(c.gmlkicking), far: 0}; p = play; if (p.done) return; off = p.off;
    var trick = p.down === 99 || p.down === 6 || p.kick || c.rbLivePunt;
    if (bs === 6) { p.done = 1; if (p.down === 6) { if (cheers(off)) pop('hit', cheers(off)); return; } h = man(b); if (!h) return; k = h.gmloffense ? num(c.gmlpossession) : 1 - num(c.gmlpossession); if (c.rbLivePunt) k = num(c.rbLivePunt.receivingTeam); if (cheers(k)) pop('td', cheers(k)); return; }
    if (num(c.gmlkicking) === 1 && (bs === 14 || bs === 15)) { p.done = 1; k = cheers(bs === 14 ? off : 1 - off); if (k) pop(bs === 14 ? 'hit' : 'take', k * (bs === 14 ? 1 : 0.85)); return; }
    if (trick) return;
    if ((bs === 9 || bs === 21 || bs === 10) && !p.took) { p.took = 1; k = cheers(1 - off); if (k) pop('take', k); return; }
    if (bs === 11) { p.done = 1; k = cheers(1 - off); if (k) pop('hit', k * (p.down >= 3 ? 1 : 0.9)); return; }
    if (bs === 5 && !b.gmlis_dead && !p.took) { h = man(b); if (!h || !h.gmloffense || !(k = cheers(off))) return; gain = (num(h.x) - p.x) * p.dir / 20; if (gain >= 15 && !p.far) { p.far = 1; pop('hit', k * (gain >= 28 ? 1 : 0.8)); } if (gain >= 32 && p.far < 2) { p.far = 2; dir = p.dir > 0 ? 2300 - num(h.x) : num(h.x) - 300; if (dir > 160) pop('rise', k); } return; }
    if ((bs === 4 || bs === 7 || bs === 8) && !p.took) { p.done = 1; if (p.down < 3 || p.down > 4) return; gain = bs === 7 ? 0 : (num(b.gmlxdead, num(b.x)) - p.x) * p.dir / 20; k = cheers(1 - off); if (gain < p.need && k) pop(p.down === 4 ? 'take' : 'hit', k * (p.down === 4 ? 1 : 0.8)); }
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] crowd pops', e); api.enabled = false; } return v; });
})(typeof window !== 'undefined' ? window : globalThis);
