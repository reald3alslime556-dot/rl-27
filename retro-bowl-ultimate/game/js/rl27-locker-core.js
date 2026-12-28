/*
 * RL 27 halftime and ejections: rules and words. Plain code, no game objects
 * (tests/rl27-locker.test.cjs). rl27-locker.js draws and applies them.
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(l, r) { return l[Math.min(l.length - 1, Math.floor(r * l.length))]; }
  function mood(m) { return m <= -14 ? 'buried' : m < 0 ? 'down' : m === 0 ? 'even' : m < 14 ? 'up' : 'rout'; }
  var COACH = {
    buried: ['Look at that board. Go on, look at it. That is not who we are, and you all know it.', 'I am not going to yell. I am going to ask one question. Is anybody in here embarrassed?', 'They think this is over. They are over there laughing. I can hear them through the wall.'],
    down: ['One score at a time. That is all it is. Nobody in here has to be a hero.', 'We are beating ourselves. Clean it up and this is our game.', 'Thirty minutes. I have seen this team do it in ten.'],
    even: ['All that work and nobody has blinked yet. They will blink first.', 'It is a brand new game. Whoever wants it more is about to find out.', 'Even. Good. I like our second half better than theirs.'],
    up: ['We have not won anything. You hear me? Nothing.', 'They are going to come out swinging. Be ready to swing back.', 'Finish. That is the only word I want to hear on that sideline.'],
    rout: ['Do not get cute. Do your job, take care of the ball, and get everybody home healthy.', 'The score says zero to zero in my head. It had better say that in yours.', 'Good half. Now show me you can do it twice.']
  };
  // What you can do about it. base: the odds before trust. good/bad: the second half, -1 to 2.
  var PLAYER = {
    speak: {t: 'SPEAK UP', base: 0.38, good: 1.4, bad: -0.5, team: [6, -4], hc: [2, -1], rep: [1, 0],
      yes: ['You stood on the bench. By the end of it, everybody was standing.', 'You did not say much. You did not have to. Helmets were already going on.'], no: ['You started strong and lost the room halfway through.', 'A couple of guys nodded. Most of them were looking at the floor.']},
    call: {t: 'CALL SOMEBODY OUT', base: 0.24, good: 2, bad: -1, team: [3, -9], hc: [0, -3], rep: [0, -2],
      yes: ['He got up. He walked right at you. Then he said: "You are right."', 'It got very quiet. Then your left tackle said: "About time somebody said it."'], no: ['He threw his helmet and walked out. Nobody followed you after that.', 'Now there are two teams in this locker room.']},
    quiet: {t: 'STAY QUIET', base: 1, good: 0.2, bad: 0.2, team: [0, 0], hc: [1, 0], rep: [0, 0], yes: ['You taped your wrists, drank your water and got ready to work.'], no: ['']}
  };
  var STAFF = {
    fire: {t: 'LIGHT A FIRE', fit: {buried: 0.62, down: 0.6, even: 0.52, up: 0.36, rout: 0.25}, good: 1.6, bad: -0.8, yes: ['A chair did not make it. Neither will the other team.', 'You could hear them hitting the lockers from the parking lot.'], no: ['They came out too hot. Somebody forgot his helmet.']},
    calm: {t: 'KEEP IT CALM', fit: {buried: 0.4, down: 0.62, even: 0.6, up: 0.68, rout: 0.7}, good: 1, bad: -0.3, yes: ['Breathe. Drink. Next play. They bought in.', 'No shouting. They leaned in to hear you.'], no: ['Too calm. Two guys were on their phones.']},
    adjust: {t: 'CHANGE THE PLAN', fit: {buried: 0.55, down: 0.55, even: 0.55, up: 0.42, rout: 0.35}, good: 1.3, bad: -0.6, yes: ['You drew it on the whiteboard twice. The quarterback started smiling.'], no: ['Half the team ran the old plan. The other half ran the new one.']}
  };
  // team, hc: 0-100. grade: how you have played, 0-18 (null before you have done anything).
  function odds(id, c) { var o = PLAYER[id]; if (o.base >= 1) return 1; return clamp(o.base + num(c.team, 50) / 100 * 0.32 + (num(c.hc, 50) - 50) / 100 * 0.12 + (c.grade == null ? 0 : (num(c.grade) - 7) * 0.02) + (c.margin < 0 && id === 'speak' ? 0.05 : 0), 0.1, 0.92); }
  function player(id, c, r) { var o = PLAYER[id], ok = r < odds(id, c), i = ok ? 0 : 1; return {ok: ok, boost: ok ? o.good : o.bad, team: o.team[i], hc: o.hc[i], rep: o.rep[i], line: pick(ok ? o.yes : o.no, r / (ok ? odds(id, c) : 1) % 1)}; }
  function staff(id, margin, r) { var o = STAFF[id], k = o.fit[mood(margin)], ok = r < k; return {ok: ok, boost: ok ? o.good : o.bad, line: pick(ok ? o.yes : o.no, r / (ok ? k : 1) % 1)}; }

  // The rest of a game you are not allowed to finish. left: 0-1 of the game still to play.
  function rest(us, them, left, edge, rnd) {
    function drives(k) { var n = Math.round(5.5 * left + rnd() * 0.8), s = 0; while (n-- > 0) { var r = rnd(); s += r < 0.3 + k ? 7 : r < 0.48 + k ? 3 : 0; } return s; }
    var a = us + drives(-0.1 + num(edge)), b = them + drives(0.03 - num(edge)); if (a === b) { if (rnd() < 0.45) a += 3; else b += 3; } return [a, b];
  }
  // Second ejection of a season is always a suspension. The first one is a coin flip.
  function suspended(n, r) { return n >= 2 || r < 0.5 ? 1 : 0; }
  var SAY = {
    out: ['{L} HAS BEEN THROWN OUT. Two swings, one long walk.', '{L} is gone. The officials have sent him to the locker room.'],
    fan: ['I am not mad at {L}. I am just going to stare at this wall for an hour.', 'WE NEEDED YOU {L}. WE NEEDED YOU.', 'Free {L}. He was defending himself. With his fists. Twice.'],
    rival: ['Took me ten minutes to get {L} out of the game. Easiest matchup of my life.', 'Somebody send {L} the highlights. He missed most of it.'],
    ban: ['{L} has been suspended for the next game.'], back: ['{L} is back from his suspension. Everybody is on their best behavior.']
  };
  function say(k, last, r) { return pick(SAY[k], r).replace(/\{L\}/g, last || 'He'); }
  var api = {mood: mood, COACH: COACH, PLAYER: PLAYER, STAFF: STAFF, odds: odds, player: player, staff: staff, rest: rest, suspended: suspended, say: say, pick: pick, SAY: SAY};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27LockerCore = api;
})(typeof window !== 'undefined' ? window : null);
