/*
 * RL 27 rivalry week: a pregame show before you play your rival, with the
 * series record since your save began and the trophy the winner keeps until
 * next year. After the game the trophy changes hands (or does not).
 *
 * A rivalry is a named matchup from the game's own list (Iron Bowl, The Game)
 * or the school set as your rival. College only, coach or player. The record
 * is kept with the save (rl27_series on the league's first team map):
 *   {"71:76": {71: wins, 76: wins, y: last year, s: "24-17", h: who holds it}}
 * Console: RL27Rivalry.play(info) with RL27Rivalry.next(RBC27.master())
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, R = root.RBC27, KEY = 'rl27_series';
  if (!S || !R || !R.week || root.RL27Rivalry) return;
  var api = root.RL27Rivalry = {enabled: true, next: next, play: intro, after: after, settle: settle, key: key, tally: tally}, num = S.num;
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function exists(t) { return !!(t && t !== -4 && root.ds_exists(t, 1)); }
  function key(a, b) { return Math.min(a, b) + ':' + Math.max(a, b); }
  // One more result. row is changed and returned.
  function tally(row, me, foe, us, them, year, week) {
    row = row || {}; if (row.d === year + '.' + week) return null; row.d = year + '.' + week; row.was = row.h == null ? null : row.h; row.y = year; row.s = Math.max(us, them) + '-' + Math.min(us, them);
    if (us !== them) { var w = us > them ? me : foe; row[w] = num(row[w]) + 1; row.h = w; row.w = w; } else { row.t = num(row.t) + 1; row.w = null; } return row;
  }
  function team(m, uid) { var t = root.gml_Script_s_get_team_by_id(m, m, uid); return exists(t) ? t : null; }
  function info(m, week) {
    var hs = root.RBC27HighSchools; if (!m || !m.gmlteamlist || !m.gmlco_mode && !m.gmlqb_mode || root.global.gmlexhibition || hs && hs.active && hs.active() || R.online()) return null;
    try { if (root.RBC27ProLeague && root.RBC27Career.playerSeason(m) && root.RBC27ProLeague.careerStatus(m)) return null; } catch (_) {}
    var f = root.gml_Script_s_get_human_fixture_by_week(m, m, week); if (!exists(f)) return null;
    var me = num(m.gmlmyteam_id), home = num(get(f, 'home_team'), -1), away = num(get(f, 'away_team'), -1), foe = home === me ? away : home, a = team(m, me), b = foe >= 0 && team(m, foe); if (!a || !b) return null;
    var name = root.RBC27Rivalries && root.RBC27Rivalries.name(me, foe) || ''; if (!name && num(get(a, 'rival'), -3) !== foe && num(get(b, 'rival'), -3) !== me) return null;
    var own = root.RL27Cups && root.RL27Cups.cup(me, foe);
    return {me: me, foe: foe, name: String(name || 'RIVALRY WEEK').toUpperCase(), cup: own ? own.name : name ? /TROPHY|BELL|AXE|JUG|BUCKET|SPITTOON|CUP|BOOT|SKILLET|HAT|WHEEL|MEGAPHONE|SHILLELAGH|GOLD|RIFLE|CAN|STEIN|HORSESHOE|SADDLE|LAMP|CANNON/.test(name.toUpperCase()) ? name.toUpperCase() : 'THE ' + name.toUpperCase().replace(/^THE /, '') + ' TROPHY' : 'THE RIVALRY TROPHY', pic: own ? own.file : '',
      mine: String(get(a, 'name')), theirs: String(get(b, 'name')), at: home !== me, rec: [num(get(a, 'wins')) + '-' + num(get(a, 'losses')), num(get(b, 'wins')) + '-' + num(get(b, 'losses'))], f: f, year: num(m.gmlyear, 1), week: week};
  }
  function next(m) { return info(m, num(m.gmlweek)); }
  function settle(m, week) {
    var i = info(m, week); if (!i) return null; var a = num(get(i.f, 'home_score'), -1), b = num(get(i.f, 'away_score'), -1), r = String(get(i.f, 'human_win')); if (r !== 'win' && r !== 'loss' && r !== 'tie' || a < 0 || b < 0) return null;
    var all = S.note(m, KEY), k = key(i.me, i.foe), row = tally(all[k], i.me, i.foe, i.at ? b : a, i.at ? a : b, i.year, week); if (!row) return null;
    all[k] = row; all.show = {k: k, me: i.me, foe: i.foe, mine: i.mine, theirs: i.theirs, name: i.name, cup: i.cup, pic: i.pic, us: i.at ? b : a, them: i.at ? a : b}; S.note(m, KEY, all); return row;
  }
  R.week.listen('rl27/rivalry', {before: function (ctx) { settle(ctx.master, num(ctx.week != null ? ctx.week : ctx.master.gmlweek)); }});
  if (R.matchEnd) R.matchEnd.listen('rl27/rivalry', {after: function () { var m = R.master(); if (m) settle(m, num(m.gmlweek)); }});
  S.wait('rivalry', function (m) {
    if (!api.enabled) return false; var all = S.note(m, KEY), s = all.show;
    if (s) { delete all.show; S.note(m, KEY, all); if (num(m.gmlmyteam_id) === s.me) return after(s, all[s.k]); }
    var i = next(m); if (!i || String(get(i.f, 'human_win')) !== 'unplayed' && num(get(i.f, 'home_score'), -1) >= 0 || all.seen === i.year + '.' + i.week) return false;
    all.seen = i.year + '.' + i.week; S.note(m, KEY, all); return intro(i, all[key(i.me, i.foe)]);
  });

  // ---- Drawing ---------------------------------------------------------------------------------------------
  function colors(kits, uid, d) { var k = kits[uid]; return S.floor(k ? k.shirt : d, k ? k.helmet : '#ffffff'); }
  function sides(t, a, b, ca, cb) { // the screen cut in two, both teams slamming in
    var g = S.g, H = S.H, W = S.W, k = S.out(S.span(t, 0, 420)), q = S.out(S.span(t, 420, 420)), lean = 46; g.fillStyle = '#07060d'; g.fillRect(0, 0, W, H);
    [[ca, k, 0], [cb, q, 1]].forEach(function (z) { g.save(); g.translate((z[2] ? 1 : -1) * (1 - z[1]) * W * 0.6, 0); g.beginPath(); if (z[2]) { g.moveTo(W / 2 + lean / 2, 0); g.lineTo(W, 0); g.lineTo(W, H); g.lineTo(W / 2 - lean / 2, H); } else { g.moveTo(0, 0); g.lineTo(W / 2 + lean / 2, 0); g.lineTo(W / 2 - lean / 2, H); g.lineTo(0, H); } g.closePath(); g.clip();
      var f = g.createLinearGradient(0, 0, 0, H); f.addColorStop(0, S.css(S.mix(z[0], [255, 255, 255], 0.12))); f.addColorStop(1, S.css(S.mix(z[0], [0, 0, 0], 0.6))); g.fillStyle = f; g.fillRect(0, 0, W, H); g.fillStyle = 'rgba(255,255,255,.05)'; for (var x = -H; x < W + H; x += 30) { g.beginPath(); g.moveTo(x + t * 0.01, 0); g.lineTo(x + 11 + t * 0.01, 0); g.lineTo(x - 80 + 11 + t * 0.01, H); g.lineTo(x - 80 + t * 0.01, H); g.fill(); }
      S.badge((z[2] ? b : a).img, z[2] ? W * 0.76 : W * 0.24, H * 0.47, 92 * (z[2] ? S.pop(S.span(t, 520, 420)) : S.pop(S.span(t, 100, 420)))); g.restore(); });
    g.save(); g.globalAlpha = q; g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 + lean / 2, 0); g.lineTo(W / 2 - lean / 2, H); g.stroke(); g.restore();
  }
  function intro(i, row) {
    if (!i) return false; var a = S.crest(i.me), b = S.crest(i.foe), W = S.W, ca, cb, mine = num(row && row[i.me]), theirs = num(row && row[i.foe]);
    S.kits().then(function (kits) {
      ca = colors(kits, i.me, '#24407a'); cb = colors(kits, i.foe, '#8a1f2b');
      S.open({label: 'Rivalry week', scenes: [
        {hold: 1100, sound: 'slam', draw: function (t) { var H = S.H; sides(t, a, b, ca, cb); S.fade(S.span(t, 900, 350), function () { var g = S.g; g.fillStyle = 'rgba(0,0,0,.62)'; g.fillRect(0, 12, W, 34); S.word(i.name, W / 2, 30, 20, '#ffe08a', 'center', 346); S.word(i.mine.toUpperCase(), W * 0.24, H - 32, 13, '#fff', 'center', 200); S.word(i.theirs.toUpperCase(), W * 0.76, H - 32, 13, '#fff', 'center', 200); S.word(i.rec[0], W * 0.24, H - 16, 9, '#ffe9b0', 'center'); S.word(i.rec[1], W * 0.76, H - 16, 9, '#ffe9b0', 'center'); S.word(i.at ? 'AT' : 'VS', W / 2, H * 0.52, 18, '#fff', 'center'); }); }},
        {hold: 700, sound: 'card', draw: function (t) {
          var f = S.H - 46, top = Math.max(20, S.H * 0.1), k = S.out(S.span(t, 0, 600)); S.hall('#4a3a20', 1.4, [W / 2]); S.prize({kind: 'rivalry', name: i.cup, pic: i.pic}, W / 2, f + 8, Math.min(104, f - 56) * k); S.crowd();
          S.fade(k, function () { S.word(i.cup, W / 2, top, 14, '#ffe08a', 'center', 350); });
          S.fade(S.span(t, 350, 400), function () { [[96, a, i.mine, mine, ca], [384, b, i.theirs, theirs, cb]].forEach(function (z) { S.badge(z[1].img, z[0], top + 50, 58); S.word(z[3], z[0], top + 100, 32, '#fff', 'center'); S.word(z[3] === 1 ? 'WIN' : 'WINS', z[0], top + 122, 8, '#cbbfdf', 'center'); }); });
          S.fade(S.span(t, 700, 400), function () { S.word(!row ? 'FIRST MEETING SINCE YOU ARRIVED' : row.h == null ? 'NOBODY HOLDS IT YET' : row.h === i.me ? 'YOU HOLD IT. KEEP IT HOME.' : i.theirs.toUpperCase() + ' HAS IT. GO TAKE IT BACK.', W / 2, top + 18, 9, row && row.h === i.me ? '#74e5bd' : '#fff', 'center', 232); if (row) S.word('LAST TIME: ' + (row.w == null ? 'TIED ' : row.w === i.me ? 'YOU WON ' : 'THEY WON ') + row.s, 384, top + 140, 7, '#cbbfdf', 'center', 170); });
        }}
      ]});
    }); return true;
  }
  // Off the field with it: the man in front has the trophy over his head and everybody runs after him.
  function sprint(t, i, up) { var f = Math.floor((t + i * 97) / 480 * 12) % 12, a = Math.sin(f / 12 * Math.PI * 2), b = -a; return {k: 'sprint' + (up ? 'u' : '') + f, p: {h: [2, -14], s: [1, -11], p: [0, -7], a: up ? [-1, -14, 0, -18] : [-1 + a * 3, -9, 1 + a * 5, -8], ab: up ? [3, -14, 4, -18] : [2 + b * 3, -9, 4 + b * 5, -8], l: [a * 3, -4, a * 5 - 1, -1 - Math.max(0, b) * 3], lb: [b * 3, -4, b * 5 - 1, -1 - Math.max(0, a) * 3], y: -Math.abs(a), x: 0}}; }
  function carry(s, kit, color) {
    return {hold: 500, auto: 3300, sound: 'win', draw: function (t) {
      var W = S.W, base = S.H - 20, u = t / 3300, lead = -60 + u * (W + 330), i, x, y; S.stadium(color, t); S.g.fillStyle = '#3f8f3a'; S.g.fillRect(0, S.H - 46, W, 46); S.g.fillStyle = 'rgba(255,255,255,.75)'; for (i = 0; i < 9; i++) S.g.fillRect(((i * 70 - t * 0.02) % (W + 70) + W + 70) % (W + 70) - 20, S.H - 46, 2, 46);
      for (i = 8; i >= 1; i--) { x = lead - 34 - i * 27; y = base - (i % 3) * 9 + 6; S.man(sprint(t, i), {shirt: kit.shirt, helmet: kit.helmet, pants: kit.pants, skin: ['#8a5a3c', '#e0ac84', '#5b3a28'][i % 3]}, 1.7, x, y); }
      S.prize({kind: 'rivalry', name: s.cup, pic: s.pic}, lead + 4, base - 31 - Math.abs(Math.sin(t / 480 * Math.PI * 2)) * 2, 44); S.man(sprint(t, 0, true), {shirt: kit.shirt, helmet: kit.helmet, pants: kit.pants, skin: '#8a5a3c'}, 1.8, lead, base);
    }};
  }
  function after(s, row) {
    if (!row) return false; var won = s.us > s.them, tie = s.us === s.them, a = S.crest(s.me), b = S.crest(s.foe), W = S.W; if (tie) return false;
    S.kits().then(function (kits) {
      var ca = colors(kits, s.me, '#24407a'), cb = colors(kits, s.foe, '#8a1f2b'), kit = kits[won ? s.me : s.foe] || {shirt: S.css(won ? ca : cb), helmet: '#ffffff', pants: '#ffffff'}, line = won ? row.was === s.me ? 'THE TROPHY STAYS HOME' : row.was == null ? 'THE TROPHY IS YOURS' : 'THE TROPHY COMES HOME' : row.was === s.me ? 'THEY TAKE THE TROPHY' : 'THEY KEEP THE TROPHY';
      S.open({label: 'Rivalry trophy', scenes: [carry(s, kit, won ? ca : cb), {hold: 1200, sound: won ? 'win' : 'low', enter: function () { if (won) S.confetti([kit.shirt, kit.helmet, '#ffe08a'], 100); }, draw: function (t) {
        var i, base = S.H - 14, top = Math.max(18, S.H * 0.08), run = S.out(S.span(t, 0, 1100)); S.stadium(won ? ca : cb, t); S.badge((won ? a : b).img, W / 2, S.H - 100, 120, 0.22);
        for (i = 0; i < 7; i++) if (i !== 3) S.man(S.cheer(t, i), {shirt: kit.shirt, helmet: kit.helmet, pants: kit.pants, skin: ['#8a5a3c', '#e0ac84', '#5b3a28'][i % 3]}, 1.6, 90 + i * 50 + (1 - run) * (won ? -300 : 300), base - (i % 2 ? 0 : 12)); S.prize({kind: 'rivalry', name: s.cup, pic: s.pic}, W / 2 + (1 - run) * (won ? -300 : 300), base + 2 - Math.abs(Math.sin(t / 260)) * 5, 60);
        S.fade(S.span(t, 250, 400), function () { S.word(line, W / 2, top, 20, won ? '#ffe08a' : '#ffb0a0', 'center', 350); S.word(s.cup, W / 2, top + 19, 9, '#fff', 'center', 380); S.word(s.mine.toUpperCase() + ' ' + s.us + '     ' + s.theirs.toUpperCase() + ' ' + s.them, W / 2, top + 35, 10, '#fff', 'center', 400); S.word('SERIES SINCE YOU ARRIVED     ' + num(row[s.me]) + ' - ' + num(row[s.foe]), W / 2, top + 50, 8, '#cfd8ff', 'center', 380); });
      }}]});
    }); return true;
  }
})(typeof window !== 'undefined' ? window : globalThis);
