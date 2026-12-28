/*
 * RL 27 bad blood: the rules and the words for rivalry week and the fights in
 * rivalry games. Plain code, no game objects (tests/rl27-beef.test.cjs).
 * rl27-beef.js runs the week, rl27-fights.js runs the field.
 *
 * heat is 0-100. The week sets it, your answer moves it, a fight moves it.
 * Nobody real is quoted: the talk comes from your made-up career rival, fans,
 * the radio man and unnamed players.
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(l, r) { return l[Math.min(l.length - 1, Math.floor(r * l.length))]; }
  // The NFL's old grudges, by nickname. Everybody else in the division is a rivalry too, a cooler one.
  var ARCH = [['Bears', 'Packers'], ['Cowboys', 'Eagles'], ['Steelers', 'Ravens'], ['Chiefs', 'Raiders'], ['49ers', 'Seahawks'], ['Saints', 'Falcons'], ['Patriots', 'Jets'], ['Giants', 'Commanders'], ['Browns', 'Bengals'], ['Broncos', 'Chargers'], ['Bills', 'Dolphins'], ['Colts', 'Titans'], ['Texans', 'Jaguars'], ['Vikings', 'Lions'], ['Rams', 'Cardinals'], ['Buccaneers', 'Panthers']];
  function arch(a, b) { a = String(a || '').toLowerCase(); b = String(b || '').toLowerCase(); return ARCH.some(function (p) { var x = p[0].toLowerCase(), y = p[1].toLowerCase(); return x === a && y === b || x === b && y === a; }); }
  // kind: 'named' (a rivalry with a name, or the NFL's old ones), 'set', 'division', 'school'. mine: your own rival is on their team.
  function base(kind, mine, rivalHeat) { return clamp({named: 55, set: 48, school: 45, division: 34, revenge: 48}[kind] || (mine ? 30 : 0), 0, 100) + (mine ? 12 + Math.round(num(rivalHeat) * 0.2) : 0); }
  function warm(h) { h = clamp(num(h), 0, 100); return h >= 80 ? 'BOILING OVER' : h >= 60 ? 'BAD BLOOD' : h >= 40 ? 'HEATED' : 'SIMMERING'; }
  // Your answer before the game.
  var ANSWERS = {
    talk: {t: 'TALK BACK', heat: 25, fans: 0.04, rep: -3, coach: -2, line: 'You said it with your chest. They heard you.'},
    laugh: {t: 'LAUGH IT OFF', heat: 5, fans: 0.015, rep: 1, coach: 0, line: 'You laughed in their face. Somehow that made them madder.'},
    quiet: {t: 'STAY QUIET', heat: -20, fans: 0, rep: 3, coach: 3, line: 'Not one word. Your coach noticed.'}
  };
  var SPEECH = {
    fire: {t: 'FIRE THEM UP', heat: 25, line: 'The whole locker room is standing on the benches.'},
    cool: {t: 'KEEP THEM COOL', heat: -20, line: 'No flags. No nonsense. Win the game.'}
  };

  // ---- When a fight starts -------------------------------------------------------------------------
  // g: {heat, fights, since (plays since the last one), quarter, seconds, down, kicking, close}
  function most(h) { return h >= 75 ? 3 : h >= 45 ? 2 : 1; }
  function chance(g) {
    if (num(g.heat) <= 0 || g.kicking || !(g.down >= 1 && g.down <= 4) || g.fights >= most(g.heat) || g.since < 5) return 0;
    if (g.quarter === 2 && g.seconds < 30 || g.quarter >= 4 && g.seconds < 60) return 0; // never in the way of a two minute drill
    if (!g.fights && g.quarter >= 3) return 0.3; // one is coming
    return 0.04 + clamp(g.heat, 0, 100) / 100 * 0.12;
  }
  function start(r) { return r < 0.4 ? 'shove' : 'swing'; }
  // Who gets the flag: 'us', 'them' or 'both' (offsetting, no yards).
  // began: you walked over and started it, so the officials saw you first.
  function flag(choice, r, began) {
    if (began && choice === 'shove') return r < 0.6 ? 'us' : 'both';
    if (began && choice === 'swing') return r < 0.8 ? 'us' : 'both';
    if (choice === 'talk') return r < 0.65 ? 'them' : 'both'; // he put his hands on you
    if (choice === 'walk') return r < 0.75 ? 'them' : 'both';
    if (choice === 'shove') return r < 0.6 ? 'both' : r < 0.8 ? 'them' : 'us';
    if (choice === 'swing') return r < 0.5 ? 'us' : 'both';
    return r < 0.5 ? 'both' : r < 0.75 ? 'them' : 'us';
  }
  // Does your side win the scrap? Strength decides, luck helps.
  function wins(a, b, r) { return r < clamp(0.5 + (num(a, 5) - num(b, 5)) * 0.07, 0.15, 0.85); }
  // You talk first: he walks off, talks back, or puts his hands on you.
  function react(r, heat) { var h = clamp(num(heat), 0, 100) / 100; return r < 0.2 + h * 0.4 ? 'shove' : r < 0.65 + h * 0.2 ? 'back' : 'walk'; }
  // After the whistle, twice a game at most, and not on every play.
  function mayStart(g) { return !g.busy && !g.kicking && g.down >= 1 && g.down <= 4 && num(g.picked) < 2 && num(g.gap, 9) >= 3; }
  var COST = {talk: {coach: -1, rep: -2, team: 1, fans: 0.02}, walk: {coach: 4, rep: 3, team: 0, fans: 0}, shove: {coach: 0, rep: -1, team: 3, fans: 0.02}, swing: {coach: -6, rep: -7, team: 3, fans: 0.05}};
  function cost(choice, won, flagged, began) { var c = Object.assign({}, COST[choice]); if (began && choice !== 'talk') { c.coach -= 3; c.rep -= 2; c.fans += 0.01; } if (choice === 'swing' && won) c.fans += 0.03; if (flagged) c.coach -= 3; return c; }
  // Fifteen yards, or half the distance. off: the flag is on the offense. at: yards past midfield, their way.
  function walkOff(s, off) {
    if (off) { var back = Math.min(15, Math.floor((s.at + 50) / 2)); return {at: s.at - back, need: s.need + back, down: s.down, yards: back}; }
    var up = Math.min(15, Math.floor((50 - s.at) / 2)); return {at: s.at + up, need: Math.min(10, 50 - s.at - up), down: 1, yards: up};
  }

  // ---- Words. {L} you {H} your rival {S} your team {O} their team {N} the game's name ----------------
  var SAY = {
    rival: ['Circled this one back in the summer. {L} better bring a helmet that fits.', '{L} has been ducking me all year. Nowhere to hide this week.', 'Tell {L} I will be waiting at midfield. He knows what for.', 'I do not like {L}. I do not like {S}. Kickoff cannot get here fast enough.'],
    player: ['We heard everything {S} said about us. It is on the wall. All of it.', 'They are soft. Everybody in our building knows it.', '{L}? Never heard of him. He will hear me, though.', 'I hope they bring extra trainers.'],
    theirs: ['Every {s} fan I know went quiet this week. Funny how that works.', 'We are going to run {L} right back onto the bus.', 'My grandmother hates {S}. She is ninety one and she is coming to the game.', '{S} could have a forty point head start and still find a way to cry about it.'],
    ours: ['I have not slept since Tuesday. BEAT {O}.', 'If {L} knocks one of them into the band I am naming my dog after him.', 'I do not care about the record. I care about {O}.'],
    hot: ['I am telling you now: somebody is getting a flag for {S} and {O}. Maybe everybody.', 'These two teams do not shake hands. They count fingers after.', 'I talked to people on both sides this week. I have never heard language like it.'],
    page: ['RIVALRY WEEK: {s} vs {o}. Who you got?', '{s}. {o}. No love lost.', 'Circle it. {s} vs {o} is here.'],
    mate: ['Nobody on this team is backing down from {O}. Nobody.', 'If they start something, {L}, you will not be by yourself.'],
    fightTalk: ['{L} walked all the way across the field just to say something. I need the audio.', 'What did {L} say to that man? Whatever it was, it worked.'],
    fightBegan: ['{L} went looking for that one. Nobody made him do it.', '{L} STARTED it. I am watching it back and he started it.'],
    fightWalk: ['{L} had a guy screaming in his face and just walked away. That is a grown man.', 'They wanted a reaction out of {L}. They got nothing.'],
    fightShove: ['{L} got pushed and pushed right back. This is what this game is about.', 'Whole field was shoving. {L} started none of it and finished most of it.'],
    fightWon: ['{L} SWUNG ON HIM. In THIS game. I have watched it forty times.', 'He wanted smoke with {L} and got the whole chimney.'],
    fightLost: ['{L} threw hands and ended up on his back. Rough day to have a phone camera.', 'Somebody help {L} up.'],
    rivalAfter: ['He touched me first. Ask anybody. We are not done, {L}.', 'All that and {L} still cannot guard me.'],
    hotAfter: ['{L} hurt his team tonight. You cannot throw a punch in that spot. You just cannot.']
  };
  // c.the: the NFL's nicknames need one ("the Bears").
  function say(k, c, r) { var t = c.the ? 'the ' : '', v = {L: c.last || 'your quarterback', H: c.rival || '', S: t + (c.us || 'us'), O: t + (c.them || 'them'), s: c.us || 'us', o: c.them || 'them', N: c.name || ''}; return pick(SAY[k], r).replace(/\{([A-Za-z])\}/g, function (_, l) { return v[l] || ''; }).replace(/(^|[.?!] )([a-z])/g, function (_, b, l) { return b + l.toUpperCase(); }); }
  function tag(s) { return '@' + (String(s || 'the').replace(/[^A-Za-z]/g, '').slice(0, 12) || 'the') + 'Till_I_Die'; }
  // The posts that go up when the week turns.
  function week(c, rnd) {
    var out = [{kind: 'page', page: c.page || 'espn', mood: 'good', who: c.pageWho || 'ESPN', check: 1, tag: c.pageTag || '@espn', text: say('page', c, rnd()), likes: 90000 + Math.round(rnd() * 90000)}];
    if (c.rival) out.unshift({kind: 'troll', mood: 'bad', who: c.handle, tag: 'YOUR RIVAL', check: 1, text: say('rival', c, rnd())});
    out.push({kind: 'troll', mood: 'bad', who: tag(c.them), tag: '', text: say('theirs', c, rnd())}, {kind: 'fan', mood: 'good', who: tag(c.us), tag: '', text: say('ours', c, rnd())}, {kind: 'hot', mood: 'ok', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: say('hot', c, rnd())}); return out;
  }
  function after(c, choice, won, flagged, rnd, began) {
    var out = [{kind: 'crowd', mood: 'good', who: tag(c.us), tag: '', text: say(choice === 'talk' ? 'fightTalk' : began && choice === 'shove' ? 'fightBegan' : choice === 'walk' ? 'fightWalk' : choice === 'shove' ? 'fightShove' : won ? 'fightWon' : 'fightLost', c, rnd())}];
    if (c.rival && !began) out.push({kind: 'troll', mood: 'bad', who: c.handle, tag: 'YOUR RIVAL', check: 1, text: say('rivalAfter', c, rnd())});
    if (choice === 'swing' && flagged) out.push({kind: 'hot', mood: 'poor', who: 'Rick Vance', tag: 'Hot Mic', check: 1, text: say('hotAfter', c, rnd())}); return out;
  }
  // High school: the last game of the regular season, unless your rival's school is on the schedule.
  function schoolGame(list, from) {
    var n = -1; (list || []).forEach(function (g, i) { if (g && !g.playoff) n = i; }); if (from) (list || []).forEach(function (g, i) { if (g && !g.playoff && g.name && String(g.name).toLowerCase() === String(from).toLowerCase()) n = i; }); return n;
  }

  // ---- Where everybody stands: pairs face each other, rows never touch ---------------------------------
  var ROWS = [[0, 0], [-50, -42], [50, 46]], GAP = 13;
  function slots(cx, cy, pairs) { var out = []; for (var i = 0; i < Math.min(pairs, ROWS.length); i++) out.push([[cx + ROWS[i][0] - GAP, cy + ROWS[i][1]], [cx + ROWS[i][0] + GAP, cy + ROWS[i][1]]]); return out; }
  // The clearest patch of grass near the ball. men: everybody who is not fighting.
  function clear(x, y, men) {
    var best = null, dx, dy; for (dx = -90; dx <= 90; dx += 30) for (dy = -60; dy <= 60; dy += 30) {
      var cx = clamp(x + dx, 390, 2210), cy = clamp(y + dy, 200, 400), n = Math.hypot(cx - x, cy - y) * 0.02; men.forEach(function (m) { var d = Math.hypot((m.x - cx) * 0.7, m.y - cy); if (d < 58) n += (58 - d) * (m.down ? 0.12 : 0.05); }); if (!best || n < best.n) best = {x: cx, y: cy, n: n};
    } return best;
  }
  var api = {arch: arch, base: base, warm: warm, ANSWERS: ANSWERS, SPEECH: SPEECH, most: most, chance: chance, start: start, flag: flag, wins: wins, react: react, mayStart: mayStart, cost: cost, walkOff: walkOff, say: say, SAY: SAY, week: week, after: after, tag: tag, schoolGame: schoolGame, slots: slots, clear: clear, ROWS: ROWS, GAP: GAP, clamp: clamp};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27BeefCore = api;
})(typeof window !== 'undefined' ? window : null);
