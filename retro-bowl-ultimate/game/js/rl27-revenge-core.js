/*
 * RL 27 revenge games: who you used to play for, and what they think of you
 * now. Plain code, no game objects (tests/rl27-locker.test.cjs).
 *
 * An old team: {pro, id, name, how, yrs}. how: 'left' (you walked), 'trade'
 * (they moved you), 'asked' (you asked out), 'cut'.
 */
(function (root) {
  'use strict';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function pick(l, r) { return l[Math.min(l.length - 1, Math.floor(r * l.length))]; }
  // How the building feels about you: 'love' gets a tribute video, 'hate' gets the other thing.
  function feel(e, rep) { var v = num(e.yrs, 1) * 14 + (num(rep, 50) - 50) * 0.5 + (e.titles ? 25 : 0) + ({left: -46, asked: -52, trade: 8, cut: 14}[e.how] || 0); return v >= 12 ? 'love' : 'hate'; }
  function note(list, e) { list = (list || []).filter(function (q) { return !(q.pro === e.pro && q.id === e.id); }); list.unshift(e); return list.slice(0, 8); }
  function find(list, pro, id) { return (list || []).filter(function (q) { return !!q.pro === !!pro && q.id === id; })[0] || null; }
  var SAY = {
    loveFan: ['I still have the jersey. I am wearing it under this one. Do not tell anybody.', 'Clap for him once. ONE time. Then hit him.', '{L} gave us everything he had. Welcome home, kid. Now lose.'],
    hateFan: ['We have been saving our voices for {L} since the schedule came out.', 'I burned that jersey. Then I bought another one so I could burn it again.', 'Every time {L} touches the ball I want him to hear about it.'],
    front: {left: 'He wanted out. Fine. Now he gets to see what he left.', asked: 'He asked for the door and we held it open for him.', trade: 'It was business. He is going to play like it was personal.', cut: 'We made a decision. We will find out if it was a good one.'},
    win: ['{L} walked back into that building and took the whole thing with him.', 'Somebody from {O} please explain to me why {L} does not play there anymore.', 'They let him go. THEY LET HIM GO.'],
    loss: ['{O} got the last laugh on {L} tonight.', 'They sang his name at the end. Not in a nice way.']
  };
  var ACTS = {wave: {t: 'WAVE TO THEM', love: {rep: 3, fans: 0.02, heat: -10, line: 'They stood up. All of them. You had to look at the ground for a second.'}, hate: {rep: 2, fans: 0.005, heat: 5, line: 'Somebody threw a hot dog. You waved at him, too.'}},
    ear: {t: 'HAND TO YOUR EAR', love: {rep: -3, fans: 0.02, heat: 12, line: 'The clapping stopped. Fast.'}, hate: {rep: -2, fans: 0.045, heat: 20, line: 'You could not hear yourself think. You smiled the whole time.'}},
    work: {t: 'GO TO WORK', love: {rep: 1, fans: 0, heat: 0, line: 'You tapped your chest once and buckled up.'}, hate: {rep: 2, fans: 0, heat: -5, line: 'You never looked up. That bothered them more than anything.'}}};
  function say(k, c, r) { return pick(SAY[k], r).replace(/\{L\}/g, c.last || 'He').replace(/\{O\}/g, c.them || 'them'); }
  var api = {feel: feel, note: note, find: find, say: say, SAY: SAY, ACTS: ACTS};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27RevengeCore = api;
})(typeof window !== 'undefined' ? window : null);
