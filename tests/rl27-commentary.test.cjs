'use strict';
// Run: node --test tests/*.test.cjs
const test = require('node:test');
const assert = require('node:assert');
const K = require('../retro-bowl-ultimate/game/js/rl27-commentary-core.js');

const first = () => 0;
const base = {player: 'Smith', team: 'Georgia', other: 'Alabama', score: '24-21', clock: '0:42', game: '', kind: ''};
const say = (e, fits) => K.announcer(first, fits)(Object.assign({}, base, e));

test('swing reads the score before the play', () => {
  assert.equal(K.swing(21, 24, 6), 'goahead');
  assert.equal(K.swing(21, 21, 6), 'goahead');
  assert.equal(K.swing(18, 24, 6), 'tying');
  assert.equal(K.swing(0, 24, 6), 'trailing');
  assert.equal(K.swing(28, 7, 6), 'rout');
  assert.equal(K.swing(7, 3, 6), '');
});
test('fixtures are recognised, biggest stakes first', () => {
  assert.deepEqual(K.gameKind({cat: 'f', name: 'College Football Playoff National Championship', rivalry: 'IRON BOWL'}),
    {kind: 'title', name: 'National Championship'});
  assert.equal(K.gameKind({cat: 'cc', name: 'Pac-12 Conference Championship Game'}).name, 'Pac-12 Championship');
  assert.equal(K.gameKind({cat: 'po', mid: '1.01'}).kind, 'title');
  assert.equal(K.gameKind({cat: 'po', mid: '4.02'}).kind, 'playoff');
  assert.equal(K.gameKind({cat: 'b', name: 'Texas Bowl'}).kind, 'bowl');
  assert.deepEqual(K.gameKind({rivalry: 'BATTLE OF THE BRAZOS'}), {kind: 'rivalry', name: 'Battle of the Brazos'});
  assert.equal(K.gameKind({}).kind, '');
});
test('created player, title game, late go-ahead score', () => {
  const e = {type: 'td', mine: true, late: true, swing: 'goahead', kind: 'title', player: 'Jay Cole'};
  assert.equal(K.keys(e)[0], 'td.mine.goahead.late');
  const line = say(e);
  assert.match(line, /Jay Cole/); assert.match(line, /0:42/);
});
test('a late winner is credited at the final whistle', () => {
  assert.match(say({type: 'final', winner: true, margin: 3}), /Smith wins it for Georgia, 24-21/);
  assert.match(say({type: 'final', winner: true, margin: 3, kind: 'title'}), /Smith wins the title/);
  assert.match(say({type: 'final', margin: 3}), /^Final: Georgia, 24-21/);
});
test('lines needing a missing name are skipped, never shown with a gap', () => {
  for (const type of ['td', 'int', 'fumble', 'sack', 'final', 'fg'])
    for (const kind of ['', 'title', 'bowl', 'rivalry', 'semi', 'playoff'])
      for (const late of [false, true])
        for (const swing of ['', 'goahead', 'tying', 'trailing', 'rout']) {
          const line = say({type, kind, late, swing, close: true, player: '', margin: 3, winner: late});
          assert.ok(line, type); assert.doesNotMatch(line, /[{}]|undefined|null/);
        }
});
test('ordinary moments are left to the game', () => {
  assert.equal(say({type: 'open'}), '');
  assert.equal(say({type: 'miss'}), '');
  assert.equal(say({type: 'drive', margin: 3, close: true}), '');
});
test('lines do not repeat until the list runs out', () => {
  const a = K.announcer(first), e = Object.assign({}, base, {type: 'td'});
  assert.equal(new Set([a(e), a(e), a(e)]).size, 3);
  assert.ok(a(e));
});
test('lines too wide for the screen are not used', () => {
  assert.ok(say({type: 'td'}, t => t.length < 20).length < 20);
});

const fs = require('node:fs'), path = require('node:path');
globalThis.document = undefined;
require('../retro-bowl-ultimate/game/js/rl27-voice.js');
const V = globalThis.RL27Voice;
const DIR = path.join(__dirname, '../retro-bowl-ultimate/game/html5game/sound/rl27');

test('every clip in the lists is on disk, and every file is used', () => {
  const named = new Set([V.CALLS, V.ANALYST, V.STAGES, V.ANSWERS].flatMap(t => Object.values(t).flat()).concat(Object.values(V.TEAMS), Object.values(V.GAMES), Object.values(V.AGAINST).flat(), Object.values(V.MARKS.first).flat(), V.MARKS.then.flatMap(t => Object.values(t)), ['tt-', 'tp-', 'tw-'].flatMap(k => Object.values(V.TEAMS).map(n => n.replace('t-', k)))));
  const disk = fs.readdirSync(DIR).filter(f => f.endsWith('.mp3')).map(f => f.replace('.mp3', ''));
  assert.deepEqual([...named].sort(), disk.sort());
});
test('the voice matches the moment', () => {
  assert.equal(V.pick({type: 'td', mine: true, late: true, swing: 'goahead'}, V.CALLS), 'td-mine-late');
  assert.equal(V.pick({type: 'final', kind: 'title', margin: 3}, V.CALLS), 'final-title');
  assert.equal(V.pick({type: 'open'}, V.CALLS), 'open');
  assert.match(V.pick({type: 'int'}, V.CALLS), /^int/);
  assert.equal(V.pick({type: 'drive', margin: 3}, V.CALLS), '');
  assert.equal(V.pick({type: 'half', margin: 3}, V.ANALYST), '');
});
test('incomplete passes: the down and the clock pick the call', () => {
  const pick = e => V.pick(Object.assign({type: 'inc', margin: 0}, e), V.CALLS);
  assert.equal(pick({down: 4}), 'inc-fourth');
  assert.equal(pick({down: 3}), 'inc-third');
  assert.equal(pick({down: 1, late: true, close: true, margin: 4}), 'inc-needed');
  assert.equal(pick({down: 1, late: true, close: true, margin: -4}), 'inc-clock');
  assert.equal(pick({down: 1, streak: 3}), 'inc-streak');
  assert.equal(pick({down: 1, yards: 40}), 'inc-deep');
  assert.match(pick({down: 2}), /^inc\d$/);
  assert.equal(say({type: 'inc', down: 1, margin: 0}), '');       // no words for a routine miss
  assert.match(say({type: 'inc', down: 4, margin: 0}), /Georgia ball/);
});
test('jersey numbers suit the position and never change', () => {
  globalThis.RBC27 = {};
  require('../retro-bowl-ultimate/game/js/rl27-touchdown.js');
  const n = globalThis.RL27Touchdown.numberFor;
  for (let i = 0; i < 500; i++) {
    const qb = n('Player ' + i, 'QB'), wr = n('Player ' + i, 'WR'), ol = n('Player ' + i, 'OL');
    assert.ok(qb >= 1 && qb <= 19); assert.ok(wr >= 1 && wr <= 19 || wr >= 80 && wr <= 89); assert.ok(ol >= 50 && ol <= 79);
    assert.equal(qb, n('Player ' + i, 'QB'));
  }
});
test('ordinary catches, runs and snaps have calls', () => {
  const C = globalThis.RL27CommentaryCore || require('../retro-bowl-ultimate/game/js/rl27-commentary-core.js');
  assert.equal(C.keys({type: 'catch', down: 3, first: true, yards: 9})[0], 'catch.first');
  assert.equal(C.keys({type: 'catch', down: 1, yards: 30})[0], 'catch.deep');
  assert.equal(C.keys({type: 'catch', down: 1, yards: 4})[0], 'catch');
  const say = C.announcer();
  for (const type of ['snap', 'run', 'catch']) assert.ok(say({type, player: 'Smith', team: 'Ohio State'}));
  assert.ok(say({type: 'snap', player: '', team: 'Ohio State'}));
});

test('practice, drills, camp and spring games stay silent, to the last whistle', () => {
  const vm = require('node:vm'), fs = require('node:fs'), path = require('node:path');
  const dir = path.join(__dirname, '../retro-bowl-ultimate/game/js/');
  let session = null, online = false; const master = {gmlgamepractice: 0}, field = {gmlteam_score: [0, 0]}, game = {gmlteam_score: [0, 0]};
  let now = field;
  const w = {console, Math, WeakSet, Map, Date, RL27CommentaryCore: {}, RBC27CareerStart: {practice: () => session},
    RBC27: {master: () => master, controller: () => now, online: () => online, on: () => true, feature() {}, hook() {}, layer() {}}};
  w.window = w; vm.runInNewContext(fs.readFileSync(dir + 'rl27-commentary.js', 'utf8'), w);
  const quiet = w.RL27Commentary.practice;
  assert.equal(quiet(), false);
  session = {event: 'spring'}; assert.equal(quiet(), true);
  session = null; assert.equal(quiet(), true, 'the career forgets the session before the match is gone');
  now = game; assert.equal(quiet(), false, 'the next real game has its booth back');
  master.gmlgamepractice = 2; assert.equal(quiet(), true);
  assert.match(fs.readFileSync(dir + 'rl27-celebrations.js', 'utf8'), /RL27Commentary\.practice\(c\)/);
});
