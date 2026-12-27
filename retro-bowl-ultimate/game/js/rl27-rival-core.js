/*
 * RL 27 career rival: the rules and the words. Plain code, no game objects,
 * so node can test it (tests/rl27-shows.test.cjs). rl27-rival.js reads the
 * game and draws his page.
 *
 * r = journey.rival27: {n, pos, stars, lvl, duel: {me, him}, h2h: {me, him},
 *   last: {me, him, y}, crowns: {me, him}, heat, stake, log: []}
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(list, x) { return list[Math.min(list.length - 1, Math.floor(x * list.length))]; }
  // The recruit ranked closest to you at your position; ties go to the better one.
  function choose(rows, me) {
    var pool = rows.filter(function (r) { return r.id !== 'me' && r.tag !== 'mate' && r.pos === me.pos && r.name !== me.name; });
    return pool.sort(function (a, b) { return Math.abs(a.nat - me.nat) - Math.abs(b.nat - me.nat) || a.nat - b.nat; })[0] || null;
  }
  function make(row, pos) { return {n: row.name, pos: pos, stars: row.stars || 4, from: row.school || '', state: row.state || '', duel: {me: 0, him: 0}, h2h: {me: 0, him: 0}, last: {me: 0, him: 0, y: ''}, crowns: {me: 0, him: 0}, heat: 30, stake: null, log: []}; }
  // A high school night for him, on the game's own 0-18 scale.
  function night(stars, a, b) { return Math.round(clamp(4.4 + num(stars, 4) * 1.15 + (a + b - 1) * 5, 1, 18) * 10) / 10; }
  function line(pos, grade) {
    var k = clamp(num(grade) / 10, 0.1, 1.8);
    if (pos === 'QB') return Math.round(215 * k) + ' YDS, ' + Math.max(0, Math.round(2.4 * k)) + ' TD';
    if (pos === 'RB') return Math.round(104 * k) + ' YDS, ' + Math.max(0, Math.round(1.5 * k)) + ' TD';
    if (pos === 'WR' || pos === 'TE') return Math.round(88 * k) + ' YDS, ' + Math.max(0, Math.round(1.2 * k)) + ' TD';
    return Math.max(1, Math.round(6 * k)) + ' TKL' + (k > 1.1 ? ', 1 INT' : '');
  }
  // Season totals so far -> who had the better week. A new season starts from zero.
  function week(r, me, him, year) {
    var l = r.last, crown = null; if (l.y !== year) { if (l.y && (l.me || l.him) && !l.done) crown = crownOf(r, l); l = r.last = {me: 0, him: 0, y: year}; }
    var a = num(me) - num(l.me), b = num(him) - num(l.him); l.me = num(me); l.him = num(him);
    return Object.assign({crown: crown}, a > 0 && b > 0 ? decide(r, a, b) : {won: null});
  }
  function crownOf(r, l) { if (l.me === l.him) return null; var who = l.me > l.him ? 'me' : 'him'; r.crowns[who]++; r.log.unshift((who === 'me' ? 'You were' : 'He was') + ' the best in the class, year ' + String(l.y).replace(/^\D+/, '')); trim(r); return who; }
  function decide(r, a, b) {
    var won = a === b ? null : a > b, stake = r.stake, fx = {fans: 0, rep: 0}; if (won != null) r.duel[won ? 'me' : 'him']++;
    r.heat = clamp(num(r.heat) + (Math.abs(a - b) < Math.max(a, b) * 0.2 ? 5 : 1) - (stake === 'respect' ? 6 : 0) + (stake === 'call' ? 8 : 0), 0, 100);
    if (won != null && stake === 'call') fx = won ? {fans: 0.07, rep: 3} : {fans: -0.03, rep: -4}; else if (won && stake === 'respect') fx = {fans: 0.01, rep: 3};
    r.stake = null; return {won: won, a: a, b: b, stake: stake, fx: fx};
  }
  function trim(r) { r.log = r.log.slice(0, 8); }
  function met(r, us, them) { if (us === them) return null; var w = us > them; r.h2h[w ? 'me' : 'him']++; r.heat = clamp(num(r.heat) + 12, 0, 100); r.log.unshift((w ? 'You beat him ' : 'He beat you ') + Math.max(us, them) + '-' + Math.min(us, them)); trim(r); return w; }
  function mood(h) { return h >= 80 ? 'BAD BLOOD' : h >= 55 ? 'HEATED' : h >= 30 ? 'COMPETITIVE' : 'RESPECT'; }
  // {M} you  {H} him  {L} his line
  var SAY = {
    ahead: ['{L}. Somebody check on {M}.', 'They still putting {M} on the same list as me? Come on.', 'Another week, same result. {M} can keep watching my film.', 'I do not lose sleep over {M}. I lose sleep over winning.'],
    behind: ['One week. {M} had one week. Relax.', 'Tip my cap to {M}. Enjoy it, it will not last.', 'Everybody loves {M} until we line up on the same field.', 'Refs, weather, whatever. I will be back.'],
    beat: ['Told y\'all what would happen when {M} had to play ME.', 'Scoreboard. {M} knows where to find it.', 'Hope {M} got a good look at the back of my jersey.'],
    lost: ['{M} got us tonight. I am not forgetting it.', 'Respect to {M}. Next time is going to be different.', 'I am going to replay that one all year.'],
    call: ['{M} said my name? Good. I was getting bored.', 'Say it to my face, {M}.', '{M} talks like somebody who has not seen my stat line.'],
    respect: ['Appreciate that, {M}. Still coming for you.', 'Game knows game. See you soon, {M}.'],
    crown: ['Best in the class. It is official. Sorry, {M}.'], lostcrown: ['{M} got the crown this year. Enjoy it while I am in the weight room.'],
    drafted: ['Same league now, {M}. Nowhere to hide.', 'They picked us both. They are going to find out who they should have called first.']
  };
  function say(kind, r, me, x, l) { return pick(SAY[kind], x).replace(/\{M\}/g, String(me).split(' ').slice(1).join(' ') || me).replace(/\{H\}/g, r.n).replace(/\{L\}/g, l || 'Look at the numbers'); }
  function handle(r) { return '@' + r.n.split(' ')[0].charAt(0).toLowerCase() + (r.n.split(' ').slice(1).join('') || r.n).toLowerCase().replace(/[^a-z]/g, '') + '1'; }
  var api = {choose: choose, make: make, night: night, line: line, week: week, decide: decide, met: met, mood: mood, say: say, handle: handle, crownOf: crownOf, SAY: SAY};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27RivalCore = api;
})(typeof window !== 'undefined' ? window : null);
