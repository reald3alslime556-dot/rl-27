/*
 * RL 27 Mic'd Up: what the players say to each other after a big play.
 *
 * Recorded voices for you, your rival (any opponent), a teammate, an official
 * and your coach. They wait for the booth to finish (rl27-voice.js, queue), so
 * nobody talks over anybody, and a small MIC'D UP tag shows who is wired.
 * Heated games bring out the language (RAW); RL27Mic.raw = false keeps it clean.
 * Career games only, never in practice. Follows the booth's mute and the
 * game's Sound FX option. RL27Mic.enabled = false turns it off.
 *
 * TO ADD A LINE: put name.mp3 in html5game/sound/rl27/mic and add it below.
 * kind picks the moment; q, d, l and b hold what a quarterback, a lineman, a
 * linebacker and a corner or safety say in it instead. def is any defender.
 * The voices are computer-made with ElevenLabs (Eleven v4), shouted on purpose.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, V = root.RL27Voice, M = root.RBC27CareerMatchday, L = root.RL27Locker, doc = root.document, ID = 'rl27Mic', rnd = Math.random; if (!R || !D || !V || !V.queue || !M || !L || root.RL27Mic) return;
  R.feature({id: ID, area: 'gameday', name: "RL 27 Mic'd Up", default: true, online: 'off'});
  var LINES = {
    td: ['me-td1', 'me-td2', 'me-td3', 'me-td4', 'rv-td1', 'rv-td2', 'mt-td1', 'mt-td2', 'mt-td3', 'co-td1', 'me-td5', 'me-td6', 'me-td7', 'me-td8', 'me-bus1', 'me-tape1', 'rv-td3', 'mt-td4', 'mt-meat1', 'co-td2', 'me-cheeks1', 'me-mama1', 'me-him1', 'me-cooked1', 'me-sauce1', 'rv-cap2', 'mt-gang1', 'mt-him1'], big: ['me-big1', 'me-big2', 'me-big3', 'mt-big1', 'co-big1', 'me-big4', 'me-big5', 'me-big6', 'me-td5', 'me-tape1', 'mt-big2', 'mt-jock1', 'mt-meat1', 'co-td2', 'me-ankles1', 'me-mama1', 'me-soul1', 'me-sauce1', 'mt-gang1', 'mt-him1'], stop: ['rv-stop1', 'rv-stop2', 'rv-stop3', 'rv-stop4', 'mt-bad1', 'me-bad1', 'rv-stop5', 'rv-stop6', 'rv-stop7', 'rv-quit1', 'rv-slip1', 'rv-mid1', 'rv-cap1'], first: ['rf-first1', 'me-big2'], ref: ['rf-talk1'],
    jaw: ['rv-jaw1', 'rv-jaw2', 'rv-jaw3', 'rv-jaw4', 'rv-jaw5', 'rv-quit1', 'rv-mid1', 'rv-cap1', 'rv-cap2'], back: ['me-jaw1', 'me-jaw2', 'me-jaw3', 'me-jaw4', 'me-jaw5', 'me-hit4', 'me-cheeks1'], pals: ['mt-fight1', 'co-fight1'], split: ['rf-break1'], flag: ['rf-flag1'], out: ['rf-out1'], half: ['co-half1'], start: ['me-start1', 'me-start2', 'me-start3', 'me-jaw4', 'me-bus1'], reply: ['rv-back1', 'rv-jaw2', 'rv-jaw3', 'rv-back3', 'rv-jaw4'], left: ['rv-back2'], warn: ['rf-warn1']
  }, SPOT = {
    q: {td: ['me-qtd1', 'me-qtd2', 'me-qtd3', 'me-td3', 'mt-qb1', 'co-qb1', 'rv-td2', 'me-qtd4', 'me-qtd5', 'me-tape1', 'rv-td3', 'mt-meat1', 'co-td2', 'me-him1', 'me-cooked1', 'mt-him1'], run: ['me-qrun1', 'me-td1', 'me-td2', 'me-qrun2', 'me-bus1', 'me-sauce1', 'me-him1'], big: ['me-qbig1', 'me-qbig2', 'mt-qb1', 'co-qb1', 'me-qbig3', 'me-qtd4', 'me-qtd5', 'mt-meat1'], first: ['me-qfirst1', 'rf-first1'], miss: ['me-qmiss1', 'me-qmiss2', 'me-bad2', 'mt-qb2', 'co-qb2', 'rv-stop1', 'rv-stop6'], pick: ['me-qpick1', 'me-qpick2', 'rv-qpick1', 'co-bad1', 'mt-bad1', 'rv-qpick2', 'rv-stop7', 'co-bad2', 'rv-mid1'], sack: ['me-qsack1', 'me-qsack2', 'rv-qsack1', 'rv-qsack2', 'mt-qb2', 'co-qb2', 'me-qsack3', 'rv-qsack3', 'rv-qsack4', 'rv-slip1'], set: ['me-qset1', 'me-qset2', 'me-qset3']},
    d: {sack: ['me-dsack1', 'me-dsack2', 'me-dsack3', 'me-sack1', 'me-sack2', 'mt-def1', 'mt-def3', 'me-dsack4', 'me-dsack5', 'me-dsack6', 'mt-def4', 'mt-cones1', 'co-quit1', 'me-night1', 'me-soul1'], stop: ['me-dstop1', 'me-dstop2', 'rv-dstop1', 'co-def1', 'me-dstop3', 'me-hit4', 'co-def3'], set: ['me-dset1', 'me-dset2']},
    l: {sack: ['me-lsack1', 'me-sack1', 'me-sack2', 'mt-def1', 'mt-def3', 'me-lsack2', 'me-dsack4', 'me-dsack6', 'mt-def4', 'mt-cones1', 'co-quit1', 'me-night1', 'me-soul1'], stop: ['me-lstop1', 'me-lstop2', 'rv-dstop1', 'co-def1', 'me-lstop3', 'me-dstop3', 'me-hit4', 'co-def3'], set: ['me-lset1', 'me-lset2']},
    b: {int: ['me-bint1', 'me-bint2', 'me-int1', 'me-int2', 'mt-def1', 'me-bint3', 'me-bint4', 'mt-def4'], pass: ['me-bpass1', 'me-bpass2', 'me-bpass3', 'mt-def2', 'me-bpass4', 'me-bpass5', 'me-bpass6', 'me-clamps1', 'me-cheeks1'], stop: ['me-bstop1', 'me-hit2', 'co-def1', 'me-hit3', 'me-hit4', 'co-def3'], set: ['me-bset1', 'me-bset2']},
    def: {sack: ['me-sack1', 'me-sack2', 'mt-def1', 'me-dsack4', 'me-dsack6'], int: ['me-int1', 'me-int2', 'mt-def1', 'me-bint3', 'me-bint4'], pass: ['me-bpass2', 'me-bpass3', 'mt-def2', 'me-bpass4', 'me-bpass6'], hit: ['me-hit1', 'me-hit2', 'co-def1', 'me-hit3', 'me-hit4', 'me-hit5', 'mt-bus1', 'co-def3', 'me-soul1', 'me-cooked1'], third: ['me-third1', 'me-third2', 'mt-def2', 'me-third3', 'mt-def4', 'co-quit1'], let: ['me-let1', 'me-let2', 'rv-dbig1', 'co-def2', 'rv-dbig2', 'co-def4'], beat: ['me-let1', 'me-let2', 'rv-dtd1', 'co-def2', 'rv-dtd2', 'rv-dbig2', 'rv-cap1'], six: ['me-six1', 'me-td3', 'me-bint3', 'me-td7']}
  }, ODDS = {td: 0.8, run: 0.75, big: 0.6, sack: 0.75, int: 0.85, six: 1, stop: 0.6, hit: 0.45, pass: 0.7, third: 0.6, let: 0.45, beat: 0.6, set: 0.14, miss: 0.35, pick: 0.6, first: 0.3, ref: 0.05, jaw: 1, back: 1, pals: 0.7, split: 1, flag: 1, out: 1, half: 1, start: 1, reply: 1, left: 1, warn: 1}, WHO = {me: '', rv: 'OPPONENT', mt: 'TEAMMATE', rf: 'OFFICIAL', co: 'COACH'};
  // The ones that cut deep. They come up twice as often as the rest.
  var HARD = /^(me-(td[5-8]|big[4-6]|q(td[45]|big3|run2|sack3)|dsack[4-6]|dstop3|lsack2|lstop3|hit[3-5]|bint[34]|bpass[4-6]|jaw[3-5]|third3|bus1|tape1|cheeks1|mama1|ankles1|him1|cooked1|clamps1|night1|soul1|sauce1)|rv-(mid1|cap[12]|td3|stop[5-7]|qsack[34]|qpick2|dbig2|dtd2|jaw[45]|back3|quit1|slip1)|mt-(gang1|him1|meat1|def4|big2|jock1|td4|bus1|cones1)|co-(td2|def[34]|bad2|quit1))$/;
  // Language. Only when a game is heated (heated, below), and never in high school.
  var RAW = {
    '': {td: ['me-xtd1', 'me-xtd2', 'me-xbig1', 'rv-xtd1', 'mt-xyeah1', 'mt-xready1', 'co-xplay1'], big: ['me-xbig1', 'me-xtd1', 'mt-xyeah1', 'mt-xready1', 'co-xplay1'], stop: ['rv-xstop1', 'co-xbad1'], jaw: ['rv-xjaw1'], back: ['me-xjaw1', 'me-xhit1'], reply: ['rv-xjaw1']},
    q: {td: ['me-xq1', 'rv-xtd1', 'mt-xyeah1', 'mt-xready1', 'co-xplay1'], run: ['me-xbig1', 'me-xtd2'], big: ['me-xq1', 'mt-xready1', 'mt-xyeah1'], pick: ['rv-xpick1', 'co-xbad1'], sack: ['me-xq2', 'rv-xsack1']},
    def: {sack: ['me-xsack1', 'me-xhit2', 'mt-xyeah1', 'co-xplay1'], int: ['me-xint1', 'mt-xyeah1'], pass: ['me-xpass1', 'mt-xyeah1'], stop: ['me-xhit1', 'me-xhit2', 'co-xhit1'], hit: ['me-xhit1', 'me-xhit2', 'co-xhit1'], third: ['mt-xyeah1', 'co-xplay1'], let: ['rv-xdtd1', 'co-xbad1'], beat: ['rv-xdtd1', 'co-xbad1'], six: ['me-xint1', 'mt-xyeah1']}
  };
  function raw(kind, pos) { var k = spot(pos), a = RAW[k === 'q' ? 'q' : k ? 'def' : '']; return a[kind] || (k ? /^(jaw|back|reply)$/.test(kind) && RAW[''][kind] : null) || []; }
  // A rivalry, a playoff or title game, or a one-score game with two minutes left.
  function heated() {
    var h = root.global && root.global.rbCareerHS, c = R.controller && R.controller(), g = null; if (h && h.stage === 'game' || !c) return false; try { g = root.RL27Commentary && root.RL27Commentary.game(); } catch (_) {}
    if (g && (/^(super|natl|conf|semi|playoff)$/.test(g.stage || '') || /^(rivalry|title|semi|playoff)$/.test(g.kind || ''))) return true;
    var s = c.gmlteam_score; return !!s && num(c.gmlquarter) >= 4 && (num(c.gmlquarter) > 4 || num(c.gmlminutes) * 60 + num(c.gmlseconds) <= 120) && Math.abs(num(s[0]) - num(s[1])) <= 8;
  }
  // His spot on the field, and what is said there.
  function spot(pos) { return {QB: 'q', DL: 'd', EDGE: 'd', LB: 'l', DB: 'b', CB: 'b', S: 'b'}[pos] || ''; }
  function pool(kind, pos) { var k = spot(pos); return k && SPOT[k][kind] || k && k !== 'q' && SPOT.def[kind] || LINES[kind] || []; }
  var api = root.RL27Mic = {enabled: true, LINES: LINES, SPOT: SPOT, HARD: HARD, RAW: RAW, raw: true, rawFor: raw, heated: heated, ODDS: ODDS, seen: [], pool: pool, kind: kindOf, log: [], say: say}, used = [], quiet = 0, p = null, ready = '', fight = '', tag = null;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function life() { var h = root.global && root.global.rbCareerHS, m = R.master(); if (h && h.stage === 'game') return h; if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return root.RBC27Career.playerSeason(m) ? root.RBC27Career.state(m) : null; } catch (_) { return null; } }
  function off(c) { var m = R.master(), T = root.RBC27CareerStart; return !api.enabled || !R.on(ID) || R.online() || !m || num(m.gmlgamepractice) || T && T.practice && T.practice() || root.RL27Commentary && root.RL27Commentary.practice(c) || !life(); }
  function say(kind, force) {
    var now = Date.now(); if (!force && (now < quiet || rnd() > ODDS[kind])) return ''; var hot = api.raw && rnd() < 0.5 && raw(kind, M.position()).length && heated(), all = hot ? raw(kind, M.position()) : pool(kind, M.position()), l = all.filter(function (n) { return used.indexOf(n) < 0; }); if (!l.length) l = all; if (!l.length) return ''; var cut = l.filter(function (n) { return HARD.test(n); }); if (cut.length && rnd() < 0.66) l = cut; var n = l[Math.floor(rnd() * l.length)]; if (!V.queue(['mic/' + n], function () { show(n); })) return ''; used.push(n); if (used.length > 24) used.shift(); quiet = now + (kind === 'set' ? 2500 : 6500); api.log.push(n); return n;
  }
  function show(n) { // who is wired up, in the corner, while he talks
    if (tag) tag.remove(); var q = doc.getElementById('canvas'); if (!q) return; var r = q.getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), k = n.slice(0, 2), name = k === 'me' ? String(L.who(life()).last).toUpperCase() : k === 'rv' && root.RL27Fights && root.RL27Fights.now && root.RL27Fights.now.g.o && root.RL27Fights.now.g.o.rival ? root.RL27Fights.now.g.o.rival.split(' ').pop().toUpperCase() : WHO[k], d = tag = doc.createElement('div'), i, b;
    d.id = 'rl27-mic'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;z-index:69;pointer-events:none;left:' + (r.left + 6 * u) + 'px;top:' + (r.top + 60 * u) + 'px;display:flex;align-items:center;gap:' + 3 * u + 'px;padding:' + 2.5 * u + 'px ' + 5 * u + 'px;background:rgba(14,14,20,.86);border-left:' + 3 * u + 'px solid #ff3b2f;color:#fff;font:400 ' + 5.6 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; d.textContent = "MIC'D UP  " + name + ' ';
    for (i = 0; i < 4; i++) { b = doc.createElement('i'); b.style.cssText = 'display:block;width:' + 1.6 * u + 'px;height:' + 7 * u + 'px;background:#ff8a3a'; if (b.animate) b.animate([{transform: 'scaleY(.25)'}, {transform: 'scaleY(1)'}, {transform: 'scaleY(.4)'}], {duration: 260 + i * 70, iterations: 12, direction: 'alternate'}); d.appendChild(b); } doc.body.appendChild(d); root.setTimeout(function () { d.remove(); if (tag === d) tag = null; }, 2600);
  }
  function step(c) {
    var f = root.RL27Fights && root.RL27Fights.now, key = f ? f.step + (f.step === 'act' ? f.choice : '') : ''; if (key !== fight) { fight = key; if (f && !off(c)) { if (f.step === 'jaw') say(f.began ? 'start' : 'jaw', 1); else if (f.step === 'act' && f.choice === 'talk') root.setTimeout(function () { say(f.re === 'walk' ? 'left' : 'reply', 1); }, 500); else if (f.step === 'act' && f.you && f.choice !== 'walk') say('back', 1); else if (f.step === 'act') say('pals', rnd() < 0.7); else if (f.step === 'break') say(f.clean ? 'warn' : 'split', 1); else if (f.step === 'call' && !f.clean) say(f.out ? 'out' : f.who !== 'both' ? 'flag' : 'ref', f.out || f.who !== 'both'); } }
    if (c.rl27Boost && !c.rl27Rally) { c.rl27Rally = 1; if (!off(c)) root.setTimeout(function () { say('half', 1); }, 600); }
    if (f || num(c.gmlstate) !== 2 || num(c.gmlkicking) || c.rbLivePunt) return; var b = D.ball(), s = b ? num(b.gmlstate) : -1, t = num(c.gmlplaystart_time); if (!b) return;
    if ([0, 1, 18].indexOf(s) >= 0) { // up at the line: he points something out now and then
      var at = [c.gmlquarter, c.gmldown, Math.round(num(c.gmlscrimmage)), c.gmlpossession].join('/'); if (s === 18 || at === ready) return; ready = at; if (num(c.gmldown) > 4 || off(c)) return; var up = mine(c); if (up && pool('set', M.position()).length) root.setTimeout(function () { var q = D.ball(); if (q && [0, 1].indexOf(num(q.gmlstate)) >= 0) say('set'); }, 700); return;
    }
    if (!p || p.t !== t) { if (off(c)) return; p = {t: t, thrown: false, done: false, me: mine(c), x: num(c.gmlx_scrim), dir: num(c.gmldrivedir) === -1 ? -1 : 1}; }
    if (s === 3) p.thrown = true; if (p.done || !p.me || [4, 6, 7, 9, 11].indexOf(s) < 0) return; p.done = true;
    var me = p.me, h = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0] || null, away = function (q) { return Math.hypot(num(me.x) - num(q.x), num(me.y) - num(q.y)); };
    var k = kindOf({s: s, off: !!me.gmloffense, qb: spot(M.position()) === 'q', thrown: p.thrown, ball: h === me, theirs: !!(h && h.gmloffense), near: away(s === 7 || !h ? b : h), gain: (num(s === 4 ? b.gmlxdead : b.x) - p.x) * p.dir / 20, need: num(c.gmlyards, 99), down: num(c.gmldown)}) || 'ref'; api.seen.push(k); if (api.seen.length > 30) api.seen.shift();
    root.setTimeout(function () { try { say(k); } catch (_) {} }, 350);
  }
  // What just happened, from where he stands. s: 4 down, 6 touchdown, 7 incomplete, 9 picked off, 11 sack.
  function kindOf(e) {
    if (e.off) {
      if (e.qb) { if (e.s === 6) return e.ball ? 'run' : e.thrown && e.theirs ? 'td' : ''; if (e.s === 7) return e.thrown ? 'miss' : ''; if (e.s === 9) return 'pick'; if (e.s === 11) return 'sack'; if (e.s !== 4 || !e.theirs) return ''; if (e.ball) return e.gain >= 8 ? 'run' : e.gain < -1 ? 'sack' : ''; return !e.thrown ? '' : e.gain >= 18 ? 'big' : e.gain >= e.need ? 'first' : ''; }
      if (e.s === 6) return e.ball ? 'td' : ''; return e.s === 4 && e.ball ? e.gain >= 18 ? 'big' : e.gain <= 1 ? 'stop' : e.gain >= e.need ? 'first' : '' : '';
    }
    if (e.s === 6) return e.theirs ? 'beat' : e.ball ? 'six' : ''; if (e.s === 9) return e.ball ? 'int' : ''; if (e.s === 11) return e.near < 30 ? 'sack' : ''; if (e.s === 7) return e.near < 45 ? 'pass' : e.down === 3 ? 'third' : '';
    if (!e.theirs) return ''; if (e.near < 28) return e.gain <= 2 ? 'stop' : 'hit'; return e.gain >= 20 ? 'let' : e.down === 3 && e.gain < e.need ? 'third' : '';
  }
  function mine(c) { return men().filter(function (q) { return M.mine(q, c); })[0] || null; }
  function men() { var a = root.GetWithArray(root.YYASSET_REF(0x6c)) || [], b = root.GetWithArray(root.YYASSET_REF(0x6d)) || []; return Object.keys(a).map(function (k) { return a[k]; }).concat(Object.keys(b).map(function (k) { return b[k]; })).filter(Boolean); }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn("[RL27] mic'd up", e); } return v; });
})(typeof window !== 'undefined' ? window : globalThis);
