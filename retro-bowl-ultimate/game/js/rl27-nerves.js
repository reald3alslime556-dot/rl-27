/*
 * RL 27 rattled quarterback: every sack, hit and hurry (rl27-rush.js) gets in a
 * computer quarterback's head for the rest of the game. The more it does, the
 * earlier he throws, the more he misses, and sometimes he runs from a rusher
 * who is not there. Yours too, when you catch passes for a living.
 * A small tag shows how he is doing between plays, never during one.
 * Offline only. RL27Nerves.enabled = false turns it off.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, K = root.RL27NervesCore, C = root.RBC27Career, X = root.RL27Rush, doc = root.document, ID = 'rl27Nerves'; if (!R || !D || !K || !C || !X || root.RL27Nerves) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 rattled quarterbacks', default: true, online: 'off'});
  var api = root.RL27Nerves = {enabled: true, of: of, log: []}, tag = null, was = '', ghost = null;
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function on() { return api.enabled && R.on(ID) && !R.online() && !(root.RL27OT7 && root.RL27OT7.live); }
  function box(c) { return c.rl27Nerves || (c.rl27Nerves = [0, 0]); }
  function of(c, side) { return c && c.rl27Nerves ? num(c.rl27Nerves[side]) : 0; }
  function now(qb) { var c = R.controller(); return c && on() && qb && qb.gmloffense ? of(c, num(c.gmlpossession)) : 0; }
  X.heard.push(function (e) {
    if (!on() || !e.passed) return; var side = 1 - e.defense, b = box(e.c), m = e.qb && e.qb.gmlpmap, poise = m != null && m !== -4 && C.exists(m) ? num(C.get(m, 'skill')) || 5 : 5, ball = D.ball && D.ball(), v = K.after(b[side], {men: e.men, end: e.end, gain: e.gain, score: ball && num(ball.gmlstate) === 6 && e.end === 'done'}, poise);
    if (K.word(v) !== K.word(b[side]) && v > b[side]) api.log.push(K.word(v)); b[side] = v;
  });
  // ---- What it does to him ------------------------------------------------------------------
  function wrap(name, make) { var native = D[name]; if (typeof native !== 'function') return; D[name] = make(native); if (R.layer) R.layer('RBDefense.' + name, ID, native); }
  wrap('passAccuracyTarget', function (previous) { return function () { var a = previous.apply(this, arguments), c = R.controller(); return c && on() ? a - K.miss(of(c, num(c.gmlpossession))) : a; }; });
  wrap('qbDecisionMatrix', function (previous) { return function (qb) { var p = previous.apply(this, arguments), v = now(qb); if (p && v && Number.isFinite(Number(p.deadline))) p.deadline = Math.max(700, p.deadline - K.rush(v)); return p; }; });
  wrap('qbPocketThreat', function (previous) { return function (qb) { // the rusher only he can see: one roll a play
    var p = previous.apply(this, arguments), v = now(qb), c = R.controller(); if (!p || !v) return p; if (!ghost || ghost.c !== c || ghost.t !== c.gmlplaystart_time) { ghost = {c: c, t: c.gmlplaystart_time, yes: Math.random() < K.ghost(v), at: root.performance.now()}; if (ghost.yes) api.log.push('ghost'); }
    return ghost.yes && root.performance.now() - ghost.at > 900 ? Object.assign({}, p, {distance: Math.min(num(p.distance), Math.max(24, num(p.distance) * 0.45)), arrivalFrames: Math.min(num(p.arrivalFrames), 16)}) : p;
  }; });
  // ---- The tag ----------------------------------------------------------------------------------
  function text(c) {
    var b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1; if (!on() || num(c.gmlstate) !== 2 || [0, 1, 18, 4, 7, 11].indexOf(s) < 0 || num(c.gmlkicking) || num(c.gmldown) > 4) return ''; var poss = num(c.gmlpossession), ours = poss === num(c.gmlhuman_team), v = of(c, poss), M = root.RBC27CareerMatchday, pos = M && M.careerMatch() ? M.position() : '';
    if (ours && (!pos || pos === 'QB' || v < 25)) return ''; return v < 12 && !ours ? '' : (ours ? 'OUR QB' : 'THEIR QB') + '|' + K.word(v) + '|' + Math.round(v / 10);
  }
  function draw(c) {
    var t = c ? text(c) : ''; if (t === was) return; was = t; if (tag) { tag.remove(); tag = null; } if (!t) return; var q = t.split('|'), n = num(q[2]), r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), d = tag = doc.createElement('div'), i, k, ink = n >= 7 ? '#ff5a4d' : n >= 5 ? '#ff9a3d' : n >= 2 ? '#ffd45a' : '#8fe0b8'; d.id = 'rl27-nerves'; d.setAttribute('role', 'status'); d.setAttribute('aria-label', q[0] + ' ' + q[1]);
    d.style.cssText = 'position:fixed;z-index:69;pointer-events:none;left:' + (r.left + 6 * u) + 'px;top:' + (r.top + 30 * u) + 'px;display:flex;align-items:center;gap:' + 4 * u + 'px;padding:' + 2.4 * u + 'px ' + 5 * u + 'px;background:rgba(14,14,20,.8);color:#fff;font:400 ' + 5.4 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; d.appendChild(doc.createTextNode(q[0]));
    k = doc.createElement('span'); k.style.cssText = 'display:flex;gap:' + 0.8 * u + 'px'; for (i = 0; i < 10; i++) { var s = doc.createElement('i'); s.style.cssText = 'display:block;width:' + 2.4 * u + 'px;height:' + 5 * u + 'px;background:' + (i < n ? ink : 'rgba(255,255,255,.2)'); k.appendChild(s); } d.appendChild(k); var w = doc.createElement('b'); w.textContent = q[1]; w.style.cssText = 'font-weight:400;color:' + ink; d.appendChild(w); doc.body.appendChild(d);
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { draw(c); } catch (e) { api.enabled = false; console.warn('[RL27] nerves', e); } return v; });
  root.setInterval(function () { if (was && !R.controller()) draw(null); }, 500);
})(typeof window !== 'undefined' ? window : globalThis);
