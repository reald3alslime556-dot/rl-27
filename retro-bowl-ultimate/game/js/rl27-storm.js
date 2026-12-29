/*
 * RL 27: beat a team you had no business beating at home and the students come
 * over the wall. Plays at the final whistle of a college or high school game,
 * for whichever side is at home (so it can happen to you on the road). Who
 * counts: rl27-storm-core.js. Never in the NFL or on neutral ground.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, S = root.RL27Stage, K = root.RL27StormCore, doc = root.document, ID = 'rl27Storm'; if (!R || !S || !K || !R.matchEnd || root.RL27Storm) return;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 field storming after upsets', default: true, online: 'off'});
  var api = root.RL27Storm = {enabled: true, check: check, play: play}, num = S.num;
  function get(t, k) { try { return root.ds_map_find_value(t, k); } catch (_) { return null; } }
  function school(uid) { try { return root.RBC27HighSchools && root.RBC27HighSchools.fieldTeam(uid) || null; } catch (_) { return null; } }
  function team(t) { var uid = num(get(t, 'uid'), -1), h = uid >= 1000000 ? school(uid) : null, Q = root.RL27SeasonCore, top = root.RL27Top300 || []; return {uid: uid, hs: !!h, name: h ? h.name : String(get(t, 'name') || ''), rank: h || !root.rb_crowd_rank ? 0 : num(root.rb_crowd_rank(t)), power: h ? Q && Q.strength ? num(Q.strength(top, h)) : 0 : num(get(t, 'rb_nil_prestige')), colors: h ? [h.primary, h.secondary] : null}; }
  function check(c) {
    var m = R.master(), G = root.RL27GameDay && root.RL27GameDay.day, a, b, why, us, them; if (!api.enabled || !R.on(ID) || R.online() || !c || !c.gmlteam || !c.gmlteam_score || !m || m.gmlgamepractice || root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active() || root.RL27OT7 && root.RL27OT7.run || root.RL27Commentary && root.RL27Commentary.practice && root.RL27Commentary.practice(c)) return null;
    if (G && G.c === c && G.neutral) return null; a = team(c.gmlteam[1]); b = team(c.gmlteam[0]); if (a.uid < 0 || a.uid >= 900000 && a.uid < 1000000) return null; us = num(c.gmlteam_score[1]); them = num(c.gmlteam_score[0]); why = K.upset(a, b, us, them, a.hs); if (!why) return null;
    return {home: a, away: b, us: us, them: them, why: why, mine: num(c.gmlhuman_team) === 1 ? 'home' : 'away', theme: G && G.c === c && G.theme ? G.theme.kind : ''};
  }
  // ---- Little people in street clothes: 8 x 15, two running steps, arms up and arms down ---------------------------
  var SKIN = ['#8a5a3c', '#e0ac84', '#5b3a28', '#c98d63'], HAIR = ['#1c1512', '#4a2f1b', '#c79a4b', '#111116', '#7a3b22'], JEANS = ['#2c3f66', '#1d2540', '#39424f', '#8a7a5c'];
  function fan(shirt, trim, i) { // a strip: run 1, run 2, run 3, run 4, up, down
    var k = doc.createElement('canvas'), g, sk = SKIN[i % 4], ha = HAIR[i * 3 % 5], je = JEANS[i * 7 % 4], bare = i % 23 === 7, girl = i % 5 === 2; k.width = 72; k.height = 18; g = k.getContext('2d'); function b(c, x, y, w, h) { g.fillStyle = c; g.fillRect(x, y, w, h); }
    [[-2, 2, 0], [0, 1, 1], [2, -2, 0], [1, 0, 1], null, null].forEach(function (leg, f) {
      g.save(); g.translate(f * 12 + 6, 17 - (leg && leg[2] ? 1 : 0)); if (leg) { b(je, -1 + leg[0], -4, 2, 4); b(je, 0 + leg[1], -4, 2, 3); b('#e9e9ee', -1 + leg[0], -1, 2, 1); } else { b(je, -2, -4, 2, 4); b(je, 1, -4, 2, 4); }
      b(bare ? sk : shirt, -2, -9, 5, 5); if (bare) b(trim, -1, -8, 3, 2); else if (i % 4 === 1) b(trim, -1, -7, 3, 1); b(sk, -2, -13, 5, 4); b(ha, -2, -14, 5, 2); if (girl) b(ha, -3, -13, 1, 5); if (i % 11 === 4) { b(trim, -3, -14, 7, 2); }
      if (f === 4) { b(sk, -4, -15, 1, 6); b(sk, 4, -15, 1, 6); if (i % 9 === 3) b('#cfe6ff', 4, -17, 2, 2); } else if (f === 5) { b(sk, -3, -8, 1, 4); b(sk, 3, -8, 1, 4); } else { b(sk, leg[0] > 0 ? 3 : -4, -9, 2, 1); b(sk, leg[0] > 0 ? -4 : 3, -7, 2, 1); }
      g.restore();
    }); return k;
  }
  function post(g, x, y, turn) { g.save(); g.translate(x, y); g.rotate(turn); [['#8d7a12', 1], ['#ffd92e', 0]].forEach(function (l) { g.fillStyle = l[0]; g.fillRect(-2 + l[1], -30 + l[1], 3, 30); g.fillRect(-24 + l[1], -32 + l[1], 48, 3); g.fillRect(-24 + l[1], -66 + l[1], 2, 35); g.fillRect(22 + l[1], -66 + l[1], 2, 35); }); g.restore(); }
  function play(o) {
    if (S.active) return false; var stop = null, cheerleader = function (kits) {
      var W = S.W, H, kit = kits && kits[o.home.uid], hs = o.home.colors, one = hs ? '#' + String(hs[0]).replace('#', '') : kit ? kit.shirt : '#24407a', two = hs ? '#' + String(hs[1]).replace('#', '') : kit ? kit.helmet : '#ffffff', suit = {shirt: one, helmet: two, pants: kit ? kit.pants : '#f4f4f4'}, tone = S.floor(one, two);
      var wear = o.theme === 'whiteout' ? ['#f6f7fa'] : o.theme === 'blackout' ? ['#17171c'] : o.theme === 'pinkout' ? ['#ff6fae'] : [one, one, one, '#f2f2f4', two], rnd = Math.random, art = [], i, wall, says = K.lines(o.why, o.home, o.away, o.mine), crest = S.crest(o.home.uid), cx = Math.round(W * 0.46), cy, gx = W - 62, gy, seats = [], men = [];
      for (i = 0; i < 46; i++) art.push(fan(wear[i % wear.length], wear.length > 1 && wear[i % wear.length] !== two ? two : one, i));
      function lay() { // once the screen is up and its height is known
      H = S.H; wall = Math.round(H * 0.4); cy = Math.round((wall + H) / 2) + 8; gy = wall + 46; seats = K.spots(W, wall + 20, H + 3, 330, rnd, function (x, y) { return Math.abs(x - cx) < 15 && Math.abs(y - cy) < 11 || Math.abs(x - gx) < 7 && Math.abs(y - gy) < 5; }).map(function (q, n) {
        var sx = Math.max(6, Math.min(W - 6, q.x + (rnd() - 0.5) * 90)), far = Math.hypot(q.x - sx, q.y - wall), at = 700 + Math.pow(rnd(), 0.8) * 4300; return {x: q.x, y: q.y, sx: sx, at: at, go: 420 + far / (0.075 + rnd() * 0.035), art: art[n % art.length], beat: 300 + rnd() * 170, off: rnd() * 900, hop: 3 + rnd() * 4};
      });
      men = []; for (i = 0; i < 9; i++) men.push({x: cx + (i - 4) * 26, y: cy + (i % 3 - 1) * 15 + 3, i: i});
      men.forEach(function (p) { seats = seats.filter(function (q) { return Math.abs(q.x - p.x) > 11 || Math.abs(q.y - p.y) > 6; }); });
      }
      var ok = S.open({label: 'Fans storm the field', done: function () { if (stop) stop(); if (root.RL27Band) root.RL27Band.stop(); if (o.done) o.done(); }, scenes: [{hold: 2600, auto: 15500, enter: function () { lay(); stop = root.RL27Pop ? root.RL27Pop.storm() : null; S.confetti([one, two, '#ffffff'], 70); root.setTimeout(function () { if (stop && root.RL27Band && sound()) root.RL27Band.play(o.home.uid, null, 0.42); }, 3200); }, draw: function (t) {
        if (S.H !== H) lay(); var g = S.g, k, all = [], q, x, y, f, n, fell = S.span(t, 5600, 1500), tip = fell * fell * 1.5 + (fell >= 1 ? Math.sin(Math.min(1, S.span(t, 7100, 500)) * Math.PI) * -0.08 : 0), sway = fell ? 0 : Math.sin(t / 130) * 0.05 * S.span(t, 4300, 1300), away = S.smooth(S.span(t, 8200, 6000));
        g.save(); g.translate(0, wall - (H - 62)); S.stadium(tone, t); g.restore();
        for (n = 0; n < 13; n++) { g.fillStyle = n % 2 ? '#2c6b35' : '#327a3c'; g.fillRect(n * 40 - 20, wall, 40.5, H - wall); } g.fillStyle = 'rgba(255,255,255,.5)'; for (n = 0; n < 13; n++) { g.fillRect(n * 40 - 20, wall + 8, 1, H); } g.fillRect(0, wall + 8, W, 1.5); g.save(); g.globalAlpha = 0.6; S.badge(crest.img, cx, cy + 4, 62); g.restore();
        g.fillStyle = S.css(S.mix(tone, [0, 0, 0], 0.45)); g.fillRect(0, wall - 7, W, 9); g.fillStyle = S.css(S.mix(tone, [255, 255, 255], 0.25)); g.fillRect(0, wall - 7, W, 1.5);
        seats.forEach(function (p) {
          var a = t - p.at; if (a < 0) { if (a > -500) { all.push({y: wall - 7, p: p, x: p.sx, z: 8, f: 4}); } return; }
          if (a < 380) { k = a / 380; all.push({y: wall + 6, p: p, x: p.sx, z: (1 - k) * 13 + Math.sin(k * Math.PI) * 8, f: 4}); return; }
          k = S.clamp((a - 380) / p.go, 0, 1); var e = k < 1 ? 1 - Math.pow(1 - k, 1.5) : 1; x = p.sx + (p.x - p.sx) * e; y = wall + 6 + (p.y - wall - 6) * e;
          if (k < 1) all.push({y: y, p: p, x: x, z: 0, f: Math.floor((a + p.off) / 75) % 4, flip: p.x < p.sx}); else { n = ((t + p.off) % p.beat) / p.beat; all.push({y: y, p: p, x: x, z: Math.sin(n * Math.PI) * p.hop, f: (t + p.off) % (p.beat * 6) < p.beat * 5 ? 4 : 5}); }
        });
        men.forEach(function (p) { var into = S.out(S.span(t, 0, 1300)); all.push({y: p.y, man: p, x: p.x + (1 - into) * (p.i % 2 ? 1 : -1) * 190}); });
        if (away <= 0) all.push({y: gy, post: 1}); all.sort(function (u, v) { return u.y - v.y; });
        g.imageSmoothingEnabled = false; all.forEach(function (d) {
          if (d.post) { post(g, gx, gy, sway - tip); return; }
          if (d.man) { q = d.man; k = q.i === 4 ? S.smooth(S.span(t, 4600, 900)) * 25 : Math.abs(Math.sin(t / 190 + q.i)) * 4; S.man(S.cheer(t, q.i), Object.assign({skin: SKIN[q.i % 3]}, suit), q.i === 4 ? 1.7 : 1.2, d.x, d.y - k); return; }
          if (!d.z) { g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(Math.round(d.x) - 3, Math.round(d.y), 7, 1); } g.save(); g.translate(Math.round(d.x), Math.round(d.y - d.z)); if (d.flip) g.scale(-1, 1); g.drawImage(d.p.art, d.f * 12, 0, 12, 18, -6, -17, 12, 18); g.restore();
        });
        if (away > 0) { x = gx - 24 - away * 330; y = gy - 14 + Math.sin(t / 210) * 2; post(g, x + 46, y, -1.5 + Math.sin(t / 260) * 0.03); } // off it goes, over everybody's heads
        for (n = 0; n < 7; n++) { q = (t / 90 + n * 37) % 100; if (q < 1.4) { g.fillStyle = 'rgba(255,255,255,.95)'; x = (n * 131 + Math.floor(t / 9000 * 100) * 53) % W; y = wall - 46 + (n * 29 + Math.floor(t / 900) * 17) % 36; g.fillRect(x - 2, y, 5, 1); g.fillRect(x, y - 2, 1, 5); } }
        g.imageSmoothingEnabled = true; k = S.out(S.span(t, 900, 500)); if (k > 0) { g.fillStyle = 'rgba(7,6,13,.8)'; g.fillRect(0, 10 - (1 - k) * 70, W, 44); S.fade(S.span(t, 1100, 400), function () { S.word(says.big, 206, 22, 15, '#ffe08a', 'center', 376); S.word(says.small, 206, 38, 8, '#fff', 'center', 380); S.word(o.home.name.toUpperCase() + ' ' + o.us + '     ' + o.away.name.toUpperCase() + ' ' + o.them, 206, 48, 7, '#cfd8ff', 'center', 380); }); }
      }}]}); if (!ok && o.done) o.done();
    };
    if (o.home.colors) cheerleader(null); else S.kits().then(cheerleader, function () { cheerleader(null); }); return true;
  }
  function sound() { try { return num(root.ds_map_find_value(R.master().gmlmap_options, 'op_soundfx')) > 0; } catch (_) { return false; } }
  function talk(o) { // the students will not shut up about it
    var C = root.RBC27Career, F = root.RL27Fans, m = R.master(), s; try { if (!C || !F || root.global.rbCareerHS || root.global.gmlexhibition || !C.playerSeason(m)) return; s = C.state(m); if (!s || !s.journey) return; F.add(s, [{kind: 'crowd', mood: 'win', who: '@' + o.home.name.replace(/[^A-Za-z0-9]/g, '') + 'Students', tag: '', text: 'WE STORMED THE FIELD. ' + K.who(o.away) + ' WENT DOWN. Does anybody know what to do with a goalpost?'}]); C.save(s, m); } catch (e) { console.warn('[RL27] storm post', e); }
  }
  R.matchEnd.listen('rl27/storm', {before: function () { try { return check(R.controller()); } catch (e) { console.warn('[RL27] storm', e); return null; } }, after: function (ctx, o) { if (!o) return; api.last = o; root.setTimeout(function () { try { play(o); } catch (e) { console.warn('[RL27] storm', e); } }, 250); talk(o); }});
})(typeof window !== 'undefined' ? window : globalThis);
