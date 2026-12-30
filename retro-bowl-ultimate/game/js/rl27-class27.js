/*
 * RL 27: the real high school class of 2027, best first.
 *
 * Names, schools and college picks: the Rivals Industry ranking and the
 * preseason top 100 (On3, Yahoo Sports, 2026). Ratings are ours. Real faces only
 * for players confirmed to be 18 (tools/faces/hand27p.py); the rest use the game's own.
 *
 * [name, position, school id (hs_teams.csv; 0 = not in our list), school, state, college uid]
 *
 *   put(roster, uid)   seniors take the first spots at their position on their
 *                      real team: exhibition, and year one of high school coach mode
 *   board()            the top of the career recruiting board
 */
(function (root) {
  'use strict';
  var LIST = [
    ["David Jacobs", "DL", 2159, "Blessed Trinity", "GA", 38],
    ["Jalen Brewster", "DL", 2049, "Buford", "GA", 65],
    ["Mark Matthews", "OL", 3202, "St. Thomas Aquinas", "FL", 142],
    ["Maxwell Hiller", "OL", 8334, "Coatesville", "PA", 141],
    ["A'mir Sears", "DB", 3122, "Columbus", "FL", 38],
    ["Kemon Spell", "RB", 8213, "McKeesport", "PA", 142],
    ["Easton Royal", "WR", 2800, "Brother Martin", "LA", 141],
    ["David Gabriel Georges", "RB", 1955, "Baylor School", "TN", 149],
    ["Kamarui Dorsey", "S", 2206, "Hampton", "GA", 150],
    ["Gideon Gash", "WR", 10218, "Catholic Central", "MI", 65],
    ["Brysen Wright", "WR", 3136, "Mandarin", "FL", 38],
    ["Jaiden Bryant", "DL", 63, "Irmo", "SC", 38],
    ["Joshua Dobson", "DB", 3613, "Hough", "NC", 148],
    ["Donte Wright", "DB", 4949, "Long Beach Poly", "CA", 38],
    ["Monshun Sales", "WR", 11237, "Lawrence North", "IN", 68],
    ["Honor Fa'alave-Johnson", "S", 4671, "Cathedral Catholic", "CA", 134],
    ["Oluwasemilore Olubobola", "OL", 7486, "St. Peter's Prep", "NJ", 99],
    ["Ahmad Hudson", "TE", 2754, "Ruston", "LA", 144],
    ["Anthony Sweeney", "DL", 6107, "St. Frances Academy", "MD", 65],
    ["Trae Taylor", "QB", 12511, "Millard South", "NE", 74],
    ["Albert Simien", "OL", 2760, "Sam Houston", "LA", 99],
    ["Jamier Brown", "WR", 9431, "Wayne", "OH", 76],
    ["Kaden Henderson", "LB", 3256, "Jesuit", "FL", 99],
    ["Abraham Sesay", "DL", 8335, "Downingtown East", "PA", 99],
    ["Marcus Fakatou", "DL", 4934, "Sierra Canyon", "CA", 76],
    ["Jaxon Dollar", "TE", 3784, "East Lincoln", "NC", 142],
    ["Osani Gayles", "WR", 3593, "IMG Academy", "FL", 136],
    ["Gabriel Osborne Jr", "DB", 8592, "Mustang", "OK", 61],
    ["Mekai Brown", "DL", 6459, "Greenwich Country Day", "CT", 134],
    ["Elijah Haven", "QB", 2968, "Dunham", "LA", 138],
    ["Seneca Driver", "TE", 10857, "Boyle County", "KY", 61],
    ["Eric McFarland", "WR", 3593, "IMG Academy", "FL", 150],
    ["Nick Lennear", "WR", 3391, "Miami Carol City", "FL", 38],
    ["Caden Moss", "OL", 2734, "Jackson Academy", "MS", 76],
    ["Rashad Streets", "DL", 3630, "Millbrook", "NC", 130],
    ["Israel Abrams", "QB", 11403, "Montini Catholic", "IL", 38],
    ["Wyatt Smith", "DL", 3202, "St. Thomas Aquinas", "FL", 76],
    ["Jake Nawrot", "QB", 11563, "Hersey", "IL", 143],
    ["Ja'Hyde Brown", "WR", 10799, "Christian Academy", "KY", 37],
    ["Raylaun Henry", "DB", 6107, "St. Frances Academy", "MD", 150],
    ["Kennedy Brown", "OL", 243, "Kingwood", "TX", 150],
    ["Myels Smith", "DL", 4717, "Inglewood", "CA", 150],
    ["David Folorunsho", "DL", 11546, "St. Patrick", "IL", 99],
    ["Dakota Guerrant", "WR", 10369, "Harper Woods", "MI", 130],
    ["Landen Williams-Callis", "RB", 449, "Randle", "TX", 64],
    ["Jhadyn Nelson", "LB", 237, "Langham Creek", "TX", 65],
    ["Jakari Lipsey", "OL", 10224, "Loy Norrix", "MI", 71],
    ["Tory Pittman", "S", 12510, "Millard North", "NE", 74],
    ["Cooper Witten", "LB", 0, "Liberty Christian", "TX", 61],
    ["SaRod Baker", "RB", 419, "DeSoto", "TX", 65],
    ["Ismael Camara", "OL", 851, "Gilmer", "TX", 64],
    ["JayQuan Snell", "S", 197, "Waxahachie", "TX", 150],
    ["Xavier Sabb", "WR", 7721, "Glassboro", "NJ", 130],
    ["Xavier Hasan", "DB", 3674, "Cardinal Gibbons", "NC", 99],
    ["Kaeden Penny", "OL", 8588, "Bixby", "OK", 61],
    ["Chris Whitehead", "DL", 6035, "L.C. Bird", "VA", 144],
    ["Cooper Hackett", "OL", 8546, "Fort Gibson", "OK", 61],
    ["Juju Johnson", "DB", 4949, "Long Beach Poly", "CA", 150],
    ["Hayden Stepp", "DB", 5079, "Bishop Gorman", "NV", 130],
    ["Jaden Upshaw", "WR", 2066, "Lee County", "GA", 150],
    ["Will Mencl", "QB", 5453, "Chandler", "AZ", 130],
    ["Frederick Ards III", "DL", 3241, "Jones", "FL", 150],
    ["Zyron Forstall", "DL", 2013, "East Coweta", "GA", 150],
    ["Chance Gilbert", "S", 2013, "East Coweta", "GA", 140],
    ["Quentin Hale", "WR", 4722, "Centennial", "CA", 134],
    ["Kesean Bowman", "WR", 1961, "Brentwood Academy", "TN", 149],
    ["Mitchell Turner", "DL", 2563, "Louisville", "MS", 147],
    ["Ta'Shawn Poole", "S", 2191, "Howard", "GA", 35],
    ["Semaj Stanford", "S", 8589, "Broken Arrow", "OK", 130],
    ["Kellen Wymer", "OL", 9925, "Liberty Center", "OH", 76],
    ["Omarii Sanders", "LB", 1978, "Franklin Road Academy", "TN", 151],
    ["Toa Satele", "LB", 13579, "Mililani", "HI", 130],
    ["Layton von Brandt", "OL", 7852, "Appoquinimink", "DE", 140],
    ["Myson Johnson-Cook", "RB", 11582, "East St. Louis", "IL", 140],
    ["Kasi Currie", "DL", 4934, "Sierra Canyon", "CA", 64],
    ["Tae Walden Jr", "WR", 1704, "Collierville", "TN", 130],
    ["Kavian Bryant", "QB", 958, "Westwood", "TX", 65],
    ["Benny Easter Jr", "WR", 244, "Summer Creek", "TX", 65],
    ["AJ Randle Jr", "LB", 3687, "Garner", "NC", 99],
    ["Julius Jones", "WR", 3202, "St. Thomas Aquinas", "FL", 99],
    ["Danny Lang", "DB", 5042, "Mater Dei", "CA", 134],
    ["Ben'Jarvius Shumaker", "DL", 2599, "Choctaw County", "MS", 129],
    ["Bode Sparrow", "S", 5131, "Davis", "UT", 61],
    ["Peter Bourque", "QB", 6732, "Tabor Academy", "MA", 44],
    ["KJ Green", "DL", 2220, "Stephenson", "GA", 144],
    ["Jordan Agbanoma", "OL", 2024, "Grayson", "GA", 74],
    ["Charles Davis", "TE", 4758, "Westlake", "CA", 128],
    ["Peyton Houston", "QB", 2745, "Evangel Christian", "LA", 144],
    ["Al'King Hall", "DB", 1325, "Dothan", "AL", 38],
    ["Khalil Taylor", "WR", 8314, "Pine-Richland", "PA", 74],
    ["Kennedee Jackson", "OL", 2155, "Lithonia", "GA", 142],
    ["Roye Oliver III", "WR", 5454, "Hamilton", "AZ", 134],
    ["Brock Williams", "TE", 11524, "Libertyville", "IL", 64],
    ["Kei'Shjuan Telfair", "DB", 9403, "Euclid", "OH", 77],
    ["Allen Evans", "DB", 10922, "Trinity", "KY", 151],
    ["Antonio Berry", "OL", 8411, "Central Catholic", "PA", 147],
    ["James Halter", "OL", 8411, "Central Catholic", "PA", 99],
    ["Elias Pearl", "WR", 3267, "Port Charlotte", "FL", 141],
    ["Ace Alston", "DB", 9542, "Anderson", "OH", 99],
    ["Quentin Burrell", "WR", 11590, "Mt. Carmel", "IL", 71]
  ];
  // skill, strength, speed, stamina of a five-star
  var BARS = {QB: [9, 8, 8, 9], RB: [9, 8, 10, 9], WR: [9, 6, 10, 9], TE: [9, 9, 8, 9], OL: [10, 10, 6, 9], DL: [10, 9, 8, 9], LB: [9, 9, 9, 9], DB: [9, 7, 10, 9], S: [9, 8, 9, 9]};
  var SKIN = {'David Gabriel Georges': 0, 'Elijah Haven': 0, 'Jalen Brewster': 0}; // the ones with drawn faces; all are 18
  var KEYS = ['Skill', 'Strength', 'Speed', 'Stamina'], SPOTS = {LB: ['OLB', 'MLB']};
  function bars(row, place) { return BARS[row[1]].map(function (v, i) { return v - (place > 32 && i === 0 ? 1 : 0) - (place > 65 && i === 1 ? 1 : 0); }); }
  function school(uid) { var id = Number(uid) % 100000, out = []; if (id > 0) LIST.forEach(function (r, i) { if (r[2] === id) out.push({row: r, place: i + 1}); }); return out; }
  // made(player, bars): the caller finishes stars and potential its own way.
  function put(roster, uid, made) {
    var used = [];
    school(uid).forEach(function (e) {
      var spots = SPOTS[e.row[1]] || [e.row[1]], p = null;
      spots.forEach(function (s) { if (!p) p = roster.filter(function (q) { return q.pos === s && used.indexOf(q) < 0; })[0]; });
      if (!p) return;
      used.push(p); var parts = e.row[0].split(' '), b = bars(e.row, e.place);
      p.name = e.row[0]; p.rb_community_first = parts[0]; p.rb_community_last = parts.slice(1).join(' '); p.rl27_class = 2027; if (SKIN[p.name] != null) p.skin = SKIN[p.name];
      KEYS.forEach(function (k, i) { p['rb' + k] = b[i]; p['rbMax' + k] = Math.min(10, b[i] + (e.place <= 32 ? 2 : 1)); });
      if (made) made(p, e);
    });
    return roster;
  }
  // A top 100 senior never sits behind a made-up player at his position.
  function start(roster) {
    roster.forEach(function (p) {
      if (!p.rl27_class || !p.rb_reserve) return;
      var q = roster.filter(function (o) { return o.pos === p.pos && !o.rb_reserve && !o.rl27_class; }).sort(function (x, y) { return (x.stars || 0) - (y.stars || 0); })[0];
      if (q) { q.rb_reserve = true; p.rb_reserve = false; }
    });
    return roster;
  }
  // The same men as college freshmen: good now, great later. Community roster order (skill, strength, speed, stamina, then ceilings).
  function freshman(pos, rank) {
    var b = bars([0, pos], rank).map(function (v, i) { return Math.max(3, v - (i === 2 ? 1 : 2)); });
    return b.concat(b.map(function (v, i) { return Math.min(10, v + (rank <= 32 ? 3 : 2) - (i === 2 && v >= 8 ? 1 : 0)); }));
  }
  function row(r, team) { var n = r.name.split(' '), pos = r.pos === 'LB' ? 'OLB' : r.pos; return [team || '', n[0], n.slice(1).join(' '), '1', pos].concat(freshman(r.pos, r.rank).map(String), [SKIN[r.name] != null ? String(SKIN[r.name]) : '', String(r.uid)]); }
  function board() { return LIST.map(function (r) { return {name: r[0], pos: r[1], school: r[3], state: r[4], uid: r[5]}; }); }
  var api = {LIST: LIST, school: school, put: put, start: start, freshman: freshman, row: row, board: board};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27Class27 = api;
})(typeof window !== 'undefined' ? window : null);
