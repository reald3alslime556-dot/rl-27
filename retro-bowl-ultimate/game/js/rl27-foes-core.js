/*
 * RL 27 rivals you earn: who wins a one on one, who gets mad about it, what
 * they say online and the record you keep. Plain code, no game objects
 * (tests/rl27-foes.test.cjs). rl27-foes.js reads the games and draws the pages.
 *
 * b = journey.foes27: {men: [man], rec: {hs|college|pro: {w, l, e}}, log: [], last}
 * man = {n, pos, team, uid, lvl, w, l, e, heat 0-100, on (a rival), log: [{v, c, at}], call, off}
 * A receiving line is always the receiver's: {t, r, y, td, pb, int}, whoever you are.
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(l, x) { return l[Math.min(l.length - 1, Math.floor(x * l.length))]; }
  // Who you fight for the same yard: receivers and corners first of all.
  var FACE = {WR: 'DB', TE: 'DB', DB: 'WR', S: 'WR', QB: 'DB', RB: 'LB', OL: 'DL', DL: 'OL', EDGE: 'OL', LB: 'RB'};
  var KIN = {DB: ['DB', 'CB'], WR: ['WR'], LB: ['LB', 'OLB', 'MLB'], DL: ['DL'], OL: ['OL'], RB: ['RB'], S: ['S', 'FS', 'SS']};
  function side(pos) { return pos === 'WR' || pos === 'TE' ? 'catch' : pos === 'DB' || pos === 'S' ? 'cover' : 'game'; }
  function duel(pos) { return side(pos) !== 'game'; }

  // ---- Who won ----------------------------------------------------------------------------------
  function points(l) { return num(l.y) * 0.1 + num(l.r) * 0.6 + num(l.td) * 5 - num(l.int) * 4 - num(l.pb) - Math.max(0, num(l.t) - num(l.r)) * 0.4; }
  function edge(l) { return points(l) - (num(l.t) * 0.75 + 1.5); } // above 0 is the receiver's day
  function verdict(pos, l, grade) { // 'won', 'lost', 'even' or 'quiet', from your side
    var s = side(pos), e; if (s === 'game') { grade = num(grade, 8); return grade >= 10.5 ? 'won' : grade <= 6.5 ? 'lost' : 'even'; }
    if (!l || num(l.t) < 2 && !num(l.td) && !num(l.int)) return 'quiet'; e = edge(l) * (s === 'catch' ? 1 : -1); return e >= 1.5 ? 'won' : e <= -1.5 ? 'lost' : 'even';
  }
  function big(pos, l, grade) { var s = side(pos); return s === 'game' ? num(grade, 8) >= 13 || num(grade, 8) <= 4 : !!l && Math.abs(edge(l)) >= 7; }
  function card(l) { return (num(l.r) ? num(l.r) + ' REC, ' + num(l.y) + ' YDS' : num(l.t) ? '0 FOR ' + num(l.t) : 'NO TARGETS') + (l.td ? ', ' + l.td + ' TD' : '') + (l.pb ? ', ' + l.pb + ' PBU' : '') + (l.int ? ', ' + l.int + ' INT' : ''); }

  // ---- The book --------------------------------------------------------------------------------------
  function book(j) { return j.foes27 || (j.foes27 = {men: [], rec: {}, log: []}); }
  function find(b, n) { return b.men.filter(function (m) { return m.n === n; })[0] || null; }
  function meet(b, q) { // {n, pos, team, uid, lvl}
    var m = find(b, q.n); if (!m) { m = {n: q.n, pos: q.pos, w: 0, l: 0, e: 0, heat: 0, on: 0, log: []}; b.men.push(m); } ['team', 'uid', 'lvl', 'skin'].forEach(function (k) { if (q[k] != null) m[k] = k === 'team' ? String(q[k]).toUpperCase() : q[k]; });
    if (b.men.length > 40) { var out = b.men.filter(function (x) { return x !== m && !x.on; })[0] || b.men.filter(function (x) { return x !== m; }).sort(function (x, y) { return x.heat - y.heat; })[0]; b.men.splice(b.men.indexOf(out), 1); } return m;
  }
  // One game against one man. x is a dice roll. Returns {v, fresh (a new rival), said: 'down'|'talk'|'respect'|''}.
  function play(b, q, o, x) {
    var m = meet(b, q), v = o.v, rec = b.rec[q.lvl] || (b.rec[q.lvl] = {w: 0, l: 0, e: 0}), was = m.on, said = ''; if (v === 'quiet') { m.call = 0; return {m: m, v: v, said: ''}; }
    var k = v === 'won' ? 'w' : v === 'lost' ? 'l' : 'e'; m[k]++; rec[k]++; m.log.unshift({v: v, c: o.card || '', at: o.at || ''}); m.log = m.log.slice(0, 6); b.log.unshift({n: m.n, pos: m.pos, team: String(q.team || '').toUpperCase(), v: v, c: o.card || '', at: o.at || '', lvl: q.lvl}); b.log = b.log.slice(0, 60);
    m.heat = clamp(m.heat + (v === 'even' ? 6 : o.big ? 26 : 14) + (m.call ? 14 : 0), 0, 100);
    // A big day, or a man you already have history with, always gets a post.
    var talk = v !== 'even' && (was || m.call || o.big || x < (o.duel ? 0.45 : 0.25)); if (talk) { said = v === 'won' ? 'down' : 'talk'; if (o.big || m.call || m.w + m.l + m.e > 1) m.on = 1; } else if (v === 'even' && (was || m.call)) said = 'respect';
    var called = m.call; m.call = 0; m.off = 0; return {m: m, v: v, said: said, fresh: !was && !!m.on, called: called};
  }
  function cool(b) { b.men.forEach(function (m) { if (!m.call) m.heat = Math.max(0, m.heat - 2); if (m.on && m.heat <= 4) m.on = 0; }); }
  // What your answer does to it.
  function answer(m, tone) { var d = {clap: 14, promise: 10, sure: 4, joke: 3, calm: -12, credit: -10, thanks: -8}[tone] || 0; m.heat = clamp(m.heat + d, 0, 100); if (m.heat >= 15) m.on = 1; return d; }
  function mood(h) { return h >= 80 ? 'WAR' : h >= 55 ? 'BAD BLOOD' : h >= 30 ? 'HEATED' : h >= 12 ? 'TENSE' : 'QUIET'; }
  function rivals(b) { return b.men.filter(function (m) { return m.on && !m.off; }).sort(function (a, c) { return c.heat - a.heat; }); }
  function total(b) { return Object.keys(b.rec).reduce(function (t, k) { t.w += b.rec[k].w; t.l += b.rec[k].l; t.e += b.rec[k].e; return t; }, {w: 0, l: 0, e: 0}); }
  function line(r) { return num(r.w) + '-' + num(r.l) + (r.e ? '-' + r.e : ''); }
  // The numbers for a week nobody watched. stars 1-5 each.
  function sim(mine, his, pos, rnd) { // pos is yours; the line is the receiver's
    var rec = side(pos) === 'catch' ? mine : his, cov = side(pos) === 'catch' ? his : mine, k = clamp(0.56 + (rec - cov) * 0.07, 0.3, 0.8), t = 3 + Math.floor(rnd() * 6), l = {t: t, r: 0, y: 0, td: 0, pb: 0, int: 0};
    for (var i = 0; i < t; i++) { if (rnd() < k) { l.r++; l.y += 6 + Math.floor(rnd() * rnd() * 34); if (rnd() < 0.11 + (rec - cov) * 0.02) l.td++; } else if (rnd() < 0.3) l.pb++; else if (rnd() < 0.08) l.int++; } return l;
  }

  // ---- What they say. {M} you  {H} him  {T} the line  {S} your record against him  {O} his team
  var SAY = {
    down: {
      catch: ['{M} got one good look all night because my safety fell down. Relax.', 'Y\'all posting {M} like that was me on him every snap. Watch the film. ALL of it.', '{T}? Half of that was zone. {M} did not beat ME.', 'Refs let {M} push off five times. Five. But go ahead, crown him.', 'My ankle was bad. {M} knows it. See you next time.', '{M} is a system receiver. I said what I said.'],
      cover: ['{M} grabbed me on every route. If that is lockdown then holding is legal now.', 'We did not throw my way. That is not {M}, that is the play call.', 'My quarterback was running for his life. {M} did nothing but stand there.', '{M} had help over the top ALL night. Put him on an island and see what happens.', 'Quiet game. It happens. Do not let {M} tell you he did that.'],
      game: ['{M} had a nice day. I had the flu. Let us not get carried away.', 'Give {M} his flowers I guess. Everybody eats against a bad game plan.', 'That was the scheme, not {M}. Run it back.']
    },
    talk: {
      catch: ['{T}. That is what they call WR1? OVERRATED.', '{M} spent the whole night looking at my back. Somebody check the milk carton.', 'Heard {M} was HIM. Must have been somebody else out there.', 'I told {M} at the coin toss it was going to be a long night. I do not lie.', 'Put {M} on the injury report. Feelings. Questionable to return.'],
      cover: ['{T} on {M}. They told me he was a lockdown corner. LOCKDOWN. lol', 'Dear {M}, thank you for the career day. Sincerely, me.', '{M} is overrated and tonight the whole world saw it.', 'I was so open I had time to wave at my mom. Tell {M} I said hi.', 'Every time {M} lined up across from me I started smiling.'],
      game: ['{M}? Never heard of him. And after tonight nobody will.', 'All that hype about {M}. OVERRATED. Next.', 'I looked for {M} all night. He looked for the bench.']
    },
    // A player from real life never has words put in his mouth: his fan pages do the talking.
    fandown: {
      catch: ['Before you crown {M}: {H} had no safety help on ANY of those. Watch the film.', '{T}? Half of that was zone. {M} did not beat {H} one time in man.', 'Refs let {M} push off five times and you call that winning? {H} is still better.'],
      cover: ['They did not even throw to {H}. That is the play call, not {M}.', '{M} had help over the top ALL night. Put him on {H} alone and see.', '{H} had one quiet game. ONE. {M} fans are doing a parade.'],
      game: ['{M} had a nice day. {H} still has the better career. Next question.', 'Everybody eats against that game plan. {M} is not better than {H}.']
    },
    fantalk: {
      catch: ['{T}. That is what they call WR1? {M} is OVERRATED and {H} proved it.', '{M} spent the whole night looking at the back of {H}\'s jersey.', '{H} put {M} in his pocket and went home. Good night.'],
      cover: ['{T} on {M}. They told us he was a lockdown corner. LOCKDOWN. lol', '{H} was so open he could have mailed it to himself. {M} is overrated.', '{M} should have to pay {H} rent after that one.'],
      game: ['All that hype about {M}. {H} made him look regular. OVERRATED.', '{H} > {M}. It is not a debate any more.']
    },
    fancall: ['You called out {H}, {M}? Bold. We saved the post.', '{M} wants {H}? Somebody hide his phone before it gets worse.'],
    respect: ['Say what you want, {M} is a dog. We are not done though.', 'Went to war with {M} tonight. {S}. Settle it next time.', 'Me and {M} going to be doing this for ten years.'],
    call: ['{M} said my name on the internet. Cute. Bring a helmet.', 'You called out the wrong one, {M}. Clear your schedule.', '{M} wants the smoke? I AM the smoke.', 'Screenshot saved, {M}. It is going on my locker.'],
    squash: ['Respect, {M}. Game is game. See you out there.', 'All love, {M}. Until kickoff.'],
    hype: ['{M} VS {H}. Clear your schedule. This is the whole game.', 'Every camera in the building will be on {M} and {H}. {S} so far.', 'I do not care who wins the game. I care who wins {M} against {H}.', 'They have been going at it online all week. Now {M} and {H} have to do it in pads.'],
    take: ['{H} is going to put {M} in a blender. Screenshot this.', '{M} owns {H}. {S}. It is not close and it never was.', 'Whoever loses {M} vs {H} has to delete the app.', 'Coach should put {M} on {H} every single snap. No help. Let them fight.'],
    won: ['{M} just ended the {H} debate. {T}. {S}.', 'WELLNESS CHECK ON {H}. {M} DID THAT ON NATIONAL TV.', '{H} had a lot to say on Tuesday. Very quiet tonight. {M}: {T}.'],
    lost: ['{H} talked all week and backed up every word. {M}: {T}.', 'We need to have a conversation about {M} and {H}. {S}.', '{M} is going to be hearing about {H} until they play again.']
  };
  function say(kind, o, x) { var l = SAY[kind]; if (!Array.isArray(l)) l = l[side(o.pos)]; return pick(l, x).replace(/\{M\}/g, o.me).replace(/\{H\}/g, last(o.him)).replace(/\{T\}/g, o.t || 'That').replace(/\{S\}/g, o.s || '0-0').replace(/\{O\}/g, o.team || 'them'); }
  function last(n) { var p = String(n).split(' '); if (p.length > 2 && /^[A-Z]\.$/.test(p[1])) p.splice(1, 1); return p.length > 1 ? p.slice(1).join(' ') : n; }
  function fans(n) { return '@' + last(n).toLowerCase().replace(/[^a-z]/g, '') + '_nation'; }
  function handle(n) { var p = String(n).toLowerCase().replace(/[^a-z ]/g, '').split(' '); return '@' + (p[0] || 'x').charAt(0) + (p.slice(1).join('') || p[0]) + '_' + (String(n).length % 9 + 1); }
  // A man for a school whose roster is not kept (high school). The same man every time you play them.
  var FIRST = 'Tyrell Kobe Amari Jaden Devin Zaire Malachi Bryson Quan Jamir Terrence Donte Kyree Rashad Elijah Cortez Javon Micah Tavion Darius Nasir Khalil Roman Ezekiel'.split(' '), LAST = 'Bishop Tolliver Strickland Pryor Hightower Blackmon Sampson Kendrick Ruffin Vaughn Mosley Cobb Ivory Beckett Langston Rawls Sutton Pettway Colbert Drummond Faison Gentry Hollis Ashford'.split(' ');
  function hash(s) { var n = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) n = Math.imul(n ^ s.charCodeAt(i), 16777619); n ^= n >>> 15; n = Math.imul(n, 2246822507); return (n ^ n >>> 13) >>> 0; }
  function local(school, pos, i) { var h = hash(school + pos + (i || 0)); return {n: FIRST[h % 24] + ' ' + LAST[(h >>> 7) % 24], pos: pos, ovr: 66 + (h >>> 12) % 28, skin: (h >>> 17) % 3, team: school, lvl: 'hs'}; }
  var api = {FACE: FACE, KIN: KIN, side: side, duel: duel, points: points, edge: edge, verdict: verdict, big: big, card: card, book: book, find: find, meet: meet, play: play, cool: cool, answer: answer, mood: mood, rivals: rivals, total: total, line: line, sim: sim, say: say, SAY: SAY, last: last, handle: handle, fans: fans, local: local, hash: hash, num: num};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27FoesCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
