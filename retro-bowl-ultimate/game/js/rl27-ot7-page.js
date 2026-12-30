/*
 * RL 27 OT7 screens: pick a team, the next game, the table and the brackets,
 * and the trophy at the end. Opened from the PLAY menu, or with the high
 * school career's record (open(h)) from the RECRUITING page.
 */
(function (root) {
  'use strict';
  var L = root.RL27OT7, K = root.RL27OT7Core, X = root.RL27OT7Life, U = root.RBC27UI, S = root.RL27Stage, doc = root.document;
  if (!L || !K || !U || root.RL27OT7Page) return;
  var NEON = '#c6ff00', DIM = '#9aa3ad', el = null, h = null, view = 'home', pick = null, last = null, acts = [], tab = 'gold';
  var BONUS = {'OT7 CHAMPIONS': 0.35, 'OT7 RUNNERS-UP': 0.25, 'LOST IN THE SEMIFINALS': 0.2, 'OUT IN THE GROUP STAGE': 0.12, 'OUT IN THE CONFERENCE TOURNAMENT': 0.05};
  root.RL27OT7Page = {open: open, close: close, get visible() { return !!el && el.style.display !== 'none'; }, show: function (v) { view = v; draw(); }, trophy: trophy};
  function hs() { return h && !h.pro27 ? h : null; } // a high school career; h alone may also be a pro's club
  function season() { return L.load(h).season || null; }
  function esc(s) { return U.esc(String(s)); }

  function T(s, x, y, w, size, color, al) { size = Math.min(size, w / Math.max(1, String(s).length * 1.04)); return '<div style="position:absolute;white-space:pre;overflow:hidden;line-height:1.15;' + U.at(x, y, w, size + 4) + ';font-size:' + U.gp(size) + ';color:' + (color || '#fff') + ';text-align:' + (al || 'left') + '">' + esc(s) + '</div>'; }
  function box(x, y, w, hh, color, edge) { return '<div style="position:absolute;' + U.at(x, y, w, hh) + ';background:' + color + (edge ? ';box-shadow:inset 0 0 0 ' + U.gp(1) + ' ' + edge : '') + '"></div>'; }
  function B(label, x, y, w, hh, fn, o) {
    o = o || {}; acts.push(fn);
    return '<button type="button" class="rbc-ui-btn" data-n="' + (acts.length - 1) + '"' + (fn ? '' : ' disabled') + ' style="position:absolute;' + U.at(x, y, w, hh) + ';padding:0;--rbc-ui-fill:' + (o.fill || '#1b1e25') + ';color:' + (o.ink || '#fff') + ';font-size:' + U.gp(o.size || 8) + '"' + (o.label ? ' aria-label="' + esc(o.label) + '"' : '') + '>' + label + '</button>';
  }
  function light(x) { var n = parseInt(x, 16); return ((n >> 16) * 299 + (n >> 8 & 255) * 587 + (n & 255) * 114) / 1000; }
  function ink(t) { return light(t.primary) > 140 ? '#0b0c10' : '#ffffff'; }
  // A team's own mark.
  function badge(id, x, y, s) { return '<img alt="" draggable="false" src="' + L.mark(id) + '" style="position:absolute;image-rendering:pixelated;' + U.at(x, y, s, s) + '">'; }
  // The game's own wrench.
  var WRENCH = '<svg viewBox="0 0 17 17" aria-hidden="true" style="display:block;margin:auto;pointer-events:none;width:' + U.gp(13) + ';height:' + U.gp(13) + '"><path fill="#fff" d="M9 0h4v1h-4zM8 1h5v1h-5zM7 2h6v1h-6zM7 3h3v3h-3zM14 4h3v3h-3zM7 6h4v1h-4zM6 7h11v1h-11zM5 8h11v1h-11zM4 9h11v1h-11zM3 10h7v1h-7zM2 11h7v1h-7zM1 12h7v1h-7zM0 13h7v1h-7zM0 14h6v1h-6zM1 15h4v1h-4zM2 16h2v1h-2z"/></svg>';
  function wl(r) { return r.w + '-' + r.l; }

  function open(career) {
    h = career || null; if (h && L.allowed(h) === false) { note('OT7 HAS NO LINEMEN OR KICKERS. SORRY, BIG MAN.'); return; }
    if (!el) {
      el = doc.createElement('div'); el.id = 'rl27-ot7'; el.className = 'rbc-ui-screen'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'OT7'); el.style.cssText = 'z-index:2147483600;--rbc-ui-fill:#0b0c10;background:#0b0c10';
      el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'); if (!b || !el.contains(b)) return; var fn = acts[Number(b.dataset.n)]; if (fn) fn(); });
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (n) { el.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); });
      doc.body.appendChild(el);
    }
    var s = season(); view = s ? 'home' : 'pick'; pick = null; last = null; if (s) tab = K.TEAMS[s.me].conf; el.style.display = 'flex'; draw();
  }
  function close(stay) { if (el) { el.style.display = 'none'; el.innerHTML = ''; } var M = root.RBC27Home; if (stay !== true && !h && M && M.open && !(M.state && M.state.visible) && !L.live) try { M.open(); } catch (e) { console.warn('[RL27] OT7 menu', e); } }
  function note(s) { // our own strip: the career's only shows while its pages are open
    var n = doc.getElementById('rl27-ot7-note'); if (n) n.remove(); n = doc.createElement('div'); n.id = 'rl27-ot7-note'; n.setAttribute('role', 'status'); n.textContent = s; var z = Math.max(9, Math.min(15, root.innerHeight * 0.028));
    n.style.cssText = 'position:fixed;z-index:2147483647;left:50%;top:' + z * 1.4 + 'px;transform:translateX(-50%);max-width:92vw;padding:' + z * 0.8 + 'px ' + z * 1.3 + 'px;background:#0b0c10;border:2px solid ' + NEON + ';color:#fff;font:400 ' + z + 'px RBUBoot,RBCOperator8,Arial,sans-serif;text-align:center;line-height:1.5;pointer-events:none'; doc.body.appendChild(n); root.setTimeout(function () { n.remove(); }, 3600);
  }
  function shell(title, body, back) { acts = acts || []; el.innerHTML = '<div class="rbc-ui-stage">' + box(0, 0, 480, 26, '#000') + (root.RL27Level ? B(WRENCH, 4, 3, 24, 20, function () { root.RL27Level.open('menu'); }, {fill: '#000', label: 'Settings'}) : '') + '<img alt="" src="html5game/ot7/logo.png" style="position:absolute;image-rendering:pixelated;' + U.at(33, 2, 22, 22) + '">' + T(title, 61, 7, 270, 11, NEON) + box(0, 26, 480, 1.5, NEON) + body + (!h && view !== 'probowl' && root.RL27ProBowl ? B('PRO BOWL', 334, 4, 80, 19, go('probowl'), {size: 7, fill: '#0b3a82'}) : '') + B('BACK', 418, 4, 56, 19, back || close, {size: 7}) + '</div>'; if (U.loadTeamLogos) U.loadTeamLogos(el); }
  function go(v) { return function () { view = v; draw(); }; }
  function draw() { acts = []; var s = season(); if (view === 'probowl') return allstars(); if (view === 'pick' || !s) return picker(); if (view === 'table') return tables(s); if (view === 'bracket') return bracket(s); if (view === 'games') return games(s); if (view === 'squad') return squad(s); if (view === 'posts') return posts(s); home(s); }

  // ---- The Pro Bowl, straight from the menu -----------------------------------------
  function allstars() {
    var out = T('AFC AGAINST NFC.  THE BEST PLAYERS IN THE NFL, SEVEN ON SEVEN.', 0, 40, 480, 8, '#d9dee6', 'center') + T('WHO ARE YOU RUNNING?', 0, 56, 480, 13, '#fff', 'center');
    [['AFC', '#c8102e'], ['NFC', '#0b3a82']].forEach(function (c, i) { var held = L.mid('probowl|menu|' + i); out += B('<div><img alt="" draggable="false" src="html5game/ot7/' + c[0].toLowerCase() + '.png" style="display:block;margin:auto;image-rendering:pixelated;width:' + U.gp(62) + ';height:' + U.gp(62) + '"><div style="font-size:' + U.gp(8) + ';margin-top:' + U.gp(1) + '">' + (held ? 'RESUME ' + held.score[0] + '-' + held.score[1] : 'PLAY') + '</div></div>', 50 + i * 195, 84, 185, 96, function () { note('CALLING UP THE STARS...'); root.RL27ProBowl.quick(i, function () { view = 'probowl'; open(null); view = 'probowl'; draw(); }).then(function (ok) { if (ok) close(true); else note('THE PRO BOWL COULD NOT START'); }); }, {fill: c[1], size: 26, label: c[0]}); });
    out += T('SAME RULES AS OT7: FOUR SECONDS TO THROW, ONE HAND TOUCH, NO KICKS.', 0, 196, 480, 7, DIM, 'center') + T('IN AN NFL CAREER YOU CAN BE VOTED IN AND PLAY AS YOURSELF.', 0, 210, 480, 7, '#ffd86b', 'center');
    shell('THE PRO BOWL', out, go(season() ? 'home' : 'pick'));
  }

  // ---- Pick a team ----------------------------------------------------------------
  function picker() {
    var out = '';
    ['gold', 'diamond'].forEach(function (c, k) {
      var x = 8 + k * 236; out += T((c === 'gold' ? 'GOLD' : 'DIAMOND') + ' CONFERENCE', x, 31, 228, 7, c === 'gold' ? '#ffd86b' : '#bcd2f2');
      K.conf(c).forEach(function (id, i) {
        var shut = hs() && !X.invited(id), t = K.TEAMS[id], bx = x + (i % 2) * 115, by = 42 + Math.floor(i / 2) * 45, on = pick === id;
        out += B('', bx, by, 112, 42, shut ? null : function () { pick = id; draw(); }, {fill: on ? '#2f3d08' : '#1b1e25', label: t.name}) + '<div style="pointer-events:none">' + badge(id, bx + 5, by + 6, 30) + T(t.name, bx + 39, by + 7, 71, t.name.length > 11 ? 5.6 : 7, on ? NEON : '#fff') + T(t.city, bx + 39, by + 18, 71, 5.2, DIM) + T(shut ? 'NEEDS ' + X.need(id) + ' STARS' : hs() ? 'INVITED YOU' : '2026: ' + t.w + '-' + t.l, bx + 39, by + 27, 71, 5.2, shut ? '#ff7a6b' : hs() ? '#74e5bd' : DIM) + '</div>';
      });
    });
    var t = pick == null ? null : K.TEAMS[pick], data = L.load(h);
    out += T(t ? t.name : hs() ? 'WHO DO YOU PLAY FOR THIS SPRING?' : h ? 'WHICH CLUB IS YOURS?' : 'PICK YOUR TEAM', 12, 236, 230, 10, t ? NEON : '#fff') + T(data.titles.length ? 'TITLES: ' + data.titles.length : hs() ? 'YOU ARE A ' + X.stars() + ' STAR.  PLAY WELL AND SCOUTS COME.' : h ? 'YOUR NAME ON THE JERSEYS. ONE SPRING A YEAR.' : '16 TEAMS. ONE TROPHY.', 12, 250, 230, 6.5, DIM);
    out += B(t ? 'JOIN ' + t.name : 'JOIN', 252, 233, 220, 31, t ? function () { var q = L.start(data, pick, h); if (h && h.pro27) { q.proYear = X.proYear(h.pro27); L.save(data, h); } tab = t.conf; view = 'home'; last = null; draw(); } : null, {fill: t ? '#6b8a00' : '#1b1e25', size: 9});
    shell(hs() ? 'OT7   7 ON 7   ' + [h.fname, h.lname].join(' ').toUpperCase() : h ? 'OT7   YOUR CLUB' : 'OT7   7 ON 7 TOURNAMENTS', out, function () { if (season()) { view = 'home'; draw(); } else close(); });
  }

  // ---- Your next game ------------------------------------------------------------------
  function home(s) {
    var g = K.next(s), me = K.TEAMS[s.me], out = '', rec = K.record(s, s.me), nav = '';
    [['TABLE', 'table'], ['BRACKET', 'bracket'], ['RESULTS', 'games']].concat(hs() && s.squad ? [['SQUAD', 'squad'], ['POSTS', 'posts']] : []).forEach(function (b, i, l) { var w = l.length > 4 ? 72 : 80; nav += B(b[0], 8 + i * w, 239, w - 4, 26, go(b[1]), {size: l.length > 4 ? 7 : 7.5, fill: b[1] === 'posts' && s.buzz ? '#6b8a00' : null}); });
    if (g) {
      var them = K.TEAMS[g.a === s.me ? g.b : g.a], theirs = K.record(s, them.id), lose = g.stage === 'conf' ? K.record(s, s.me, 'conf').l : 0;
      out += T(K.title(s, g), 0, 34, 480, 9, '#fff', 'center');
      out += box(8, 50, 464, 108, '#14161c') + box(8, 50, 5, 108, '#' + me.primary) + box(467, 50, 5, 108, '#' + them.primary);
      out += badge(me.id, 34, 62, 58) + badge(them.id, 388, 62, 58) + T('VS', 200, 80, 80, 20, NEON, 'center');
      out += T(me.name, 100, 72, 108, me.name.length > 11 ? 9 : 12) + T(me.city, 100, 88, 108, 6.5, DIM) + T(wl(rec), 100, 100, 108, 10, NEON);
      out += T(them.name, 272, 72, 108, them.name.length > 11 ? 9 : 12, '#fff', 'right') + T(them.city, 272, 88, 108, 6.5, DIM, 'right') + T(wl(theirs), 272, 100, 108, 10, NEON, 'right');
      var line = g.stage === 'conf' ? (g.day <= 2 ? lose ? 'LOSE AND YOUR SPRING IS OVER' : 'ONE LOSS AND YOU DROP TO THE ELIMINATION BRACKET' : 'YOU ARE IN THE FINALS. THIS IS FOR THE CONFERENCE.') : g.stage === 'group' ? 'TOP TWO IN EACH GROUP GO THROUGH' : g.stage === 'semi' ? 'WIN AND PLAY FOR THE TROPHY' : g.stage === 'final' ? 'ONE GAME FOR THE TROPHY' : 'FOUR GAMES SEED THE CONFERENCE TOURNAMENT';
      if (s.rival && s.rival.team === them.id) out += T('YOUR RIVAL ' + s.rival.name.toUpperCase() + ' PLAYS FOR ' + them.name, 12, 119, 456, 7.5, '#ffb35c', 'center');
      var seen = hs() && root.RL27Buzz ? root.RL27Buzz.crowd(h, s) : []; if (seen.length) out += T('WATCHING:  ' + seen.map(function (p) { return p.name.toUpperCase() + ' (' + String(root.RL27Buzz.club(p.uid).mascot).toUpperCase() + ')'; }).join(',  '), 12, 145, 456, 6.5, '#ffd86b', 'center');
      out += T(line, 12, seen.length ? 132 : 138, 456, 7, lose && g.day <= 2 ? '#ff7a6b' : '#d9dee6', 'center');
      var held = L.mid(key(s, g)); if (held) out += T('SAVED GAME', 340, 170, 132, 7, DIM) + T(held.score[0] + '-' + held.score[1] + '   ' + K.clock(held), 340, 181, 132, 9, '#ffd86b');
      var way = L.direction(); out += T('SCORE GOING', 12, 163, 128, 6.5, DIM, 'center') + B(way === 1 ? 'RIGHT' : way ? 'LEFT' : 'BOTH WAYS', 22, 173, 108, 22, function () { L.turn(); draw(); }, {size: 9, label: 'Score going ' + (way === 1 ? 'right' : way ? 'left' : 'both ways')});
      out += B(held ? 'RESUME' : 'PLAY', 150, 163, 118, 32, function () { playGame(s, g, them.id); }, {fill: '#6b8a00', size: held ? 11 : 13}) + B('SIM', 274, 163, 56, 32, function () { var seen = hs() && root.RL27Buzz ? root.RL27Buzz.crowd(h, s).slice() : [], q; L.dropMid(key(s, g)); q = K.simNext(s); after(s, q, null, seen); }, {size: 9});
    } else out += over(s);
    if (last) { var mine = last.a === s.me, us = mine ? last.sa : last.sb, th = mine ? last.sb : last.sa, o = K.TEAMS[mine ? last.b : last.a]; out += T((us > th ? 'WIN  ' : 'LOSS  ') + us + '-' + th + '  ' + o.name, 8, 203, 464, 9, us > th ? NEON : '#ff7a6b', 'center'); }
    else if (g) out += T('4 SECONDS TO THROW.  ONE HAND TOUCH.  NO KICKS.  START ON THE 40.', 8, 214, 464, 6.5, DIM, 'center');
    (s.news || []).forEach(function (n, i) { out += T(n[0], 8, 216 + i * 9.5, 464, 6.5, n[1] > 1 ? '#ffd86b' : n[1] > 0 ? '#74e5bd' : n[1] < 0 ? '#ff7a6b' : DIM, 'center'); });
    out += nav + (!g && (hs() || h && s.proYear === X.proYear(h.pro27)) ? '' : B(g ? 'SAVE + EXIT' : 'NEW SEASON', 376, 239, 96, 26, function () { if (g) { leave(s); return; } var d = L.load(h); d.season = null; L.save(d, h); view = 'pick'; pick = s.me; last = null; draw(); }, {size: 8, fill: '#6b8a00'}));
    shell('OT7   YEAR ' + s.year + '   ' + me.name, out);
  }
  // Everything is already on file; this says so on the way out.
  function leave(s) { L.save(L.load(h), h); var r = K.record(s, s.me); close(); note('OT7 SAVED.  ' + K.TEAMS[s.me].name + ' ' + wl(r) + '.'); }
  function key(s, g) { return K.gameKey(s, g, h ? h.pro27 ? 'pro ' + h.pro27.s.lname : [h.fname, h.lname].join(' ') : ''); }
  function sure(s) {
    acts = []; shell('OT7', T('QUIT THIS SEASON?', 0, 90, 480, 15, '#fff', 'center') + T('YOUR RECORD THIS YEAR WILL BE GONE.', 0, 112, 480, 8, DIM, 'center') + B('KEEP PLAYING', 100, 136, 136, 34, go('home'), {fill: '#6b8a00'}) + B('QUIT', 244, 136, 136, 34, function () { var d = L.load(h); d.season = null; L.save(d, h); view = 'pick'; pick = null; last = null; if (hs()) close(); else draw(); }), go('home'));
  }
  function over(s) {
    var c = s.champ == null ? null : K.TEAMS[s.champ], r = K.result(s), out = box(8, 34, 464, 122, '#14161c');
    out += T(s.champ === s.me ? 'YOU WON IT ALL' : 'SEASON OVER', 0, 44, 480, 16, s.champ === s.me ? NEON : '#fff', 'center') + T(r, 0, 64, 480, 9, '#d9dee6', 'center') + T('RECORD ' + wl(K.record(s, s.me)), 0, 78, 480, 8, DIM, 'center');
    if (c) out += badge(c.id, 150, 96, 46) + T('OT7 CHAMPIONS', 206, 102, 200, 7, DIM) + T(c.name, 206, 113, 230, 14, NEON);
    if (s.mvp) out += T('YOU ARE THE OT7 MVP', 0, 144, 480, 8, '#ffd86b', 'center'); else if (s.bonus) out += T('SCOUTS SAW IT.  YOUR RATING WENT UP.', 0, 145, 480, 6.5, '#74e5bd', 'center');
    return out + (s.champ === s.me ? B('RAISE THE TROPHY', 170, 166, 140, 34, function () { trophy(s); }, {fill: '#6b8a00'}) : '');
  }

  // ---- Playing it ----------------------------------------------------------------------------
  function playGame(s, g, them) {
    var career = h, seen = hs() && root.RL27Buzz ? root.RL27Buzz.crowd(h, s).slice() : [];
    function begin() { var ok = L.play({us: s.me, them: them, home: g.b === s.me, stage: g.stage, h: h, key: key(s, g), done: function (score, line) {
      open(career); if (!score) { last = null; draw(); if (L.mid(key(s, g))) note('GAME SAVED.  TAP RESUME WHEN YOU ARE READY.'); return; }
      var q = K.finish(s, score[0], score[1], line ? numbers(line) : {}); after(s, q, line, seen);
    }});
    if (ok) close(true); else note('OT7 COULD NOT START'); }
    if (L.mid(key(s, g))) seen = []; // you have met them
    if (seen.length) root.RL27Buzz.intro(seen, begin); else begin();
  }
  function numbers(line) { var o = {}; Object.keys(line).forEach(function (k) { if (k !== 'us' && k !== 'them' && k !== 'g' && typeof line[k] === 'number') o[k] = line[k]; }); return o; }
  function after(s, g, line, seen) {
    last = g; try { if (hs() && s.squad) X.after(h, s, g, line, seen); } catch (e) { console.warn('[RL27] OT7 scouts', e); } if (!K.next(s) && s.phase !== 'done') K.watchOut(s);
    var d = L.load(h); d.season = s;
    if (s.phase === 'done' && !s.closed) {
      s.closed = 1; if (s.champ === s.me) d.titles.push({year: s.year, team: s.me});
      if (h && h.pro27) X.proDone(h.pro27, s);
      if (hs()) { X.close(h, s); var up = BONUS[K.result(s)] || 0, st = root.RBC27CareerRecruit && root.RBC27CareerRecruit.state(); if (up && st) { st.ability = Math.min(5, (Number(st.ability) || Number(st.stars) || 3) + up); h.ability = st.ability; s.bonus = up; } }
      L.save(d, h); view = 'home'; draw(); if (s.champ === s.me) trophy(s); return;
    }
    L.save(d, h); view = 'home'; draw();
  }

  // ---- Table, bracket, results --------------------------------------------------------------------
  function row(s, r, i, x, y, w, line) { var t = K.TEAMS[r.id], me = r.id === s.me; return box(x, y, w, 21, me ? '#2f3d08' : i % 2 ? '#14161c' : '#1a1d24') + T(i + 1, x + 4, y + 6, 14, 8, i < line ? NEON : DIM) + badge(r.id, x + 20, y + 3, 15) + T(t.name, x + 40, y + 6, w - 120, 8, '#fff') + T(wl(r), x + w - 78, y + 6, 32, 8, '#fff', 'right') + T((r.pf - r.pa > 0 ? '+' : '') + (r.pf - r.pa), x + w - 44, y + 6, 38, 8, DIM, 'right'); }
  function tables(s) {
    var out = '', keys = s.groups ? ['a', 'b', 'gold', 'diamond'] : ['gold', 'diamond'], names = {a: 'FINALS GROUP A', b: 'FINALS GROUP B', gold: 'GOLD', diamond: 'DIAMOND'}; if (keys.indexOf(tab) < 0) tab = 'gold';
    keys.forEach(function (k, i) { out += B(names[k], 8 + i * 117, 32, 113, 20, function () { tab = k; draw(); }, {size: 6.5, fill: tab === k ? '#6b8a00' : '#1b1e25'}); });
    var group = tab === 'a' || tab === 'b', rows = group ? K.groupTable(s, tab === 'a' ? 0 : 1) : K.table(s, K.conf(tab), 'regular');
    rows.forEach(function (r, i) { out += row(s, r, i, 8, 58 + i * 22, 464, group ? 2 : 0); });
    out += T(group ? 'TOP TWO REACH THE SEMIFINALS' : 'REGULAR SEASON.  THE TABLE SEEDS THE CONFERENCE TOURNAMENT.', 8, 240, 464, 7, DIM); shell('OT7   TABLE', out, go('home'));
  }
  function card(s, g, x, y, w) { // two lines, winner bright
    var win = K.winner(g); return box(x, y, w, 23, K.TEAMS[g.a].id === s.me || g.b === s.me ? '#2f3d08' : '#171a21') + [[g.a, g.sa], [g.b, g.sb]].map(function (p, i) { var t = K.TEAMS[p[0]], on = win == null || win === p[0]; return box(x, y + i * 11.5, 3, 11.5, '#' + t.primary) + T(t.name, x + 6, y + 1.5 + i * 11, w - 24, 6.2, on ? '#fff' : '#6d747e') + T(p[1] == null ? '' : p[1], x + w - 20, y + 1.5 + i * 11, 17, 6.2, on ? NEON : '#6d747e', 'right'); }).join('');
  }
  function bracket(s) {
    var out = '', fin = !!s.groups;
    var c = tab === 'diamond' ? 'diamond' : 'gold';
    if (s.phase === 'regular') { shell('OT7   BRACKET', T('THE BRACKET IS SET AFTER ' + K.REG + ' GAMES', 0, 120, 480, 10, '#fff', 'center'), go('home')); return; }
    [['GOLD', 'gold'], ['DIAMOND', 'diamond']].forEach(function (b, i) { out += B(b[0], 8 + i * 78, 32, 74, 18, function () { seen = 'conf'; tab = b[1]; draw(); }, {size: 6.5, fill: seen !== 'finals' && c === b[1] || !fin && c === b[1] ? '#6b8a00' : '#1b1e25'}); });
    if (fin) out += B('OT7 FINALS', 164, 32, 90, 18, function () { seen = 'finals'; draw(); }, {size: 6.5, fill: seen === 'finals' ? '#6b8a00' : '#1b1e25'});
    if (fin && seen === 'finals') {
      out += T('GROUP A', 8, 56, 100, 6.5, NEON) + T('GROUP B', 132, 56, 100, 6.5, NEON) + T('SEMIFINALS', 262, 56, 100, 6.5, NEON) + T('CHAMPIONSHIP', 370, 56, 104, 6.5, NEON);
      [0, 1].forEach(function (k) { s.games.filter(function (g) { return g.stage === 'group' && g.group === k; }).forEach(function (g, i) { out += card(s, g, 8 + k * 124, 68 + i * 27, 118); }); });
      s.games.filter(function (g) { return g.stage === 'semi'; }).forEach(function (g, i) { out += card(s, g, 262, 86 + i * 60, 102); }); s.games.filter(function (g) { return g.stage === 'final'; }).forEach(function (g) { out += card(s, g, 370, 116, 102); });
      if (s.champ != null) out += badge(s.champ, 402, 150, 38);
    } else {
      out += T('WINNERS', 8, 54, 100, 6.5, NEON) + T('ELIMINATION', 8, 162, 100, 6.5, '#ff7a6b') + T('LAST FOUR GO TO THE FINALS', 270, 36, 202, 6, DIM, 'right');
      var of = function (d, t) { return s.games.filter(function (g) { return g.stage === 'conf' && g.conf === c && g.day === d && g.side === t; }); }, put = function (list, x, y, gap) { list.forEach(function (g, i) { out += card(s, g, x, y + i * gap, 90); }); };
      put(of(0, 'w'), 8, 63, 24.5); put(of(1, 'w'), 102, 75, 49); put(of(3, 'w'), 196, 99, 0); put(of(5, 'f'), 380, 128, 0);
      put(of(1, 'l'), 8, 172, 26); put(of(2, 'l'), 102, 172, 26); put(of(3, 'l'), 196, 185, 0); put(of(4, 'l'), 290, 185, 0); if (of(5, 'f').length) out += T('CONFERENCE FINAL', 380, 118, 92, 5.6, '#ffd86b');
    }
    shell('OT7   BRACKET', out, go('home'));
  }
  // ---- Who posted you -------------------------------------------------------------
  var post = null, ROLE = {FAN: '#74e5bd', RIVAL: '#ff7a6b', COACH: '#8fc7ff', TEAMMATE: '#ffd86b'};
  function big(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? Math.round(n / 1e3) + 'K' : n; }
  function mark(p, x, y, z) { if (p.kind === 'nfl') return U.teamLogo('nfl', p.uid - 900000, 'position:absolute;' + U.at(x, y, z, z) + ';object-fit:contain;image-rendering:pixelated;pointer-events:none'); var g = root.RL27BuzzCore.PAGES[p.page]; return box(x, y, z, z, g.color) + T(g.mark, x, y + z * 0.3, z, z * (g.mark.length > 2 ? 0.32 : 0.42), '#fff', 'center'); }
  function posts(s) {
    s.buzz = 0; var F = root.RL27Fans, list = F ? F.wall(h).posts.filter(function (p) { return p.kind === 'nfl' || p.kind === 'page'; }).slice(0, 5) : [], out = '', p = post && list.filter(function (q) { return q.id === post; })[0];
    if (p) {
      p.seen = 1; out += box(8, 34, 464, 50, '#1a1d24') + mark(p, 14, 40, 36) + T(p.who.toUpperCase(), 58, 41, 280, 10, '#8fc7ff') + T(p.tag, 330, 42, 136, 7, DIM, 'right') + T(p.text, 58, 58, 408, 7.5) + T(big(p.likes) + ' LIKES', 330, 71, 136, 7, '#ffd86b', 'right');
      p.re.forEach(function (q, i) { var y = 90 + i * 27; out += box(8, y, 464, 25, i % 2 ? '#14161c' : '#1a1d24') + T(q.role, 14, y + 8, 60, 7, ROLE[q.role]) + T(q.who, 78, y + 8, 116, 7) + T(q.text, 198, y + 8, 268, 7.5); });
      if (p.r) out += T('YOU: ' + p.r.me, 8, 206, 464, 7.5, NEON) + T((p.r.fans ? (p.r.fans > 0 ? '+' : '') + p.r.fans + ' FANS   ' : '') + (p.r.rep ? (p.r.rep > 0 ? '+' : '') + p.r.rep + ' REPUTATION' : ''), 8, 219, 464, 8, p.r.flop ? '#ff7a6b' : '#74e5bd');
      else if (!p.old) F.options(p).forEach(function (o, i) { out += B(o.label, 8 + i * 116, 203, 112, 26, function () { F.reply(h, p, o.id); L.save(L.load(h), h); draw(); }, {size: 7}); });
      shell('OT7   POSTS', out, function () { post = null; draw(); }); return;
    }
    if (!list.length) out += T('NOBODY HAS POSTED YOU YET', 0, 100, 480, 13, '#fff', 'center') + T('PLAY WELL. NFL PLAYERS IN THE CROWD, ESPN, OVERTIME AND BLEACHER REPORT ARE WATCHING.', 0, 124, 480, 7, DIM, 'center');
    list.forEach(function (q, i) { var y = 34 + i * 40; out += B('', 8, y, 464, 37, function () { post = q.id; draw(); }, {fill: q.seen ? '#14161c' : '#2f3d08', label: q.who}) + '<div style="pointer-events:none">' + mark(q, 14, y + 6, 25) + T(q.who.toUpperCase(), 46, y + 6, 220, 8.5, '#8fc7ff') + T(big(q.likes) + ' LIKES   ' + q.re.length + ' COMMENTS', 290, y + 7, 174, 6.5, DIM, 'right') + T(q.text, 46, y + 21, 418, 7) + '</div>'; });
    shell('OT7   POSTS', out, go('home'));
  }
  // ---- The recruits on your club -------------------------------------------------------------
  function squad(s) {
    var out = T('PLAYERS FROM YOUR CLASS.  WIN TOGETHER AND THEY ARE EASIER TO BRING TO YOUR COLLEGE.', 8, 33, 464, 7, DIM);
    s.squad.forEach(function (m, i) { var v = X.trust(h, m.id), y = 48 + i * 34; out += box(8, y, 464, 31, i % 2 ? '#14161c' : '#1a1d24') + badge(s.me, 14, y + 5, 21) + T(m.name.toUpperCase(), 44, y + 5, 190, 10) + T(m.stars + ' STAR ' + m.pos, 44, y + 18, 190, 7, '#ffd86b') + T('TRUST', 260, y + 5, 60, 6.5, DIM) + box(260, y + 16, 200, 7, '#2a2d33') + box(260, y + 16, 200 * v / 40, 7, NEON) + T(v >= 30 ? 'WANTS TO PLAY WITH YOU' : v >= 15 ? 'GOOD FRIENDS' : v ? 'GETTING CLOSE' : 'JUST MET', 300, y + 5, 160, 6.5, v >= 30 ? NEON : '#fff', 'right'); });
    if (s.rival) { var t = K.TEAMS[s.rival.team]; out += box(8, 190, 464, 34, '#2a1614') + badge(t.id, 14, 196, 22) + T('YOUR RIVAL   ' + s.rival.name.toUpperCase(), 44, 196, 260, 9, '#ffb35c') + T(s.rival.pos + '   ' + t.name, 44, 209, 260, 7, '#fff') + T(s.rival.met ? 'YOU ' + (s.rival.me || 0) + ' - ' + (s.rival.him || 0) + ' HIM' : 'NOT MET YET', 320, 202, 142, 9, '#fff', 'right'); }
    shell('OT7   SQUAD', out, go('home'));
  }
  var seen = 'finals';
  function games(s) {
    var list = s.games.filter(function (g) { return g.sa != null && (g.a === s.me || g.b === s.me); }), out = '', name = {regular: 'REG', conf: 'CONF', group: 'GROUP', semi: 'SEMI', final: 'FINAL'}; if (!list.length) out = T('NO GAMES YET', 0, 120, 480, 10, DIM, 'center');
    list.forEach(function (g, i) { var mine = g.a === s.me, us = mine ? g.sa : g.sb, th = mine ? g.sb : g.sa, o = mine ? g.b : g.a, x = 8 + Math.floor(i / 9) * 235, y = 34 + (i % 9) * 22; out += box(x, y, 229, 20, i % 2 ? '#14161c' : '#1a1d24') + T(name[g.stage], x + 5, y + 6, 40, 6.5, DIM) + badge(o, x + 44, y + 3, 14) + T(K.TEAMS[o].name, x + 63, y + 5.5, 104, 7) + T(us > th ? 'W' : 'L', x + 168, y + 5, 14, 8, us > th ? NEON : '#ff7a6b') + T(us + '-' + th, x + 180, y + 5, 44, 8, '#fff', 'right'); });
    var st = s.stats || {}, k = Object.keys(st).filter(function (q) { return st[q] && !/Rate|rate|pct/.test(q); }).slice(0, 6); if (hs() && k.length) out += T('YOU: ' + k.map(function (q) { return Math.round(st[q]) + ' ' + q.replace(/([A-Z])/g, ' $1').toUpperCase(); }).join('   '), 8, 246, 360, 7, NEON);
    if (s.phase !== 'done') out += B('START OVER', 376, 239, 96, 26, function () { sure(s); }, {size: 7});
    shell('OT7   RESULTS', out, go('home'));
  }

  // ---- The trophy: a neon seven on a black block (RL 27's own design) ---------------------------------
  function cup(x, y, z) { var g = S.g, r = function (c, a, b, w, hh) { g.fillStyle = c; g.fillRect(Math.round(x + a * z), Math.round(y + b * z), Math.ceil(w * z), Math.ceil(hh * z)); };
    r('#050608', -13, -8, 26, 8); r('#22262e', -13, -8, 26, 1.5); r('#c6ff00', -9, -5, 18, 2); r('#14161c', -9, -11, 18, 3);
    ['XXXXXXXXXX', 'XXXXXXXXXX', 'XXXXXXXXXX', '......XXXX', '.....XXXX.', '.....XXXX.', '....XXXX..', '....XXXX..', '...XXXX...', '...XXXX...', '..XXXX....', '..XXXX....'].forEach(function (l, j) { l.split('').forEach(function (c, i) { if (c === 'X') r(j === 0 || l[i - 1] !== 'X' ? '#eaff9e' : l[i + 1] !== 'X' ? '#8fb800' : '#c6ff00', -10 + i * 2, -35 + j * 2, 2, 2); }); }); }
  function trophy(s) {
    if (!S || !S.open) return; var t = K.TEAMS[s.me], shirt = '#' + t.primary, alt = '#' + t.secondary, me = null, who = hs(), name = who ? [h.fname, h.lname].join(' ').toUpperCase() : t.name;
    try { me = S.face({map: S.stranger(name, who ? h.skin : null, who ? h.faceX : null, who ? h.faceY : null), pos: who && h.position || 'WR', state: who, shirt: shirt, helmet: shirt}); } catch (_) {}
    S.open({label: 'OT7 championship', scenes: [{hold: 900, sound: 'open', draw: function (q) {
      S.stadium(shirt, q); S.crowd(); S.fade(S.span(q, 100, 400), function () { S.word('OT7 CHAMPIONS', 240, S.H * 0.3, 32, NEON, 'center', 440); S.word(t.name, 240, S.H * 0.3 + 34, 18, '#fff', 'center', 400); }); S.fade(S.span(q, 700, 400), function () { S.word('RECORD ' + wl(K.record(s, s.me)), 240, S.H * 0.3 + 56, 9, '#d9dee6', 'center'); });
    }}, {hold: 1400, sound: 'win', enter: function () { S.confetti([shirt, alt, NEON, '#ffffff'], 120); }, draw: function (q) {
      var k = S.smooth(S.span(q, 300, 1000)), f = S.H - 40; S.stadium(shirt, q); if (me) { S.pic(me, 240, f + 18, 112); } cup(240, f - 84 * k - 8, 1.25); S.crowd();
      S.fade(S.span(q, 1200, 400), function () { S.word(name, 20, S.H * 0.3, 14, '#fff', 'left', 150); S.word('YEAR ' + s.year, 20, S.H * 0.3 + 18, 9, NEON); });
    }}]});
  }
})(typeof window !== 'undefined' ? window : globalThis);
