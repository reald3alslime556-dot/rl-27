'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const G = path.join(__dirname, '../retro-bowl-ultimate/game'), D = path.join(G, 'html5game/sound/rl27');
const K = require(path.join(G, 'js/rl27-commentary-core.js')), S = require(path.join(G, 'js/rl27-storm-core.js'));
function voice() {
  const w = {RL27CommentaryCore: K, setTimeout, console};
  new Function('window', fs.readFileSync(path.join(G, 'js/rl27-voice.js'), 'utf8'))(w); return w.RL27Voice;
}
const V = voice(), has = n => fs.existsSync(path.join(D, n + '.mp3'));

test('every clip in the tables is recorded, and every team has a name and a touchdown call', () => {
  for (const t of [V.CALLS, V.ANALYST, V.STAGES, V.ANSWERS]) for (const k in t) for (const n of t[k]) assert.ok(has(n), n);
  const names = new Set(Object.values(V.TEAMS)); assert.equal(names.size, 104);
  for (const n of names) { for (const k of ['t-', 'tt-', 'tp-', 'tw-']) assert.ok(has(n.replace('t-', k)), k + n); }
});
test('a game winner beats every other touchdown call', () => {
  const e = {type: 'td', walkoff: true, late: true, swing: 'goahead', mine: true, count: 3, kind: 'title', stage: 'super', spoken: 'Cowboys', yards: 70};
  assert.equal(K.keys(e, V.CALLS)[0], 'td.walkoff'); assert.equal(V.special(e, V.STAGES), 'sp-super-win'); assert.equal(V.special(Object.assign({}, e, {stage: '', kind: ''}), V.STAGES), ''); assert.equal(V.team(e), 'tw-cowboys');
  assert.equal(K.keys({type: 'fg', walkoff: true, swing: 'goahead', late: true}, V.CALLS)[0], 'fg.walkoff');
});
test('a team gets its own call, then the plain one, then the general ones', () => {
  const e = {type: 'td', spoken: 'Georgia'}; assert.deepEqual([1, 2, 3, 4].map(() => V.team(e)), ['tt-georgia', 'tp-georgia', '', 'tt-georgia']);
  assert.equal(V.team({type: 'td', spoken: 'Nowhere Tech'}), ''); assert.equal(V.team({type: 'td', spoken: '49ers'}), 'tt-niners');
  assert.equal(V.team({type: 'td', spoken: 'Bears', late: true, swing: 'goahead'}), ''); assert.deepEqual(V.named(e, 'tt-georgia'), ['tt-georgia']);
});
test('one-handed catches have their own call', () => { assert.deepEqual(K.keys({type: 'great', how: 'one'}, V.CALLS), ['great.one', 'great']); assert.deepEqual(K.keys({type: 'great', how: 'toe'}, V.CALLS), ['great']); });
test('bowls and rivalries are welcomed by name', () => {
  const w = (game, o) => V.welcome(Object.assign({type: 'open', game}, o));
  assert.equal(w("Duke's Mayo Bowl", {stage: 'bowl', kind: 'bowl'}), 'bn-dukes-mayo'); assert.equal(w('Rose Bowl Game', {stage: 'semi', bowl: 'rose'}), 'sp-rose');
  const r = {kind: 'rivalry'}; assert.equal(w('Iron Bowl', r), 'rv-iron-bowl'); assert.equal(w("World's Largest Outdoor Cocktail Party", r), 'rv-cocktail-party'); assert.equal(w('Clean, Old-Fashioned Hate', r), 'rv-clean-old-fashioned-hate'); assert.equal(w('', r), '');
  assert.equal(w('Super Bowl', {stage: 'super', kind: 'title'}), '');
  const list = fs.readFileSync(path.join(G, 'html5game/v2/Rivalries_CO.txt'), 'utf8').split(/\r?\n/).map(l => l.split('\t')[2] || ''), comps = fs.readFileSync(path.join(G, 'html5game/v2/Competitions_CO.txt'), 'utf8').split(/\r?\n/).filter(l => !/^\/\//.test(l)).map(l => l.split('\t'));
  const heard = new Set(list.map(n => w(n, r)).concat(comps.map(c => w(c[1], {stage: 'bowl', kind: 'bowl'})))); for (const n of Object.values(V.GAMES)) assert.ok(heard.has(n), n + ' matches no game');
  for (const c of comps) if (/ Bowl( Game| Classic)?$/.test(c[1]) && c.slice(2).includes('1') && !/^(Rose|Sugar|Peach|Orange|Fiesta|Cotton|Quick Lane|LA|Guaranteed Rate|LendingTree|Bahamas|Cheez-It|Rate) /.test(c[1])) assert.ok(w(c[1], {stage: 'bowl', kind: 'bowl'}), c[1]);
});
test('rivalry games have their own calls, the first one every time', () => {
  for (const t of ['td', 'int', 'sack', 'hit', 'open', 'final']) assert.match(voice().special({type: t, kind: 'rivalry'}, voice().STAGES) || 'x', /./);
  const v = voice(); assert.match(v.special({type: 'td', kind: 'rivalry'}, v.STAGES), /^sp-riv-td/); const b = voice(); assert.match(b.special({type: 'int', stage: 'natl', kind: 'title'}, b.STAGES), /^sp-natl-int/);
});
test('a line links the two teams, and it fits the game', () => {
  const v = voice(), vs = o => v.named(Object.assign({type: 'open', spoken: 'Florida', spokenOther: 'Florida State'}, o), 'open').find(n => /^vs-/.test(n)); let last = '';
  for (let i = 0; i < 40; i++) { const n = vs({}); assert.ok(v.AGAINST.any.includes(n)); assert.notEqual(n, last); last = n; assert.ok(v.AGAINST.rivalry.includes(last = vs({kind: 'rivalry'}))); assert.ok(['vs-all', 'vs-title'].includes(last = vs({stage: 'super', kind: 'title'}))); }
});
test('storming the field: upsets only', () => {
  const t = (rank, power) => ({rank, power});
  assert.equal(S.upset(t(0, 70), t(3, 90), 27, 24), 'top5'); assert.equal(S.upset(t(0, 70), t(20, 80), 27, 24), 'ranked'); assert.equal(S.upset(t(20, 80), t(12, 85), 27, 24), 'ranked');
  assert.equal(S.upset(t(0, 70), t(3, 90), 20, 24), ''); assert.equal(S.upset(t(4, 90), t(8, 88), 27, 24), ''); assert.equal(S.upset(t(3, 90), t(0, 70), 27, 24), '');
  assert.equal(S.upset(t(0, 60), t(0, 80), 7, 3), 'underdog'); assert.equal(S.upset(t(0, 70), t(0, 78), 7, 3), ''); assert.equal(S.upset(t(0, 70), t(0, 80), 7, 3, true), 'underdog');
});
