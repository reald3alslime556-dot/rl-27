/*
 * RL 27 matchups. Career linemen, linebackers, receivers and defensive backs.
 *
 * SCOUT: the man across from you is bad at one thing and good at another
 * (rl27-matchup-core.js). Watch film (phone > MY STORY > FILM ROOM, one time
 * block a level, two levels) and you know it before the snap; otherwise you find
 * out by trying. Linemen: a move works better or worse. Receivers: your corner
 * gets beat deep, bites on cuts or plays too soft. Defensive backs: your man
 * hates contact, drops it in traffic or cannot run, and he may give his route away.
 *
 * SHADOW (corners): on the first snap you can take their best receiver all game.
 * You line up on him wherever he goes, a card counts what he gets on you, and
 * the result goes on your phone. Saved: journey.film27, journey.shadow27.
 * Offline only. RL27Matchup.enabled = false turns it off.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, D = root.RBDefense, K = root.RL27MatchupCore, C = root.RBC27Career, M = root.RBC27CareerMatchday, H = root.RBC27Journey, doc = root.document, ID = 'rl27Matchup'; if (!R || !D || !K || !C || !M || root.RL27Matchup) return;
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 scouting and shadowing', default: true, online: 'off'});
  var api = root.RL27Matchup = {enabled: true, log: [], get man() { return man; }, get kind() { return kind; }, get me() { return me; }, edge: edge, tried: tried, tip: tip, game: game}, num = K.num, me = null, man = null, kind = '', seenPlay = 0, live = null;
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function one(id) { if (!id || id === -4) return null; if (typeof id === 'object') return id; try { return (root.GetWithArray(id) || [])[0] || null; } catch (_) { return null; } }
  function has(m) { return m != null && m !== -4 && C.exists(m); }
  function far(a, b) { return Math.hypot(num(a.x) - num(b.x), num(a.y) - num(b.y)); }
  function word(q, t, ink) { root.gml_Script_s_fieldtxt(q, q, t); list(0x72).forEach(function (z) { if (z.gmltxt === t) z.gmlcolour = ink || 0x4ad6ff; }); api.log.push(t); }
  function on(c) { return api.enabled && R.on(ID) && !R.online() && c && !(root.RL27OT7 && root.RL27OT7.live) && !(root.RBC27CareerStart && root.RBC27CareerStart.practice && root.RBC27CareerStart.practice()); }
  function life() { var h = root.global && root.global.rbCareerHS; if (root.RL27OT7 && root.RL27OT7.run) return null; if (h && h.stage === 'game') return h; if (root.global.gmlexhibition || root.RL27After && root.RL27After.coaching) return null; try { return C.playerSeason(R.master()) ? C.state(R.master()) : null; } catch (_) { return null; } }
  // This game's notebook: men by name, and how much film you brought.
  function game(c) { c = c || R.controller(); if (!c) return {men: {}, film: 0}; if (!c.rl27Match) { var s = life(), f = s && s.journey && s.journey.film27; c.rl27Match = {men: {}, film: f && !f.used ? num(f.level) : 0}; } return c.rl27Match; }
  function name(q) { return has(q.gmlpmap) ? (String(C.get(q.gmlpmap, 'fname') || '').charAt(0) + ' ' + String(C.get(q.gmlpmap, 'lname') || '')).trim() : '#' + q.gmlinum; }
  function sheet(q, k) { // what you have on this man
    var c = R.controller(), g = game(c), id = k + ':' + name(q); if (!g.men[id]) { var t = K.traits(k, name(q), String(c.gmlteam_name[1 - num(c.gmlhuman_team)] || '')); g.men[id] = {n: name(q), k: k, weak: t.weak, strong: t.strong, w: g.film >= 1 ? 1 : 0, s: g.film >= 2 ? 1 : 0}; } return g.men[id];
  }

  // ---- Linemen: called by rl27-moves.js ----------------------------------------------------------
  function edge(move, q) { var c = R.controller(); return on(c) && K.who(M.position()) === 'block' && has(q.gmlpmap) ? K.edge(sheet(q, 'block'), move) : 0; }
  function tried(move, q, won) { var c = R.controller(); if (!on(c) || K.who(M.position()) !== 'block' || !has(q.gmlpmap)) return; var s = sheet(q, 'block'); if (won && s.weak === move && !s.w) { s.w = 1; root.setTimeout(function () { word(D.selected || q, K.KIND.block[move][0]); }, 700); } if (!won && s.strong === move && !s.s) { s.s = 1; root.setTimeout(function () { word(D.selected || q, K.STRONG[move], 0xffffff); }, 700); } }
  function tip() { var c = R.controller(), p = D.selected, q; if (!on(c) || !p || K.who(M.position()) !== 'block') return null; q = one(p.gmltackling); if (!q || !q.gmloffense) q = nearest(p, 0x6c, function (o) { return num(o.gmlposition) === 5; }, 70); if (!q || !has(q.gmlpmap)) return null; var s = sheet(q, 'block'); return {weak: s.w ? s.weak : '', strong: s.s ? s.strong : ''}; }
  function nearest(p, a, ok, max) { return list(a).filter(function (q) { return q !== p && !q.gmldead && ok(q) && far(p, q) < max; }).sort(function (x, y) { return far(p, x) - far(p, y); })[0] || null; }

  // ---- Shadowing -------------------------------------------------------------------------------------
  function skill(q) { return has(q.gmlpmap) ? num(C.get(q.gmlpmap, 'skill')) + num(C.get(q.gmlpmap, 'speed')) : 0; }
  function star() { return list(0x6c).filter(function (q) { return q.gmloffense && num(q.gmlposition) === 4 && !q.gmldead && has(q.gmlpmap); }).sort(function (a, b) { var W = root.RL27Foes, w = W ? W.wants(b) - W.wants(a) : 0; return w || skill(b) - skill(a) || num(a.gmlinum) - num(b.gmlinum); })[0] || null; }
  function find(map) { return list(0x6c).filter(function (q) { return q.gmlpmap === map && !q.gmldead; })[0] || null; }
  function follow(c, sh, pre) { // your assignment and his trade places, and so do your spots before the snap
    var plan = c.rbDefenseAssignments, q = find(sh.map), mineAt = String(num(me.gmlinum)); if (!plan || !plan.bySlot || !q) return null; if (plan.bySlot[mineAt] !== q) { var other = Object.keys(plan.bySlot).filter(function (k) { return plan.bySlot[k] === q; })[0]; if (other) plan.bySlot[other] = plan.bySlot[mineAt] || null; plan.bySlot[mineAt] = q; }
    if (pre && Math.abs(num(me.y) - num(q.y)) > 26 && sh.moved !== c.gmlplaystart_time + ':' + Math.round(num(c.gmlscrimmage)) + ':' + c.gmldown) { sh.moved = c.gmlplaystart_time + ':' + Math.round(num(c.gmlscrimmage)) + ':' + c.gmldown; var dir = num(c.gmldrivedir) === -1 ? -1 : 1, twin = list(0x6d).filter(function (d) { return d !== me && [7, 8, 9].indexOf(num(d.gmlposition)) >= 0 && Math.abs(num(d.y) - num(q.y)) < 26 && (num(d.x) - num(c.gmlx_scrim)) * dir < 170; }).sort(function (a, b) { return far(a, q) - far(b, q); })[0], x = num(me.x), y = num(me.y); me.x = twin ? num(twin.x) : num(q.x) + dir * 80; me.y = twin ? num(twin.y) : num(q.y); if (twin) { twin.x = x; twin.y = y; } }
    return q;
  }
  function book(c, b, s) { // what he got on you
    var sh = game(c).shadow; if (!sh || !sh.on) return; var q = find(sh.map), t = c.gmlplaystart_time, k = sh.book; if (s === 3 && sh.thrown !== t && D.passTarget && D.passTarget === q) { sh.thrown = t; k.t++; } if (sh.thrown !== t || sh.booked === t || [4, 6, 7, 9].indexOf(s) < 0) return; sh.booked = t; var h = one(b.gmlholder);
    if ((s === 4 || s === 6) && h && h === q) { k.r++; k.y += Math.max(0, Math.round((num(s === 4 ? b.gmlxdead : b.x) - num(c.gmlx_scrim)) * (num(c.gmldrivedir) === -1 ? -1 : 1) / 20)); if (s === 6) k.td++; } else if (s === 9 && h === me) k.int++; else if (s === 7) { var n = num(C.get(me.gmlpmap, 'stat_career_pbu')); if (n > num(sh.pbu)) k.pb++; } sh.pbu = num(C.get(me.gmlpmap, 'stat_career_pbu'));
  }

  // ---- The play ----------------------------------------------------------------------------------------
  function target(c) { // the man across from you, or null
    if (kind === 'corner') { var plan = c.rbDefenseAssignments, slot = plan && plan.bySlot && Object.keys(plan.bySlot).filter(function (k) { return plan.bySlot[k] === me; })[0], d = slot && list(0x6d).filter(function (q) { return String(num(q.gmlinum)) === slot && !q.gmldead; })[0]; return d || nearest(me, 0x6d, function (q) { return num(q.gmlposition) >= 7; }, 150); }
    if (kind === 'catcher') { var sh = game(c).shadow, p2 = c.rbDefenseAssignments; if (sh && sh.on) return find(sh.map); return p2 && p2.bySlot && p2.bySlot[num(me.gmlinum)] || nearest(me, 0x6c, function (q) { return [3, 4].indexOf(num(q.gmlposition)) >= 0; }, 160); } return null;
  }
  // Press coverage (rl27-jam.js): does he hate contact, or is he too strong for it? won: you just found out.
  api.press = function (q, won) { var c = R.controller(); if (!on(c) || kind !== 'catcher' || q !== man || !has(q.gmlpmap)) return 0; var t = sheet(q, kind); if (won === true && t.weak === 'press') t.w = 1; if (won === false && t.strong === 'press') t.s = 1; return t.weak === 'press' ? 0.2 : t.strong === 'press' ? -0.18 : 0; };
  function read(q, c) { // his route, from his own path
    try { var r = q.gmlmy_route; if (!r || !root.path_exists(r)) return ''; var n = root.path_get_number(r), dir = num(c.gmldrivedir) === -1 ? -1 : 1, x0 = root.path_get_point_x(r, 0), y0 = root.path_get_point_y(r, 0), mid = num(q.y) < 300 ? 1 : -1, pts = []; for (var i = 0; i < n; i++) pts.push([(root.path_get_point_x(r, i) - x0) * dir, (root.path_get_point_y(r, i) - y0) * mid]); return K.route(pts); } catch (_) { return ''; }
  }
  function begin(c) { live = {t: c.gmlplaystart_time, n: 0, dir: null, sat: 0, jam: 0, told: false, x: num(c.gmlx_scrim), way: num(c.gmldrivedir) === -1 ? -1 : 1}; }
  function slow(q, k) { q.x = num(q.x) - num(q.hspeed) * k; q.y = num(q.y) - num(q.vspeed) * k; }
  function stick(q) { q.x = live.sx; q.y = live.sy; q.hspeed = q.vspeed = 0; }
  function learn(s, k) { if (!s[k]) { s[k] = 1; return true; } return false; }
  function step(c) {
    var b = D.ball && D.ball(), s = b ? num(b.gmlstate) : -1, pos; if (!on(c) || num(c.gmlstate) !== 2 || !b || num(c.gmlkicking) || c.rbLivePunt || num(c.gmldown) > 4 || num(c.gmldown) < 1 || !M.careerMatch()) return show(null); pos = M.position(); kind = K.who(pos); if (!kind) return show(null);
    if (kind === 'block') return show(null); me = list(kind === 'corner' ? 0x6c : 0x6d).filter(function (q) { return M.mine(q, c); })[0] || null; if (!me) return show(null); var pre = [0, 1, 18].indexOf(s) >= 0, g = game(c), sh = g.shadow;
    if (kind === 'catcher' && pos === 'DB') { if (!sh && pre) { var st = star(); if (st) { sh = g.shadow = {map: st.gmlpmap, n: name(st), on: false, asked: false, book: {t: 0, r: 0, y: 0, td: 0, pb: 0, int: 0}}; } } if (sh && sh.on) follow(c, sh, pre); book(c, b, s); }
    if (pre || s === 4 || s === 7 || s === 11 || s === 9 || s === 6) { live = null; man = pre ? target(c) : null; return show(c, pre, sh); }
    show(null); if (!live || live.t !== c.gmlplaystart_time) { begin(c); man = target(c); } if (!man || man.gmldead || !has(man.gmlpmap) || [4, 5].indexOf(num(man.gmlanim)) >= 0 || s === 5 || s === 19) return; live.n++; var t = sheet(man, kind), up = (num((kind === 'corner' ? me : man).x) - live.x) * live.way;
    if (kind === 'corner') { // you are the receiver
      if (t.weak === 'deep' && up > 190 && num(me.hspeed) * live.way > 0.8) { slow(man, 0.13); if (up > 260 && far(me, man) > 26 && learn(t, 'w')) word(me, 'HE CAN\'T RUN WITH YOU'); }
      if (t.strong === 'deep' && up > 190) slow(man, -0.05);
      if (t.weak === 'soft' && live.n < 55) slow(man, 0.35); if (t.weak === 'soft' && live.n === 56 && far(me, man) > 40 && learn(t, 'w')) word(me, 'HE\'S PLAYING SOFT');
      var v = Math.hypot(num(me.hspeed), num(me.vspeed)), a = v > 0.7 ? Math.atan2(num(me.vspeed), num(me.hspeed)) * 180 / Math.PI : null; if (a != null) { if (live.n > 24 && live.dir != null && K.cut(a, live.dir) && live.n - num(live.last) > 50 && far(me, man) < 90) { live.last = live.n; if (t.weak === 'cut') { live.sat = 30; live.sx = num(man.x); live.sy = num(man.y); word(me, 'BIT ON THE CUT!'); t.w = 1; } else if (t.strong === 'cut' && learn(t, 's')) word(me, 'HE NEVER BITES', 0xffffff); } if (live.n % 9 === 0) live.dir = a; }
      if (live.sat > 0) { live.sat--; stick(man); }
    } else { // you are the corner or safety
      if (live.n < 60 && up < 110 && far(me, man) < 17 && !live.jam && !(root.RL27Jam && root.RL27Jam.used(c))) { live.jam = t.weak === 'press' ? 46 : t.strong === 'press' ? -1 : 12; if (live.jam === 46) { word(man, 'JAMMED!'); t.w = 1; } else if (live.jam < 0 && learn(t, 's')) word(man, 'TOO STRONG', 0xffffff); }
      if (live.jam > 0) { live.jam--; slow(man, 0.6); } if (t.weak === 'legs' && up > 190) { slow(man, 0.09); if (up > 270 && far(me, man) < 40 && learn(t, 'w')) word(me, 'YOU CAN RUN WITH HIM'); }
    }
  }
  R.modifiers('catch.reach').add(ID, function (reach, x) { var c = R.controller(), p = x && x.player; if (!live || kind !== 'catcher' || !p || p !== man || !me || !on(c) || far(me, p) > 30) return reach; var t = sheet(p, 'catcher'); return t.weak === 'crowd' ? reach * 0.72 : t.strong === 'crowd' ? reach * 1.08 : reach; });
  R.modifiers('catch.breakup').add(ID, function (v, x) { if (x && x.player === me && man && kind === 'catcher') { var t = sheet(man, 'catcher'); if (t.weak === 'crowd' && learn(t, 'w')) word(me, 'HE DROPS IT IN TRAFFIC'); } return v; });
  R.modifiers('match.step').add(ID, function (v, c) { try { if (c) step(c); } catch (e) { api.enabled = false; show(null); console.warn('[RL27] matchup', e); } return v; });

  // ---- What you see between plays ---------------------------------------------------------------------
  var chip = null, ask = null, line = null, was = '', tell = {};
  function unit() { var r = doc.getElementById('canvas').getBoundingClientRect(); return {r: r, u: Math.min(r.width / 480, r.height / 222)}; }
  function drop() { [chip, line].forEach(function (d) { if (d) d.remove(); }); chip = line = null; was = ''; }
  function show(c, pre, sh) {
    if (!c) { if (was || chip) drop(); if (ask) { ask.remove(); ask = null; } return; } var q = unit(), r = q.r, u = q.u, words = '', card = sh && sh.on && sh.book.t ? 'YOU VS ' + sh.n.toUpperCase() + '   ' + K.card(sh.book) : '';
    if (pre && man && has(man.gmlpmap)) { var t = sheet(man, kind), key = c.gmldown + '/' + Math.round(num(c.gmlscrimmage)) + '/' + c.gmlquarter + name(man), out = []; if (t.w) out.push(K.KIND[kind][t.weak][0]); if (kind === 'catcher') { if (tell.key !== key) tell = {key: key, yes: Math.random() < K.tells(game(c).film), text: ''}; if (tell.yes) tell.text = read(man, c) || tell.text; if (tell.yes && tell.text) out.push('TELL: ' + tell.text); } words = out.length ? t.n.toUpperCase() + '|' + out.join('|') : ''; }
    if (pre && sh && !sh.asked && !ask) { ask = doc.createElement('div'); ask.id = 'rl27-shadow'; ask.setAttribute('role', 'group'); ask.setAttribute('aria-label', 'Shadow their best receiver'); ask.style.cssText = 'position:fixed;z-index:2147483000;left:' + (r.left + r.width / 2 - 125 * u) + 'px;top:' + (r.top + 12 * u) + 'px;width:' + 250 * u + 'px;display:grid;grid-template-columns:1fr 1fr;gap:' + 4 * u + 'px;font:400 ' + 7 * u + 'px RBUBoot,RBCOperator8,monospace';
      var hd = doc.createElement('div'); hd.textContent = sh.n.toUpperCase() + ' IS THEIR BEST RECEIVER'; hd.style.cssText = 'grid-column:1/3;text-align:center;color:#ffe08a;background:rgba(14,18,44,.88);padding:' + 3 * u + 'px'; ask.appendChild(hd);
      [['FOLLOW HIM ALL GAME', true, '#1d5a46'], ['STAY ON MY SIDE', false, '#3a3f63']].forEach(function (o) { var b = doc.createElement('button'); b.type = 'button'; b.textContent = o[0]; b.setAttribute('data-shadow', o[1] ? 'yes' : 'no'); b.style.cssText = 'height:' + 24 * u + 'px;padding:0;border:' + Math.max(1, 1.3 * u) + 'px solid #fff;background:' + o[2] + ';color:#fff;font:400 ' + 6.2 * u + 'px RBUBoot,RBCOperator8,monospace;cursor:pointer;touch-action:manipulation'; ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'click'].forEach(function (k) { b.addEventListener(k, function (e) { e.stopPropagation(); if (k === 'pointerdown' || k === 'click') { e.preventDefault(); if (sh.asked) return; sh.asked = true; sh.on = o[1]; api.log.push(o[1] ? 'shadow' : 'stay'); if (ask) { var a = ask; ask = null; root.setTimeout(function () { a.remove(); }, 40); } } }); }); ask.appendChild(b); }); doc.body.appendChild(ask); }
    if (!pre && ask) { ask.remove(); ask = null; } var id = words + '#' + card; if (id !== was) { drop(); was = id;
      if (words) { var p = words.split('|'); chip = doc.createElement('div'); chip.id = 'rl27-scout'; chip.setAttribute('role', 'status'); chip.style.cssText = 'position:fixed;z-index:68;pointer-events:none;transform:translate(-50%,-100%);background:rgba(14,14,20,.82);border-bottom:' + 1.5 * u + 'px solid #ffd45a;color:#fff;text-align:center;padding:' + 1.8 * u + 'px ' + 4 * u + 'px;line-height:1.35;font:400 ' + 4.6 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; p.forEach(function (w, i) { var d = doc.createElement('div'); d.textContent = w; d.style.color = i ? w.indexOf('TELL') === 0 ? '#8fe0ff' : '#ffd45a' : '#fff'; chip.appendChild(d); }); doc.body.appendChild(chip); }
      if (card) { line = doc.createElement('div'); line.id = 'rl27-shadowcard'; line.textContent = card; line.style.cssText = 'position:fixed;z-index:69;pointer-events:none;left:' + (r.left + 6 * u) + 'px;top:' + (r.top + 42 * u) + 'px;padding:' + 2.4 * u + 'px ' + 5 * u + 'px;background:rgba(14,14,20,.8);border-left:' + 2.5 * u + 'px solid #8fe0ff;color:#fff;font:400 ' + 5.2 * u + 'px RBUBoot,RBCOperator8,monospace;white-space:pre'; doc.body.appendChild(line); } }
    if (chip && man) { var v = root.g_pBuiltIn.view_camera[0], k = r.width / root.camera_get_view_width(v), x = r.left + (num(man.x) - root.camera_get_view_x(v)) * k, y = r.top + (num(man.y) - 26 - root.camera_get_view_y(v)) * k; chip.style.left = Math.max(r.left + 50 * u, Math.min(r.right - 50 * u, x)) + 'px'; chip.style.top = Math.max(r.top + 62 * u, y) + 'px'; }
  }
  root.setInterval(function () { if ((was || ask) && !R.controller()) show(null); }, 500);

  // ---- After the game --------------------------------------------------------------------------------------
  var LINES = {won: ['{L} followed {H} everywhere he went and erased him. {C}. Lockdown.', '{H} is going to see {L} in his sleep. {C}.'], lost: ['{L} asked for {H} and {H} said thank you. {C}.', 'Somebody get {L} some help with {H}. {C}.'], even: ['{L} and {H} went at it all game. {C}. Call it a draw.']};
  R.matchEnd.listen('rl27/matchup', {before: function () { try { var c = R.controller(), g = c && c.rl27Match, s = life(); if (!g || !s || !s.journey) return null; return {g: g, opp: String(c.gmlteam_name[1 - num(c.gmlhuman_team)] || ''), hs: !!root.global.rbCareerHS}; } catch (_) { return null; } },
    after: function (_, q) { if (!q) return; try {
      var m = R.master(), s = q.hs ? root.global.rbCareerHS : C.state(m), j = s && s.journey; if (!j) return; if (j.film27) j.film27.used = 1; var known = Object.keys(q.g.men).map(function (k) { return q.g.men[k]; }).filter(function (t) { return t.w || t.s; }).slice(0, 6).map(function (t) { return {n: t.n, k: t.k, w: t.w ? t.weak : '', s: t.s ? t.strong : ''}; }); if (known.length) j.film27 = Object.assign(j.film27 || {level: 0, used: 1}, {last: {opp: q.opp, men: known}});
      var sh = q.g.shadow; if (sh && sh.on) { var v = K.verdict(sh.book), r = j.shadow27 || (j.shadow27 = {w: 0, l: 0, e: 0, log: []}); if (v === 'won') r.w++; else if (v === 'lost') r.l++; else if (v === 'even') r.e++; r.log.unshift({n: sh.n, opp: q.opp, b: sh.book, v: v}); r.log = r.log.slice(0, 5);
        var F = root.RL27Fans, last = String(s.lname || ''); if (!last) try { last = String(C.get(C.player(m), 'lname') || ''); } catch (_) {} if (F && v !== 'quiet') { F.apply(s, {fans: F.shares(v === 'won' ? 3 : v === 'lost' ? -1 : 1, num(j.social && j.social.fans)), rep: v === 'won' ? 2 : 0}, null); if (last) F.add(s, [{kind: 'hot', mood: v === 'lost' ? 'poor' : 'good', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: LINES[v][Math.floor(Math.random() * LINES[v].length)].replace(/\{L\}/g, last).replace(/\{H\}/g, sh.n).replace('{C}', K.card(sh.book).replace(/ {2}/g, ', ').toLowerCase())}]); } }
      if (!q.hs) C.save(s, m);
    } catch (e) { console.warn('[RL27] matchup result', e); } }});

  // ---- FILM ROOM ----------------------------------------------------------------------------------------------
  if (!H || !H.ui) return; var ui = H.ui, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df', WHO = {block: ['THE BLOCKERS', 'The move each lineman can\'t stop. That button gets a star.', 'The move he is ready for. That button gets an X.'], corner: ['THEIR CORNERS', 'What he is bad at: deep balls, hard cuts or short stuff.', 'What he is good at, so you stop wasting routes on it.'], catcher: ['THEIR RECEIVERS', 'What your man hates, and he gives his route away more.', 'What he is good at, and he gives almost every route away.']};
  function key(x) { try { var st = x.setup && root.RBC27CareerRecruit.state(); return x.setup ? 'h' + num(st && st.week) : x.pro ? 'n' + num(x.pro.year) + '.' + num(x.pro.week) : 'c' + num(x.m && x.m.gmlyear) + '.' + num(x.m && x.m.gmlweek); } catch (_) { return ''; } }
  function film(x) { var f = x.j.film27, k = key(x); if (!f || f.key !== k) { f = x.j.film27 = {key: k, level: 0, last: f && f.last || null}; } return f; }
  H.page('film27', function (x) {
    var k = K.who(x.pos), f = film(x), out, w = WHO[k], r = x.j.shadow27; if (!k) return {title: 'FILM ROOM', extra: T('Film is for linemen, linebackers, receivers and defensive backs.', 10, 110, 460, 30, 9, dim, 'center')}; var lv = f.used ? 0 : f.level;
    out = B(10, 34, 460, 88) + T('NEXT GAME: ' + w[0], 18, 38, 300, 15, 9, gold) + [0, 1].map(function (i) { var got = lv > i; return B(18, 57 + i * 31, 444, 28, got ? '#225046' : 'var(--j-ink,#211930)') + T(i + 1, 24, 57 + i * 31, 18, 28, 12, got ? mint : dim, 'center') + T(w[i + 1], 46, 57 + i * 31, 350, 28, 7, got ? '#fff' : dim) + T(got ? 'DONE' : '1 TIME', 400, 57 + i * 31, 56, 28, 7, got ? mint : gold, 'right'); }).join('');
    out += B(10, 126, 264, 105) + T(f.last ? 'WHAT YOU LEARNED: ' + String(f.last.opp).toUpperCase() : 'SCOUTING NOTES', 18, 129, 248, 14, 8, gold); if (!f.last) out += ui.para('What you find out about the men you play against is written down here.', 18, 148, 248, 3, 7, dim); else f.last.men.slice(0, 5).forEach(function (q, i) { var y = 145 + i * 17; out += T(q.n, 18, y, 84, 16, 7, '#fff') + T(q.w ? K.KIND[q.k][q.w][0] : K.STRONG[q.s], 104, y, 164, 16, 6.5, q.w ? mint : '#ff9a8f'); });
    out += B(278, 126, 192, 105); if (x.pos === 'DB') { out += T('SHADOW DUTY', 286, 129, 110, 14, 8, gold) + T(r ? r.w + ' WON  ' + r.l + ' LOST' + (r.e ? '  ' + r.e + ' EVEN' : '') : '', 370, 129, 94, 14, 6, dim, 'right'); if (!r) out += ui.para('On your first snap you can follow their best receiver all game. The results go here.', 286, 148, 176, 4, 7, dim); else r.log.slice(0, 4).forEach(function (q, i) { var y = 145 + i * 21; out += T(q.v === 'won' ? 'W' : q.v === 'lost' ? 'L' : '-', 284, y, 14, 20, 9, q.v === 'won' ? mint : q.v === 'lost' ? '#ff9a8f' : dim, 'center') + T(q.n, 300, y + 1, 166, 10, 7, '#fff') + T(K.card(q.b), 300, y + 11, 166, 9, 5.6, dim); }); }
    else out += T('HOW IT WORKS', 286, 129, 176, 14, 8, gold) + ui.para(k === 'block' ? 'No film? Try your moves. Win with the one he hates or lose with the one he loves, and you know for the rest of the game.' : 'No film? Test him early. When something works you see it on the field, and it stays by his name.', 286, 148, 176, 6, 7, '#fff');
    return {title: 'FILM ROOM', extra: out, footer: H.button(lv >= 2 ? 'FILM DONE' : 'WATCH FILM (1 TIME)', 320, 237, 150, 28, lv >= 2 ? null : function () { if (!H.spend(1)) return; if (f.used) { f.used = 0; f.level = 0; } f.level++; H.save(); H.toast(f.level === 1 ? 'You know what to go after.' : 'You know everything about them.'); H.refresh(); }, 'j-primary')};
  });
  if (root.RL27Story) root.RL27Story.add({t: 'FILM ROOM', page: 'film27', first: true, show: function (x) { return !!K.who(x.pos); }, line: function (x) { var f = x.j.film27; return f && f.key === key(x) && !f.used && f.level ? f.level === 2 ? 'You are ready for this week' : 'One more look and you know it all' : 'Find out what the man across from you is bad at'; }});
})(typeof window !== 'undefined' ? window : globalThis);
