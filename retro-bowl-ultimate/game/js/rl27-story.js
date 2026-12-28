/*
 * RL 27 MY STORY: one page with everything that is about you and not about
 * this week (reel, shows, shoe, family, life after football). Each feature
 * adds its own line: RL27Story.add({t, page, show(x), line(x), go(x)}).
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, items = [], at = 0; if (!H || !H.ui || root.RL27Story) return; var ui = H.ui, T = ui.text;
  function all(x) { return items.filter(function (i) { try { return !i.show || i.show(x); } catch (_) { return false; } }); }
  root.RL27Story = {unread: function (x) { return all(x).reduce(function (n, i) { try { return n + (i.unread ? Number(i.unread(x)) || 0 : 0); } catch (_) { return n; } }, 0); }, add: function (i) { if (i.first) items.unshift(i); else items.push(i); }, links: function (x) { var n = all(x); return n.length ? [['MY STORY', n.slice(0, 3).map(function (i) { return i.t.toLowerCase().replace(/^./, function (c) { return c.toUpperCase(); }); }).join(', '), 'story27']] : []; }, items: all};
  root.RL27Story.add({t: 'RINGS', page: 'rings', show: function (x) { return !x.setup && (x.j.titles27 || []).some(function (t) { return t.ring; }); }, line: function (x) { return (x.j.titles27 || []).filter(function (t) { return t.ring; }).length + ' in the case'; }});
  H.page('story27', function (x) {
    var l = all(x), n = 5, pages = Math.max(1, Math.ceil(l.length / n)), out = ''; at = Math.min(at, pages - 1); l.slice(at * n, at * n + n).forEach(function (i, k) { var d = ''; try { d = i.line ? i.line(x) : ''; } catch (_) {} out += H.button(ui.cell(T(i.t, 12, 4, 380, 16, 11, '#fff') + (i.unread && i.unread(x) ? T('NEW', 400, 4, 52, 16, 8, ui.green, 'right') : '') + T(d, 12, 20, 440, 12, 7, ui.muted)), 8, 36 + k * 39, 464, 36, function () { if (i.go) i.go(x); else H.open(i.page); }, 'j-tab', true, {'aria-label': i.t}); });
    return {title: 'MY STORY', extra: out, footer: pages > 1 ? H.button('MORE', 366, 238, 106, 28, function () { at = (at + 1) % pages; H.refresh(); }, 'j-tab') : ''};
  });
})(typeof window !== 'undefined' ? window : globalThis);
