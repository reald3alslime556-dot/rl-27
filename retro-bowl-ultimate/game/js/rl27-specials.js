/*
 * RL 27 LEGEND GAME and MASCOT GAME: one ordinary eleven-a-side game each.
 *
 * AFC legends against NFC legends, or Team Fur against Team Feathers with real
 * mascot heads on. Main menu, or MORE > GAME MODES in career, where your own
 * player can suit up with them. Rosters and heads: rl27-specials-core.js.
 * The game runs on the scratch match engine (rl27-ot7.js, plain: true).
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27SpecialsCore, L = root.RL27OT7, S = root.RL27Stage, C = root.RBC27Career, H = root.RBC27Journey, U = root.RBC27UI, doc = root.document; if (!R || !K || !L || !S || !C || !U || root.RL27Specials) return;
  var api = root.RL27Specials = {open: open, get live() { return live; }, heads: 0}, live = null, num = S.num, GROUP = {QB: 1, RB: 2, TE: 3, WR: 4, OL: 5, DL: 6, LB: 7, DB: 8, S: 9, K: 10};
  function kits(uid, n, badge, c, d, helmet, mask, skin) { return {uid: uid, name: n, badge: badge, mascot: '', state: '', stateCode: '', city: '', classification: 'EXHIBITION', conference: 'EXHIBITION', primary: c, secondary: d, grade: 9.4, kit: {home: [helmet, mask, c, 'FFFFFF', 'FFFFFF', c, skin, '14141C'], away: [helmet, mask, 'FFFFFF', c, c, 'FFFFFF', skin, '14141C']}}; }
  var MODE = {
    legends: {title: 'LEGEND GAME', line: 'RETIRED GREATS, ALL IN THEIR PRIME', teams: [kits(970501, 'AFC LEGENDS', 'AFC', 'A3142B', 'E7C15A', 'E7C15A', '14141C', 'FFFFFF'), kits(970502, 'NFC LEGENDS', 'NFC', '123C86', 'C9D3E0', 'C9D3E0', '14141C', 'FFFFFF')], men: K.LEGENDS, art: ['LEGENDS', '#101218', '#E7C15A']},
    mascots: {title: 'MASCOT GAME', line: 'BIG HEADS. REAL TACKLES.', teams: [kits(970511, 'TEAM FUR', 'FUR', 'B4541B', 'FFD9A0', '6E4527', '4B2D18', '6E4527'), kits(970512, 'TEAM FEATHERS', 'FTH', '0E7C86', 'FFE27A', '3F8E45', '2A6330', 'F2A72B')], men: K.MASCOTS, art: ['MASCOTS', '#1C2A1E', '#FFD45A']}
  };
  function face(n) { var a = doc.createElement('canvas'), g; a.width = 12; a.height = 11; g = a.getContext('2d'); K.head(n).forEach(function (p) { g.fillStyle = p[2]; g.fillRect(p[0], p[1], 1, 1); }); return a; }
  function big(c, n) { var a = doc.createElement('canvas'), g; a.width = a.height = n; g = a.getContext('2d'); g.imageSmoothingEnabled = false; var k = Math.floor(n / 12); g.drawImage(c, Math.floor((n - 12 * k) / 2), Math.floor((n - 11 * k) / 2), 12 * k, 11 * k); return a; }
  var STAR = '.....aa.....|.....aa.....|....aaaa....|aaaaaaaaaaaa|.aaaaaaaaaa.|..aaaaaaaa..|...aaaaaa...|..aaaaaaaa..|..aaa..aaa..|.aaa....aaa.|.a........a.', PAW = '...aa..aa...|...aa..aa...|aa.aa..aa.aa|aa........aa|aa..aaaa..aa|...aaaaaa...|..aaaaaaaa..|..aaaaaaaa..|..aaaaaaaa..|...aa..aa...|............';
  function shape(t, c) { var a = doc.createElement('canvas'), g; a.width = 12; a.height = 11; g = a.getContext('2d'); g.fillStyle = c; t.split('|').forEach(function (r, y) { r.split('').forEach(function (v, x) { if (v === 'a') g.fillRect(x, y, 1, 1); }); }); return a; }
  Object.keys(MODE).forEach(function (k) { MODE[k].teams.forEach(function (t, i) { var c = doc.createElement('canvas'), g; c.width = c.height = 108; g = c.getContext('2d'); if (k === 'mascots') g.drawImage(big(face(i ? 'eagle' : 'bear'), 108), 0, 0); else { g.fillStyle = '#0a0c12'; g.fillRect(9, 0, 90, 108); g.fillRect(0, 9, 108, 90); g.fillStyle = '#' + t.primary; g.fillRect(9, 9, 90, 90); g.drawImage(big(shape(STAR, '#' + t.secondary), 84), 12, 12); } L.addMark(t.uid, c); MODE[k]['mark' + i] = c; }); });

  function dress(list, team, tag) {
    if (list == null || !root.ds_exists(list, 2)) return; Object.keys(GROUP).forEach(function (g) {
      var men = team[g] || [], n = 0; for (var i = 0; i < root.ds_list_size(list); i++) { var q = root.ds_list_find_value(list, i); if (!C.exists(q) || num(C.get(q, 'position')) !== GROUP[g]) continue; if (C.get(q, 'rb_career_hs') === 1) { if (tag) C.set(q, 'rl27_head', men[0].head); continue; } var p = men[n % men.length], w = p.name.split(' '), extra = n >= men.length, r = extra ? 7 : Math.max(8, Math.min(10, Math.round((p.ovr - 38) / 6))); n++; C.set(q, 'fname', w[0]); C.set(q, 'lname', w.slice(1).join(' ')); if (extra) C.set(q, 'fname', w[0].charAt(0) + 'J'); ['skill', 'speed', 'strength', 'stamina'].forEach(function (k) { C.set(q, k, r); }); C.set(q, 'skin', p.skin); if (p.head) C.set(q, 'rl27_head', p.head); }
    });
  }
  function kick(mode, us, x) {
    var M = MODE[mode], was = root.global.rbCareerHS || null, sheet = x && root.RL27OneOne ? root.RL27OneOne.sheet(x) : null, mine = !!sheet; if (!x && was) return false; if (x && !mine) return false; live = {mode: mode, us: us}; if (x && x.setup) root.RL27OneOne.aside();
    var ok = L.play({us: us, them: 1 - us, home: true, stage: 'regular', plain: true, guest: sheet, hub: !!(x && !x.setup), key: null, teams: M.teams, art: {uid: mode, name: M.art[0], mascot: M.art[0], primary: M.art[1], secondary: M.art[2], crest: big(shape(mode === 'legends' ? STAR : PAW, M.art[2]), 104)}, dress: function (a, b) { var tag = mode === 'mascots'; dress(a, M.men[us], tag); dress(b, M.men[1 - us], tag); }, done: function (score) {
      live = null; if (was && root.global.rbCareerHS !== was) root.global.rbCareerHS = was; if (was && was.stage !== 'game' && root.RBC27CareerRecruit) try { root.RBC27CareerRecruit.reopen(); } catch (_) {}
      root.setTimeout(function () { var back = function () { if (x) root.RL27OneOne.home(x); else if (root.RBC27Home) try { root.RBC27Home.open(); } catch (_) {} }; if (!score || score[0] === score[1] && !score[0]) return back(); finish(M, mode, us, score, back); }, 450);
    }}); if (!ok) live = null; return ok;
  }
  function finish(M, mode, us, s, done) {
    var win = s[0] > s[1], w = win ? us : 1 - us, t = M.teams[w], heads = mode === 'mascots' ? ['QB', 'RB', 'TE', 'LB', 'DB', 'DL'].map(function (g) { return face(M.men[w][g][0].head); }) : null;
    S.open({label: M.title + ' result', scenes: [{hold: 1000, sound: win ? 'win' : 'low', enter: function () { S.confetti(['#' + t.primary, '#' + t.secondary, '#ffffff'], 130); }, draw: function (n) {
      var HH = S.H, k = S.out(S.span(n, 60, 500)); S.stadium('#' + t.primary, n); S.badge(L.logo(t.uid), 240, HH * 0.36, 36 + 44 * k); S.word(t.name + (/S$/.test(t.name) ? ' WIN' : ' WINS'), 240, HH * 0.1, 22, '#ffe08a', 'center', 430); S.word(s[0] + ' - ' + s[1], 240, HH * 0.62, 34, '#fff', 'center');
      if (heads) heads.forEach(function (h, i) { S.g.imageSmoothingEnabled = false; S.g.drawImage(h, 54 + i * 64, HH * 0.76 - Math.round(Math.abs(Math.sin(n / 260 + i)) * 8), 48, 44); }); else S.word(['QB', 'RB', 'WR'].map(function (g) { return M.men[w][g][0].name.split(' ').slice(1).join(' ').toUpperCase(); }).join('  '), 240, HH * 0.82, 11, '#fff', 'center', 430);
    }}], done: done});
  }

  // ---- The heads, drawn right after each player -----------------------------------------------------
  var ids = {}, man = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), draw = man && man.DrawEvent;
  function id(n) { if (ids[n] == null) ids[n] = root.sprite_add(face(n).toDataURL('image/png'), 1, false, false, 6, 6); return ids[n]; }
  if (typeof draw === 'function') man.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) {
    var out = draw.apply(this, arguments); if (!live || live.mode !== 'mascots') return out;
    try { var n = p.gmlpmap && p.gmlpmap !== -4 && C.exists(p.gmlpmap) ? C.get(p.gmlpmap, 'rl27_head') : null; if (!n || !K.ART[n]) return out; var q = K.spot(p.sprite_index, p.image_index) || [0.5, -12.5], sx = num(p.image_xscale, 2), sy = num(p.image_yscale, 2), h = id(n); if (h >= 0) { root.draw_sprite_ext(p, h, 0, num(p.x) + q[0] * sx, num(p.y) - num(p.gmlz) + (q[1] - 1) * sy, sx, sy, 0, 16777215, 1); api.heads++; } } catch (e) { live = null; console.warn('[RL27] mascot heads', e); } return out;
  };

  // ---- Pick a side --------------------------------------------------------------------------------------
  var page = null, st = null, acts = [], at = U.at, gp = U.gp;
  function T(t, x, y, w, s, c, al) { return '<div style="position:absolute;pointer-events:none;white-space:nowrap;overflow:hidden;' + at(x, y, w, s + 5) + ';font-size:' + gp(s) + ';line-height:' + gp(s + 5) + ';color:' + (c || '#fff') + ';text-align:' + (al || 'left') + '">' + U.esc(String(t)) + '</div>'; }
  function box(x, y, w, h, c) { return '<div style="position:absolute;pointer-events:none;' + at(x, y, w, h) + ';background:' + c + '"></div>'; }
  function pic(c, x, y, w, h) { return '<img alt="" src="' + c.toDataURL('image/png') + '" style="position:absolute;pointer-events:none;image-rendering:pixelated;object-fit:contain;' + at(x, y, w, h) + '">'; }
  function Bn(t, x, y, w, h, fn, fill, s) { acts.push(fn); return U.button(t, {attrs: {'data-n': acts.length - 1, style: at(x, y, w, h) + ';font-size:' + gp(s || 8) + (fill ? ';background:' + fill : '')}}); }
  function open(mode, x) {
    st = {mode: MODE[mode] ? mode : 'legends', x: x || null}; if (!page) { page = doc.createElement('div'); page.id = 'rl27-special'; page.className = 'rbc-ui-screen'; page.setAttribute('role', 'dialog'); page.style.cssText = 'z-index:2147483610;--rbc-ui-fill:#11131b;background:#11131b;color:#fff'; page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('button'), f = b && acts[Number(b.dataset.n)]; if (f) f(); }); ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); doc.body.appendChild(page); }
    page.setAttribute('aria-label', MODE[st.mode].title); page.style.display = 'flex'; render();
  }
  function shut() { page.style.display = 'none'; page.innerHTML = ''; }
  function render() {
    acts = []; var M = MODE[st.mode], out = box(0, 0, 480, 28, '#000') + T(M.title, 12, 6, 200, 12, '#ffd45a') + T(M.line, 190, 9, 216, 7, '#cbc4df', 'right') + box(0, 28, 480, 1.5, '#ffd45a') + Bn('BACK', 414, 5, 58, 19, shut, null, 7);
    M.teams.forEach(function (t, i) {
      var X = 10 + i * 234, y = 82; out += box(X, 36, 226, 224, '#1b1f2c') + box(X, 36, 226, 40, '#' + t.primary) + pic(M['mark' + i], X + 6, 39, 34, 34) + T(t.name, X + 46, 47, 176, 12, '#fff');
      [['QB', 1], ['RB', 2], ['WR', 2], ['TE', 1], ['OL', 2], ['DL', 2], ['LB', 2], ['DB', 2], ['S', 1], ['K', 1]].forEach(function (g) { var men = M.men[i][g[0]].slice(0, g[1]), k = st.mode === 'mascots'; if (k) men = men.slice(0, 1); out += T(g[0], X + 8, y, 24, 7.5, '#ffd45a'); if (k) out += pic(face(men[0].head), X + 32, y - 1, 15, 14); out += T(men.map(function (p) { return p.name; }).join(', ').toUpperCase(), X + (k ? 52 : 32), y, k ? 168 : 190, men.length > 1 ? 6 : 7.5); y += 14.6; });
      out += Bn(st.x ? 'SUIT UP WITH THEM' : 'PLAY AS ' + (st.mode === 'legends' ? t.badge : t.name), X + 8, 232, 210, 23, function () { var x = st.x; shut(); if (!kick(st.mode, i, x)) { page.style.display = 'flex'; render(); } }, '#1f7a4c', 8);
    });
    page.innerHTML = '<div class="rbc-ui-stage">' + out + '</div>';
  }
})(typeof window !== 'undefined' ? window : globalThis);
