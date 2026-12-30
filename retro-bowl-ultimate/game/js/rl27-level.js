/*
 * RL 27 difficulty in a career.
 *
 * NFL career games used to ignore your setting: every one was played on Pro
 * with Realism off (dynasty/franchise-match). Now they use what you picked.
 * With Realism on, a good NFL team no longer turns the league easy: an NFL
 * opponent never plays below an even game for your level (floor).
 *
 * A fifth level sits above MVP / Heisman: HALL OF FAME (LEGEND in college and
 * high school). It is MVP with faster, stronger opponents (buff).
 *
 * Where to change it: the wrench at the top left of every career page,
 * SETTINGS on the pause screen, and one question when you reach the NFL.
 * The level is kept in the career (level27); 5 sits on the engine's own 4.
 */
(function (root) {
  'use strict';
  var NAMES = [['', 'EASY', 'MEDIUM', 'ALL-AMERICAN', 'HEISMAN', 'LEGEND'], ['', 'ROOKIE', 'PRO', 'ALL-PRO', 'MVP', 'HALL OF FAME']], BUFF = 1.09;
  function name(n, pro) { return NAMES[pro ? 1 : 0][n] || ''; }
  if (typeof module !== 'undefined' && module.exports) module.exports = {name: name, NAMES: NAMES, BUFF: BUFF};
  var R = root && root.RBC27, C = root && root.RBC27Career, U = root && root.RBC27UI; if (!R || !C || !U || root.RL27Level) return;
  var api = root.RL27Level = {enabled: true, name: name, get: get, set: set, buff: buff, floor: floor, pro: pro, open: open, seen: ''}, el = null, menu = false;
  function D() { return root.RBC27Difficulty; }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function hs() { var h = root.global && root.global.rbCareerHS; return h || null; }
  function state() { try { var h = hs(); if (h) return h; var m = C.master(); return m && C.playerSeason(m) && !(root.global && root.global.rbCollegeExhibition) ? C.state(m) : MENU; } catch (_) { return MENU; } }
  // With no career open (OT7 and exhibitions from the menu) the level is kept on this device.
  var MENU = {get level27() { try { return num(root.localStorage.getItem('rl27-level')); } catch (_) { return 0; } }, set level27(v) { try { root.localStorage.setItem('rl27-level', v); } catch (_) {} }};
  function pro() { try { var m = C.master(), L = root.RBC27ProLeague; return !hs() && !!(L && C.playerSeason(m) && L.careerStatus(m)); } catch (_) { return false; } }
  // 1-5 as you picked it, whatever Realism does with it.
  function get(s) { s = s || state(); var h = hs(), n = s && s === h && num(h.difficulty) || (D() ? D().setting() : 2); return n === 4 && s && s.level27 === 5 ? 5 : n; }
  function set(n) { // a level is a level: Realism goes off, or it would re-rate every opponent
    var s = state(), h = hs(), d = D(); if (!d || !(n >= 1 && n <= 5)) return; if (d.realismOn()) d.toggleRealism(); d.set(Math.min(4, n)); if (s) { s.level27 = n; if (s === h) { h.difficulty = Math.min(4, n); h.realism = false; } }
  }
  function realism(v) { var h = hs(), d = D(); if (d && d.realismOn() !== v) d.toggleRealism(); if (h) h.realism = v; }
  function top() { var d = D(); if (!api.enabled || R.online() || !d || d.realismOn() || d.setting() !== 4) return false; var s = state(); return !!(s && s.level27 === 5); }
  // gameplay-ratings teamBuff: the computer's speed and strength at the fifth level.
  function buff(level) { return level === 4 && top() ? BUFF : 1; }
  // realism.js level(): in an NFL career game nobody plays below an even matchup.
  function floor(even) { var F = root.RBC27FranchiseMatch; return api.enabled && F && F.active() && !F.coachMode() && pro() ? Math.max(1, Math.min(4, even)) : 0; }

  // ---- Settings in the middle of a game ----------------------------------------------------------------------------
  function mine() { return api.enabled && !R.online(); } // any game against the computer: career, OT7, exhibition, dynasty
  function opt(k, v) { var m = C.master(), map = m && m.gmlmap_options; if (map == null) return 0; if (v !== undefined) { C.set(map, k, v); root.gml_Script_s_save_options(m, m); } return C.get(map, k); }
  function length() { var h = hs(), m = C.master(); return 2 + num(h ? h.matchLength : m && m.gmlop_matchlength); }
  // Left, right or both ways. An exhibition keeps its own; a career and OT7 share one.
  function way(v) {
    var o = root.RL27OT7; if (o && o.live) return v === undefined ? o.direction() : o.direction(v); var g = root.global, h = hs(), ex = g && g.gmlexhibition && !menu;
    if (v !== undefined) { if (ex && h) C.set(C.master().gmlmap_options, 'exh_op_drivedir', v); return opt(ex && !h ? 'exh_op_drivedir' : 'op_drivedir', v); }
    var d = Number(opt(ex && !h ? 'exh_op_drivedir' : 'op_drivedir')); return d === -1 || d === 0 ? d : 1;
  }
  function yes(v) { return v === true || v === 1 || v === 'true' || v === '1'; }
  function open(where) {
    var doc = root.document; menu = where === 'menu'; if (!el) { el = doc.createElement('div'); el.id = 'rl27-level'; el.className = 'rbc-ui-screen'; el.style.cssText = 'z-index:2147483630;--rbc-ui-fill:#392751;color:#fff'; doc.body.appendChild(el); el.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-l]'); if (b) tap(b.dataset.l); }); ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(function (k) { el.addEventListener(k, function (e) { e.stopPropagation(); }); }); }
    draw(); el.style.display = 'flex'; doc.body.classList.add('rl27-show'); if (!doc.getElementById('rl27-level-css')) { var css = doc.createElement('style'); css.id = 'rl27-level-css'; css.textContent = 'body.rl27-show #rbc-scorebug,body.rl27-show #rl27-ot7-bug{visibility:hidden!important}'; doc.head.appendChild(css); }
  }
  function draw() {
    var at = U.at, d = D(), real = d.realismOn(), n = get(), p = pro(), out = U.header('GAME SETTINGS', {badges: false}); function t(s, x, y, w, size, c, al) { return '<div style="position:absolute;' + at(x, y, w, 14) + ';font-size:' + U.gp(size) + ';line-height:' + U.gp(14) + ';text-align:' + (al || 'left') + ';color:' + (c || '#fff') + '">' + s + '</div>'; }
    function b(label, x, y, w, h, act, on, size) { return U.button(label, {cls: on ? 'rbc-ui-pick' : '', attrs: {'data-l': act, 'aria-pressed': !!on, style: at(x, y, w, h) + ';font-size:' + U.gp(size || 8)}}); }
    out += t('DIFFICULTY', 16, 40, 120, 10, '#ffda76') + t(real ? 'REALISM IS SETTING IT. TAP A LEVEL TO LOCK ONE IN.' : 'EVERY PLAY IS AT THIS LEVEL.', 140, 40, 324, 7, '#cbc4df', 'right');
    for (var i = 1; i <= 5; i++) out += b(name(i, p), 16 + (i - 1) * 90, 58, 86, 40, 'n' + i, !real && n === i, i === 5 && p || i === 3 && !p ? 6.4 : 8);
    [['REALISM', real, 'real'], ['QUARTERS', length() + ' MIN', 'len'], ['CAM ZOOM', yes(opt('op_zoom')), 'zoom'], ['TOUCH STICK', root.RBC27Settings && root.RBC27Settings.get('touchStick'), 'stick'], ['ANNOUNCERS', root.RBC27Settings && root.RBC27Settings.get('announcers'), 'talk'], ['REPLAYS', ['OFF', 'DYNAMIC', 'ALWAYS'][root.RBC27Replays ? root.RBC27Replays.mode() : 0], 'rep'], ['SCORE GOING', ['LEFT', 'BOTH WAYS', 'RIGHT'][way() + 1], 'way']].forEach(function (r, k) { var x = 16 + k % 2 * 230, y = 104 + (k >> 1) * 28; out += t(r[0], x, y + 6, 114, 9) + b(typeof r[1] === 'string' ? r[1] : r[1] ? 'ON' : 'OFF', x + 116, y, 98, 25, r[2]); });
    out += b(menu ? 'DONE' : 'BACK TO THE GAME', 130, 219, 220, 38, 'back', true, 10); el.innerHTML = '<div class="rbc-ui-stage">' + out + '</div>';
  }
  function tap(a) {
    try { var S = root.RBC27Settings, m = C.master(); if (a === 'back') { el.style.display = 'none'; root.document.body.classList.remove('rl27-show'); return; } if (a[0] === 'n') set(num(a.slice(1))); else if (a === 'real') realism(!D().realismOn()); else if (a === 'len') { var h = hs(), v = S.nextMatchLength(num(h ? h.matchLength : m.gmlop_matchlength)); m.gmlop_matchlength = v; if (h) h.matchLength = v; } else if (a === 'way') { var w = way(); way(w === 1 ? -1 : w === -1 ? 0 : 1); } else if (a === 'rep') opt('op_replays', (root.RBC27Replays.mode() + 1) % 3); else if (a === 'zoom') opt('op_zoom', !yes(opt('op_zoom'))); else if (a === 'stick') S.set('touchStick', !S.get('touchStick'), m); else if (a === 'talk') S.set('announcers', !S.get('announcers'), m); } catch (e) { console.warn('[RL27] settings', e); } draw();
  }
  R.modifiers('pause.buttons').add('rl27/level', function (_, ctx) {
    if (!mine()) return; var gw = num(root.display_get_gui_width()), w = gw < 480 ? 62 : 90, b = root.yyInst(ctx.inst, ctx.other, root.instance_create_layer(gw - w - (gw < 480 ? 4 : 10), 30, ctx.layer, root.YYASSET_REF(0x14))); if (!b) return;
    b.image_xscale = w / Number(b.sprite_width || 1); b.gmltext = 'SETTINGS'; b.gmlgp_allowed = 3; b.gmlonClickAction = function () { open(); };
  });

  // ---- The question, once, in the NFL ---------------------------------------------------------------------------------
  var S = root.RL27Stage, H = root.RBC27Journey; if (S && H) S.wait('level27', function () {
    var x = H.context && H.context(); if (!api.enabled || !x || x.preview || x.setup || !x.pro || !x.pro.player || x.pro.club < 0 || x.j.retired || x.s.asked27) return false; x.s.asked27 = 1; H.save(); var club = S.club(x.pro.club), crest = S.crest(x.pro.club, true);
    return S.open({label: 'NFL difficulty', scenes: [{hold: 500, sound: 'card', picks: [2, 3, 4, 5].map(function (n) { return {t: name(n, true), risk: n === 5, go: function () { set(n); H.save(); }}; }), draw: function (t) { S.stadium('#' + club.primary, t); S.g.fillStyle = 'rgba(6,5,16,.45)'; S.g.fillRect(0, 0, S.W, S.H); S.badge(crest.img, 62, S.H * 0.3, 76); S.word('HOW HARD DO YOU WANT THE NFL?', 116, S.H * 0.2, 15, '#ffe08a', 'left', 340); S.wrap('NFL games now follow the level you pick. You can change it any time with the wrench at the top left, or from the pause screen in a game.', 116, S.H * 0.2 + 26, 9, '#fff', 340, 15); S.word('HALL OF FAME IS NEW: FASTER, STRONGER, NO MERCY.', 116, S.H * 0.2 + 74, 8, '#ff9d8a', 'left', 340); }}], done: function () { if (H.refresh) H.refresh(); }});
  });
})(typeof window !== 'undefined' ? window : null);
