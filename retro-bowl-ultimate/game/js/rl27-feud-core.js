/*
 * RL 27 rival coach: the rules and the words. Plain code (tests/rl27-dynasty.test.cjs).
 * He is always a made-up person. rl27-feud.js puts him in the game.
 */
(function (root) {
  'use strict';
  var MEN = [
    {n: 'Dex Harmon', skin: '#8d5a3a', hair: '#17120f', style: 'bald', beard: true}, {n: 'Tripp Calloway', skin: '#efc3a0', hair: '#c08a3e', style: 'slick', glasses: true},
    {n: 'Bo Radner', skin: '#e2b08c', hair: '#8b8b92', style: 'slick', stache: true}, {n: 'Marcus Vale', skin: '#6b4028', hair: '#14100e', style: 'slick', beard: true},
    {n: 'Rex Dunleavy', skin: '#e8b48e', hair: '#7a3b1e', style: 'slick', beard: true}, {n: 'Cash Whitlow', skin: '#a8703f', hair: '#1b1512', style: 'slick', stache: true},
    {n: 'Hank Mercer', skin: '#f0c6a4', hair: '#d9d9de', style: 'bald', glasses: true, stache: true}, {n: 'Dre Fontaine', skin: '#5c3a28', hair: '#120e0c', style: 'slick'}
  ];
  var LINES = {
    hire: ['I did not come here to finish second to anybody.', 'I looked at the schedule. I circled one game.', 'Somebody in this league has had it too easy. That stops today.'],
    raid: ['{p} is the first name on our board. The very first.', 'We are not leaving that state without {p}.', '{p} is smart. He can see who is building something.'],
    talk: ['Their depth chart scares nobody in our building.', 'I hear they practice hard over there. You would never know it from the film.', 'Ask me about a real program and I will talk all day. Next question.', 'We do not have a rivalry. You have to be close for that.'],
    ahead: ['I own that man. Check the record.', 'Same result every year. I am starting to feel bad for him.', 'He has my number. I just hope he stops calling it.'],
    behind: ['He got lucky. He knows it, I know it.', 'Enjoy it. I am recruiting your replacement right now.', 'We ran out of time. We did not get beat.'],
    week: ['Sixty minutes. No excuses. Bring everybody.', 'I have had this week on my calendar since January.', 'I told my guys one thing. Do not shake hands until it is over.'],
    won: ['I told you.', 'Tell him I said thank you for the win.', 'Next year we might play the backups.'],
    lost: ['Do not talk to me right now.', 'One game. It is one game.', 'He will hear about this one in recruiting. Watch.'],
    out: ['I will be back. You have not seen the last of me.']
  };
  function hash(s) { var h = 7; String(s).split('').forEach(function (c) { h = (h * 31 + c.charCodeAt(0)) >>> 0; }); return h; }
  function line(kind, seed, p) { var l = LINES[kind]; return l[hash(kind + seed) % l.length].replace(/\{p\}/g, p || 'That kid'); }
  function who(seed, used) { var l = MEN.filter(function (m) { return (used || []).indexOf(m.n) < 0; }); if (!l.length) l = MEN; return l[hash(seed) % l.length]; }
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function mood(h) { return h >= 80 ? ['YOU TWO CANNOT BE IN THE SAME ROOM', '#ff7a5c'] : h >= 50 ? ['BAD BLOOD', '#ffb08f'] : h >= 25 ? ['GETTING PERSONAL', '#ffe08a'] : ['JUST GETTING STARTED', '#cfe3ff']; }
  function record(n) { return (n.w || 0) + '-' + (n.l || 0); }
  function lead(n) { var d = (n.w || 0) - (n.l || 0); return d > 0 ? 'YOU LEAD ' + record(n) : d < 0 ? 'HE LEADS ' + (n.l || 0) + '-' + (n.w || 0) : n.w ? 'ALL TIED AT ' + n.w : 'YOU HAVE NOT PLAYED YET'; }
  // Which game to build this around. games: [{uid, week, rivalry, conf, prestige}], mine: your prestige.
  function school(games, mine, seed) {
    var l = games.filter(function (g) { return g.uid >= 0; }).map(function (g) { return {g: g, k: (g.rivalry ? 40 : 0) + (g.conf ? 30 : 0) - Math.abs(g.prestige - mine) * 0.6 + hash(seed + g.uid) % 12}; }); l.sort(function (a, b) { return b.k - a.k; }); return l.length ? l[0].g : null;
  }
  // The one of yours he goes after: on your board, open, warm to you, the best of them.
  function target(list, uid, me) { return list.filter(function (p) { return p.board && p.status === 0 && p.kind !== 'T' && p.user >= 30 && !(p.out || []).some(function (o) { return o[0] === uid || o[0] === me; }); }).sort(function (a, b) { return b.stars - a.stars || b.user - a.user; })[0] || null; }
  function best(p) { return (p.suitors || []).reduce(function (b, s) { return !b || s[1] > b[1] ? s : b; }, null); }
  // His interest in a school goes up (or down). His list holds five.
  function push(p, uid, gain, floor) {
    var s = (p.suitors || (p.suitors = [])).filter(function (x) { return x[0] === uid; })[0]; if (!s) { if (gain <= 0) return 0; s = [uid, 0]; if (p.suitors.length >= 5) { p.suitors.sort(function (a, b) { return b[1] - a[1]; }); p.suitors.pop(); } p.suitors.push(s); }
    var was = s[1]; s[1] = clamp(Math.max(s[1] + gain, floor || 0), 0, 95); return s[1] - was;
  }
  // The three answers to a raid. r is 0-1.
  function answer(p, uid, kind, r) {
    if (kind === 'fly') { p.user = clamp(p.user + 15, 0, 96); push(p, uid, -4); return {t: 'YOU GOT THERE FIRST', d: 'He walked you to your car. He is listening to you.', good: true}; }
    if (kind === 'call') { p.user = clamp(p.user + 8, 0, 96); return {t: 'GOOD CALL', d: 'You stayed on the phone an hour. It helped.', good: true}; }
    if (r < 0.35) { push(p, uid, -16); p.user = clamp(p.user + 3, 0, 96); return {t: 'HE CAME ON TOO STRONG', d: 'The kid did not like the hard sell. You never had to say a word.', good: true}; }
    p.user = clamp(p.user - 5, 0, 96); return {t: 'HE MADE UP GROUND', d: 'You let him talk, and the kid listened.', good: false};
  }
  // Players you can take back at him: the ones he leads for or has already.
  function prey(list, uid, me) { return list.filter(function (p) { if (p.kind === 'T' || p.status === 2 || (p.out || []).some(function (o) { return o[0] === me; })) return false; if (p.status === 1) return p.to === uid; var b = best(p); return !!b && b[0] === uid && b[1] > p.user; }).sort(function (a, b) { return b.stars - a.stars || a.status - b.status || b.user - a.user; }).slice(0, 4); }
  function odds(p, mine) { return clamp((p.status === 1 ? 0.3 : 0.62) + (mine - 50) / 250 - Math.max(0, p.stars - 3) * 0.06 + (p.user || 0) / 500, 0.1, 0.85); }
  function raid(p, uid, ok) {
    if (!ok) { push(p, uid, 5); return {t: 'HE SAID NO', d: 'He told the other coach you called. That one will come up.', good: false}; }
    var was = p.status === 1; p.status = 0; if (was) { delete p.to; } push(p, uid, -14); var b = best(p); p.user = clamp(Math.max(p.user + 18, (b ? b[1] : 40) + 5), 0, 96); p.board = 1; return {t: was ? 'HE DECOMMITTED' : 'YOU TOOK THE LEAD', d: was ? 'He backed out of his commitment and put you first. Now finish it.' : 'He was all but gone. Now you are his favorite.', good: true};
  }
  var api = {MEN: MEN, LINES: LINES, hash: hash, line: line, who: who, mood: mood, record: record, lead: lead, school: school, target: target, best: best, push: push, answer: answer, prey: prey, odds: odds, raid: raid, clamp: clamp};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27FeudCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
