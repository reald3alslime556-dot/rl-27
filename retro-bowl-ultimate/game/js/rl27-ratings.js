/*
 * RL 27: how good every team really is (2026 season).
 *
 *   college       the 138 FBS schools. Places 1-25 are the final College Football
 *                 Playoff ranking (Dec 6 2026), the rest follow SP+ (cfbupdate.com),
 *                 which also splits each school into offense and defense.
 *                 [offense stars, defense stars, national place], by team id.
 *   high school   the national top 300 (rl27-hs-top300.js). Schools outside it get
 *                 a steady rating below every ranked school.
 *   NFL           lives in the rosters: html5game/v2/nfl_rosters.csv.
 *
 * Read when a roster is first made (dynasty/roster script, prestigeTier). A
 * dynasty in progress keeps the players it has.
 */
(function (root) {
  'use strict';
  var COLLEGE = {
    142: [4.45, 4.45, 1], 135: [4.49, 4.31, 2], 99: [4.4, 4.33, 3], 45: [4.4, 4.27, 4], 64: [4.18, 4.42, 5], 149: [4.15, 4.4, 6],
    38: [4.37, 4.12, 7], 97: [4.19, 4.25, 8], 68: [4.09, 4.3, 9], 65: [4.29, 4.04, 10], 69: [3.97, 4.32, 11], 134: [4.2, 4.03, 12],
    138: [4.08, 4.11, 13], 61: [3.72, 4.42, 14], 133: [3.87, 4.23, 15], 126: [4.17, 3.88, 16], 130: [4.0, 4.01, 17], 48: [4.23, 3.73, 18],
    141: [3.95, 3.96, 19], 76: [3.94, 3.94, 20], 147: [4.01, 3.82, 21], 136: [3.78, 4.0, 22], 140: [3.74, 4.0, 23], 143: [3.87, 3.83, 24],
    80: [3.5, 4.16, 25], 144: [3.72, 3.9, 26], 95: [3.79, 3.78, 27], 37: [3.91, 3.63, 28], 120: [3.5, 4.0, 29], 62: [4.08, 3.38, 30],
    162: [3.78, 3.64, 31], 74: [3.56, 3.82, 32], 115: [3.98, 3.36, 33], 77: [3.55, 3.75, 34], 75: [3.63, 3.63, 35], 217: [3.35, 3.87, 36],
    146: [3.54, 3.65, 37], 155: [3.6, 3.54, 38], 57: [3.36, 3.75, 39], 43: [3.42, 3.65, 40], 49: [3.87, 3.17, 41], 148: [3.48, 3.52, 42],
    51: [3.61, 3.35, 43], 160: [3.81, 3.11, 44], 131: [3.73, 3.16, 45], 34: [3.31, 3.54, 46], 157: [3.6, 3.21, 47], 166: [3.35, 3.42, 48],
    112: [3.18, 3.56, 49], 150: [3.01, 3.69, 50], 55: [3.42, 3.25, 51], 67: [3.25, 3.38, 52], 41: [3.09, 3.5, 53], 40: [3.25, 3.31, 54],
    114: [3.35, 3.17, 55], 59: [3.28, 3.21, 56], 87: [3.58, 2.88, 57], 93: [3.45, 2.98, 58], 117: [3.3, 3.09, 59], 113: [3.02, 3.33, 60],
    33: [2.81, 3.51, 61], 60: [3.22, 3.06, 62], 63: [2.8, 3.45, 63], 71: [2.76, 3.46, 64], 145: [3.07, 3.11, 65], 35: [3.12, 3.03, 66],
    100: [3.35, 2.76, 67], 84: [3.09, 2.99, 68], 52: [2.94, 3.11, 69], 83: [3.36, 2.66, 70], 123: [2.98, 3.0, 71], 56: [3.06, 2.89, 72],
    127: [2.84, 3.07, 73], 96: [3.21, 2.67, 74], 44: [2.95, 2.89, 75], 58: [3.12, 2.7, 76], 111: [2.91, 2.87, 77], 109: [2.76, 2.99, 78],
    39: [3.03, 2.69, 79], 46: [3.19, 2.49, 80], 129: [2.91, 2.74, 81], 70: [2.91, 2.71, 82], 73: [2.45, 3.13, 83], 151: [2.67, 2.88, 84],
    119: [2.41, 3.11, 85], 50: [3.09, 2.39, 86], 125: [2.47, 2.98, 87], 72: [2.47, 2.95, 88], 152: [2.51, 2.88, 89], 47: [2.34, 3.02, 90],
    91: [2.33, 3.0, 91], 121: [2.61, 2.69, 92], 66: [2.98, 2.28, 93], 139: [2.55, 2.68, 94], 105: [2.45, 2.75, 95], 167: [2.65, 2.52, 96],
    124: [2.28, 2.86, 97], 132: [2.72, 2.38, 98], 42: [2.58, 2.49, 99], 188: [2.79, 2.25, 100], 156: [2.79, 2.22, 101], 78: [2.66, 2.32, 102],
    153: [2.54, 2.41, 103], 54: [2.42, 2.5, 104], 86: [2.66, 2.23, 105], 82: [2.18, 2.67, 106], 85: [2.52, 2.31, 107], 101: [2.25, 2.55, 108],
    154: [2.47, 2.3, 109], 53: [2.57, 2.16, 110], 159: [2.59, 2.12, 111], 36: [2.45, 2.22, 112], 118: [1.99, 2.65, 113], 79: [2.46, 2.16, 114],
    32: [2.24, 2.34, 115], 106: [2.08, 2.47, 116], 137: [2.12, 2.4, 117], 122: [2.03, 2.47, 118], 128: [2.19, 2.27, 119], 116: [2.57, 1.87, 120],
    94: [2.32, 2.08, 121], 215: [2.21, 2.16, 122], 90: [2.31, 2.03, 123], 89: [2.23, 2.08, 124], 107: [2.07, 2.21, 125], 88: [1.9, 2.36, 126],
    104: [1.95, 2.27, 127], 161: [1.94, 2.25, 128], 98: [2.09, 2.08, 129], 103: [2.11, 2.03, 130], 287: [1.94, 2.17, 131], 108: [1.9, 2.18, 132],
    158: [2.03, 2.01, 133], 102: [2.03, 1.99, 134], 81: [2.06, 1.93, 135], 178: [1.89, 2.07, 136], 110: [1.99, 1.94, 137], 92: [1.94, 1.96, 138]
  };
  // The FCS top 25 going into the playoffs (AFCA, Nov 23 2026).
  var FCS = [290, 174, 220, 289, 219, 268, 261, 223, 216, 175, 173, 245, 237, 180, 213, 292, 212, 163, 179, 187, 267, 203, 182, 172, 248];
  function college(uid) { var r = COLLEGE[Number(uid)]; return r ? {offense: r[0], defense: r[1], place: r[2]} : null; }
  // t: {uid, classification}. Stars for each side of the ball.
  function school(t) {
    var K = root.RL27SeasonCore, TOP = root.RL27Top300; if (!K || !TOP || !t || !(Number(t.uid) > 0)) return null;
    var uid = Number(t.uid), s = K.strength(TOP, {uid: uid, classification: t.classification}), ranked = K.ranked(TOP, uid) >= 0;
    var stars = ranked ? 3.75 + (s - 80) * 0.0475 : 1.45 + (s - 52) * 0.074, tilt = (K.hash('side' + uid) % 1000 / 1000 - 0.5) * (ranked ? 0.3 : 0.6);
    return {offense: Math.max(1.25, Math.min(4.8, stars + tilt)), defense: Math.max(1.25, Math.min(4.8, stars - tilt)), place: ranked ? K.ranked(TOP, uid) + 1 : 0};
  }
  // Poll points a team opens its first season with; the game's own scale (about 30 to 95).
  function poll(uid) {
    var c = college(uid), f = FCS.indexOf(Number(uid));
    return c ? Math.round((95 - (c.place - 1) * 0.48) * 100) / 100 : f >= 0 ? 90 - f * 0.6 : null;
  }
  var api = {COLLEGE: COLLEGE, FCS: FCS, college: college, school: school, poll: poll};
  root.RL27Ratings = api;
  var R = root.RBC27;
  if (R && R.hook) R.hook('s_co_set_starting_rank', 'rl27-ratings', function (native) {
    return function (inst, other, team) {
      var out = native.apply(this, arguments);
      try {
        var m = R.master(), get = root.ds_map_find_value, p = m && Number(m.gmlyear) === 1 && !root.ds_map_exists(team, 'rb_hs_source') ? poll(get(team, 'uid')) : null;
        if (p !== null) root.gml_Script_s_co_set_ranking_points(inst, other, team, p);
      } catch (e) { console.warn('[RL27] opening poll failed', e); }
      return out;
    };
  });
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
