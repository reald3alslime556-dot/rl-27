/*
 * RL 27 player recruiting: the plain rules (no game calls, so node can test
 * them: tests/rl27-recruit.test.cjs). rl27-recruit.js reads the league, draws
 * the phone pages and moves the player.
 *
 * You are a college player making friends on other teams. A friend has:
 *   bond      0-100  how close you are. Texts and hanging out raise it.
 *   interest  0-100  how much he wants to play at your school. Pitches raise it.
 * Everyone loves one kind of talk and is put off by another, and cares most
 * about one thing in a school. Both come from his id, so they never change and
 * you learn them by paying attention. After the season each friend decides.
 */
(function (root) {
  'use strict';

  var K = {
    maxFriends: 6,     // friends you can keep up with at once
    maxLand: 3,        // how many can follow you in one offseason
    pitchBond: 25,     // he has to know you before you can pitch him
    likeBond: 20,      // when his favorite topic shows
    wantBond: 35,      // when what he wants in a school shows
    minInterest: 40,   // under this he never leaves
    hangCost: 1, pitchCost: 1, // time blocks, out of 7 a week
    lonelyWeeks: 3     // weeks without a word before the bond fades
  };
  var TOPICS = [
    {id: 'ball', label: 'TALK FOOTBALL', say: 'Watched your tape. You are a problem.'},
    {id: 'life', label: 'ASK ABOUT LIFE', say: 'How is everything back home?'},
    {id: 'games', label: 'GAMES AND MUSIC', say: 'Get online tonight. Loser buys wings.'},
    {id: 'trash', label: 'TALK TRASH', say: 'You would not last a week in our practice.'}
  ];
  var ANGLES = [
    {id: 'playing', label: 'PLAYING TIME', want: 'A STARTING JOB', say: 'We need you on the field right now.'},
    {id: 'winning', label: 'WINNING', want: 'TO WIN BIG', say: 'We are building something here. Come win.'},
    {id: 'nil', label: 'NIL MONEY', want: 'NIL MONEY', say: 'Our collective takes care of people.'},
    {id: 'friend', label: 'PLAY WITH ME', want: 'A REAL FRIEND', say: 'You and me on the same team. Think about it.'}
  ];
  var LINES = {
    love: ['Ha! I needed that today.', 'See, you get it. Hit me up anytime.', 'Bro, exactly. We think the same way.', 'That is why I pick up when you text.'],
    fine: ['For sure. Talk soon.', 'Appreciate you checking in.', 'Yeah, all good over here.', 'Haha, okay okay.'],
    hate: ['Not really my thing, man.', 'I am going to act like you did not say that.', 'Read this twice. Still no.'],
    hang: ['Good times. We have to do that again.', 'You are alright, you know that?', 'Next one is on me.'],
    yes: ['I am not going to lie, I have thought about it.', 'Keep talking. I am listening.', 'That right there matters to me.'],
    meh: ['Maybe. That is not the main thing for me.', 'I hear you. Not sure that moves me.', 'It is nice, but I am good for now.'],
    lie: ['Come on. I looked it up. That is not true.', 'You are selling me something. Be real.'],
    text: ['You see that game? Wild.', 'Long week. How are you holding up?', 'Coach is on one today. Wish you were here.', 'When are we linking up?'],
    tease: ['What is it like over there, for real?', 'My guys keep asking who I am texting.', 'You all really need somebody at my spot?']
  };

  function clamp(n, lo, hi) { return Math.max(lo, Math.min(hi, n)); }
  function hash(s) { var n = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); return n >>> 0; }
  // Who he is: the topic he loves, the one he can't stand, what he wants.
  function nature(ref) {
    var h = hash(ref + ':nature'), like = h % 4;
    return {likes: TOPICS[like].id, hates: TOPICS[(like + 1 + (h >>> 4) % 3) % 4].id, wants: ANGLES[(h >>> 8) % 4].id};
  }
  function find(list, id) { return list.filter(function (x) { return x.id === id; })[0]; }
  function line(kind, random) { var l = LINES[kind]; return l[Math.min(l.length - 1, Math.floor((random || Math.random)() * l.length))]; }
  function rank(f) { return f.bond >= 65 ? 'CLOSE FRIEND' : f.bond >= 35 ? 'FRIEND' : f.bond >= 15 ? 'CONTACT' : 'JUST MET'; }
  function mood(f) { return f.interest >= 80 ? 'WANTS IN' : f.interest >= 60 ? 'LEANING YOUR WAY' : f.interest >= K.minInterest ? 'LISTENING' : f.interest > 0 ? 'NOT SOLD' : 'NOT ASKED YET'; }

  // p: a player on another roster {ref, uid, name, pos, stars, age, face}
  function meet(p, week) {
    return {ref: String(p.ref), uid: Number(p.uid), name: p.name, pos: p.pos, stars: p.stars, age: p.age, face: p.face || null,
      bond: 5, interest: 0, used: {}, last: week, quiet: 0, unread: false,
      log: [{me: true, text: 'Yo, it is ' + (p.from || 'me') + '. Respect to your game.'}, {text: 'Appreciate that. Who gave you my number?'}]};
  }
  function note(f, said, reply) {
    if (said) f.log.push({me: true, text: said});
    f.log.push({text: reply});
    while (f.log.length > 8) f.log.shift();
  }
  function touched(f, act, key) { f.used[act] = key; f.quiet = 0; f.unread = false; }
  function can(f, act, key) { return f.used[act] !== key && (act !== 'pitch' || f.bond >= K.pitchBond); }

  // Close friends are harder to get closer to.
  function warm(f, n) { f.bond = clamp(Math.round(f.bond + (n > 0 ? n * (f.bond >= 70 ? 0.6 : 1) : n)), 0, 100); }

  function chat(f, topic, key, random) {
    if (!can(f, 'chat', key)) return null;
    var n = nature(f.ref), kind = topic === n.likes ? 'love' : topic === n.hates ? 'hate' : 'fine', before = f.bond;
    warm(f, {love: 9, fine: 5, hate: -4}[kind]);
    var reply = line(kind, random);
    note(f, find(TOPICS, topic).say, reply);
    touched(f, 'chat', key);
    return {kind: kind, bond: f.bond - before, interest: 0, reply: reply};
  }
  function hang(f, key, random) {
    if (!can(f, 'hang', key)) return null;
    var before = f.bond;
    warm(f, 10);
    var reply = line('hang', random);
    note(f, 'You around this weekend? Let\'s link up.', reply);
    touched(f, 'hang', key);
    return {kind: 'hang', bond: f.bond - before, interest: 0, reply: reply};
  }
  // facts: how true each angle is of your school, 0-1 {playing, winning, nil,
  // friend}, and gap = his school's stars minus yours. A pitch he can check and
  // see is false costs you.
  function pitch(f, angle, facts, key, random) {
    if (!can(f, 'pitch', key)) return null;
    var truth = clamp(Number(facts[angle]) || 0, 0, 1), wants = nature(f.ref).wants === angle;
    var before = {bond: f.bond, interest: f.interest}, kind;
    if (truth < 0.35) { kind = 'lie'; warm(f, -4); f.interest = clamp(f.interest - 5, 0, 100); }
    else {
      kind = wants ? 'yes' : 'meh';
      var pull = (wants ? 15 : 7) * (0.5 + truth / 2) * (0.6 + f.bond / 160) * clamp(1 - 0.12 * (Number(facts.gap) || 0), 0.5, 1.2);
      f.interest = clamp(Math.round(f.interest + Math.max(2, pull)), 0, 100);
    }
    var reply = line(kind, random);
    note(f, find(ANGLES, angle).say, reply);
    touched(f, 'pitch', key);
    return {kind: kind, bond: f.bond - before.bond, interest: f.interest - before.interest, reply: reply};
  }
  // A week goes by. Friends you ignore drift; friends you keep sometimes write.
  function week(f, random) {
    random = random || Math.random;
    f.quiet = (Number(f.quiet) || 0) + 1;
    if (f.quiet >= K.lonelyWeeks) { warm(f, -3); f.interest = clamp(f.interest - 2, 0, 100); }
    else if (f.bond >= K.wantBond && random() < 0.35) {
      note(f, '', line(f.interest >= K.minInterest ? 'tease' : 'text', random));
      f.unread = true;
      return true;
    }
    return false;
  }
  // The chance he follows you this offseason.
  function chance(f) {
    if (f.interest < K.minInterest || f.bond < K.pitchBond) return 0;
    return clamp((f.interest - 30) / 70 * 0.75 + f.bond / 100 * 0.25, 0, 0.95);
  }
  // Decision time, most interested first. room = open roster spots.
  function decide(friends, room, random) {
    random = random || Math.random;
    var spots = Math.min(K.maxLand, Math.max(0, room));
    return friends.slice().sort(function (a, b) { return chance(b) - chance(a); }).map(function (f) {
      var c = chance(f), yes = c > 0 && random() < c;
      if (yes && spots < 1) return {friend: f, result: 'full'};
      if (yes) { spots--; return {friend: f, result: 'coming'}; }
      return {friend: f, result: c > 0 ? 'stays' : 'never'};
    });
  }
  // Is there a job for him? above = players at his spot at least as good.
  function playingTruth(above, slots) {
    slots = Math.max(1, slots);
    return above < slots ? 1 : above === slots ? 0.55 : above === slots + 1 ? 0.3 : 0.1;
  }

  var api = {K: K, TOPICS: TOPICS, ANGLES: ANGLES, LINES: LINES, nature: nature, find: find, rank: rank, mood: mood, meet: meet, can: can,
    chat: chat, hang: hang, pitch: pitch, week: week, chance: chance, decide: decide, playingTruth: playingTruth, clamp: clamp};
  root.RL27RecruitCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
