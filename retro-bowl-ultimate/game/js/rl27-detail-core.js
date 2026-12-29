/*
 * RL 27 detailed stats: what is shown for each position. Plain code
 * (tests/rl27-detail.test.cjs). rl27-detail.js counts them on the field.
 * tiles: the five big numbers. rates: two bars, each with a tick at a good
 * starter's mark. more: the small row. Linemen and linebackers rushing the
 * passer keep their own page (rl27-rush.js).
 */
(function (root) {
  'use strict';
  function n(v) { v = Number(v); return Number.isFinite(v) ? v : 0; }
  function per(a, b, d) { return n(b) ? n(a) / n(b) : 0; }
  function one(v) { return (Math.round(v * 10) / 10).toFixed(1); }
  function pct(v) { return Math.round(v * 100) + '%'; }
  var SETS = {
    QB: {tiles: [['YARDS', 'yds'], ['TD', 'td'], ['INT', 'int'], ['YARDS A THROW', function (l) { return one(per(l.yds, l.att)); }], ['BIG PLAYS', 'big']],
      rates: [['COMPLETIONS', 'comp', 'att', 0.65], ['WHEN PRESSURED', 'pComp', 'pAtt', 0.48]],
      more: [['DEEP BALLS', function (l) { return n(l.deepComp) + '/' + n(l.deepAtt); }], ['TIME TO THROW', function (l) { return one(per(l.time, l.timed) / 60) + 's'; }], ['FIRST DOWNS', 'firsts'], ['SACKED', 'sacks']]},
    RB: {tiles: [['RUSH YARDS', 'rushYds'], ['YARDS A CARRY', function (l) { return one(per(l.rushYds, l.carries)); }], ['RUSH TD', 'rushTd'], ['AFTER CONTACT', 'after'], ['MISSED TACKLES', 'missed']],
      rates: [['RUNS THAT MADE A FIRST DOWN', 'firsts', 'carries', 0.24], ['STUFFED AT THE LINE', 'stuffed', 'carries', 0.17, true]],
      more: [['10+ YARD RUNS', 'big'], ['LONGEST', 'long'], ['CATCHES', 'rec'], ['FUMBLES', 'fumbles']]},
    WR: {tiles: [['CATCHES', 'rec'], ['YARDS', 'yds'], ['TD', 'td'], ['AFTER THE CATCH', 'yac'], ['YARDS OPEN', function (l) { return one(per(l.sep, l.seps)); }]],
      rates: [['CATCH RATE', 'rec', 'targets', 0.65], ['OPEN WHEN HE THREW', 'open', 'routes', 0.4]],
      more: [['CONTESTED', function (l) { return n(l.contWon) + '/' + n(l.cont); }], ['FIRST DOWNS', 'firsts'], ['20+ YARDS', 'big'], ['YDS A ROUTE', function (l) { return one(per(l.yds, l.routes)); }]]},
    OL: {tiles: [['PASS BLOCKS', 'snaps'], ['PRESSURES ALLOWED', 'allowed'], ['SACKS ALLOWED', 'sacksAllowed'], ['RUN BLOCKS', 'runs'], ['YARDS A RUN', function (l) { return one(per(l.runYds, l.runs)); }]],
      rates: [['CLEAN PASS BLOCKS', 'clean', 'snaps', 0.94], ['RUNS OF 4+ YARDS', 'goodRuns', 'runs', 0.45]], more: [['BLOCKS WON', 'blocks'], ['TEAM RUSH YDS', 'runYds'], ['10+ RUNS', 'big'], ['PLAYS', function (l) { return n(l.snaps) + n(l.runs); }]]},
    DB: {tiles: [['THROWN AT', 'tgt'], ['CATCHES ALLOWED', 'recA'], ['YARDS ALLOWED', 'ydsA'], ['BREAKUPS', 'pbu'], ['INT', 'int']],
      rates: [['CATCHES ALLOWED', 'recA', 'tgt', 0.58, true], ['LOCKED DOWN', 'tight', 'cover', 0.55]], more: [['TD ALLOWED', 'tdA'], ['TACKLES', 'tackles'], ['YDS A TARGET', function (l) { return one(per(l.ydsA, l.tgt)); }], ['PASS PLAYS', 'cover']]},
    K: {tiles: [['FIELD GOALS', function (l) { return n(l.fg) + '/' + n(l.fga); }], ['LONGEST', 'long'], ['EXTRA POINTS', function (l) { return n(l.xp) + '/' + n(l.xpa); }], ['40+ YARDS', function (l) { return n(l.farIn) + '/' + n(l.far); }], ['50+ YARDS', function (l) { return n(l.bombIn) + '/' + n(l.bomb); }]],
      rates: [['FIELD GOAL RATE', 'fg', 'fga', 0.84], ['EXTRA POINT RATE', 'xp', 'xpa', 0.95]], more: [['POINTS', function (l) { return n(l.fg) * 3 + n(l.xp); }], ['MISSES', function (l) { return n(l.fga) - n(l.fg) + n(l.xpa) - n(l.xp); }], ['UNDER 40', function (l) { return Math.max(0, n(l.fg) - n(l.farIn)) + '/' + Math.max(0, n(l.fga) - n(l.far)); }], ['KICKS', function (l) { return n(l.fga) + n(l.xpa); }]]}
  };
  SETS.TE = SETS.WR; SETS.S = SETS.DB;
  var BEST = {long: 1, retLong: 1}; // kept as a high, not added up
  function set(pos) { return SETS[pos] || null; }
  function show(l, k) { return typeof k === 'function' ? k(l) : String(n(l[k])); }
  function add(a, b) { Object.keys(b || {}).forEach(function (k) { if (typeof b[k] !== 'number') return; a[k] = BEST[k] ? Math.max(n(a[k]), b[k]) : n(a[k]) + b[k]; }); return a; }
  // What the engine already counts for a game, in this page's words.
  var FROM = {QB: ['att', 'comp', 'yds', 'td', 'int', 'sacks', 'fumbles'], RB: ['carries', 'rushYds', 'rushTd', 'rec', 'yds', 'td', 'fumbles'], WR: ['rec', 'targets', 'yac', 'yds', 'td', 'fumbles'], OL: ['blocks'], DB: ['tackles', 'int', 'pbu', 'sacks'], K: ['fg', 'fga', 'xp', 'xpa']};
  FROM.TE = FROM.WR; FROM.S = FROM.DB; FROM.LB = ['tackles', 'int', 'pbu'];
  function join(pos, line, extra) { var o = {}; (FROM[pos] || []).forEach(function (k) { o[k] = n(line && line[k]); }); if (pos === 'K' && n(line && line.longest)) o.long = n(line.longest); return add(o, extra); }
  function any(l) { return Object.keys(l || {}).some(function (k) { return n(l[k]) !== 0; }); }
  function better(r, v) { return r[4] ? v <= r[3] : v >= r[3]; }
  function say(pos, l) {
    var a; if (!any(l)) return 'Play a game and this fills up.'; if (n(l.ret)) return 'Kick returns: ' + n(l.ret) + ' for ' + n(l.retYds) + ' yards, long of ' + n(l.retLong) + (n(l.retTd) ? ', ' + n(l.retTd) + ' touchdown' + (n(l.retTd) > 1 ? 's' : '') : '') + '.';
    if (pos === 'QB') return n(l.pAtt) >= 4 && per(l.pComp, l.pAtt) >= 0.5 ? 'Pressure does not bother you. ' + pct(per(l.pComp, l.pAtt)) + ' with somebody in your face.' : n(l.deepAtt) >= 3 && per(l.deepComp, l.deepAtt) >= 0.45 ? 'You are killing people over the top.' : n(l.att) >= 8 && per(l.comp, l.att) >= 0.68 ? 'The ball goes where you want it.' : 'Get it out quick when the rush comes.';
    if (pos === 'RB') { a = per(l.after, l.carries); return n(l.carries) >= 5 && a >= 2.5 ? 'First contact does not bring you down. ' + one(a) + ' yards after it, every carry.' : n(l.missed) >= 4 ? n(l.missed) + ' people have missed you in the open.' : n(l.carries) >= 5 && per(l.stuffed, l.carries) > 0.25 ? 'Too many runs are going nowhere. Try the outside.' : 'Keep pounding. The long one is coming.'; }
    if (pos === 'WR' || pos === 'TE') { a = per(l.sep, l.seps); return n(l.seps) >= 3 && a >= 3 ? 'Nobody is close to you. ' + one(a) + ' yards open when the ball gets there.' : n(l.cont) >= 3 && per(l.contWon, l.cont) >= 0.5 ? 'Covered does not mean covered with you.' : n(l.rec) >= 3 && per(l.yac, l.rec) >= 6 ? 'The catch is only the start of it.' : 'Win off the line and he will find you.'; }
    if (pos === 'OL') return n(l.snaps) >= 8 && !n(l.sacksAllowed) ? 'Your quarterback is still clean.' : n(l.snaps) >= 8 && per(l.allowed, l.snaps) > 0.12 ? 'They are getting around you. Watch the inside move.' : 'Nobody notices you. That is the job.';
    if (pos === 'K') return n(l.bombIn) ? 'You have made one from past fifty. They have to guard the logo.' : n(l.fga) && n(l.fg) === n(l.fga) ? 'You have not missed.' : 'Next kick is the only one that matters.';
    return n(l.cover) >= 12 && n(l.tgt) <= n(l.cover) * 0.08 ? 'They will not even look at your side.' : n(l.tgt) >= 3 && per(l.recA, l.tgt) <= 0.4 ? 'Throwing at you is a bad idea.' : n(l.tgt) >= 3 && per(l.ydsA, l.tgt) >= 10 ? 'They found you. Play tighter.' : 'Stay on his hip.';
  }
  var api = {SETS: SETS, FROM: FROM, set: set, show: show, add: add, join: join, any: any, per: per, one: one, pct: pct, better: better, say: say, num: n};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27DetailCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
