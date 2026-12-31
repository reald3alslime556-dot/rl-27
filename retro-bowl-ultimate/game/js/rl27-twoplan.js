/*
 * RL 27 two-way players: getting tired, awards, and what the NFL thinks.
 *
 * GAS: every snap on either side burns it, a drive on the bench fills it back
 * up, halftime helps. Under 45 you slow down. REST on the screen before a snap
 * sits you down for the rest of that drive; coach does it himself when you are
 * empty. The rest plan (TWO-WAY page) says how much he watches it for you.
 * AWARDS: the Heisman counts both sides (dynasty/awards.js asks stats()), and
 * the Two-Way Player of the Year goes to the best one at each level.
 * NFL: the club that drafts you may only want one of your two jobs. Take it, or
 * ask for a four game tryout at both.
 * Saved: journey.twoPlan, twoTrial, twoWon. RL27TwoPlan.enabled = false.
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var PLANS = {all: ['PLAY EVERY SNAP', 4], coach: ['COACH DECIDES', 24], fresh: ['STAY FRESH', 48]}, TRIAL = 4;
  // What a snap costs with your stamina (1-10), and what a play on the bench gives back.
  function burn(stamina, defense) { return (defense ? 2.5 : 2.1) * (1.45 - 0.07 * clamp(num(stamina, 5), 1, 10)); }
  function slow(gas) { return gas >= 45 ? 0 : (45 - gas) / 45 * 0.13; }
  function rested(gas, plays) { return Math.min(100, gas + 14 + 3 * plays); }
  // The other side's season, in the names the awards use.
  function other(l) { l = l || {}; return {yards: num(l.yds), touchdowns: num(l.td), int: num(l.int), tackles: num(l.tackles), sacks: num(l.sacks), rush_yards: num(l.rushYds), rush_touchdowns: num(l.rushTd)}; }
  // Both halves have to be good: the weaker side counts double.
  function score(a, b) { a = num(a); b = num(b); return Math.round(Math.min(a, b) * 2 + Math.max(a, b)); }
  function field(seed, share, top) { // the other two-way players in the country, better as the season goes on
    var F = 'Jermaine Colby Tate Marquis Desmond Isaac Cole Trenton'.split(' '), L = 'Waverly Stroman Pickard Ellison Dupree Hargrove Bonner Kinsey'.split(' '), P = [['WR', 'DB'], ['TE', 'DL'], ['RB', 'LB'], ['WR', 'S'], ['DB', 'WR']], out = [];
    for (var i = 0; i < 4; i++) { var h = (seed * 7919 + i * 104729) % 100003; out.push({n: F[h % 8] + ' ' + L[(h >> 4) % 8], pos: P[h % 5].join(' + '), pts: Math.round(top * (0.95 - i * 0.13 + h % 9 / 60) * clamp(share, 0.05, 1))}); } return out;
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = {burn: burn, slow: slow, rested: rested, other: other, score: score, field: field, PLANS: PLANS}; return; }
  var R = root.RBC27, C = root.RBC27Career, H = root.RBC27Journey, W = root.RL27TwoWay, D = root.RBDefense, M = root.RBC27CareerMatchday, G = root.RL27Stage, doc = root.document; if (!R || !C || !H || !H.ui || !W || !D || !M || root.RL27TwoPlan) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', dim = '#cbc4df', mint = '#77e0b1', red = '#ffa28f';
  var api = root.RL27TwoPlan = {enabled: true, stats: stats, footer: footer, get gas() { var c = R.controller(); return c && c.rl27Gas || null; }, rest: function () { var c = R.controller(); if (c && c.rl27Gas) bench(c); }};
  function life() { var h = root.global && root.global.rbCareerHS; if (h) return h; try { return C.state(R.master()); } catch (_) { return null; } }
  function plan(s) { return s && s.journey && PLANS[s.journey.twoPlan] ? s.journey.twoPlan : 'coach'; }
  function footer(x) { var p = plan(x.s), keys = Object.keys(PLANS); return T('REST PLAN', 214, 237, 80, 28, 8, dim, 'right') + H.button(PLANS[p][0], 300, 237, 170, 28, function () { x.j.twoPlan = keys[(keys.indexOf(p) + 1) % keys.length]; H.save(); H.refresh(); }, 'j-tab'); }

  // ---- The tank ------------------------------------------------------------------------------------------
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function tank(c) { if (!api.enabled || !c || !W.active(c)) return null; return c.rl27Gas || (c.rl27Gas = {gas: 100, side: null, sit: false, plays: 0, snap: null, q: num(c.gmlquarter)}); }
  // A new drive: up off the bench, or down on it.
  function turn(c, t) {
    var side = num(c.gmlpossession); if (t.side === side) return; if (t.side !== null) t.gas = t.sit ? rested(t.gas, t.plays) : Math.min(100, t.gas + 5); t.side = side; t.sit = false; t.plays = 0; t.told = false; var s = life(); if (t.gas < PLANS[plan(s)][1]) sit(c, 'coach');
  }
  function sit(c, who) { var t = c.rl27Gas; if (!t || t.sit) return; t.sit = true; t.who = who; t.note = Date.now(); t.gas = Math.min(100, t.gas + 6); }
  // Your call, before the snap: the drive goes on without you from this exact spot.
  function bench(c) {
    var b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1; if (num(c.gmlstate) !== 2 || [0, 1, 18].indexOf(s) < 0 || c.rl27Gas.sit) return; sit(c, 'you'); draw(null);
    root.setTimeout(function () { try { if (R.controller() === c && num(c.gmlstate) === 2 && [0, 1, 18].indexOf(num((D.ball() || {gmlstate: -1}).gmlstate)) >= 0) root.gml_Script_s_set_up_play(c, c, true); } catch (e) { console.warn('[RL27] rest', e); } }, 0);
  }
  R.modifiers('gameplay.simPossession').add('rl27TwoPlan', function (sim, ctx) {
    var c = ctx && ctx.cont, t, d; if (sim || !c) return sim; t = tank(c); if (!t) return sim; d = num(c.gmldown); if (!(d >= 1 && d <= 4) || num(c.gmlkicking) || c.gmlcollege_overtime) return sim; turn(c, t); return t.sit ? true : sim;
  });
  // Resting on defense: the engine must not wait for you to play their drive live, or it goes round and round.
  R.modifiers('gameplay.phase').add('rl27TwoPlan', function (yes, ctx) {
    var c = R.controller(), t, d; if (!yes || !ctx || ctx.key !== 'defense' || !c || !(t = tank(c))) return yes; d = num(c.gmldown); if (d >= 1 && d <= 4 && !num(c.gmlkicking) && !c.gmlcollege_overtime) turn(c, t); return t.sit && t.side === num(c.gmlpossession) && t.side !== num(c.gmlhuman_team) ? false : yes;
  });
  function pace() { var h = root.global.rbCareerHS, m = R.master(), min = 2 + num(h ? h.matchLength : m && m.gmlop_matchlength); return 2.2 * Math.pow(2 / Math.max(2, min), 0.7); } // short quarters have fewer snaps, so each one costs more
  function mine(c) { return list(0x6b).filter(function (p) { return !p.gmldead && M.mine(p, c); })[0] || null; }
  function step(c) {
    var t = tank(c), b, s, me, q; if (!t) return draw(null); q = num(c.gmlquarter); if (q !== t.q) { t.gas = Math.min(100, t.gas + (q === 3 ? 30 : 6)); t.q = q; } if (num(c.gmlstate) !== 2) return draw(null); b = D.ball && D.ball(); s = b ? num(b.gmlstate) : -1; if (num(c.gmlkicking) || num(c.gmldown) > 4 || num(c.gmldown) < 1 || c.rbLivePunt) return draw(null); turn(c, t);
    if ([0, 1, 18].indexOf(s) >= 0) return draw(c, t); draw(null); if (t.snap !== c.gmlplaystart_time) { t.snap = c.gmlplaystart_time; t.plays++; t.gas = Math.max(0, t.gas - burn(c.rl27Two && C.get(c.rl27Two.map, 'stamina'), num(c.gmlpossession) !== num(c.gmlhuman_team)) * pace()); }
    var k = slow(t.gas); if (k > 0 && (me = mine(c))) { me.x = num(me.x) - num(me.hspeed) * k; me.y = num(me.y) - num(me.vspeed) * k; }
  }
  R.modifiers('match.step').add('rl27TwoPlan', function (v, c) { try { if (c) step(c); } catch (e) { api.enabled = false; draw(null); console.warn('[RL27] two-way gas', e); } return v; });
  var bar = null, was = '';
  function draw(c, t) {
    if (!c) { if (bar && bar.style.display !== 'none') { bar.style.display = 'none'; was = ''; } return; } var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), g = Math.round(t.gas), key = g + '/' + Math.round(r.width) + t.sit; if (key === was) return; was = key;
    if (!bar) { bar = doc.createElement('div'); bar.id = 'rl27-gas'; bar.innerHTML = '<span>GAS</span><i><b></b></i><button type="button" aria-label="Rest for this drive">REST</button>'; ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { bar.lastChild.addEventListener(k, function (e) { e.stopPropagation(); if (e.cancelable) e.preventDefault(); if (k === 'pointerdown') { var c = R.controller(); if (c && c.rl27Gas) bench(c); } }, {passive: false}); }); doc.body.appendChild(bar); }
    var ink = g >= 60 ? '#77e0b1' : g >= 35 ? '#ffd45a' : '#ff6a5a'; bar.style.cssText = 'position:fixed;z-index:69;display:flex;align-items:center;gap:' + 3 * u + 'px;right:' + Math.max(4, root.innerWidth - r.right + 6 * u) + 'px;top:' + (r.top + 24 * u) + 'px;padding:' + 1.6 * u + 'px ' + 2 * u + 'px ' + 1.6 * u + 'px ' + 4 * u + 'px;background:rgba(14,14,20,.8);color:#fff;font:400 ' + 5 * u + 'px RBUBoot,RBCOperator8,monospace;pointer-events:none';
    bar.children[1].style.cssText = 'display:block;width:' + 38 * u + 'px;height:' + 5 * u + 'px;background:#3a3550;box-shadow:0 0 0 ' + Math.max(1, 0.7 * u) + 'px #0a0a12'; bar.children[1].firstChild.style.cssText = 'display:block;height:100%;width:' + g + '%;background:' + ink; bar.lastChild.style.cssText = 'pointer-events:auto;touch-action:none;border:' + Math.max(1, 0.8 * u) + 'px solid #fff;background:#3a3f63;color:#fff;font:inherit;padding:' + 3.4 * u + 'px ' + 5 * u + 'px;cursor:pointer';
  }
  // Coach says why you are standing next to him.
  root.setInterval(function () { var c = R.controller(), t = c && c.rl27Gas; if (!c) return draw(null); if (t && t.sit && !t.told && [13, 31].indexOf(num(c.gmlcomm_stage)) < 0) { t.told = true; toast(t.who === 'coach' ? 'COACH IS RESTING YOU THIS DRIVE' : 'YOU SIT THIS DRIVE OUT', 'GAS ' + Math.round(t.gas)); } }, 300);
  function toast(a, b) { var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), d = doc.createElement('div'); d.id = 'rl27-gasnote'; d.setAttribute('role', 'status'); d.style.cssText = 'position:fixed;z-index:70;pointer-events:none;left:50%;top:' + (r.top + 26 * u) + 'px;transform:translateX(-50%);opacity:0;transition:opacity .3s;background:rgba(14,14,24,.9);border-left:' + 3 * u + 'px solid #77e0b1;padding:' + 4 * u + 'px ' + 9 * u + 'px;color:#fff;font:400 ' + 6.5 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; d.textContent = a + '   ' + b; doc.body.appendChild(d); root.setTimeout(function () { d.style.opacity = 1; }, 20); root.setTimeout(function () { d.style.opacity = 0; }, 2600); root.setTimeout(function () { d.remove(); }, 3000); }

  // ---- Awards ------------------------------------------------------------------------------------------------
  function stats(map) { // your other side, for the Heisman
    try { if (C.get(map, 'rb_career') == null) return null; var s = C.state(R.master()), two = s && W.second(s), g = two && s.journey.twoLog; return g && g.two === two && /^COLLEGE/.test(g.key) && g.year ? {pos: W.native(two), s: other(g.year)} : null; } catch (_) { return null; }
  }
  function level(x) { return x.setup ? 'HIGH SCHOOL' : x.pro ? 'NFL' : 'COLLEGE'; }
  function key(x) { return level(x) + (x.setup ? '' : ' ' + (x.pro ? num(x.pro.year) : num(x.m.gmlyear, 1))); }
  function race(x) {
    var A = root.RBC27Awards, two = W.second(x.s), g = x.j.twoLog; if (!A || !two) return null; var src = {}, st = x.setup && root.RBC27CareerRecruit && root.RBC27CareerRecruit.state(), wk = x.setup ? num(st && st.week) : x.pro ? num(x.pro.week) - 1 : num(x.m.gmlweek) - 1, of = x.setup ? 10 : x.pro ? 18 : 13;
    if (x.setup) (st && st.games || []).forEach(function (l) { var o = other(l); Object.keys(o).forEach(function (k) { src[k] = num(src[k]) + o[k]; }); }); else if (x.pro) src = x.pro.player && x.pro.player.stats || {}; else ['yards', 'touchdowns', 'int', 'tackles', 'sacks', 'rush_yards', 'rush_touchdowns'].forEach(function (k) { src[k] = num(C.get(C.player(x.m), 'season_' + k)); });
    var mainP = A.points({pos: x.pos, s: src}), twoP = g && g.two === two ? A.points({pos: W.native(two), s: other(g.year)}) : 0, seed = num(ui.hash(key(x))) % 9973 + 3, l = field(seed, wk / of, x.pro ? 330 : 300), me = {n: 'YOU', pos: x.pos + ' + ' + two, pts: score(mainP, twoP), me: 1}; l.push(me); l.sort(function (a, b) { return b.pts - a.pts; }); return {list: l, me: me, place: l.indexOf(me) + 1, done: x.setup ? st && wk >= of : x.pro ? !!x.pro.finished : wk >= of, main: mainP, two: twoP};
  }
  root.RL27TwoAwards = {race: race, line: function (x) { var r = race(x), n = (x.j.twoWon || []).length; return r ? 'You are #' + r.place + ' for Two-Way Player of the Year' : n ? 'You won it ' + n + (n === 1 ? ' time' : ' times') : 'For players who never leave the field'; }};
  function settle(x) { // once a season, when it is over
    var r = race(x), k = key(x), w = x.j.twoWon || (x.j.twoWon = []); if (!r || !r.done || x.j.twoSeen === k || r.me.pts < 40) return false; x.j.twoSeen = k; if (r.place === 1) { w.push(k); x.s.clout = clamp(num(x.s.clout) + 6, 0, 100); if (root.RL27Fans) { root.RL27Fans.apply(x.s, {fans: root.RL27Fans.shares(4, num(x.j.social && x.j.social.fans)), rep: 5}, null); root.RL27Fans.add(x.s, [{kind: 'writer', mood: 'good', who: 'Dana Whitlock', tag: 'AWARDS', check: 1, text: 'He never came off the field, and nobody did it better. Two-Way Player of the Year.'}]); } } return r;
  }
  if (G && G.wait) G.wait('twoWon27', function () {
    var x = H.context && H.context(); if (!api.enabled || !x || x.preview || x.setup || x.j.retired || !W.second(x.s)) return false; if (trial(x)) return true; var r = settle(x); if (!r) return false; H.save(); if (r.place !== 1) return false; var club = ui.team(x), pic = null; try { pic = G.face({map: x.p, pos: x.pos, state: x.s, shirt: (root.RL27Rival.colors(x, {uid: x.pro ? null : num(x.m.gmlmyteam_id), club: x.pro ? x.pro.club : -1}) || {}).primary || '#24407a'}); } catch (_) {}
    return G.open({label: 'Two-Way Player of the Year', scenes: [{hold: 1400, sound: 'open', draw: function (t) { var g = G.g, HH = G.H, k = G.out(G.span(t, 200, 700)); G.hall('#1c5a4a'); G.word('TWO-WAY PLAYER OF THE YEAR', 240, HH * 0.13, 19, '#ffe08a', 'center', 450); if (pic) G.pic(pic, 170, HH * 0.8 + (1 - k) * 60, 124); cup(g, 318, HH * 0.8 - 104 + (1 - k) * 60); G.fade(G.span(t, 900, 400), function () { G.word(r.me.pos + '   ' + key(x), 240, HH * 0.88, 10, '#fff', 'center'); G.word(r.me.pts + ' POINTS.  NEXT BEST ' + r.list[1].pts + '.', 240, HH * 0.95, 8, '#cfe9df', 'center'); }); }}]});
  });
  function cup(g, x, y) { // half gold, half silver: a ball on its point
    var L = ['....11....', '..11AA11..', '.1AAAAAA1.', '1AAAwAAAA1', '1AAwwwAAA1', '1AAAwAAAA1', '1AAwwwAAA1', '.1AAwAAA1.', '..11AA11..', '....11....', '....11....', '...1AA1...', '..1AAAA1..', '.111111111', '.1bbbbbbb1', '.111111111'], P = 6.5; L.forEach(function (row, j) { for (var i = 0; i < row.length; i++) { var c = row[i]; if (c === '.') continue; g.fillStyle = c === '1' ? '#1a1408' : c === 'w' ? '#ffffff' : c === 'b' ? '#4a2f1a' : i < 5 ? '#e8b93c' : '#cfd6de'; g.fillRect(x + i * P, y + j * P, P + 0.4, P + 0.4); } });
  }
  H.page('race27', function (x) {
    var r = race(x), out = '', w = x.j.twoWon || []; if (!r) return {title: 'TWO-WAY AWARD', extra: B(8, 34, 464, 60) + T(w.length ? 'YOU HAVE WON IT ' + w.length + (w.length === 1 ? ' TIME' : ' TIMES') : 'TWO-WAY PLAYER OF THE YEAR', 8, 42, 464, 20, 12, gold, 'center') + T('You have to play both sides of the ball to win this one.', 8, 66, 464, 16, 8, '#fff', 'center')};
    out = B(8, 34, 464, 36) + T('TWO-WAY PLAYER OF THE YEAR', 18, 36, 300, 18, 12, gold) + T('Your weaker side counts double. Be great at both.', 18, 53, 300, 13, 7, dim) + T(r.done ? 'SEASON OVER' : 'YOU ARE #' + r.place, 330, 36, 132, 32, 11, r.place === 1 ? mint : '#fff', 'right');
    r.list.forEach(function (q, i) { var y = 74 + i * 24; out += B(8, y, 464, 22, q.me ? '#225046' : i % 2 ? '#281e3c' : '#30244a') + T(i + 1, 14, y, 22, 22, 10, q.me ? gold : dim, 'center') + T(q.n.toUpperCase(), 44, y, 190, 22, 9, q.me ? gold : '#fff') + T(q.pos, 240, y, 100, 22, 8, dim) + T(q.pts + ' PTS', 350, y, 112, 22, 10, q.me ? mint : '#fff', 'right'); });
    out += B(8, 197, 228, 34) + T('YOUR ' + x.pos + ' SIDE', 16, 197, 130, 34, 8, dim) + T(Math.round(r.main), 150, 197, 78, 34, 14, '#fff', 'right') + B(244, 197, 228, 34) + T('YOUR ' + W.second(x.s) + ' SIDE', 252, 197, 130, 34, 8, dim) + T(Math.round(r.two), 386, 197, 78, 34, 14, '#fff', 'right');
    return {title: 'AWARD RACE', extra: out, footer: (w.length ? T('WON ' + w.length + 'X', 160, 237, 90, 28, 9, gold) : '') + (x.setup || x.pro ? '' : H.button('HEISMAN RACE', 340, 237, 130, 28, function () { H.open('awards'); }, 'j-tab'))};
  });

  // ---- The NFL has an opinion -------------------------------------------------------------------------------------
  function trial(x) {
    var p = x.pro, two = W.second(x.s), j = x.j, club, avg, g, f; if (!p || !p.player || p.club < 0 || p.finished || !two) return false; g = j.twoLog; club = root.RBC27Franchise.club(p.club);
    if (j.twoClub == null) { // the first club you play for makes up its mind
      f = g && g.two === two && num(g.all && g.all.n) ? g.all : null; var one = {position: W.native(two)}; if (f) Object.keys(f).forEach(function (k) { if (typeof f[k] === 'number' && k !== 'n') one[k] = f[k] / f.n; }); avg = f ? root.RBC27CareerSenior.performance(one) : 7; j.twoClub = p.club; j.twoOk = W.score(clamp(num(x.s.ability, 4), 1, 5), 4.3, avg, p.club, two) >= W.WANT ? 1 : 0; H.save();
      if (j.twoOk) { if (H.news) H.news(x, 'BOTH WAYS', 'The ' + club.mascot + ' want you at ' + x.pos + ' and ' + two + '. Nobody in this league does that.'); return say(x, club, ['THEY WANT BOTH OF YOU', 'The ' + club.mascot + ' are going to play you at ' + x.pos + ' and ' + two + '.', 'Watch your gas. This is a man\'s league.'], [{t: 'LET\'S GO', go: function () {}}]); }
      return say(x, club, ['PICK ONE', 'The ' + club.mascot + ' see you as a ' + x.pos + '. They do not think you can play ' + two + ' up here too.', 'Take the job, or ask for ' + TRIAL + ' games to prove it at both.'], [{t: x.pos + ' ONLY', go: function () { drop(x, club); H.save(); }}, {t: 'GIVE ME ' + TRIAL + ' GAMES', risk: 1, go: function () { j.twoTrial = {from: num(g && g.year && /^NFL/.test(g.key) ? g.year.n : 0), n: 0, sum: 0, last: g && g.all ? g.all.n : 0}; H.save(); }}]);
    }
    var q = j.twoTrial; if (!q || !g || !g.all) return false; if (num(g.all.n) > q.last) { q.sum += root.RBC27CareerSenior.performance(Object.assign({}, g.last, {position: W.native(two)})); q.n++; q.last = num(g.all.n); H.save(); } if (q.n < TRIAL) return false; var ok = q.sum / q.n >= 7.5; delete j.twoTrial; if (!ok) drop(x, club); H.save();
    return say(x, club, ok ? ['YOU PROVED IT', 'Coach shook your hand. ' + x.pos + ' and ' + two + ', every week, as long as you want it.', ''] : ['THE TRYOUT IS OVER', 'Coach likes the fight. He is keeping you at ' + x.pos + '.', two + ' belongs to somebody else now.'], [{t: ok ? 'TOLD YOU' : 'OK, COACH', go: function () {}}]);
  }
  function drop(x, club) { var two = x.j.two; delete x.j.two; x.j.twoWas = two; x.j.twoNote = 'The ' + club.mascot; }
  function say(x, club, l, picks) { var c = G.crest(x.pro.club, true); return G.open({label: l[0], scenes: [{hold: 500, sound: 'card', picks: picks, draw: function (t) { var HH = G.H, k = G.out(G.span(t, 60, 500)); G.stadium('#' + club.primary, t); G.g.fillStyle = 'rgba(6,5,16,.55)'; G.g.fillRect(0, 0, G.W, HH); if (c && c.img) G.badge(c.img, 70, HH * 0.32, 84); G.word(l[0], 130, HH * 0.18 + (1 - k) * 12, 19, '#ffe08a', 'left', 330); G.wrap(l[1], 130, HH * 0.18 + 32, 10, '#fff', 330, 16); G.wrap(l[2], 130, HH * 0.18 + 88, 9, '#cbc4df', 330, 15); }}], done: function () { if (H.refresh) H.refresh(); }}); }
})(typeof window !== 'undefined' ? window : globalThis);
