/*
 * RL 27 record chases: the marks and the math. Plain code (tests/rl27-records.test.cjs).
 * NFL marks are the regular season ones after the 2025 season; college marks
 * are the NCAA's for the top division. A line is {yds, td, rushYds, rushTd,
 * sacks, int, fg} for one game, a season or a career.
 */
(function (root) {
  'use strict';
  var NAME = {yds: 'YARDS', td: 'TOUCHDOWNS', rushYds: 'RUSHING YARDS', rushTd: 'RUSHING TOUCHDOWNS', sacks: 'SACKS', int: 'INTERCEPTIONS', fg: 'FIELD GOALS'};
  var KIND = {QB: {yds: 'PASSING YARDS', td: 'TOUCHDOWN PASSES'}, WR: {yds: 'RECEIVING YARDS', td: 'TOUCHDOWN CATCHES'}, TE: {yds: 'RECEIVING YARDS', td: 'TOUCHDOWN CATCHES'}};
  var UNIT = {yds: 'YARDS', rushYds: 'YARDS', td: 'TDS', rushTd: 'TDS', sacks: 'SACKS', int: 'PICKS', fg: 'FIELD GOALS'}, STEP = {yds: 150, rushYds: 120, td: 3, rushTd: 3, sacks: 2, int: 2, fg: 3}, REC = {
    nfl: {
      QB: {yds: {game: [554, 'Norm Van Brocklin', 1951], season: [5477, 'Peyton Manning', 2013], career: [89214, 'Tom Brady', 2022]}, td: {game: [7, 'Eight quarterbacks', 0], season: [55, 'Peyton Manning', 2013], career: [649, 'Tom Brady', 2022]}},
      RB: {rushYds: {game: [296, 'Adrian Peterson', 2007], season: [2105, 'Eric Dickerson', 1984], career: [18355, 'Emmitt Smith', 2004]}, rushTd: {game: [6, 'Ernie Nevers', 1929], season: [28, 'LaDainian Tomlinson', 2006], career: [164, 'Emmitt Smith', 2004]}},
      WR: {yds: {game: [336, 'Flipper Anderson', 1989], season: [1964, 'Calvin Johnson', 2012], career: [22895, 'Jerry Rice', 2004]}, td: {game: [5, 'Jerry Rice and others', 0], season: [23, 'Randy Moss', 2007], career: [197, 'Jerry Rice', 2004]}},
      TE: {yds: {season: [1416, 'Travis Kelce', 2020], career: [15127, 'Tony Gonzalez', 2013]}, td: {season: [17, 'Rob Gronkowski', 2011], career: [116, 'Antonio Gates', 2018]}},
      DL: {sacks: {game: [7, 'Derrick Thomas', 1990], season: [23, 'Myles Garrett', 2025], career: [200, 'Bruce Smith', 2003]}},
      DB: {int: {game: [4, 'Many players', 0], season: [14, 'Night Train Lane', 1952], career: [81, 'Paul Krause', 1979]}},
      K: {fg: {game: [8, 'Rob Bironas', 2007], season: [44, 'David Akers', 2011], career: [599, 'Adam Vinatieri', 2019]}}
    },
    college: {
      QB: {yds: {game: [734, 'Halliday and Mahomes', 2016], season: [5967, 'Bailey Zappe', 2021], career: [19217, 'Case Keenum', 2011]}, td: {game: [11, 'David Klingler', 1990], season: [62, 'Bailey Zappe', 2021], career: [155, 'Case Keenum', 2011]}},
      RB: {rushYds: {game: [427, 'Samaje Perine', 2014], season: [2628, 'Barry Sanders', 1988], career: [6405, 'Donnel Pumphrey', 2016]}, rushTd: {game: [8, 'Howard Griffith and others', 0], season: [37, 'Barry Sanders', 1988], career: [88, 'Keenan Reynolds', 2015]}},
      WR: {yds: {game: [405, 'Troy Edwards', 1998], season: [2060, 'Trevor Insley', 1999], career: [5285, 'Corey Davis', 2016]}, td: {game: [7, 'Rashaun Woods', 2003], season: [27, 'Troy Edwards', 1998], career: [60, 'Jarett Dillard', 2008]}},
      DL: {sacks: {season: [24, 'Terrell Suggs', 2002], career: [44, 'Terrell Suggs', 2002]}},
      DB: {int: {season: [14, 'Al Worley', 1968], career: [29, 'Al Brosky', 1952]}}
    }
  };
  REC.college.TE = REC.college.WR; ['nfl', 'college'].forEach(function (l) { REC[l].LB = REC[l].DL; REC[l].S = REC[l].DB; });
  function num(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function commas(v) { return String(Math.round(num(v))).replace(/\B(?=(\d{3})+(?!\d))/g, ','); }
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); h ^= h >>> 13; h = Math.imul(h, 1540483477); return (h ^ h >>> 15) >>> 0; }
  // A high school's own marks: made up, the same every time for the same school.
  var OLD = 'Terrell Boone,Mike Sandoval,Dre Hollins,Eddie Kowalski,Marcus Tate,Ray Whitlock,Cedric Pope,Tony Vasquez'.split(','), HS = {QB: {yds: [310, 2450], td: [5, 27]}, RB: {rushYds: [218, 1580], rushTd: [4, 21]}, WR: {yds: [196, 1190], td: [4, 15]}, TE: {yds: [142, 760], td: [3, 10]}, DL: {sacks: [4, 14]}, LB: {sacks: [3, 11]}, DB: {int: [3, 9]}, S: {int: [3, 9]}, K: {fg: [4, 17]}};
  function school(name, pos) { var out = {}, h = HS[pos] || {}; Object.keys(h).forEach(function (k) { out[k] = {}; ['game', 'season'].forEach(function (s, i) { var v = hash(name + k + s); out[k][s] = [Math.round(h[k][i] * (0.92 + v % 17 / 100)), OLD[(v >>> 6) % OLD.length], 1986 + (v >>> 10) % 36]; }); }); return out; }
  // Every mark a player can go after. own: his own marks from other years, by id.
  function marks(level, pos, own, name) {
    var t = level === 'hs' ? school(name, pos) : (REC[level] || {})[pos] || {}, out = [];
    Object.keys(t).forEach(function (k) { Object.keys(t[k]).forEach(function (span) { var m = t[k][span], id = level + ':' + span + ':' + k, o = own && own[id]; out.push({id: id, level: level, span: span, key: k, mark: o ? Math.max(o.v, m[0]) : m[0], who: o ? 'You' : m[1], year: o ? 0 : m[2], mine: o || null, what: (KIND[pos] || {})[k] || NAME[k], unit: UNIT[k]}); }); }); return out;
  }
  function title(e) { return (e.level === 'nfl' ? 'NFL ' : e.level === 'hs' ? 'SCHOOL ' : 'COLLEGE ') + (e.span === 'game' ? 'ONE GAME' : e.span === 'season' ? 'SINGLE SEASON' : 'CAREER') + ' RECORD'; }
  function value(e, live, season, career) { return num(live[e.key]) + (e.span === 'season' ? num(season[e.key]) : e.span === 'career' ? num(career[e.key]) : 0); }
  // The one to watch: close enough to happen today. games: how many this season.
  function chase(list, live, season, career, games, year) {
    var best = null; list.forEach(function (e) {
      if (e.done || e.span !== 'game' && e.mine && (e.span === 'career' || e.mine.y === year)) return; var v = value(e, live, season, career), left = e.mark - v + 1; if (left <= 0 || v <= 0) return;
      var near = e.span === 'game' ? v >= e.mark * 0.6 : num(games) >= 2 && left <= Math.max(STEP[e.key] || 1, num(season[e.key]) / Math.max(1, num(games)) * 1.4); if (!near) return; var r = {e: e, v: v, left: left, k: v / e.mark}; if (!best || r.k > best.k) best = r;
    }); return best;
  }
  function fell(list, before, now, season, career, year) { // the marks that went down on this play
    return list.filter(function (e) { if (e.done || e.span !== 'game' && e.mine && (e.span === 'career' || e.mine.y === year)) return false; return value(e, before, season, career) <= e.mark && value(e, now, season, career) > e.mark; }).sort(function (a, b) { return ['career', 'season', 'game'].indexOf(a.span) - ['career', 'season', 'game'].indexOf(b.span); });
  }
  var api = {REC: REC, STEP: STEP, marks: marks, title: title, value: value, chase: chase, fell: fell, commas: commas, num: num, UNIT: UNIT}; if (typeof module !== 'undefined' && module.exports) module.exports = api; if (root) root.RL27RecordsCore = api;
})(typeof window !== 'undefined' ? window : null);
