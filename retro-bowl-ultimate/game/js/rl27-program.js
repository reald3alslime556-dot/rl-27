/*
 * RL 27 PROGRAM: the one place in a dynasty for what this mod adds. Athletics Office >
 * PROGRAM (it took the TRADES button's spot; trades are the first row).
 *   RL27Program.add({id, t, d(m), n(m): badge or 0, when(m), open(m)})
 *   RL27Program.page(draw) shows a page: draw(ui) returns html, ui.btn(label, fn, x, y, w, h).
 */
(function (root) {
  'use strict';
  var R = root.RBC27, UI, F = root.RL27Find, doc = root.document; if (!R || !R.officeButtons || root.RL27Program) return;
  var rows = [], page = null, acts = [], now = null, api = root.RL27Program = {add: function (o) { rows.push(o); }, page: show, menu: menu, close: close, coach: coach, get open() { return !!now; }};
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  // A college dynasty with you as a coach, not a career, not the NFL.
  function coach(m) { var A = root.RBC27Recruiting; try { return !!(m && m.gmlteamlist && A && A.coachDynasty(m) && !m.rbHS && !R.online() && !(root.RBC27Career && root.RBC27Career.playerSeason && root.RBC27Career.playerSeason(m))); } catch (_) { return false; } }
  function setup() {
    UI = root.RBC27UI; if (!UI || !doc) return false; if (page) return true; var css = doc.createElement('style');
    css.textContent = '#rl27-program{z-index:99994;--rbc-gp:min(100vw / 480,100vh / 270)}@supports(height:100dvh){#rl27-program{--rbc-gp:min(100vw / 480,100dvh / 270)}}#rl27-program .p-t{position:absolute;display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#rl27-program .p-w{position:absolute;white-space:normal;line-height:1.35}#rl27-program .p-b{position:absolute;background:#0004}#rl27-program .p-b i{display:block;height:100%}'; doc.head.appendChild(css);
    page = doc.createElement('div'); page.id = 'rl27-program'; page.className = 'rbc-ui-screen'; page.style.display = 'none'; doc.body.appendChild(page);
    page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-p]'), f = b && !b.disabled && acts[Number(b.getAttribute('data-p'))]; if (f) f(); }); ['keydown', 'keyup', 'keypress', 'pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }, {passive: true}); }); return true;
  }
  var kit = {
    t: function (s, x, y, w, h, size, color, al) { return '<div class="p-t" style="' + UI.at(x, y, w, h) + ';font-size:' + UI.gp(size || 9) + (color ? ';color:' + color : '') + (al ? ';justify-content:' + al : '') + '">' + UI.esc(String(s)) + '</div>'; },
    w: function (s, x, y, w, size, color) { return '<div class="p-w" style="' + UI.at(x, y, w) + ';font-size:' + UI.gp(size || 8) + (color ? ';color:' + color : '') + '">' + UI.esc(String(s)) + '</div>'; },
    box: function (x, y, w, h, c) { return '<div class="p-b" style="' + UI.at(x, y, w, h) + (c ? ';background:' + c : '') + '"></div>'; },
    bar: function (x, y, w, h, pct, c) { return '<div class="p-b" style="' + UI.at(x, y, w, h) + ';background:#0008"><i style="width:' + Math.max(0, Math.min(100, pct)) + '%;background:' + (c || '#7fe08a') + '"></i></div>'; },
    img: function (src, x, y, w, h) { return src ? '<img alt="" draggable="false" src="' + src + '" style="position:absolute;object-fit:contain;image-rendering:pixelated;' + UI.at(x, y, w, h) + '">' : ''; },
    stars: function (n, x, y, w, h) { return '<div class="p-t" style="' + UI.at(x, y, w, h) + '">' + UI.stars(n) + '</div>'; },
    btn: function (label, fn, x, y, w, h, cls) { acts.push(fn); var a = {'data-p': acts.length - 1, style: UI.at(x, y, w, h) + ';font-size:' + UI.gp(Math.min(9, (w - 8) / Math.max(1, label.length) * 1.05))}; if (!fn) a.disabled = 'disabled'; return UI.button(UI.esc(label), {cls: (cls || '') + (fn ? '' : ' rbc-ui-off'), attrs: a}); }
  };
  function show(title, draw, back) {
    if (!setup()) return false; now = {title: title, draw: draw, back: back}; page.style.setProperty('--rbc-ui-fill', 'var(--rbu-fill,#0b3069)'); page.style.display = 'flex'; acts = [];
    var body = draw(kit); acts.push(function () { var b = now.back; if (b) b(); else close(); }); page.innerHTML = '<div class="rbc-ui-stage">' + UI.header(title, {badges: false}) + body + UI.icon('back', {label: 'Back', attrs: {'data-p': acts.length - 1, style: UI.at(6, 232, 32, 31)}}) + '</div>'; return true;
  }
  function close() { if (page) { page.style.display = 'none'; page.innerHTML = ''; } now = null; }
  function menu() {
    var m = R.master(); show('PROGRAM', function (k) {
      var list = rows.filter(function (r) { try { return !r.when || r.when(m); } catch (_) { return false; } }); return list.map(function (r, i) { var y = 42 + i * 60, n = 0, d = ''; try { d = r.d(m); n = r.n ? r.n(m) : 0; } catch (e) { console.warn('[RL27] program', e); } return k.box(10, y, 460, 54) + k.t(r.t, 20, y + 6, 330, 20, 13, '#ffe577') + k.w(d, 20, y + 28, 346, 7, '#d4e6fa') + k.btn(n ? 'OPEN (' + n + ')' : 'OPEN', function () { r.open(m); }, 372, y + 11, 88, 32); }).join('');
    });
  }
  if (F) api.add({id: 'trades', t: 'TRADES', d: function () { return 'Trade for any player in the country before week 9.'; }, open: function () { close(); F.open(); }});
  R.officeButtons.add('rl27Trades', {text: 'Program', x: 230, y: 42, xscale: 1.95, when: function () { var m = R.master(); return coach(m) && !(num(m.gmlintro) > 0); }, click: menu});
  root.setInterval(function () { try { if (now && !/^rm_(frontoffice|home)$/.test(root.room_get_name(root.g_pBuiltIn.get_current_room()))) close(); } catch (_) {} }, 700);
})(typeof window !== 'undefined' ? window : globalThis);
