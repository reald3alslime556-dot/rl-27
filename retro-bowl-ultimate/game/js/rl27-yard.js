/*
 * RL 27 BACKYARD FOOTBALL: five on five, no pads, two captains picking teams.
 *
 * Pick a place, pick your guys one at a time against the other captain, and play to 21.
 * Nobody blocks for the quarterback but the center, so the one rusher has to count three
 * Mississippi first. Cars (or the fence) are out of bounds. Mailboxes, trash cans and
 * garden gnomes are not: run into one and you know about it. In the big backyard a dog
 * lives there and he likes whoever has the ball.
 * Runs on the 7-on-7 rules (rl27-ot7-field.js: no kicks, start on the 40). Rules and cast:
 * rl27-yard-core.js. Pictures: rl27-yard-art.js. Main menu > GAME MODES, career > MORE.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27YardCore, A = root.RL27YardArt, L = root.RL27OT7, D = root.RBDefense, S = root.RL27Stage, C = root.RBC27Career, H = root.RBC27Journey, U = root.RBC27UI, doc = root.document, ID = 'rl27Yard', rnd = Math.random, KEY = 'rl27-yard'; if (!R || !K || !A || !L || !D || !S || !C || !U || root.RL27Yard) return;
  var api = root.RL27Yard = {open: open, start: start, line: line, get game() { return g; }, get draft() { return st; }, dogOdds: 0.4}, g = null, st = null, num = S.num, GROUP = {QB: 1, RB: 2, TE: 3, WR: 4, OL: 5, DL: 6, LB: 7, DB: 8, S: 9}, JOB = {QB: 'QB', RB: 'RB', WR: 'WR', TE: 'WR', DL: 'RUSH', EDGE: 'RUSH', LB: 'LB', DB: 'DB', S: 'S'};
  function list(a) { var l = root.GetWithArray(root.YYASSET_REF(a)) || []; return Object.keys(l).map(function (k) { return l[k]; }).filter(Boolean); }
  function book(v) { try { if (v) root.localStorage.setItem(KEY, JSON.stringify(v)); return JSON.parse(root.localStorage.getItem(KEY) || 'null') || {w: 0, l: 0}; } catch (_) { return {w: 0, l: 0}; } }
  function line() { var b = book(); return b.w || b.l ? 'You are ' + b.w + '-' + b.l + ' out here' : 'Pick teams, no pads, play to 21'; }
  function word(p, t) { try { root.gml_Script_s_fieldtxt(p, p, t); list(0x72).forEach(function (q) { if (q.gmltxt === t) q.gmlcolour = 0x5ad4ff; }); } catch (_) {} }

  // ---- The game -------------------------------------------------------------------------------------------------
  function kits(uid, n, c, d) { return {uid: uid, name: n, badge: n.slice(0, 3), mascot: '', state: '', stateCode: '', city: '', classification: 'BACKYARD', conference: 'BACKYARD', primary: c, secondary: d, grade: 6, kit: {home: [A.HAIR.slice(1), 'B9794E', c, d, '33405C', '33405C', 'B9794E', 'F2F2F2'], away: [A.HAIR.slice(1), 'B9794E', c, d, '5A5648', '5A5648', 'B9794E', 'F2F2F2']}}; }
  function mark(i, c, ch) { var a = doc.createElement('canvas'), k; a.width = a.height = 108; k = a.getContext('2d'); k.fillStyle = '#0a0c12'; k.fillRect(8, 0, 92, 108); k.fillRect(0, 8, 108, 92); k.fillStyle = '#' + c; k.fillRect(12, 6, 84, 96); k.fillRect(6, 12, 96, 84); k.fillStyle = '#fff'; k.font = '64px RBUBoot,RBCOperator8,monospace'; k.textAlign = 'center'; k.textBaseline = 'middle'; k.fillText(ch, 56, 58); L.addMark(970600 + i, a); }
  // teams: [yours, theirs], five each. x: your career, or nothing.
  function start(o) {
    var x = o.x, sheet = null, me = null, was = root.global.rbCareerHS || null; if (L.run) return false;
    if (x) { sheet = root.RL27OneOne.sheet(x); if (!sheet) return false; var job = JOB[x.pos]; if (!job) return false; sheet = Object.assign({}, sheet, {position: x.pos === 'TE' ? 'WR' : x.pos === 'EDGE' ? 'DL' : x.pos}); me = o.teams[0].filter(function (k) { return k.me; })[0]; if (x.setup) root.RL27OneOne.aside(); } else if (was) return false;
    g = {place: K.PLACES[o.place] ? o.place : 'street', teams: o.teams, off: o.teams.map(function (t) { return K.lineup(t, K.OFF, lock(t)); }), def: o.teams.map(function (t) { return K.lineup(t, K.DEF, lock(t)); }), n: 0, hit: {}, dog: null, done: false, dazed: []}; mark(0, 'C8362F', 'R'); mark(1, '2A5DB8', 'B');
    var teams = [kits(970600, 'YOUR CREW', 'C8362F', 'F4F4F8'), kits(970601, 'THE OTHER BLOCK', '2A5DB8', 'F4F4F8')], held = quiet(true);
    var ok = L.play({street: rules, us: 0, them: 1, home: true, stage: 'street', guest: sheet, hub: !!(x && !x.setup), teams: teams, art: {uid: 'yard', name: 'HOME', mascot: 'HOME', primary: '#3A3C44', secondary: '#F4F4F8', crest: null}, dress: function (a, b) { dress(a, 0); dress(b, 1); }, done: function (score) {
      var q = g; g = null; quiet(false, held); count(null); if (was && root.global.rbCareerHS !== was) root.global.rbCareerHS = was; if (was && was.stage !== 'game' && root.RBC27CareerRecruit) try { root.RBC27CareerRecruit.reopen(); } catch (_) {}
      root.setTimeout(function () { finish(q, score, function () { if (x) root.RL27OneOne.home(x); else { if (root.RBC27Home) try { root.RBC27Home.open(); } catch (_) {} if (root.RL27Modes) root.RL27Modes.open(); } }); }, 450);
    }}); if (!ok) { g = null; quiet(false, held); } return ok;
  }
  function lock(t) { var o = null; t.forEach(function (k) { if (k.me) { o = {}; o[k.id] = k.job; } }); return o; }
  // No announcers, no stadium, no crowd, and it is a nice day.
  function quiet(yes, held) {
    var names = ['RL27Commentary', 'RL27Mic', 'RL27Pregame', 'RL27GameDay', 'RL27Pop']; if (yes) { held = {}; names.forEach(function (n) { if (root[n]) { held[n] = root[n].enabled; root[n].enabled = false; } }); try { root.RBC27Night.force(false); } catch (_) {} return held; }
    names.forEach(function (n) { if (root[n] && held && n in held) root[n].enabled = held[n]; }); try { root.RBC27Night.force(null); } catch (_) {}
  }
  Object.keys(root).filter(function (k) { return /^gml_Script_s_sound_(audience|brass)_/.test(k) && typeof root[k] === 'function'; }).forEach(function (k) { var f = root[k], next = function () { if (g) return; return f.apply(this, arguments); }; root[k] = next; try { var i = root.JSON_game.ScriptNames.indexOf(k); if (i >= 0 && root.JSON_game.Scripts[i] === f) root.JSON_game.Scripts[i] = next; } catch (_) {} });
  function dress(l, side) { // everybody at a spot is the man who plays it, so whoever the game sends out there is him
    if (l == null || !root.ds_exists(l, 2)) return; var o = g.off[side], d = g.def[side], who = {QB: o.QB, RB: o.RB, WR: o.WR, TE: o.WR, OL: o.C, DL: d.RUSH, LB: d.LB, DB: d.DB, S: d.S}, at = {};
    for (var i = 0; i < root.ds_list_size(l); i++) { var q = root.ds_list_find_value(l, i); if (!C.exists(q)) continue; var p = num(C.get(q, 'position')), k = Object.keys(GROUP).filter(function (z) { return GROUP[z] === p; })[0], men = who[k]; if (!men) continue; if (C.get(q, 'rb_career_hs') === 1) { at[k] = (at[k] || 0) + 1; C.set(q, 'rl27_kid', 'me'); continue; }
      var free = men.filter(function (m) { return !m.me; }), m = (free.length ? free : men)[(at[k] || 0) % (free.length || men.length)], b = k === 'QB' ? K.throwing(m) : K.bars(m); at[k] = (at[k] || 0) + 1; C.set(q, 'fname', ''); C.set(q, 'lname', m.n); C.set(q, 'rl27_kid', m.id); C.set(q, 'skin', m.skin); Object.keys(b).forEach(function (z) { C.set(q, z, b[z]); }); }
  }
  var rules = {
    word: ' ball. Start by the trash cans.',
    lineup: function (c, each) { // ten men: QB, center, two receivers and a back against a rusher, two corners, a linebacker and a safety
      if (!g || num(c.gmlstate) !== 2) return; var wr = 0, lb = 0, s = 0, gone = [];
      each(0x6c, function (p) { if (!p.gmloffense) return; var k = num(p.gmlposition), own = p.gmlpmap && C.exists(p.gmlpmap) && C.get(p.gmlpmap, 'rb_career_hs') === 1; if (k === 3 || k === 4 && !own && ++wr > 2 - (mine('WR') ? 1 : 0)) gone.push(p); });
      each(0x6d, function (p) { if (p.gmloffense) return; var k = num(p.gmlposition), own = p.gmlpmap && C.exists(p.gmlpmap) && C.get(p.gmlpmap, 'rb_career_hs') === 1; if (k === 7 && !own && ++lb > (mine('LB') ? 0 : 1) || k === 9 && !own && ++s > (mine('S') ? 0 : 1)) gone.push(p); if (k === 6) { p.y = num(c.gmly_scrim, 300); p.x = num(c.gmlx_scrim) + dir(c) * 34; } });
      gone.forEach(function (p) { root.instance_destroy(c, p.id); }); var a = c.rbDefenseAssignments; if (a && a.bySlot) Object.keys(a.bySlot).forEach(function (k) { if (gone.indexOf(a.bySlot[k]) >= 0) a.bySlot[k] = null; }); g.n++; g.steps = 0; g.said = 0; g.hit = {}; g.dazed = []; g.dog = null; g.will = K.PLACES[g.place].dog && rnd() < api.dogOdds; g.c = c;
    }
  };
  function mine(pos) { var r = L.run; return !!(r && r.guest && r.guest.position === pos); }
  function dir(c) { return num(c.gmldrivedir, 1) === -1 ? -1 : 1; }
  var POSTS = []; root.JSON_game.GMObjects.forEach(function (o, i) { if (o && /^obj_goal_(post|stand)$/.test(o.pName)) POSTS.push(i); });
  function step(c) {
    if (!g || !c || !c.gmlteam_score) return; if (g.c !== c) { g.c = c; } if (!g.posts || g.posts !== c) { g.posts = c; POSTS.forEach(function (n) { list(n).forEach(function (q) { if (q.gmlmy_shadow != null) try { root.layer_sprite_alpha(q.gmlmy_shadow, 0); } catch (_) {} }); root.instance_destroy(c, root.YYASSET_REF(n)); }); }
    var h = num(c.gmlhuman_team), sc = [num(c.gmlteam_score[h]), num(c.gmlteam_score[1 - h])]; if (num(c.gmlstate) === 1 && !g.done && K.over(sc)) { g.done = true; count(null); root.gml_Script_s_end_match(c, c, 1); return; }
    var b = D.ball && D.ball(); if (num(c.gmlstate) !== 2 || !b) { count(null); return; } var s = num(b.gmlstate), men = list(0x6c).concat(list(0x6d)); if (s === 2) {
      var line0 = num(c.gmlx_scrim), left = 180 - g.steps, rush = men.filter(function (p) { return !p.gmloffense && num(p.gmlposition) === 6; })[0]; g.steps++; count(left > 0 ? Math.min(3, Math.floor(g.steps / 60) + 1) : 0);
      if (left > 0) men.forEach(function (p) { if (!p.gmloffense && (p.x - line0) * dir(c) < 12) p.x = line0 + dir(c) * 12; }); else if (left === 0 && rush) word(rush, 'HERE I COME!');
    } else count(null);
    if (s === 5) { bump(men, b); if (g.will) dog(b); } if (g.dog) trot(men, b);
    g.dazed = g.dazed.filter(function (q) { q.p.hspeed = num(q.p.hspeed) * 0.5; q.p.vspeed = num(q.p.vspeed) * 0.5; return --q.t > 0 && !q.p.gmldead; });
  }
  var SAY = {box: 'CLANG!', can: 'CRASH!', cone: 'BONK', gnome: 'OW! THE GNOME!', bush: 'IN THE BUSH!', spring: 'SPLASH!'};
  function bump(men, b) { var P = K.PLACES[g.place]; men.forEach(function (p) { if (p.gmldead || num(p.gmlz) > 4 || g.hit[p.id]) return; var t = K.hit(P.things, num(p.x), num(p.y)); if (!t || Math.hypot(num(p.hspeed), num(p.vspeed)) < 0.6) return; g.hit[p.id] = 1; g.dazed.push({p: p, t: t.k === 'cone' ? 8 : t.k === 'spring' ? 12 : 22}); word(p, SAY[t.k]); if (t.k === 'can' || t.k === 'box') try { root.gml_Script_s_sound_post(p, p); } catch (_) {} t.shake = 24; }); }
  function dog(b) { var h = b.gmlholder && b.gmlholder !== -4 && (root.GetWithArray(b.gmlholder) || [])[0]; if (!h) return; g.will = false; var way = num(h.hspeed) < 0 ? -1 : 1; g.dog = {x: Math.max(330, Math.min(2270, num(h.x) + way * 190)), y: 116, vx: 0, vy: 0, f: 0, t: 0, out: false}; }
  function trot(men, b) {
    var q = g.dog, h = b.gmlholder && b.gmlholder !== -4 && (root.GetWithArray(b.gmlholder) || [])[0]; q.t++; if (!q.out && (!h || q.t > 260)) q.out = true; var tx = q.out ? q.x + (q.vx < 0 ? -80 : 80) : num(h.x), ty = q.out ? 540 : num(h.y), dx = tx - q.x, dy = ty - q.y, d = Math.hypot(dx, dy) || 1, v = 2.5; q.vx += (dx / d * v - q.vx) * 0.09; q.vy += (dy / d * v - q.vy) * 0.09; q.x += q.vx; q.y += q.vy; q.f += Math.hypot(q.vx, q.vy) * 0.07;
    if (!q.out && h && d < 13) { q.out = true; g.dazed.push({p: h, t: 26}); word(h, 'THE DOG GOT HIM!'); } if (q.y > 530) g.dog = null;
  }
  R.modifiers('match.step').add(ID, function (v, c) { try { step(c); } catch (e) { console.warn('[RL27] backyard', e); } return v; });

  // ---- What it looks like ------------------------------------------------------------------------------------------------
  var ids = {}; function sprite(k, cv, n, ox, oy) { if (ids[k] == null) ids[k] = root.sprite_add(cv.toDataURL('image/png'), n || 1, false, false, ox || 0, oy || 0); return ids[k]; }
  function ground() {
    if (!g) return; var c = R.controller(); if (!c) return; root.draw_set_alpha(1); root.draw_set_color(16777215); root.draw_sprite_ext(c, sprite('p' + g.place, A.place(g.place)), 0, 0, 0, 2, 2, 0, 16777215, 1);
    var d = num(c.gmldown); if (num(c.gmlstate) === 2 && d >= 1 && d <= 6) { [[num(c.gmlx_scrim), 0xffb070], [d <= 4 ? num(c.gmlx_yards) : 0, 0x5ad4ff]].forEach(function (z) { if (!(z[0] > 300 && z[0] < 2300)) return; root.draw_set_color(z[1]); root.draw_set_alpha(0.75); root.draw_rectangle(z[0] - 1, 120, z[0] + 1, 480, false); }); root.draw_set_alpha(1); root.draw_set_color(16777215); }
    K.PLACES[g.place].things.forEach(function (t) { var s = t.shake > 0 ? Math.sin(t.shake * 1.4) * t.shake * 0.12 : 0; if (t.shake > 0) t.shake--; root.draw_sprite_ext(c, sprite('t' + t.k, A.thing(t.k), 1, 12, 26), 0, t.x + s, t.y, 1.5, 1.5, s * 2, 16777215, 1); });
    if (g.dog) { root.draw_set_alpha(0.28); root.draw_set_color(0); root.draw_ellipse(g.dog.x - 14, g.dog.y - 3, g.dog.x + 14, g.dog.y + 3, false); root.draw_set_alpha(1); root.draw_set_color(16777215); root.draw_sprite_ext(c, sprite('dog', A.dog(), 4, 15, 18), Math.floor(g.dog.f) % 4, g.dog.x, g.dog.y, g.dog.vx < 0 ? -1.4 : 1.4, 1.4, 0, 16777215, 1); }
  }
  (function () { var key = 'gml_Script_s_obj_controller_draw_begin', prev = root[key]; if (typeof prev !== 'function') return; var next = function () { var out = prev.apply(this, arguments); try { ground(); } catch (e) { console.warn('[RL27] backyard art', e); } return out; }; root[key] = next; var J = root.JSON_game; [J.Scripts].concat(J.GMObjects).forEach(function (o) { if (o) Object.keys(o).forEach(function (k) { if (o[k] === prev) o[k] = next; }); }); if (R.layer) R.layer('s_obj_controller_draw_begin', ID, prev); })();
  // No goalposts out here, so no shadow of one, and nobody is working the chains.
  var skip = null; ['draw_sprite', 'draw_sprite_ext'].forEach(function (n) { var f = root[n]; if (typeof f !== 'function') return; root[n] = function (a, id) { if (g) { if (!skip) skip = ['spr_goal_shadow', 'spr_goal_stand', 'spr_goal_post'].map(function (z) { return Number(root.asset_get_index(z)) & 0xffffff; }).concat([339]); if (skip.indexOf(Number(id) & 0xffffff) >= 0) return; } return f.apply(this, arguments); }; });
  var el = null, shown = null;
  function count(n) { // ONE MISSISSIPPI, up in the sky
    if (n === shown) return; shown = n; if (!n) { if (el) el.style.display = 'none'; return; } var r = doc.getElementById('canvas').getBoundingClientRect(), u = Math.min(r.width / 480, r.height / 222); if (!el) { el = doc.createElement('div'); el.id = 'rl27-count'; el.setAttribute('role', 'status'); doc.body.appendChild(el); }
    el.textContent = n + ' MISSISSIPPI'; el.style.cssText = 'position:fixed;z-index:66;pointer-events:none;left:50%;transform:translateX(-50%);top:' + (r.top + 4 * u) + 'px;padding:' + 3 * u + 'px ' + 8 * u + 'px;background:rgba(20,16,12,.82);color:' + ['#fff', '#fff', '#ffd45a', '#ff8f70'][n] + ';white-space:nowrap;font:400 ' + 8 * u + 'px RBUBoot,RBCOperator8,monospace';
  }

  // ---- After -------------------------------------------------------------------------------------------------------------------
  function finish(q, s, back) {
    if (!q || !s) return back(); var win = s[0] > s[1], b = book(); b[win ? 'w' : 'l']++; book(b); var men = q.teams[win ? 0 : 1], pics = men.map(function (k) { return k.me ? null : A.face(k); });
    if (S.open({label: 'Backyard football result', done: back, scenes: [{hold: 1100, sound: win ? 'win' : 'low', enter: function () { if (win) S.confetti(['#e2572b', '#ffd45a', '#3fa55b', '#9fd4ff'], 90); }, draw: function (t) {
      var G = S.g, W = S.W, HH = S.H, k = S.out(S.span(t, 60, 500)), pl = A.place(q.place); G.imageSmoothingEnabled = false; var sh = HH / 300 * 1300; G.drawImage(pl, 300, 0, W * 300 / HH * 0.62, 186, 0, 0, W, HH); G.fillStyle = 'rgba(30,14,30,.42)'; G.fillRect(0, 0, W, HH); S.word(win ? 'YOUR BLOCK' : 'THEIR BLOCK. TODAY.', W / 2, 26, 21, '#ffe08a', 'center', 340); S.word(s[0] + ' - ' + s[1], W / 2, HH * 0.32, 34, '#fff', 'center');
      men.forEach(function (m, i) { var X = W / 2 + (i - 2) * 84, y = HH * 0.86 - Math.round(Math.abs(Math.sin(t / 240 + i)) * (win ? 7 : 3)), f = pics[i]; G.globalAlpha = k; if (f) G.drawImage(f, X - 35, y - 75, 70, 75); else { G.fillStyle = '#ffd45a'; G.fillRect(X - 30, y - 70, 60, 70); S.word('YOU', X, y - 34, 14, '#14161c', 'center'); } G.globalAlpha = 1; S.word(m.n.toUpperCase(), X, HH * 0.86 + 11, 8, '#fff', 'center', 78); }); S.word('YOU ARE ' + b.w + '-' + b.l + ' OUT HERE', W / 2, HH - 9, 7, '#ffe9b0', 'center');
    }}]}) === false) back();
  }

  // ---- Picking ---------------------------------------------------------------------------------------------------------------------
  var page = null, acts = [], at = U.at, gp = U.gp, urls = {};
  function T(t, x, y, w, s, c, al) { return '<div style="position:absolute;pointer-events:none;white-space:nowrap;overflow:hidden;' + at(x, y, w, s + 5) + ';font-size:' + gp(s) + ';line-height:' + gp(s + 5) + ';color:' + (c || '#fff') + ';text-align:' + (al || 'left') + '">' + U.esc(String(t)) + '</div>'; }
  function Wr(t, x, y, w, s, c, al) { return T(t, x, y, w, s, c, al).replace('white-space:nowrap', 'white-space:normal').replace(/;height:[^;"]+/, ';height:auto'); }
  function box(x, y, w, h, c) { return '<div style="position:absolute;pointer-events:none;' + at(x, y, w, h) + ';background:' + c + '"></div>'; }
  function pic(k, x, y, w, h) { var u = urls[k.id] || (urls[k.id] = A.url(A.face(k))); return '<img alt="" src="' + u + '" style="position:absolute;pointer-events:none;image-rendering:pixelated;object-fit:contain;' + at(x, y, w, h) + '">'; }
  function Bn(t, x, y, w, h, fn, fill, s, label) { acts.push(fn); return U.button(t, {attrs: {'data-n': acts.length - 1, 'aria-label': label || t, style: at(x, y, w, h) + ';font-size:' + gp(s || 8) + (fill ? ';background:' + fill : '')}}); }
  function open(x) {
    st = {x: x || null, step: 'place', place: 'street', teams: [[], []], left: K.KIDS.slice(), turn: 0, busy: false, look: null}; if (x) st.teams[0].push({id: 'me', me: 1, n: root.RL27OneOne.career(x, 'WR').n.split(' ').slice(-1)[0], job: JOB[x.pos], b: own(x), skin: 1, shirt: '#C8362F'});
    if (!page) { page = doc.createElement('div'); page.id = 'rl27-yard'; page.className = 'rbc-ui-screen'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Backyard football'); page.style.cssText = 'z-index:2147483610;--rbc-ui-fill:#1a2418;background:#1a2418;color:#fff'; page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'), f = b && acts[Number(b.dataset.n)]; if (f) f(); }); ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); doc.body.appendChild(page); }
    page.style.display = 'flex'; draw();
  }
  function own(x) { var v = Math.max(5, Math.min(9, Math.round(num(x.s.ability, 3) * 1.6 + 1))); var big = ['DL', 'EDGE', 'LB'].indexOf(x.pos) >= 0; return [big ? v - 1 : v, big ? v : 3, big ? 4 : v, v, x.pos === 'QB' ? 9 : 4]; }
  function shut() { if (page) { page.style.display = 'none'; page.innerHTML = ''; } }
  function out() { var x = st.x; shut(); st = null; if (x) { if (x.setup) root.RL27OneOne.home(x); } }
  function crop(id) { var k = 'c' + id; if (urls[k]) return urls[k]; var c = doc.createElement('canvas'); c.width = 260; c.height = 118; c.getContext('2d').drawImage(A.place(id), 560, 8, 260, 118, 0, 0, 260, 118); return urls[k] = c.toDataURL('image/png'); }
  function head(t, s, back) { return box(0, 0, 480, 28, '#0d130c') + T(t, 12, 6, 240, 12, '#ffd45a') + T(s, 214, 10, 192, 6, '#cfe0c4', 'right') + box(0, 28, 480, 1.5, '#8fce6a') + Bn('BACK', 414, 5, 58, 19, back, null, 7); }
  function take(k) { if (st.busy || st.teams[0].length >= K.SIDE) return; st.teams[0].push(k); st.left = st.left.filter(function (q) { return q !== k; }); st.look = null; theirs(); }
  function theirs() { if (st.teams[1].length >= K.SIDE) { st.step = 'ready'; return draw(); } st.busy = true; draw(); var mineNow = st; root.setTimeout(function () { if (st !== mineNow) return; var k = K.pick(st.left, st.teams[1], rnd); st.teams[1].push(k); st.left = st.left.filter(function (q) { return q !== k; }); st.last = k; st.busy = false; if (st.teams[0].length >= K.SIDE && st.teams[1].length < K.SIDE) return theirs(); if (st.teams[0].length >= K.SIDE) st.step = 'ready'; draw(); }, 620); }
  function draw() {
    acts = []; var o = '', b = book(); if (st.step === 'place') {
      o = head('BACKYARD FOOTBALL', b.w || b.l ? 'YOU ARE ' + b.w + '-' + b.l + ' OUT HERE' : '5 ON 5. FIRST TO 21.', out) + T('WHERE ARE WE PLAYING?', 0, 36, 480, 10, '#fff', 'center'); ['street', 'yard'].forEach(function (id, i) { var P = K.PLACES[id], X = 12 + i * 232; o += Bn('', X, 58, 224, 170, function () { st.place = id; st.step = 'draft'; draw(); }, '#24331f', 8, P.n) + '<img alt="" src="' + crop(id) + '" style="position:absolute;pointer-events:none;image-rendering:pixelated;object-fit:cover;' + at(X + 4, 62, 216, 100) + '">' + T(P.n, X + 4, 170, 216, 13, '#ffd45a', 'center') + Wr(P.d, X + 8, 190, 208, 6, '#fff', 'center') + T(id === 'yard' ? 'Grass. A little slower.' : 'Pavement. Fast.', X + 4, 214, 216, 6, '#ffd45a', 'center'); }); o += T('Count to three Mississippi before you rush. No kicking.', 0, 240, 480, 7, '#cfe0c4', 'center');
    } else if (st.step === 'draft') {
      var left = K.SIDE - st.teams[0].length; o = head('PICK YOUR GUYS', st.busy ? 'THEY ARE THINKING...' : left + (left === 1 ? ' PICK LEFT' : ' PICKS LEFT'), function () { st.step = 'place'; st.teams = [st.teams[0].filter(function (k) { return k.me; }), []]; st.left = K.KIDS.slice(); st.look = null; draw(); });
      [0, 1].forEach(function (i) { var X = i ? 404 : 8; o += box(X, 34, 68, 230, i ? '#1b2a45' : '#451f1c') + T(i ? 'THEM' : 'YOU', X, 37, 68, 8, i ? '#9fc4ff' : '#ffb0a0', 'center'); for (var n = 0; n < K.SIDE; n++) { var k = st.teams[i][n], y = 52 + n * 42; o += box(X + 4, y, 60, 39, 'rgba(0,0,0,.28)'); if (k) o += (k.me ? box(X + 21, y + 3, 26, 25, '#ffd45a') + T('YOU', X + 21, y + 9, 26, 8, '#14161c', 'center') : pic(k, X + 19, y + 1, 30, 28)) + T(k.n, X + 4, y + 28, 60, 6.5, '#fff', 'center'); } });
      st.left.forEach(function (k, i) { var X = 82 + i % 4 * 80, y = 34 + Math.floor(i / 4) * 58, sel = st.look === k; o += Bn('', X, y, 76, 55, function () { if (st.busy) return; if (st.look === k) take(k); else { st.look = k; draw(); } }, sel ? '#3f6a2f' : '#24331f', 8, k.n) + pic(k, X + 21, y + 3, 34, 36) + T(k.n, X + 3, y + 41, 70, 7.5, sel ? '#ffd45a' : '#fff', 'center'); });
      var q = st.look; o += box(82, 210, 316, 54, '#0d130c'); if (q) { o += T(q.n, 90, 217, 92, 9, '#ffd45a') + Wr(q.d, 184, 213, 126, 5.5, '#cfe0c4'); [['SPD', 0], ['STR', 1], ['HANDS', 2], ['ARM', 4]].forEach(function (z, i) { var X = 90 + i * 54; o += T(z[0], X, 249, 32, 6, '#cfe0c4') + T(q.b[z[1]], X + 32, 247, 20, 9, q.b[z[1]] >= 8 ? '#8fe08a' : '#fff'); }); o += Bn('TAKE HIM', 314, 218, 78, 38, function () { take(q); }, '#1f7a4c', 9); } else o += T(st.last ? 'They took ' + st.last.n + '. Your turn.' : 'You pick first. Tap a guy to see what he does.', 82, 230, 316, 8.5, '#fff', 'center');
    } else {
      var off = K.lineup(st.teams[0], K.OFF, lock(st.teams[0])), def = K.lineup(st.teams[0], K.DEF, lock(st.teams[0])); o = head('YOUR CREW', K.PLACES[st.place].n, function () { open(st.x); }); [[off, 'WHEN YOU HAVE IT', ['QB', 'C', 'WR', 'RB'], {QB: 'THROWS', C: 'SNAPS IT', WR: 'GOES OUT', RB: 'RUNS IT'}, 36], [def, 'WHEN THEY HAVE IT', ['RUSH', 'DB', 'LB', 'S'], {RUSH: 'COUNTS TO 3', DB: 'COVERS', LB: 'MIDDLE', S: 'LAST MAN'}, 130]].forEach(function (z) { o += T(z[1], 14, z[4], 200, 8.5, '#ffd45a'); var n = 0; z[2].forEach(function (j) { (z[0][j] || []).forEach(function (k) { var X = 12 + n++ * 92; o += box(X, z[4] + 16, 88, 72, '#24331f') + (k.me ? box(X + 28, z[4] + 20, 32, 34, '#ffd45a') + T('YOU', X + 28, z[4] + 30, 32, 9, '#14161c', 'center') : pic(k, X + 25, z[4] + 18, 38, 38)) + T(k.n, X, z[4] + 57, 88, 8, '#fff', 'center') + T(z[3][j], X, z[4] + 73, 88, 6, '#cfe0c4', 'center'); }); }); });
      o += Bn('LET\'S PLAY', 150, 228, 180, 36, function () { var q = st; shut(); if (!start({x: q.x, place: q.place, teams: q.teams})) { page.style.display = 'flex'; draw(); } }, '#1f7a4c', 12);
    }
    page.innerHTML = '<div class="rbc-ui-stage">' + o + '</div>';
  }
  if (root.RL27Modes) root.RL27Modes.add({id: 'yard', n: 5, t: 'BACKYARD', d: '5 ON 5 IN THE STREET', c: '#4e8a3f', fresh: 1, ink: {k: '#0a0c12', r: '#c8362f', w: '#f4f4f8', g: '#8a8f9c', b: '#2a5db8', n: '#6b4430', t: '#ecb78f', a: '#4e5058', y: '#ffd45a', h: '#5b3a22', d: '#a86c48', v: '#82b0cc'}, art: ['......dddddddddd........', '.....dhhhhhhhhhhd.......', '....wwwwwwwwwwwwww......', '....wvvwwrrwwvvwww......', '....wvvwwrrwwvvwww......', '....wwwwwrrwwwwwww......', 'aaaaaaaaaaaaaaaaaaaaaaaa', 'aaaakkaaaaaaaaaaahhaaaaa', 'aaaannaaaaaaaaaaattaaaaa', 'aaarrrraaaaayyaabbbbaaaa', 'aaanrrnaaaaaaaaatbbtaaaa', 'aaaaggaaaaaaaaaaaggaaaaa', 'aaawaawaaaaaaaaawaawaaaa'], open: function () { open(); }});
})(typeof window !== 'undefined' ? window : globalThis);
