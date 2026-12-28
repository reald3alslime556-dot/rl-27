/*
 * RL 27 family: your little brother (or your son, once you have retired) comes
 * up behind you. Plain rules and words (tests/rl27-after.test.cjs).
 *
 * k = {kind: 'bro'|'son', name, last, pos, skill 0-100, ceil, bond 0-100, stage:
 *      'kid'|'hs'|'col'|'pro'|'done', yr (year in this stage, 1-4), school,
 *      club, stats: [], log: []}
 */
(function (root) {
  'use strict';
  var FIRST = ['Jaylen', 'Micah', 'Tre', 'Eli', 'Zion', 'Cam', 'Dre', 'Noah', 'Kobe', 'Isaiah', 'Theo', 'Rome'], POS = ['QB', 'RB', 'WR', 'LB', 'DB'], GRADE = {hs: ['', 'FRESHMAN', 'SOPHOMORE', 'JUNIOR', 'SENIOR'], col: ['', 'TRUE FRESHMAN', 'SOPHOMORE', 'JUNIOR', 'SENIOR']};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function pick(l, r) { return l[Math.min(l.length - 1, Math.floor(r * l.length))]; }
  function make(kind, last, rnd) { return {kind: kind, name: pick(FIRST, rnd()), last: last, pos: pick(POS, rnd()), skill: 28 + Math.round(rnd() * 14), ceil: 54 + Math.round(rnd() * 44), bond: 55, stage: kind === 'son' ? 'kid' : 'hs', yr: 1, school: '', club: -1, stats: [], log: []}; }
  function stars(k) { var s = k.stage === 'hs' || k.stage === 'kid' ? num(k.skill) + (4 - k.yr) * 5 : k.skill; return s >= 74 ? 5 : s >= 62 ? 4 : s >= 50 ? 3 : s >= 38 ? 2 : 1; }
  function grade(k) { return k.stage === 'kid' ? ['', 'AGE 8', 'AGE 10', 'AGE 12'][k.yr] || 'AGE 12' : k.stage === 'hs' ? 'HIGH SCHOOL ' + GRADE.hs[k.yr] : k.stage === 'col' ? k.school.toUpperCase() + ' ' + GRADE.col[k.yr] : k.stage === 'pro' ? 'NFL YEAR ' + k.yr : 'RETIRED'; }
  // What you can do together. One of them a week.
  var DO = {
    train: {t: 'TRAIN WITH HIM', d: '1 TIME. He gets better, faster', time: 1, skill: [0.4, 1.4], bond: 2, say: ['He threw up twice and asked for one more set.', 'You taught him the move that got you drafted. He did it better.', 'He beat you in a sprint. You said you slipped. You did not slip.']},
    watch: {t: 'GO TO HIS GAME', d: '1 TIME. He looks for you in the stands', time: 1, skill: [0, 0.4], bond: 7, say: ['He pointed at you after the touchdown. Everybody turned around.', 'You signed forty autographs. You only watched him.', 'He played the best game of his life. He said it was the socks.']},
    talk: {t: 'CALL HIM', d: 'FREE. How is he really doing?', time: 0, skill: [0, 0], bond: 3, say: ['Forty minutes. Ten of them were about football.', 'He said he is fine. He was not fine. Now he is a little better.', 'He wanted to know if you were ever scared. You told him the truth.']},
    push: {t: 'BE HARD ON HIM', d: 'FREE. He may hate you for it', time: 0, skill: [0.6, 2], bond: -8, say: ['He did not say goodbye. He was on the field at six the next morning.', 'You heard your old coach come out of your mouth.', 'He told your mom. Your mom called you.']}
  };
  function act(k, id, rnd) { var o = DO[id], up = o.skill[0] + rnd() * (o.skill[1] - o.skill[0]), room = clamp((num(k.ceil) - num(k.skill)) / 30, 0.15, 1); up = Math.round(up * room * 10) / 10; k.skill = clamp(num(k.skill) + up, 1, 99); k.bond = clamp(num(k.bond) + o.bond, 0, 100); return {up: up, bond: o.bond, line: pick(o.say, rnd())}; }
  // His season, in one line. Better players get bigger numbers.
  function line(k, rnd) {
    var q = clamp(num(k.skill) / 70, 0.25, 1.35) * (0.8 + rnd() * 0.4), g = k.stage === 'hs' ? 0.8 : 1, n = function (v) { return Math.max(0, Math.round(v * q * g)); };
    return k.pos === 'QB' ? n(3100).toLocaleString('en-US') + ' YDS, ' + n(27) + ' TD' : k.pos === 'RB' ? n(1250).toLocaleString('en-US') + ' YDS, ' + n(13) + ' TD' : k.pos === 'WR' ? n(1050).toLocaleString('en-US') + ' YDS, ' + n(10) + ' TD' : k.pos === 'LB' ? n(98) + ' TKL, ' + n(6) + ' SACKS' : n(55) + ' TKL, ' + n(5) + ' INT';
  }
  // A year goes by. Returns what happened: 'grow' | 'choose' (pick a college) | 'draft' | 'quit' | 'end'.
  function year(k, rnd) {
    k.stats.unshift({s: k.stage, y: k.yr, t: k.stage === 'kid' ? '' : line(k, rnd)}); k.stats = k.stats.slice(0, 6); var grow = (k.stage === 'hs' ? 3.6 : k.stage === 'kid' ? 2 : k.stage === 'col' ? 3.4 : k.yr < 5 ? 2.5 : -3) * (0.6 + rnd() * 0.8) * (0.8 + num(k.bond) / 250); k.skill = clamp(num(k.skill) + (grow > 0 ? grow * clamp((num(k.ceil) - k.skill) / 26, 0.1, 1.1) : grow), 1, 99); k.skill = Math.round(k.skill * 10) / 10; k.bond = clamp(num(k.bond) - 4, 0, 100);
    if (k.stage === 'kid') { if (++k.yr > 3) { k.stage = 'hs'; k.yr = 1; } return 'grow'; }
    if (k.stage === 'hs') { if (k.yr >= 4) return 'choose'; k.yr++; return 'grow'; }
    if (k.stage === 'col') { if (k.yr >= 4 || k.yr === 3 && k.skill >= 74) return k.skill >= 60 ? 'draft' : 'quit'; k.yr++; return 'grow'; }
    if (k.stage === 'pro') { k.yr++; return k.yr > 8 && k.skill < 66 || k.yr > 13 ? 'end' : 'grow'; } return 'end';
  }
  function round(k, r) { var v = num(k.skill) + (r - 0.5) * 10; return v >= 82 ? 1 : v >= 75 ? 2 : v >= 69 ? 3 : v >= 63 ? 5 : 7; }
  // Does he take your advice? The closer you are, the more he listens.
  function listens(k, r) { return r < 0.25 + num(k.bond) / 100 * 0.65; }
  var api = {FIRST: FIRST, POS: POS, DO: DO, make: make, stars: stars, grade: grade, act: act, line: line, year: year, round: round, listens: listens, pick: pick};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (root) root.RL27FamilyCore = api;
})(typeof window !== 'undefined' ? window : null);
