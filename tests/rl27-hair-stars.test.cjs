'use strict';
const test = require('node:test'), assert = require('node:assert/strict'), path = require('path');
const K = require(path.join(__dirname, '../retro-bowl-ultimate/game/js/rl27-hair-stars.js'));
test('face scan hair comes after the regular cuts and its numbers stay put', () => {
  assert.equal(K.STARS, 29); assert.equal(K.COUNT, K.FIRST + K.STYLES.length); assert.equal(K.style(K.STARS).name, 'JEANTY'); assert.equal(K.style(K.STARS + 49).name, 'SMITH');
  const l = K.STYLES.slice(20); assert.equal(l.length, 88); assert.equal(new Set(l.map(s => s.name)).size, 88); assert.ok(l.every(s => s.star) && !K.STYLES.slice(0, 20).some(s => s.star));
});
test('every one fits the portrait', () => K.STYLES.slice(20).forEach(s => { s.rows.forEach(r => assert.match(r, /^[#o+dflxyz.]{23}(.{6})?$/, s.name)); assert.ok(s.top >= 0 && s.top + s.rows.length <= 23, s.name); if (s.rows.join('').match(/[xyz]/)) assert.equal(s.dye.length, 3, s.name); }));
