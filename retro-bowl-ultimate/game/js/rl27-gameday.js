/*
 * RL 27 game day: theme crowds, live mascots, cannons, flag runs, and the
 * chain, belt or crown a defender wears after a takeaway.
 *
 * Before the kick and between plays it all stays on the far sideline (y 112-128).
 * After a touchdown the run comes down the half of the field the scorer is not in.
 * Off in practice, spring games, the NFL, OT7 and all-star games.
 * The crowd's clothes are drawn by dynamic-crowd.js ('crowd.theme' modifier); the
 * extra noise goes through stadium-pulse.js. Your page: MY STORY > GAME DAY.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, K = root.RL27GameDayCore, H = root.RBC27Journey, doc = root.document, ID = 'rl27GameDay'; if (!R || !D || !K || !root.JSON_game || root.RL27GameDay) return;
  R.feature({id: ID, area: 'gameday', name: 'RL 27 theme games and school traditions', default: true, online: 'off'});
  var pics = {}, colors = {}, api = root.RL27GameDay = {enabled: true, theme: function () { return day && day.theme; }, loud: loud, get day() { return day; }, next: upcoming, force: null, art: art, crew: crew, pics: pics}, day = null, tick = 0;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function get(o, k) { try { return root.ds_map_find_value(o, k); } catch (_) { return null; } }
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function hs() { var h = root.global && root.global.rbCareerHS; return h && h.stage === 'game' ? h : null; }
  function career() { try { return !!root.RBC27CareerMatchday.position(); } catch (_) { return false; } }
  function quiet(m) { var S = root.RBC27CareerStart; return !api.enabled || !R.on(ID) || R.online() || !m || m.gmlgamepractice || S && S.practice && S.practice() || root.RBC27FranchiseMatch && root.RBC27FranchiseMatch.active() || root.RL27OT7 && root.RL27OT7.run || root.RL27Commentary && root.RL27Commentary.practice && root.RL27Commentary.practice(R.controller()); }
  function rivals(a, b, x, y) { try { if (root.RBC27Rivalries && root.RBC27Rivalries.name(a, b)) return true; } catch (_) {} return num(get(x, 'rival'), -3) === b || num(get(y, 'rival'), -3) === a; }
  function school(uid) { // on the field, or from your schedule
    var h = root.global && root.global.rbCareerHS, t = null; try { t = root.RBC27HighSchools && root.RBC27HighSchools.fieldTeam(uid) || null; } catch (_) {} if (t || !h) return t;
    return [h.school].concat(h.schedule || []).filter(function (q) { return q && num(q.uid) === uid; })[0] || null;
  }
  function plan(home, away, year, week, x, y) { // one game's theme
    var s = home >= 1000000 ? school(home) : null, kinds = []; if (home >= 1000000 && !s) return null; if (!s) try { kinds = root.RBC27CrowdThemes.options(home).filter(function (k) { return k !== 'default'; }); } catch (_) {}
    var t = K.theme({home: home, away: away, year: year, week: week, rival: rivals(home, away, x, y), hs: !!s, kinds: kinds}); if (t && s) t.paint = K.paint(t.kind, s.primary, s.secondary); return t;
  }
  function when(m) { var h = hs(); return h ? [2000 + num(h.year), num(h.week)] : [num(m.gmlyear), num(m.gmlweek)]; }

  // ---- The crowd ------------------------------------------------------------------------------------
  R.modifiers('crowd.theme').add(ID, function (now, ctx) {
    try {
      var c = ctx.c, m = ctx.m, home = num(get(c.gmlteam[1], 'uid'), -1), away = num(get(c.gmlteam[0], 'uid'), -1), t = null, w; if (quiet(m) || !now) return now;
      var d = open(c, m, home, away), auto = career() || !root.global.gmlexhibition && num(m.gmlmyteam_id, -1) === away; d.neutral = now.mode === 'split'; if (d.neutral) return now;
      if (now.mode !== 'standard') { try { w = root.RBC27CrowdThemes.selected(); } catch (_) {} d.theme = K.NAME[w] ? {kind: w, name: K.NAME[w], loud: 1} : null; return now; } // a coach picked it before the game
      w = when(m); if (api.force) t = {kind: api.force, name: K.NAME[api.force], loud: 1, paint: K.paint(api.force, '24407a', 'ffffff')}; else if (auto) t = plan(home, away, w[0], w[1], c.gmlteam[1], c.gmlteam[0]); d.theme = t; if (!t) return now;
      if (!t.paint) t.paint = college(home, t.kind); return t.paint || now;
    } catch (e) { console.warn('[RL27] theme game', e); return now; }
  });
  function college(uid, kind) { try { var o = root.RBC27CrowdThemes.paint(uid, kind); return o || K.paint(kind, 'ffffff', '000000'); } catch (_) { return null; } }
  function loud(c) { return day && day.c === c && day.theme && !day.neutral ? day.theme.loud : 0; }
  function open(c, m, home, away) { if (day && day.c === c) return day; day = {c: c, home: home, away: away, theme: null, neutral: false, acts: [], puffs: [], score: null, custom: K.custom(home), wore: null}; art(home); return day; }

  // ---- Pictures ---------------------------------------------------------------------------------------
  function tint(uid) { // [shirt, helmet, pants]
    if (colors[uid]) return colors[uid]; var s = uid >= 1000000 && school(uid), p; if (s) return colors[uid] = ['#' + String(s.primary).replace('#', ''), '#' + String(s.secondary).replace('#', ''), '#f4f4f4'];
    p = root.rb_hud_lookup_primary_rgb && root.rb_hud_lookup_primary_rgb[uid]; p = p == null ? '#24407a' : typeof p === 'number' ? '#' + ('000000' + p.toString(16)).slice(-6) : '#' + String(p).replace('#', ''); if (root.RL27Stage && root.RL27Stage.kits) root.RL27Stage.kits().then(function (k) { if (k[uid]) colors[uid] = [k[uid].shirt, k[uid].helmet, k[uid].pants]; }).catch(function () {}); return [p, '#ffffff', '#f4f4f4'];
  }
  function sheet(key, w, h, n, ox, oy, fn) { if (pics[key] != null) return pics[key]; var k = doc.createElement('canvas'), g; k.width = w * n; k.height = h; g = k.getContext('2d'); for (var i = 0; i < n; i++) { g.save(); g.beginPath(); g.rect(i * w, 0, w, h); g.clip(); g.translate(i * w + ox, oy); fn(g, i, n); g.restore(); } return pics[key] = root.sprite_add(k.toDataURL('image/png'), n, false, false, ox, oy); }
  function box(g, c, x, y, w, h) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function beast(g, b, f, o) { // f 0..1 through a stride; o: still, coat, rider
    var s = o.still ? 0 : Math.sin(f * Math.PI * 2), c = o.still ? 0 : Math.cos(f * Math.PI * 2), bob = o.still ? (f > 0.5 ? 1 : 0) : Math.round(Math.abs(s) * 1.6), L = b.l, top = -b.leg - b.h + (o.still ? 0 : 1) - bob, x0 = -Math.floor(L / 2), front = x0 + L, swing = Math.min(5, b.leg * 0.55);
    [[x0 + 2, -s, 1], [front - 4, s, 1], [x0 + 1, c, 0], [front - 3, -c, 0]].forEach(function (q) { var lift = o.still ? 0 : Math.max(0, q[1]) * 2, dx = q[1] * swing, y; for (y = 0; y < b.leg; y++) box(g, q[2] ? b.dark : b.body, q[0] + dx * y / b.leg, -b.leg + y - bob * (1 - y / b.leg) - lift * y / b.leg, 2, 1); });
    if (b.tail) box(g, b.tail, x0 - 2, top + 1 + (o.still ? 0 : s), 2, Math.max(3, b.h * 0.8)); box(g, b.body, x0, top, L, b.h); box(g, b.dark, x0 + 1, top + b.h - 2, L - 2, 2); if (b.hump) { box(g, b.body, front - 12, top - 3, 10, 4); box(g, b.mane, front - 10, top - b.hump, 8, 3); } if (b.patch) { box(g, b.patch, x0 + 4, top + 1, 5, 3); box(g, b.patch, front - 6, top + 2, 3, 3); }
    var nk = b.neck || 0, hx = front - 2 + nk * 0.5, hy = top - nk + (b.drop || 0), i; for (i = 0; i < nk; i++) box(g, b.body, front - 4 + i * 0.5, top - i, 4, 2); if (b.mane && nk) for (i = 0; i < nk + 1; i++) box(g, b.mane, front - 6 + i * 0.5, top - i, 2, 2);
    box(g, b.body, hx, hy, b.head[0], b.head[1]); box(g, b.dark, hx + b.head[0] - 2, hy + b.head[1] - 2, 2, 2); box(g, '#0a0a0c', hx + b.head[0] - 3, hy + 1, 1, 1); if (b.ear > 0) box(g, b.dark, hx, hy - b.ear, 2, b.ear); if (b.ear < 0) box(g, b.dark, hx, hy + 1, 2, -b.ear); if (b.beard) box(g, b.dark, hx + 2, hy + b.head[1], 2, 2); if (b.tusk) box(g, '#fff', hx + b.head[0] - 1, hy + b.head[1] - 2, 1, 1);
    if (b.horn === 'short') { box(g, '#e9e0c8', hx + 1, hy - 2, 1, 3); box(g, '#e9e0c8', hx + 4, hy - 2, 1, 3); } if (b.horn === 'long') { box(g, '#f1ead6', hx - 5, hy - 2, 14, 1); box(g, '#f1ead6', hx - 6, hy - 4, 1, 3); box(g, '#f1ead6', hx + 9, hy - 4, 1, 3); } if (b.horn === 'curl') { box(g, '#c8a45a', hx - 2, hy, 3, 4); box(g, '#8d6f33', hx - 1, hy + 1, 1, 2); } if (b.horn === 'back') { box(g, '#8d8470', hx - 2, hy - 3, 1, 3); box(g, '#8d8470', hx - 1, hy - 2, 2, 1); }
    if (o.coat) { box(g, o.coat, x0 + 2, top - 1, L - 5, b.h - 1); box(g, '#ffffff', x0 + 2, top + b.h - 3, L - 5, 1); }
    if (o.rider) { var rx = -1, ry = top; box(g, o.coat2 || '#fff', rx - 1, ry - 4, 5, 5); box(g, o.rider, rx - 1, ry - 10, 5, 7); box(g, '#d9a77c', rx, ry - 14, 4, 4); box(g, o.coat2 || '#fff', rx - 1, ry - 16, 6, 3); box(g, o.rider, rx + 3, ry - 8, 5, 2); box(g, o.rider, rx - 6 - Math.round(Math.abs(s) * 2), ry - 9 + Math.round(s), 6, 5); }
  }
  function person(kit, skin, pose, over) { // one of the game's own little men in real colors
    var C = root.RL27Celebrations, n = C.SIZE, k = doc.createElement('canvas'), g, im, map = {0xff0000: kit[1], 0x800000: kit[0], 0x0000ff: skin, 0x9e9e9e: '#c9ccd2', 0x8080ff: kit[0], 0x808080: kit[0], 0xff00ff: kit[2], 0x000080: kit[2], 0x00ff00: '#f4f4f4', 0xffff00: '#1b1b20'}; k.width = k.height = n; g = k.getContext('2d'); C.draw(pose).forEach(function (ink, i) { if (ink < 0) return; g.fillStyle = map[ink] || '#fff'; g.fillRect(i % n, Math.floor(i / n), 1, 1); }); if (over) over(g, 22 + (pose.x || 0), 37 + (pose.y || 0), pose); return k;
  }
  var GOLD = '#ffd23f', DEEP = '#b9801a';
  function wear(kind, color) { return function (g, x, y, q) { var h = q.h, s = q.s, i;
    if (kind === 'crown') { box(g, GOLD, x + h[0] - 3, y + h[1] - 6, 7, 3); [0, 3, 6].forEach(function (d) { box(g, GOLD, x + h[0] - 3 + d, y + h[1] - 8, 1, 2); }); box(g, color, x + h[0], y + h[1] - 5, 1, 1); return; }
    if (kind === 'belt') { box(g, '#2a1b12', x + s[0] - 5, y - 21, 11, 3); box(g, GOLD, x + s[0] - 3, y - 23, 7, 6); box(g, color, x + s[0] - 1, y - 21, 3, 2); box(g, DEEP, x + s[0] - 3, y - 18, 7, 1); return; }
    for (i = 0; i < 4; i++) { box(g, GOLD, x + s[0] - 3 + i * 0.4, y + s[1] - 1 + i * 1.3, 1, 1); box(g, GOLD, x + s[0] + 3 - i * 0.4, y + s[1] - 1 + i * 1.3, 1, 1); } box(g, GOLD, x + s[0] - 2, y + s[1] + 4, 5, 5); box(g, color, x + s[0] - 1, y + s[1] + 5, 3, 3); }; }
  function run(t) { var a = Math.sin(t * Math.PI * 2), b = -a; return {h: [2, -14], s: [1, -11], p: [0, -7], a: [-1 + a * 3, -9, 1 + a * 5, -8], ab: [2, -11, 3, -15], l: [a * 3, -4, a * 5 - 1, -1 - Math.max(0, -a) * 3], lb: [b * 3, -4, b * 5 - 1, -1 - Math.max(0, -b) * 3], y: -Math.abs(a), x: 0}; }
  var SKIN = ['#8a5a3c', '#e0ac84', '#5b3a28'];
  function art(uid) { // everything this stadium needs, before it is needed
    var t = K.custom(uid), k = tint(uid), b = t.b && K.BEAST[t.b];
    if (b) { sheet('b' + uid, 60, 44, 8, 26, 42, function (g, i, n) { beast(g, b, i / n, {coat: t.coat ? k[0] : '', rider: t.rider ? k[0] : '', coat2: k[1]}); }); sheet('s' + uid, 60, 44, 2, 26, 42, function (g, i) { beast(g, b, i ? 0.8 : 0.1, {still: 1, coat: t.coat ? k[0] : ''}); }); }
    if (t.b === 'wagon') sheet('b' + uid, 116, 50, 8, 58, 48, function (g, i, n) {
      var f = i / n, a = f * Math.PI * 2; g.save(); g.translate(-26, 0); box(g, '#6b3f1f', -22, -15, 40, 5); box(g, '#f3ead6', -20, -33, 34, 18); box(g, '#fffaf0', -18, -36, 30, 4); [-20, -11, -2, 7].forEach(function (x) { box(g, '#d9ccb0', x, -34, 1, 19); }); box(g, k[0], -9, -29, 12, 8); [-14, 9].forEach(function (x) { g.strokeStyle = '#8a1f2b'; g.lineWidth = 2; g.beginPath(); g.arc(x, -7, 6, 0, 7); g.stroke(); for (var j = 0; j < 4; j++) { g.beginPath(); g.moveTo(x, -7); g.lineTo(x + Math.cos(a + j * Math.PI / 2) * 6, -7 + Math.sin(a + j * Math.PI / 2) * 6); g.stroke(); } }); box(g, k[0], 13, -26, 5, 8); box(g, '#d9a77c', 14, -30, 4, 4); box(g, '#fff', 13, -32, 6, 2); g.restore(); box(g, '#3a2616', -6, -11, 26, 1); g.save(); g.translate(16, -2); beast(g, K.BEAST.ivory, f + 0.35, {}); g.restore(); g.save(); g.translate(32, 0); beast(g, K.BEAST.ivory, f, {}); g.restore();
    });
    if (t.when === 'fly') sheet('b' + uid, 44, 34, 8, 22, 20, function (g, i, n) { var w = Math.sin(i / n * Math.PI * 2), c = t.b === 'eagle' ? ['#5a3a1c', '#2f1c0c', '#f6f2e8'] : ['#6f7885', '#454c57', '#e8edf2'], y; for (var j = 1; j < 12; j++) { y = -w * j * 0.8; box(g, j > 8 ? c[1] : c[0], -2 - j, -2 + y, 1, 5 - j * 0.25); box(g, j > 8 ? c[1] : c[0], 2 + j, -2 + y, 1, 5 - j * 0.25); } box(g, c[0], -3, -2, 9, 4); box(g, c[2], 6, -3, 4, 4); box(g, '#e8b23a', 10, -1, 2, 2); box(g, c[2], -7, -1, 4, 3); });
    if (t.when === 'flags') sheet('f' + uid, 52, 60, 8, 20, 56, function (g, i, n) { var f = i / n, m = person(k, SKIN[1], run(f)), x, y; g.drawImage(m, -22, -37); box(g, '#d8dbe2', 4, -52, 1, 38); for (x = 0; x < 24; x++) { y = Math.round(Math.sin(f * Math.PI * 2 + x * 0.42) * 2 * x / 24); box(g, k[0], 3 - x, -52 + y, 1, 16); if (x > 2 && x < 21) box(g, k[1], 3 - x, -46 + y, 1, 4); } });
    if (t.cannon) { sheet('cannon', 44, 26, 1, 18, 24, function (g) { g.strokeStyle = '#5a3a1c'; g.lineWidth = 2; box(g, '#6b4423', -14, -9, 18, 3); box(g, '#23262c', -6, -16, 24, 6); box(g, '#3b4049', -6, -16, 24, 2); box(g, '#15171b', 17, -17, 3, 8); g.beginPath(); g.arc(0, -7, 6, 0, 7); g.stroke(); box(g, '#5a3a1c', -6, -8, 12, 1); box(g, '#5a3a1c', 0, -13, 1, 12); }); [0, 1].forEach(function (i) { sheet('crew' + uid + i, 44, 44, 6, 22, 37, function (g, f) { g.drawImage(person([k[0], k[0], '#e8e4da'], SKIN[i], root.RL27Celebrations.CHEER.pose(f / 6)), -22, -37); }); sheet('wait' + uid + i, 44, 44, 1, 22, 37, function (g) { g.drawImage(person([k[0], k[0], '#e8e4da'], SKIN[i], {h: [1, -14], s: [0, -11], p: [0, -7], a: [-3, -9, -3, -6], ab: [3, -9, 4, -6], l: [-1.5, -4, -2, -1], lb: [1.5, -4, 2, -1]}), -22, -37); }); }); }
    sheet('puff', 24, 24, 4, 12, 12, function (g, i) { var c = ['#ffe08a', '#f4f4f4', '#d6d9de', '#aeb3bb'][i], r = [5, 8, 10, 11][i]; for (var y = -r; y <= r; y += 2) for (var x = -r; x <= r; x += 2) if (x * x + y * y <= r * r && !(i === 3 && (x + y) % 4)) box(g, c, x, y, 2, 2); });
  }
  function crew(uid) { // the takeaway: the star and two friends
    var k = tint(uid), kind = K.prop(uid); [0, 1, 2].forEach(function (i) { sheet('t' + uid + i, 44, 44, 12, 22, 37, function (g, f, n) { var C = root.RL27Celebrations, q = i || kind === 'belt' ? C.CHEER.pose(f / n) : C.SACKS.flex.pose(f / n); g.drawImage(person(k, SKIN[i], q, i ? null : wear(kind, k[0])), -22, -37); }); }); return kind;
  }

  // ---- What happens when ---------------------------------------------------------------------------------
  function act(o) { if (day.acts.length < 8) day.acts.push(Object.assign({t: 0}, o)); }
  function boom(side, lane, b) { if (b && !day.puffs.length) day.puffs.push({at: tick, side: side, y: lane, b: b}); }
  function scored(home, x, y, b) { // the home side is in
    var t = day.custom, way = x > 1300 ? 1 : -1, lane = num(y, 300) > 262 ? 196 : 352; if (!home || day.neutral) return; // the half of the field he is not in
    if (t.when === 'score') act({k: 'run', key: 'b' + day.home, x: x - way * 470, y: lane, way: way, v: t.b === 'hound' ? 7 : 8, end: way > 0 ? 2505 : 95, n: 8});
    if (t.when === 'flags') for (var i = 0; i < 3; i++) act({k: 'run', key: 'f' + day.home, x: x - way * (420 + i * 64), y: lane + (lane < 260 ? 14 : 0), way: way, v: 7.4, end: way > 0 ? 2505 : 95, n: 8, off: i * 3}); if (t.cannon) boom(way, lane, b);
  }
  function card(c) { // once, before the first snap
    if (!day.theme || day.card) return; day.card = 1; var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222), d = doc.createElement('div'), names = {whiteout: ['#f6f7fa', '#14161c'], blackout: ['#0c0c10', '#ffffff'], pinkout: ['#ff6fae', '#ffffff'], neon: ['#d6ff1f', '#14161c']}[day.theme.kind], k = tint(day.home), bg = names ? names[0] : k[0], fg = names ? names[1] : '#ffffff'; d.id = 'rl27-themegame'; d.setAttribute('role', 'status');
    d.style.cssText = 'position:fixed;z-index:70;pointer-events:none;left:' + (r.left + 8 * u) + 'px;top:' + (r.top + 26 * u) + 'px;background:' + bg + ';color:' + fg + ';border:' + 2 * u + 'px solid ' + fg + ';padding:' + 4 * u + 'px ' + 8 * u + 'px;font-family:RBUBoot,RBCOperator8,monospace;line-height:1.5;white-space:nowrap'; [[day.theme.name, 12], ['LOUDER ON THIRD DOWN', 6]].forEach(function (z) { var e = doc.createElement('div'); e.textContent = z[0]; e.style.fontSize = z[1] * u + 'px'; d.appendChild(e); }); doc.body.appendChild(d); root.setTimeout(function () { d.remove(); }, 4200);
  }
  function step(c) {
    tick++; var m = R.master(), s = num(c.gmlstate), b, bs, pts, i; if (quiet(m) || !c.gmlteam_score || !c.gmlteam || !c.gmlteam[1]) { day = null; return; }
    if (!day || day.c !== c) open(c, m, num(get(c.gmlteam[1], 'uid'), -1), num(get(c.gmlteam[0], 'uid'), -1)); if (day.home >= 900000 && day.home < 1000000 || day.home < 0) return; if (s === 10) return;
    pts = [num(c.gmlteam_score[0]), num(c.gmlteam_score[1])]; b = s === 2 ? D.ball() : null; bs = b ? num(b.gmlstate) : -1;
    if (b && !day.lead) { day.lead = 1; card(c); if (!day.neutral && num(c.gmlquarter) <= 1 && pts[0] + pts[1] === 0) { var t = day.custom, way = num(c.gmldrivedir) < 0 ? -1 : 1, cx = num(c.gmlx_scrim, 1300); if (t.when === 'lead') act({k: 'run', key: 'b' + day.home, x: cx - way * 640, y: 125, way: way, v: 7.6, end: cx + way * 1100, n: 8}); if (t.when === 'fly') act({k: 'fly', key: 'b' + day.home, x: cx, y: 96, way: way, n: 8}); } }
    if (b && bs === 6 && day.goal !== b && num(c.gmldown) !== 6) { day.goal = b; var man = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0]; if (man) { var side = man.gmloffense ? num(c.gmlpossession) : 1 - num(c.gmlpossession); if (c.rbLivePunt) side = num(c.rbLivePunt.receivingTeam); scored(side === 1, num(b.x), num(b.y), b); } }
    if (day.pts && pts[1] - day.pts[1] === 3 && day.custom.cannon && !day.neutral) boom(b && b.x < 1300 ? -1 : 1, 196, b); day.pts = pts;
    // A takeaway: his side brings out the chain, the belt or the crown.
    if (b && [9, 10, 21].indexOf(bs) >= 0 && day.took !== b && num(c.gmldown) !== 6) { day.took = b; var who = b.gmlholder && b.gmlholder !== -4 && root.GetWithArray(b.gmlholder)[0]; if (who && !who.gmloffense) { var own = num(c.gmlpossession) === 1 ? day.away : day.home; day.wore = {ball: b, uid: own, kind: crew(own), t: 0}; } }
    if (day.wore && b) { // up on the bench while he runs it back, and still there when the offense lines up
      var w = day.wore, again = b !== w.ball; if (again && (bs !== 0 && bs !== 18 || num(c.gmldown) === 99)) { if (w.again) day.wore = null; } else { if (again && !w.again) { w.again = 1; w.t = 0; w.x = null; } w.t++; if (w.x == null && (again || w.t > 14)) { w.x = Math.max(220, Math.min(2380, num(b.x) - (again ? num(c.gmldrivedir, 1) * 95 : 0))); w.on = 1; w.t = 0; } }
    }
    day.acts.forEach(function (a) { a.t++; if (a.k === 'run') a.x += a.way * a.v * Math.min(1, 0.3 + a.t * 0.05); }); day.acts = day.acts.filter(function (a) { return a.k === 'fly' ? a.t < 420 : (a.end - a.x) * a.way > 0; }); day.puffs = day.puffs.filter(function (p) { return p.b === b; });
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { console.warn('[RL27] game day', e); if (day) { day.acts = []; day.wore = null; } } return v; });
  function put(p, key, f, x, y, sx, a) { var id = pics[key]; if (id != null) root.draw_sprite_ext(p, id, f, Math.round(x), Math.round(y), sx || 1, 1, 0, 16777215, a == null ? 1 : a); }
  function paint(p) {
    var t = day.custom, i, f = Math.floor(tick / 4), q;
    if (!day.neutral && t.when === 'side') { q = num(day.c.gmlx_scrim, 1300) > 1300 ? 1655 : 945; put(p, 's' + day.home, Math.floor(tick / 50) % 2, q, 121, 1); }
    day.puffs.forEach(function (z) { // the crew rolls it into the back corner of the end zone, then lets it go
      var k = tick - z.at, w = z.side, roll = Math.max(0, 1 - k / 16), x = 1300 + w * (1120 + roll * roll * 200), n = k - 20, back = n >= 0 && n < 8 ? (8 - n) * 0.9 : 0;
      put(p, (n >= 0 ? 'crew' : 'wait') + day.home + 0, Math.floor(k / 2) % 6, x + w * 30, z.y - 7, w); put(p, (n >= 0 ? 'crew' : 'wait') + day.home + 1, (Math.floor(k / 2) + 3) % 6, x + w * 50, z.y + 3, w); put(p, 'cannon', 0, x + w * back, z.y, -w);
      if (n >= 0 && n < 62) for (i = 0; i < 6; i++) if (n >= i * 3) { var a = n - i * 3; if (a < 36) put(p, 'puff', Math.min(3, Math.floor(a / 9)), x - w * (24 + Math.min(n, 26) * (0.4 + i * 0.34)), z.y - 14 - i * 3 - a * 0.35); }
    });
    day.acts.forEach(function (a) { if (a.k === 'run') put(p, a.key, (Math.floor(a.t / 2) + (a.off || 0)) % a.n, a.x, a.y, a.way, Math.min(1, Math.max(0, (a.end - a.x) * a.way / 80))); else { var u = a.t / 420 * Math.PI * 3; put(p, a.key, Math.floor(a.t / 5) % a.n, a.x + Math.sin(u) * 330, a.y - 26 + Math.cos(u * 2) * 16, Math.cos(u) >= 0 ? 1 : -1); } });
    if (day.wore && day.wore.on) { var w = day.wore, rise = Math.max(0, 14 - w.t) * 1.2; [[1, -20], [2, 20], [0, 0]].forEach(function (z) { put(p, 't' + w.uid + z[0], (Math.floor(w.t / 2) + z[0] * 4) % 12, w.x + z[1], (z[0] ? 117 : 122) - rise * 0.3, z[1] > 0 ? -1 : 1); }); }
  }
  // Under every player, once a frame: the first one drawn takes it.
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), under = root.gml_Object_obj_player_Draw_72, lead = null, drawn = -1, KEY = object && Object.keys(object).filter(function (k) { return object[k] === under; })[0];
  if (KEY) object[KEY] = root.gml_Object_obj_player_Draw_72 = function (p) { try { if (day && !quiet(R.master())) { if (drawn !== tick) { drawn = tick; lead = p; } if (lead === p) paint(p); } } catch (e) { console.warn('[RL27] game day', e); api.enabled = false; } return under.apply(this, arguments); }; else console.warn('[RL27] game day: no place to draw it');

  // ---- The page and the word going round ----------------------------------------------------------------------
  function mine() { var h = root.global && root.global.rbCareerHS, m = R.master(); if (h && h.school) return {uid: num(h.school.uid), name: h.school.name, hs: true}; return m && num(m.gmlmyteam_id, -1) >= 0 && num(m.gmlmyteam_id) < 900000 ? {uid: num(m.gmlmyteam_id), name: String(get(m.gmlmyteam, 'name') || ''), hs: false} : null; }
  function upcoming(all) { // your theme games from this week on
    var out = [], m = R.master(), h = root.global && root.global.rbCareerHS, me = mine(), w, t; if (!me) return out;
    if (me.hs) { (h.schedule || []).forEach(function (g, i) { if (!all && i < num(h.week)) return; var at = g.homeGame === false, home = at ? num(g.uid) : me.uid, foe = at ? me.uid : num(g.uid); t = plan(home, foe, 2000 + num(h.year), i); if (t) out.push({week: i + 1, at: at, foe: g.name, theme: t}); }); return out; }
    for (w = Math.max(1, all ? 1 : num(m.gmlweek)); w <= 15; w++) { var f = null; try { f = root.gml_Script_s_get_human_fixture_by_week(m, m, w); } catch (_) {} if (f == null || f === -4) continue; var a = num(get(f, 'home_team'), -1), b = num(get(f, 'away_team'), -1); if (a < 0 || b < 0) continue; var x = root.gml_Script_s_get_team_by_id(m, m, a), y = root.gml_Script_s_get_team_by_id(m, m, b); t = plan(a, b, num(m.gmlyear), w, x, y); if (t) out.push({week: w, at: a !== me.uid, foe: String(get(a === me.uid ? y : x, 'name') || ''), theme: t}); }
    return out;
  }
  if (H && H.ui && root.RL27Story) {
    var T = H.ui.text, ink = 'var(--j-ink,#211930)', gold = '#ffe08a', dim = '#cbbfdf'; if (root.RL27Band) root.RL27Band.ended = function () { try { if (H.current() === 'gameday27' || H.current() === 'songs27') H.refresh(); } catch (_) {} };
    var B = function (x, y, w, h, c) { return H.ui.box(x, y, w, h, c || 'rgba(255,255,255,.07)'); };
    H.page('gameday27', function () {
      var me = mine(), n = root.RL27Band, out, c, up; if (!me) return {title: 'GAME DAY', extra: T('Your school shows up here.', 10, 110, 460, 30, 9, dim, 'center')}; c = K.custom(me.uid); up = upcoming().slice(0, 3); var rec = root.RBC27FightSongs && root.RBC27FightSongs.tracks[me.uid], on = n && n.playing === me.uid;
      out = B(10, 34, 460, 58) + T('FIGHT SONG', 18, 38, 200, 12, 7, gold) + T(n && n.mine('fight' + me.uid) ? n.names('fight' + me.uid).toUpperCase() : rec ? String(rec[0]).replace(/^.*? - /, '').replace(/_|8.?Bit|- /gi, ' ').trim().toUpperCase() || 'OUR SONG' : n ? n.title(me.uid, me.name) : 'OUR SONG', 18, 52, 320, 18, 11, '#fff') + T('Touchdowns, interceptions and running out of the tunnel.', 18, 73, 330, 14, 7, dim) + (n && n.takes(me.uid) ? H.button(on ? 'STOP' : 'PLAY IT', 366, 46, 94, 32, function () { if (on) n.stop(); else n.play(me.uid); H.refresh(); }, on ? 'j-selected' : 'j-tab') : '');
      if (n) out += H.button('MY SONGS', 366, 178, 94, 14, function () { H.open('songs27'); }, 'j-tab');
      out += B(10, 96, 460, 50) + T(c.t, 18, 100, 440, 16, 10, gold) + T(c.d, 18, 119, 440, 20, 8, '#fff') + B(10, 150, 460, 24) + T('TAKE THE BALL AWAY AND YOU WEAR', 18, 150, 270, 24, 7, dim) + T(K.PROP[K.prop(me.uid)], 290, 150, 172, 24, 10, '#fff', 'right');
      out += T('THEME GAMES COMING UP', 10, 178, 300, 14, 7, gold); if (!up.length) out += T('None on the schedule. Rivalry games get them most.', 10, 193, 460, 16, 8, '#fff'); up.forEach(function (u, i) { out += B(10, 193 + i * 15, 460, 13, ink) + T('WEEK ' + u.week, 16, 193 + i * 15, 60, 13, 7, dim) + T(u.theme.name, 80, 193 + i * 15, 150, 13, 8, '#fff') + T((u.at ? 'AT ' : 'VS ') + String(u.foe).toUpperCase(), 236, 193 + i * 15, 228, 13, 7, u.at ? '#ffb0a0' : '#74e5bd', 'right'); });
      return {title: 'GAME DAY', extra: out};
    });
    // Your own audio: a fight song for your school and two for third down. It stays on this device.
    var note = ''; H.page('songs27', function () {
      var me = mine(), n = root.RL27Band, out = T('Pick audio files from your phone or computer. They stay on this device.', 10, 36, 460, 14, 8, dim), rows; if (!n) return {title: 'MY SONGS', extra: out};
      rows = [me ? ['fight' + me.uid, 'FIGHT SONG', String(me.name).toUpperCase(), me.uid, null] : null, ['hype0', 'THIRD DOWN 1', n.HYPE[0].t, 'hype0', 'hype0'], ['hype1', 'THIRD DOWN 2', n.HYPE[1].t, 'hype1', 'hype1']].filter(Boolean);
      rows.forEach(function (r, i) {
        var y = 54 + i * 46, has = n.mine(r[0]), id = r[4] ? has ? 'mine:' + r[4] : r[4] : null, on = n.playing === r[3]; out += B(10, y, 460, 42) + T(r[1], 18, y + 4, 130, 12, 7, gold) + T(has ? n.names(r[0]).toUpperCase() : r[4] ? n.HYPE[i - (me ? 1 : 0)].ours : 'BUILT-IN SONG', 18, y + 19, 214, 18, 9, '#fff') + T(r[2], 100, y + 4, 136, 12, 6, dim, 'right');
        out += H.button(on ? 'STOP' : 'PLAY', 242, y + 6, 66, 28, function () { if (on) n.stop(); else n.play(r[3], id); H.refresh(); }, on ? 'j-selected' : 'j-tab') + H.button(has ? 'CHANGE' : 'ADD FILE', 314, y + 6, 78, 28, function () { choose(r[0]); }, 'j-tab') + (has ? H.button('REMOVE', 398, y + 6, 66, 28, function () { n.forget(r[0]).then(function () { note = ''; H.refresh(); }); }, 'j-tab') : '');
      });
      return {title: 'MY SONGS', extra: out + T(note || 'Third down songs play for the home crowd when the other team needs a big one.', 10, 194, 460, 16, 8, note ? '#ffb0a0' : '#fff')};
    });
    function choose(key) { var i = doc.createElement('input'); i.type = 'file'; i.accept = 'audio/*,.mp3,.m4a,.wav,.ogg'; i.id = 'rl27-song'; i.style.display = 'none'; doc.body.appendChild(i); i.onchange = function () { var f = i.files && i.files[0]; i.remove(); if (!f) return; note = 'Loading...'; H.refresh(); root.RL27Band.keep(key, f).then(function () { note = ''; }, function () { note = 'That file would not load. Try an MP3 under 25 MB.'; }).then(function () { if (H.current() === 'songs27') H.refresh(); }); }; i.click(); }
    root.RL27Story.add({t: 'GAME DAY', page: 'gameday27', show: function (x) { return !x.pro && !!mine(); }, line: function () { var u = upcoming()[0]; return u ? u.theme.name + ' IN WEEK ' + u.week + (u.at ? ', AT ' : ', VS ') + String(u.foe).toUpperCase() : 'Hear your fight song, see your traditions'; }});
  }
  R.week.listen('rl27/gameday', {after: function (ctx) { // the students let everybody know
    try { var m = R.master(), C = root.RBC27Career, F = root.RL27Fans; if (!F || !C || !api.enabled || root.global.rbCareerHS || !C.playerSeason(m)) return; var me = mine(), u = upcoming()[0], s = C.state(m); if (!me || !u || !s || !s.journey || u.week !== num(m.gmlweek)) return; var k = num(m.gmlyear) + '.' + u.week; if (s.journey.theme27 === k) return; s.journey.theme27 = k; F.add(s, [{kind: 'crowd', mood: 'win', who: '@' + (u.at ? u.foe : me.name).replace(/[^A-Za-z0-9]/g, '') + 'Students', tag: '', text: u.theme.name + ' THIS WEEK. ' + u.theme.wear + (u.at ? ' Make ' + me.name + ' regret the trip.' : ' ' + u.foe + ' is not ready for this.')}]); C.save(s, m); } catch (e) { console.warn('[RL27] theme post', e); }
  }});
})(typeof window !== 'undefined' ? window : globalThis);
