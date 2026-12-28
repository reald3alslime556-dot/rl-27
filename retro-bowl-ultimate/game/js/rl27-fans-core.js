/*
 * RL 27 social media: who reacts to your games, what they say and what your
 * answer does. Plain rules and words, no game objects (tests/rl27-fans.test.cjs).
 *
 *   react(c, rnd)            posts about the game you just had
 *   options(post, c)         the answers you can give (4 at most)
 *   reply(d, post, tone, c)  your answer, theirs, and what it did
 *   questions(c)             three press conference questions
 *   answer(d, q, tone, c)    one press answer
 *   publish / headline       your own posts and the story after the press room
 *
 * c = {level: 'hs'|'college'|'pro', first, last, school, opp, coach, win (true,
 *      false or null), us, them, grade (0-18), line, pos, rank, was, round,
 *      champion, out, made, missed, rival, next, natRank, stars, week, fans, rep}
 * Words: {L} last name {F} first name {S} your school {O} opponent {C} score
 *        {T} your stat line {K} team rank {N} next opponent {P} position
 *        {H} coach {R} playoff round. To add a line, add it to a list.
 *
 * Reputation is 0-100 (starts at 50). Good answers build it slowly, one bad
 * one can cost a week of work. Trash talk wins followers and costs reputation.
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function pick(list, rnd) { return list[Math.floor(rnd() * list.length) % list.length]; }
  var MAX = 36, GREAT = 12, GOOD = 8.5, POOR = 5;

  function tier(rep) { return rep >= 85 ? 'BELOVED' : rep >= 68 ? 'RESPECTED' : rep >= 45 ? 'LIKED' : rep >= 28 ? 'DIVISIVE' : 'VILLAIN'; }
  function play(c) { return c.grade >= GREAT ? 'great' : c.grade >= GOOD ? 'good' : c.grade < POOR ? 'poor' : 'ok'; }
  function fill(text, c) {
    var v = {L: c.last, F: c.first, S: c.school, O: c.opp || 'them', C: c.win == null ? '' : Math.max(c.us, c.them) + '-' + Math.min(c.us, c.them), T: c.line, K: c.rank, N: c.next || 'whoever is next', P: c.pos, H: c.coach || 'Coach', R: String(c.round || '').toLowerCase()};
    return String(text).replace(/\{([A-Z])\}/g, function (all, k) { return v[k] == null ? '' : String(v[k]); });
  }
  function handle(s, n) { return String(s || '').replace(/[^A-Za-z0-9]/g, '').slice(0, n || 12); }

  // ---- People ---------------------------------------------------------------------------
  // kind decides which answers you get and how they take them.
  var WRITERS = {
    hs: [['Dana Whitlock', 'Prep Sports Weekly'], ['Marcus Bell', 'Friday Night Report'], ['Tori Alvarez', 'County Sports Desk']],
    college: [['Greg Hanley', 'Campus Sports Wire'], ['Simone Okafor', 'Saturday Ledger'], ['Pete Rourke', 'The Beat']],
    pro: [['Lena Marsh', 'Sunday Wire'], ['Cal Dorsey', 'Pro Football Desk'], ['Renee Ito', 'The Beat']]
  };
  var HOT = {hs: ['Rick Vance', 'Hot Mic Preps'], college: ['Rick Vance', 'Hot Mic Radio'], pro: ['Rick Vance', 'Hot Mic Radio']};
  var FANS = ['@touchdown_tina', '@BleacherDad72', '@mikeyfromsection8', '@go4it_on4th', '@popcorn_pete', '@endzone_ella', '@coach_couch', '@nachos_n_stats', '@blitz_betty', '@fourth_n_long', '@TheRealUncleRay', '@halftime_hank'];
  var KIDS = ['@jaylen_age10', '@futureQB_eli', '@lil_no_7', '@coachs_kid_mia'];
  var TROLLS = ['@ratio_king', '@NotImpressed44', '@boxscore_bully', '@ur_overrated'];

  // ---- What they say ------------------------------------------------------------------------
  var SAY = {
    writer: {
      winGreat: ['{L} was the best player on the field tonight. {T}. {S} beats {O} {C}.', 'Final: {S} {C} over {O}. {L} finished with {T} and it felt like more.', 'Wrote this lede three times. None of them do {L} justice. {T} in a {C} win.'],
      win: ['{S} gets past {O}, {C}. {L}: {T}. Not pretty, still counts.', 'A {C} win for {S}. {L} did his part with {T}.', '{S} handles {O} {C}. Asked around the locker room and {L} came up a lot.'],
      winPoor: ['{S} won {C}, but {L} had a night to forget: {T}. The team picked him up.', 'A win is a win. {L} ({T}) will want a better one next week.'],
      loss: ['{O} takes it, {C}. {L} finished with {T}. Quiet bus ride tonight.', '{S} comes up short against {O}, {C}. {L}: {T}.'],
      lossGreat: ['{L} did everything he could. {T}. {O} still wins {C}.', 'Nobody will blame {L} for this one: {T} in a {C} loss.'],
      lossPoor: ['Rough night for {S} and rougher for {L}: {T}. {O} wins {C}.', '{O} had a plan for {L} and it worked. {T}. Final {C}.'],
      none: ['{L} this week: {T}. Your thoughts?']
    },
    hot: {
      great: ['I said {L} was overrated in August. I am not deleting it. But I am muting it.', 'Everybody is drooling over {L}. Call me when he does it against somebody good.'],
      good: ['{L} is solid. SOLID. That is not the same as special and I am tired of pretending.', 'Is {L} the reason {S} wins, or just along for the ride? Phones are open.'],
      ok: ['{T}. That is what the hype is about? THAT?', 'I have watched {L} three times. I have been impressed zero times.'],
      poor: ['Bench him. I said it. {T} is not going to get it done at {S}.', 'Somebody check on {L}. He left his game at home. Again.']
    },
    fan: {
      great: ['{L} IS HIM. I REPEAT. {L} IS HIM.', 'I have lost my voice and I regret nothing. {L}!!!', 'My dad has not hugged me since 2019. He hugged me tonight. Thank you {L}.', 'naming my dog {L}. she is a girl. does not matter.'],
      good: ['{L} just keeps showing up. Love watching this kid.', 'Good stuff from {L} tonight. That is my guy.', 'You can tell {L} actually studies film. Rare.'],
      ok: ['We need more from {L}. We know it is in there.', 'Not {L}\'s best but we move.'],
      poor: ['I am begging {L} to look at the film. BEGGING.', 'I drove two hours for that? {L} owes me gas money.', 'Love {L} but that was hard to watch.']
    },
    crowd: {
      win: ['THE WHOLE TOWN IS UP. {S} {C}. NOBODY IS SLEEPING.', 'Student section is undefeated. So is the hot dog guy. {S} WINS.', '{O} fans left in the third. We waved.'],
      loss: ['Still love this team. Still mad. Both things are true.', 'That one hurts. See everybody next week. We do not quit on {S}.', 'We are not mad at the players. We are mad at the scoreboard.']
    },
    kid: {
      great: ['Mr. {L} I wore your number for picture day. Can you say hi?', 'my mom said I can stay up late if {L} plays. he is my favorite'],
      ok: ['{L} do you ever get nervous? I have my first game Saturday']
    },
    troll: {
      win: ['{L} got lucky. {O} had three guys out. enjoy it', 'congrats on beating nobody {L}'],
      loss: ['hey {L} the scoreboard says hi. {C}', '{S} is mid and {L} is the reason. sorry not sorry', 'imagine being {L} right now. could not be me'],
      none: ['{L} is washed and it is not close']
    },
    poll: {
      up: ['NATIONAL RANKINGS: {S} jumps to #{K} in the country. People are starting to notice.', 'New rankings are out. {S} is up to #{K}. Too high? Too low?'],
      down: ['NATIONAL RANKINGS: {S} slides to #{K} after this week.', 'New rankings: {S} falls to #{K}. Fair?']
    },
    scout: {
      great: ['{L} ({P}) is moving up our board after this week. College coaches are calling.', 'Film does not lie. {L} belongs with the best {P}s in his class.'],
      poor: ['Some concern about {L} after this week. One game is one game, but coaches saw it.']
    },
    round: {
      made: ['{S} is in the playoffs. {L}, how far can this team go?'],
      win: ['{S} survives the {R}. {L} and company are still dancing.', 'One step closer. {S} wins the {R}, {C}.'],
      out: ['It ends in the {R} for {S}. {L}, what do you say to the seniors?'],
      champion: ['STATE CHAMPIONS. {S} wins it all, {C}. {L}, what does this one mean?', 'They are going to talk about this {S} team for thirty years. STATE CHAMPIONS.']
    },
    promise: {
      kept: ['He called it. {L} guaranteed the win and got it. {C}. Legend stuff.'],
      broke: ['About that guarantee, {L}. {O} {C}. Care to comment?']
    }
  };

  // ---- What you can say ------------------------------------------------------------------------
  // rep, team, coach, joy, stress are points; fans is in shares of about 4% of your followers.
  // flop: chance it goes wrong, and what happens then.
  var TONES = {
    credit: {label: 'CREDIT THE TEAM', risk: 0, rep: 3, team: 3, fans: 0.6, say: ['All love to my line and my teammates. They do the hard part.', 'Eleven guys did that. I just got the headline.', 'Coach called a great game. We just played it.'],
      back: ['That is how you build a locker room.', 'Classy answer. The linemen are going to frame that.', 'His mama raised him right.']},
    own: {label: 'OWN IT', risk: 0, rep: 4, team: 2, stress: -2, fans: 0.4, say: ['That one is on me. I will be better.', 'No excuses. Back to work Monday at 6.', 'I let my guys down tonight. It will not happen twice.'],
      back: ['Respect. Not many guys say that out loud.', 'That is a captain right there.', 'Okay. NOW I believe in him again.']},
    thanks: {label: 'SAY THANKS', risk: 0, rep: 2, joy: 3, fans: 1, say: ['Appreciate you for real. See you at the next one.', 'This made my day. Thank you for riding with us.', 'You all are the reason it is loud in there. Thank you.'],
      back: ['HE ANSWERED ME. I AM NOT OKAY.', 'Screenshotted. Printed. On the fridge.', 'Best fans, best player. Period.']},
    dream: {label: 'MAKE HIS DAY', risk: 0, rep: 5, joy: 5, fans: 1.4, say: ['Hi! Everybody gets nervous. Have fun and hit somebody.', 'You wear that number better than me. Come find me after the game, I have gloves for you.'],
      back: ['HE SAID HI!!! MOM!!! MOM!!!', 'He has shown every single person at the grocery store. Thank you.']},
    sure: {label: 'STAY CONFIDENT', risk: 0.25, rep: 1, belief: 4, fans: 1.6, say: ['I know what I can do. Keep watching.', 'I was built for this. More coming.', 'We are the best team on that field every week.'],
      back: ['I would run through a wall for this guy.', 'Talk that talk!', 'Confidence looks good on him.'],
      flop: {rep: -4, fans: -0.6, stress: 3, back: ['Easy, champ. Check the stat sheet.', 'Lot of talk. Not a lot of tape.']}},
    joke: {label: 'MAKE A JOKE', risk: 0.3, rep: 2, joy: 4, fans: 2, say: ['My grandma has notes too. Hers are meaner.', 'I would answer but I am still picking turf out of my helmet.', 'Please direct all complaints to our mascot.'],
      back: ['I just laughed out loud on the bus.', 'Okay he is funny AND good? Unfair.', 'Somebody give him a podcast.'],
      flop: {rep: -3, fans: -0.5, stress: 2, back: ['Not the night for jokes, man.', 'Read the room.']}},
    clap: {label: 'CLAP BACK', risk: 0.4, rep: -4, fans: 3, belief: 3, coach: -2, say: ['Funny, I did not see you out there.', 'You have 11 followers and one is your mom.', 'Say it at the 50 yard line.'],
      back: ['HE COOKED HIM. Delete the account.', 'I did not know he had that in him. I love it.', 'Popcorn. Get the popcorn.'],
      flop: {rep: -9, fans: -1, coach: -4, stress: 6, back: ['A star player arguing with strangers online. Not a good look.', 'This is already on three sports shows. Yikes.']}},
    blame: {label: 'BLAME THE OTHERS', risk: 0.55, rep: -5, team: -7, fans: 0.3, stress: -3, say: ['I cannot throw it, catch it and block for it.', 'Watch the film and tell me who missed the assignment.', 'Ask the play caller about that one.'],
      back: ['He is not wrong, but wow.', 'Honest, I guess. That locker room will be quiet tomorrow.'],
      flop: {rep: -10, team: -10, coach: -6, fans: -1.2, stress: 5, back: ['Throwing teammates under the bus. That tells me everything.', 'His own linemen just unfollowed him.']}},
    promise: {label: 'GUARANTEE A WIN', risk: 0, rep: 0, belief: 5, stress: 4, fans: 2.4, promise: true, say: ['We beat {N} next week. Write it down.', 'Put it on the billboard: we are not losing to {N}.'],
      back: ['HE GUARANTEED IT. Screenshots taken.', '{N} is printing that out for their locker room right now.', 'He better be right about this one.']},
    calm: {label: 'KEEP IT SHORT', risk: 0, rep: 1, fans: 0.1, say: ['Got to keep working. On to the next one.', 'We will look at the film. That is all I have.'],
      back: ['Coach speak. Fair enough.', 'He is saving it for the field.']},
    thankReporter: {label: 'THANK THE REPORTER', risk: 0, rep: 3, fans: 0.3, say: ['Appreciate you covering us. You have been fair to this team.'], back: ['Good interview. Good kid. I will be back.']}
  };
  // Which answers fit which post. Bad nights open up owning it and blaming.
  function options(post, c) {
    var bad = play(c) === 'poor' || c.win === false;
    var list = {
      writer: bad ? ['own', 'credit', 'joke', 'blame'] : ['credit', 'sure', 'joke', 'promise'],
      hot: ['clap', 'joke', 'sure', bad ? 'own' : 'calm'],
      fan: post.mood === 'poor' ? ['own', 'joke', 'clap', 'thanks'] : ['thanks', 'credit', 'joke', 'sure'],
      crowd: bad ? ['thanks', 'own', 'promise', 'calm'] : ['thanks', 'credit', 'promise', 'joke'],
      kid: ['dream', 'thanks', 'joke'],
      troll: ['clap', 'joke', 'calm', 'promise'],
      poll: post.mood === 'down' ? ['own', 'sure', 'promise', 'calm'] : ['credit', 'sure', 'promise', 'calm'],
      scout: post.mood === 'poor' ? ['own', 'sure', 'blame', 'calm'] : ['credit', 'sure', 'thanks', 'joke'],
      round: post.mood === 'out' ? ['thanks', 'own', 'credit', 'blame'] : post.mood === 'champion' ? ['credit', 'thanks', 'sure', 'joke'] : ['credit', 'promise', 'sure', 'calm'],
      promise: post.mood === 'broke' ? ['own', 'joke', 'blame', 'clap'] : ['sure', 'credit', 'thanks', 'promise'],
      nfl: ['thanks', 'credit', 'sure', 'joke'], page: ['thanks', 'credit', 'clap', 'joke'],
      press: post.tones
    }[post.kind] || ['thanks', 'credit', 'joke', 'calm'];
    return list.filter(function (t) { return t !== 'promise' || c.next; }).map(function (t) { return {id: t, label: TONES[t].label, risky: TONES[t].risk > 0 || t === 'promise' || t === 'clap'}; });
  }

  // ---- After a game --------------------------------------------------------------------------------
  function react(c, d, rnd) {
    var out = [], p = play(c), lv = c.level, used = {};
    function add(kind, mood, who, tag, extra) {
      var list = SAY[kind][mood]; if (!list) return;
      out.push(Object.assign({id: (d.n = (d.n || 0) + 1), kind: kind, mood: mood, who: who, tag: tag || '', text: fill(pick(list, rnd), c), w: c.week}, extra));
    }
    function one(list) { var left = list.filter(function (v) { return !used[v]; }), v = pick(left.length ? left : list, rnd); used[v] = 1; return v; }
    var w = pick(WRITERS[lv], rnd), hot = HOT[lv];
    if (d.vow && c.win != null) { add('promise', c.win ? 'kept' : 'broke', w[0], w[1], {check: 1}); }
    if (c.round && c.champion) add('round', 'champion', w[0], w[1], {check: 1});
    else if (c.round && c.out) add('round', 'out', w[0], w[1], {check: 1});
    else if (c.round && c.win) add('round', 'win', w[0], w[1], {check: 1});
    else if (c.made) add('round', 'made', w[0], w[1], {check: 1});
    if (!out.some(function (q) { return q.kind === 'round'; })) add('writer', c.win == null ? 'none' : c.win ? (p === 'great' ? 'winGreat' : p === 'poor' ? 'winPoor' : 'win') : p === 'great' ? 'lossGreat' : p === 'poor' ? 'lossPoor' : 'loss', w[0], w[1], {check: 1});
    add('fan', p, one(FANS));
    if (c.win != null && (rnd() < 0.7 || c.champion)) add('crowd', c.win ? 'win' : 'loss', '@' + handle(c.school) + '_section', 'STUDENT SECTION');
    var troll = p === 'poor' || c.win === false ? 0.8 : 0.35;
    if (rnd() < troll) { if (c.opp && rnd() < 0.5 && c.win != null) add('troll', c.win ? 'win' : 'loss', '@' + handle(c.opp) + '_4life', 'RIVAL FAN'); else add('troll', c.win == null ? 'none' : c.win ? 'win' : 'loss', one(TROLLS)); }
    if (rnd() < (p === 'ok' ? 0.35 : 0.55)) add('hot', p, hot[0], hot[1], {check: 1});
    if (p === 'great' ? rnd() < 0.6 : rnd() < 0.15) add('kid', p === 'great' ? 'great' : 'ok', one(KIDS));
    if (c.rank && c.was && c.rank !== c.was && c.rank <= 300) add('poll', c.rank < c.was ? 'up' : 'down', 'National 300', 'RANKINGS', {check: 1});
    if (lv === 'hs' && (p === 'great' || p === 'poor') && rnd() < 0.6) add('scout', p, 'Next Level Scouting', 'RECRUITING', {check: 1});
    out.forEach(function (q) { q.likes = Math.round((20 + num(c.fans, 100) * (0.03 + rnd() * 0.12)) * (q.check ? 1.5 : 1)); });
    return out;
  }
  // What the game itself does, before you say a word.
  function after(c, d) {
    var p = play(c), e = {fans: p === 'great' ? 2.4 : p === 'good' ? 1.2 : p === 'poor' ? -0.6 : 0.4, rep: p === 'great' ? 1 : p === 'poor' ? -1 : 0, belief: p === 'great' ? 6 : p === 'poor' ? -5 : 1, joy: c.win ? 4 : c.win === false ? -4 : 0, team: 0};
    if (c.win) e.fans += 0.8; if (c.champion) { e.fans += 6; e.rep += 6; e.joy += 10; } else if (c.round && c.win) e.fans += 1.2;
    if (d.vow && c.win != null) { if (c.win) { e.fans += 3; e.rep += 5; } else { e.fans -= 2; e.rep -= 7; e.stress = 6; } }
    return e;
  }
  function shares(n, fans) { return Math.round(n * Math.max(25, num(fans, 100) * 0.04)); }

  // ---- Answers ----------------------------------------------------------------------------------------
  function deliver(tone, c, rnd, sure) {
    var t = TONES[tone], p = play(c), risk = t.risk;
    // Big talk after a big night lands. After a bad one it does not. People forgive somebody they like.
    if (risk) risk = clamp(risk + (p === 'great' ? -0.18 : p === 'poor' ? 0.25 : c.win === false ? 0.1 : 0) - (num(c.rep, 50) - 50) / 250, 0.05, 0.9);
    var bad = !sure && rnd() < risk && t.flop, e = {};
    ['rep', 'team', 'coach', 'joy', 'stress', 'belief', 'fans'].forEach(function (k) { var v = bad ? num(bad === true ? 0 : t.flop[k], 0) : num(t[k], 0); if (v) e[k] = v; });
    // Owning a loss counts for more than owning a win.
    if (tone === 'own' && p !== 'poor' && c.win !== false) e.rep = 1;
    if (tone === 'credit' && p === 'great' && c.win) e.fans = 1.2;
    return {me: fill(pick(t.say, rnd), c), back: fill(pick(bad ? t.flop.back : t.back, rnd), c), effect: e, flop: !!bad};
  }
  function reply(d, post, tone, c, rnd) {
    if (!post || post.r || !TONES[tone] || !options(post, c).some(function (o) { return o.id === tone; })) return null;
    var out = deliver(tone, c, rnd);
    out.effect.fans = shares(num(out.effect.fans, 0), c.fans);
    post.r = {me: out.me, back: out.back, fans: out.effect.fans, rep: num(out.effect.rep, 0), team: num(out.effect.team, 0), flop: out.flop ? 1 : 0}; post.seen = 1;
    if (TONES[tone].promise) d.vow = {opp: c.next, week: c.week};
    d.said = (d.said || []).concat(tone).slice(-12);
    return out;
  }

  // ---- The press room -------------------------------------------------------------------------------------
  var ASK = {
    great: ['{T}. Where does tonight rank for you?', 'What did you see out there that {O} did not?'],
    good: ['Solid night. What still needs work?'],
    ok: ['You looked a step off at times. Anything bothering you?'],
    poor: ['{T}. What happened out there?', 'Some people are asking if you should still be starting. What do you tell them?'],
    win: ['{S} wins {C}. When did you know you had them?', 'What is the mood in that locker room?'],
    loss: ['How do you bounce back from {C}?', 'Did {O} just want it more?'],
    next: ['{N} is up next. What are you expecting?', 'What is your message to {N}?'],
    hs: ['Every college in the country is calling. Is it a distraction?', 'Your ranking keeps getting talked about. Do you look at it?'],
    college: ['The NIL money, the cameras. Has it changed you?'], pro: ['Fans pay a lot to be here. What do you owe them?'],
    champion: ['State champions. What do you say to this town?'], out: ['The season is over. What will you remember?'], vow: ['You guaranteed a win. Would you do it again?']
  };
  function questions(c, d, rnd) {
    var p = play(c), out = [];
    function q(key, tones) { out.push({kind: 'press', tones: tones, text: fill(pick(ASK[key], rnd), c)}); }
    if (c.champion) q('champion', ['credit', 'thanks', 'sure', 'joke']); else if (c.out) q('out', ['thanks', 'own', 'credit', 'blame']);
    else q(p, p === 'poor' ? ['own', 'joke', 'blame', 'clap'] : p === 'ok' ? ['own', 'joke', 'sure', 'blame'] : ['credit', 'sure', 'joke', 'calm']);
    if (d.vowed) { q('vow', ['sure', 'own', 'joke', 'promise']); d.vowed = null; }
    else if (c.win != null) q(c.win ? 'win' : 'loss', c.win ? ['credit', 'thanks', 'joke', 'sure'] : ['own', 'credit', 'blame', 'calm']);
    if (c.next && rnd() < 0.6) q('next', ['calm', 'sure', 'promise', 'joke']); else q(c.level, ['calm', 'joke', 'sure', 'thankReporter']);
    return out.slice(0, 3);
  }
  function answer(d, q, tone, c, rnd) {
    if (q.r || !TONES[tone]) return null;
    var out = deliver(tone, c, rnd);
    out.effect.fans = shares(num(out.effect.fans, 0) * 0.5, c.fans);
    q.r = {me: out.me, tone: tone, fans: out.effect.fans, rep: num(out.effect.rep, 0), team: num(out.effect.team, 0), flop: out.flop ? 1 : 0};
    if (TONES[tone].promise) d.vow = {opp: c.next, week: c.week};
    return out;
  }
  var STORY = {credit: ['"IT IS ALL MY TEAMMATES," SAYS {L}', '{L} PASSES THE CREDIT AROUND'], own: ['{L}: "THAT ONE IS ON ME"', '{L} TAKES THE BLAME, WINS THE ROOM'], sure: ['{L}: "KEEP WATCHING"', '{L} IS NOT SHORT ON CONFIDENCE'], joke: ['{L} HAS THE PRESS ROOM LAUGHING'], clap: ['{L} SNAPS AT REPORTERS'], blame: ['{L} POINTS THE FINGER AT TEAMMATES'], promise: ['{L} GUARANTEES A WIN OVER {N}'], calm: ['{L} KEEPS IT SHORT WITH THE PRESS'], thanks: ['{L} THANKS THE FANS'], thankReporter: ['{L} STAYS CLASSY WITH THE PRESS'], skip: ['{L} SKIPS OUT ON THE PRESS']};
  function headline(tones, c, rnd) { // the loudest answer makes the paper
    var loud = ['promise', 'blame', 'clap', 'own', 'sure', 'joke', 'credit', 'thanks', 'thankReporter', 'calm'];
    var top = loud.filter(function (t) { return tones.indexOf(t) >= 0; })[0] || 'skip';
    return fill(pick(STORY[top], rnd), Object.assign({}, c, {last: String(c.last).toUpperCase(), next: String(c.next || '').toUpperCase()}));
  }

  // ---- Your own posts: one a week, 1 time ---------------------------------------------------------------------
  var POSTS = [
    {id: 'line', label: 'SHOUT OUT THE LINE', note: 'Safe. The locker room loves it.', risk: 0, effect: {rep: 3, team: 6, fans: 0.8}, text: 'No highlights this week. Go watch the block that made it happen.', back: ['@big_mike_74  Finally. SOMEBODY said it.']},
    {id: 'clip', label: 'POST YOUR HIGHLIGHTS', note: 'Best after a big game.', risk: 0.2, effect: {fans: 2.6, rep: 0, belief: 4}, text: 'Run it back. {T}.', back: ['@endzone_ella  watched it 14 times'], flop: {fans: -0.5, rep: -3, back: ['@boxscore_bully  you posted THAT?']}},
    {id: 'rival', label: 'CALL OUT {N}', note: 'Followers up, reputation down.', risk: 0.35, effect: {fans: 3.4, rep: -5, coach: -3}, text: 'Hope {N} brings a scoreboard with three digits.', back: ['@go4it_on4th  OH IT IS ON'], flop: {fans: 0.5, rep: -10, coach: -5, back: ['Their coach just read it out loud in practice.']}},
    {id: 'give', label: 'VISIT THE KIDS', note: 'Reputation up. Slow with followers.', risk: 0, effect: {rep: 6, joy: 5, fans: 0.6}, text: 'Read to the second graders today. They asked better questions than reporters.', back: ['@coachs_kid_mia  come back tomorrow please']},
    {id: 'vow', label: 'GUARANTEE A WIN', note: 'Win it and you are a legend. Lose it and...', risk: 0, effect: {fans: 2.6, stress: 4, belief: 4}, text: 'We beat {N} next week. Guaranteed.', back: ['@popcorn_pete  he is INSANE. I love him.'], promise: true}
  ];
  function publish(d, id, c, rnd) {
    var p = POSTS.filter(function (q) { return q.id === id; })[0]; if (!p) return null;
    var risk = p.id === 'clip' ? (play(c) === 'great' ? 0 : play(c) === 'good' ? 0.1 : 0.6) : p.risk, bad = p.flop && rnd() < risk, e = Object.assign({}, bad ? p.flop : p.effect); delete e.back;
    e.fans = shares(num(e.fans, 0), c.fans);
    if (p.promise) d.vow = {opp: c.next, week: c.week};
    return {effect: e, post: {id: (d.n = (d.n || 0) + 1), kind: 'me', who: c.first + ' ' + c.last, tag: 'YOU', text: fill(p.text, c), w: c.week, seen: 1, likes: Math.round(30 + num(c.fans, 100) * 0.2), r: {back: fill(pick(bad ? p.flop.back : p.back, rnd), c), fans: e.fans, rep: num(e.rep, 0), team: num(e.team, 0), flop: bad ? 1 : 0}}};
  }
  // How recruiters and the locker room take your name, every week.
  function pull(rep) { return rep >= 85 ? 3 : rep >= 68 ? 2 : rep >= 28 ? 0 : -3; }

  var api = {MAX: MAX, tier: tier, play: play, fill: fill, TONES: TONES, SAY: SAY, POSTS: POSTS, options: options, react: react, after: after, shares: shares, reply: reply, questions: questions, answer: answer, headline: headline, publish: publish, pull: pull};
  root.RL27FansCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
