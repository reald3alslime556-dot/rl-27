/*
 * RL 27 signature release: build your own move off the line and name it.
 *
 * MORE > MY PLAYER > ROUTE RUNNING > MAKE YOUR OWN MOVE. Win ten releases first.
 * Three steps in a row, any order. What you pick decides who it beats: a pressing
 * corner, an even one or a soft one. It shows up in gold next to the other five,
 * plays out step by step on the field and levels up on its own.
 * Changing the steps starts it over; changing the name does not.
 * Saved in journey.routes27.sig {n, steps, y}. Rules: rl27-routes-core.js. Pictures of
 * each step: rl27-moves.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27RoutesCore, S = root.RL27Stage, M = root.RL27Moves, doc = root.document; if (!H || !H.ui || !C || !K || !K.mine || !S || !M || !M.sheet || root.RL27Signature) return;
  var ui = H.ui, U = root.RBC27UI, T = ui.text, B = ui.box, gold = '#ffda76', mint = '#77e0b1', dim = '#cbc4df', red = '#ffa28f', draft = null, api = root.RL27Signature = {link: link, after: after, get draft() { return draft; }};
  function book(x) { return x.j.routes27 || (x.j.routes27 = K.blank()); }
  function last(x) { return String(x.pro && x.pro.player ? x.pro.player.name.split(' ').slice(1).join(' ') : x.setup ? x.s.lname : C.get(x.p, 'lname') || x.s.lname || 'ME'); }
  function link(b) { var n = K.wins(b), s = b.sig; return s || n >= K.NEED ? H.button(s ? 'MY MOVE: ' + s.n : 'MAKE YOUR OWN MOVE', 262, 238, 210, 28, function () { draft = null; H.open('signature27'); }, 'rbc-ui-pick') : T('Win ' + (K.NEED - n) + ' more ' + (K.NEED - n === 1 ? 'release' : 'releases') + ' to make your own move.', 156, 238, 314, 28, 8, dim, 'right'); }

  // ---- The little man who shows it to you ----------------------------------------------------------------------
  var sheets = {}, loop = 0;
  // The step drawings use the game's stand-in colors; put your own team on him.
  var tone = null;
  function rgb(h) { var n = parseInt(String(h || '').replace('#', ''), 16) || 0; return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function dress(x) { var a = '#24407a', b = '#f4f4f8', f; try { f = x.pro ? S.club(x.pro.club) : null; var t = f || root.RL27Rival.colors(x, {uid: Number(x.m.gmlmyteam_id), club: -1}) || {}; a = t.primary || t.shirt || t.home || a; b = t.secondary || t.pants || b; } catch (_) {} var key = a + b; if (tone && tone.key === key) return; var A = rgb(a), W = rgb(b), dark = A.map(function (v) { return Math.round(v * 0.7); }), skin = [150, 98, 66]; try { var d = S.face({map: x.p, pos: x.pos, state: x.s}).getContext('2d').getImageData(16, 18, 1, 1).data; if (d[3]) skin = [d[0], d[1], d[2]]; } catch (_) {} tone = {key: key, map: {ff0000: A, '800000': W, '0000ff': skin, '9e9e9e': [150, 156, 170], '8080ff': A, '808080': dark, ff00ff: W, '000080': A, '00ff00': [240, 240, 246], ffff00: [28, 30, 38]}}; sheets = {}; }
  function sheet(k) { if (sheets[k]) return sheets[k]; var q = M.sheet(k), g = q.img.getContext('2d'), d = g.getImageData(0, 0, q.img.width, q.img.height), p = d.data; for (var i = 0; i < p.length; i += 4) if (p[i + 3]) { var c = tone && tone.map[('00000' + (p[i] << 16 | p[i + 1] << 8 | p[i + 2]).toString(16)).slice(-6)]; if (c) { p[i] = c[0]; p[i + 1] = c[1]; p[i + 2] = c[2]; } } g.putImageData(d, 0, 0); return sheets[k] = q; }
  function show() {
    var c = doc.getElementById('rl27-sigview'); loop = 0; if (!c || !draft) return; loop = root.requestAnimationFrame(show); var g = c.getContext('2d'), now = Date.now(), list = draft.steps, len = list.map(function (k) { return k === 'spin' ? 420 : sheet(k).ms; }), all = len[0] + len[1] + len[2] + 700, t = now % all, i = 0;
    while (i < 3 && t > len[i]) t -= len[i++]; g.imageSmoothingEnabled = false; g.clearRect(0, 0, c.width, c.height);
    for (var y = 0; y < c.height; y += 4) for (var x = 0; x < c.width; x += 4) { g.fillStyle = y < 78 ? (x + y) % 8 ? '#17351f' : '#1a3b23' : (x * 7 + y * 3) % 20 < 4 ? '#2f7a36' : '#2a6e31'; g.fillRect(x, y, 4, 4); }
    g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(0, 76, c.width, 3); g.fillStyle = '#4a7dff'; g.fillRect(64, 79, 2, c.height); g.fillStyle = 'rgba(0,0,0,.3)'; g.fillRect(66, 124, 44, 5);
    var k = i < 3 ? list[i] : 'head', q = sheet(k === 'spin' ? 'swim' : k), n = q.img.height, f = i < 3 ? k === 'spin' ? 0 : Math.min(q.frames - 1, Math.floor(t / len[i] * q.frames)) : 0, flip = k === 'spin' && i < 3 && Math.cos(t / 420 * Math.PI * 4) < 0, z = 3;
    g.save(); g.translate(88, 128); if (flip) g.scale(-1, 1); g.drawImage(q.img, f * n, 0, n, n, -22 * z, -36 * z, n * z, n * z); g.restore();
    [0, 1, 2].forEach(function (j) { g.fillStyle = j === i ? '#ffd45a' : 'rgba(255,255,255,.35)'; g.fillRect(148 + j * 14, 118, 10, 6); });
  }
  function turn(l, v, n) { var i = l.indexOf(v); return l[((i < 0 ? 0 : i) + n + l.length) % l.length]; }
  function keep() { var i = doc.getElementById('rl27-signame'); if (i && draft) draft.n = i.value; }
  function open(x) { var b = book(x), no = (x.j.build || {}).number; return b.sig ? {n: b.sig.n, steps: b.sig.steps.slice()} : {n: K.names(last(x), no)[0], steps: ['jab', 'hesi', 'burst']}; }
  H.page('signature27', function (x) {
    var b = book(x); if (!b.sig && K.wins(b) < K.NEED) return {title: 'SIGNATURE RELEASE', extra: B(60, 80, 360, 60) + ui.para('Win ' + K.NEED + ' releases first. You have ' + K.wins(b) + '.', 78, 98, 326, 2, 8)}; dress(x); if (!draft) draft = open(x);
    var o = K.mine(draft), r = b.rel.sig || [0, 0], lv = K.level(r[0]), same = b.sig && b.sig.steps.join() === draft.steps.join(), out = B(8, 34, 206, 197, '#101722') + '<canvas id="rl27-sigview" width="206" height="150" aria-hidden="true" style="position:absolute;image-rendering:pixelated;' + U.at(8, 34, 206, 150) + '"></canvas>';
    out += '<input id="rl27-signame" aria-label="Name of your move" maxlength="14" autocomplete="off" spellcheck="false" value="' + U.esc(draft.n) + '" style="position:absolute;box-sizing:border-box;' + U.at(14, 189, 194, 24) + ';font:400 ' + U.gp(11) + ' RBUBoot,RBCOperator8,monospace;text-align:center;text-transform:uppercase;background:#0a0c12;color:#ffd45a;border:' + U.gp(1.2) + ' solid #5d6378;border-radius:0">' + T('TAP THE NAME TO TYPE YOUR OWN', 12, 215, 198, 13, 6, dim, 'center');
    function row(i, a, v, tip, go) { var y = 34 + i * 34; out += B(220, y, 252, 32) + T(a, 228, y, 40, 32, 7, dim) + H.button('<', 268, y + 4, 26, 24, function () { keep(); go(-1); H.refresh(); }, 'j-tab', false, {'aria-label': a + ' back'}) + T(v, 298, y + 3, 142, 14, v.length > 13 ? 8 : 9, '#fff', 'center') + T(tip, 298, y + 17, 142, 12, 6, dim, 'center') + H.button('>', 444, y + 4, 26, 24, function () { keep(); go(1); H.refresh(); }, 'j-tab', false, {'aria-label': a + ' next'}); }
    [0, 1, 2].forEach(function (i) { var k = draft.steps[i]; row(i, 'STEP ' + (i + 1), K.STEPS[k].n, K.STEPS[k].tip, function (n) { draft.steps[i] = turn(K.STEP, k, n); }); });
    out += B(220, 136, 252, 95) + T('HOW OFTEN IT WINS', 228, 139, 130, 13, 7, gold) + T(o.flow > 0 ? 'SLOW TO FAST. NASTY.' : o.flow < 0 ? 'REPEATS ARE EASY TO READ' : '', 330, 139, 136, 13, 6, o.flow > 0 ? mint : red, 'right');
    [['HE PRESSES', o.win.press], ['HE PLAYS EVEN', o.win.even], ['HE PLAYS OFF', o.win.off]].forEach(function (z, i) { var y = 154 + i * 16, c = z[1] >= 0.6 ? mint : z[1] >= 0.45 ? gold : red; out += T(z[0], 228, y, 84, 13, 7, '#fff') + ui.bar(316, y + 4, 112, 6, z[1] * 100, 80, c) + T(Math.round(z[1] * 100) + '%', 432, y, 34, 13, 8, c, 'right'); });
    out += T('FREEZES HIM ' + (o.freeze >= 32 ? 'A LONG TIME' : o.freeze >= 22 ? 'A WHILE' : 'A LITTLE'), 228, 203, 130, 12, 6.5, dim) + T('BURST ' + (o.burst >= 18 ? 'HIGH' : o.burst >= 8 ? 'MEDIUM' : 'LOW'), 360, 203, 106, 12, 6.5, dim, 'right') + T(b.sig ? r[0] + '-' + r[1] + (lv === 3 ? '   MASTERED' : '   LEVEL ' + lv) : 'BETTER HANDS AND LEVELS RAISE EVERY NUMBER', 228, 216, 238, 12, 6.5, b.sig ? gold : dim);
    if (!loop) loop = root.requestAnimationFrame(show);
    return {title: b.sig ? 'YOUR SIGNATURE RELEASE' : 'MAKE YOUR OWN MOVE', extra: out, back: function () { draft = null; H.open('routes27'); }, footer: H.button('RANDOM NAME', 156, 238, 110, 28, function () { keep(); draft.n = turn(K.names(last(x), (x.j.build || {}).number), K.title(draft.n), 1); H.refresh(); }, 'j-tab') + H.button(b.sig ? same ? 'SAVE THE NAME' : 'CHANGE IT, START AT 0-0' : 'THIS IS MY MOVE', 272, 238, 200, 28, function () { keep(); save(x); }, 'rbc-ui-pick')};
  });
  function save(x) {
    var b = book(x), n = K.title(draft.n), first = !b.sig; if (!n) return H.toast('Give it a name first.'); if (first || b.sig.steps.join() !== draft.steps.join()) delete b.rel.sig; b.sig = {n: n, steps: draft.steps.slice(), y: x.pro ? x.pro.year : Number(x.m && x.m.gmlyear) || 1}; draft = null; H.save(); if (!first) { H.toast(n + ' is saved.'); return H.open('routes27'); } reveal(x, b.sig);
  }
  // The first time: the whole move under the lights, with its name.
  function reveal(x, sig) {
    var o = K.mine(sig), list = sig.steps, at = 0, img = list.map(function (k) { return sheet(k === 'spin' ? 'swim' : k); }), len = list.map(function (k, i) { return (k === 'spin' ? 420 : img[i].ms) * 1.9; });
    S.open({label: 'Your signature release', done: function () { H.open('routes27'); }, scenes: [{hold: 2600, sound: 'win', enter: function () { S.confetti(['#ffd45a', '#ffffff', '#77e0b1'], 70); }, draw: function (t) {
      var g = S.g, W = S.W, f = S.H - 44, all = len[0] + len[1] + len[2] + 500, u = t % all, i = 0; while (i < 3 && u > len[i]) u -= len[i++]; at = i; S.hall('#1d5a46', 1.4, [W / 2]); g.imageSmoothingEnabled = false; g.fillStyle = 'rgba(0,0,0,.35)'; g.fillRect(W / 2 - 34, f - 3, 68, 6);
      var j = Math.min(2, i), q = img[j], n = q.img.height, fr = i < 3 && list[j] !== 'spin' ? Math.min(q.frames - 1, Math.floor(u / len[j] * q.frames)) : 0, z = 3.4, flip = list[j] === 'spin' && i < 3 && Math.cos(u / len[j] * Math.PI * 4) < 0; g.save(); g.translate(W / 2, f); if (flip) g.scale(-1, 1); g.drawImage(q.img, fr * n, 0, n, n, -22 * z, -36 * z, n * z, n * z); g.restore(); S.crowd();
      S.word(sig.n, W / 2, 26, 26, '#ffe08a', 'center', 420); list.forEach(function (k, m) { S.word(K.STEPS[k].n, W / 2 + (m - 1) * 104, 52, 9, m === at ? '#ffffff' : '#8f9ab4', 'center', 98); }); S.fade(S.span(t, 900, 400), function () { S.word(o.tag + '. NOBODY ELSE HAS IT.', W / 2, S.H - 22, 10, '#77e0b1', 'center', 420); });
    }}]});
  }
  // After a game: people notice.
  function after(s, b, q) {
    var F = root.RL27Fans, sig = b.sig; if (!sig || !q || q[0] < 2 || !F || !F.add || Math.random() > 0.6) return; var n = sig.n, say = [['kid', '@futureQB_eli', 'practiced ' + n + ' in the driveway all day. i fell twice'], ['crowd', '@nachos_n_stats', n + ' worked ' + q[0] + ' times today and I still do not know how it works.'], ['fan', '@touchdown_tina', 'That corner is going to see ' + n + ' in his SLEEP.']][Math.floor(Math.random() * 3)];
    F.add(s, [{kind: say[0], mood: 'win', who: say[1], tag: '', text: say[2]}]);
  }
})(typeof window !== 'undefined' ? window : globalThis);
