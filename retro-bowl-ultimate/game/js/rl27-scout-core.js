/*
 * RL 27 dynasty recruiting, hands on: the rules for texting a recruit and for
 * going to see him play (tests/rl27-scout.test.cjs). Plain code, seeded.
 * p is a prospect from recruit-core.js: {id, name, pos, stars, bars [speed,
 * strength, skill, stamina 0-10], pots, dev 0-3, prefs [a, b], st, user}.
 */
(function (root) {
  'use strict';
  var K = {texts: 6, trips: 1, seen: 2, lastWeek: 13, trip: 5, lie: 0.45};
  var TYPES = ['hype', 'quiet', 'family', 'grinder'], ATTR = ['SPEED', 'STRENGTH', 'SKILL', 'STAMINA'];
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) | 0; var t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(list, r) { return list[Math.floor(r() * list.length) % list.length]; }
  function type(p) { return TYPES[hash('type:' + p.id + ':' + p.name) % 4]; }
  function first(p) { return String(p.name || 'Kid').split(' ')[0]; }
  function last(p) { return String(p.name || 'Kid').split(' ').slice(1).join(' ') || first(p); }

  // ---- His high school season ---------------------------------------------------------------
  var TOWNS = ['Central', 'Northside', 'Westbrook', 'Oak Ridge', 'Lincoln', 'Riverdale', 'Eastview', 'Harbor', 'Pine Creek', 'Mount Vernon', 'Lakeshore', 'St. Mark', 'Valley', 'Franklin', 'Summit', 'Cedar Hill'];
  var COLORS = ['#b3262e', '#1f4fa3', '#1c6b3a', '#5b2a86', '#d9781e', '#16223f', '#7a1530', '#0f7c86'];
  function school(p) { var h = hash('hs:' + p.id + ':' + p.name); return {name: TOWNS[h % TOWNS.length], color: COLORS[(h >>> 5) % COLORS.length], pants: (h >>> 9) % 2 ? '#f2f2f2' : '#c9ccd4'}; }
  function foe(p, week) { var mine = school(p), r = rng(hash('foe:' + p.id + ':' + week)), n, c; do { n = pick(TOWNS, r); } while (n === mine.name); do { c = pick(COLORS, r); } while (c === mine.color); return {name: n, color: c, pants: '#e8e8ee'}; }
  function level(p) { return (p.bars[0] + p.bars[1] + p.bars[2] + p.bars[3]) / 40; }
  // One game: {us, them, win, line, grade}. The same week always gives the same night.
  function game(p, week) {
    var r = rng(hash('game:' + p.id + ':' + p.name + ':' + week)), q = clamp(level(p) * 0.75 + p.stars * 0.06 + (r() - 0.5) * 0.5, 0.05, 1), us = Math.round(7 + q * 21 + r() * 14), them = Math.round(7 + r() * 27), line; if (us === them) us += 3;
    function n(lo, hi) { return Math.round(lo + (hi - lo) * clamp(q + (r() - 0.5) * 0.25, 0, 1)); }
    switch (p.pos) {
      case 'QB': line = n(9, 24) + '/' + (n(9, 24) + 9) + ', ' + n(90, 360) + ' YDS, ' + n(0, 5) + ' TD'; break;
      case 'RB': line = n(9, 25) + ' CAR, ' + n(30, 230) + ' YDS, ' + n(0, 4) + ' TD'; break;
      case 'WR': line = n(2, 10) + ' REC, ' + n(20, 190) + ' YDS, ' + n(0, 3) + ' TD'; break;
      case 'TE': line = n(1, 7) + ' REC, ' + n(10, 110) + ' YDS, ' + n(0, 2) + ' TD'; break;
      case 'OL': line = n(1, 9) + ' PANCAKES, ' + (q > 0.6 ? 0 : 1 + Math.round(r())) + ' SACKS ALLOWED'; break;
      case 'DL': case 'OLB': line = n(2, 9) + ' TACKLES, ' + n(0, 4) + ' SACKS'; break;
      case 'MLB': line = n(4, 16) + ' TACKLES, ' + n(0, 2) + ' SACKS'; break;
      case 'DB': case 'S': line = n(2, 9) + ' TACKLES, ' + n(0, 2) + ' INT'; break;
      case 'K': line = n(1, 3) + '/3 FG, LONG ' + n(28, 54); break;
      default: line = n(36, 48) + ' YDS A PUNT, ' + n(0, 4) + ' INSIDE THE 20';
    }
    if (us === 5 || us === 8 || us === 11) us++; if ([1, 2, 4, 5, 8, 11].indexOf(them) >= 0) them--; if (us === them) us += 3; line = line.replace(/(^|, )1 (SACKS ALLOWED|SACKS|PANCAKES|TACKLES)/g, function (_, c, w) { return c + '1 ' + w.replace(/^(SACK|PANCAKE|TACKLE)S/, '$1'); });
    return {us: us, them: them, win: us > them, line: line, grade: q > 0.82 ? 'A' : q > 0.64 ? 'B' : q > 0.44 ? 'C' : 'D'};
  }

  // ---- Texting ------------------------------------------------------------------------------------
  var PITCH = {
    prestige: ['OUR PROGRAM', 'Scouts come to our practices every week. You would be seen.', ['Yeah I know the name. Everybody does.', 'My whole school wears your gear.'], 'No offense coach but nobody at my school knows who you guys are.'],
    winning: ['WINNING', 'I want you here for the games that matter.', ['I hate losing. So that works for me.', 'I watched yall last week. That was fun.'], 'Didnt yall lose like most of your games?'],
    playing: ['PLAYING TIME', 'We need somebody at your spot right now.', ['Thats all I want. A real shot.', 'Say less.'], 'You already got guys at my spot though. I checked.'],
    home: ['CLOSE TO HOME', 'Your family could be at every home game.', ['My grandma would never miss one lol', 'Thats a big deal for us honestly.'], 'Coach thats like a whole flight away.'],
    stability: ['I AM STAYING', 'I am not going anywhere. The coach you sign with is the coach you get.', ['Good. My last coach left and it was rough.', 'My mom is gonna love that text.'], 'People online say you might get fired though.'],
    atmosphere: ['GAME DAY', 'Wait until you hear our place on a Saturday night.', ['I get chills just watching it on tv.', 'Do the students really storm the field??'], 'I seen the stands on tv. Kinda empty.']
  };
  var OTHER = {
    check: ['CHECK IN', 'How was your week? Not football. You.', {hype: 'Good!! Got my license finally', quiet: 'Good. Thanks for asking.', family: 'My little brother made the team!! Best week ever', grinder: 'Fine. Squatted 405.'}],
    film: ['SEND HIM FILM', 'Watched your tape twice. Look at what you did at 4:12. Do that every play.', {hype: 'Dang you really watched it', quiet: 'I see it. Thank you coach.', family: 'My dad said the same thing lol', grinder: 'Nobody else sent me notes. I already watched it 5 times.'}],
    joke: ['SEND A MEME', 'My staff will not let me post this one.', {hype: 'LMAOOO coach you are wild. Showing everybody', quiet: 'lol', family: 'My mom said that is not appropriate but she laughed', grinder: '?'}]
  };
  var ASK = [
    {id: 'start', q: 'Real question. Would I play as a freshman?', a: [{t: 'YOU EARN IT', me: 'Nobody gets handed a spot here. You would get a real chance to take it.', v: 'honest'}, {t: 'DAY ONE STARTER', me: 'You start day one. Write it down.', v: 'sell'}]},
    {id: 'rival', q: '{R} is telling me yall are not serious about me.', a: [{t: 'STAY CLASSY', me: 'Good program. I just think you fit us better, and I will show you.', v: 'class'}, {t: 'TAKE A SHOT', me: 'They tell everybody that. Ask them how many of you they are texting tonight.', v: 'shot'}]},
    {id: 'family', q: 'My mom wants to know who looks out for me up there.', a: [{t: 'CALL HER', me: 'I do. Give me her number, I will call her tonight.', v: 'mom'}, {t: 'YOU ARE GROWN', me: 'You will be a grown man here. You will figure it out.', v: 'grown'}]}
  ];
  // Four things you could say. One he wants to hear is always in there; which one is up to you to know.
  function topics(p, week) {
    var r = rng(hash('talk:' + p.id + ':' + week)), all = Object.keys(PITCH), other = all.filter(function (k) { return p.prefs.indexOf(k) < 0; }), extra = Object.keys(OTHER), out = [p.prefs[week % 2], pick(other, r)], a = pick(extra, r), b; do { b = pick(extra, r); } while (b === a);
    out.push(a, b); return out.map(function (k) { return {id: k, t: (PITCH[k] || OTHER[k])[0], n: r()}; }).sort(function (x, y) { return x.n - y.n; });
  }
  // {gain, me, him}. f: how good your school really is at each thing (recruit-core factors, 0-1).
  function say(p, id, f, r) {
    var who = type(p), o = OTHER[id], q = PITCH[id], want, good;
    if (o) return {gain: id === 'check' ? (who === 'family' ? 2.5 : who === 'quiet' ? 2 : 1.5) : id === 'film' ? (who === 'grinder' ? 3.5 : who === 'hype' ? 0.5 : 1.5) : who === 'hype' ? 3.5 : who === 'family' ? 1 : -1, me: o[1], him: o[2][who]};
    want = p.prefs.indexOf(id) >= 0; good = f ? f[id] : 0.5;
    return good < 0.35 ? {gain: want ? -2.5 : -1, me: q[1], him: q[3]} : {gain: want ? (good >= 0.6 ? 4.5 : 2.5) : 0.8, me: q[1], him: want ? pick(q[2], r) : pick(['Cool.', 'Ok thats good to know.', 'I hear that from everybody tbh'], r)};
  }
  function question(p, r) { if (r() > 0.55) return null; return pick(ASK, r).id; }
  function asks(id) { return ASK.filter(function (q) { return q.id === id; })[0] || null; }
  // open: a real starting spot at his position. lie: he may find out next week.
  function answer(p, id, v, open) {
    var who = type(p);
    if (v === 'honest') return {gain: who === 'grinder' ? 3.5 : 1.8, him: who === 'grinder' ? 'Respect. Thats what I wanted to hear.' : 'Ok. I can work with that.'};
    if (v === 'sell') return {gain: 3.5, him: 'LETS GOOO', lie: !open};
    if (v === 'class') return {gain: who === 'hype' ? 1 : 2.2, him: 'Thats how you do it. Appreciate you not trashing them.'};
    if (v === 'shot') return who === 'hype' ? {gain: 3.5, him: 'LOL ok that was cold'} : {gain: -1.5, him: 'Hm. They never said nothing bad about you.'};
    if (v === 'mom') return {gain: who === 'family' ? 5 : 2.5, him: 'She talked about that call for an hour. She likes you.'};
    return {gain: who === 'family' ? -4 : who === 'grinder' ? 1 : -1.5, him: 'Ok...'};
  }
  var CAUGHT = 'My coach says you told two other guys they start day one too.';

  // Interest moves like the engine's own: slower near the top, less with a kid out of your league.
  function grow(cur, gain, reach, taperAt) { if (gain <= 0) return clamp(cur + gain, 0, 100); return Math.round(clamp(cur + gain * (reach == null ? 1 : reach) * clamp((100 - cur) / (100 - (taperAt || 80)), 0.08, 1), 0, 99) * 10) / 10; }

  // ---- What you see from the stands ------------------------------------------------------------------
  // [what happens, which rating it shows, if he does it, if he does not]
  var PLAYS = {
    QB: [['throw', 2, 'DROPPED IT IN A BUCKET', 'OVERTHREW HIM BY FIVE YARDS'], ['run', 0, 'PULLS IT DOWN AND HE IS GONE', 'NO BURST. RAN DOWN FROM BEHIND'], ['throw', 1, 'A LASER THROUGH TWO DEFENDERS', 'THE BALL DIED IN THE AIR'], ['throw', 3, 'FOURTH QUARTER. STILL ON THE MONEY', 'HIS LEGS ARE GONE LATE']],
    RB: [['run', 0, 'ONE CUT AND NOBODY CATCHES HIM', 'CAUGHT FROM BEHIND'], ['truck', 1, 'RAN RIGHT THROUGH HIS CHEST', 'THE FIRST MAN BROUGHT HIM DOWN'], ['catch', 2, 'SOFT HANDS OUT OF THE BACKFIELD', 'IT WENT RIGHT THROUGH HIS HANDS'], ['run', 3, 'CARRY 25 LOOKS LIKE CARRY 1', 'HE NEEDED A SERIES OFF']],
    WR: [['catch', 2, 'ONE HAND, OVER A DEFENDER', 'A DROP HE HAS TO MAKE'], ['run', 0, 'TAKES A SCREEN TO THE HOUSE', 'NO SEPARATION'], ['block', 1, 'A RECEIVER WHO LIKES TO BLOCK', 'HE GOT TOSSED ON THE EDGE'], ['catch', 3, 'STILL GETTING OPEN LATE', 'JOGGING HIS ROUTES BY THE FOURTH']],
    OL: [['block', 1, 'PANCAKE. THE KID IS STILL DOWN', 'BULLRUSHED INTO HIS OWN QB'], ['block', 2, 'PERFECT HANDS, PERFECT FEET', 'BEAT CLEAN INSIDE'], ['block', 0, 'OUT IN SPACE AND HE FINDS SOMEBODY', 'TOO SLOW TO GET THERE'], ['block', 3, 'STRONGER IN THE FOURTH', 'HANDS ON HIS HIPS LATE']],
    DL: [['sack', 1, 'THREW THE TACKLE AND GOT THE QB', 'STONEWALLED'], ['sack', 0, 'OFF THE EDGE IN A BLINK', 'A STEP LATE'], ['tackle', 2, 'READ IT AND BLEW IT UP', 'FELL FOR THE FAKE'], ['sack', 3, 'STILL COMING IN THE FOURTH', 'GASSED']],
    OLB: [['sack', 0, 'UNTOUCHED AROUND THE CORNER', 'NEVER GOT THERE'], ['tackle', 1, 'STOPPED HIM COLD', 'RAN OVER'], ['pick', 2, 'JUMPED THE ROUTE', 'LOST HIM IN COVERAGE'], ['tackle', 3, 'EVERYWHERE, ALL NIGHT', 'QUIET AFTER HALFTIME']],
    MLB: [['tackle', 1, 'THE WHOLE STADIUM FELT THAT ONE', 'RAN OVER IN THE HOLE'], ['tackle', 2, 'HE KNEW THE PLAY BEFORE THEY DID', 'WRONG GAP'], ['pick', 0, 'RAN WITH A RECEIVER AND TOOK IT', 'COULD NOT RUN WITH HIM'], ['tackle', 3, 'TACKLE NUMBER 15', 'ARM TACKLES LATE']],
    DB: [['pick', 2, 'BAITED THE THROW AND TOOK IT', 'BIT ON THE DOUBLE MOVE'], ['pick', 0, 'CLOSED TEN YARDS IN A BLINK', 'BEAT DEEP'], ['tackle', 1, 'COMES UP AND HITS PEOPLE', 'BOUNCED RIGHT OFF HIM'], ['tackle', 3, 'STILL FLYING AROUND LATE', 'CRAMPED UP']],
    K: [['kick', 1, 'GOOD FROM 48. PLENTY OF LEG', 'SHORT'], ['kick', 2, 'RIGHT DOWN THE MIDDLE', 'WIDE RIGHT'], ['kick', 0, 'QUICK FOOT, NO CHANCE TO BLOCK IT', 'ALMOST BLOCKED'], ['kick', 3, 'GAME ON THE LINE. GOOD', 'GAME ON THE LINE. NO GOOD']]
  };
  PLAYS.TE = PLAYS.WR; PLAYS.S = PLAYS.DB; PLAYS.P = PLAYS.K;
  function night(p, week) { var r = rng(hash('night:' + p.id + ':' + week)); return (PLAYS[p.pos] || PLAYS.RB).map(function (q) { var bar = p.bars[q[1]], ok = r() < clamp(0.22 + bar * 0.075, 0.1, 0.95); return {act: q[0], attr: q[1], ok: ok, say: ok ? q[2] : q[3]}; }); }
  var GROW = ['He is what he is. A good kid who shows up.', 'He gets better every month. I mean every month.', 'Best worker I have had in ten years. He is not close to done.', 'I have coached thirty years. I have never had one like this.'];
  // After the game. wave / family / coach.
  function visit(p, how) {
    var who = type(p), base = K.trip;
    if (how === 'family') return {gain: base + (who === 'family' ? 6 : who === 'quiet' ? 2.5 : 1.5), say: who === 'family' ? 'His mom hugged you. His little brother wants your hat.' : 'You sat with his family for the fourth quarter. They liked that.'};
    if (how === 'coach') return {gain: base, dev: true, say: '"' + GROW[p.dev || 0] + '"'};
    return {gain: base + (who === 'hype' ? 4 : 1), say: who === 'hype' ? 'He saw you, pointed at you, and posted it before he got to the locker room.' : 'He looked up, saw you, and nodded.'};
  }
  var api = {K: K, TYPES: TYPES, ATTR: ATTR, PITCH: PITCH, OTHER: OTHER, ASK: ASK, PLAYS: PLAYS, CAUGHT: CAUGHT, hash: hash, rng: rng, type: type, first: first, last: last, school: school, foe: foe, game: game, topics: topics, say: say, question: question, asks: asks, answer: answer, grow: grow, night: night, visit: visit};
  root.RL27ScoutCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
