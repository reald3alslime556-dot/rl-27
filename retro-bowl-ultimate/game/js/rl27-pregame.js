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
  var R = root.RBC27, S = root.RL27Stage, F = root.RL27Film, C = root.RBC27Career, X = root.RL27Hats, P = root.RL27Pixels; if (!R || !S || !F || !C || !X || !P || root.RL27Pregame) return;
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
    var w = num(m.gmlweek), f = root.gml_Script_s_get_human_fixture_by_week(m, m, w); if (!exists(f)) return null;
    var me = num(m.gmlmyteam_id), home = num(get(f, 'home_team'), -1), away = num(get(f, 'away_team'), -1), foe = home === me ? away : home, a = root.gml_Script_s_get_team_by_id(m, m, me), b = root.gml_Script_s_get_team_by_id(m, m, foe); if (!exists(a) || !exists(b)) return null;
    var neutral = !!get(f, 'neutral_site'), rival = root.RBC27Rivalries && root.RBC27Rivalries.name(me, foe) || get(f, 'rivalry_name') || '', x = {kind: 'college', key: 'c' + m.gmlyear + '.' + w, me: side(m, a, me), foe: side(m, b, foe), home: home === me && !neutral, neutral: neutral, show: 'SATURDAY KICKOFF'}, comp = '';
    try { var c = root.gml_Script_s_get_competition(m, m, get(f, 'cid')); comp = c && c !== -4 ? String(root.yyInst(m, m, c).gmlname || '') : ''; } catch (_) {}
    var g = root.RL27CommentaryCore ? root.RL27CommentaryCore.gameKind({cat: get(f, 'cat'), mid: get(f, 'mid'), name: comp}) : {}, post = !!g.kind, first = x.me.w + x.me.l === 0;
    x.title = String(post && (g.name || comp || 'PLAYOFFS') || rival || (x.me.rank && x.foe.rank ? 'TOP 25 SHOWDOWN' : x.foe.rank ? 'UPSET ALERT' : first ? 'THE SEASON STARTS NOW' : '')).toUpperCase(); x.big = !!x.title; return x;
  }
  function pro(s, clubs) {
    var g = root.RBC27ProLeague && s.weeks && s.weeks[s.week - 1], u = s.user, game = g && g.find(function (q) { return q.home === u || q.away === u; }); if (!game) return null; var foe = game.home === u ? game.away : game.home;
    function club(id) { var c = clubs && clubs[id] || S.club(id), r = s.teams[id] || [], rec = {w: 0, l: 0}; (s.weeks || []).slice(0, s.week - 1).forEach(function (wk) { wk.forEach(function (q) { if (q.home !== id && q.away !== id || !Number.isFinite(q.a) || !Number.isFinite(q.h)) return; var d = (q.home === id ? 1 : -1) * (q.h - q.a); if (d > 0) rec.w++; else if (d < 0) rec.l++; }); }); return {pro: true, uid: id, name: c.mascot || c.name, rank: 0, w: rec.w, l: rec.l, power: r.reduce(function (n, p) { return n + num(p.ovr); }, 0) / Math.max(1, r.length), star: best(r.map(function (p) { return {name: p.name, pos: p.pos, ovr: p.ovr}; }), 'ovr')}; }
    var x = {kind: 'pro', key: 'n' + s.year + '.' + s.week, me: club(u), foe: club(foe), home: game.home === u, neutral: s.week >= 22, show: 'SUNDAY KICKOFF'}; x.title = s.week >= 22 ? 'THE SUPER BOWL' : s.week >= 19 ? 'PLAYOFFS. WIN OR GO HOME' : s.week === 1 ? 'OPENING WEEK' : root.RL27Beef && root.RL27Beef.arch(u, foe) ? 'OLD RIVALS. NO LOVE LOST' : ''; x.big = !!x.title; return x;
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
  var SIGNS = ['HI MOM', '{F} WHO?', 'I SKIPPED WORK', 'MY DAD CAN COVER YOU', 'PUT ME IN COACH', '{F} EATS CEREAL WITH WATER', 'HONK IF YOU LOVE DEFENSE', '{S} FOR MAYOR', 'I DROVE 9 HOURS', 'WE WANT A SNOW GAME'], HOSTS = [['RICK VANCE', 0], ['LENA MARSH', 1], ['COACH BUD', 2]];
  // Nobody at the desk is in uniform: suits on Sunday, a bit looser on Saturday.
  var WEAR = {pro: [{kind: 'suit', color: '#1f2c4d', tie: '#b3262e'}, {kind: 'blazer', color: '#7a1f3d', shirt: '#f4f0f4', hair: true}, {kind: 'suit', color: '#4a4b57', shirt: '#dfe9f7', tie: '#c9a24a'}],
    college: [{kind: 'suit', color: '#2f4a3a', shirt: '#f4f4f8', tie: '#d9a53a'}, {kind: 'blazer', color: '#1d6f86', shirt: '#ffffff', hair: true}, {kind: 'zip', color: '#4b5568', shirt: '#ffffff', tie: '#c9a24a'}]};
  function crest(t) { return t.pro ? S.crest(t.uid, true) : t.uid != null ? S.crest(t.uid) : {}; }
  function look(t, kits) { if (t.pro) { var c = S.club(t.uid); return {shirt: '#' + c.primary, helmet: '#' + c.helmet, pants: '#' + c.pants}; } var k = kits[t.uid]; return k ? {shirt: k.shirt, helmet: k.helmet, pants: k.pants} : {shirt: t.color || '#24407a', helmet: t.color || '#24407a', pants: '#eeeeee'}; }
  function rec(t) { return (t.rank ? '#' + t.rank + '  ' : '') + t.w + '-' + t.l; }
  function odds(x) { var r = function (t) { return t.rank ? 26 - t.rank : 0; }; return Math.max(0.12, Math.min(0.88, 0.5 + (x.me.power - x.foe.power) * (x.kind === 'pro' ? 0.05 : 0.008) + (r(x.me) - r(x.foe)) * 0.012 + (x.home ? 0.06 : x.neutral ? 0 : -0.06))); }
  function play(x, done) {
    if (!x || S.active) { done(); return false; }
    S.kits().then(function (kits) {
      var W = S.W, a = look(x.me, kits), b = look(x.foe, kits), ca = crest(x.me), cb = crest(x.foe), col = S.floor(a.shirt, a.helmet), foeCol = S.floor(b.shirt, b.helmet), scenes = [], skin = ['#8a5a3c', '#e0ac84', '#5b3a28'];
      if (x.big && x.kind !== 'hs') {
        var hosts = HOSTS.map(function (h, i) { return P.dress(S.face({map: S.stranger(h[0], [1, 2, 1][i], [2, 5, 6][i], [0, 1, 3][i]), pos: 'QB', shirt: '#3a3a3a', helmet: '#222222'}), (WEAR[x.kind] || WEAR.college)[i]); }), chance = odds(x), picks = HOSTS.map(function () { return rnd() < chance; }), n = picks.filter(Boolean).length, star = x.me.star ? String(x.me.star.name).replace(/\s+(jr\.?|sr\.?|i{2,3}|iv|v)$/i, '').split(' ').pop() : 'COACH';
        var signs = SIGNS.slice().sort(function () { return rnd() - 0.5; }).slice(0, 4).map(function (s) { return s.replace('{F}', x.foe.name.toUpperCase()).replace('{S}', star.toUpperCase()); });
        var worn = false, set = function (t, who) { // the desk outside the stadium, a crowd with signs behind it
          var g = S.g, H = S.H, f = H - 58, i; var sky = g.createLinearGradient(0, 0, 0, f); sky.addColorStop(0, x.kind === 'pro' ? '#101936' : '#3a6ea8'); sky.addColorStop(1, x.kind === 'pro' ? '#3a2f5a' : '#a9cfe8'); g.fillStyle = sky; g.fillRect(0, 0, W, f);
          for (i = 0; i < 90; i++) { var row = Math.floor(i / 30), cx = i % 30 * 16.5 + row % 2 * 8, cy = f - 66 + row * 20 - Math.abs(Math.sin(t / 260 + i * 1.7)) * 3, home = (i * 37 + row * 53 + (i % 7) * 11) % 10 < (x.home ? 7 : x.neutral ? 5 : 3); g.fillStyle = S.css(home ? col : foeCol); g.fillRect(cx - 7, cy + 5, 14, 22); g.fillStyle = skin[(i * 7) % 3]; g.fillRect(cx - 4, cy - 4, 8, 9); g.fillStyle = i % 4 ? '#2a1c14' : S.css(home ? col : foeCol); g.fillRect(cx - 4, cy - 6, 8, 3); }
          signs.forEach(function (s, k) { var sx = [62, 178, 302, 420][k], sy = f - 76 + Math.sin(t / 420 + k * 2) * 3 - k % 2 * 9; g.fillStyle = '#c9a878'; g.fillRect(sx - 1, sy, 2, 40); g.fillStyle = '#fbf7ea'; g.fillRect(sx - 46, sy - 12, 92, 20); g.save(); g.shadowColor = 'transparent'; var px = Math.min(8, 92 / Math.max(6, s.length) * 1.05); g.fillStyle = k % 2 ? '#b3262e' : '#1c2a5a'; g.font = px + 'px RBUBoot,RBCOperator8,monospace'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, sx, sy - 2, 86); g.restore(); });
          var fl = g.createLinearGradient(0, f, 0, H); fl.addColorStop(0, '#262238'); fl.addColorStop(1, '#0d0b16'); g.fillStyle = fl; g.fillRect(0, f - 6, W, H - f + 6);
          hosts.forEach(function (h, k) { var hx = 120 + k * 120; S.pic(h, hx, f + 10, who === k ? 92 : 86); if (k === 2 && (who === 2 || worn)) X.hat(hx, f - (who === 2 ? 69 : 64), 0.98, picks[k] ? S.css(col) : S.css(foeCol), picks[k] ? ca : cb, 0, true); });
          g.fillStyle = S.css(S.mix(col, [0, 0, 0], 0.35)); g.fillRect(40, f, 400, 40); g.fillStyle = '#c9a24a'; g.fillRect(40, f - 2, 400, 3); S.word(x.show, W / 2, f + 20, 14, '#ffe08a', 'center', 300);
        };
        scenes.push({hold: 900, sound: 'open', draw: function (t) { set(t, -1); var g = S.g, k = S.out(S.span(t, 200, 500)); g.fillStyle = 'rgba(8,6,18,.88)'; g.fillRect(0, 14 - (1 - k) * 90, W, 62); var y = 14 - (1 - k) * 90; S.badge(ca.img, 40, y + 31, 46); S.badge(cb.img, W - 116, y + 31, 46); S.word(x.title, 202, y + 15, 13, '#ffe08a', 'center', 256); S.word(x.me.name.toUpperCase() + '  VS  ' + x.foe.name.toUpperCase(), 202, y + 34, 11, '#fff', 'center', 256); S.word(rec(x.me) + '     ' + rec(x.foe), 202, y + 51, 8, '#cfc6e0', 'center', 256); }});
        if (x.me.star && x.foe.star) scenes.push({hold: 900, sound: 'card', draw: function (t) { S.hall('#24305a', 1, [120, 360]); S.word('PLAYERS TO WATCH', W / 2, 26, 13, '#ffe08a', 'center'); [[120, x.me, a, ca, col], [360, x.foe, b, cb, foeCol]].forEach(function (z, i) { var k = S.out(S.span(t, 150 + i * 250, 450)); S.badge(z[3].img, z[0], S.H * 0.45, 110, 0.35); S.g.save(); S.g.globalAlpha = k; S.man(F.pose('flex', 0), Object.assign({skin: skin[i]}, z[2]), 3.6, z[0], S.H - 62); S.g.restore(); S.fade(k, function () { S.plate(z[0] - 96, S.H - 58, 192, 42, S.css(z[4])); S.word(String(z[1].star.name).toUpperCase(), z[0], S.H - 43, 13, '#fff', 'center', 180); S.word(z[1].star.pos + '     ' + z[1].name.toUpperCase(), z[0], S.H - 27, 8, '#ffe9b0', 'center', 180); }); }); }});
        HOSTS.forEach(function (h, i) { scenes.push({hold: 700, auto: 2600, sound: i === 2 ? 'roll' : 'card', draw: function (t) { var late = i === 2 ? 1100 : 350; set(t, i === 2 && t < late ? -1 : i); var g = S.g; g.fillStyle = 'rgba(8,6,18,.88)'; g.fillRect(0, 12, W, 40); S.word(h[0] + (i === 2 ? ' REACHES UNDER THE DESK...' : ' LIKES'), 16, 32, 10, '#cfc6e0', 'left', 220); if (t > late) { if (i === 2) worn = true; var t0 = picks[i] ? x.me : x.foe; S.badge((picks[i] ? ca : cb).img, 262, 32, 34); S.word(t0.name.toUpperCase(), 286, 32, 15, picks[i] ? '#74e5bd' : '#ffa28f', 'left', 112); } }}); });
        scenes.push({hold: 700, auto: 3000, sound: n ? 'chime' : 'low', draw: function (t) { set(t, -1); S.g.fillStyle = 'rgba(8,6,18,.88)'; S.g.fillRect(0, 12, W, 44); S.word(n === 3 ? 'EVERYBODY IS ON YOUR SIDE. DO NOT GET COMFORTABLE.' : n === 2 ? 'TWO OF THREE THINK YOU WIN.' : n === 1 ? 'ONLY ONE OF THEM BELIEVES IN YOU.' : 'NOBODY PICKED YOU. GOOD.', 222, 34, 11, '#fff', 'center', 380); }});
      }
      scenes.push(entrance(x, a, b, ca, col, foeCol, skin));
      song(x); var over = function () { if (root.RL27Band) root.RL27Band.stop(); done(); }; if (!S.open({label: 'Pregame', scenes: scenes, done: over})) done();
    });
    return true;
  }
  // The band strikes up as they run out (rl27-band.js). High school and college only.
  function song(x, go) { var N = root.RL27Band, t, id; try { if (!N || x.kind === 'pro' || !x.me || (id = x.me.band || x.me.uid) == null || !(num(root.ds_map_find_value(R.master().gmlmap_options, 'op_soundfx')) > 0)) return; if (go) N.play(id, null, 0.9); else if ((t = N.takes(id))) N.render(t[0].song); } catch (e) { console.warn('[RL27] tunnel song', e); } }
  // Out of the tunnel, through the smoke (rl27-pixels.js paints it). The captain
  // leads with the flag. Home crowds jump; on the road the wall is theirs.
  function entrance(x, a, b, ca, col, foeCol, skin) {
    var puffs = [], i; for (i = 0; i < 22; i++) puffs.push([rnd(), rnd(), rnd()]);
    var mine = S.css(col), loud = x.home || x.neutral, wall = loud ? col : foeCol, trim = S.rgb(loud ? a.helmet : b.helmet), cb = loud ? ca : crest(x.foe);
    return {hold: 1200, auto: 6400, sound: loud ? 'win' : 'slam', enter: function () { song(x, true); if (loud) S.confetti([mine, a.helmet, '#ffffff'], x.big ? 90 : 30); }, draw: function (t) {
      var g = S.g, H = S.H, W = S.W, cam = S.smooth(S.span(t, 1900, 3400)) * 190, u = S.span(t, 700, 5200);
      var T = P.tunnel({color: S.css(wall), trim: S.css(trim), crest: cb, t: t, cam: cam, field: function () { return F.field(20 + cam * 0.6, S.css(wall), S.css(S.mix(wall, [255, 255, 255], 0.4)), t * (loud ? 1.6 : 0.8)); }});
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
