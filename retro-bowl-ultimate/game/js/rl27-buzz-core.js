/*
 * RL 27 highlights on social media: the rules and the words. Plain code
 * (tests/rl27-buzz.test.cjs). rl27-buzz.js feeds it a game and draws it.
 *
 *   crowd(list, pos, seed, n)   NFL players who come to watch an OT7 game
 *   posts(c, rnd)               who posts your highlight, and the comments
 *
 * NFL players share the clip and tag you; the game never writes words for
 * them. The sports pages write captions, and fans, your rival, coaches and
 * teammates comment under every post.
 *
 * c = {first, last, line, grade (0-18, null = simulated), win, opp, ot7, big,
 *      crowd: [{name, pos, uid, ovr}], rival, mates: [names], coaches: [labels]}
 */
(function (root) {
  'use strict';
  var GOOD = 8.5, GREAT = 12;
  var PAGES = {espn: {who: 'ESPN', at: '@espn', mark: 'E', color: '#d2101f'}, ot: {who: 'Overtime', at: '@overtime', mark: 'OT', color: '#e2571e'}, br: {who: 'Bleacher Report', at: '@bleacherreport', mark: 'B/R', color: '#1b1b1d'}};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function pick(l, rnd) { return l[Math.floor(rnd() * l.length) % l.length]; }
  function hash(s) { var h = 2166136261; s = String(s); for (var i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }
  function handle(first, last) { return '@' + (String(first || 'y').charAt(0) + String(last || 'you')).toLowerCase().replace(/[^a-z0-9]/g, ''); }
  function mood(c) { return c.grade == null ? c.win ? 'good' : '' : c.grade >= GREAT ? 'great' : c.grade >= GOOD ? 'good' : ''; }
  // The biggest names, leaning to your position. The same seed gives the same people.
  function crowd(list, pos, seed, n) {
    var like = {QB: ['QB'], RB: ['RB'], WR: ['WR', 'DB'], TE: ['TE'], LB: ['LB'], DB: ['DB', 'S', 'WR'], S: ['S', 'DB']}[pos] || [pos], used = {};
    return list.filter(function (p) { return p.ovr >= 88 && p.pos !== 'OL' && p.pos !== 'K'; }).map(function (p) { return {p: p, v: (hash(seed + p.name) % 1000) / 1000 + (like.indexOf(p.pos) >= 0 ? 0.35 : 0) + (p.ovr - 88) * 0.012}; })
      .sort(function (a, b) { return b.v - a.v; }).filter(function (q) { if (used[q.p.uid]) return false; return used[q.p.uid] = 1; }).slice(0, n).map(function (q) { return {name: q.p.name, pos: q.p.pos, uid: q.p.uid, ovr: q.p.ovr, skin: q.p.skin}; });
  }
  // {A} your tag {L} last name {T} your numbers {O} opponent {S} your team
  var CAPTION = {
    espn: {great: ['{A} WAS UNREAL TODAY. {T}.', '{T}. Remember the name {L}. {A}', 'TOP PLAY: {A} went off against {O}. {T}.'], good: ['{A} made it look easy against {O}. {T}.', 'Add {A} to the watch list. {T}.']},
    ot: {great: ['{A} IS DIFFERENT. {T}.', 'Somebody call the police, {A} is out here robbing people. {T}.', '{A} COOKED THE WHOLE FIELD.'], good: ['{A} got loose vs {O}. {T}.', 'Yeah {A} can play. {T}.']},
    br: {great: ['{L} put on a SHOW. {T}. {A}', 'They could not guard {A}. {T}.', '{A} turned {O} into a highlight reel.'], good: ['{A} doing {A} things. {T}.', 'Smooth work by {A} against {O}. {T}.']}
  };
  var SAY = {
    fan: {great: ['HE IS NOT HUMAN', 'I have watched this 40 times', 'Give him the scholarship already', 'put this in a museum', 'My jaw is on the floor', 'Rewind. Again. Again.'], good: ['This kid is so smooth', 'Been telling yall about him', 'Need him on my team', 'okay I see you', 'That cut was filthy', 'Send this to every coach in America']},
    rival: {great: ['Do it when I am across from you.', 'Post mine next. Oh wait, it is longer.', 'Cool clip. See you in the bracket.', 'He got one. I am not worried.', 'Yall post anybody now.'], good: ['That is a highlight now?', 'Slow news day.', 'My warmups look better than this.', 'Call me when he does it twice.', 'I have a better one from Tuesday.']},
    coach: {great: ['We need to talk. Tonight.', 'That is a program changer right there.', 'Already sent this to the whole staff.', 'Check your phone, young man.', 'That is how you play this game.'], good: ['Love the effort. Keep stacking days.', 'We see you. Keep working.', 'Good tape. More of that.', 'Keep your grades up too.', 'Doing it the right way.']},
    mate: {great: ['I TOLD YALL', 'That is my brother right there!!', 'I get to play with this guy. Lucky me.', 'You are buying dinner after that', 'Practice looks like this too, trust me'], good: ['Who threw the block though', 'Light work', 'Proud of you bro', 'We are just getting started', 'Save some for the rest of us']}
  };
  var FANS = ['@touchdown_tina', '@popcorn_pete', '@mikeyfromsection8', '@endzone_ella', '@blitz_betty', '@halftime_hank', '@nachos_n_stats', '@go4it_on4th'];
  function fill(t, c) {
    var v = {A: handle(c.first, c.last), L: c.last, O: c.opp || 'them', T: c.line, S: c.school || ''};
    t = t.replace(/\{([A-Z])\}/g, function (_, k) { return v[k] == null ? '' : v[k]; }); return c.line ? t : t.replace(/(^|\s)\.(?=\s|$)/g, '').replace(/\s+/g, ' ').trim(); // no numbers, no empty sentence
  }
  // Nobody says the same thing twice in one night.
  function comments(c, m, rnd, used) {
    function pick(l, r) { var left = l.filter(function (v) { return !used[v]; }), v = (left.length ? left : l)[Math.floor(r() * (left.length || l.length))]; used[v] = 1; return v; }
    var out = [{role: 'FAN', who: pick(FANS, rnd), text: pick(SAY.fan[m], rnd)}];
    if (c.rival) out.push({role: 'RIVAL', who: c.rival, text: pick(SAY.rival[m], rnd)});
    if (c.coaches && c.coaches.length) out.push({role: 'COACH', who: pick(c.coaches, rnd), text: pick(SAY.coach[m], rnd)});
    if (c.mates && c.mates.length) out.push({role: 'TEAMMATE', who: pick(c.mates, rnd), text: pick(SAY.mate[m], rnd)});
    return out;
  }
  function posts(c, rnd) {
    c = Object.assign({}, c, {line: String(c.line || '').replace(/,?\s*\b0 (TD|INT|SACK|YDS)\b/g, '').trim()});
    var m = mood(c), out = [], used = {}, sim = c.grade == null; if (!m) return {mood: m, posts: out, interest: 0, fans: 0};
    var odds = sim ? {espn: 0.08, ot: c.ot7 ? 0.35 : 0.1, br: 0.12} : m === 'great' ? {espn: 0.75, ot: c.ot7 ? 1 : 0.8, br: 0.8} : {espn: 0.2, ot: c.ot7 ? 0.8 : 0.35, br: 0.35};
    (c.crowd || []).forEach(function (p) { if (rnd() < (sim ? 0.25 : m === 'great' ? 0.95 : 0.65)) out.push({kind: 'nfl', mood: m, who: p.name, uid: p.uid, check: 1, tag: 'NFL ' + p.pos, text: 'Shared your highlight' + (c.line ? ': ' + c.line : ' from the win over ' + (c.opp || 'them')) + '. Tagged ' + handle(c.first, c.last) + '.', likes: Math.round((p.ovr - 80) * 9000 * (0.7 + rnd() * 0.6)), re: comments(c, m, rnd, used)}); });
    Object.keys(PAGES).forEach(function (k) { if (rnd() < Math.min(1, odds[k] * (c.big ? 1.3 : 1))) out.push({kind: 'page', page: k, mood: m, who: PAGES[k].who, check: 1, tag: PAGES[k].at, text: fill(pick(CAPTION[k][m], rnd), c), likes: Math.round((k === 'espn' ? 210000 : k === 'br' ? 150000 : 95000) * (m === 'great' ? 1 : 0.4) * (0.6 + rnd() * 0.8)), re: comments(c, m, rnd, used)}); });
    var stars = out.filter(function (p) { return p.kind === 'nfl'; }).length, pages = out.length - stars;
    return {mood: m, posts: out, interest: Math.min(16, stars * 5 + pages * 2), fans: stars * 3 + pages * 2};
  }
  var api = {PAGES: PAGES, GOOD: GOOD, GREAT: GREAT, handle: handle, crowd: crowd, posts: posts, mood: mood, hash: hash};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; if (root) root.RL27BuzzCore = api;
})(typeof window !== 'undefined' ? window : null);
