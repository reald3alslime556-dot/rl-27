/*
 * RL 27 bidding war: plain rules and words (tests/rl27-bidding.test.cjs).
 *
 * Two or three schools that want you raise their offers against each other
 * every week and argue for themselves on SNAPGRAM. Works on a list of sides
 * (rl27-bidding.js makes them from the high school board or the portal list):
 *   {uid, name, interest, offered, money(), raise(share) -> bool, promise() -> text|'', facts: {play, nil, win, coach, home} 1-5}
 * War: {uids, round, open: {uid: first money}, up: {uid: raised this week}, asked}
 * b is the saved part: {war, rest, used}
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(l, x) { return l[Math.min(l.length - 1, Math.floor(x * l.length))]; }
  var K = {max: 3, start: 0.8, rest: 2, hot: 45, foldAfter: 3};

  // {S} school  {N} first name  {L} last name  {P} position  {M} money a week  {O} the other school
  var CASES = {
    play: ['{N}, look at our depth chart. The {P} job is right there. At {S} you play as a freshman, not in three years.', 'Some schools want {L} on the roster. {S} wants him ON THE FIELD. Day one.', 'Ask {O} where {L} fits. Then ask us. We already drew up the plays.'],
    nil: ['We value {L} the right way. {M} a week and that is before the jersey sales. {S} takes care of its players.', 'Our NIL group met about {N} for two hours. The number is {M} a week. Beat that, {O}.', 'Real money, real contract, no games. {M} a week at {S}, {N}.'],
    win: ['{S} plays for championships. Every year. {N}, come get a ring with your name on it.', 'Big stage, big games, sold out every Saturday. That is what {S} gives {L}.', 'You can be a star anywhere, {N}. At {S} you can be a champion.'],
    coach: ['This staff has been here for years and is not going anywhere. {N}, the coach who recruits you is the coach who coaches you.', 'Ask any {P} who came through {S}. Same coaches, same promise, kept every time.'],
    home: ['Stay home, {N}. Your grandma can be at every single game. {S} is YOUR state school.', 'Home state. Home crowd. Home team. {L} in {S} colors just looks right.'],
    any: ['No gimmicks, {N}. Come see {S}, meet the guys, eat the food. You will know.', '{L} is the first name on our board. First. {S} is all in.']
  };
  var FLIP = ['Nothing is signed yet, {N}. {S} is still here, and the offer just went up to {M} a week.', 'I respect the commitment. I also respect {M} a week and a starting job at {S}.'];
  var SHADE = ['Cute post from {O}. {N} knows where he fits best. #{S}', '{O} is really out here writing essays. We just send the film. Come on home to {S}, {N}.', 'Funny how {O} found that money right after we called. {S} was first.'];
  var NEWS = {
    start: 'BIDDING WAR: {S} and {O} are both going all in on {L}. Neither one is backing down.', up: 'Told {S} just went to {M} a week for {L}. Your move, {O}.', fold: '{S} is out of the race for {L}. Money got too high, per a source.', join: 'New school in the {L} race: {S} just jumped in.'
  };
  function fill(t, me, a, o) { return t.replace(/\{S\}/g, a.name).replace(/\{O\}/g, o ? o.name : 'everybody else').replace(/\{N\}/g, me.first).replace(/\{L\}/g, me.last).replace(/\{P\}/g, me.pos).replace(/\{M\}/g, '$' + Math.round(a.money()).toLocaleString('en-US')); }
  // The best true argument a school has, not the one it used last week.
  function argue(b, side, rnd) {
    b.used = b.used || {}; var f = side.facts || {}, list = Object.keys(CASES).filter(function (k) { return k !== 'any' && f[k] >= 3.5 && b.used[side.uid] !== k; });
    list.sort(function (x, y) { return f[y] + 0 - f[x]; }); var id = list.length ? (list.length > 1 && rnd() < 0.35 ? list[1] : list[0]) : 'any'; b.used[side.uid] = id; return id;
  }
  function wants(s) { return s.offered && !s.out && s.interest >= K.hot; }
  function other(sides, war, uid) { return sides.filter(function (s) { return s.uid !== uid && war.uids.indexOf(s.uid) >= 0; }).sort(function (a, c) { return c.money() - a.money(); })[0] || null; }

  // A line nobody has used lately.
  function fresh(b, list, rnd) { b.said = b.said || []; var left = list.filter(function (t) { return b.said.indexOf(t.slice(0, 24)) < 0; }), t = pick(left.length ? left : list, rnd()); b.said = b.said.concat(t.slice(0, 24)).slice(-8); return t; }

  // One week. me: {first, last, pos, committed}. Returns {posts, news, started, ended}.
  function week(b, sides, me, rnd) {
    var out = {posts: [], news: []}, hot = sides.filter(wants).sort(function (a, c) { return c.interest - a.interest; }), war = b.war, find = function (u) { return sides.filter(function (s) { return s.uid === u; })[0]; };
    function paper(kind, a, o) { out.posts.push({kind: 'writer', mood: 'win', who: 'Pete Rourke', tag: 'RECRUITING', check: 1, text: fill(NEWS[kind], me, a, o)}); }
    if (!war) {
      if (b.rest > 0) { b.rest--; return out; }
      if (hot.length < 2 || rnd() > K.start) return out;
      war = b.war = {uids: hot.slice(0, hot.length > 2 && rnd() < 0.5 ? 3 : 2).map(function (s) { return s.uid; }), round: 0, open: {}, up: {}}; war.uids.forEach(function (u) { war.open[u] = find(u).money(); });
      out.started = true; paper('start', find(war.uids[0]), find(war.uids[1])); out.news.push(['A BIDDING WAR STARTED FOR YOU', 1, 'BIDDING WAR!']);
    } else {
      war.uids = war.uids.filter(function (u) { var s = find(u); return s && wants(s); });
      if (war.round >= K.foldAfter && war.uids.length > 1 && rnd() < 0.3) { var low = war.uids.map(find).filter(function (s) { return s.uid !== me.committed; }).sort(function (a, c) { return a.interest - c.interest; })[0]; if (low && low.interest < 80) { war.uids = war.uids.filter(function (u) { return u !== low.uid; }); (war.gone = war.gone || []).push(low.uid); paper('fold', low); out.news.push([low.name + ' dropped out of the bidding', -1]); } }
      if (war.uids.length < K.max) { var join = hot.filter(function (s) { return war.uids.indexOf(s.uid) < 0 && (war.gone || []).indexOf(s.uid) < 0 && s.interest >= 60; })[0]; if (join && (war.uids.length < 2 || rnd() < 0.35)) { war.uids.push(join.uid); war.open[join.uid] = join.money(); paper('join', join); } }
      if (war.uids.length < 2) { b.war = null; b.rest = K.rest; out.ended = true; out.news.push(['The bidding war is over', 0]); return out; }
    }
    war.round++; war.up = {}; war.asked = 0;
    // The school that is behind moves first; the leader answers.
    war.uids.map(find).sort(function (a, c) { return a.money() - c.money(); }).forEach(function (s, i) {
      var was = s.money(); if (rnd() < clamp(0.35 + s.interest / 180 + (i ? 0 : 0.2), 0, 0.95) && s.raise(0.06 + rnd() * 0.08) && s.money() > was) { war.up[s.uid] = s.money() - was; out.news.push([s.name + ' raised its offer by $' + Math.round(s.money() - was).toLocaleString('en-US'), 1]); }
      else if (rnd() < 0.3) { var p = s.promise(); if (p) out.news.push([s.name + ': ' + p, 1]); }
    });
    var talk = war.uids.map(find).sort(function (a, c) { return (war.up[c.uid] || 0) - (war.up[a.uid] || 0); });
    talk.slice(0, 2).forEach(function (s, i) {
      var o = other(sides, war, s.uid), id = argue(b, s, rnd), text = me.committed != null && me.committed !== s.uid && rnd() < 0.6 ? fresh(b, FLIP, rnd) : i && rnd() < 0.3 ? fresh(b, SHADE, rnd) : fresh(b, CASES[id], rnd);
      out.posts.push({kind: 'case', mood: id, uid: s.uid, who: coach(s), tag: String(s.name).toUpperCase(), check: 1, text: fill(text, me, s, o)});
    });
    var top = talk[0]; if (!out.started && war.up[top.uid] && rnd() < 0.5) paper('up', top, other(sides, war, top.uid));
    return out;
  }
  var NAMES = 'Danvers,Holcomb,Ruckert,Pettway,Stokes,Garrison,Mullins,Tate,Buckner,Forsythe,Ames,Colvin,Dupree,Harkness,Sizemore,Whitlow,Barlow,Crenshaw,Lomax,Redding'.split(',');
  function coach(s) { return 'Coach ' + NAMES[Math.abs(Math.imul(Number(s.uid) || 1, 2654435761) >>> 7) % NAMES.length]; }

  // ---- What you say back, in public ------------------------------------------------------------------
  var REPLIES = [
    {id: 'warm', label: 'KEEP TALKING', risky: false, me: 'I hear you, Coach. Keep talking.', back: '{N} answered. The whole staff room just jumped.'},
    {id: 'top', label: 'YOU ARE IN MY TOP 2', risky: false, me: 'Top 2. That is all I will say for now.', back: 'TOP 2! Print the shirts. {S} is bringing him home.'},
    {id: 'more', label: 'WHAT ELSE YOU GOT?', risky: true, me: 'Everybody has a stadium, Coach. What else you got?', back: 'Give me an hour. Check your phone, {N}.', flop: 'We love {N}, but we are not doing this in the comments.'},
    {id: 'no', label: 'NOT FOR ME', risky: false, me: 'Appreciate the love, Coach. I am going another way.', back: 'Respect. Good luck to him. We will see him on the field.'}
  ];
  function reply(b, sides, post, id, me, rnd) {
    var r = REPLIES.filter(function (q) { return q.id === id; })[0], s = sides.filter(function (q) { return q.uid === post.uid; })[0], war = b.war; if (!r || post.r) return null;
    var out = {me: r.me, back: fill(r.back, me, s || {name: post.tag, money: function () { return 0; }}, null), fans: 0, rep: 0, note: ''}, rest = war && s ? sides.filter(function (q) { return q.uid !== s.uid && war.uids.indexOf(q.uid) >= 0; }) : [];
    if (!s) { out.note = 'THEY MOVED ON'; return out; }
    function hear(n) { rest.forEach(function (q) { q.like(n); }); }
    if (id === 'warm') { s.like(5); out.rep = 1; out.fans = 0.4; out.note = 'INTEREST UP'; var o = rest[0]; if (o && rnd() < 0.45 && o.raise(0.05)) { war.up[o.uid] = (war.up[o.uid] || 0) + 1; out.note = o.name.toUpperCase() + ' SAW THAT AND RAISED ITS OFFER'; } }
    if (id === 'top') { s.like(8); hear(-3); out.fans = 1.6; out.note = 'INTEREST UP, OTHERS WORRIED'; }
    if (id === 'more') { if (rnd() < clamp(0.62 + (s.interest - 60) / 160, 0.3, 0.9) && s.raise(0.1)) { out.fans = 1; out.note = 'OFFER UP TO $' + Math.round(s.money()).toLocaleString('en-US') + ' A WEEK'; } else { s.like(-6); out.rep = -3; out.flop = 1; out.back = fill(r.flop, me, s, null); out.note = 'THEY DID NOT LIKE THAT'; } }
    if (id === 'no') { s.quit(); hear(3); if (war) war.uids = war.uids.filter(function (u) { return u !== s.uid; }); out.rep = 1; out.note = s.name.toUpperCase() + ' IS OUT'; }
    return out;
  }
  // Once a week, in private: tell the school that is behind what the leader is paying.
  function squeeze(b, sides, me, rnd) {
    var war = b.war; if (!war || war.asked) return null; war.asked = 1; var in2 = sides.filter(function (s) { return war.uids.indexOf(s.uid) >= 0; }).sort(function (a, c) { return a.money() - c.money(); }), s = in2[0], top = in2[in2.length - 1]; if (!s || s === top) return null;
    var was = s.money(), gap = (top.money() - was) / Math.max(1, was); if (rnd() < clamp(0.45 + (s.interest - 50) / 120, 0.2, 0.85) && s.raise(clamp(gap + 0.04, 0.05, 0.22)) && s.money() > was) { war.up[s.uid] = (war.up[s.uid] || 0) + s.money() - was; return {ok: true, uid: s.uid, name: s.name, money: s.money()}; }
    s.like(-7); return {ok: false, uid: s.uid, name: s.name, money: was};
  }
  var api = {K: K, CASES: CASES, REPLIES: REPLIES, week: week, reply: reply, squeeze: squeeze, coach: coach, fill: fill};
  root.RL27BiddingCore = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
