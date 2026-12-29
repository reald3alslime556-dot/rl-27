/*
 * RL 27 run calls: the booth follows the man with the ball.
 *
 *   move  he makes a man miss, trucks him, stiff arms or breaks a tackle; beat
 *         three men, or run through two, and it is the "nobody can bring him down" call
 *   scramble  a quarterback on the run passes the sticks
 *   mark  a breakaway is counted down as he crosses the lines: "He's at the 30! The 20! The 10!"
 *
 * Runs, catches, kick returns and interception returns, both teams. Only watches:
 * nothing here moves a player. Words and clips: rl27-commentary-core.js and
 * rl27-voice.js. Off: RL27RunCall.enabled = false in the console.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, K = root.RL27RunCallCore, B = root.RL27Commentary, ID = 'rl27RunCall';
  if (!R || !D || !K || !B || root.RL27RunCall) return;
  var OFFENSE = 0x6c, DEFENSE = 0x6d, FALLING = 4, DIVE = 5, JUMP = 8, STIFF = 9, HELD = 5, LIVE = 2;
  var api = root.RL27RunCall = {enabled: true, log: []}, run = null, trucks = 0;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object' && id.gmlanim != null) return id; try { return (root.GetWithArray(id) || [])[0] || null; } catch (_) { return null; } }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(function (p) { return p && !p.gmldead; }); }
  function trucked() { var t = root.RBC27Trucking; return t && t.stats ? num(t.stats.wins) : 0; }
  // Which way the man with the ball is going.
  function heading(c, h) { var t = c.rbLivePunt, way = t && num(t.receiverDir) || (num(c.gmldrivedir, 1) < 0 ? -1 : 1); return h.gmloffense ? way : -way; }
  function side(c, h) { var off = c.rbLivePunt ? num(c.rbLivePunt.receivingTeam) : num(c.gmlpossession) ? 1 : 0; return h.gmloffense ? off : 1 - off; }

  function begin(c, b, h) {
    var way = heading(c, h), x = num(h.x); trucks = trucked();
    run = {c: c, b: b, man: h, way: way, from: x, to: yards(x, way), beaten: 0, hits: 0, near: new Map(), done: new Set(), held: null, anim: num(h.gmlanim), id: {}};
  }
  function yards(x, way) { return way > 0 ? (2300 - x) / 20 : (x - 300) / 20; }

  function beat(c, how, d) {
    if (d) { if (run.done.has(d)) return; run.done.add(d); }
    run.beaten++; if (how !== 'miss') run.hits++;
    var k = K.call(how, run.beaten, run.hits); api.log.push(k + ':' + how); if (api.log.length > 60) api.log.shift();
    B.call('move', side(c, run.man), run.man, {how: k});
  }
  function step(c) {
    var b, h, now, foes, x, y, way, t, held, anim, ahead = 99, mark, gain;
    if (!api.enabled || num(c.gmlstate) !== LIVE || !(b = D.ball()) || num(b.gmlstate) !== HELD && num(b.gmlstate) !== 9 || b.gmlis_dead) { run = null; return; }
    h = one(b.gmlholder); if (!h || h.gmldead || num(h.gmlanim) === FALLING) { run = null; return; }
    if (!run || run.b !== b || run.man !== h || run.c !== c) return begin(c, b, h);
    now = Date.now(); x = num(h.x); y = num(h.y); way = run.way; anim = num(h.gmlanim); foes = list(h.gmloffense ? DEFENSE : OFFENSE);
    var scrim = num(c.gmldown) >= 1 && num(c.gmldown) <= 4, past = !scrim || !h.gmloffense || (x - num(c.gmlx_scrim)) * way > 0;

    // Contact first: a truck, a stiff arm, or he was wrapped up and got loose.
    held = one(h.gmltackling); if (held && !!held.gmloffense === !!h.gmloffense) held = null;
    t = trucked();
    if (t > trucks) { trucks = t; beat(c, 'truck', run.held || held || closest(foes, x, y)); }
    else if (anim === STIFF && run.anim !== STIFF) beat(c, 'arm', held || run.held || closest(foes, x, y));
    else if (run.held && !held) run.loose = {d: run.held, at: now};
    if (run.loose && now - run.loose.at > 220) { if (!held && Math.hypot(num(run.loose.d.x) - x, num(run.loose.d.y) - y) > 14) beat(c, 'break', run.loose.d); run.loose = null; }
    if (held) run.loose = null;
    run.held = held; run.anim = anim;

    // Men who had a shot at him and did not touch him.
    foes.forEach(function (d) {
      var dx = (num(d.x) - x) * way, dy = Math.abs(num(d.y) - y), gap = Math.hypot(dx, dy), n = run.near.get(d), busy = one(d.gmltackling);
      if (busy && busy !== h) { run.near.delete(d); return; } // a blocker has him
      if (dx > 0 && dy < 60) ahead = Math.min(ahead, dx / 20);
      if (!n && dx > -4 && gap < 24) run.near.set(d, n = {at: now, dove: false});
      if (!n) return; if (num(d.gmlanim) === DIVE || num(d.gmlanim) === FALLING) n.dove = true;
      if (now - n.at > 1500) { run.near.delete(d); return; }
      if (past && !held && (dx < -26 || n.dove && dx < -12)) { run.near.delete(d); beat(c, 'miss', d); }
    });

    // The yard lines.
    t = yards(x, way); mark = K.crossed(run.to, t); run.to = Math.min(run.to, t); gain = scrim && h.gmloffense ? (x - num(c.gmlx_scrim)) * way / 20 : 0;
    if (scrim && h.gmloffense && h.gmlqb_rushing && !run.first && num(c.gmlyards) > 0 && gain >= num(c.gmlyards)) { run.first = true; api.log.push('sticks'); B.call('scramble', side(c, h), h, {how: 'first'}); }
    if (mark && !held && (run.away || mark > 5) && K.away({ran: (x - run.from) * way / 20, gain: gain, pass: h.gmloffense && num(h.gmlposition) !== 1 && !h.gmlqb_rushing, ahead: ahead})) {
      run.away = true; api.log.push('at ' + mark); B.call('mark', side(c, h), h, {mark: mark, run: run.id});
    }
  }
  function closest(foes, x, y) { var best = null, n = 60; foes.forEach(function (d) { var g = Math.hypot(num(d.x) - x, num(d.y) - y); if (g < n && !run.done.has(d)) { n = g; best = d; } }); return best; }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] run calls', e); run = null; } return v; });
})(typeof window !== 'undefined' ? window : globalThis);
