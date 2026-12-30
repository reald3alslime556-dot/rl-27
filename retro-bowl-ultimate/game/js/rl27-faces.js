/*
 * RL 27 face scans. Every X-Factor and Superstar has his own drawn portrait
 * (html5game/faces/<name>.png), and about half of the other
 * players get one of the new faces in their own skin tone, always the same one
 * for the same man. The rest keep the faces that came with the game. The scans that came with the game still win, and your own player keeps
 * the look you gave him.
 *
 * Pictures and the list: tools/faces/make.py (no photos, drawn from features).
 * Editing a player's face in a roster editor still changes it.
 * RL27Faces.enabled = false turns it off.
 */
(function (root) {
  'use strict';
  function plain(n) { return String(n || '').toLowerCase().replace(/[.'’\-]/g, '').replace(/\s+/g, ' ').trim().replace(/ (jr|sr|ii|iii|iv|v)$/, '').replace(/^ryan coleman ?williams$/, 'ryan williams'); }
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
  // name, skin 0-2, where his old face sat on the sheet. '' keeps the old face.
  var TWINS = {'byron-murphy': 1, 'ben-roberts': 1}; // the star is a corner and a linebacker; the lineman of the same name is somebody else
  var SENIORS = {'david-gabriel-georges': 1, 'elijah-haven': 1, 'jalen-brewster': 1}; // real class of 2027 players with their own face, high school included
  function pick(list, stars, name, skin, x, y, set, lineman) {
    var key = plain(name).replace(/ /g, '-'), h; if (!key) return ''; if (stars[key] && !(lineman && TWINS[key])) return key; if (key.indexOf('-') < 0 || !(skin >= 0 && skin <= 2)) return '';
    h = hash(key + '|' + (x || 0) + '|' + (y || 0) + '|' + (set || 0)); return h % 2 ? 'any-' + skin + '-' + (h >>> 8) % list.bank : ''; // the other half keep the faces that came with the game
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = {plain: plain, hash: hash, pick: pick};
  var R = root && root.RBC27, L = root && root.RL27FaceList; if (!R || !L || root.RL27Faces) return;
  var api = root.RL27Faces = {enabled: true, file: file, picture: picture}, stars = Object.create(null), sprites = Object.create(null), pics = Object.create(null); L.stars.split(' ').forEach(function (k) { stars[k] = 1; });
  function get(m, k) { return root.ds_map_exists(m, k) ? root.ds_map_find_value(m, k) : undefined; }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function hs() { var H = root.RBC27HighSchools; return !!(H && H.active && H.active() && !(H.proSelection && H.proSelection())); }
  function file(map) {
    if (!api.enabled || map == null || map === -4 || !root.ds_exists(map, 1) || get(map, 'rb_career') != null || get(map, 'rb_career_hs') === 1) return '';
    var name = (get(map, 'fname') || get(map, 'rb_first') || '') + ' ' + (get(map, 'lname') || ''); if (get(map, 'rl27_face')) return get(map, 'rl27_face');
    return pick(L, hs() ? SENIORS : stars, name, num(get(map, 'skin'), -1), num(get(map, 'face_x'), 0), num(get(map, 'face_y'), 0), num(get(map, 'face_set'), 0), num(get(map, 'position'), 0) === 6); // a high schooler can only share a star's name
  }
  function url(f) { return new URL('html5game/faces/' + f + '.png', root.document.baseURI).href; }
  function sprite(f, base) {
    var s = sprites[f]; if (s == null) s = sprites[f] = root.sprite_add(url(f), 1, false, false, root.sprite_get_xoffset(base), root.sprite_get_yoffset(base));
    return s >= 0 && root.sprite_exists(s) && root.sprite_get_width(s) > 1 ? s : base;
  }
  var native = root.gml_Script_s_face_from_set; if (typeof native === 'function') { root.gml_Script_s_face_from_set = function (inst, other, base, map) {
    var was = native.apply(this, arguments); if (!api.enabled) return was;
    try { if (root.RBC27FaceScans && root.RBC27FaceScans.nativeId(map) && was !== base && root.sprite_get_number(was) === 1) return was; var f = file(map); return f ? sprite(f, was) : was; } catch (e) { api.enabled = false; console.warn('[RL27] faces', e); return was; }
  }; if (R.layer) R.layer('s_face_from_set', 'rl27/faces', native); }
  // The league pages reuse one map with only a last name on it.
  var league = root.rb_league_portrait_map; if (typeof league === 'function') root.rb_league_portrait_map = function (inst, p) { var m = league.apply(this, arguments); try { var n = String(p && p.name || '').trim(), l = String(get(m, 'lname') || ''); root.ds_map_set(m, 'fname', n.length > l.length ? n.slice(0, n.length - l.length).trim() : ''); } catch (_) {} return m; };

  api.name = function (name, skin, pos) { return api.enabled ? pick(L, stars, name, num(skin, -1), 0, 0, 0, pos === 'DL') : ''; }; // for pages that only know a name
  api.draw = function (f, shirt, helmet, canvas, done) { var im = pics[f] || (pics[f] = new root.Image()); if (!im.src) im.src = url(f); function go() { tint(im, shirt, helmet, canvas); if (done) done(); } if (im.complete && im.naturalWidth) go(); else im.addEventListener('load', go); return true; };
  function tint(im, shirt, helmet, canvas) { function rgb(h) { var n = parseInt(String(h || '').replace('#', '').slice(0, 6), 16); return Number.isFinite(n) ? [n >> 16, n >> 8 & 255, n & 255] : [36, 64, 122]; } var g = canvas.getContext('2d'), d, a = rgb(shirt), b = rgb(helmet), i; g.clearRect(0, 0, 32, 36); g.imageSmoothingEnabled = false; g.drawImage(im, 0, 0); d = g.getImageData(0, 0, 32, 36); for (i = 0; i < d.data.length; i += 4) { var r = d.data[i], v = d.data[i + 1], u = d.data[i + 2], c = r === 0 && v === 255 && u === 0 ? a : r === 255 && v === 0 && (u === 255 || u === 0) ? b : null; if (c) { d.data[i] = c[0]; d.data[i + 1] = c[1]; d.data[i + 2] = c[2]; } } g.putImageData(d, 0, 0); }

  api.close = function (map) { try { if (root.RBC27FaceScans && root.RBC27FaceScans.nativeId(map)) return false; var s = sprites[file(map)]; return s != null && s >= 0 && root.sprite_exists(s) && root.sprite_get_width(s) > 1; } catch (_) { return false; } }; // is he drawn as a close-up on a card right now

  // ---- The shows (draft night, awards, the Heisman): a star looks like himself there too ----------------------------
  function picture(name, shirt, helmet, canvas) { // draws a star on a 32 x 36 canvas; false if he is not one, or not loaded yet
    var key = plain(name).replace(/ /g, '-'); if (!api.enabled || !stars[key] || !canvas) return false; var im = pics[key];
    if (!im) { im = pics[key] = new root.Image(); im.src = url(key); } if (!(im.complete && im.naturalWidth)) return false; tint(im, shirt, helmet, canvas); canvas.close = true; return true;
  }
  // Loaded quietly once the game is up, so a show never waits for one (or paints over a suit when it arrives).
  root.setTimeout(function next() { var k = Object.keys(stars).filter(function (q) { return !pics[q]; })[0]; if (!k || !api.enabled) return; var im = pics[k] = new root.Image(); im.onload = im.onerror = function () { root.setTimeout(next, 40); }; im.src = url(k); }, 15000);
  var S = root.RL27Stage, face = S && S.face; if (face) S.face = function (o) { var c = face.apply(this, arguments), m = o && o.map, n; try { if (c && !o.state && m != null && root.ds_exists(m, 1) && get(m, 'rb_career') == null) { n = (get(m, 'fname') || '') + ' ' + (get(m, 'lname') || ''); if (stars[plain(n).replace(/ /g, '-')]) { var mine = root.document.createElement('canvas'); mine.width = 32; mine.height = 36; if (picture(n, o.shirt, o.helmet, mine)) c = mine; } } } catch (e) { console.warn('[RL27] star portrait', e); } return c; };
})(typeof window !== 'undefined' ? window : null);
