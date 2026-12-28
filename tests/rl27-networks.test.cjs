const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path');
const game = path.join(__dirname, '../retro-bowl-ultimate/game'), {NETS, SHAPES, OPEN, of} = require(path.join(game, 'js/rl27-networks.js'));
const ctx = calls => new Proxy({}, {get: (o, k) => k in o ? o[k] : k === 'createLinearGradient' ? () => ({addColorStop() {}}) : (...a) => { a.forEach(n => { if (typeof n === 'number') assert.ok(Number.isFinite(n), k + ' got ' + n); }); calls.push(k); }, set: (o, k, v) => { o[k] = v; return true; }});
const show = {pal: {base: [0, 33, 165], dark: [2, 12, 60], lit: [60, 90, 200], accent: [250, 70, 22]}, team: {name: 'Florida', mascot: 'Gators'}, gold: false};
test('every scoreboard the game can show has a look of its own', () => {
  const src = fs.readFileSync(path.join(game, 'js', fs.readdirSync(path.join(game, 'js')).find(f => f.startsWith('p04302'))), 'utf8');
  const list = /!\[([^\]]+)\]\.includes\(selectedStyle\)/.exec(src)[1].match(/\w+/g).concat('flosports', 'swactv', 'simple');
  list.forEach(s => assert.ok(NETS[s], s));
  assert.equal(new Set(list.map(s => NETS[s].wipe.toString())).size, list.length);
  assert.equal(new Set(list.map(s => NETS[s].face.toString())).size, list.length);
  assert.equal(new Set(list.map(s => [NETS[s].open, NETS[s].type, NETS[s].shape].join())).size, list.length);
  assert.equal(of('something new'), NETS.simple);
});
test('every look draws from the first frame to the last', () => {
  for (const [name, N] of Object.entries(NETS)) {
    assert.ok(SHAPES[N.shape] && OPEN[N.open], name);
    const b = {x: 10, y: 200, w: N.w, h: N.h}, hub = {x: 200, y: 190, w: 72, h: 60};
    for (let t = 0; t <= 5000; t += 40) { const c = ctx([]); N.face(c, show, b, t); N.edge(c, show, b, t); if (N.hubArt) N.hubArt(c, show, hub, t); if (N.back) N.back(c, show, b, t); if (N.glass) N.glass(c, show, b, t); if (t <= 1000) N.wipe(c, show, t, 480, 222); }
    for (let k = 0; k <= 1; k += 0.05) { const c = ctx([]); OPEN[N.open](c, b, k); SHAPES[N.shape](c, b); }
    assert.ok(N.w <= 480, name);
  }
});
