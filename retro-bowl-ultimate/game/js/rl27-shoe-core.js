/*
 * RL 27 signature cleats: plain rules (tests/rl27-shows2.test.cjs).
 * shoe = {name, parts: {upper, toe, sole, laces, mark}, look, price, hype, sold,
 *         made, week, drops, log: []}. Money is whole dollars.
 */
(function (root) {
  'use strict';
  var COLORS = [['WHITE', '#f4f4f4'], ['BLACK', '#1a1b22'], ['RED', '#d3232e'], ['ORANGE', '#f5731f'], ['GOLD', '#eeae33'], ['VOLT', '#c6ff00'], ['GREEN', '#1f9e57'], ['TEAL', '#17b5b0'], ['ICE', '#8fdcff'], ['BLUE', '#1f57d6'], ['NAVY', '#16264f'], ['PURPLE', '#7a35c9'], ['PINK', '#ff5fa8'], ['SILVER', '#aab3c2']];
  var PARTS = [['upper', 'BODY'], ['toe', 'TOE'], ['mark', 'MARK'], ['laces', 'LACES'], ['sole', 'SOLE']], LOOKS = ['BOLT', 'STRIPES', 'FLAME', 'SPLATTER', 'CLEAN'], PRICES = [90, 140, 200, 280];
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function hex(i) { return COLORS[((num(i) % COLORS.length) + COLORS.length) % COLORS.length][1]; }
  function rgb(i) { var n = parseInt(hex(i).slice(1), 16); return [(n >> 16) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; }
  function names(last, number) { last = String(last || 'RL').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 9) || 'RL'; return [last + ' 1', last + ' ZERO', 'AIR ' + last, last + ' FLASH', 'THE ' + last, last.slice(0, 2) + (num(number) || 27), last + ' NIGHT SHIFT']; }
  function fresh(last, number) { return {name: names(last, number)[0], parts: {upper: 0, toe: 1, mark: 2, laces: 1, sole: 5}, look: 0, price: 140}; }
  // Who gets a shoe: a star in the NFL, or a college player everybody follows.
  function unlocked(o) { return o.pro ? num(o.star) >= 50 || !!o.deal : num(o.fans) >= 25000; }
  // Does it look like anything? Two or three colors beat one, and beat five.
  function taste(s) { var n = {}, p = s.parts; PARTS.forEach(function (q) { n[((num(p[q[0]]) % 14) + 14) % 14] = 1; }); n = Object.keys(n).length; return n === 3 ? 1.12 : n === 2 || n === 4 ? 1.04 : n === 1 ? 0.9 : 0.95; }
  // One week of sales. fans: followers, star 0-100, r 0-1.
  function week(s, fans, star, big, r) {
    var pull = {90: 1.5, 140: 1, 200: 0.62, 280: 0.36}[s.price] || 1, loud = clamp(num(s.hype, 60), 0, 140) / 100, units = Math.round((Math.sqrt(Math.max(0, fans)) * 3.2 + star * 14) * pull * loud * taste(s) * (0.8 + r * 0.4)), cut = Math.round(units * s.price * 0.07);
    s.hype = clamp(num(s.hype, 60) * 0.93 + (big ? 22 : 0), 8, 140); s.sold = num(s.sold) + units; s.made = num(s.made) + cut; return {units: units, cut: cut, out: units > 0 && loud > 1.15 && r > 0.4};
  }
  function drop(s) { s.hype = clamp(num(s.hype) + 45, 0, 140); s.drops = num(s.drops) + 1; }
  var api = {COLORS: COLORS, PARTS: PARTS, LOOKS: LOOKS, PRICES: PRICES, hex: hex, rgb: rgb, names: names, fresh: fresh, unlocked: unlocked, taste: taste, week: week, drop: drop};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27ShoeCore = api;
})(typeof window !== 'undefined' ? window : null);
