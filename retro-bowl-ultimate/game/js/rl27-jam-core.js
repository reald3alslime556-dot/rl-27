/*
 * RL 27 press coverage: the odds. Plain numbers (tests/rl27-jam.test.cjs).
 * me = your corner, him = the receiver: {speed, strength, skill} on the 1-10 bars.
 */
(function (root) {
  'use strict';
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  // Five yards past the line is as far as hands are legal. steps: how long after the snap the button works.
  var T = {reach: 62, legal: 104, steps: 105, lunge: 280, touch: 16, off: 26};
  var LEVEL = [0, 0.1, 0.03, -0.04, -0.09];
  // Was it on time? Perfect with him an arm's length off; early from far away, late once he is on top of you.
  function good(gap) { return gap < 10 ? 0.45 : gap <= 30 ? 1 : clamp(1 - (gap - 30) / 32, 0, 1); }
  // trait: + he hates contact, - he is too strong for it. row: snaps in a row you have pressed him.
  function win(me, him, o) { return clamp(0.4 + (me.strength + me.skill - him.strength - (him.speed + him.skill) / 2) * 0.035 + 0.24 * o.good + (o.trait || 0) + (LEVEL[o.level] || 0) - 0.05 * Math.min(4, o.row || 0), 0.08, 0.93); }
  // You won it. Does he go down?
  function ground(me, him, g) { return g < 0.4 ? 0 : clamp(0.14 + 0.26 * g + (me.strength - him.strength) * 0.045, 0.05, 0.62); }
  var DOWN = {jamback: {ms: 1550, t: 'PUT HIM ON HIS BACK!'}, jamface: {ms: 1550, t: 'INTO THE DIRT!'}, jamroll: {ms: 1650, t: 'BURIED HIM!'}, jamsit: {ms: 1350, t: 'SAT HIM DOWN!'}};
  var UP = {stand: {ms: 760, t: 'STOOD HIM UP!'}, ride: {ms: 780, t: 'RODE HIM OUTSIDE!'}, turn: {ms: 720, t: 'TURNED HIM AROUND!'}};
  function pick(set, roll, last) { var l = Object.keys(set).filter(function (k) { return k !== last; }); return l[Math.min(l.length - 1, Math.floor(roll * l.length))]; }
  var api = {T: T, good: good, win: win, ground: ground, DOWN: DOWN, UP: UP, pick: pick}; root.RL27JamCore = api; if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
