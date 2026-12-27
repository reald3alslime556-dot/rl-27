/*
 * RL 27 X-Factors in the match: gives stars their abilities and runs the zones.
 *
 * Who is a star and how big each effect is lives in rl27-xfactor-core.js. This
 * file reads the play, and applies the effects through the same RBC27.modifiers
 * the Recruit Gems use, so no gameplay script is wrapped. Works for both teams
 * in every offline mode. Nothing is written to a player or a save.
 *
 * Marks over a player's head: X badge = X-Factor, S badge = Superstar. Before
 * the snap every star but the linemen shows his; a man in the zone keeps a
 * glowing badge while the ball is live.
 *
 * Layers obj_player's and obj_player_profile's draw events. Load after
 * rl27-celebrations and before rl27-commentary.
 * Switch off: RL27XFactor.enabled = false in the console.
 */
(function (root) {
  'use strict';
  if (!root || !root.RBC27 || !root.RL27XFactorCore || !root.JSON_game || root.RL27XFactor) return;
  var R = root.RBC27, K = root.RL27XFactorCore, ID = 'rl27XFactor';
  R.feature({id: ID, area: 'gameplay', name: 'RL 27 X-Factors', default: true, online: 'off'});
  var api = root.RL27XFactor = {enabled: true, of: starOf, log: []};
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function get(map, k) { return root.ds_map_find_value(map, k); }
  function live() { return api.enabled && R.on(ID); }
  var ROLES = {1: 'QB', 2: 'RB', 3: 'TE', 4: 'WR', 5: 'OL', 6: 'DL', 7: 'OLB', 8: 'DB', 9: 'S', 10: 'K'};

  // ---- Who he is ---------------------------------------------------------------
  function starOf(map) {
    if (map == null || map === -4 || !root.ds_exists(map, 1)) return null;
    var hs = root.RBC27HighSchools, school = hs && hs.active() && !(hs.proSelection && hs.proSelection());
    var name = school ? '' : (get(map, 'fname') || get(map, 'rb_first') || '') + ' ' + (get(map, 'lname') || ''); // a high schooler can only share a star's name
    return K.star(name, get(map, 'rb_depth_pos') || ROLES[num(get(map, 'position'))], [get(map, 'speed'), get(map, 'strength'), get(map, 'skill'), get(map, 'stamina')].map(num));
  }
  var game = null;
  function match(c) {
    if (!game || game.c !== c) game = {c: c, men: new Map(), key: null, qb: null, shown: {}, drive: -1};
    return game;
  }
  // {tier, ability, kind, meter} for a player on the field, or null.
  function man(p) {
    var c = p && live() && R.controller(), map = p && p.gmlpmap;
    if (!c || !map || map === -4) return null;
    var men = match(c).men, e = men.get(map);
    if (e === undefined) {
      try { e = starOf(map); } catch (_) { e = null; }
      if (e) { e.meter = K.meter(e); e.name = String(get(map, 'fname') || '').trim() + ' ' + String(get(map, 'lname') || '').trim(); e.last = String(get(map, 'lname') || get(map, 'fname') || ''); }
      men.set(map, e);
    }
    return e;
  }
  function is(p, id) { var e = man(p); return e && e.ability.id === id ? e : null; }
  function zone(e) { return !!(e && e.meter.on); }
  function power(key, e) { return K.power(key, e, zone(e)); }

  // A word over his head, once a drive.
  function show(p, e, word) {
    var c = R.controller(), g = match(c), d = num(c.gmldrives);
    if (g.drive !== d) { g.drive = d; g.shown = {}; }
    word = word || (zone(e) ? e.ability.zone : e.ability.name);
    var key = e.name + word;
    if (g.shown[key] || !Number.isFinite(p.x) || typeof root.gml_Script_s_fieldtxt !== 'function') return;
    g.shown[key] = true;
    root.gml_Script_s_fieldtxt(p, p, word);
    var list = root.GetWithArray(root.YYASSET_REF(0x72)) || [];
    Object.keys(list).forEach(function (k) { if (list[k] && list[k].gmltxt === word) list[k].gmlcolour = zone(e) ? 0x30b8ff : 0xffd27a; });
  }

  // ---- The effects ---------------------------------------------------------------
  function on(name, fn) { R.modifiers(name).add(ID, function (value, ctx) { if (live()) return fn(value, ctx); }); }
  on('ratings.matchSetup', function (_, ctx) {
    var p = ctx.player, e = man(p);
    p.rl27Dives = 0;
    if (!e) return;
    var back = e.kind === 'RB' && num(p.gmlposition) === 2, k = back || e.kind === 'WR' && zone(e) ? power('legs', e) : 1;
    if (p.gmloffense && (back || zone(e) && (e.kind === 'QBrun' || e.kind === 'TE')))
      p.gmlstiff_arm = Math.max(num(p.gmlstiff_arm), Math.min(3, num(p.gmlstiff_arm) + (back ? power('arms', e) : 1)));
    if (back && zone(e)) p.rl27Dives = 1;
    // Defenders who close: a little more burst, up to their own top speed.
    if (!p.gmloffense && (e.kind === 'EDGE' || e.kind === 'LOCK' || e.kind === 'THUMP') && num(p.gmlmy_accel) > 0) p.gmlmy_accel *= power('close', e);
    if (k !== 1 && num(p.gmlmy_accel) > 0) { p.gmlmy_accel *= k; if (num(p.rbOffenseSpeedCap) > 0) p.rbOffenseSpeedCap *= k; }
  });
  on('tackle.canStiffArmDive', function (_, ctx) { if (ctx.player && ctx.player.rl27Dives > 0 && zone(man(ctx.player))) return true; });
  on('tackle.stiffArm', function (_, ctx) {
    var p = ctx.player, e = man(p);
    if (ctx.dive && !ctx.rated && p.rl27Dives > 0) p.rl27Dives--;
    if (e && (e.kind === 'RB' || zone(e))) show(p, e);
  });
  on('ratings.releaseBurst', function (scale, ctx) {
    var p = ctx.player, c = ctx.cont, b = ctx.ball, e = is(p, 'burner');
    if (!e || !p.gmloffense || p.rbOffenseLeadBlock || !b || b.gmlholder == p.id || num(b.gmlstate) !== 2 && num(b.gmlstate) !== 3 || Math.abs(p.x - num(c.gmlx_scrim)) > 140) return;
    return scale + power('release', e);
  });
  on('catch.reach', function (reach, ctx) {
    var p = ctx.player, e = man(p);
    if (!e) return;
    if (p.gmloffense) return e.kind === 'TE' || e.kind === 'WR' && zone(e) ? reach + power('reach', e) : undefined;
    if (e.kind === 'CB' || e.kind === 'S' && zone(e)) return reach + power('hawk', e);
    if (e.kind === 'LOCK') return reach + power('lock', e);
  });
  on('catch.canSaveBobble', function (_, ctx) {
    var p = ctx.player, e = man(p), qb = game && game.qb;
    if (p.gmloffense && (zone(e) && (e.kind === 'WR' || e.kind === 'TE') || qb && zone(qb) && qb.kind === 'QB')) return true;
  });
  on('catch.completed', function (_, ctx) {
    var p = ctx.player, e = man(p);
    if (e && (ctx.savedBobble || ctx.extendedReach)) show(p, e);
  });
  on('catch.breakup', function (_, ctx) {
    var e = man(ctx.player);
    if (!e || ctx.player.gmloffense) return;
    if (e.kind === 'CB' || e.kind === 'LOCK') show(ctx.player, e);
    tell(e, 'breakup', ctx.player); tell(e, 'defplay', ctx.player);
  });
  on('blocking.resistance', function (value, ctx) { var e = is(ctx.player, 'wall'); if (e) return value * (1 + power('hold', e)); });
  on('tackle.strength', function (value, ctx) {
    var p = ctx.attacker, t = ctx.target, b = ctx.ball;
    if (!p || !t || !b || !!p.gmloffense === !!t.gmloffense || p.gmloffense) return;
    var e = man(p), carrier = b.gmlholder == t.id;
    if (!e) return;
    if (e.kind === 'DL' && !carrier && (num(t.gmlposition) === 5 || num(t.gmlposition) === 3)) return value * (1 + power('shed', e));
    if (e.kind === 'EDGE' && !carrier && (num(t.gmlposition) === 5 || num(t.gmlposition) === 3)) return value * (1 + power('rush', e));
    if (carrier && (e.kind === 'HIT' || e.kind === 'THUMP')) return value * (1 + power('tackle', e) * 0.6);
    if (carrier && (e.kind === 'LB' || e.kind === 'S')) return value * (1 + power('tackle', e));
  });
  on('run.interceptShare', function (share, ctx) {
    var e = man(ctx.player);
    if (e && (e.kind === 'S' || e.kind === 'THUMP' || e.kind === 'LOCK' || (e.kind === 'LB' || e.kind === 'HIT') && zone(e))) return share + power('angle', e);
  });
  on('pass.flightPace', function (pace, ctx) {
    var e = man(ctx.qb);
    if (!e || !(e.kind === 'QB' || e.kind === 'QBrun' && zone(e))) return;
    show(ctx.qb, e);
    return pace + power('pace', e);
  });
  on('pass.cpuAccuracy', function (v) { if (game && zone(game.qb)) return Math.min(0.99, v + 0.04); });
  on('ratings.scrambleBurst', function (burst, ctx) {
    var p = ctx.player, c = ctx.cont, e = is(p, 'escape');
    if (burst || !e || !p.gmloffense || !Number.isFinite(p.x)) return;
    var d = num(c.gmldrives);
    if (e.ran === d) return;
    e.ran = d; show(p, e, e.ability.name);
    var depth = Math.min(160, Math.max(0, (num(c.gmlx_scrim) - p.x) * (num(c.gmldrivedir) === -1 ? -1 : 1)));
    return {factor: 1 + power('escape', e), distance: 60 + depth, maxSteps: 38 + Math.ceil(depth / 2.5)};
  });
  on('kick.sweep', function (scale, ctx) { var e = is(ctx.kicker, 'ice'); if (e) { show(ctx.kicker, e); return scale * power('sweep', e); } });
  on('punt.landing', function (at, ctx) {
    var e = ctx.punter && at == null ? starOf(ctx.punter) : null;
    if (!e || e.kind !== 'P' || ctx.line >= 49) return;
    return Math.min(ctx.line + ctx.range + power('punt', e), Math.max(ctx.line + 1, 38));
  });

  // ---- Big hits (rl27-hits.js) --------------------------------------------------
  api.man = man;
  api.hitter = function (p) { var e = p && !p.gmloffense && man(p); return e && (e.kind === 'HIT' || e.kind === 'THUMP') ? power('hit', e) : 0; };
  api.hit = function (p) { var e = man(p); if (e && !p.gmloffense) { show(p, e); tell(e, 'bighit', p); } };

  // ---- Reading the play -------------------------------------------------------------
  function tell(e, what, p) {
    if (!e) return;
    var r = e.meter.add(what);
    if (!r) return;
    api.log.push(e.name + ' ' + r);
    if (r === 'in') {
      if (p) show(p, e, e.ability.zone);
      if (root.RL27Commentary && root.RL27Commentary.star) root.RL27Commentary.star(e, p);
    }
  }
  function each(fn) { var all = root.GetWithArray(root.YYASSET_REF(0x6b)) || []; Object.keys(all).forEach(function (k) { var p = all[k]; if (p && p.gmlpmap) fn(p, man(p)); }); }
  function one(id) { return id && id !== -4 ? (root.GetWithArray(id) || [])[0] || null : null; }
  function nearest(b, side) {
    var best = null, d = 45;
    each(function (p) { if (!!p.gmloffense !== side) return; var q = Math.hypot(p.x - b.x, p.y - b.y); if (q < d) { d = q; best = p; } });
    return best;
  }
  function step(c) {
    var b = root.RBDefense && root.RBDefense.ball && root.RBDefense.ball();
    if (!live() || !c || !b || num(c.gmlstate) !== 2) return;
    var g = match(c), st = num(b.gmlstate), down = num(c.gmldown);
    if (g.key !== c.gmlplaystart_time) { g.key = c.gmlplaystart_time; g.seen = {}; g.runner = null; g.qb = null; g.done = false; }
    if (g.done || !(down >= 1 && down <= 4 || down === 6) || num(c.gmlkicking)) return;
    var h = one(b.gmlholder);
    if (h && h.gmloffense && num(h.gmlposition) === 1 && !g.qb) { g.qb = man(h); g.qbp = h; }
    if (h && h.gmloffense && st === 5) g.runner = h;
    if (g.seen[st]) return;
    g.seen[st] = true;
    var gain = (num(b.x) - num(c.gmlx_scrim)) * (num(c.gmldrivedir) === -1 ? -1 : 1) / 20, r = g.runner;
    if (st === 5 && g.seen[3] && h && h.gmloffense) { tell(g.qb, 'completion', g.qbp); tell(man(h), 'catch', h); return; }
    if ([4, 6, 7, 8, 9, 10, 11, 21].indexOf(st) < 0) return;
    g.done = true;
    if (st === 9) { tell(g.qb, 'int', null); if (h && !h.gmloffense) { tell(man(h), 'breakup', h); tell(man(h), 'defplay', h); } return; }
    if (st === 10 || st === 21) { tell(r && man(r), 'fumble', null); return; }
    if (st === 7) return;
    if (st === 11) tell(g.qb, 'sacked', null);
    if (st === 6 && h && h.gmloffense || st !== 11 && gain >= 10) {
      tell(r && man(r), 'gain10', r);
      each(function (p, e) { if (e && e.kind === 'OL' && p.gmloffense) tell(e, 'teamgain10', p); });
    }
    if (st === 6) { if (h && h.gmloffense) each(function (p, e) { if (e && !p.gmloffense) tell(e, 'tdallowed', null); }); return; }
    if (st === 11) each(function (p, e) { if (e && e.kind === 'OL') tell(e, 'sacked', null); });
    var d = st === 8 ? null : nearest(b, false), de = d && man(d);
    if (!de) return;
    if (st === 11 || gain <= 2) tell(de, 'stop', d);
    tell(de, 'tackle', d); tell(de, 'defplay', d);
    if (de.kind !== 'CB' && de.kind !== 'LOCK' && (de.kind !== 'DL' && de.kind !== 'EDGE' || st === 11 || gain <= 2)) show(d, de);
  }
  R.modifiers('match.step').add(ID, function (_, c) { try { step(c); } catch (e) { console.warn('[RL27] x-factor', e); } });

  // ---- Marks -------------------------------------------------------------------------
  // 11 x 11 pixel badges: [X-Factor, X-Factor lit up, Superstar].
  var FACE = {x: ['.#########.', '#ooooooooo#', '#oWWoooWWo#', '#ooWWoWWoo#', '#oooWWWooo#', '#ooooWoooo#', '#oooWWWooo#', '#ooWWoWWoo#', '#oWWoooWWo#', '#ooooooooo#', '.#########.'],
    s: ['...........', '..#######..', '.#ooooooo#.', '.#ooWWWoo#.', '.#oWoooWo#.', '.#ooWWooo#.', '.#oooWWoo#.', '.#oWoooWo#.', '.#ooWWWoo#.', '.#ooooooo#.', '..#######..']};
  var INKS = [['x', '#1a0b24', '#8a2be2', '#ffffff'], ['x', '#5a1500', '#ff9d1c', '#ffffff'], ['s', '#06202e', '#1c8fc4', '#ffffff']];
  function badges() {
    var c = root.document.createElement('canvas'); c.width = 33; c.height = 11;
    var g = c.getContext('2d');
    INKS.forEach(function (ink, i) { FACE[ink[0]].forEach(function (row, y) { row.split('').forEach(function (q, x) {
      if (q === '.') return; g.fillStyle = q === '#' ? ink[1] : q === 'o' ? ink[2] : ink[3]; g.fillRect(i * 11 + x, y, 1, 1); }); }); });
    return c.toDataURL('image/png');
  }
  api.badges = badges;
  var sprite = null;
  function badge() { if (sprite == null) sprite = root.sprite_add(badges(), 3, false, false, 5, 5); return sprite; }
  function icon(e) { return e.tier === 's' ? 2 : zone(e) ? 1 : 0; }
  function wrap(name, fn, after) {
    var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === name; });
    if (!object || typeof object[fn] !== 'function') { console.warn('[RL27] x-factor: no ' + name + ' ' + fn); return; }
    var inner = object[fn];
    object[fn] = function (p, other) {
      var result = inner.apply(this, arguments);
      try { if (live()) after(p, other); } catch (e) { console.warn('[RL27] mark', e); }
      return result;
    };
  }
  wrap('obj_player', 'DrawEvent', function (p) {
    var c = R.controller(), st = c && num(c.gmlstate);
    if (!c || st !== 1 && st !== 2) return;
    var e = man(p);
    if (!e) return;
    var b = root.RBDefense && root.RBDefense.ball && root.RBDefense.ball(), ball = b ? num(b.gmlstate) : -1, set = ball === 0 || ball === 18;
    if (set ? e.kind === 'OL' && !zone(e) : !zone(e) || ball === 6 || !b) return;
    var beat = zone(e) ? 1 + 0.12 * Math.sin(root.performance.now() / 130) : 1;
    root.draw_sprite_ext(p, badge(), icon(e), p.x, p.y - num(p.gmlz) - 33, beat * 0.9, beat * 0.9, 0, 16777215, 1);
  });
  // Roster cards get the badge, and his own page says what he can do.
  function flat(e) { return {tier: e.tier, meter: {on: false}}; }
  wrap('obj_player_profile', 'DrawGUI', function (p) {
    var e = starOf(p.gmlpmap);
    if (e) root.draw_sprite_ext(p, badge(), icon(flat(e)), p.x + CARD[0], p.y + CARD[1], 1, 1, 0, 16777215, 1);
  });
  var CARD = api.CARD = [10, 32];
  wrap('obj_playerprofile_rm', 'DrawGUI', function (p, other) {
    var e = starOf(p.gmlpmap);
    if (!e) return;
    var gem = root.RBC27RecruitGems && get(p.gmlpmap, 'rb_recruit_gem'), rooms = root.RBC27FranchiseRooms, hs = root.RBC27HighSchools;
    // NFL pages list more under the name, and are empty at the bottom.
    var y = rooms && rooms.active() || hs && hs.proSelection && hs.proSelection() ? 188 : gem ? 139 : 133;
    root.draw_sprite_ext(p, badge(), icon(flat(e)), 45, y, 1, 1, 0, 16777215, 1);
    root.draw_set_font(root.global.gmlfnt_small_flex); root.draw_set_halign(0); root.draw_set_valign(1); root.draw_set_alpha(1);
    root.draw_set_color(e.tier === 'x' ? 0xff9ad8 : 0xffd27a);
    root.gml_Script_draw_hd_text(p, other, 54, y, e.ability.name + (e.tier === 'x' ? ' + ' + e.ability.zone : ''));
    root.draw_set_color(16777215); root.draw_set_valign(0);
  });
})(typeof window !== 'undefined' ? window : globalThis);
