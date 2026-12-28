/*
 * RL 27 OT7: the spring 7-on-7 league, plain rules (no game calls, so
 * tests/rl27-ot7.test.cjs can run it).
 *
 * The 16 teams of the 2026 league, their cities, colors and 2026 records
 * (otseven.com); a team's strength comes from its record. The year goes:
 *   REGULAR SEASON  four games against your own conference
 *   CONFERENCE      eight-team double elimination; the last four standing
 *                   on each side go to the Finals
 *   OT7 FINALS      two groups of four, then semifinals and the final
 * A season is plain JSON. next(s) is the game you play next, finish(s, us,
 * them) records it, and everybody else's games are simulated around it.
 */
(function (root) {
  'use strict';
  var UID = 970000, BADGE = ['AD2', 'CP', 'FS', 'L82', 'LP', 'MB', 'PO', 'TB', 'C1N', 'CH', 'HS', 'RG3', 'RM', 'SFE', 'U1', 'WW'];
  // name, short, conference, city, main color, second color, wins, losses
  var TEAMS = [
    ['AD 2TENTHS', 'AD2', 'gold', 'PITTSBURGH', 'F7C600', '1B4F9C', 5, 9], ['CALI POWER', 'CALI', 'gold', 'INLAND EMPIRE', '26262A', 'D8141C', 13, 9],
    ['FIVE STARS', 'FIVE', 'gold', 'CHANDLER, AZ', '3B1F6B', 'E8DB5A', 4, 11], ['LEVEL82', 'L82', 'gold', 'BALTIMORE', '6D1FA6', 'FFFFFF', 3, 12],
    ['LO-PRO', 'LOPR', 'gold', 'LAS VEGAS', 'D8121B', 'FFFFFF', 19, 6], ['MIDWEST BOOM', 'BOOM', 'gold', 'CHICAGO', '4B0A6B', 'C8E400', 7, 9],
    ['PINK OUTLAWS', 'PINK', 'gold', 'OREM, UT', 'F9459F', '141416', 5, 9], ['TRILLION BOYS', 'TRIL', 'gold', 'LOS ANGELES', '0C0C0E', 'FFFFFF', 17, 7],
    ['C1N', 'C1N', 'diamond', 'ATLANTA', 'C9AE73', '16130C', 16, 9], ['COLD HEARTS', 'COLD', 'diamond', 'ATLANTA', '8FD3EA', '17607A', 7, 14],
    ['HELLSTAR', 'HELL', 'diamond', 'LOS ANGELES', 'E33B34', 'FFFFFF', 7, 7], ['RG3', 'RG3', 'diamond', 'HOUSTON', 'B9E6FA', '0E1B2A', 5, 10],
    ['RAW MIAMI', 'RAW', 'diamond', 'MIAMI', '62C3DD', '101418', 16, 6], ['SFE', 'SFE', 'diamond', 'MIAMI', 'F2F04A', '101010', 13, 9],
    ['TEAM UNO', 'UNO', 'diamond', 'ORANGE COUNTY', '06121F', '3FA9DC', 3, 11], ['WUNNA WARRIORS', 'WUNN', 'diamond', 'DALLAS', 'F4F4F2', '101010', 10, 12]
  ].map(function (t, i) { var pct = (t[6] + 3) / (t[6] + t[7] + 6); return {id: i, uid: UID + i, badge: BADGE[i], name: t[0], code: t[1], conf: t[2], city: t[3], primary: t[4], secondary: t[5], w: t[6], l: t[7], power: Math.round((3.4 + pct * 7.4) * 10) / 10}; });
  var REG = 4;

  // ---- Leaving in the middle of a game ----------------------------------------
  // Which game this is: the save only fits the one it came from.
  function gameKey(s, g, who) { return [who || '', s.me, s.year, g.stage, g.day, g.a, g.b].join('|'); }
  // before = the last lineup {score: [us, them], pos: 0 you / 1 them, down, spot, yards, q, sec}, now = the same facts
  // at this moment. Points or a change of possession since then start a new drive.
  function midGame(before, now) {
    var m = Object.assign({}, before, {score: now.score.slice(), q: now.q, sec: now.sec, stats: now.stats || before.stats}), us = now.score[0] - before.score[0], them = now.score[1] - before.score[1];
    if (us > 0 || them > 0) { m.pos = us > 0 ? 1 : 0; m.fresh = 1; if (us === 6) m.score[0]++; if (them === 6) m.score[1]++; } // the try is not played again: it counts as good
    else if (now.pos !== before.pos) { m.pos = now.pos; m.fresh = 1; }
    return m;
  }
  function clock(m) { return ['1ST', '2ND', '3RD', '4TH'][m.q - 1] + ' ' + Math.floor(m.sec / 60) + ':' + ('0' + Math.floor(m.sec % 60)).slice(-2); }

  function rng(s) { s.seed = (s.seed * 1103515245 + 12345) % 2147483648; return s.seed / 2147483648; }
  function shuffle(s, list) { list = list.slice(); for (var i = list.length - 1; i > 0; i--) { var j = Math.floor(rng(s) * (i + 1)), t = list[i]; list[i] = list[j]; list[j] = t; } return list; }
  function conf(name) { return TEAMS.filter(function (t) { return t.conf === name; }).map(function (t) { return t.id; }); }
  // A real 7-on-7 score: touchdowns with a one or two point play after each.
  function points(s, edge) {
    var n = 0, i, want = 4 + edge * 0.42;
    for (i = 0; i < 9; i++) if (rng(s) < want / 9) { var r = rng(s); n += r < 0.66 ? 7 : r < 0.82 ? 8 : 6; }
    return n;
  }
  function sim(s, a, b) {
    var d = TEAMS[a].power - TEAMS[b].power, x = points(s, d), y = points(s, -d);
    while (x === y) { if (rng(s) < 0.5 + d * 0.05) x += rng(s) < 0.5 ? 6 : 7; else y += rng(s) < 0.5 ? 6 : 7; }
    return [x, y];
  }
  function game(stage, a, b, extra) { return Object.assign({stage: stage, a: a, b: b, sa: null, sb: null}, extra); }
  function winner(g) { return g.sa == null ? null : g.sa > g.sb ? g.a : g.b; }
  function loser(g) { return g.sa == null ? null : g.sa > g.sb ? g.b : g.a; }
  function has(g, id) { return g.a === id || g.b === id; }

  // Everybody in a conference plays everybody once over seven rounds; the season uses the first four.
  function rounds(ids) {
    var list = ids.slice(), out = [], n = list.length;
    for (var r = 0; r < n - 1; r++) { var day = []; for (var i = 0; i < n / 2; i++) day.push([list[i], list[n - 1 - i]]); out.push(day); list.splice(1, 0, list.pop()); }
    return out;
  }
  function create(me, seed, year) {
    var s = {v: 1, me: me, seed: Math.abs(Math.floor(seed)) % 2147483647 || 7, year: year || 1, phase: 'regular', day: 0, games: [], alive: true, champ: null, stats: {}};
    ['gold', 'diamond'].forEach(function (c) { rounds(shuffle(s, conf(c))).slice(0, REG).forEach(function (day, d) { day.forEach(function (p) { s.games.push(game('regular', p[0], p[1], {day: d, conf: c})); }); }); });
    return s;
  }
  function record(s, id, stage) {
    var r = {w: 0, l: 0, pf: 0, pa: 0};
    s.games.forEach(function (g) { if (g.sa == null || !has(g, id) || stage && g.stage !== stage) return; var mine = g.a === id ? g.sa : g.sb, other = g.a === id ? g.sb : g.sa; r[mine > other ? 'w' : 'l']++; r.pf += mine; r.pa += other; });
    return r;
  }
  function table(s, ids, stage) {
    return ids.map(function (id) { return Object.assign({id: id}, record(s, id, stage)); }).sort(function (x, y) { return y.w - x.w || x.l - y.l || (y.pf - y.pa) - (x.pf - x.pa) || y.pf - x.pf || x.id - y.id; });
  }
  function today(s) { return s.games.filter(function (g) { return g.stage === s.phase && g.day === s.day; }); }
  function next(s) { return today(s).filter(function (g) { return g.sa == null && has(g, s.me); })[0] || null; }
  function losses(s, id) { return record(s, id, 'conf').l; }

  // ---- The conference bracket -----------------------------------------------
  // Six days. Lose twice and you are out; four teams are left after day 3,
  // and all four go to the Finals. Days 4 to 6 settle the conference title.
  function confDay(s, day) {
    ['gold', 'diamond'].forEach(function (c) {
      var ids = table(s, conf(c), 'regular').map(function (r) { return r.id; }), of = function (d, tag) { return s.games.filter(function (g) { return g.stage === 'conf' && g.conf === c && g.day === d && g.side === tag; }); };
      function add(side, pairs) { pairs.forEach(function (p) { s.games.push(game('conf', p[0], p[1], {day: day, conf: c, side: side})); }); }
      var W = function (d, t) { return of(d, t).map(winner); }, L = function (d, t) { return of(d, t).map(loser); }, a, b;
      if (day === 0) add('w', [[ids[0], ids[7]], [ids[3], ids[4]], [ids[1], ids[6]], [ids[2], ids[5]]]);
      if (day === 1) { a = W(0, 'w'); b = L(0, 'w'); add('w', [[a[0], a[1]], [a[2], a[3]]]); add('l', [[b[0], b[1]], [b[2], b[3]]]); }
      if (day === 2) { a = L(1, 'w'); b = W(1, 'l'); add('l', [[a[0], b[1]], [a[1], b[0]]]); }
      if (day === 3) { a = W(1, 'w'); b = W(2, 'l'); add('w', [[a[0], a[1]]]); add('l', [[b[0], b[1]]]); }
      if (day === 4) add('l', [[L(3, 'w')[0], W(3, 'l')[0]]]);
      if (day === 5) add('f', [[W(3, 'w')[0], W(4, 'l')[0]]]);
    });
  }
  function qualified(s, c) { return conf(c).filter(function (id) { var n = s.games.filter(function (g) { return g.stage === 'conf' && g.day <= 2 && g.sa != null && loser(g) === id; }).length; return n < 2; }); }
  function confSeeds(s, c) {
    var f = s.games.filter(function (g) { return g.stage === 'conf' && g.conf === c; }), last = f.filter(function (g) { return g.side === 'f'; })[0], semi = f.filter(function (g) { return g.day === 4; })[0], first = f.filter(function (g) { return g.day === 3 && g.side === 'l'; })[0];
    return [winner(last), loser(last), loser(semi), loser(first)];
  }
  // ---- The Finals --------------------------------------------------------------
  function finals(s) {
    var g = confSeeds(s, 'gold'), d = confSeeds(s, 'diamond');
    s.groups = [[g[0], d[1], g[2], d[3]], [d[0], g[1], d[2], g[3]]];
    s.groups.forEach(function (ids, k) { rounds(ids).forEach(function (day, i) { day.forEach(function (p) { s.games.push(game('group', p[0], p[1], {day: i, group: k})); }); }); });
  }
  function groupTable(s, k) { return table(s, s.groups[k], 'group'); }

  // ---- Moving on -------------------------------------------------------------------
  function playOut(s) { today(s).forEach(function (g) { if (g.sa != null) return; var r = sim(s, g.a, g.b); g.sa = r[0]; g.sb = r[1]; }); }
  function advance(s) {
    if (s.phase === 'regular') { if (++s.day >= REG) { s.phase = 'conf'; s.day = 0; confDay(s, 0); } }
    else if (s.phase === 'conf') { if (++s.day > 5) { s.phase = 'group'; s.day = 0; finals(s); } else confDay(s, s.day); }
    else if (s.phase === 'group') { if (++s.day > 2) { var a = groupTable(s, 0), b = groupTable(s, 1); s.phase = 'semi'; s.day = 0; s.games.push(game('semi', a[0].id, b[1].id, {day: 0})); s.games.push(game('semi', b[0].id, a[1].id, {day: 0})); } }
    else if (s.phase === 'semi') { var w = today(s).map(winner); s.phase = 'final'; s.day = 0; s.games.push(game('final', w[0], w[1], {day: 0})); }
    else if (s.phase === 'final') { s.champ = winner(today(s)[0]); s.phase = 'done'; }
    s.alive = alive(s);
  }
  // Still playing? Out after a second bracket loss (unless four are already through), in the groups or the semis.
  function alive(s) {
    if (s.phase === 'regular' || s.phase === 'conf' && s.day <= 2) return s.phase === 'regular' || losses(s, s.me) < 2;
    if (s.phase === 'conf') return qualified(s, TEAMS[s.me].conf).indexOf(s.me) >= 0;
    if (s.phase === 'done') return s.champ === s.me;
    return s.games.some(function (g) { return g.stage === s.phase && has(g, s.me); });
  }
  // Skip the days you have off (a bye, or already through to the Finals).
  function settle(s) { var guard = 0; while (s.phase !== 'done' && !next(s) && s.alive && guard++ < 20) { playOut(s); advance(s); } return next(s); }
  function finish(s, us, them, line) {
    var g = next(s); if (!g || us === them) return null;
    var mine = g.a === s.me; g.sa = mine ? us : them; g.sb = mine ? them : us; g.played = !line || line.sim ? 0 : 1;
    if (line) Object.keys(line).forEach(function (k) { if (typeof line[k] === 'number') s.stats[k] = (s.stats[k] || 0) + line[k]; });
    playOut(s); advance(s); settle(s); return g;
  }
  function simNext(s) { var g = next(s); if (!g) return null; var r = sim(s, g.a, g.b), mine = g.a === s.me; return finish(s, mine ? r[0] : r[1], mine ? r[1] : r[0], {sim: true}); }
  function watchOut(s) { var guard = 0; while (s.phase !== 'done' && guard++ < 40) { playOut(s); advance(s); } return s.champ; }
  function title(s, g) {
    g = g || next(s); if (!g) return s.phase === 'done' ? 'SEASON OVER' : '';
    var c = g.conf === 'gold' ? 'GOLD' : 'DIAMOND';
    if (g.stage === 'regular') return 'REGULAR SEASON   GAME ' + (g.day + 1) + ' OF ' + REG;
    if (g.stage === 'conf') return g.side === 'f' ? c + ' CONFERENCE FINAL' : c + ' TOURNAMENT   ' + (g.side === 'w' ? 'WINNERS BRACKET' : 'ELIMINATION BRACKET');
    if (g.stage === 'group') return 'OT7 FINALS   GROUP ' + (g.group ? 'B' : 'A') + '   GAME ' + (g.day + 1);
    return g.stage === 'semi' ? 'OT7 FINALS   SEMIFINAL' : 'OT7 CHAMPIONSHIP';
  }
  // How it ended for you, in a few words.
  function result(s) {
    if (s.champ === s.me) return 'OT7 CHAMPIONS';
    var mine = s.games.filter(function (g) { return g.sa != null && has(g, s.me); }).pop(); if (!mine) return '';
    return {regular: 'REGULAR SEASON', conf: 'OUT IN THE CONFERENCE TOURNAMENT', group: 'OUT IN THE GROUP STAGE', semi: 'LOST IN THE SEMIFINALS', final: 'OT7 RUNNERS-UP'}[mine.stage];
  }

  // ---- On the field ---------------------------------------------------------------
  // Field spots the engine uses: yards past midfield, so +10 is the opponent's 40.
  var START = 10, MARKS = [25, 40, 50];
  function toGo(spot) { for (var i = 0; i < MARKS.length; i++) if (spot < MARKS[i] - 0.5) return MARKS[i] - spot; return 1; }

  var api = {gameKey: gameKey, midGame: midGame, clock: clock, TEAMS: TEAMS, UID: UID, REG: REG, START: START, toGo: toGo, create: create, next: next, finish: finish, simNext: simNext, watchOut: watchOut, settle: settle, record: record, table: table, groupTable: groupTable, conf: conf, winner: winner, loser: loser, title: title, result: result, qualified: qualified, today: today, sim: sim};
  if (root) root.RL27OT7Core = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : null);
