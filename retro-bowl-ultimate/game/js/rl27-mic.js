/*
 * RL 27 Mic'd Up: what the players say to each other after a big play.
 *
 * Recorded voices for you, your rival (any opponent), a teammate, an official
 * and your coach. They wait for the booth to finish (rl27-voice.js, queue), so
 * nobody talks over anybody, and a small MIC'D UP tag shows who is wired.
 * Career games only, never in practice. Follows the booth's mute and the
 * game's Sound FX option. RL27Mic.enabled = false turns it off.
 *
 * TO ADD A LINE: put name.mp3 in html5game/sound/rl27/mic and add it below.
 * The voices are computer-made with Kokoro (Apache 2.0).
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, V = root.RL27Voice, M = root.RBC27CareerMatchday, L = root.RL27Locker, doc = root.document, ID = 'rl27Mic', rnd = Math.random; if (!R || !D || !V || !V.queue || !M || !L || root.RL27Mic) return;
  R.feature({id: ID, area: 'gameday', name: "RL 27 Mic'd Up", default: true, online: 'off'});
  var LINES = {
    td: ['me-td1', 'me-td2', 'me-td3', 'me-td4', 'rv-td1', 'rv-td2', 'mt-td1', 'mt-td2', 'mt-td3', 'co-td1'], big: ['me-big1', 'me-big2', 'me-big3', 'mt-big1', 'co-big1'], sack: ['me-sack1', 'me-sack2', 'mt-td1'], int: ['me-int1', 'me-int2', 'mt-td2'],
    stop: ['rv-stop1', 'rv-stop2', 'rv-stop3', 'rv-stop4', 'mt-bad1'], miss: ['me-bad1', 'me-bad2', 'mt-bad1', 'rv-stop1'], pick: ['co-bad1', 'rv-stop4', 'me-bad2'], first: ['rf-first1'], ref: ['rf-talk1'], jaw: ['rv-jaw1', 'rv-jaw2', 'rv-jaw3'], back: ['me-jaw1', 'me-jaw2'], pals: ['mt-fight1'], split: ['rf-break1'], flag: ['rf-flag1'], out: ['rf-out1'], half: ['co-half1']
  }, ODDS = {td: 0.8, big: 0.6, sack: 0.75, int: 0.8, stop: 0.32, miss: 0.35, pick: 0.6, first: 0.3, ref: 0.05, jaw: 1, back: 1, pals: 0.7, split: 1, flag: 1, out: 1, half: 1}, WHO = {me: '', rv: 'OPPONENT', mt: 'TEAMMATE', rf: 'OFFICIAL', co: 'COACH'};
  var api = root.RL27Mic = {enabled: true, LINES: LINES, log: [], say: say}, used = [], quiet = 0, p = null, fight = '', tag = null;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function life() { var h = root.global && root.global.rbCareerHS, m = R.master(); if (h && h.stage === 'game') return h; if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return root.RBC27Career.playerSeason(m) ? root.RBC27Career.state(m) : null; } catch (_) { return null; } }
  function off(c) { var m = R.master(), T = root.RBC27CareerStart; return !api.enabled || !R.on(ID) || R.online() || !m || num(m.gmlgamepractice) || T && T.practice && T.practice() || root.RL27Commentary && root.RL27Commentary.practice(c) || !life(); }
  function say(kind, force) {
    var now = Date.now(); if (!force && (now < quiet || rnd() > ODDS[kind])) return ''; var l = LINES[kind].filter(function (n) { return used.indexOf(n) < 0; }); if (!l.length) l = LINES[kind]; var n = l[Math.floor(rnd() * l.length)]; if (!V.queue(['mic/' + n], function () { show(n); })) return ''; used.push(n); if (used.length > 12) used.shift(); quiet = now + 6500; api.log.push(n); return n;
  }
  function show(n) { // who is wired up, in the corner, while he talks
    if (tag) tag.remove(); var q = doc.getElementById('canvas'); if (!q) return; var r = q.getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), k = n.slice(0, 2), name = k === 'me' ? String(L.who(life()).last).toUpperCase() : k === 'rv' && root.RL27Fights && root.RL27Fights.now && root.RL27Fights.now.g.o && root.RL27Fights.now.g.o.rival ? root.RL27Fights.now.g.o.rival.split(' ').pop().toUpperCase() : WHO[k], d = tag = doc.createElement('div'), i, b;
    d.id = 'rl27-mic'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;z-index:69;pointer-events:none;left:' + (r.left + 6 * u) + 'px;top:' + (r.top + 60 * u) + 'px;display:flex;align-items:center;gap:' + 3 * u + 'px;padding:' + 2.5 * u + 'px ' + 5 * u + 'px;background:rgba(14,14,20,.86);border-left:' + 3 * u + 'px solid #ff3b2f;color:#fff;font:400 ' + 5.6 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; d.textContent = "MIC'D UP  " + name + ' ';
    for (i = 0; i < 4; i++) { b = doc.createElement('i'); b.style.cssText = 'display:block;width:' + 1.6 * u + 'px;height:' + 7 * u + 'px;background:#ff8a3a'; if (b.animate) b.animate([{transform: 'scaleY(.25)'}, {transform: 'scaleY(1)'}, {transform: 'scaleY(.4)'}], {duration: 260 + i * 70, iterations: 12, direction: 'alternate'}); d.appendChild(b); } doc.body.appendChild(d); root.setTimeout(function () { d.remove(); if (tag === d) tag = null; }, 2600);
  }
  function step(c) {
    var f = root.RL27Fights && root.RL27Fights.now, key = f ? f.step + (f.step === 'act' ? f.choice : '') : ''; if (key !== fight) { fight = key; if (f && !off(c)) { if (f.step === 'jaw') say('jaw', 1); else if (f.step === 'act' && f.you && f.choice !== 'walk') say('back', 1); else if (f.step === 'act') say('pals', rnd() < 0.7); else if (f.step === 'break') say('split', 1); else if (f.step === 'call') say(f.out ? 'out' : f.who !== 'both' ? 'flag' : 'ref', f.out || f.who !== 'both'); } }
    if (c.rl27Boost && !c.rl27Rally) { c.rl27Rally = 1; if (!off(c)) root.setTimeout(function () { say('half', 1); }, 600); }
    if (f || num(c.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt) return; var b = D.ball(), s = b ? num(b.gmlstate) : -1, t = num(c.gmlplaystart_time); if (!b || [0, 1, 18].indexOf(s) >= 0) return; if (!p || p.t !== t) { if (off(c)) return; p = {t: t, thrown: false, done: false, me: men().filter(function (q) { return M.mine(q, c); })[0] || null, x: num(c.gmlx_scrim), dir: num(c.gmldrivedir) === -1 ? -1 : 1}; }
    if (s === 3) p.thrown = true; if (p.done || !p.me || [4, 6, 7, 9, 11].indexOf(s) < 0) return; p.done = true; var me = p.me, h = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0], qb = me.gmloffense && num(me.gmlposition) === 1, mine = h === me || qb && p.thrown, y = (num(s === 4 ? b.gmlxdead : b.x) - p.x) * p.dir / 20, k = '';
    if (s === 6) k = h && h.gmloffense && mine ? 'td' : ''; else if (s === 4 && h && h.gmloffense && me.gmloffense) k = mine && y >= 18 ? 'big' : h === me && y <= 1 ? 'stop' : mine && y >= num(c.gmlyards, 99) ? 'first' : ''; else if (s === 7) k = qb ? 'miss' : ''; else if (s === 9) k = !me.gmloffense && h === me ? 'int' : qb ? 'pick' : ''; else if (s === 11) k = !me.gmloffense && Math.hypot(num(me.x) - num(b.x), num(me.y) - num(b.y)) < 30 ? 'sack' : qb ? 'stop' : '';
    if (!k) k = 'ref'; root.setTimeout(function () { try { say(k); } catch (_) {} }, 350);
  }
  function men() { var a = root.GetWithArray(root.YYASSET_REF(0x6c)) || [], b = root.GetWithArray(root.YYASSET_REF(0x6d)) || []; return Object.keys(a).map(function (k) { return a[k]; }).concat(Object.keys(b).map(function (k) { return b[k]; })).filter(Boolean); }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn("[RL27] mic'd up", e); } return v; });
})(typeof window !== 'undefined' ? window : globalThis);
