/*
 * RL 27 in the pros: NFL touches where the college game's own showed through.
 *
 *   - Franchise screen titles carry the league shield instead of the stars.
 *     The picture is html5game/fields/pro/NFL Logos/nfl.png; without it the
 *     stars stay.
 *   - Difficulty names: Rookie, Pro, All-Pro, MVP. Labels only. The names the
 *     game writes into a save are left alone, because it reads them back.
 *
 * The field marks and team logos are the field switcher's (RBC27FranchiseArt).
 */
(function (root) {
  'use strict';
  if (!root || !root.RBC27 || !root.JSON_game || root.RL27Pro) return;
  var R = root.RBC27, NAMES = {FRESHMAN: 'Rookie', VARSITY: 'Pro', 'ALL-AMERICAN': 'All-Pro', HEISMAN: 'MVP'};
  // Are we on the NFL side: coaching a club, or a career that has turned pro?
  function pro() {
    try {
      var C = root.RBC27CoachMode, L = root.RBC27ProLeague, career = root.RBC27Career, m = R.master();
      if (C && (C.side() === 'nfl' || C.nflSetup && C.nflSetup())) return true;
      return !!(career && career.playerSeason(m) && L && L.careerStatus(m));
    } catch (_) { return false; }
  }
  function difficulty(text) {
    text = String(text);
    var name = pro() && NAMES[text.toUpperCase()];
    return !name ? text : text === text.toUpperCase() ? name.toUpperCase() : name;
  }
  root.RL27Pro = {active: pro, difficulty: difficulty};

  var label = root.gml_Script_s_get_college_details_difficulty_label_text;
  if (typeof label === 'function') R.hook('s_get_college_details_difficulty_label_text', 'rl27/pro', function (previous) {
    return function () { return difficulty(previous.apply(this, arguments)); };
  });

  // The shield, once it has loaded.
  var sprite = null, asked = false;
  function shield() {
    if (!asked && root.RBC27FranchiseArt && root.RBC27FranchiseArt.customLogo) {
      asked = true;
      root.RBC27FranchiseArt.customLogo('nfl').then(function (art) {
        if (!art) return;
        var c = root.document.createElement('canvas'), g = c.getContext('2d');
        c.width = c.height = 52; g.imageSmoothingQuality = 'high'; g.drawImage(art, 0, 0, 52, 52);
        sprite = root.sprite_add(c.toDataURL('image/png'), 1, false, true, 26, 26);
      });
    }
    return sprite;
  }
  var title = root.JSON_game.GMObjects.find(function (o) { return o && o.pName === 'obj_roomtitle'; }), inner = title && title.DrawGUI;
  if (typeof inner !== 'function') { console.warn('[RL27] pro titles: title drawing not found'); return; }
  title.DrawGUI = function (b, other) {
    if (!b || !b.rbLeagueTitle || !(shield() >= 0) || sprite == null) return inner.apply(this, arguments);
    var stars = b.gmlshow_stars;
    b.gmlshow_stars = false;
    try { inner.apply(this, arguments); } finally { b.gmlshow_stars = stars; }
    root.draw_set_font(root.global.gmlfnt_flex);
    var mid = root.display_get_gui_width() / 2, w = root.gml_Script_string_hd_width(b, other, String(b.gmltext).toUpperCase()) / 2 + 22;
    [-w, w].forEach(function (x) { root.draw_sprite_ext(b, sprite, 0, mid + x, b.gmlty, 0.58, 0.58, 0, 16777215, 1); });
  };
})(typeof window !== 'undefined' ? window : globalThis);
