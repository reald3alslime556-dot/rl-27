/*
 * RL 27: ask for the ball. Career running backs, receivers and tight ends.
 *
 * GIVE ME THE BALL (running back, before the snap): five times a game you can
 *   demand the handoff and the next play is a run to you. Tap again to take it back.
 * CALL FOR IT (after the snap, passing plays): once a play. The quarterback
 *   throws your way even if you are covered, as long as he still trusts you.
 *   Get it picked off and it is on you: coach, team and fans lose faith, the
 *   writers notice, and the quarterback looks elsewhere for a while.
 *
 * Button, G on a keyboard, Y on a pad. Offline careers only, not in practice.
 * Uses cpu.playType, cpu.careerPasser (career-matchday) and match.step.
 */
(function (root) {
  'use strict';
  var FIVE = 5, COST = {coach: -5, team: -3, rep: -2, fans: -1.2}, ID = 'rl27Callball';
  // Will he throw it to you? trust 0-1, star 1-5.
  function listens(trust, star) { return Math.max(0.15, Math.min(0.97, 0.35 + trust * 0.45 + star * 0.04)); }
  function cost(n) { var k = 1 + (n - 1) * 0.5, o = {}; Object.keys(COST).forEach(function (q) { o[q] = q === 'fans' ? COST[q] * k : Math.round(COST[q] * k); }); return o; }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {FIVE: FIVE, listens: listens, cost: cost}; return; }
  var R = root.RBC27, D = root.RBDefense, C = root.RBC27Career, M = root.RBC27CareerMatchday, doc = root.document;
  if (!R || !D || !C || !M || root.RL27Callball) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 demand and call for the ball', default: true, online: 'off'});
  var api = root.RL27Callball = {enabled: true, press: press, info: info, log: [], picked: picked}, cpu = null, call = null, play = null;
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function now() { return root.performance.now(); }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function ball() { return D.ball ? D.ball() : list(0x6b)[0] || null; }
  function word(p, t, c) { root.gml_Script_s_fieldtxt(p, p, t); list(0x72).forEach(function (q) { if (q.gmltxt === t) q.gmlcolour = c; }); }
  function pos() { try { return M.position(); } catch (_) { return null; } }
  function drill() { var S = root.RBC27CareerStart; return !!(S && S.practice && S.practice()); }
  function game(c) { return c.rl27Ask || (c.rl27Ask = {left: FIVE, want: false, trust: 0.8, picks: 0, mad: 0}); } // lives with the match
  function me(c) { return list(0x6c).filter(function (p) { return M.mine(p, c); })[0] || null; }
  // 'demand' before the snap, 'call' while the quarterback has it, or ''.
  function info() {
    var c = R.controller(), p = pos(), b, s; if (!api.enabled || !R.on(ID) || R.online() || !c || ['RB', 'WR', 'TE'].indexOf(p) < 0 || drill() || num(c.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt || num(c.gmlpossession) !== num(c.gmlhuman_team)) return {kind: ''};
    b = ball(); if (!b || b.gmlis_dead || root.gml_Script_s_is_paused_or_just_unpaused && root.gml_Script_s_is_paused_or_just_unpaused(b, b)) return {kind: ''}; var man = me(c); if (!man) return {kind: ''}; s = num(b.gmlstate);
    if ([0, 1, 18].indexOf(s) >= 0) return p === 'RB' ? {kind: 'demand', c: c, me: man, left: game(c).left, want: game(c).want} : {kind: ''};
    return s === 2 && cpu && cpu.playType === 'pass' && !cpu.passReleased ? {kind: 'call', c: c, me: man, used: !!call} : {kind: ''};
  }
  function star() { try { var h = root.global.rbCareerHS, s = h && h.stage === 'game' ? h : C.state(); return Math.max(1, Math.min(5, num(s && (s.ability || s.stars)) || 3)); } catch (_) { return 3; } }
  function press() {
    var i = info(), g; if (!i.kind) return false; g = game(i.c);
    if (i.kind === 'demand') { if (!g.want && g.left < 1) return false; g.want = !g.want; g.key = i.c.gmlplaystart_time; if (g.want) word(i.me, 'GIVE ME THE BALL!', 0x30d8ff); draw(true); return true; }
    if (call) return false; var yes = Math.random() < listens(g.trust, star()); call = {at: now(), yes: yes, me: i.me}; word(i.me, 'I AM OPEN!', 0x30d8ff); if (!yes) root.setTimeout(function () { try { if (call && !call.yes) word(call.me, 'HE LOOKS AWAY', 0xffffff); } catch (_) {} }, 500); api.log.push(yes ? 'call' : 'ignored'); draw(true); return true;
  }

  // The next play is yours.
  R.modifiers('cpu.playType').add(ID, function (p, ctx) { var c = ctx && ctx.cont || R.controller(); return c && c.rl27Ask && c.rl27Ask.want && !drill() && pos() === 'RB' ? 'run' : p; });
  // The career quarterback, one object a play.
  R.modifiers('cpu.careerPasser').add(ID, function (q, ctx) {
    cpu = q; call = null; var read = q.qbDecisionMatrix, safe = q.finalPassSafety;
    function mineNow() { return call && call.yes && call.me && !call.me.gmldead && num(q.passSerial) === num(call.serial == null ? call.serial = q.passSerial : call.serial); }
    q.qbDecisionMatrix = function (qb, cont, elapsed) {
      var plan = read.apply(this, arguments); if (!plan || !mineNow()) return plan; plan.hasCandidate = true;
      // He sees you, sets his feet, then lets it go. Nobody else gets this one.
      if (elapsed < 550 || now() - call.at < 200) { plan.target = null; plan.deadline = Math.max(num(plan.deadline), elapsed + 200); } else { plan.target = call.me; plan.forced = true; call.sent = true; }
      return plan;
    };
    q.finalPassSafety = function (qb, who) { var r = safe.apply(this, arguments); if (call && call.sent && who === call.me && !r.safe) { call.covered = true; return {safe: true, nearest: r.nearest, front: r.front}; } return r; };
    return q;
  });

  // A ball forced into coverage is easier for the other side to get to.
  R.modifiers('catch.reach').add(ID, function (reach, ctx) { return call && call.thrown && call.covered && ctx && ctx.player && !ctx.player.gmloffense ? reach * 1.35 : reach; });

  // What came of it.
  function step(c) {
    var b = ball(), g = c.rl27Ask, s = b ? num(b.gmlstate) : -1;
    if (g && g.want && s === 19) { g.want = false; g.left--; api.log.push('demand'); }
    if (call && cpu && cpu.passReleased && !call.thrown && cpu.passTarget) { call.thrown = cpu.passTarget === call.me && call.yes; api.log.push(call.thrown ? 'thrown' : 'elsewhere'); if (!call.thrown) { call.yes = false; call.done = call.thrown = true; } }
    if (call && call.thrown && !call.done) {
      if (s === 9) { call.done = true; picked(c); }
      else if (s === 5 || s === 6) { call.done = true; var h = root.GetWithArray(b.gmlholder)[0]; if (h === call.me) { game(c).trust = Math.min(1, game(c).trust + 0.12); api.log.push('catch'); } }
      else if (s === 7) { call.done = true; api.log.push('incomplete'); }
      if (call.done && call.covered) api.log.push('covered');
    }
    draw();
  }
  R.modifiers('match.step').add(ID, function (_, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] call for the ball', e); } });
  function picked(c) {
    var g = game(c), e = cost(++g.picks), h = root.global.rbCareerHS, hs = h && h.stage === 'game', m = hs ? null : C.master(), s = hs ? h : m && C.state(m), F = root.RL27Fans; g.trust = Math.max(0, g.trust - 0.4); api.log.push('pick');
    toast('PICKED OFF, AND YOU CALLED FOR IT', 'COACH TRUST ' + e.coach + '     TEAM ' + e.team + '     REPUTATION ' + e.rep); if (!s || !F) return;
    var last = String(hs ? h.lname : C.get(C.player(m), 'lname') || s.lname || 'He'), pro = false; try { pro = !!(root.RBC27ProLeague && root.RBC27ProLeague.careerStatus(m)); } catch (_) {}
    if (e.fans) e.fans = F.shares(e.fans, num(s.journey && s.journey.social && s.journey.social.fans) || 100); F.apply(s, e, hs || pro ? null : m);
    var lines = g.picks > 1 ? ['Again?! ' + last + ' waves for it in traffic and it is another pick. Somebody take his arm down.'] : [last + ' was begging for that ball with two guys on him. That interception is on HIM.', 'Quarterback gets the stat, but ' + last + ' called for that one. Everybody saw it.', last + ' has to know he is covered there. You cannot ask for that ball.'];
    F.add(s, [{kind: 'hot', mood: 'poor', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: lines[Math.floor(Math.random() * lines.length)]}]);
    if (hs) { var Q = root.RBC27CareerRecruit, st = Q && Q.state && Q.state(), w = st && st.watch; if (w) st.rows.forEach(function (r) { if (w.uids.indexOf(r.uid) >= 0) r.interest = Math.max(0, r.interest - 3); }); } else C.save(s, m);
  }

  // ---- The button and the note ------------------------------------------------------------------------
  var pill = null, was = '', note = null, touch = root.matchMedia && root.matchMedia('(pointer: coarse)').matches; root.addEventListener('pointerdown', function (e) { touch = e.pointerType === 'touch'; }, true);
  function draw(force) {
    var i = info(), key = i.kind + (i.left == null ? '' : i.left) + (i.want ? 'w' : '') + (i.used ? 'u' : '') + touch, r; if (key === was && !force) return; was = key;
    if (!pill) { pill = doc.createElement('button'); pill.type = 'button'; pill.appendChild(doc.createElement('span')); pill.id = 'rl27-ask'; pill.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); try { press(); } catch (x) { console.warn('[RL27] ask', x); } }); ['pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { pill.addEventListener(k, function (e) { e.stopPropagation(); }); }); doc.body.appendChild(pill); }
    var show = i.kind === 'demand' && (i.left > 0 || i.want) || i.kind === 'call' && !i.used; if (!show) { pill.style.display = 'none'; return; }
    r = doc.getElementById('canvas').getBoundingClientRect(); var n = Math.max(7, Math.min(11, r.height * 0.02)), pad = 9; // small to look at, with a clear margin that still counts as a tap
    pill.firstChild.textContent = i.kind === 'call' ? 'CALL' + (touch ? '' : ' (G)') : i.want ? 'YOURS ✓' : 'DEMAND ' + i.left + (touch ? '' : ' (G)'); pill.setAttribute('aria-label', i.kind === 'call' ? 'Call for the ball' : 'Demand the handoff, ' + i.left + ' left');
    pill.style.cssText = 'position:fixed;z-index:70;display:block;touch-action:none;user-select:none;-webkit-user-select:none;padding:' + pad + 'px;border:0;background:none;right:' + Math.max(2, root.innerWidth - r.right + 2) + 'px;bottom:' + Math.max(10, root.innerHeight - r.bottom + r.height * 0.33) + 'px'; pill.firstChild.style.cssText = 'display:block;padding:' + n * 0.7 + 'px ' + n * 0.9 + 'px;border-radius:' + n * 1.6 + 'px;border:1.5px solid ' + (i.want ? '#74e5bd' : '#ffe08a') + ';background:' + (i.want ? 'rgba(24,96,66,.92)' : 'rgba(34,24,58,.88)') + ';color:#fff;font:400 ' + n + 'px RBUBoot,RBCOperator8,Arial,sans-serif;white-space:pre;pointer-events:none';
  }
  function toast(a, b) {
    if (note) note.remove(); note = doc.createElement('div'); var r = doc.getElementById('canvas').getBoundingClientRect(), n = Math.max(11, Math.min(18, r.height * 0.036)), k = note; k.setAttribute('role', 'status');
    k.style.cssText = 'position:fixed;z-index:71;pointer-events:none;left:50%;transform:translateX(-50%);top:' + (r.top + r.height * 0.2) + 'px;padding:' + n * 0.7 + 'px ' + n * 1.2 + 'px;background:rgba(90,18,30,.94);border:2px solid #ffa28f;color:#fff;text-align:center;font:400 ' + n * 0.8 + 'px RBUBoot,RBCOperator8,Arial,sans-serif;line-height:1.5;white-space:pre'; k.textContent = a + '\n' + b; doc.body.appendChild(k); root.setTimeout(function () { k.remove(); }, 3200);
  }
  root.addEventListener('keydown', function (e) { if (e.code !== 'KeyG' || e.repeat || e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|TEXTAREA|SELECT)$/.test(String(e.target && e.target.tagName))) return; try { if (press()) { e.preventDefault(); e.stopImmediatePropagation(); } } catch (_) {} }, true);
  R.modifiers('match.step').add(ID + 'Pad', function (_, c) { try { var gp = c && D.gamepad && D.gamepad(); if (gp && root.gamepad_button_check_pressed(gp.gmlslot, 32772)) press(); } catch (_) {} });
  root.setInterval(function () { if (was && was !== 'false' && !R.controller()) draw(); }, 500);
})(typeof window !== 'undefined' ? window : globalThis);
