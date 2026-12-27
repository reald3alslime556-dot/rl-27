/*
 * RL 27 trade finder: plain rules (tests/rl27-find.test.cjs).
 * College players here are {ref, pos, bars: 4-40, max: 4-40, age, starter, moved}.
 * NFL values and yes/no come from pro-trades-core.js; this file only searches.
 */
(function (root) {
  'use strict';
  var K = {deadline: 9, perSeason: 3, credits: 15, creditWorth: 3, cap: 30, margin: 1.1, starter: 1.2, need: 1.1, extra: 0.6, robbery: 1.9};
  var SLOTS = {QB: 1, RB: 1, WR: 3, TE: 1, OL: 5, DL: 4, OLB: 2, MLB: 1, DB: 2, S: 2, K: 1, P: 1};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // Better players are worth a lot more, young ones and unfinished ones a little more.
  function value(p) {
    var r = clamp(num(p.bars, 12) / 4, 1, 10), left = clamp(22 - num(p.age, 20), 0, 4), grow = clamp(num(p.max, p.bars) / 4 - r, 0, 6);
    return Math.pow(r, 2.4) * (1 + 0.06 * left) * (1 + 0.04 * grow) * (p.pos === 'QB' ? 1.3 : p.pos === 'K' || p.pos === 'P' ? 0.5 : 1);
  }
  function counts(list) { return list.reduce(function (o, p) { o[p.pos] = (o[p.pos] || 0) + 1; return o; }, {}); }
  // The first position a team would be left short at, or ''.
  function short(before, after) {
    var a = counts(before), b = counts(after);
    return Object.keys(SLOTS).filter(function (pos) { return (b[pos] || 0) < SLOTS[pos] && (b[pos] || 0) < (a[pos] || 0); })[0] || '';
  }
  // d = {get: player, give: [players], credits}. o = {mine, theirs: rosters, edge: how much harder this school bargains}.
  function verdict(d, o) {
    if (!d.give.length) return {ok: false, why: 'Offer at least one player'};
    var mine = o.mine.filter(function (p) { return d.give.indexOf(p) < 0; }).concat(d.get), theirs = o.theirs.filter(function (p) { return p !== d.get; }).concat(d.give);
    if (mine.length > K.cap) return {ok: false, why: 'Your roster is full'};
    if (theirs.length > K.cap) return {ok: false, why: 'Their roster is full'};
    var a = short(o.mine, mine), b = short(o.theirs, theirs);
    if (a) return {ok: false, why: 'You would be short at ' + a};
    if (b) return {ok: false, why: 'They need a ' + b + ' back'};
    var cost = value(d.get) * (d.get.starter ? K.starter : 1) * K.margin * num(o.edge, 1);
    var weak = function (p) { return o.theirs.filter(function (q) { return q.pos === p.pos; }).sort(function (x, y) { return y.bars - x.bars; }).slice(0, SLOTS[p.pos] || 1).some(function (q) { return q.bars < p.bars; }); };
    var got = d.give.map(function (p) { return value(p) * (weak(p) ? K.need : 1); }).sort(function (x, y) { return y - x; }).reduce(function (n, v, i) { return n + v * (i ? K.extra : 1); }, 0);
    var gap = cost - got - (d.credits || 0) * K.creditWorth;
    return {ok: gap <= 0, gap: gap, credits: Math.max(0, Math.ceil((cost - got) / K.creditWorth)), why: gap <= 0 ? '' : 'They want more'};
  }
  // Up to three different ways to get him, the cheapest of each kind.
  function packages(get, o, purse) {
    var pool = o.mine.filter(function (p) { return p.ref && !p.moved; }), most = Math.min(K.credits, Math.max(0, purse || 0)), best = {}, why = {}, rob = 'Anybody you could send back is worth a lot more than he is';
    function price(give, cc) { return give.reduce(function (n, p) { return n + value(p) * (p.starter ? 1.15 : 1); }, 0) + cc * K.creditWorth * 0.8; }
    function look(give) {
      var v = verdict({get: get, give: give, credits: 0}, o), cc = 0;
      if (!v.ok) { if (v.gap == null) { why[v.why] = (why[v.why] || 0) + 1; return; } if (v.credits > most) { why[v.why] = (why[v.why] || 0) + 1; return; } cc = v.credits; }
      var kind = give.length > 1 ? 'two' : cc ? 'cash' : 'one', q = price(give, cc);
      // Never suggest giving away far more than he is worth.
      if (give.reduce(function (n, p) { return n + value(p); }, 0) > value(get) * K.robbery) { why[rob] = (why[rob] || 0) + 1; return; }
      if (!best[kind] || q < best[kind].price) best[kind] = {give: give, credits: cc, price: q, kind: kind};
    }
    pool.forEach(function (p, i) { look([p]); for (var j = i + 1; j < pool.length; j++) look([p, pool[j]]); });
    var list = ['one', 'cash', 'two'].map(function (k) { return best[k]; }).filter(Boolean).sort(function (a, b) { return a.price - b.price; });
    return {list: list, why: list.length ? '' : (why['They want more'] ? 'Nobody you can spare at his spot is enough for him' : why[rob] ? rob : Object.keys(why).sort(function (a, b) { return why[b] - why[a]; })[0] || 'You have nobody they want')};
  }
  // NFL: the cheapest deals that get a yes. assets = {players: [{id, v, pos}], picks: [{pick, v}]}, ok(deal) asks the club.
  function proPackages(target, club, assets, ok) {
    var picks = assets.picks.slice().sort(function (a, b) { return a.v - b.v; }), men = assets.players.slice().sort(function (a, b) { return a.v - b.v; }), out = [];
    function deal(give, pk) { return {club: club, give: give.map(function (p) { return p.id; }), get: [target.id], givePicks: pk.map(function (p) { return p.pick; }), getPicks: []}; }
    function first(list) {
      list.sort(function (a, b) { return a.v - b.v; });
      for (var i = 0, tries = 0; i < list.length && tries < 160; i++) { if (list[i].worth < target.v || list[i].v > target.v * K.robbery) continue; tries++; var d = deal(list[i].men, list[i].picks); if (ok(d)) return {deal: d, price: list[i].v}; }
      return null;
    }
    // what a club counts: the best piece in full, the rest at 60%
    function row(m, p) { var all = m.concat(p).map(function (q) { return q.v; }).sort(function (a, b) { return b - a; }); return {men: m, picks: p, v: all.reduce(function (n, v) { return n + v; }, 0), worth: all.reduce(function (n, v, i) { return n + v * (i ? 0.6 : 1.2); }, 0)}; }
    var sets = [[]]; picks.forEach(function (a, i) { sets.push([a]); picks.forEach(function (b, j) { if (j <= i) return; sets.push([a, b]); picks.forEach(function (c, k) { if (k > j) sets.push([a, b, c]); }); }); });
    out.push(first(sets.slice(1).map(function (s) { return row([], s); })));
    out.push(first(men.map(function (m) { return row([m], []); })));
    var some = men.filter(function (m) { return m.v < target.v; }).slice(-14), few = sets.filter(function (s) { return s.length === 1 || s.length === 2; }), mix = [];
    some.forEach(function (m) { few.forEach(function (s) { mix.push(row([m], s)); }); });
    out.push(first(mix));
    return out.filter(Boolean).sort(function (a, b) { return a.price - b.price; });
  }
  var api = {K: K, SLOTS: SLOTS, value: value, short: short, verdict: verdict, packages: packages, proPackages: proPackages};
  root.RL27FindCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
