/*
 * RL 27 NFL endorsements: plain rules (tests/rl27-endorse.test.cjs).
 * Money is whole dollars. Every brand is made up; change a name in BRANDS and
 * it changes everywhere.
 *
 * Saved deal:  {b: brand id, year: pay a season, years: seasons left, big: pay
 *               a big game, bigs: big games this season, shot: commercial done}
 * Saved offer: {b, year, years, sign, big, luck 0-1, asks, left: weeks, said}
 */
(function (root) {
  'use strict';
  var CATS = [['cleats', 'CLEATS'], ['drink', 'SPORTS DRINK'], ['truck', 'TRUCKS'], ['audio', 'HEADPHONES'], ['food', 'FOOD'], ['cover', 'VIDEO GAME COVER']];
  // need: star power. pay: a season at need + 15. style: 'steady' pays more every week, 'games' pays more for big games.
  var BRANDS = [
    {id: 'stride', cat: 'cleats', name: 'STRIDE', need: 45, pay: 1600000, style: 'games', color: '#f5731f', line: 'Leave them behind.', gear: 'stride-cleats'},
    {id: 'voltic', cat: 'cleats', name: 'VOLTIC', need: 65, pay: 3500000, style: 'steady', color: '#b8f226', line: 'Power in every step.', gear: 'voltic-cleats'},
    {id: 'thunderade', cat: 'drink', name: 'THUNDER-ADE', need: 25, pay: 700000, style: 'games', color: '#f2c230', line: 'Drink the storm.'},
    {id: 'glacier', cat: 'drink', name: 'GLACIER', need: 50, pay: 1500000, style: 'steady', color: '#5ac8f5', line: 'Stay cold.'},
    {id: 'ironhorse', cat: 'truck', name: 'IRONHORSE', need: 40, pay: 1000000, style: 'steady', color: '#c23b3b', line: 'Built like a lineman.'},
    {id: 'comet', cat: 'truck', name: 'COMET MOTORS', need: 60, pay: 2000000, style: 'games', color: '#5b7cf0', line: 'Blink and it is gone.'},
    {id: 'bassline', cat: 'audio', name: 'BASSLINE', need: 35, pay: 600000, style: 'steady', color: '#e0559a', line: 'Tune out the crowd.'},
    {id: 'echopeak', cat: 'audio', name: 'ECHO PEAK', need: 55, pay: 1300000, style: 'games', color: '#8d6bf0', line: 'Hear the game.'},
    {id: 'bigtony', cat: 'food', name: "BIG TONY'S", need: 10, pay: 250000, style: 'steady', color: '#e2502f', line: 'Pizza for the whole O-line.'},
    {id: 'crunch', cat: 'food', name: 'CRUNCH KINGS', need: 20, pay: 400000, style: 'games', color: '#f0a52b', line: 'Louder than the stadium.'},
    {id: 'blitz', cat: 'cover', name: 'BLITZ ARCADE', need: 70, pay: 3000000, style: 'games', color: '#33b67a', line: 'Your face on every box.', once: true},
    {id: 'legends', cat: 'cover', name: 'GRIDIRON LEGENDS', need: 82, pay: 5000000, style: 'steady', color: '#d7a92f', line: 'The cover. The big one.', once: true}
  ];
  var K = {weeks: 18, offers: 3, stay: 3, chance: 0.5, shootBy: 10, shoot: 0.05, award: 0.2, scandal: 25, cool: 5, asks: 0.15, dropRep: 6};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function snap(v, s) { return Math.max(s, Math.round(v / s) * s); }
  function brand(id) { return BRANDS.filter(function (b) { return b.id === id; })[0] || null; }
  function of(cat) { return BRANDS.filter(function (b) { return b.cat === cat; }); }

  // How famous you are, 0-100. o = {fame, rep, fans, ovr, start, pos, award}
  function star(o) {
    var spot = {QB: 8, WR: 5, RB: 5, TE: 3}[o.pos];
    return Math.round(clamp(num(o.fame) * 0.3 + num(o.rep) * 0.2 + Math.min(15, Math.log(num(o.fans) / 1000 + 1) / Math.LN10 * 8) + clamp((num(o.ovr) - 70) * 0.9, 0, 22) + (o.start ? 5 : 0) + (spot == null ? 2 : spot) + (o.award ? 5 : 0), 0, 100));
  }
  function tier(n) { return n >= 88 ? 'ICON' : n >= 72 ? 'SUPERSTAR' : n >= 55 ? 'STAR' : n >= 35 ? 'KNOWN NAME' : 'NEW FACE'; }

  // cut: what your agent gives up when he has to ask them, not the other way round.
  function quote(b, power, rnd, cut) {
    var luck = rnd(), size = clamp(Math.pow(power / (b.need + 15), 1.3), 0.75, 2.2) * (0.92 + rnd() * 0.16) * (1 - num(cut)), year = snap(b.pay * size * (b.style === 'games' ? 0.85 : 1), 10000);
    return {b: b.id, year: year, years: b.once ? 1 : 1 + Math.floor(rnd() * 3), sign: snap(year * 0.2, 10000), big: snap(year * (b.style === 'games' ? 0.045 : 0.015), 1000), luck: luck, asks: 0, left: K.stay, said: ''};
  }
  // You ask for 15% more. They have a number you cannot see. Ask past it twice and they leave.
  function ask(o, power) {
    var b = brand(o.b), room = 1.02 + o.luck * 0.22 + clamp((power - b.need) / 100, 0, 0.3), base = num(o.base, o.year) || o.year, want = o.year * (1 + K.asks), out = Object.assign({}, o, {base: base, asks: o.asks + 1});
    if (want <= base * room) { out.year = snap(want, 10000); out.sign = snap(out.year * 0.2, 10000); out.big = snap(o.big * (1 + K.asks), 1000); out.said = 'They said yes.'; return out; }
    if (o.firm) return null;
    out.firm = 1; out.said = 'That is their best. Ask again and they walk.'; return out;
  }
  function deal(o) { return {b: o.b, year: o.year, years: o.years, big: o.big, bigs: 0, shot: 0}; }
  // One week's check. No commercial by week 10 and they pay half until you make it.
  function weekly(d, week) { return Math.round(d.year / K.weeks * (!d.shot && week > K.shootBy ? 0.5 : 1)); }
  function late(d, week) { return !d.shot && week > K.shootBy; }

  // What a big game is at your position.
  var BIG = {QB: ['275 passing yards or 3 TDs', function (s) { return num(s.yards) >= 275 || num(s.touchdowns) + num(s.rush_touchdowns) >= 3; }],
    RB: ['100 yards or 2 TDs', function (s) { return num(s.rush_yards) + num(s.yards) >= 100 || num(s.rush_touchdowns) + num(s.touchdowns) >= 2; }],
    WR: ['90 yards or 2 TDs', function (s) { return num(s.yards) >= 90 || num(s.touchdowns) >= 2; }],
    TE: ['60 yards or a TD', function (s) { return num(s.yards) >= 60 || num(s.touchdowns) >= 1; }],
    DL: ['a sack, 4 pressures or 5 tackles', function (s) { return num(s.sacks) >= 1 || num(s.pressures) >= 4 || num(s.tackles) >= 5; }],
    LB: ['8 tackles, a sack or a pick', function (s) { return num(s.tackles) >= 8 || num(s.sacks) >= 1 || num(s.int) >= 1; }],
    DB: ['a pick or 7 tackles', function (s) { return num(s.int) >= 1 || num(s.tackles) >= 7; }]};
  function spot(pos) { pos = String(pos || ''); return /LB$/.test(pos) ? 'LB' : /^(DB|CB|S|SS|FS)$/.test(pos) ? 'DB' : /^D/.test(pos) ? 'DL' : pos; }
  function goal(pos) { var b = BIG[spot(pos)]; return b ? b[0] : 'every start'; }
  // Linemen and kickers have no numbers, so a start counts.
  function big(pos, line) { if (!line) return false; var b = BIG[spot(pos)]; return b ? !!b[1](line) : true; }

  // Weeks of pay between two marks {year, week}; a season has 18 pay weeks.
  function due(a, b) { function at(m) { return clamp(num(m.week, 1), 1, K.weeks + 1); } return a.year === b.year ? Math.max(0, at(b) - at(a)) : Math.max(0, K.weeks + 1 - at(a)) + (at(b) - 1); }

  // New calls this week. e = {deals, offers, cool: {brand: weeks}}
  function calls(e, power, rnd, first) {
    var open = BRANDS.filter(function (b) { return power >= b.need && !num((e.cool || {})[b.id]) && !e.deals.some(function (d) { return brand(d.b).cat === b.cat; }) && !e.offers.some(function (o) { return o.b === b.id; }); }), out = [];
    for (var n = first ? 2 : 1; n > 0 && open.length && e.offers.length + out.length < K.offers; n--) if (first || rnd() < K.chance) out.push(quote(open.splice(Math.floor(rnd() * open.length), 1)[0], power, rnd));
    return out;
  }
  // The commercial. Three ways to say it; how it lands is partly luck.
  var TAKES = [{id: 'cool', t: 'PLAY IT COOL', note: 'Safe', fans: 350, swing: 0.3, rep: 1}, {id: 'funny', t: 'GO FUNNY', note: 'Could blow up or flop', fans: 900, swing: 1.4, rep: 0}, {id: 'heart', t: 'FROM THE HEART', note: 'Reputation', fans: 250, swing: 0.3, rep: 5}];
  function take(id, power, rnd) {
    var q = TAKES.filter(function (t) { return t.id === id; })[0] || TAKES[0], roll = (rnd() - 0.45) * 2 * q.swing, fans = Math.round(q.fans * (0.5 + power / 60) * (1 + roll)), hit = fans > q.fans * (0.5 + power / 60) * 1.35;
    return {fans: fans, rep: q.rep + (fans < 0 ? -2 : 0), views: Math.max(40000, Math.round((fans < 0 ? 900 : Math.max(200, fans)) * (900 + rnd() * 600) / 1000) * 1000), mood: fans < 0 ? 'flop' : hit ? 'viral' : 'good'};
  }
  var api = {CATS: CATS, BRANDS: BRANDS, K: K, TAKES: TAKES, brand: brand, of: of, star: star, tier: tier, quote: quote, ask: ask, deal: deal, weekly: weekly, late: late, goal: goal, big: big, due: due, calls: calls, take: take};
  root.RL27EndorseCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
