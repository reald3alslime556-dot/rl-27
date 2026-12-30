/*
 * RL 27 high school recruiting: the rules and the words.
 *
 * Plain code, no game objects, so node can test it (tests/rl27-hs.test.cjs).
 * rl27-hs.js draws the pages and feeds this the season.
 *
 *   class      about 400 recruits ranked nationally. Built from a seed, so the
 *              save holds one number instead of 400 players. Your teammates
 *              and each opponent's best player are in it, and so are you.
 *   scouts     schools in the stands each week. A big game in front of them
 *              raises their NIL offer and can earn a promised role.
 *   mail       coaches text you, sell their school and answer you.
 *   camps      three drills at a college. Do well and the interest jumps.
 *   mates      ask a coach to offer your teammate.
 *   peers      once committed, talk other recruits into joining you.
 *
 * d is the saved part (journey.hs27). rnd is 0..1 random.
 */
(function (root) {
  'use strict';
  var K = {size: 400, camps: 4, campCost: 3, textsPerWeek: 3, pitchCost: 1, hangCost: 2, joinAt: 75, maxJoin: 8, nilCap: 1, big: 13, good: 10.5};
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function hash(s) { var n = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); n ^= n >>> 15; n = Math.imul(n, 2246822507); return (n ^ n >>> 13) >>> 0; }
  function r01(s) { return hash(s) / 4294967296; }
  function stream(seed) { var n = seed >>> 0; return function () { n = n + 0x6D2B79F5 >>> 0; var t = Math.imul(n ^ n >>> 15, 1 | n); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function pick(list, x) { return list[Math.min(list.length - 1, Math.floor(x * list.length))]; }
  function weighted(rows, x) { var t = 0, i; for (i = 0; i < rows.length; i++) t += rows[i][1]; x *= t; for (i = 0; i < rows.length; i++) { x -= rows[i][1]; if (x < 0) return rows[i][0]; } return rows[rows.length - 1][0]; }

  // ---- The class -------------------------------------------------------------------
  var FIRST = ('Jaylen,Marcus,Tyson,Caleb,Micah,Isaiah,Trey,Darius,Khalil,Zion,Cole,Bryson,Jamari,Kaden,Elijah,Xavier,Malik,Brock,Deshawn,Amari,Carter,Jalen,Noah,Tavion,Dominic,Kyrie,Landon,' +
    'Demetrius,Hudson,Quincy,Rashad,Preston,Devonte,Mason,Tyrell,Kingston,Camden,Omari,Bryce,Antwan,Beau,Jaxon,Terrance,Eli,Marquis,Dalton,Kobe,Julian,Semaj,Wyatt,Corey,Trenton,Lamar,Gavin,Keon,Sione,Mateo,Nico,Braylon,Tariq').split(',');
  var LAST = ('Whitfield,Okafor,Bradshaw,Mercer,Tuiasosopo,Langford,Beasley,Holloway,Pruitt,Vance,Castillo,Dorsey,Fontaine,Gaines,Hargrove,Ivory,Jennings,Kincaid,Lockett,Mayfield,Nesbitt,Oakley,Pendleton,Quarles,Ransom,' +
    'Stallworth,Thibodeaux,Upshaw,Valentine,Winslow,Youngblood,Abernathy,Boykin,Crutchfield,Dupree,Easterling,Faison,Goodwin,Hollis,Ingram,Joyner,Kendrick,Ledbetter,McCray,Norwood,Overstreet,Peebles,Rutledge,Sampson,Tillman,' +
    'Underwood,Vickers,Wardlow,Yarborough,Alford,Battle,Cobbs,Dawkins,Ellison,Funches').split(',');
  var TOWN = 'Oak Ridge,Riverside,Lakewood,Northgate,Cedar Hill,Westlake,Pine Grove,Eastview,Summit,Fairmont,Heritage,Bayside,Liberty,Mill Creek,Stonewall,Highland,Central,Valley View,Kings Mountain,Harbor'.split(',');
  var KIND = 'HS,Prep,Academy,Central,North,South'.split(',');
  var POS = [['QB', 7], ['RB', 9], ['WR', 17], ['TE', 6], ['OL', 17], ['DL', 16], ['LB', 11], ['DB', 13], ['S', 7], ['K', 1]];
  var STATE = [['FL', 15], ['TX', 15], ['GA', 12], ['CA', 10], ['OH', 5], ['AL', 5], ['LA', 5], ['NC', 4], ['TN', 4], ['PA', 4], ['SC', 3], ['MI', 3], ['VA', 3], ['NJ', 3], ['MS', 3], ['IL', 2], ['MD', 2], ['AZ', 2], ['IN', 2], ['MO', 2], ['UT', 1], ['OK', 2], ['WA', 1], ['HI', 1]];
  // A rating by national place: 1-32 five stars, to 260 four, then three.
  function scoreAt(place) { return place <= 32 ? 99.9 - (place - 1) * 0.055 : place <= 260 ? 97.9 - (place - 33) * 0.0389 : 88.9 - (place - 261) * 0.0205; }
  function starsOf(score) { return score >= 98 ? 5 : score >= 89 ? 4 : score >= 80 ? 3 : score >= 70 ? 2 : 1; }
  // Your own rating: the star the season gives you, placed inside its band.
  var BAND = [0, [60, 69.9], [70, 79.9], [80, 88.9], [89, 97.9], [98, 99.9]];
  function rate(stars, ability) {
    stars = clamp(Math.round(num(stars, 3)), 1, 5);
    var b = BAND[stars], f = clamp(num(ability, stars) - (stars - 0.5), 0, 1);
    if (stars === 5) f = clamp((num(ability, 5) - 4.5) / 0.5, 0, 1);
    return Math.round((b[0] + (b[1] - b[0]) * f) * 100) / 100;
  }
  // Where a rating outside the list would stand.
  function beyond(score) { return score >= 80 ? Math.round(K.size + (86 - score) * 150) : score >= 70 ? Math.round(1300 + (80 - score) * 130) : Math.round(2600 + (70 - score) * 120); }

  // schools: [{uid, name, stars, state}]. Better recruits pick better programs, closer ones first.
  function choose(schools, p, x) {
    if (!schools.length) return null;
    var best = schools.map(function (s) { var gap = p.stars - 0.4 - num(s.stars, 2.5); return [s.uid, Math.exp(-Math.abs(gap) * 2.6) * (s.state && s.state === p.state ? 3 : 1)]; });
    return weighted(best, x);
  }
  var memo = {key: '', list: null};
  // info = {seed, school, state, pos, rivals: [school names], schools}
  function base(info) {
    var key = [info.seed, info.school, info.pos, info.rivals.length, info.schools.length, info.real ? 'real' : ''].join('|');
    if (memo.key === key) return memo.list;
    var rnd = stream(hash('class' + info.seed)), list = [], used = {};
    function name() { var n; do n = pick(FIRST, rnd()) + ' ' + pick(LAST, rnd()); while (used[n]); used[n] = 1; return n; }
    function add(id, place, pos, state, school, tag) {
      var p = {id: id, name: name(), pos: pos, state: state, school: school, base: Math.round(scoreAt(place) * 100) / 100, tag: tag || ''};
      p.stars = starsOf(p.base); p.wants = pick(['mate', 'win', 'nil', 'home'], rnd());
      p.uid = choose(info.schools, p, rnd()); p.week = rnd() < 0.45 ? 0 : 1 + Math.floor(rnd() * 13); // past the season: undecided to the end
      list.push(p);
    }
    for (var i = 1; i <= K.size; i++) add('n' + i, i, weighted(POS, rnd()), weighted(STATE, rnd()), pick(TOWN, rnd()) + ' ' + pick(KIND, rnd()));
    // The real class of 2027 holds the top places; the rest of the country fills in behind.
    (info.real || []).forEach(function (r, i) {
      var p = list[i]; if (!p) return;
      p.name = r.name; p.pos = r.pos; p.state = r.state; p.school = r.school;
      p.real = r.uid; p.rank = i + 1;
      if (info.schools.some(function (s) { return Number(s.uid) === r.uid; })) { p.uid = r.uid; p.week = 0; } // he has picked
    });
    // Your side: one real star, then a spread. Never your own position.
    var spots = ['QB', 'WR', 'RB', 'DL', 'LB', 'DB', 'OL', 'TE'].filter(function (p) { return p !== info.pos; });
    [40 + rnd() * 200, 190 + rnd() * 200, 420 + rnd() * 400, 700 + rnd() * 700, 900 + rnd() * 600].forEach(function (place, n) {
      var pos = spots.splice(Math.floor(rnd() * spots.length), 1)[0];
      add('t' + n, place, pos, info.state, info.school, 'mate');
    });
    info.rivals.forEach(function (school, n) { add('r' + n, 20 + rnd() * rnd() * 900, weighted(POS, rnd()), info.state, school, 'rival'); });
    // Low places run off the end of the scale: keep them believable.
    list.forEach(function (p) { if (p.base < 74) p.base = Math.round((74 + r01(p.id + info.seed) * 6) * 100) / 100; p.stars = starsOf(p.base); if (p.tag === 'mate') p.week = 99; });
    memo = {key: key, list: list};
    return list;
  }
  // The board in a given week, best first, with you in it. Everybody drifts a little.
  function board(info, week, me) {
    var rows = base(info).map(function (p) {
      var d = 0; for (var w = 1; w <= week; w++) d += (r01(p.id + ':' + w + ':' + info.seed) - 0.5) * (p.stars >= 5 ? 0.1 : 0.5);
      var score = Math.round(clamp(p.base + d, BAND[p.stars][0], BAND[p.stars][1]) * 100) / 100;
      return {id: p.id, name: p.name, pos: p.pos, state: p.state, school: p.school, stars: p.stars, score: score, tag: p.tag, p: p};
    });
    if (me) rows.push({id: 'me', name: me.name, pos: me.pos, state: info.state, school: info.school, stars: starsOf(me.score), score: me.score, tag: 'me', uid: me.uid});
    rows.sort(function (a, b) { return b.score - a.score || (a.id < b.id ? -1 : 1); });
    var pos = {}, state = {}, place = 0;
    rows.forEach(function (r) {
      place++;
      r.nat = r.score >= 85.9 ? place : beyond(r.score);
      if (r.nat < place) r.nat = place;
      r.posRank = pos[r.pos] = (pos[r.pos] || 0) + 1;
      r.stateRank = state[r.state] = (state[r.state] || 0) + 1;
      if (r.nat > K.size + 20) { r.posRank = Math.max(r.posRank, Math.round(r.nat * share(POS, r.pos))); r.stateRank = Math.max(r.stateRank, Math.round(r.nat * share(STATE, r.state))); }
    });
    return rows;
  }
  function share(t, k) { var all = 0, one = 1; t.forEach(function (r) { all += r[1]; if (r[0] === k) one = r[1]; }); return one / all; }
  // Has he picked a school by now? d.peers can hold him back or bring him to yours.
  function pledge(row, d, week) {
    if (row.tag === 'me') return row.uid == null ? null : row.uid;
    var q = d.peers && d.peers[row.id];
    if (q && q.uid != null) return q.uid;
    if (q && q.i >= 60) return null; // waiting on you
    return row.p.week <= week ? row.p.uid : null;
  }

  // ---- Scouts --------------------------------------------------------------------------
  // Schools in the stands this week: the ones that like you most, and sometimes a new face.
  function scouts(rows, pool, stars, rnd) {
    var out = [], have = {};
    var n = Math.min(3, 1 + (rows.length >= 4 ? 1 : 0) + (stars >= 4 ? 1 : 0)), left = rows.slice();
    rows.forEach(function (r) { have[r.uid] = 1; });
    while (out.length < n && left.length) {
      var uid = weighted(left.map(function (r) { return [r.uid, 5 + r.interest + (r.offer ? 20 : 0) + r.stars * 6]; }), rnd());
      out.push(uid); left = left.filter(function (r) { return r.uid !== uid; });
    }
    if (!rows.length || out.length < 3 && rnd() < 0.35) {
      var fresh = pool.filter(function (s) { return !have[s.uid] && Math.abs(num(s.stars, 2.5) - stars) <= 1.3; });
      if (fresh.length) out.push(pick(fresh, rnd()).uid);
    }
    return out;
  }
  // What a watched game does to one school's offer. grade is the game's 0-18.
  function impress(row, grade, rnd) {
    var out = {uid: row.uid, name: row.name, nil: 0, promise: false, kind: grade >= K.big ? 'big' : grade >= K.good ? 'good' : grade < 6 ? 'bad' : 'ok'};
    if (out.kind === 'big') {
      out.nil = grade >= 15 ? 0.3 : 0.2;
      if ((row.promise || 0) < 2 && (grade >= 15 || rnd() < 0.7)) { row.promise = (row.promise || 0) + 1; out.promise = true; }
    } else if (out.kind === 'good') out.nil = 0.08;
    raise(row, out.nil);
    return out;
  }
  function raise(row, n) { var was = row.nilUp || 0; row.nilUp = Math.round(clamp(was + n, 0, Math.max(K.nilCap, was)) * 100) / 100; return row.nilUp > was; }

  // ---- Coaches texting you ------------------------------------------------------------------
  // {S} school  {N} your first name  {P} position  {R} national rank  {M} a teammate
  var MAIL = {
    big: ['We were in the stands tonight. That tape is going straight to our head coach.', 'I drove four hours to see you, {N}. Worth every mile. Our NIL people are redoing your number.', 'Whole staff was texting during your game. We want you in {S} colors.', 'You took that game over. I have not stopped smiling since the third quarter.', 'Our head coach watched the film before breakfast. He said go get him.', 'I have seen a lot of {P}s this fall. None of them did what you did tonight.'],
    good: ['Good to see you live, {N}. Solid night. We like where this is going.', 'Saw you play. You belong at this level. Keep stacking games.', 'Enjoyed watching you compete tonight. The little things stood out.', 'That is what we came to see. Get some rest, {N}.', 'You made my notebook tonight, {N}. More than once.', 'Good win for the resume. We are moving you up our {P} list.'],
    ok: ['Made it to your game. Want to see you take one over next time.', 'Quiet one tonight, but we know what you can do.', 'Glad I came out. I will be back to see more.', 'You did your job. I want to see you do a little extra.'],
    bad: ['Tough night, {N}. Everybody has one. Show me how you answer.', 'That was not the player on your tape. Bounce back.', 'Shake it off, {N}. We are still watching.'],
    intro: ['{N}, this is the {P} coach at {S}. You just went up on our board. Got a minute?', 'Coach from {S} here. #{R} in the country and I think that is too low.', 'We only take a few {P}s a year. We want one of them to be you.', 'Got your number from your head coach, {N}. He would not stop talking about you.', 'This is {S} football. We have been following you since last year.'],
    offer: ['It is official: you have a full scholarship offer from {S}. We do not hand those out.', 'The offer is real, {N}. Come be the face of this class.', 'Staff voted this morning. It was not close. You have an offer from {S}.', 'Full ride, {N}. Tell your family. Then come see the place.'],
    both: ['We watched your {T} film twice. {S} is offering you at {P} AND {T}. Both. We mean it.', 'The whole staff argued about where to play you, {N}. We settled it: {P} and {T}. That is a two-way offer from {S}.', 'Nobody does this anymore, {N}. We want you to. {P} on one side, {T} on the other. The {S} offer covers both.'],
    one: ['You have an offer from {S}, {N}. It is for {P}. If you want to play {T} here too, show us more of it.', '{S} is offering you a full ride at {P}. We are not there yet on {T}. Keep putting it on film.'],
    pitch: ['Picture it: Saturday night, sold out, your name on the board. That is {S}.', 'Our last three {P}s are all playing on Sundays. You could be next.', 'We win here, we take care of our guys, and you would play early. What is holding you back?', 'Who is in your corner? I would love to talk to your family this week.'],
    flip: ['Heard you committed. Nothing is signed yet. {S} is still on the phone.', 'Commitments change, {N}. Tell me what it would take.'],
    ours: ['So glad you are one of us. Now help me finish this class.', 'Our board has open spots. Who should we be calling? You know these guys.', 'Staff is fired up about you, {N}. Stay healthy and keep winning.'],
    last: ['Signing Day is close. We have a locker with your name on it.', 'Decision time, {N}. We want your answer to be {S}.']
  };
  // avoid: lines already used this week or by this coach, so nobody echoes.
  function line(kind, row, me, rnd, avoid) {
    var fresh = MAIL[kind].filter(function (l) { return !avoid || avoid.indexOf(l) < 0; }), raw = pick(fresh.length ? fresh : MAIL[kind], rnd());
    if (avoid) avoid.push(raw);
    return raw.replace(/\{S\}/g, title(row.name)).replace(/\{N\}/g, me.first).replace(/\{P\}/g, me.pos).replace(/\{R\}/g, me.nat).replace(/\{T\}/g, me.two || '');
  }
  function title(s) { s = String(s); return s !== s.toUpperCase() ? s : s.toLowerCase().replace(/(^|[\s\-(&.])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); }).replace(/\b(Lsu|Usc|Ucla|Byu|Tcu|Smu|Ucf|Uconn|Unlv|Utsa|Utep|Uab)\b/g, function (w) { return w.toUpperCase(); }); }
  function thread(d, uid) { d.mail = d.mail || {}; return d.mail[uid] || (d.mail[uid] = {log: [], unread: false, said: -1}); }
  function say(d, uid, text, me, week) { var t = thread(d, uid); t.log.push({text: text, me: me ? 1 : 0, w: week}); if (t.log.length > 6) t.log.shift(); t.at = week; if (!me) t.unread = true; return t; }
  // After a week: who writes, and what about. Returns how many wrote.
  function outreach(d, st, me, watched, ctx, rnd) {
    var week = st.week, done = {}, count = 0;
    d.lines = (d.lines || []).slice(-14);
    function send(row, kind) { if (done[row.uid] || thread(d, row.uid).off) return; done[row.uid] = 1; count++; say(d, row.uid, line(kind, row, me, rnd, d.lines), false, week); }
    watched.forEach(function (w) { var row = st.rows.filter(function (r) { return r.uid === w.uid; })[0]; if (row) send(row, w.kind); });
    st.rows.forEach(function (r) { if (week && st.two && r.both === week) send(r, 'both'); else if (r.offer === week && week) send(r, st.two && !r.walkOn ? 'one' : 'offer'); });
    if (ctx.committed != null) st.rows.forEach(function (r) { if (r.uid === ctx.committed && rnd() < 0.6) send(r, 'ours'); });
    st.rows.slice().sort(function (a, b) { return b.interest - a.interest; }).forEach(function (r) {
      if (count >= 4 || r.interest < 45) return;
      var first = !thread(d, r.uid).log.length, rival = ctx.committed != null && ctx.committed !== r.uid;
      if (first ? rnd() < 0.8 : rnd() < (rival ? 0.3 : 0.35)) send(r, first ? 'intro' : rival ? 'flip' : week >= ctx.weeks - 1 ? 'last' : 'pitch');
    });
    return count;
  }
  var ASKS = [
    {id: 'role', label: 'WHAT IS MY ROLE?', me: 'Coach, be straight with me. Where do I fit?'},
    {id: 'nil', label: 'TALK NIL', me: 'What does the NIL side look like?'},
    {id: 'like', label: 'I LIKE IT THERE', me: 'I am hearing great things about you guys. Keep calling.'},
    {id: 'no', label: 'NOT FOR ME', me: 'I appreciate it, but I am going another way.'}
  ];
  // Your one answer to a coach this week. Changes his interest, money or promise.
  function answer(d, st, uid, ask, rnd) {
    var row = st.rows.filter(function (r) { return r.uid === uid; })[0], t = thread(d, uid), a = ASKS.filter(function (o) { return o.id === ask; })[0];
    if (!row || !a || t.said === st.week || t.off) return null;
    t.said = st.week; t.unread = false;
    say(d, uid, a.me, true, st.week);
    var out = {interest: 0, nil: 0, promise: 0}, text;
    if (ask === 'role') {
      var room = (row.promise || 0) < (row.offer ? 2 : 1), warm = clamp(0.1 + (row.interest - 50) / 90 + (st.stars - row.stars) * 0.12, 0.05, 0.8);
      if (room && rnd() < warm) { row.promise = (row.promise || 0) + 1; out.promise = row.promise; text = row.promise === 2 ? 'You are my starter from day one. I will put that in writing.' : 'You will be in the rotation as a freshman. My word on it.'; }
      else text = (row.promise || 0) ? 'You already have my word on your role. It stands.' : 'You would have to earn it like everybody else. Big game in front of us would help.';
      out.interest = 2;
    } else if (ask === 'nil') {
      if (rnd() < clamp(0.2 + (row.interest - 40) / 100, 0.1, 0.75) && raise(row, 0.1)) { out.nil = 0.1; text = 'Let me make a call. Okay, we can bump your number up.'; }
      else { out.interest = -3; text = 'The number is fair for now. Go have a big night and we will talk again.'; }
    } else if (ask === 'like') { out.interest = 6; text = 'Love hearing that. You just made my whole week.'; }
    else { out.interest = -30; t.off = 1; text = 'Respect. Door is open if you change your mind.'; }
    row.interest = clamp(Math.round(row.interest + out.interest), 0, 100);
    say(d, uid, text, false, st.week); t.unread = false;
    return out;
  }

  // ---- Get my teammate an offer -----------------------------------------------------------------
  function mateChance(row, mate, committed) {
    return clamp(0.3 + (mate.stars - row.stars) * 0.3 + (committed ? 0.25 : 0) + (row.interest - 60) / 150 + ((row.offer ? 1 : 0) * 0.08), 0.03, 0.95);
  }
  // One request per school a week, and it is your answer to that coach.
  function vouch(d, st, uid, mate, committed, rnd) {
    var row = st.rows.filter(function (r) { return r.uid === uid; })[0], t = thread(d, uid);
    d.mates = d.mates || {};
    var m = d.mates[mate.id] || (d.mates[mate.id] = {offers: []});
    if (!row || t.said === st.week || t.off || m.offers.indexOf(uid) >= 0) return null;
    t.said = st.week; t.unread = false;
    say(d, uid, 'You need to look at my teammate ' + mate.name + '. ' + mate.pos + ', ' + mate.stars + ' star. He is the real deal.', true, st.week);
    var ok = rnd() < mateChance(row, mate, committed), text;
    if (ok) { m.offers.push(uid); text = 'Watched his film twice. You are right. We are offering ' + mate.name.split(' ')[0] + ' tonight.'; if (committed) peer(d, mate, row, st.week, true); }
    else { row.interest = clamp(row.interest - 1, 0, 100); text = mate.stars < row.stars - 0.5 ? 'He is a good player, but we need a little more at that spot. Keep me posted.' : 'I like him. Our board is full there right now. Ask me again.'; }
    say(d, uid, text, false, st.week); t.unread = false;
    return {ok: ok};
  }

  // ---- Bring them with you ------------------------------------------------------------------------
  var ANGLES = [
    {id: 'mate', label: 'PLAY WITH ME', me: 'You and me on the same team. Nobody could deal with that.'},
    {id: 'win', label: 'WIN BIG THERE', me: 'This program is about to win everything. Be part of it.'},
    {id: 'nil', label: 'THE NIL IS REAL', me: 'They take care of their players. Ask me how I know.'},
    {id: 'home', label: 'FEELS LIKE HOME', me: 'It is a family down there. Your people can come to every game.'}
  ];
  // How he sees your school before you say a word.
  function start(row, school, seed) {
    var gap = row.stars - num(school.stars, 2.5);
    return Math.round(clamp(46 - Math.max(0, gap) * 13 + (school.state && school.state === row.state ? 14 : 0) + (r01(row.id + school.uid + seed) - 0.5) * 16 + (row.tag === 'mate' ? 20 : 0) - (row.p && row.p.real != null && row.p.uid !== school.uid ? 8 : 0), 5, 72)); // he has to break his word to come
  }
  function peer(d, row, school, week, warm) {
    d.peers = d.peers || {};
    var q = d.peers[row.id];
    if (!q) q = d.peers[row.id] = {i: clamp(start(row, school, d.seed) + num(d.ot7 && d.ot7[row.id], 0), 0, 100), log: [], text: -1, pitch: -1, hang: -1};
    if (warm) q.i = clamp(q.i + 15, 0, 100);
    return q;
  }
  function pitch(d, row, school, angle, me, week, rnd) {
    var q = peer(d, row, school, week);
    if (q.pitch === week || q.uid != null) return null;
    q.pitch = week;
    var a = ANGLES.filter(function (o) { return o.id === angle; })[0];
    var truth = {mate: clamp((me.score - 70) / 30, 0.1, 1), win: num(school.stars, 2.5) / 5, nil: clamp(num(school.stars, 2.5) / 5 + 0.05, 0, 1), home: school.state === row.state ? 1 : 0.35}[angle];
    var gain = Math.round((4 + truth * 9) * (row.p.wants === angle ? 1.9 : 1) - 2 + rnd() * 4);
    if (truth < 0.3) gain = Math.min(gain, 3);
    q.i = clamp(q.i + gain, 0, 100);
    q.log.push({me: 1, text: a.me});
    q.log.push({me: 0, text: row.p.wants === angle && truth >= 0.3 ? 'Now you are talking. That is exactly what I care about.' : gain >= 8 ? 'Okay, I hear you. That is a good point.' : gain >= 5 ? 'Maybe. I have to think about it.' : 'I am not sure I buy that one, bro.'});
    q.log = q.log.slice(-6);
    return {gain: gain, hit: row.p.wants === angle};
  }
  function chat(d, row, school, week, rnd) {
    var q = peer(d, row, school, week);
    if (q.text === week || q.uid != null) return null;
    q.text = week; var gain = 3 + Math.floor(rnd() * 4); q.i = clamp(q.i + gain, 0, 100);
    q.log.push({me: 1, text: pick(['Yo, saw your highlights. You are cold.', 'You playing this week? Good luck man.', 'Where are you leaning? Talk to me.'], rnd())});
    q.log.push({me: 0, text: pick(['Appreciate you bro. Same to you.', 'Still figuring it out. Keep in touch.', 'Ha, I have been watching your tape too.'], rnd())});
    q.log = q.log.slice(-6);
    return {gain: gain};
  }
  function hang(d, row, school, week) {
    var q = peer(d, row, school, week);
    if (q.hang === week || q.uid != null) return null;
    q.hang = week; q.i = clamp(q.i + 11, 0, 100);
    q.log.push({me: 0, text: 'That campus trip with you was fun. I could see myself there.'}); q.log = q.log.slice(-6);
    return {gain: 11};
  }
  // Would the school take him at all? A teammate below its level needs the offer you asked for.
  function wanted(d, row, school) { return row.stars >= num(school.stars, 2.5) - 0.8 || !!(d.mates && d.mates[row.id] && d.mates[row.id].offers.indexOf(school.uid) >= 0); }
  // The week turns: the ones you won over say yes. final: Signing Day, last call.
  function decide(d, rows, school, final, rnd) {
    var yes = [], q, n = joined(d, school.uid).length;
    rows.forEach(function (row) {
      q = d.peers && d.peers[row.id];
      if (!q || q.uid != null || q.i < K.joinAt || n >= K.maxJoin || !wanted(d, row, school)) return;
      if (final || q.i >= 90 || rnd() < 0.45 + (q.i - K.joinAt) / 40) { q.uid = school.uid; n++; yes.push(row); q.log.push({me: 0, text: 'I am in. Just told their coach. Let us go win.'}); q.log = q.log.slice(-6); }
    });
    return yes;
  }
  function joined(d, uid) { return Object.keys(d.peers || {}).filter(function (id) { return d.peers[id].uid === uid; }); }
  // A real recruit who has picked can still be talked into your school.
  function flips(row, d, uid) { return !!(row.p && row.p.real != null) && !(d.peers && d.peers[row.id] && d.peers[row.id].uid != null) && row.p.uid !== uid; }
  // Coming with you: you talked him into it, or he had already picked your school.
  function going(row, d, uid) { var q = d.peers && d.peers[row.id]; return !!(q && q.uid === uid) || !!(row.p && row.p.real === uid && row.p.uid === uid && !(q && q.uid != null)); }
  // Signing Day for the real class: where each one ends up. [{name, pos, rank, stars, uid, mine}]
  function send(rows, d, uid) {
    return rows.filter(function (r) { return r.p && r.p.real != null; }).map(function (r) { var mine = going(r, d, uid); return {name: r.name, pos: r.pos, rank: r.p.rank, stars: r.stars, nat: r.nat, school: r.school, uid: mine ? uid : r.p.uid, mine: mine}; });
  }
  // You changed your mind: they were coming to play with you, not for that school.
  function moved(d) { Object.keys(d.peers || {}).forEach(function (id) { var q = d.peers[id]; q.uid = null; q.i = Math.round(q.i * 0.7); }); }

  // ---- Camps ------------------------------------------------------------------------------------------
  var DRILLS = {QB: ['40 YARD DASH', 'POCKET THROWS', 'DEEP BALL'], RB: ['40 YARD DASH', 'CUT DRILL', 'PASS PRO'], WR: ['40 YARD DASH', 'ROUTE TREE', '1 ON 1S'], TE: ['40 YARD DASH', 'BLOCKING', 'SEAM ROUTES'],
    OL: ['SHUTTLE', 'KICK SLIDE', '1 ON 1S'], DL: ['GET OFF', 'BAG DRILL', '1 ON 1S'], LB: ['40 YARD DASH', 'TACKLE CIRCUIT', 'COVERAGE'], DB: ['40 YARD DASH', 'BACKPEDAL', '1 ON 1S'], S: ['40 YARD DASH', 'RANGE DRILL', 'BALL SKILLS'], K: ['30 YARDS', '42 YARDS', '55 YARDS']};
  // Where the marker is, 0-100, ms after it started; round is 0-2 and each is quicker.
  var LAP = [1300, 1050, 850];
  function marker(ms, round) { var t = ms / LAP[round] % 2; return (t < 1 ? t : 2 - t) * 100; }
  function drill(ms, round) { return Math.round(clamp(108 - Math.abs(marker(ms, round) - 50) * 2.6, 5, 100)); }
  function camp(d, st, row, scores, k, offers) {
    var avg = Math.round(scores.reduce(function (a, b) { return a + b; }, 0) / scores.length), was = row.interest, had = !!row.offer;
    var gain = Math.round(clamp((avg - 35) * 0.45, -4, 28));
    row.interest = clamp(row.interest + gain, 0, 100);
    if (avg >= 85) raise(row, 0.1);
    offers(st, k);
    d.camps = d.camps || {left: K.camps, list: []};
    d.camps.left--; d.camps.week = st.week; d.camps.list.push({uid: row.uid, name: row.name, score: avg, week: st.week});
    return {score: avg, was: was, now: row.interest, offer: !had && !!row.offer, nil: avg >= 85};
  }
  function campOpen(d, week) { var c = d.camps || {left: K.camps}; return c.left > 0 && c.week !== week; }
  function drills(pos) { return DRILLS[pos] || DRILLS.WR; }

  root.RL27HsCore = {K: K, hash: hash, base: base, board: board, rate: rate, starsOf: starsOf, pledge: pledge, scouts: scouts, impress: impress, raise: raise, MAIL: MAIL, title: title, thread: thread, say: say,
    outreach: outreach, ASKS: ASKS, answer: answer, mateChance: mateChance, vouch: vouch, ANGLES: ANGLES, peer: peer, pitch: pitch, chat: chat, hang: hang, wanted: wanted, decide: decide, joined: joined, flips: flips, going: going, send: send, moved: moved,
    drills: drills, LAP: LAP, marker: marker, drill: drill, camp: camp, campOpen: campOpen};
  if (typeof module !== 'undefined' && module.exports) module.exports = root.RL27HsCore;
})(typeof window !== 'undefined' ? window : globalThis);
