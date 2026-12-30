const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const G = path.join(__dirname, '..', 'retro-bowl-ultimate', 'game'), read = f => fs.readFileSync(path.join(G, f), 'utf8');
const js = p => read('js/' + fs.readdirSync(path.join(G, 'js')).find(f => f.startsWith(p)));
test('every roster limit is 40', () => {
  assert.match(js('pe0e54eff250a5'), /ACTIVE = 24, CAP = 40/); assert.match(js('pb7bd4e3a3472d'), /limit=40;/); assert.match(js('pb572446f7c5bb'), /ROSTER_CAP = 40;/);
  assert.match(js('pa765a981e5f2c'), /cap: 40 /); assert.match(js('p96749ca52fcf5'), /slice\(0,40\)/); assert.match(read('js/rl27-find-core.js'), /cap: 40,/);
});
test('teams have 24 to 40 players, each with a real spot and sound ratings, nobody twice', () => {
  const S = 'QB RB WR WR WR TE OL OL OL OL OL DL DL DL DL OLB OLB MLB DB DB S S K P'.split(' '), num = JSON.parse(read('html5game/v2/numbers.json'));
  for (const f of ['nfl_rosters.csv', 'community_rosters.csv']) {
    const T = {}; read('html5game/v2/' + f).trim().split(/\r?\n/).slice(1).forEach(l => { const r = l.split(','); (T[r[14]] = T[r[14]] || []).push(r); });
    for (const u in T) {
      assert.ok(T[u].length >= 24 && T[u].length <= 40, u); const seen = new Set(T[u].slice(24).map(r => r[1] + ' ' + r[2])); assert.equal(seen.size, T[u].length - 24);
      T[u].slice(24).forEach(r => { assert.ok(S.includes(r[4])); for (let i = 5; i < 9; i++) assert.ok(+r[i] >= 1 && +r[i] <= +r[i + 4] && +r[i + 4] <= 10, r.join()); assert.ok((r[1] + ' ' + r[2]).toLowerCase().replace(/ (jr|iii)$/, '') in num, r[2]); assert.ok(!T[u].slice(0, 24).some(q => q[1] === r[1] && q[2] === r[2])); });
    }
  }
});
