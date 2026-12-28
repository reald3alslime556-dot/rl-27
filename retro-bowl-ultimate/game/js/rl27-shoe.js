/*
 * RL 27 signature cleats: design them, name them, wear them, sell them.
 *
 * Phone > MY STORY > SIGNATURE CLEATS. Launching puts them on your feet on the
 * field (rl27's own gear item, in the body color) and starts weekly sales:
 * more followers and big games sell more, and hype fades until you drop new
 * colors. Saved in journey.shoe27 {out, draft}. Rules: rl27-shoe-core.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27ShoeCore, S = root.RL27Stage, G = root.RBC27CareerGear, W = root.RBC27CareerSocial, A = root.RL27Story, rnd = Math.random; if (!H || !H.ui || !C || !K || !S || !G || !W || !W.earn || !A || root.RL27Shoe) return;
  var ui = H.ui, T = ui.text, B = ui.box, num = S.num, ID = 'signature-cleats', api = root.RL27Shoe = {of: function (x) { return x && x.j.shoe27 && x.j.shoe27.out || null; }, live: live};
  G.items[ID] = {name: 'SIGNATURE CLEATS', price: 0, slot: 'cleats', rgb: [1, 1, 1], deal: true};
  function live(x) { return !!(x && !x.preview && !x.setup && !x.j.retired && !x.j.after27 && (x.pro ? x.pro.player && !x.pro.retired : true)); }
  function social(x) { W.mood(x.s); return x.s.journey.social; }
  function star(x) { try { var d = social(x), q = x.pro, E = root.RL27EndorseCore; return q ? E.star({fame: x.s.clout, rep: d.rep, fans: d.fans, ovr: q.rating, start: q.player.start, pos: q.player.pos}) : Math.min(70, 25 + num(x.s.clout) * 0.4); } catch (_) { return 40; } }
  function deal(x) { try { return !!(x.pro && root.RL27Endorse && root.RL27Endorse.book(x).deals.some(function (d) { return root.RL27EndorseCore.brand(d.b).cat === 'cleats'; })); } catch (_) { return false; } }
  function open(x) { return !!api.of(x) || K.unlocked({pro: !!x.pro, star: star(x), fans: social(x).fans, deal: deal(x)}); }
  function last(x) { return String(x.pro && x.pro.player ? x.pro.player.name.split(' ').slice(1).join(' ') : C.get(x.p, 'lname') || x.s.lname || 'RL'); }
  function book(x) { var b = x.j.shoe27 || (x.j.shoe27 = {}); if (!b.draft) b.draft = b.out ? JSON.parse(JSON.stringify({name: b.out.name, parts: b.out.parts, look: b.out.look, price: b.out.price})) : K.fresh(last(x), (x.j.build || {}).number); return b; }
  function dress(x) { var o = api.of(x); if (o) G.items[ID].rgb = K.rgb(o.parts.upper); }
  function cash(n) { n = Math.round(n); return n >= 1e6 ? '$' + (n / 1e6).toFixed(2) + 'M' : n >= 1e4 ? '$' + Math.round(n / 1e3) + 'K' : '$' + n.toLocaleString('en-US'); }
  function big(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e4 ? Math.round(n / 1e3) + 'K' : Math.round(n).toLocaleString('en-US'); }
  root.setInterval(function () { try { if (root.room_get_name(root.g_pBuiltIn.get_current_room()) === 'rm_home') dress(H.context()); } catch (_) {} }, 3000);

  // ---- The shoe, on a 40 x 26 grid. u upper, t toe, m mark, l laces, s sole, k studs, d shade ------------------
  function cells(s) {
    var c = [], h = function (y, a, b, p) { c.push([a, y, b - a, 1, p]); };
    [[3, 5, 13], [4, 4, 14], [5, 4, 15], [6, 4, 17], [7, 4, 19], [8, 4, 21], [9, 4, 23], [10, 4, 26], [11, 4, 29], [12, 4, 32], [13, 4, 34], [14, 4, 35], [15, 4, 36], [16, 4, 36], [17, 5, 36]].forEach(function (r) { h(r[0], r[1], r[2], 'u'); });
    [[12, 29, 32], [13, 28, 34], [14, 27, 35], [15, 27, 36], [16, 27, 36], [17, 27, 36]].forEach(function (r) { h(r[0], r[1], r[2], 't'); }); h(2, 5, 12, 'd'); h(3, 5, 12, 'd'); c.push([4, 4, 2, 13, 'd']);
    [[6, 15], [8, 18], [10, 22], [11, 25]].forEach(function (r) { c.push([r[1] - 4, r[0], 5, 1, 'l']); }); h(18, 4, 37, 's'); h(19, 5, 36, 's'); [7, 12, 24, 30].forEach(function (x) { c.push([x, 20, 3, 3, 'k']); });
    var M = {0: [[11, 9, 6, 1], [10, 10, 6, 1], [9, 11, 5, 1], [11, 12, 6, 1], [13, 13, 4, 1], [12, 14, 4, 1], [11, 15, 3, 1], [10, 16, 2, 1]], 1: [[9, 11, 2, 6], [13, 11, 2, 6], [17, 12, 2, 5]], 2: [[7, 15, 18, 2], [8, 14, 4, 1], [14, 14, 5, 1], [21, 14, 3, 1], [9, 13, 2, 1], [16, 13, 2, 1], [16, 12, 1, 1], [9, 12, 1, 1]], 3: [[8, 10, 2, 2], [13, 13, 3, 2], [18, 11, 2, 1], [10, 15, 2, 1], [21, 15, 2, 2], [16, 16, 1, 1], [24, 13, 1, 1], [12, 8, 1, 1]], 4: [[10, 12, 7, 2]]}; (M[num(s.look)] || M[4]).forEach(function (r) { c.push(r.concat('m')); }); return c;
  }
  function ink(s, p) { return p === 'k' ? '#c9d2e0' : p === 'd' ? 'rgba(0,0,0,.22)' : K.hex(s.parts[{u: 'upper', t: 'toe', m: 'mark', l: 'laces', s: 'sole'}[p]]); }
  function icon(s, x, y, k) { return cells(s).map(function (r) { return B(x + r[0] * k, y + r[1] * k, r[2] * k + 0.2, r[3] * k + 0.2, ink(s, r[4])); }).join(''); }
  function paint(s, x, y, k) { var g = S.g; cells(s).forEach(function (r) { g.fillStyle = ink(s, r[4]); g.fillRect(x + r[0] * k, y + r[1] * k, r[2] * k + 0.3, r[3] * k + 0.3); }); }

  // ---- Pages -------------------------------------------------------------------------------------------------------
  A.add({t: 'SIGNATURE CLEATS', page: 'shoe', show: function (x) { return !x.setup && !x.j.retired; }, line: function (x) { var o = api.of(x); return o ? o.name + ': ' + big(num(o.sold)) + ' pairs sold, ' + cash(num(o.made)) + ' for you' : open(x) ? 'A brand wants to make yours. Design it' : x.pro ? 'Needs 50 star power or a cleat deal' : 'Needs 25K followers'; }, unread: function (x) { return !api.of(x) && open(x) ? 1 : 0; }});
  H.page('shoe', function (x) {
    if (!live(x)) return {title: 'SIGNATURE CLEATS', extra: B(60, 80, 360, 60) + ui.para('Cleats come with playing.', 78, 98, 326, 2, 8)}; if (!open(x)) return {title: 'SIGNATURE CLEATS', extra: B(60, 80, 360, 74) + ui.para(x.pro ? 'A shoe company will call when you have 50 star power or a cleat deal. You are at ' + star(x) + '.' : 'A shoe company will call when you have 25,000 followers. You have ' + Math.round(social(x).fans).toLocaleString('en-US') + '.', 78, 98, 326, 3, 8)};
    var o = api.of(x); if (!o) return design(x);
    var out = B(8, 34, 226, 197) + icon(o, 18, 62, 5.1) + T(o.name, 12, 40, 218, 20, o.name.length > 13 ? 10 : 13, ui.gold, 'center') + T('$' + o.price + ' A PAIR', 12, 196, 218, 14, 9, '#fff', 'center') + T((K.LOOKS[o.look] || '') + '   ' + (num(o.drops) + 1) + (num(o.drops) ? ' COLORWAYS' : ' COLORWAY'), 12, 212, 218, 13, 7, ui.muted, 'center');
    [['PAIRS SOLD', big(num(o.sold)), '#fff'], ['YOU HAVE MADE', cash(num(o.made)), ui.green], ['LAST WEEK', o.last ? big(o.last.units) + ' PAIRS   ' + cash(o.last.cut) : 'JUST LAUNCHED', '#fff']].forEach(function (r, i) { out += B(242, 34 + i * 34, 230, 31) + T(r[0], 250, 34 + i * 34, 90, 31, 7, ui.muted) + T(r[1], 330, 34 + i * 34, 134, 31, 10, r[2], 'right'); });
    out += B(242, 138, 230, 40) + T('HYPE', 250, 142, 60, 13, 8, ui.muted) + T(o.hype >= 110 ? 'SOLD OUT EVERYWHERE' : o.hype >= 70 ? 'EVERYBODY WANTS THEM' : o.hype >= 35 ? 'STEADY' : 'GOING COLD', 310, 142, 154, 13, 8, o.hype >= 70 ? ui.green : o.hype >= 35 ? ui.gold : '#ffa28f', 'right') + ui.bar(250, 161, 214, 7, Math.min(100, o.hype), 100, o.hype >= 70 ? ui.green : ui.gold);
    out += ui.para('Big games and new colors keep the hype up. They are on your feet every game.', 246, 184, 222, 3, 7, ui.muted); return {title: 'SIGNATURE CLEATS', extra: out, footer: H.button('NEW COLORWAY (1 TIME)', 272, 238, 200, 28, x.time >= 1 ? function () { H.open('shoeDesign'); } : null, 'rbc-ui-pick')};
  });
  H.page('shoeDesign', function (x) { return design(x); });
  function design(x) {
    var b = book(x), d = b.draft, list = K.names(last(x), (x.j.build || {}).number), out = B(8, 34, 206, 197) + icon(d, 13, 58, 4.8) + T(d.name, 12, 38, 198, 18, d.name.length > 13 ? 9 : 12, ui.gold, 'center') + T('ON THE FIELD THEY SHOW THE BODY COLOR', 12, 212, 198, 14, 6, ui.muted, 'center');
    function row(i, a, v, chip, go) { var y = 34 + i * 25; out += B(220, y, 252, 23) + T(a, 228, y, 62, 23, 7, ui.muted) + H.button('<', 288, y + 1, 26, 21, function () { go(-1); H.save(); H.refresh(); }, 'j-tab', false, {'aria-label': a + ' back'}) + (chip ? B(322, y + 5, 14, 13, chip) : '') + T(v, chip ? 342 : 318, y, chip ? 98 : 124, 23, v.length > 13 ? 7 : 8, '#fff', chip ? 'left' : 'center') + H.button('>', 444, y + 1, 26, 21, function () { go(1); H.save(); H.refresh(); }, 'j-tab', false, {'aria-label': a + ' next'}); }
    function turn(l, v, n) { var i = l.indexOf(v); return l[((i < 0 ? 0 : i) + n + l.length) % l.length]; }
    row(0, 'NAME', d.name, '', function (n) { d.name = turn(list, d.name, n); }); K.PARTS.forEach(function (p, i) { row(i + 1, p[1], K.COLORS[((d.parts[p[0]] % 14) + 14) % 14][0], K.hex(d.parts[p[0]]), function (n) { d.parts[p[0]] = ((num(d.parts[p[0]]) + n) % 14 + 14) % 14; }); });
    row(6, 'STYLE', K.LOOKS[d.look], '', function (n) { d.look = (d.look + n + K.LOOKS.length) % K.LOOKS.length; }); row(7, 'PRICE', '$' + d.price, '', function (n) { d.price = turn(K.PRICES, d.price, n); });
    return {title: b.out ? 'NEW COLORWAY' : 'DESIGN YOUR CLEATS', extra: out, footer: H.button(b.out ? 'DROP THEM' : 'LAUNCH THEM', 292, 238, 180, 28, b.out && x.time < 1 ? null : function () { launch(x); }, 'rbc-ui-pick')};
  }
  function launch(x) {
    var b = book(x), d = JSON.parse(JSON.stringify(b.draft)), again = !!b.out, F = root.RL27Fans, L = last(x); if (again && !H.spend(1)) return; if (again) { Object.assign(b.out, d); K.drop(b.out); } else b.out = Object.assign(d, {hype: 85, sold: 0, made: 0, drops: 0});
    var w = G.wardrobe(x.s); if (w.owned.indexOf(ID) < 0) w.owned.push(ID); w.equipped.cleats = ID; x.s.gear = w; dress(x); if (F) { F.add(x.s, [{kind: 'fan', mood: 'win', who: '@touchdown_tina', tag: '', text: again ? 'NEW ' + b.out.name + ' COLORS. My wallet is crying.' : 'The ' + b.out.name + ' is REAL and I have been in line since 4 AM.'}, {kind: 'kid', mood: 'good', who: '@futureQB_eli', tag: '', text: 'mom said if i get straight As i can get the ' + b.out.name}]); F.apply(x.s, {fans: F.shares(0.75, num(social(x).fans)), rep: 1}); } H.save();
    var o = b.out, crest = x.pro && x.pro.club >= 0 ? S.club(x.pro.club) : null, tone = crest ? '#' + crest.primary : K.hex(o.parts.mark); S.open({label: 'Shoe launch', done: function () { H.open('shoe'); }, scenes: [{hold: 1500, sound: 'win', enter: function () { S.confetti([K.hex(o.parts.upper), K.hex(o.parts.mark), '#ffe08a'], 80); }, draw: function (t) {
      var g = S.g, f = S.H - 46, k = S.pop(S.span(t, 200, 600)), bob = Math.sin(t / 500) * 3; S.hall(tone, 1.5, [S.W / 2]); g.fillStyle = '#1a1622'; g.fillRect(S.W / 2 - 96, f - 6, 192, 26); g.fillStyle = '#ffe08a'; g.fillRect(S.W / 2 - 96, f - 8, 192, 3); g.save(); g.translate(S.W / 2, f - 74 + bob); g.scale(k, k); paint(o, -20 * 5, -13 * 5, 5); g.restore(); S.crowd();
      S.word(o.name, S.W / 2, 24, 24, '#ffe08a', 'center', 400); S.fade(S.span(t, 700, 400), function () { S.word(again ? 'NEW COLORS. OUT NOW.' : 'THE FIRST ' + L.toUpperCase() + ' SHOE. OUT NOW.', S.W / 2, 46, 10, '#fff', 'center', 420); });
    }}]});
  }

  // ---- Every week -----------------------------------------------------------------------------------------------------
  H.week('rl27shoe', function (x) {
    var o = api.of(x); if (!o || !live(x)) return; dress(x); var E = root.RL27EndorseCore, q = x.pro, hot = false, d = social(x); if (q && q.finished) return; try { hot = q ? num((q.player.stats || {}).games) > num(o.games) && E.big(q.player.pos, q.player.last) : num(x.s.season && x.s.season.rating) - num(o.rt) >= 7; o.games = q ? num((q.player.stats || {}).games) : 0; o.rt = num(x.s.season && x.s.season.rating); } catch (_) {}
    var r = K.week(o, num(d.fans), star(x), hot, rnd()); o.last = {units: r.units, cut: r.cut}; if (r.cut > 0) W.earn(x.s, r.cut, 'SHOE SALES'); if (r.out && root.RL27Fans && rnd() < 0.5) root.RL27Fans.add(x.s, [{kind: 'crowd', mood: 'win', who: '@nachos_n_stats', tag: '', text: 'The ' + o.name + ' sold out in NINE MINUTES. I had it in my cart.'}]); if (H.news && r.out) H.news(x, 'SOLD OUT', o.name + ' moved ' + big(r.units) + ' pairs this week. ' + cash(r.cut) + ' for you.');
  });
})(typeof window !== 'undefined' ? window : globalThis);
