/*
 * RL 27 life after football: coach, broadcaster or owner, one season after
 * another. Plain rules and words (tests/rl27-after.test.cjs).
 *
 * a = {job, year, step, club, power, w, l, seat 0-100, style, pick: event id,
 *      log, rings, cash (owner, $M), fans, ticket, fame (booth), ...}
 * Steps of a season: 'plan' > 'e1' > 'e2' > 'e3' > 'post' > 'review'. Fired or bought out: 'open'.
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(l, r) { return l[Math.min(l.length - 1, Math.floor(r * l.length))]; }
  var STEPS = ['plan', 'e1', 'e2', 'e3', 'post', 'review'], GAMES = {e1: 6, e2: 6, e3: 5}, ROUNDS = ['WILD CARD ROUND', 'DIVISIONAL ROUND', 'CONFERENCE CHAMPIONSHIP', 'SUPER BOWL'];
  function start(job, o) { return Object.assign({job: job, year: 1, step: job === 'booth' ? 'plan' : 'open', club: -1, power: 50, w: 0, l: 0, seat: 60, log: [], rings: 0, seasons: 0, best: 0, asked: []}, job === 'owner' ? {cash: 40, fans: 55, ticket: 1, debt: 0} : job === 'booth' ? {fame: 12, desk: 0} : {}, o || {}); }
  // Three jobs nobody else wanted. power: 30-60, the worse the more patience.
  function openings(rnd, legacy) { var out = [], used = {}, c; while (out.length < 3) { c = Math.floor(rnd() * 32); if (used[c]) continue; used[c] = 1; out.push({club: c, power: Math.round(clamp(32 + rnd() * 18 + num(legacy) * 0.08, 28, 62)), seat: 0}); } out.forEach(function (q) { q.seat = Math.round(clamp(88 - q.power * 0.6, 45, 75)); q.price = Math.round(180 + q.power * 6 + rnd() * 60); }); return out; }
  // What the year is about.
  var PLAN = {
    coach: {title: 'WHAT IS THIS TEAM ABOUT?', a: [['THROW IT DEEP', {power: 6, wild: 1.5}, 'The quarterback hugged you. The left tackle did not.'], ['RUN IT AND HIT PEOPLE', {power: 4, seat: 4}, 'Ugly. Cold. Effective. You love it.'], ['DEVELOP THE KIDS', {power: 1, next: 9}, 'They are going to be so good. Just not today.']]},
    owner: {title: 'WHERE DOES THE MONEY GO?', a: [['SIGN A SUPERSTAR', {power: 9, cash: -38}, 'His jersey sold out before his plane landed.'], ['FIX THE STADIUM', {fans: 14, cash: -24}, 'The bathrooms work now. Grown men wept.'], ['SAVE IT', {cash: 12, fans: -6}, 'Your accountant sent you a fruit basket.']]},
    booth: {title: 'WHAT KIND OF ANNOUNCER ARE YOU?', a: [['TELL STORIES', {fame: 4, style: 1}, 'You talked about your high school coach for a full quarter. People loved it.'], ['DRAW ON THE SCREEN', {fame: 5, style: 2}, 'You drew eleven circles on one play. It made sense to you.'], ['SAY WHAT YOU THINK', {fame: 7, heat: 1}, 'Three teams have asked you not to come back.']]}
  };
  var EVENTS = {
    coach: [
      {id: 'late', q: 'Your star receiver missed the team bus. Everybody knows it.', a: [['BENCH HIM', {power: -3, seat: 5, next: 2}, 'You lost a half without him. You got the locker room.'], ['FINE HIM QUIETLY', {power: 1}, 'He paid it in coins.'], ['LET IT GO', {power: 2, seat: -5}, 'Four guys missed the next one.']]},
      {id: 'qb', q: 'The quarterback is struggling and the rookie looks sharp in practice.', a: [['START THE ROOKIE', {power: 1, next: 5, wild: 1.4}, 'He threw three touchdowns. And three to the other guys.'], ['STAY WITH YOUR GUY', {power: 3}, 'He found you after practice and just nodded.'], ['LET THEM FIGHT FOR IT', {power: 2, seat: -2}, 'Best week of practice all year. Nobody is speaking to each other.']]},
      {id: 'fourth', q: 'Fourth and two at midfield. Down four. The owner is on the sideline.', a: [['GO FOR IT', {power: 3, seat: 3, wild: 1.3}, 'You got it by the length of the ball.'], ['PUNT', {seat: -4, power: 1}, 'You could hear one man booing. It was the owner.'], ['FAKE THE PUNT', {seat: 6, wild: 1.6}, 'The punter has asked to be called a quarterback now.']]},
      {id: 'press', q: 'A reporter asks if you have lost the team.', a: [['WALK OUT', {seat: -4, power: 2}, 'The players watched it nine times on the plane.'], ['MAKE HIM LAUGH', {seat: 5}, 'You said you found them in the lost and found.'], ['TAKE THE BLAME', {seat: 2, power: 2}, 'Your captains called a meeting. It was a good meeting.']]},
      {id: 'coord', q: 'Your defensive coordinator got a head coaching offer.', a: [['LET HIM GO. HE EARNED IT', {power: -4, seat: 4, next: 3}, 'He hugged you. He will beat you in two years.'], ['BEG', {power: 2, seat: -2}, 'You brought a cake. He stayed for the cake.'], ['CALL THE DEFENSE YOURSELF', {power: 1, wild: 1.4}, 'You have not slept since Wednesday.']]},
      {id: 'trade', q: 'Trade deadline. A team offers a pass rusher for your first round pick.', a: [['DO IT', {power: 7, next: -6}, 'He had two sacks before he learned anybody\'s name.'], ['NO. BUILD', {next: 5}, 'The fans are mad. The scouts are thrilled.'], ['ASK FOR MORE', {power: 2}, 'They hung up. Then they called back.']]}
    ],
    owner: [
      {id: 'beer', q: 'The stadium wants to raise the price of a hot dog. Again.', a: [['RAISE IT', {cash: 9, fans: -8}, 'A man held up a sign that just said WHY.'], ['FREE HOT DOG NIGHT', {cash: -5, fans: 12}, 'Eleven thousand hot dogs. One very tired pig.'], ['LEAVE IT', {fans: 2}, 'Sometimes doing nothing is a skill.']]},
      {id: 'coach', q: 'Your coach has lost three straight. He is asking for time.', a: [['FIRE HIM', {power: 4, cash: -14, wild: 1.4}, 'The new guy won his first game and cried.'], ['BACK HIM', {power: 2, fans: -3}, 'He sent your wife flowers.'], ['CALL PLAYS FROM YOUR BOX', {power: -5, fans: 8}, 'You drew one on a napkin. It went for six. For them.']]},
      {id: 'jersey', q: 'Marketing has a new uniform. It is very bright.', a: [['LOVE IT', {cash: 12, fans: -4}, 'Pilots have complained.'], ['BRING BACK THE OLD ONES', {cash: 7, fans: 9}, 'Grandfathers everywhere stood up.'], ['PINK. ALL PINK', {cash: 15, fans: 1}, 'You sold more in one day than all last year.']]},
      {id: 'star', q: 'Your best player wants to be the highest paid man in the league.', a: [['PAY HIM', {power: 5, cash: -26}, 'He bought the whole team watches. You bought the watches.'], ['TRADE HIM', {power: -7, cash: 10, next: 9}, 'They burned one jersey. It was yours.'], ['TELL HIM TO WAIT', {power: -2}, 'He is waiting. Loudly.']]},
      {id: 'concert', q: 'A pop star wants your field the night before a home game.', a: [['YES. MONEY', {cash: 16, power: -3}, 'There was glitter in the end zone until December.'], ['NO. FOOTBALL', {power: 2, fans: 2}, 'Your groundskeeper kissed you on the mouth.'], ['ONLY IF I SING ONE', {cash: 12, fans: 6}, 'You were not good. You were unforgettable.']]},
      {id: 'move', q: 'Another city offers you a brand new stadium.', a: [['LISTEN', {cash: 14, fans: -15}, 'There are four hundred people on your lawn.'], ['NEVER', {fans: 14}, 'They named a sandwich after you.'], ['USE IT TO GET A NEW ROOF', {cash: 6, fans: -4}, 'It leaks in a different place now.']]}
    ]
  };
  function event(a, rnd) { var l = EVENTS[a.job].filter(function (e) { return a.asked.indexOf(e.id) < 0; }); if (!l.length) { a.asked = []; l = EVENTS[a.job]; } var e = pick(l, rnd()); a.asked.push(e.id); a.asked = a.asked.slice(-4); return e; }
  function find(job, id) { return (EVENTS[job] || []).filter(function (e) { return e.id === id; })[0] || null; }
  function effect(a, fx) { a.power = clamp(num(a.power) + num(fx.power), 15, 97); a.seat = clamp(num(a.seat) + num(fx.seat), 0, 100); if (a.cash != null) a.cash = Math.round((num(a.cash) + num(fx.cash)) * 10) / 10; if (a.fans != null) a.fans = clamp(num(a.fans) + num(fx.fans), 0, 100); if (a.fame != null) a.fame = clamp(num(a.fame) + num(fx.fame), 0, 100); if (fx.next) a.next = num(a.next) + fx.next; if (fx.wild) a.wild = Math.max(num(a.wild, 1), fx.wild); if (fx.style) a.style = fx.style; if (fx.heat) a.heat = 1; }
  function odds(a, foe) { return clamp(0.5 + (num(a.power) - num(foe, 52)) * 0.0105, 0.08, 0.92); }
  function games(a, n, rnd) { var w = 0, i, luck = (rnd() - 0.5) * 0.16 * num(a.wild, 1); for (i = 0; i < n; i++) if (rnd() < clamp(odds(a, 40 + rnd() * 24) + luck, 0.05, 0.95)) w++; a.w += w; a.l += n - w; return w; }
  function inPost(a) { return a.w >= 10 || a.w === 9 && a.power >= 50; }
  function score(won, rnd) { var hi = 17 + Math.floor(rnd() * 5) * 3 + Math.floor(rnd() * 2) * 4, lo = Math.max(0, hi - 1 - Math.floor(rnd() * 14)); return won ? [hi, lo] : [lo, hi]; }
  // The season is over. {title, lines, fired, ring}
  function review(a, rnd) {
    var out = {lines: [], fired: false, ring: !!a.champ, title: ''}, goal = a.power >= 65 ? 11 : a.power >= 48 ? 9 : 6; a.seasons++; a.best = Math.max(a.best, a.w); if (a.champ) { a.rings++; out.title = 'CHAMPIONS OF THE WORLD'; }
    if (a.job === 'coach') { a.seat = clamp(a.seat - 8 + (a.w - goal) * 7 + num(a.round) * 7 + (a.champ ? 40 : 0), 0, 100); out.fired = a.seat <= 12; out.title = out.title || (out.fired ? 'YOU HAVE BEEN FIRED' : a.w > goal ? 'THE OWNER IS SMILING' : a.w === goal ? 'ABOUT WHAT THEY EXPECTED' : 'YOUR SEAT IS GETTING WARM'); out.lines.push(a.w + '-' + a.l + '. The goal was ' + goal + ' wins.'); }
    if (a.job === 'owner') { var gate = Math.round(18 + a.fans * 0.42 + a.w * 1.8 + num(a.round) * 6 + (a.champ ? 25 : 0) - num(a.debt) * 0.09); a.cash = Math.round((a.cash + gate) * 10) / 10; a.fans = clamp(a.fans + (a.w - 8) * 2 + (a.champ ? 20 : 0), 0, 100); out.fired = a.cash < -30; out.title = out.title || (out.fired ? 'THE BANK TOOK THE TEAM' : gate > 45 ? 'BUSINESS IS GOOD' : gate > 20 ? 'YOU BROKE EVEN AND THEN SOME' : 'A LEAN YEAR'); out.lines.push(a.w + '-' + a.l + '. ' + (gate < 0 ? 'You lost $' + -gate : 'The gate brought in $' + gate) + 'M.'); out.gate = gate; }
    return out;
  }
  function next(a, rnd) { a.year++; a.step = 'plan'; a.power = Math.round(clamp(a.power + (48 - a.power) * 0.32 + num(a.next) + (rnd() - 0.5) * 10, 18, 95)); a.next = 0; a.w = a.l = 0; a.wild = 1; a.round = 0; a.champ = 0; a.pick = null; a.calls = 0; }
  function step(a) { a.step = STEPS[Math.min(STEPS.length - 1, STEPS.indexOf(a.step) + 1)]; a.pick = null; return a.step; }

  // ---- The booth: watch the play, make the call --------------------------------------------------------------
  var DESK = [['LOCAL RADIO', 0, 0.08], ['REGIONAL TV', 28, 0.6], ['SUNDAY AFTERNOON', 50, 3], ['SUNDAY NIGHT', 72, 9], ['THE SUPER BOWL BOOTH', 90, 18]]; // name, fame it takes, $M a year
  var CALL = {
    run: {ok: ['HE IS GONE!'], no: ['STUFFED!']}, truck: {ok: ['RAN HIM OVER!'], no: ['WHAT A HIT!']}, throw: {ok: ['ON THE MONEY!'], no: ['OVERTHROWN!']}, catch: {ok: ['WHAT A CATCH!'], no: ['BROKEN UP!']},
    sack: {ok: ['SACKED!'], no: ['ALL DAY TO THROW!']}, pick: {ok: ['PICKED OFF!'], no: ['COMPLETE!']}, kick: {ok: ['IT IS GOOD!'], no: ['NO GOOD! WIDE!']}
  };
  function call(rnd) { // one play and three things you could say about it
    var ks = Object.keys(CALL), k = pick(ks, rnd()), ok = rnd() < 0.55, right = CALL[k][ok ? 'ok' : 'no'][0], l = [right, CALL[k][ok ? 'no' : 'ok'][0]], o; do { o = pick(ks, rnd()); } while (o === k); l.push(CALL[o].ok[0]); l.sort(function () { return rnd() - 0.5; }); return {play: k, ok: ok, right: right, list: l};
  }
  // right: calls you got. ms: how fast on average.
  function broadcast(a, right, of, ms) { var up = right / of * 9 - 3.5 + (ms < 2200 ? 2 : ms < 3600 ? 1 : 0) + (a.style === 2 ? 0.5 : 0); a.fame = Math.round(clamp(a.fame + up, 0, 100) * 10) / 10; a.calls = num(a.calls) + right; return Math.round(up * 10) / 10; }
  function desk(a) { var d = 0; DESK.forEach(function (q, i) { if (a.fame >= q[1]) d = i; }); return d; }
  var api = {STEPS: STEPS, GAMES: GAMES, ROUNDS: ROUNDS, PLAN: PLAN, EVENTS: EVENTS, DESK: DESK, CALL: CALL, start: start, openings: openings, event: event, find: find, effect: effect, odds: odds, games: games, inPost: inPost, score: score, review: review, next: next, step: step, call: call, broadcast: broadcast, desk: desk, pick: pick, num: num};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27AfterCore = api;
})(typeof window !== 'undefined' ? window : null);
