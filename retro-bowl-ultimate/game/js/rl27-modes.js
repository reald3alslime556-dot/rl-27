/*
 * RL 27 GAME MODES: everything that is not career, coach mode or an exhibition, on a
 * page of its own so the main menu stays clean. RL27Modes.add({id, t, d, c, art, open})
 * puts a tile here. The modes' own pages open on top of this one, so BACK lands here.
 */
(function (root) {
  'use strict';
  var U = root.RBC27UI, doc = root.document; if (!U || root.RL27Modes) return; var list = [], page = null, api = root.RL27Modes = {add: function (m) { list = list.filter(function (q) { return q.id !== m.id; }); list.push(m); list.sort(function (a, b) { return (a.n || 50) - (b.n || 50); }); if (up()) draw(); }, open: open, close: close, get list() { return list; }};
  function up() { return !!page && page.style.display !== 'none'; }
  function box(x, y, w, h, c) { return '<i style="position:absolute;pointer-events:none;' + U.at(x, y, w, h) + ';background:' + c + '"></i>'; }
  function T(t, x, y, w, s, c, al) { return '<span style="position:absolute;pointer-events:none;white-space:nowrap;overflow:hidden;' + U.at(x, y, w, s + 5) + ';font-size:' + U.gp(s) + ';line-height:' + U.gp(s + 5) + ';color:' + (c || '#fff') + ';text-align:' + (al || 'left') + '">' + U.esc(String(t)) + '</span>'; }
  // Small pictures: rows of letters, one letter a pixel, a color for each.
  function art(m) { var c = doc.createElement('canvas'), g = c.getContext('2d'), r = m.art; c.width = r[0].length; c.height = r.length; r.forEach(function (row, y) { row.split('').forEach(function (k, x) { if (m.ink[k]) { g.fillStyle = m.ink[k]; g.fillRect(x, y, 1, 1); } }); }); return c.toDataURL('image/png'); }
  function draw() {
    var out = box(0, 0, 480, 30, '#000') + T('GAME MODES', 12, 7, 220, 13, '#ffd45a') + T('NO SEASON. JUST PLAY.', 200, 10, 200, 7.5, '#cbc4df', 'right') + box(0, 30, 480, 1.5, '#ff7a1f') + U.button('BACK', {attrs: {'data-m': 'back', style: U.at(412, 5, 60, 20) + ';font-size:' + U.gp(7)}});
    list.forEach(function (m, i) { var x = 12 + i % 3 * 154, y = 42 + Math.floor(i / 3) * 104; out += U.button('', {attrs: {'data-m': i, 'aria-label': m.t + '. ' + m.d, style: U.at(x, y, 148, 96) + ';background:#151a30;overflow:hidden'}}) + box(x + 2, y + 2, 144, 50, m.c) + (m.img ? '<img alt="" src="' + m.img + '" style="position:absolute;pointer-events:none;object-fit:contain;image-rendering:pixelated;' + U.at(x + 42, y + 4, 64, 46) + '">' : m.art ? '<img alt="" src="' + (m.src || (m.src = art(m))) + '" style="position:absolute;pointer-events:none;object-fit:contain;image-rendering:pixelated;' + U.at(x + 34, y + 5, 80, 44) + '">' : '') + T(m.t, x + 4, y + 57, 140, 11, '#fff', 'center') + T(m.d, x + 4, y + 76, 140, 6.5, '#ffbf6b', 'center') + (m.fresh ? box(x + 112, y + 6, 30, 12, '#1f6b52') + T('NEW', x + 112, y + 7, 30, 6.5, '#fff', 'center') : ''); });
    page.innerHTML = '<div class="rbc-ui-stage">' + out + '</div>';
  }
  function open() {
    if (!page) {
      page = doc.createElement('div'); page.id = 'rl27-modes'; page.className = 'rbc-ui-screen'; page.setAttribute('role', 'dialog'); page.setAttribute('aria-label', 'Game modes'); page.style.cssText = 'z-index:2147483000;--rbc-ui-fill:#0b0e1c;background:#0b0e1c;color:#fff';
      page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-m]'), k = b && b.getAttribute('data-m'); if (!b) return; if (k === 'back') return close(); try { list[Number(k)].open(); } catch (x) { console.warn('[RL27] mode', x); } });
      ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'keydown', 'keyup'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); doc.body.appendChild(page);
    }
    page.style.display = 'flex'; draw();
  }
  function close() { if (page) { page.style.display = 'none'; page.innerHTML = ''; } }
  // A game started: out of the way.
  root.setInterval(function () { if (!up()) return; var h = doc.getElementById('rbc-home'); if (!h || !h.isConnected || !h.offsetWidth) close(); }, 300);
  var SKINS = {k: '#0a0c12', b: '#8a5a3c', t: '#e8b48c', w: '#f4f4f8', o: '#ff7a1f', y: '#ffd45a', g: '#3fbf7f', r: '#d8344a', u: '#2f6fd8', s: '#9aa0b4', n: '#5b3a22', d: '#23283c'};
  function press(id) { return function () { var b = doc.querySelector(id); if (b) b.click(); }; }
  api.add({id: 'ot7', n: 10, t: 'OT7', d: '7 ON 7 TOURNAMENTS', c: '#101408', img: 'html5game/ot7/logo.png', open: press('#rbh-play-ot7')});
  api.add({id: 'one', n: 20, t: '1-ON-1', d: 'CPU OR ONLINE', c: '#1d3f6b', ink: SKINS, art: ['....................', '....uu........rr....', '...uuuu......rrrr...', '...ubbk......ktrr...', '...ubb........ttr...', '....bb........tt....', '...uuuu......rrrr...', '..uuwuuu....rrrwrr..', '..buwuub.nn.trrwrt..', '..b.uu.b.....r.rr.t.', '....ww........ww....', '...w..w......w..w...', '...b..b......t..t...', '..kk..kk....kk..kk..'], open: function () { root.RL27OneOne.open(); }});
  api.add({id: 'legends', n: 40, t: 'LEGENDS', d: 'THE GREATS, ONE GAME', c: '#4a1420', ink: SKINS, art: ['........y........', '........y........', '.......yyy.......', '.......yyy.......', 'yyyyyyyyyyyyyyyyy', '..yyyyyyyyyyyyy..', '....yyyyyyyyy....', '....yyyyyyyyy....', '...yyyyy.yyyyy...', '...yyy.....yyy...', '..yy.........yy..'], open: function () { root.RL27Specials.open('legends'); }});
  api.add({id: 'mascots', n: 50, t: 'MASCOTS', d: 'BIG HEADS, BIG HITS', c: '#1c4a34', ink: SKINS, art: ['..nn........nn..', '.nnnn......nnnn.', '.nbbnnnnnnnnbbn.', '..nnnnnnnnnnnn..', '..nnnnnnnnnnnn..', '..nwknnnnnnwkn..', '..nkknnnnnnkkn..', '..nnnnbbbbnnnn..', '..nnnbbkkbbnnn..', '...nnbbbbbbnn...', '...nnnbrrbnnn...', '....nnnnnnnn....', '..oooooooooooo..', '.oooowwoowwoooo.'], open: function () { root.RL27Specials.open('mascots'); }});
})(typeof window !== 'undefined' ? window : globalThis);
