/*
 * RL 27 pregame: a studio show before a big game (three hosts, their picks,
 * the players to watch, signs in the crowd) and the team running out of the
 * tunnel. Plays between PLAY and kickoff, never in practice, camp, spring
 * games, exhibitions or online.
 *
 * Big: your first game, a rivalry, two ranked teams, a ranked opponent, a bowl
 * or title game, the NFL playoffs, and high school playoffs. Other home games
 * get only the run-out. Off: RL27Pregame.enabled = false
 * Console: RL27Pregame.play(info, function () {})
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, F = root.RL27Film, C = root.RBC27Career, X = root.RL27Hats, P = root.RL27Pixels, A = root.RL27PregameArt; if (!R || !S || !F || !C || !X || !P || !A || root.RL27Pregame) return;
  var ID = 'rl27Pregame', api = root.RL27Pregame = {enabled: true, play: play, info: info, seen: ''}, num = S.num, rnd = Math.random;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 pregame show and team entrances', default: true, online: 'off'});
  function get(t, k) { return root.ds_map_find_value(t, k); } function exists(t) { return !!(t && t !== -4 && root.ds_exists(t, 1)); }
  function practice(m) { var s = root.RBC27CareerStart; return num(m.gmlgamepractice) > 0 || !!(s && s.practice && s.practice()); }

  // ---- What game is this? ----------------------------------------------------------------------
  function best(list, k) { return list.filter(function (p) { return p && p.name && p.pos !== 'K' && p.pos !== 'P' && p.pos !== 'OL'; }).sort(function (a, b) { return b[k] - a[k]; })[0] || null; }
  function side(m, t, uid) {
    var rank = root.rb_crowd_rank ? num(root.rb_crowd_rank(t)) : 0, star = null; try { var ros = uid === num(m.gmlmyteam_id) ? root.RBC27Recruiting.rosterOf(m, t) : (root.rb_dynasty_from_team(t) || []).map(function (p) { return {name: p.name, pos: p.pos, bars: num(p.rbSpeed) + num(p.rbStrength) + num(p.rbSkill) + num(p.rbStamina)}; }); star = best(ros, 'bars'); } catch (_) {}
    return {uid: uid, name: String(get(t, 'name') || ''), nick: '', rank: rank, w: num(get(t, 'wins')), l: num(get(t, 'losses')), power: num(get(t, 'rb_nil_prestige'), 50), star: star};
  }
  function college(m) {
    var w = num(m.gmlweek), f = root.gml_Script_s_get_human_fixture_by_week(m, m, w); if (!exists(f)) return null; if (root.RL27Commentary) f = root.RL27Commentary.fixture(m, f);
    var me = num(m.gmlmyteam_id), home = num(get(f, 'home_team'), -1), away = num(get(f, 'away_team'), -1), foe = home === me ? away : home, a = root.gml_Script_s_get_team_by_id(m, m, me), b = root.gml_Script_s_get_team_by_id(m, m, foe); if (!exists(a) || !exists(b)) return null;
    var neutral = !!(root.rb_crowd_fixture_is_neutral ? root.rb_crowd_fixture_is_neutral(m, m, f) : get(f, 'neutral_site')), rival = root.RBC27Rivalries && root.RBC27Rivalries.name(me, foe) || get(f, 'rivalry_name') || '', x = {kind: 'college', key: 'c' + m.gmlyear + '.' + w, me: side(m, a, me), foe: side(m, b, foe), home: home === me && !neutral, neutral: neutral, show: 'SATURDAY KICKOFF'}, comp = '';
    try { var c = root.gml_Script_s_get_competition(m, m, get(f, 'cid')); comp = c && c !== -4 ? String(root.yyInst(m, m, c).gmlname || '') : ''; } catch (_) {}
    var g = root.RL27CommentaryCore ? root.RL27CommentaryCore.gameKind({cat: get(f, 'cat'), mid: get(f, 'mid'), cid: num(get(f, 'cid')), name: comp}) : {}, post = !!g.kind, first = x.me.w + x.me.l === 0;
    x.title = String(post && (g.name || comp || 'PLAYOFFS') || rival || (x.me.rank && x.foe.rank ? 'TOP 25 SHOWDOWN' : x.foe.rank ? 'UPSET ALERT' : first ? 'THE SEASON STARTS NOW' : '')).toUpperCase(); x.big = !!x.title; return x;
  }
  function pro(s, clubs) {
    var g = root.RBC27ProLeague && s.weeks && s.weeks[s.week - 1], u = s.user, game = g && g.find(function (q) { return q.home === u || q.away === u; }); if (!game) return null; var foe = game.home === u ? game.away : game.home;
    function club(id) { var c = clubs && clubs[id] || S.club(id), r = s.teams[id] || [], rec = {w: 0, l: 0}; (s.weeks || []).slice(0, s.week - 1).forEach(function (wk) { wk.forEach(function (q) { if (q.home !== id && q.away !== id || !Number.isFinite(q.a) || !Number.isFinite(q.h)) return; var d = (q.home === id ? 1 : -1) * (q.h - q.a); if (d > 0) rec.w++; else if (d < 0) rec.l++; }); }); return {pro: true, uid: id, name: c.mascot || c.name, rank: 0, w: rec.w, l: rec.l, power: r.reduce(function (n, p) { return n + num(p.ovr); }, 0) / Math.max(1, r.length), star: best(r.map(function (p) { return {name: p.name, pos: p.pos, ovr: p.ovr}; }), 'ovr')}; }
    var there = root.RL27Abroad && root.RL27Abroad.trip(s, s.week); there = there && there.game === game ? there : null;
    var x = {kind: 'pro', key: 'n' + s.year + '.' + s.week, me: club(u), foe: club(foe), home: game.home === u && !there, neutral: s.week >= 22 || !!there, show: 'SUNDAY KICKOFF'}; if (there) x.abroad = there.abroad; x.title = there ? there.name.replace(' GAME', ' CALLING') : s.week >= 22 ? 'THE SUPER BOWL' : s.week >= 19 ? 'PLAYOFFS. WIN OR GO HOME' : s.week === 1 ? 'OPENING WEEK' : root.RL27Beef && root.RL27Beef.arch(u, foe) ? 'OLD RIVALS. NO LOVE LOST' : ''; x.big = !!x.title; return x;
  }
  function school(h) {
    var f = h.schedule && h.schedule[(h.week || 1) - 1], hs = h.school || {}; if (!f && !h.playoff) return null; f = f || {}; var feud = root.RL27Beef && root.RL27Beef.school(h); function hue(o, d) { return '#' + String(o && (o.primary || o.color) || d).replace('#', ''); }
    return {kind: 'hs', key: 'h' + h.week + ':' + (f.name || ''), me: {name: hs.name || 'YOUR SCHOOL', band: num(hs.uid), color: hue(hs, 'b3262e'), rank: 0, w: 0, l: 0}, foe: {name: f.name || 'THE OTHER GUYS', color: hue(f, '1f4fa3'), rank: 0, w: 0, l: 0}, home: !!f.homeGame, big: !!f.playoff || !!feud, title: String(f.playoff || feud && 'RIVALRY WEEK' || 'FRIDAY NIGHT').toUpperCase()};
  }
  function info(m) {
    var h = root.global && root.global.rbCareerHS; if (!api.enabled || !R.on(ID) || R.online() || !m || practice(m) || root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active()) return null;
    if (h && h.stage === 'game') return school(h); if (root.global.gmlexhibition || root.global.rbCollegeExhibition || !m.gmlco_mode && !m.gmlqb_mode) return null; return college(m);
  }

  // ---- The show ------------------------------------------------------------------------------------
  var SIGNS = ['HI MOM', '{F} WHO?', 'I SKIPPED WORK', 'MY DAD CAN COVER YOU', 'PUT ME IN COACH', '{F} EATS CEREAL WITH WATER', 'HONK IF YOU LOVE DEFENSE', '{S} FOR MAYOR', 'I DROVE 9 HOURS', 'WE WANT A SNOW GAME'];
  // The desk. Nobody is in uniform: suits on Sunday, a bit looser on Saturday.
  var HOSTS = [{name: 'RICK VANCE', role: 'HOST'}, {name: 'LENA MARSH', role: 'ANALYST'}, {name: 'COACH BUD', role: 'THIRTY YEARS A COACH'}];
  var CAST = {pro: [{id: 'p0', seed: 1, skin: '#b9794e', hair: '#1d1714', style: 'slick', beard: true, jacket: '#22335c', shirt: '#f4f4f8', tie: '#b3262e'}, {id: 'p1', seed: 2, skin: '#f0c6a4', hair: '#c98a2e', style: 'long', eye: [64, 124, 150], jacket: '#8a2146', shirt: '#f8f4f6'}, {id: 'p2', seed: 3, skin: '#e2b08c', hair: '#d9d9de', brow: [196, 196, 202], style: 'bald', stache: true, glasses: true, jacket: '#4b4d5c', shirt: '#dfe9f7', tie: '#c9a24a', square: '#c9a24a'}],
    college: [{id: 'c0', seed: 1, skin: '#b9794e', hair: '#1d1714', style: 'slick', beard: true, jacket: '#2f5a44', shirt: '#f4f4f8', tie: '#d9a53a'}, {id: 'c1', seed: 2, skin: '#f0c6a4', hair: '#c98a2e', style: 'long', eye: [64, 124, 150], jacket: '#1d6f86', shirt: '#ffffff'}, {id: 'c2', seed: 3, skin: '#e2b08c', hair: '#d9d9de', brow: [196, 196, 202], style: 'bald', stache: true, glasses: true, jacket: '#8a6a3c', shirt: '#eef2fa', tie: '#7a2a2a', square: '#f2e2b0'}]};
  function crest(t) { return t.pro ? S.crest(t.uid, true) : t.uid != null ? S.crest(t.uid) : {}; }
  function look(t, kits) { if (t.pro) { var c = S.club(t.uid); return {shirt: '#' + c.primary, helmet: '#' + c.helmet, pants: '#' + c.pants}; } var k = kits[t.uid]; return k ? {shirt: k.shirt, helmet: k.helmet, pants: k.pants} : {shirt: t.color || '#24407a', helmet: t.color || '#24407a', pants: '#eeeeee'}; }
  function rec(t) { return (t.rank ? '#' + t.rank + '  ' : '') + t.w + '-' + t.l; }
  function odds(x) { var r = function (t) { return t.rank ? 26 - t.rank : 0; }; return Math.max(0.12, Math.min(0.88, 0.5 + (x.me.power - x.foe.power) * (x.kind === 'pro' ? 0.05 : 0.008) + (r(x.me) - r(x.foe)) * 0.012 + (x.home ? 0.06 : x.neutral ? 0 : -0.06))); }
  function far(a, b) { return Math.abs(a[0] - b[0]) + Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2]); }
  // The second color that reads best on the first.
  function trim(c, kit) { return [S.rgb(kit.helmet), S.rgb(kit.pants), [246, 246, 250]].filter(function (e) { return far(c, e) > 150; })[0] || (c[0] + c[1] + c[2] > 380 ? [30, 30, 44] : [246, 246, 250]); }
  // Why he likes them, from what is really on the table.
  function why(t, o, x) {
    var home = t === x.me ? x.home : !x.home && !x.neutral, gt = t.w + t.l, go = o.w + o.l, list = []; if (t.rank && (!o.rank || t.rank < o.rank)) list.push('NUMBER ' + t.rank + ' IN THE COUNTRY FOR A REASON'); if (gt && go && t.w / gt > o.w / go) list.push('THE BETTER RECORD. SIMPLE AS THAT');
    if (t.power > o.power) list.push('THEY HAVE THE BETTER ROSTER'); if (home) list.push('LISTEN TO THIS CROWD'); if (t.star) list.push('NOBODY CAN STOP ' + last(t.star.name)); if (o.rank && !t.rank) list.push('I SMELL AN UPSET'); return list.length ? list : ['CALL IT A GUT FEELING'];
  }
  function last(n) { return String(n).replace(/\s+(jr\.?|sr\.?|i{2,3}|iv|v)$/i, '').split(' ').pop().toUpperCase(); }
  function bar(x, y, w, h, c) { var g = S.g; g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 2, y + 2, w, h); g.fillStyle = '#e8c870'; g.fillRect(x, y, w, h); g.fillStyle = '#7a5a20'; g.fillRect(x, y + h - 1.2, w, 1.2); g.fillStyle = c || '#12142c'; g.fillRect(x + 1.5, y + 1.5, w - 3, h - 3); g.fillStyle = 'rgba(255,255,255,.1)'; g.fillRect(x + 1.5, y + 1.5, w - 3, (h - 3) * 0.42); }
  function play(x, done) {
    if (!x || S.active) { done(); return false; }
    S.kits().then(function (kits) {
      var W = S.W, a = look(x.me, kits), b = look(x.foe, kits), ca = crest(x.me), cb = crest(x.foe), col = S.floor(a.shirt, a.helmet), foeCol = S.floor(b.shirt, b.helmet), scenes = [], skin = ['#8a5a3c', '#e0ac84', '#5b3a28'], B = A.B;
      // Two reds next to each other tell nobody anything: the visitors go to their other color.
      var e1 = trim(col, a), c2 = far(col, foeCol) < 120 ? S.mix(S.floor(b.helmet, b.pants), [30, 32, 48], 0.35) : foeCol; if (far(col, c2) < 120) c2 = S.mix(foeCol, [20, 20, 34], 0.62); var e2 = far(c2, foeCol) > 110 ? foeCol : trim(c2, b);
      var o = {kind: x.kind, c: col, e: e1, c2: c2, e2: e2, crest: ca, crest2: cb, helmet: a.helmet, helmet2: b.helmet, mask: trim(S.rgb(a.helmet), a), mask2: trim(S.rgb(b.helmet), b), share: x.home ? 0.78 : x.neutral ? 0.5 : 0.24}, there = x.home || x.neutral ? {c: col, e: e1, crest: ca} : {c: c2, e: e2, crest: cb};
      var vs = x.me.name.toUpperCase() + '  VS  ' + x.foe.name.toUpperCase();
      scenes.push({hold: 700, auto: x.big ? 5600 : 4200, sound: 'open', draw: function (t) { // the lot outside, a blimp over the stadium
        var z = x.abroad ? (root.RL27Abroad.cover(x.abroad, t), null) : A.outside(Object.assign({kind: x.kind}, there), t), host = x.home || x.neutral ? x.me : x.foe; if (z && !there.crest.img) { S.word('HOME OF', z.x, z.y - 8, 6, '#fff', 'center', z.w); S.word(host.name.toUpperCase(), z.x, z.y + 4, 13, S.css(there.e), 'center', z.w); } var k = S.pop(S.span(t, 350, 520)), k2 = S.out(S.span(t, 900, 500)), g = S.g; if (t > 350) { g.save(); g.translate(206, 30); g.scale(k, k); bar(-168, -21, 336, 30, S.css(S.mix(there.c, [6, 6, 16], 0.55))); S.word(x.show || 'FRIDAY NIGHT KICKOFF', 0, -5, 20, '#ffe08a', 'center', 316); g.restore(); } S.fade(k2, function () { bar(66, 41, 280, 17, '#12142c'); S.word(vs, 206, 50, 9, '#fff', 'center', 268); });
      }});
      if (x.big && x.kind !== 'hs') {
        var cast = CAST[x.kind] || CAST.college, chance = odds(x), picks = HOSTS.map(function () { return rnd() < chance; }), n = picks.filter(Boolean).length, star = x.me.star ? last(x.me.star.name) : 'COACH', said = {};
        var reasons = picks.map(function (p) { var l = why(p ? x.me : x.foe, p ? x.foe : x.me, x), f = l.filter(function (s) { return !said[s]; }), s = (f.length ? f : l)[Math.floor(rnd() * (f.length || l.length))]; said[s] = 1; return s; });
        var signs = SIGNS.slice().sort(function () { return rnd() - 0.5; }).slice(0, 4).map(function (s) { return s.replace('{F}', x.foe.name.toUpperCase()).replace('{S}', star); });
        // The whole set: crowd and signs, three people, the desk.
        scenes.push({hold: 900, sound: 'card', draw: function (t) {
          A.begin(); var f = A.backdrop(o, t), txt = A.boards(signs, f, t), spots = [0.25, 0.5, 0.75].map(function (k) { return Math.round(B.w * k); }), who = Math.floor(t / 2600) % 3, lit = t % 2600 > 260 && t % 2600 < 2300;
          cast.forEach(function (h, i) { A.host(h, spots[i], f - 1, t, i === who && lit); }); var d = A.desk(o, f, t); A.props(o, f, spots); cast.forEach(function (h, i) { A.hands(h, spots[i], f, t - Math.floor(t / 2600) * 2600, i === who && lit); }); A.truss(t); A.end();
          txt.forEach(function (z, i) { sign(signs[i], z); }); S.word(x.show, d.x, d.y, 15, '#ffe08a', 'center', d.w);
          var k = S.out(S.span(t, 200, 500)), y = 9 - (1 - k) * 70; bar(8, y, 400, 46); S.badge(ca.img, 34, y + 23, 38); S.badge(cb.img, 382, y + 23, 38); S.word(x.title, 208, y + 11, 11, '#ffe08a', 'center', 286); S.word(vs, 208, y + 25, 11, '#fff', 'center', 286); S.word(rec(x.me), 62, y + 38, 8, '#cfd4ee', 'left', 90); S.word(rec(x.foe), 354, y + 38, 8, '#cfd4ee', 'right', 90); S.word(x.neutral ? 'NEUTRAL FIELD' : x.home ? 'HOME GAME' : 'ON THE ROAD', 208, y + 38, 7, '#9fa6cc', 'center', 90);
        }});
        scenes.push(tape(x, o, ca, cb, chance));
        if (x.me.star && x.foe.star) scenes.push({hold: 900, sound: 'card', draw: function (t) {
          var f = A.arena(o, t), foot = B.h - 42, light = S.rgb('#f4f4f8'), white = x.home || x.neutral, kit = [{shirt: white ? a.shirt : light, trim: white ? e1 : col, helmet: a.helmet, pants: a.pants, mask: o.mask}, {shirt: white ? light : b.shirt, trim: white ? foeCol : trim(foeCol, b), helmet: b.helmet, pants: b.pants, mask: o.mask2}];
          [[0.26, x.me, ca], [0.74, x.foe, cb]].forEach(function (z, i) { var k = S.out(S.span(t, 150 + i * 220, 620)), side = i ? 1 : -1, hx = Math.round(B.w * z[0] + side * (1 - k) * 190); A.crest(z[2], B.w * z[0], f * 0.5, 150, f * 0.86, 0.3); if (t > 700 + i * 220) { A.sparks(hx - 58, f + 4, t, i ? o.c2 : o.c); A.sparks(hx + 58, f + 4, t + 300, i ? o.c2 : o.c); } A.rect(hx - 30, foot - 2, 60, 5, 'rgba(0,0,0,.35)'); A.put(A.hero('h' + i + z[1].uid, kit[i], skin[i], /QB|WR|TE|RB|HB|FB/.test(z[1].star.pos) ? 'ball' : 'arms', z[1].star.num, z[2], Math.sin(t / 620 + i * 2) > 0), hx - 38, foot - 114); });
          A.end(); bar(118, 6, 176, 20); S.word('PLAYERS TO WATCH', 206, 16, 12, '#ffe08a', 'center', 164);
          [[0.26, x.me, col], [0.74, x.foe, o.c2]].forEach(function (z, i) { S.fade(S.span(t, 560 + i * 220, 300), function () { var X = z[0] * W, Y = S.H - 47; bar(X - 98, Y, 196, 30, S.css(S.mix(z[2], [0, 0, 0], 0.3))); S.word(String(z[1].star.name).toUpperCase(), X, Y + 11, 12, '#fff', 'center', 184); S.word(z[1].star.pos + '     ' + z[1].name.toUpperCase() + (z[1].star.ovr ? '     ' + Math.round(z[1].star.ovr) + ' OVR' : ''), X, Y + 23, 7, '#ffe9b0', 'center', 184); }); });
        }});
        HOSTS.forEach(function (h, i) { scenes.push(pick(x, o, h, cast[i], picks[i], reasons[i], i === 2, col, ca, cb)); });
        scenes.push({hold: 700, auto: 4200, sound: n ? 'chime' : 'low', draw: function (t) { // the board
          A.arena(o, t); var top = Math.round(B.h * 0.2), cw = Math.round(B.w * 0.22), ch = Math.round(B.h * 0.56); HOSTS.forEach(function (h, i) { var k = S.out(S.span(t, 120 + i * 170, 480)), X = Math.round(B.w * [0.22, 0.5, 0.78][i]), Y = Math.round(top + (1 - k) * B.h), pc = picks[i] ? o.c : o.c2, split = Math.min(62, ch - 30); A.panel(X - cw / 2, Y, cw, ch, S.mix(pc, [0, 0, 0], 0.45)); A.clip(X - cw / 2, Y, cw, split, function () { A.bands(Math.round(X - cw / 2), Y, cw, split, [S.mix(pc, [255, 255, 255], 0.25), S.mix(pc, [0, 0, 0], 0.4)]); A.host(cast[i], X, Y + 68, t, false); if (i === 2) return; }); A.rect(X - cw / 2, Y + split, cw, 2, [232, 200, 112]); if (k > 0.98) A.crest(picks[i] ? ca : cb, X, Y + split + (ch - split) / 2 + 1, cw - 12, ch - split - 8); });
          A.end(); HOSTS.forEach(function (h, i) { S.fade(S.span(t, 500 + i * 170, 250), function () { bar([0.22, 0.5, 0.78][i] * W - 53, top * B.u - 15, 106, 14); S.word(h.name, [0.22, 0.5, 0.78][i] * W, top * B.u - 8, 8, '#fff', 'center', 98); }); }); bar(80, 5, 252, 18); S.word('THE PICKS ARE IN', 206, 14, 11, '#ffe08a', 'center', 240); S.fade(S.span(t, 900, 300), function () { bar(40, S.H - 34, 400, 20); S.word(n === 3 ? 'EVERYBODY IS ON YOUR SIDE. DO NOT GET COMFORTABLE.' : n === 2 ? 'TWO OF THREE THINK YOU WIN.' : n === 1 ? 'ONLY ONE OF THEM BELIEVES IN YOU.' : 'NOBODY PICKED YOU. GOOD.', 240, S.H - 24, 10, '#fff', 'center', 384); });
        }});
      }
      scenes.push(entrance(x, a, b, ca, col, foeCol, skin, there));
      song(x); var over = function () { A.forget(); if (root.RL27Band) root.RL27Band.stop(); done(); }; if (!S.open({label: 'Pregame', scenes: scenes, done: over})) done();
    }).catch(function (e) { console.warn('[RL27] pregame', e); if (!S.active) done(); });
    return true;
  }
  function sign(s, z) { var g = S.g, px = 8, w; g.save(); g.shadowColor = 'transparent'; g.font = px + 'px RBUBoot,RBCOperator8,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = z.c || '#1c2a6a'; w = g.measureText(s).width; if (w > z.w && s.indexOf(' ') > 0) { var q = s.split(' '), a = '', b = ''; q.forEach(function (v) { if (!b && (a + v).length <= s.length / 2 + 1) a += (a ? ' ' : '') + v; else b += (b ? ' ' : '') + v; }); if (!a) { a = q[0]; b = q.slice(1).join(' '); } px = 7; g.font = px + 'px RBUBoot,RBCOperator8,monospace'; w = Math.max(g.measureText(a).width, g.measureText(b).width); if (w > z.w) g.font = px * z.w / w + 'px RBUBoot,RBCOperator8,monospace'; g.fillText(a, z.x, z.y - 4.6); g.fillText(b, z.x, z.y + 4.6); } else { if (w > z.w) g.font = px * z.w / w + 'px RBUBoot,RBCOperator8,monospace'; g.fillText(s, z.x, z.y); } g.restore(); }
  // Side by side: records, ranking, roster, and the show's own numbers.
  function tape(x, o, ca, cb, chance) {
    var me = x.me, foe = x.foe, pct = function (t) { return t.w + t.l ? t.w / (t.w + t.l) : 0; }, rows = [['RECORD', me.w + '-' + me.l, foe.w + '-' + foe.l, pct(me), pct(foe)]]; if (x.kind !== 'pro' && (me.rank || foe.rank)) rows.push(['RANKING', me.rank ? '#' + me.rank : 'NR', foe.rank ? '#' + foe.rank : 'NR', me.rank ? (26 - me.rank) / 25 : 0, foe.rank ? (26 - foe.rank) / 25 : 0]);
    var base = x.kind === 'pro' ? 60 : 0, lv = function (v) { return S.clamp((v - base) / (100 - base), 0.04, 1); }; rows.push([x.kind === 'pro' ? 'TEAM RATING' : 'PROGRAM', Math.round(me.power), Math.round(foe.power), lv(me.power), lv(foe.power)]); rows.push(['WIN CHANCE', Math.round(chance * 100) + '%', 100 - Math.round(chance * 100) + '%', chance, 1 - chance]);
    return {hold: 900, sound: 'card', draw: function (t) {
      var B = A.B, f = A.arena(o, t), W = S.W, k = S.out(S.span(t, 100, 620)), hy = Math.round(B.h * 0.17), hs = 2; A.crest(ca, B.w * 0.16, f * 0.56, 130, f * 0.8, 0.22); A.crest(cb, B.w * 0.84, f * 0.56, 130, f * 0.8, 0.22);
      var l = Math.round(B.w * 0.16 - 40 - (1 - k) * 160), r = Math.round(B.w * 0.84 + 40 + (1 - k) * 160), bob = Math.round(Math.sin(t / 700) * 1.4); A.turned(A.helmet(o.helmet, o.mask, o.e, ca), l, hy + bob, hs, false); A.turned(A.helmet(o.helmet2, o.mask2, o.e2, cb), r, hy - bob, hs, true); A.end();
      bar(118, 6, 176, 20); S.word('TALE OF THE TAPE', 206, 16, 12, '#ffe08a', 'center', 164); var ty = (hy + 78) * B.u; [[0.16, me, o.c], [0.84, foe, o.c2]].forEach(function (z) { bar(z[0] * W - 66, ty, 132, 20, S.css(S.mix(z[2], [0, 0, 0], 0.35))); S.word(z[1].name.toUpperCase(), z[0] * W, ty + 10, 11, '#fff', 'center', 122); });
      var y0 = 38, gap = Math.min(38, (S.H - 60) / rows.length); rows.forEach(function (q, i) { var a = S.out(S.span(t, 420 + i * 260, 620)), y = y0 + i * gap; S.fade(S.span(t, 420 + i * 260, 200), function () {
        bar(150, y, 180, gap - 6, 'rgba(12,13,32,.94)'); S.word(q[0], 240, y + 8, 8, '#ffe08a', 'center', 60); S.word(q[1], 158, y + 9, 12, q[3] > q[4] ? '#8df0c2' : '#fff', 'left', 48); S.word(q[2], 322, y + 9, 12, q[4] > q[3] ? '#8df0c2' : '#fff', 'right', 48);
        var g = S.g, by = y + gap - 14, u = 4, c; g.fillStyle = 'rgba(255,255,255,.12)'; g.fillRect(157, by, 80, 4); g.fillRect(243, by, 80, 4); for (c = 0; c < 80; c += u) { if (c < 80 * q[3] * a) { g.fillStyle = S.css(S.mix(o.c, [255, 255, 255], 0.28)); g.fillRect(237 - c - u + 0.8, by, u - 0.8, 4); } if (c < 80 * q[4] * a) { g.fillStyle = S.css(S.mix(o.c2, [255, 255, 255], 0.28)); g.fillRect(243 + c, by, u - 0.8, 4); } } }); });
    }};
  }
  // One of them up close, then the pick. Coach Bud puts the hat on.
  function pick(x, o, h, look, mine, reason, coach, col, ca, cb) {
    var late = coach ? 1700 : 700, team = mine ? x.me : x.foe, logo = mine ? ca : cb, tone = mine ? o.c : o.c2;
    return {hold: coach ? 1900 : 900, auto: coach ? 5600 : 4600, sound: coach ? 'roll' : 'card', draw: function (t) {
      var B = A.B, f, base, k = 2, hx, dip = 0, card = S.span(t, late, 380); A.begin(); base = B.h - Math.round(Math.min(46, B.h * 0.2)); f = A.backdrop(o, t, coach && t > late, base); hx = Math.round(B.w * 0.29); A.rect(0, 0, B.w, B.h, 'rgba(8,8,26,.38)');
      if (coach) dip = S.smooth(S.span(t, 350, 520)) - S.smooth(S.span(t, 1180, 520)); var y = base + 10 + Math.round(dip * 96), p = null; A.clip(0, 0, B.w, base + 4, function () { p = A.host(look, hx, y, t, t > late - 200 && t < late + 2600 && !dip, k); });
      A.bands(0, base, B.w, 9, [[142, 94, 56], [84, 50, 30]]); A.rect(0, base, B.w, 1, [214, 166, 114]); A.rect(0, base + 9, B.w, 3, [232, 200, 112]); A.rect(0, base + 11, B.w, 1, [138, 98, 36]); A.bands(0, base + 12, B.w, B.h - base, [S.mix(o.c, [0, 0, 0], 0.4), S.mix(o.c, [0, 0, 0], 0.75)]); if (!coach || t < 350 || t > 1700) A.hands(look, hx, base + 6, t - late, t > late && t < late + 2600, k);
      var cx = Math.round(B.w * 0.74), top = Math.round(B.h * 0.17), cw = Math.round(B.w * 0.38), ch = base - top - 12, w2 = Math.max(2, Math.round(cw * S.pop(card))); if (card > 0) { A.panel(cx - w2 / 2, top, w2, ch, S.mix(tone, [0, 0, 0], 0.55)); if (card > 0.75) A.clip(cx - w2 / 2, top, w2, ch, function () { A.bands(Math.round(cx - w2 / 2), top, w2, ch, [S.mix(tone, [255, 255, 255], 0.12), S.mix(tone, [0, 0, 0], 0.6)]); var s = Math.round(t / 30) % 24; for (var i = -8; i < 24; i++) for (var j = 0; j < 8; j++) A.rect(cx - cw / 2 + i * 24 + s + j * 3, top + j * ch / 8, 9, ch / 8 + 1, 'rgba(255,255,255,.05)'); A.crest(logo, cx, top + ch / 2 - 8, cw - 26, ch - 34); }); }
      A.truss(t); A.end();
      if (coach && t > 1180 && p) { S.g.save(); S.g.beginPath(); S.g.rect(0, 0, S.W, base * B.u); S.g.clip(); X.hat(p.x * B.u, (p.y - 66 * k + 15 * k) * B.u - 14, 1.72, S.css(mine ? col : S.floor(o.helmet2, o.c2)), logo, 0, true); S.g.restore(); }
      if (card > 0.9) { S.word(team.name.toUpperCase(), cx * B.u, (top + ch - 12) * B.u, 14, '#fff', 'center', (cw - 16) * B.u); }
      bar(8, 9, 186, 27); S.word(h.name, 16, 18, 11, '#fff', 'left', 170); S.word(h.role, 16, 29, 7, '#ffe08a', 'left', 170); S.fade(S.span(t, late + 250, 300), function () { bar(8, S.H - 33, 336, 22); S.word(reason + '.', 18, S.H - 22, 10, '#fff', 'left', 316); }); if (coach && t < late) S.fade(S.span(t, 250, 250), function () { bar(8, S.H - 33, 336, 22); S.word('REACHES UNDER THE DESK...', 18, S.H - 22, 10, '#cfd4ee', 'left', 316); });
    }};
  }
  // The band strikes up as they run out (rl27-band.js). High school and college only.
  function song(x, go) { var N = root.RL27Band, t, id; try { if (!N || x.kind === 'pro' || !x.me || (id = x.me.band || x.me.uid) == null || !(num(root.ds_map_find_value(R.master().gmlmap_options, 'op_soundfx')) > 0)) return; if (go) N.play(id, null, 0.9); else if ((t = N.takes(id))) N.render(t[0].song); } catch (e) { console.warn('[RL27] tunnel song', e); } }
  // Out of the tunnel, through the smoke (rl27-pixels.js paints it). The captain
  // leads with the flag. Home crowds jump; on the road the wall is theirs.
  function entrance(x, a, b, ca, col, foeCol, skin, there) {
    var puffs = [], i; for (i = 0; i < 22; i++) puffs.push([rnd(), rnd(), rnd()]);
    var mine = S.css(col), loud = x.home || x.neutral, wall = loud ? col : foeCol, trim = S.rgb(loud ? a.helmet : b.helmet), cb = loud ? ca : crest(x.foe);
    return {hold: 1200, auto: 6400, sound: loud ? 'win' : 'slam', enter: function () { song(x, true); if (loud) S.confetti([mine, a.helmet, '#ffffff'], x.big ? 90 : 30); }, draw: function (t) {
      var g = S.g, H = S.H, W = S.W, cam = S.smooth(S.span(t, 1900, 3400)) * 190, u = S.span(t, 700, 5200);
      var T = P.tunnel({color: S.css(wall), trim: S.css(trim), crest: cb, t: t, cam: cam, field: function () { var f = F.field(20 + cam * 0.6, S.css(wall), S.css(S.mix(wall, [255, 255, 255], 0.4)), t * (loud ? 1.6 : 0.8)); A.bowl(there, f, cam, t); return f; }});
      // One after another out of the light, then they fan out down the field.
      var men = [], n = 17; for (i = 0; i < n; i++) {
        var go = u * 5200 - i * 185; if (go < 0) continue; var k = S.clamp(go / 900, 0, 1), run = Math.max(0, go - 420) / 1000 * (118 + i % 3 * 10), lane = i ? (i * 5 % 7) / 7 : 0.42;
        men.push({i: i, x: T.x + run, y: T.foot - 8 + S.smooth(k) * (12 + lane * (H - T.foot - 14)), s: (i ? 2.1 : 2.5) * (0.62 + 0.38 * k), k: k});
      }
      men.sort(function (p, q) { return p.y - q.y; });
      men.forEach(function (m) {
        if (m.x > W + 60) return; var i = m.i, kit = Object.assign({skin: skin[i % 3]}, a);
        if (!i) P.flag(m.x + 5 * m.s, m.y - 9 * m.s, 0.5 * m.s, mine, a.helmet, ca, t);
        F.man(F.pose(i % 5 === 4 && m.k === 1 ? 'cheer' : 'run', t / 420 + i * 0.27), kit, m.x, m.y, m.s);
      });
      P.smoke(puffs, t, T.x, T.foot, S.span(t, 0, 300));
      g.fillStyle = 'rgba(7,6,13,.78)'; g.fillRect(0, 12, W, 36); S.fade(S.span(t, 250, 400), function () { S.word((x.kind === 'pro' ? 'HERE COME THE ' + x.me.name : 'HERE COMES ' + x.me.name).toUpperCase(), 206, 24, 14, '#fff', 'center', 376); S.word(x.title || (x.home ? 'HOME GAME' : 'ON THE ROAD') + ' VS ' + x.foe.name.toUpperCase(), 206, 39, 8, '#ffe08a', 'center', 376); });
    }};
  }

  root.setTimeout(function () { S.kits(); }, 9000);

  // ---- Between PLAY and kickoff --------------------------------------------------------------------------
  function due(x) { if (!x || !x.big && !x.home || api.seen === x.key || S.active) return false; api.seen = x.key; return true; }
  var held = null;
  if (typeof root.room_goto === 'function') R.hook('window.room_goto', ID, function (native) {
    return function (room) {
      var me = this, args = arguments, x = null; if (held) { if (root.room_get_name(room) === 'rm_match') return; return native.apply(me, args); }
      try { if (root.room_get_name(room) === 'rm_match' && root.room_get_name(root.g_pBuiltIn.get_current_room()) !== 'rm_match') x = info(R.master()); if (!due(x)) x = null; } catch (e) { console.warn('[RL27] pregame', e); x = null; }
      if (!x) return native.apply(me, args);
      held = true; var go = function () { if (!held) return; held = null; native.apply(me, args); }; try { var B = root.RL27Beef, on = function () { try { play(x, go); } catch (e) { console.warn('[RL27] pregame', e); go(); } }; if (!(B && B.before(x, on))) on(); } catch (e) { console.warn('[RL27] pregame', e); go(); }
    };
  });
  // NFL games are set up in one go and watched by a timer, so the show comes first.
  var M = root.RBC27FranchiseMatch, kick = M && M.play;
  if (kick) M.play = function (s, clubs, done, o) { var me = this, args = arguments, x = null; root.RL27League = s; try { if (api.enabled && R.on(ID) && !R.online() && !root.global.gmlexhibition) x = pro(s, clubs); if (!due(x)) x = null; } catch (e) { console.warn('[RL27] pregame', e); x = null; } if (!x) return kick.apply(me, args); play(x, function () { kick.apply(me, args); }); };
})(typeof window !== 'undefined' ? window : globalThis);
