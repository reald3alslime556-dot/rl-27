/*
 * RL 27 guest spots: the shows, the questions and what your answers do. Plain
 * code (tests/rl27-shows2.test.cjs). Every show and host is made up.
 * Words: {L} you {T} your team {R} your rival {N} next opponent {P} position.
 * fx: fans (share), rep, team, hc (coach), heat (your rival), pay (x show pay).
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  var SHOWS = [
    {id: 'pizza', name: 'FOURTH AND PIZZA', kind: 'PODCAST', host: 'BIG DON', co: 'MARLA', need: 0, pay: 2000, lvl: 'hs college pro', color: '#c23b3b', line: 'Two friends, one microphone, way too much cheese.'},
    {id: 'prep', name: 'PREP TALK', kind: 'PODCAST', host: 'COACH LUTZ', need: 0, pay: 0, lvl: 'hs', color: '#2c7f83', line: 'Every recruit in the state listens to this one.'},
    {id: 'tape', name: 'THE TAPE DOES NOT LIE', kind: 'PODCAST', host: 'SIMONE OKAFOR', need: 20, pay: 6000, lvl: 'college pro', color: '#3f6fc2', line: 'She has watched every snap you ever played.'},
    {id: 'hot', name: 'HOT MIC RADIO', kind: 'RADIO', host: 'RICK VANCE', need: 25, pay: 8000, lvl: 'college pro', color: '#a8472f', line: 'He wants you to say something you will regret.'},
    {id: 'morning', name: 'GOOD MORNING GRIDIRON', kind: 'TV', host: 'LENA MARSH', co: 'CAL', need: 40, pay: 25000, lvl: 'college pro', color: '#d88a35', line: 'Live at 7 AM. Coffee is provided.'},
    {id: 'late', name: 'LATE NIGHT WITH TRUDY BANKS', kind: 'TV', host: 'TRUDY BANKS', need: 60, pay: 90000, lvl: 'pro', color: '#5b3fa8', line: 'Four million people and a band.'}
  ];
  var ASK = [
    {id: 'best', q: 'Simple question. Who is the best {P} in football right now?', a: [['ME. NEXT QUESTION', {fans: 0.03, rep: -2, heat: 6}, 'The clip is already everywhere.'], ['ASK ME IN FIVE YEARS', {rep: 3, hc: 1}, 'Good answer. Boring, but good.'], ['HE KNOWS WHO HE IS', {fans: 0.015, heat: 3}, 'Now everybody is guessing who you meant.']]},
    {id: 'rival', need: 'rival', q: 'We had {R} on last week. He said you are overrated. Your response?', a: [['HE IS OBSESSED WITH ME', {fans: 0.04, rep: -2, heat: 18}, 'He has already replied. Twice.'], ['WHO?', {fans: 0.035, heat: 14}, 'The whole room fell apart.'], ['HE IS A GREAT PLAYER', {rep: 5, heat: -10}, 'Nobody expected that. Him least of all.']]},
    {id: 'coach', q: 'Be honest. Does your coach ever call a play and you think: no?', a: [['EVERY SINGLE WEEK', {fans: 0.03, hc: -9, team: 2}, 'Your coach listens to this show.'], ['HE HAS FORGOTTEN MORE BALL THAN I KNOW', {hc: 6, rep: 1}, 'He texted you a thumbs up. First one ever.'], ['ONCE. IT WORKED', {hc: 1, rep: 2, fans: 0.01}, 'Smooth.']]},
    {id: 'team', q: 'Who is the funniest guy in your locker room?', a: [['OUR LEFT TACKLE. NOT CLOSE', {team: 6, fans: 0.01}, 'He has played that clip for the whole building.'], ['I AM', {team: -2, fans: 0.01}, 'Your group chat disagrees.'], ['WE DO NOT DO FUNNY', {team: -3, hc: 2}, 'Your coach liked it. Nobody else did.']]},
    {id: 'money', lvl: 'pro college', q: 'What is the dumbest thing you have bought since the checks came in?', a: [['A BOAT. I LIVE IN A DESERT', {fans: 0.025, rep: 1}, 'Three boat companies have called.'], ['MY MOM A HOUSE. NOT DUMB', {rep: 6, fans: 0.02}, 'The host had to take a second.'], ['I STILL DRIVE MY OLD CAR', {rep: 3}, 'It has a door that does not match.']]},
    {id: 'next', need: 'next', q: 'You have {N} this week. Give me a prediction.', a: [['WE WIN BY THREE SCORES', {fans: 0.03, team: 3, hc: -5, bold: 1}, 'That is on their bulletin board already.'], ['IT WILL BE A FIGHT', {rep: 1, fans: 0.005}, 'Nobody clips that one.'], ['I DO NOT DO PREDICTIONS', {hc: 3}, 'Your media coach is proud.']]},
    {id: 'fight', q: 'If {T} had a food fight, who wins and who cries?', a: [['LINEMEN WIN. KICKER CRIES', {team: 3, fans: 0.015}, 'The kicker has demanded an apology.'], ['I WIN. EVERYBODY CRIES', {fans: 0.015}, 'You said it with a lot of confidence.'], ['WE WOULD NEVER', {rep: 1, team: -1}, 'You absolutely would.']]},
    {id: 'pressure', q: 'You get booed in a big spot. What is really going on in your head?', a: [['I LOVE IT. BOO LOUDER', {fans: 0.03, rep: -1}, 'Somebody has made the shirt.'], ['I THINK ABOUT MY FAMILY', {rep: 5}, 'It went quiet in the studio. The good kind.'], ['WHAT I AM EATING AFTER', {fans: 0.02, team: 2}, 'It was not a joke.']]},
    {id: 'sing', q: 'We heard you sing in the shower. Give the people ten seconds.', a: [['DO IT. FULL VOLUME', {fans: 0.045, rep: 1, team: 2}, 'It was terrible. It was perfect.'], ['ABSOLUTELY NOT', {fans: 0.002}, 'They played a recording of somebody else and said it was you.'], ['MAKE THE HOST SING', {fans: 0.025}, 'The host had been waiting for this his whole life.']]},
    {id: 'kid', q: 'There is a kid listening who just got cut from his team. What do you tell him?', a: [['I GOT CUT ONCE TOO', {rep: 7, fans: 0.015}, 'His dad wrote in the next morning.'], ['MAKE THEM REGRET IT', {fans: 0.02, rep: 2}, 'That one is going on some bedroom walls.'], ['TRY GOLF', {fans: 0.02, rep: -5}, 'The host laughed. The internet did not.']]},
    {id: 'refs', q: 'That call last week. Was it a bad call?', a: [['IT WAS THE WORST CALL EVER', {fans: 0.025, rep: -2, fine: 1, team: 2}, 'The league office has some paperwork for you.'], ['THEY HAVE A HARD JOB', {rep: 3}, 'A referee somewhere is crying.'], ['I PLEAD THE FIFTH', {fans: 0.012}, 'Everybody knew exactly what you meant.']]},
    {id: 'leave', lvl: 'pro college', q: 'Is {T} where you finish your career?', a: [['I AM NOT GOING ANYWHERE', {team: 4, hc: 4, rep: 1}, 'They played it on the big screen.'], ['IT IS A BUSINESS', {team: -4, hc: -4, fans: 0.02}, 'Your agent smiled. Your quarterback did not.'], ['ASK MY AGENT', {fans: 0.01, team: -1}, 'She said ask you.']]}
  ];
  function shows(c) { return SHOWS.filter(function (s) { return s.lvl.indexOf(c.lvl) >= 0 && c.star >= s.need; }); }
  // Does anybody call this week? The bigger you are, the more they do.
  function invite(c, seen, r1, r2) { var l = shows(c), p = 0.14 + Math.min(100, c.star) / 100 * 0.24 + (c.win ? 0.05 : 0); if (!l.length || r1 >= p) return null; var newer = l.filter(function (s) { return (seen || []).slice(0, 2).indexOf(s.id) < 0; }); l = newer.length ? newer : l; return l[Math.min(l.length - 1, Math.floor(Math.sqrt(r2) * l.length))]; }
  function questions(c, asked, rnd, n) { var l = ASK.filter(function (q) { return (!q.need || c[q.need]) && (!q.lvl || q.lvl.indexOf(c.lvl) >= 0); }), old = asked || [], out = []; l = l.map(function (q) { return [old.indexOf(q.id) >= 0 ? 1 : 0, rnd(), q]; }).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }); l.slice(0, n || 3).forEach(function (q) { out.push(q[2]); }); return out; }
  function fill(s, c) { return String(s).replace(/\{([A-Z])\}/g, function (_, k) { return {L: c.last, T: c.team, R: c.rival, N: c.next, P: c.pos}[k] || ''; }); }
  function sum(list) { var o = {fans: 0, rep: 0, team: 0, hc: 0, heat: 0, bold: 0, fine: 0}; list.forEach(function (f) { Object.keys(o).forEach(function (k) { o[k] += num(f[k]); }); }); return o; }
  function grade(o) { return o.fans >= 0.07 ? 'YOU BROKE THE INTERNET' : o.fans >= 0.04 ? 'GREAT RADIO' : o.rep >= 8 ? 'THEY LOVED YOU' : o.hc <= -8 ? 'YOUR COACH WANTS A WORD' : 'SOLID SHOW'; }
  var api = {SHOWS: SHOWS, ASK: ASK, shows: shows, invite: invite, questions: questions, fill: fill, sum: sum, grade: grade, show: function (id) { return SHOWS.filter(function (s) { return s.id === id; })[0] || null; }};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27GuestCore = api;
})(typeof window !== 'undefined' ? window : null);
