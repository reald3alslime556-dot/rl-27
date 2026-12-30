/*
 * RL 27 trade requests: how your club takes it. Plain rules
 * (tests/rl27-trade.test.cjs). Whether another club can and will make the deal
 * is pro-trades-core.js; this only decides when the phone starts ringing.
 */
(function (root) {
  'use strict';
  var K = {deadline: 9, wants: 3, offers: 3, rep: -4, team: -5, coach: -8};
  // o = {rank: where you are on your team by rating (1 = best), start, trust 0-100}
  function stance(o) { return o.rank <= 3 && o.start && o.trust >= 45 ? 'no' : o.start && o.rank <= 10 ? 'slow' : 'open'; }
  // Weeks your club sits on it before it listens.
  // Heat makes them pick up the phone sooner.
  function wait(s, heat) { return Math.max(0, (s === 'no' ? 2 : s === 'slow' ? 1 : 0) - Math.floor((heat || 0) / 40)); }
  function listening(r, year, week) { return year > r.year || week >= r.week + wait(r.stance, r.heat); }
  // ---- A demand: why, how loud, and one move a week to turn it up ------------------------------------------------
  var WHY = {
    win: {t: 'I WANT TO WIN', news: 'He is tired of losing.', club: 'We are two players away. Give us until the deadline and we will go get them.', deal: 'THE TEAM RALLIES AROUND YOU', give: {team: 14, hc: 6}},
    ball: {t: 'I WANT THE BALL', news: 'He wants a bigger role.', club: 'You are right. Starting this week the game plan begins with you.', deal: 'THE COACH TRUSTS YOU MORE', give: {hc: 20}},
    pay: {t: 'PAY ME', news: 'He feels underpaid.', club: 'We hear you. Here is a bonus today, and we talk about the rest after the season.', deal: 'A BONUS TODAY', give: {hc: 6, cash: 0.2}},
    fresh: {t: 'A FRESH START', news: 'He just wants a new beginning.', club: 'We want you here. You will wear a captain patch on Sunday.', deal: 'YOU ARE NAMED A CAPTAIN', give: {hc: 8, team: 6, rep: 6}}
  };
  var MOVES = [
    {id: 'scrub', t: 'SCRUB YOUR SNAPGRAM', d: 'Every team photo, gone.', heat: 12, fx: {rep: -1, fans: 0.015}},
    {id: 'press', t: 'TALK TO THE PRESS', d: 'The locker room hears it too.', heat: 16, fx: {team: -4, fans: 0.01}},
    {id: 'sit', t: 'SKIP PRACTICE', d: 'A $25,000 fine and a mad coach.', heat: 24, fx: {hc: -8, rep: -2, cash: -25000}},
    {id: 'call', t: 'CALL YOUR FIRST CHOICE', d: 'They get creative to land you.', heat: 5, push: 1, fx: {}}
  ];
  function start(loud) { return loud ? 45 : 10; }
  function cool(h) { return Math.max(0, h - 4); }
  // Past this your club takes a lesser package, so a team on your list can make it work.
  function creative(r) { return (r.heat || 0) >= 50 || !!r.push; }
  // This week's calls: teams you named first. deals come from the league.
  function pick(deals, wants, rnd) {
    return deals.map(function (d) { return {d: d, k: (wants.indexOf(d.club) >= 0 ? 10 : 0) + (d.gap >= 0 ? 2 : 0) + rnd() * 3}; })
      .sort(function (a, b) { return b.k - a.k; }).slice(0, K.offers).map(function (q) { return q.d; });
  }
  var api = {WHY: WHY, MOVES: MOVES, start: start, cool: cool, creative: creative, K: K, stance: stance, wait: wait, listening: listening, pick: pick};
  root.RL27TradeCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
