const test = require('node:test'), assert = require('node:assert/strict'), fs = require('node:fs'), path = require('node:path');
const js = path.join(__dirname, '../retro-bowl-ultimate/game/js'), P = require(path.join(js, 'rl27-pace.js'));
const src = fs.readFileSync(path.join(js, fs.readdirSync(js).find(f => f.startsWith('p7982'))), 'utf8');
const nums = re => re.exec(src).slice(1).map(Number);
test('linemen are only turned loose once the ball is in the open', () => {
  assert.ok(!P.loose({qb: true, run: false, wide: 10, past: -5})); assert.ok(P.loose({qb: true, run: true, wide: 0, past: -3})); assert.ok(P.loose({qb: true, wide: 100, past: -5}));
  assert.ok(!P.loose({qb: false, past: -3, wide: 20})); assert.ok(P.loose({qb: false, past: 4, wide: 20}));
});
test('with the same rating the positions stay in the right order', () => {
  const [a, b] = nums(/function chasePace\(runSpeed\) \{ return (-?[\d.]+) \+ ([\d.]+)/), [qa, qb] = nums(/var QB_RUN = \[([\d.]+), ([\d.]+)\]/);
  for (let r = 5; r <= 8.1; r += 0.5) { const wr = 0.075 + 0.009 * r, rb = 0.072 + 0.009 * r, lb = 0.06 + 0.009 * r, dl = a + b * r, ol = 0.035 + 0.0038 * r; assert.ok(wr > rb && rb > lb && lb > dl && dl > ol, String(r)); }
  const run = r => Math.max(0.055 + 0.006 * r, qa + qb * r); assert.ok(run(8.08) > 0.06 + 0.009 * 8.08 && run(8.08) < 0.072 + 0.009 * 8.08); assert.ok(run(5) < 0.06 + 0.009 * 5);
});
