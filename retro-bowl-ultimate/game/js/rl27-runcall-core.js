/*
 * RL 27 run calls: when the booth counts down the yard lines and when a beaten
 * tackler is worth a shout. Plain rules, no game objects (tests/rl27-runcall.test.cjs).
 */
(function (root) {
  'use strict';
  var MARKS = [50, 40, 30, 20, 10, 5];
  // The yard line he just crossed, or 0. was, now: yards to the goal line.
  function crossed(was, now) {
    for (var i = MARKS.length - 1; i >= 0; i--) if (was > MARKS[i] && now <= MARKS[i]) return MARKS[i];
    return 0;
  }
  // Is this a breakaway? ran: yards since he got the ball. gain: past the line.
  // ahead: the nearest free tackler in front of him, in yards.
  function away(o) { return o.ahead > 4 && (o.ran >= 12 || o.pass && o.gain >= 18 && o.ran >= 2); }
  // Which call a beaten tackler gets. how: truck, break, arm, miss.
  // beaten: tacklers beaten on this run, this one included. hits: how many of those were contact.
  function call(how, beaten, hits) { return beaten >= 3 || hits >= 2 ? 'multi' : how; }
  var api = {MARKS: MARKS, crossed: crossed, away: away, call: call};
  root.RL27RunCallCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
