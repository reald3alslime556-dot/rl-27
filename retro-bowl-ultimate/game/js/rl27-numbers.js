/*
 * RL 27 jersey numbers: every real player wears his own (html5game/v2/
 * numbers.json, made by tools/numbers/make.py from this season's rosters).
 * Players the game made up get a number their position really wears, and no
 * two men on a team share one unless they do in real life. Your own player
 * keeps the number you picked.
 *
 * Shown on the jersey on every player card and portrait, on the tags next to
 * your receivers before the snap and next to the ball carrier's name.
 * RL27Numbers.enabled = false turns it off.
 */
(function (root) {
  'use strict';
  // The game's position codes, 1 QB to 11 P, and what they wear.
  var WEAR = {1: [[1, 19]], 2: [[20, 39], [0, 9]], 3: [[80, 89], [40, 49]], 4: [[80, 89], [10, 19], [0, 9]], 5: [[60, 79], [50, 59]], 6: [[90, 99], [50, 59]], 7: [[40, 59], [0, 9]], 8: [[20, 39], [0, 9]], 9: [[20, 39], [0, 9]], 10: [[1, 19]], 11: [[1, 19]]};
  var FONT = ['757 57', '262 27', '717 47', '717 17', '557 11', '747 17', '747 57', '711 11', '757 57', '757 17'].map(function (s) { return s.replace(' ', '').split('').map(Number); });
  FONT[0] = [7, 5, 5, 5, 7]; FONT[1] = [2, 6, 2, 2, 7]; FONT[2] = [7, 1, 7, 4, 7]; FONT[3] = [7, 1, 7, 1, 7]; FONT[4] = [5, 5, 7, 1, 1]; FONT[5] = [7, 4, 7, 1, 7]; FONT[6] = [7, 4, 7, 5, 7]; FONT[7] = [7, 1, 1, 1, 1]; FONT[8] = [7, 5, 7, 5, 7]; FONT[9] = [7, 5, 7, 1, 7];
  function plain(n) { return String(n || '').toLowerCase().replace(/-/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim().replace(/ (jr|sr|ii|iii|iv|v|ll|lll|lv)$/, ''); }
  function hash(s) { var h = 2166136261, i; for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h = Math.imul(h ^ h >>> 13, 1540483477); return (h ^ h >>> 15) >>> 0; }
  function real(table, name, uid) { var v = table && table[plain(name)]; if (v == null) return -1; if (typeof v === 'number') return v; return v[uid] != null ? v[uid] : v[Object.keys(v)[0]]; }
  // Made-up players: the first free number his position wears. used: {n: 1}
  function given(name, pos, used) {
    var wear = WEAR[pos] || [[0, 99]], pool = [], i, h = hash(plain(name) + pos), first = wear[0]; wear.forEach(function (r) { for (var n = r[0]; n <= r[1]; n++) pool.push(n); });
    var main = first[1] - first[0] + 1, at = h % 10 < 7 ? h % main : h % pool.length; for (i = 0; i < pool.length; i++) { var n = pool[(at + i) % pool.length]; if (!used || !used[n]) return n; }
    for (i = 0; i < 100; i++) if (!used[(h + i) % 100]) return (h + i) % 100; return h % 100;
  }
  // men: [{name, pos, uid, own}] -> numbers in the same order
  function team(table, men) { var used = {}, out = men.map(function (p) { var n = p.own != null ? p.own : p.hs ? -1 : real(table, p.name, p.uid); if (n >= 0) used[n] = 1; return n; }); return out.map(function (n, i) { if (n >= 0) return n; n = given(men[i].name, men[i].pos, used); used[n] = 1; return n; }); }
  // Pixels of a number, 3 x 5 a digit: calls put(x, y) from 0, 0. Returns its width.
  function dots(n, put) { var s = String(n), x = 0; s.split('').forEach(function (d) { var f = FONT[+d]; for (var y = 0; y < 5; y++) for (var i = 0; i < 3; i++) if (f[y] >> 2 - i & 1) put(x + i, y); x += 4; }); return x - 1; }
  if (typeof module !== 'undefined' && module.exports) module.exports = {plain: plain, real: real, given: given, team: team, dots: dots, WEAR: WEAR};
  var R = root && root.RBC27, C = root && root.RBC27Career; if (!R || !C || root.RL27Numbers) return;
  var api = root.RL27Numbers = {enabled: true, of: of, stamp: stamp, table: null, core: {team: team, real: real, given: given}}, lists = Object.create(null), warned = false;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function get(m, k) { return root.ds_map_exists(m, k) ? root.ds_map_find_value(m, k) : undefined; }
  root.fetch('html5game/v2/numbers.json').then(function (r) { return r.json(); }).then(function (t) { api.table = t; lists = Object.create(null); }).catch(function (e) { console.warn('[RL27] numbers', e); });
  function hs() { var H = root.RBC27HighSchools; return !!(H && H.active && H.active() && !(H.proSelection && H.proSelection())); }
  function own() { try { var h = root.global && root.global.rbCareerHS, s = h || C.state(), b = s && s.journey && s.journey.build; return b && b.number != null ? num(b.number) : null; } catch (_) { return null; } }
  function man(m) { return {name: (get(m, 'fname') || get(m, 'rb_first') || '') + ' ' + (get(m, 'lname') || ''), pos: num(get(m, 'position')), uid: num(get(m, 'teamid')), hs: hs(), own: get(m, 'rb_career') != null || get(m, 'rb_career_hs') === 1 ? own() : null}; }
  function roster(l) { // {map: number}, worked out once a list
    if (l == null || l === -4 || !root.ds_exists(l, 2)) return null; var n = root.ds_list_size(l), i, maps = []; for (i = 0; i < n; i++) { var p = root.ds_list_find_value(l, i); if (root.ds_exists(p, 1)) maps.push(p); }
    var key = maps.length + ':' + maps[0] + ':' + maps[maps.length - 1] + ':' + own(), c = lists[l]; if (c && c.key === key && Date.now() - c.at < 20000) return c.map; var got = team(api.table, maps.map(man)), out = {}; maps.forEach(function (m, k) { out[m] = got[k]; }); lists[l] = {key: key, at: Date.now(), map: out}; return out;
  }
  function of(m) { // the number on a player's sheet
    if (!api.enabled || !api.table || m == null || m === -4 || !root.ds_exists(m, 1)) return -1; var c = R.controller(), M = R.master(), pools = (c && c.gmlteam_roster ? [c.gmlteam_roster[0], c.gmlteam_roster[1]] : []).concat(M ? [M.gmlroster] : []), i, r; for (i = 0; i < pools.length; i++) { r = roster(pools[i]); if (r && r[m] != null) return r[m]; }
    var p = man(m); return team(api.table, [p])[0];
  }
  function light(c) { return c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11 > 150; }
  function rgbOf(a) { return [2, 1, 0].map(function (i) { var v = num(a[i]); return v <= 1 ? v * 255 : v; }); }

  // ---- On the cards --------------------------------------------------------------------------------------------------
  function chest(x, y, scale, n, dark) { root.draw_set_alpha(1); root.draw_set_color(dark ? 0x1a1414 : 0xffffff); var w = String(n).length * 4 - 1, l = 16 - (w >> 1); dots(n, function (u, v) { root.draw_rectangle(x + (l + u) * scale, y + (22 + v) * scale, x + (l + u + 1) * scale - (scale > 1 ? 1 : 0.01), y + (23 + v) * scale - (scale > 1 ? 1 : 0.01), false); }); root.draw_set_color(16777215); }
  var native = root.gml_Script_s_draw_player_image; if (typeof native === 'function') { root.gml_Script_s_draw_player_image = function (inst, other, x, y, map, scale) {
    var out = native.apply(this, arguments); try { if (api.enabled && !(inst && inst.gmlcoach_heads) && num(map && get(map, 'position')) < 90) { var n = of(map); if (n >= 0 && inst.gmlshirt && inst.gmlshirt.length >= 3) chest(x, y, num(scale, 1), n, light(rgbOf(inst.gmlshirt))); } } catch (e) { if (!warned) console.warn('[RL27] card number', e); warned = true; } return out;
  }; if (R.layer) R.layer('s_draw_player_image', 'rl27/numbers', native); }
  // Roster cards draw their own portrait, 16 in and 3 down. The NFL exhibition roster left every jersey black: it gets the club's.
  function clubColors(p) {
    if (!p.gmlshirt || p.gmlshirt.length < 3 || num(p.gmlshirt[0]) + num(p.gmlshirt[1]) + num(p.gmlshirt[2]) > 0.1 || !(root.global && root.global.gmlexhibition)) return; var F = root.RBC27FranchiseMatch, H = root.RBC27HighSchools, v = H && H.proSelection && H.proSelection(); if (!v || !F) return;
    var m = R.master(), side = num(get(p.gmlpmap, 'teamid')) === v.home.uid ? v.home : num(get(p.gmlpmap, 'teamid')) === v.away.uid ? v.away : m && m.gmlroster === root.global.gmlexh_roster_p1 ? v.home : v.away, t = F.teamInfo(side.uid); if (!t) return; function bgr(h) { var n = parseInt(h, 16); return [(n & 255) / 255, (n >> 8 & 255) / 255, (n >> 16) / 255]; }
    p.gmlshirt = bgr(t.primary); p.gmlpants = bgr(t.secondary); p.gmlhelmet = bgr(t.helmet);
  }
  var cardObj = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player_profile'; }), cardDraw = cardObj && cardObj.DrawGUI;
  if (typeof cardDraw === 'function') cardObj.DrawGUI = function (p) {
    var on = api.enabled && p && p.gmlpmap != null && p.gmlpmap !== -4 && root.ds_exists(p.gmlpmap, 1) && num(get(p.gmlpmap, 'position')) < 90; if (on) try { clubColors(p); } catch (_) {}
    var out = cardDraw.apply(this, arguments); if (on) try { var n = of(p.gmlpmap), up = p.gmlclicked || !p.gmlactive ? 0 : 2; if (n >= 0 && p.gmlshirt && p.gmlshirt.length >= 3 && !p.gmlflash) chest(num(p.x) + up + 16, num(p.y) - up + 3 + (root.RL27Faces && root.RL27Faces.close && root.RL27Faces.close(p.gmlpmap) ? 8 : 0), 1, n, light(rgbOf(p.gmlshirt))); } catch (e) { if (!warned) console.warn('[RL27] card number', e); warned = true; } return out;
  };
  // A portrait on a page canvas (32 wide, collar at 20).
  function stamp(g, n, dark, low) { // low: a close-up, where the chest starts further down
    if (!api.enabled || !(n >= 0)) return; g.fillStyle = dark ? '#14141a' : '#ffffff'; var l = 16 - (String(n).length * 4 - 1 >> 1); dots(n, function (u, v) { g.fillRect(l + u, (low ? 30 : 22) + v, 1, 1); }); }

  // ---- On the field -----------------------------------------------------------------------------------------------------
  function tag(p) { // his number, kept on the player; the name tags get it too
    if (p.rl27No != null && p.rl27NoMap === p.gmlpmap) return p.rl27No; var n = of(p.gmlpmap); if (n < 0) return -1; p.rl27No = n; p.rl27NoMap = p.gmlpmap;
    if (typeof p.gmlpos_name === 'string' && p.gmlpos_name && !/^#/.test(p.gmlpos_name)) p.gmlpos_name = '#' + n + ' ' + p.gmlpos_name; if (typeof p.gmlpos_name3 === 'string' && p.gmlpos_name3) p.gmlpos_name3 = '#' + n; return n;
  }
  var object = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_player'; }), inner = object && object.DrawEvent;
  if (typeof inner === 'function') object.DrawEvent = root.gml_Object_obj_player_Draw_0 = function (p) { var out = inner.apply(this, arguments); if (api.enabled && api.table) try { if (p && p.gmlpmap != null && p.gmlpmap !== -4) tag(p); } catch (e) { api.enabled = false; console.warn('[RL27] field number', e); } return out; };
})(typeof window !== 'undefined' ? window : null);
