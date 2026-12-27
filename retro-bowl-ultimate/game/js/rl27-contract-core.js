/*
 * RL 27 contract talks: plain rules (tests/rl27-contract.test.cjs).
 * Money is in the caller's unit (NFL $M a year, college $ a week). An offer is
 * {years, pay, bonus}; the bonus is spread over the years when a club adds it up.
 */
(function (root) {
  'use strict';
  var K = {patience: 3, cool: 4, close: 1.12, wild: 1.45};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // How far over or under the going rate they will go. o = {starter, rank, trust, award, last, luck 0-1}.
  function leverage(o) {
    return clamp(1 + (o.starter ? 0.05 : -0.1) + (num(o.rank, 99) <= 3 ? 0.08 : 0) + (num(o.trust, 50) - 50) / 50 * 0.07 + (o.award ? 0.06 : 0) + (o.last ? 0.03 : 0) + (num(o.luck, 0.5) - 0.5) * 0.12, 0.8, 1.3);
  }
  function snap(v, step, down) { return (down ? Math.floor(v / step + 1e-9) : Math.round(v / step)) * step; }
  // The most they will pay a year: never under what you make now when they want to keep you.
  function ceiling(market, lev, room, step, now) { return Math.max(0, Math.min(snap(Math.max(market * lev, num(now, 0)), step), num(room, Infinity))); }
  function cost(offer) { return offer.pay + num(offer.bonus, 0) / Math.max(1, offer.years); }
  // {result: 'yes' | 'close' | 'no' | 'insult', lose: patience it costs, trust}
  function answer(offer, max) {
    var r = cost(offer) / Math.max(0.0001, max);
    return r <= 1.0001 ? {result: 'yes', lose: 0, trust: 0} : r <= K.close ? {result: 'close', lose: 1, trust: 0} : r <= K.wild ? {result: 'no', lose: 1, trust: -1} : {result: 'insult', lose: 2, trust: -4};
  }
  // What they say back: a little under their limit.
  function counter(offer, max, step) { return {years: offer.years, pay: Math.max(step, snap(max * 0.95, step, true)), bonus: 0}; }
  // Will they sit down at all? o = {left: years or weeks left, few: "nearly up", pay, market, rookie}
  function open(o) {
    if (o.free || o.left <= o.few) return '';
    if (o.rookie) return 'You just signed. Play a season first.';
    return o.market >= o.pay * 1.25 ? '' : 'You are paid what you are worth. Play better or come back when your deal is nearly up.';
  }
  var api = {K: K, leverage: leverage, ceiling: ceiling, cost: cost, answer: answer, counter: counter, open: open, snap: snap};
  root.RL27ContractCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
