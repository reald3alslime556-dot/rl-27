/*
 * RL 27: how good a game was, big games at night (nicknames) and the job a new coach
 * gives you. Plain code (tests/rl27-role.test.cjs). rl27-lights.js and rl27-role.js use it.
 *
 * A line is what career mode keeps: {yds, td, rushYds, rushTd, rec, carries, int, sacks, tackles, pbu, blocks, fg...}
 */
(function (root) {
  'use strict';
  function n(l, k) { var v = Number(l && l[k]); return Number.isFinite(v) ? v : 0; }
  function unit(pos) { return pos === 'EDGE' ? 'DL' : pos === 'S' ? 'DB' : pos === 'P' ? 'K' : pos; }
  // 90 and up is a big game, whatever you play.
  function score(pos, l) {
    pos = unit(pos); if (pos === 'QB') return n(l, 'yds') / 2.6 + (n(l, 'td') + n(l, 'rushTd')) * 18 + n(l, 'rushYds') / 2 - n(l, 'int') * 15; if (pos === 'RB') return n(l, 'rushYds') + n(l, 'yds') * 0.8 + (n(l, 'td') + n(l, 'rushTd')) * 20 - n(l, 'fumbles') * 20;
    if (pos === 'WR' || pos === 'TE') return n(l, 'yds') * (pos === 'TE' ? 1.25 : 1) + n(l, 'td') * 20 + n(l, 'rec') * 3 - n(l, 'fumbles') * 20; if (pos === 'OL') return n(l, 'blocks') * 14; if (pos === 'K') return n(l, 'fg') * 28 + n(l, 'xp') * 8 - (n(l, 'fga') - n(l, 'fg')) * 15;
    return n(l, 'tackles') * 9 + n(l, 'sacks') * 32 + n(l, 'int') * 40 + n(l, 'pbu') * 14 + n(l, 'returnTd') * 40 + n(l, 'fumbles') * 20 - n(l, 'tdAllowed') * 15;
  }
  var BIG = 90;
  function say(pos, l) { // his night in a few words
    pos = unit(pos); var o = [], add = function (v, a, b) { if (v) o.push(v + ' ' + (v === 1 && b ? b : a)); };
    if (pos === 'QB') { add(n(l, 'yds'), 'YDS'); add(n(l, 'td') + n(l, 'rushTd'), 'TD'); add(n(l, 'int'), 'INT'); } else if (pos === 'RB') { add(n(l, 'rushYds') + n(l, 'yds'), 'YDS'); add(n(l, 'td') + n(l, 'rushTd'), 'TD'); } else if (pos === 'WR' || pos === 'TE') { add(n(l, 'rec'), 'CATCHES', 'CATCH'); add(n(l, 'yds'), 'YDS'); add(n(l, 'td'), 'TD'); } else if (pos === 'OL') add(n(l, 'blocks'), 'BLOCKS', 'BLOCK'); else if (pos === 'K') add(n(l, 'fg'), 'FG'); else { add(n(l, 'tackles'), 'TACKLES', 'TACKLE'); add(n(l, 'sacks'), 'SACKS', 'SACK'); add(n(l, 'int'), 'INT'); }
    return o.slice(0, 3).join(', ') || 'QUIET NIGHT';
  }

  // ---- Under the lights ----------------------------------------------------------------------------------------------
  var NEED = 3, NICKS = {any: ['SHOWTIME', 'NIGHT SHIFT', 'MIDNIGHT', 'THE LATE SHOW', 'AFTER DARK', 'MAIN EVENT', 'THE CLOSER'], QB: ['THE CONDUCTOR'], RB: ['THE NIGHT TRAIN'], WR: ['HEADLINER'], TE: ['HEADLINER'], DL: ['THE NIGHTMARE'], LB: ['THE NIGHTMARE'], DB: ['CURFEW'], OL: ['THE NIGHT WATCH'], K: ['THE CLOCK']};
  function fresh() { return {g: 0, w: 0, big: 0, log: []}; }
  function nicks(pos, seed) { var l = (NICKS[unit(pos)] || []).concat(NICKS.any), out = [l[0]], i = Math.abs(Math.floor(Number(seed) || 0)); while (out.length < 3) { var v = l[1 + i % (l.length - 1)]; if (out.indexOf(v) < 0) out.push(v); i += 2; if (i > 900) break; } return out; }
  function clean(s) { return String(s || '').toUpperCase().replace(/[^A-Z0-9 .'-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16); }
  function level(b) { return Math.min(3, Math.floor((b && b.big || 0) / 2)); } // two big nights a level
  function night(b, e) { // e: {pos, line, won, foe, y, k}. Same game twice counts once.
    if (b.log[0] && b.log[0].k === e.k) return null; var v = Math.round(score(e.pos, e.line)), big = v >= BIG, was = level(b), named = !b.nick && b.big < NEED; b.g++; if (e.won) b.w++; if (big) b.big++; b.log.unshift({k: e.k, y: e.y, f: e.foe, t: say(e.pos, e.line), w: e.won ? 1 : 0, b: big ? 1 : 0}); b.log = b.log.slice(0, 12); if (big && named && b.big >= NEED) b.ask = 1; return {big: big, v: v, up: level(b) > was, name: !!b.ask};
  }

  // ---- A new coach, a new job ------------------------------------------------------------------------------------------
  // d: what he says it is. goal/ok: a good game in it. fx: what the role does on the field.
  var ROLES = {
    QB: [{id: 'air', t: 'LET IT FLY', d: 'We are throwing it. A lot.', goal: '200 passing yards', ok: function (l) { return n(l, 'yds') >= 200; }, fx: {}, film: 'throw'}, {id: 'safe', t: 'PROTECT THE BALL', d: 'Do not lose us games. Win us the close ones.', goal: 'A touchdown and no picks', ok: function (l) { return n(l, 'td') >= 1 && !n(l, 'int'); }, fx: {}, film: 'throw'}, {id: 'legs', t: 'USE YOUR LEGS', d: 'If it is not there, take off.', goal: '30 rushing yards', ok: function (l) { return n(l, 'rushYds') >= 30; }, fx: {fast: 0.05}, film: 'run'}],
    RB: [{id: 'bell', t: 'BELL COW', d: 'You are the offense. Get in the ice tub now.', goal: '12 carries', ok: function (l) { return n(l, 'carries') >= 12; }, fx: {play: 'run', k: 0.35}, film: 'run'}, {id: 'space', t: 'OUT OF THE BACKFIELD', d: 'I want you catching it in space.', goal: '30 receiving yards', ok: function (l) { return n(l, 'yds') >= 30; }, fx: {play: 'pass', k: 0.2, reach: 0.08}, film: 'catch'}, {id: 'hammer', t: 'THE HAMMER', d: 'Short yardage. Goal line. You.', goal: 'A rushing touchdown', ok: function (l) { return n(l, 'rushTd') >= 1; }, fx: {power: 0.12}, film: 'run'}],
    WR: [{id: 'deep', t: 'TAKE THE TOP OFF', d: 'You run past people. That is the job.', goal: '70 receiving yards', ok: function (l) { return n(l, 'yds') >= 70; }, fx: {fast: 0.05}, film: 'catch'}, {id: 'chain', t: 'MOVE THE CHAINS', d: 'Third down belongs to you.', goal: '5 catches', ok: function (l) { return n(l, 'rec') >= 5; }, fx: {reach: 0.1, play: 'pass', k: 0.15}, film: 'catch'}, {id: 'red', t: 'END ZONE GUY', d: 'Inside the 20 I am only looking at you.', goal: 'A touchdown catch', ok: function (l) { return n(l, 'td') >= 1; }, fx: {reach: 0.1}, film: 'catch'}],
    TE: [{id: 'safe', t: 'SAFETY BLANKET', d: 'When he is in trouble, he finds you.', goal: '4 catches', ok: function (l) { return n(l, 'rec') >= 4; }, fx: {reach: 0.1, play: 'pass', k: 0.12}, film: 'catch'}, {id: 'seam', t: 'UP THE SEAM', d: 'You are too fast for linebackers. Prove it.', goal: '50 receiving yards', ok: function (l) { return n(l, 'yds') >= 50; }, fx: {fast: 0.05}, film: 'catch'}, {id: 'red', t: 'END ZONE GUY', d: 'Inside the 20 I am only looking at you.', goal: 'A touchdown catch', ok: function (l) { return n(l, 'td') >= 1; }, fx: {reach: 0.1}, film: 'catch'}],
    OL: [{id: 'ground', t: 'GROUND AND POUND', d: 'We run it behind you until they quit.', goal: '4 blocks', ok: function (l) { return n(l, 'blocks') >= 4; }, fx: {play: 'run', k: 0.3}, film: 'block'}, {id: 'wall', t: 'THE WALL', d: 'Nobody touches the quarterback. Nobody.', goal: '3 blocks and a win', ok: function (l, w) { return n(l, 'blocks') >= 3 && !!w; }, fx: {}, film: 'block'}],
    DL: [{id: 'rush', t: 'GET THE QUARTERBACK', d: 'Pin your ears back. Every down.', goal: 'A sack', ok: function (l) { return n(l, 'sacks') >= 1; }, fx: {fast: 0.05}, film: 'sack'}, {id: 'run', t: 'STOP THE RUN', d: 'Hold the point. Let them come to you.', goal: '4 tackles', ok: function (l) { return n(l, 'tackles') >= 4; }, fx: {power: 0.12}, film: 'tackle'}],
    LB: [{id: 'run', t: 'SEE BALL, HIT BALL', d: 'Everything between the tackles is yours.', goal: '5 tackles', ok: function (l) { return n(l, 'tackles') >= 5; }, fx: {power: 0.12}, film: 'tackle'}, {id: 'rush', t: 'BLITZ', d: 'We are sending you. They will know. It will not matter.', goal: 'A sack', ok: function (l) { return n(l, 'sacks') >= 1; }, fx: {fast: 0.05}, film: 'sack'}, {id: 'drop', t: 'TAKE AWAY THE MIDDLE', d: 'Drop, read his eyes, go get it.', goal: 'A pick or a pass broken up', ok: function (l) { return n(l, 'int') + n(l, 'pbu') >= 1; }, fx: {reach: 0.1}, film: 'pick'}],
    DB: [{id: 'lock', t: 'TAKE THEIR BEST MAN', d: 'Wherever he goes, you go.', goal: 'No touchdowns allowed', ok: function (l) { return !n(l, 'tdAllowed'); }, fx: {fast: 0.05}, film: 'pick'}, {id: 'hawk', t: 'BALL HAWK', d: 'Gamble. I will live with it.', goal: 'An interception', ok: function (l) { return n(l, 'int') >= 1; }, fx: {reach: 0.12}, film: 'pick'}, {id: 'hill', t: 'COME DOWNHILL', d: 'I need you in the run game.', goal: '4 tackles', ok: function (l) { return n(l, 'tackles') >= 4; }, fx: {power: 0.12}, film: 'tackle'}],
    K: [{id: 'sure', t: 'AUTOMATIC', d: 'Do not miss.', goal: 'Make every field goal', ok: function (l) { return n(l, 'fga') > 0 && n(l, 'fg') >= n(l, 'fga'); }, fx: {}, film: 'throw'}, {id: 'more', t: 'POINTS EVERY DRIVE', d: 'We cross midfield, you are up.', goal: '2 field goals', ok: function (l) { return n(l, 'fg') >= 2; }, fx: {}, film: 'throw'}]
  };
  // Made-up coordinators. Real coaches are never given words here.
  var MEN = ['Gil Haverford', 'Russ Tillery', 'Dante Prewitt', 'Cole Brannigan', 'Otis Wexler', 'Terrence Vickery', 'Hank Dellarosa', 'Emmett Sorrell'], MASTER = 3;
  function roles(pos) { return ROLES[unit(pos)] || ROLES.LB; }
  function role(pos, id) { return roles(pos).filter(function (r) { return r.id === id; })[0] || null; }
  // The answers: take it, talk him into the job you want, or prove him wrong.
  function talks(trust) { return Math.max(0.15, Math.min(0.85, 0.25 + (Number(trust) || 50) / 160)); }
  function give(pos, was, r) { var l = roles(pos).filter(function (q) { return q.id !== was; }); return l[Math.min(l.length - 1, Math.floor(r * l.length))]; }
  function game(b, pos, l, won, k) { // null: that one is already counted
    var r = role(pos, b.id); if (!r || b.k === k) return null; b.k = k; b.g = (b.g || 0) + 1; var ok = !!r.ok(l, won), was = b.hit || 0; if (ok) b.hit = was + 1; return {ok: ok, mastered: ok && was + 1 === MASTER};
  }
  var api = {score: score, BIG: BIG, NEED: NEED, say: say, fresh: fresh, nicks: nicks, clean: clean, level: level, night: night, ROLES: ROLES, MEN: MEN, MASTER: MASTER, roles: roles, role: role, talks: talks, give: give, game: game, unit: unit};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27RoleCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
