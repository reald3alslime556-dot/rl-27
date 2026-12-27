/*
 * RL 27: trade for a specific player in a dynasty.
 *
 * FIND A PLAYER lists every player in the league. Pick one and the page shows
 * up to three offers his team would take today.
 *   College: TRADES in the Athletics Office (head coach). Players for players,
 *     coach credits can close a small gap. Weeks 1-9, three a season. The move
 *     is RBC27Recruiting.swap: same player, face, bars and stats on both sides.
 *   NFL: FIND PLAYER in the Trade Center (pro-trades.js). Players and picks;
 *     the deal goes back there for the normal review, cap check and save.
 * Rules: rl27-find-core.js. Offline only.
 */
(function (root) {
  'use strict';
  var R = root.RBC27, K = root.RL27FindCore, ID = 'rl27Trades';
  if (!R || !K || !R.officeButtons || root.RL27Find) return;
  R.feature({id: ID, area: 'dynasty', name: 'RL 27: trade for any player', default: true, online: 'off'});
  var doc = root.document, UI, page = null, v = null, ROWS = 7;
  var TABS = ['ALL', 'QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'LB', 'DB', 'S', 'K'];
  function num(n, d) { n = Number(n); return Number.isFinite(n) ? n : d || 0; }
  function get(t, k) { return root.ds_map_find_value(t, k); }
  function exists(t) { return !!(t && t !== -4 && root.ds_exists(t, 1)); }
  function esc(t) { return UI.esc(t); }
  function group(pos) { return pos === 'OLB' || pos === 'MLB' ? 'LB' : pos === 'P' ? 'K' : pos; }
  function last(n) { return String(n || '').split(' ').slice(1).join(' ') || String(n || ''); }

  // ---- College -------------------------------------------------------------------------------
  function college(m) { var A = root.RBC27Recruiting; return !!(m && A && A.swap && A.coachDynasty(m) && R.on(ID) && !R.online() && !(root.RBC27Career && root.RBC27Career.playerSeason && root.RBC27Career.playerSeason(m))); }
  function used(m) { var t = String(get(m.gmlmyteam, 'rl27_trades') || '').split(':'); return num(t[0]) === num(m.gmlyear) ? num(t[1]) : 0; }
  function shut(m) {
    var w = num(m.gmlweek);
    return w < 1 || w > K.K.deadline ? 'The deadline is week ' + K.K.deadline + '. Trades open again next season.' : used(m) >= K.K.perSeason ? 'You have made your ' + K.K.perSeason + ' trades this season.' : '';
  }
  function starters(list) { // the best at each position start
    var n = {}; list.slice().sort(function (a, b) { return b.bars - a.bars; }).forEach(function (p) { n[p.pos] = (n[p.pos] || 0) + 1; p.starter = n[p.pos] <= (K.SLOTS[p.pos] || 0); }); return list;
  }
  function fromCpu(p, uid, year) {
    var b = ['Speed', 'Strength', 'Skill', 'Stamina'], at = b.map(function (k) { return num(p['rb' + k], 3); }), max = b.map(function (k, i) { return Math.max(at[i], num(p['rbMax' + k], 6)); });
    return {ref: String(p.id || ''), uid: uid, name: String(p.name || ''), pos: p.pos, at: at, bars: at.reduce(sum, 0), max: max.reduce(sum, 0), age: num(p.age, 18), stars: num(p.stars), moved: num(p.transferred) === year};
  }
  function sum(a, b) { return a + b; }
  function myList(m) {
    var out = [], year = num(m.gmlyear, 1);
    root.RBC27Recruiting.rosterOf(m, m.gmlmyteam).forEach(function (p) { out.push({ref: p.ref, pos: p.pos, bars: p.bars, max: p.bars, age: p.age, stars: Math.round(p.bars / 4) / 2, name: p.name}); });
    var by = {}; out.forEach(function (p) { by[p.ref] = p; });
    for (var i = 0; i < root.ds_list_size(m.gmlroster); i++) {
      var n = root.ds_list_find_value(m.gmlroster, i), p = exists(n) && by[String(get(n, 'rb_dynasty_id') || '')]; if (!p) continue;
      p.name = (String(get(n, 'fname') || '') + ' ' + String(get(n, 'lname') || '')).trim(); p.moved = num(get(n, 'rb_transfer_year')) === year && year > 0 && !!get(n, 'rl27_traded');
      p.max = ['speed', 'strength', 'skill', 'stamina'].reduce(function (a, k) { return a + Math.max(num(get(n, k), 3), num(get(n, 'max_' + k), 6)); }, 0);
    }
    return starters(out);
  }
  function division(m, t) { try { return num(root.gml_Script_s_get_subdivision(m, m, t)); } catch (_) { return 0; } }
  function openCollege() {
    var m = R.master(); if (!college(m) || !setup()) return;
    var me = num(m.gmlmyteam_id), mine = division(m, m.gmlmyteam), year = num(m.gmlyear, 1), all = [], teams = {};
    if (typeof root.rb_dynasty_sync_rosters === 'function') root.rb_dynasty_sync_rosters(m);
    for (var i = 0; i < root.ds_list_size(m.gmlteamlist); i++) {
      var t = root.ds_list_find_value(m.gmlteamlist, i), uid = exists(t) ? num(get(t, 'uid'), -1) : me;
      if (uid === me || division(m, t) !== mine) continue;
      var ros = root.rb_dynasty_from_team(t); if (!Array.isArray(ros)) continue;
      teams[uid] = {name: String(get(t, 'name') || ''), map: t, list: starters(ros.filter(Boolean).map(function (p) { return fromCpu(p, uid, year); }))};
      all.push.apply(all, teams[uid].list);
    }
    v = {kind: 'college', m: m, all: all, sort: function (p) { return p.bars; }, team: function (p) { return teams[p.uid].name; }, stars: function (p) { return p.stars; }, info: function (p) { return year ? ['FR', 'SO', 'JR', 'SR', 'GR'][Math.max(0, Math.min(4, p.age - 18))] : ''; },
      right: 'TRADES ' + used(m) + '/' + K.K.perSeason, note: shut(m) || 'Trade deadline: week ' + K.K.deadline,
      offers: function (p) {
        var closed = shut(m); if (closed) return {list: [], why: closed};
        if (p.moved) return {list: [], why: 'He just changed schools this season.'};
        var gap = num(get(teams[p.uid].map, 'rb_nil_prestige'), 50) - num(get(m.gmlmyteam, 'rb_nil_prestige'), 50), o = {mine: v.mine || (v.mine = myList(m)), theirs: teams[p.uid].list, edge: 1 + Math.max(-0.05, Math.min(0.2, gap / 250))};
        var got = K.packages(p, o, num(m.gmlcoach_credit));
        return {why: got.why && got.why + '.', list: got.list.map(function (d) { return {deal: d, lines: d.give.map(function (q) { return q.pos + ' ' + q.name + '  ' + q.stars + (q.stars === 1 ? ' STAR' : ' STARS'); }).concat(d.credits ? [d.credits + ' COACH CREDITS'] : [])}; })};
      },
      take: function (p, o) { return trade(m, p, o.deal, teams[p.uid].name); }};
    show();
  }
  function trade(m, p, d, school) {
    if (shut(m) || num(m.gmlcoach_credit) < d.credits) return 'That deal is gone.';
    var before = root.ds_list_size(m.gmlroster);
    if (!root.RBC27Recruiting.swap(m, p.uid, p.ref, d.give.map(function (q) { return q.ref; }))) return 'That deal fell through. Nobody moved.';
    m.gmlcoach_credit = num(m.gmlcoach_credit) - d.credits;
    root.ds_map_set(m.gmlmyteam, 'rl27_trades', num(m.gmlyear) + ':' + (used(m) + 1));
    for (var i = 0; i < root.ds_list_size(m.gmlroster); i++) { var n = root.ds_list_find_value(m.gmlroster, i); if (exists(n) && String(get(n, 'rb_dynasty_id')) === p.ref) root.ds_map_set(n, 'rl27_traded', 1); }
    try { root.gml_Script_s_add_news(m, m, 'TRADE: ' + p.pos + ' ' + p.name + ' comes over from ' + school + '. ' + d.give.map(function (q) { return q.pos + ' ' + q.name; }).join(' and ') + (d.give.length > 1 ? ' go' : ' goes') + ' the other way.'); } catch (_) {}
    try { if (root.RBC27People && root.RBC27People.sync) root.RBC27People.sync(); } catch (_) {}
    try { root.gml_Script_s_savegame(m, m); } catch (e) { console.warn('[RL27] trade save', e); }
    return '';
  }
  R.officeButtons.add(ID, {text: 'Trades', x: 230, y: 42, xscale: 1.95, when: function () { var m = R.master(); return college(m) && !(num(m.gmlintro) > 0); }, click: openCollege});

  // ---- NFL (called by the Trade Center) ---------------------------------------------------------
  function nfl(c) {
    if (!R.on(ID) || !setup()) return false;
    var s = c.s, C = root.RBC27FranchiseCore, all = [];
    s.teams.forEach(function (roster, club) { if (club !== s.user) roster.forEach(function (p) { if (!p.retired && p.years > 0) all.push({id: p.id, club: club, name: p.name, pos: p.pos, ovr: p.ovr, age: p.age, p: p}); }); });
    v = {kind: 'nfl', all: all, sort: function (p) { return p.ovr; }, team: function (p) { return c.team(p.club); }, stars: function (p) { return C.rating(p.p) / 2; }, info: function (p) { return p.ovr + ' OVR'; },
      right: 'DEADLINE WK ' + c.T.RULES.deadline, note: 'Tap a player to see the price',
      offers: function (p) {
        var men = s.teams[s.user].filter(function (q) { return !q.retired && q.years > 0; }), err = {};
        function ok(d) { try { return c.T.verdict(s, d).accepts; } catch (e) { var t = String(e.message || e); err[t] = (err[t] || 0) + 1; return false; } }
        var assets = {players: men.map(function (q) { return {id: q.id, pos: q.pos, v: c.T.value(s, q)}; }), picks: c.T.picks(s, s.user).map(function (k) { return {pick: k, v: c.T.pickValue(s, k)}; })};
        var list = K.proPackages({id: p.id, v: c.T.value(s, p.p)}, p.club, assets, ok), who = {}; men.forEach(function (q) { who[q.id] = q; });
        var why = Object.keys(err).sort(function (a, b) { return err[b] - err[a]; })[0];
        return {own: true, why: list.length ? '' : (why ? why + '.' : 'Nothing you have is enough for him.'), list: list.map(function (o) {
          return {deal: o.deal, lines: o.deal.give.map(function (id) { var q = who[id]; return q.pos + ' ' + q.name + '  ' + q.ovr + ' OVR'; }).concat(o.deal.givePicks.map(function (k) { return (k.year === s.year ? 'THIS YEAR' : 'NEXT YEAR') + ' ROUND ' + k.round + (k.club === s.user ? '' : ' (' + c.code(k.club) + ')'); }))};
        })};
      },
      build: function (p) { close(); c.choose({club: p.club, give: [], get: [p.id], givePicks: [], getPicks: []}); },
      review: function (p, o) { close(); c.choose(JSON.parse(JSON.stringify(o.deal))); }};
    show(); return true;
  }

  // ---- The page --------------------------------------------------------------------------------------
  function setup() {
    UI = root.RBC27UI; if (!UI || !doc) return false;
    if (page) return true;
    var css = doc.createElement('style'), gp = UI.gp;
    css.textContent = ['#rl27-find{z-index:99994;--rbc-gp:min(100vw / 480,100vh / 270)}', '@supports(height:100dvh){#rl27-find{--rbc-gp:min(100vw / 480,100dvh / 270)}}',
      '#rl27-find .f-t{position:absolute;display:flex;align-items:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}', '#rl27-find .f-w{position:absolute;white-space:normal;line-height:1.35}',
      '#rl27-find .f-r{position:absolute;background:#0003;border:0;color:inherit;font:inherit;padding:0;margin:0;text-align:left;touch-action:manipulation}', '#rl27-find .f-r:nth-child(even){background:#0005}', '#rl27-find .f-r:active{background:#0009}',
      '#rl27-find .f-list .rbc-ui-btn{position:absolute}', '#rl27-find .f-tab{letter-spacing:0;font-size:' + gp(8) + '}', '#rl27-find input{position:absolute;box-sizing:border-box;background:#0006;border:' + gp(1) + ' solid #fff9;color:#fff;font:inherit;font-size:max(16px,' + gp(9) + ');padding:0 ' + gp(6) + ';border-radius:0;outline:none}', '#rl27-find input::placeholder{color:#ffffff99}', '#rl27-find .f-bar{position:absolute;background:#0007}', '#rl27-find .f-bar i{display:block;height:100%;background:#7fe08a}'].join('');
    doc.head.appendChild(css);
    page = doc.createElement('div'); page.id = 'rl27-find'; page.className = 'rbc-ui-screen'; page.style.display = 'none'; doc.body.appendChild(page);
    page.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-act]'); if (b && !b.disabled) act(b.getAttribute('data-act')); });
    page.addEventListener('input', function (e) { if (v && e.target.tagName === 'INPUT') { v.q = e.target.value; v.at = 0; rows(); } });
    ['keydown', 'keyup', 'keypress'].forEach(function (n) { page.addEventListener(n, function (e) { e.stopPropagation(); }); });
    return true;
  }
  function show() { v.tab = 'ALL'; v.at = 0; v.q = ''; v.pick = null; page.style.setProperty('--rbc-ui-fill', 'var(--rbu-fill,#0b3069)'); page.style.display = 'flex'; draw(); }
  function close() { if (page) page.style.display = 'none'; v = null; }
  function t(s, x, y, w, h, size, color, al) { return '<div class="f-t" style="' + UI.at(x, y, w, h) + ';font-size:' + UI.gp(size || 9) + (color ? ';color:' + color : '') + (al ? ';justify-content:' + al : '') + '">' + esc(s) + '</div>'; }
  function w(s, x, y, wd, size, color) { return '<div class="f-w" style="' + UI.at(x, y, wd) + ';font-size:' + UI.gp(size || 9) + (color ? ';color:' + color : '') + '">' + esc(s) + '</div>'; }
  function btn(label, a, x, y, wd, h, cls, off) { var at = {'data-act': a, style: UI.at(x, y, wd, h)}; if (off) at.disabled = 'disabled'; return UI.button(esc(label), {cls: (cls || '') + (off ? ' rbc-ui-off' : ''), attrs: at}); }
  function back() { return UI.icon('back', {label: 'Back', attrs: {'data-act': 'back', style: UI.at(6, 232, 32, 31)}}); }
  function found() {
    var q = String(v.q || '').trim().toLowerCase(), list = v.all.filter(function (p) { return (v.tab === 'ALL' || group(p.pos) === v.tab) && (!q || p.name.toLowerCase().indexOf(q) >= 0 || v.team(p).toLowerCase().indexOf(q) >= 0); });
    return list.sort(function (a, b) { return v.sort(b) - v.sort(a) || a.age - b.age; });
  }
  function rows() {
    var list = found(), n = Math.max(1, Math.ceil(list.length / ROWS)); v.at = Math.max(0, Math.min(n - 1, v.at)); v.shown = list.slice(v.at * ROWS, v.at * ROWS + ROWS);
    var h = v.shown.map(function (p, i) {
      return '<button type="button" class="f-r" data-act="see:' + i + '" style="' + UI.at(10, 84 + i * 20, 460, 19) + '">' + t(p.pos, 5, 0, 32, 19, 9, '#ffe577') + t(p.name, 40, 0, 152, 19, p.name.length > 16 ? 8 : 9) + t(v.team(p), 194, 0, 128, 19, 8, '#d4e6fa') + '<div class="f-t" style="' + UI.at(324, 0, 72, 19) + '">' + UI.stars(v.stars(p)) + '</div>' + t(v.info(p), 392, 0, 48, 19, 8, '', 'flex-end') + t('>', 444, 0, 12, 19, 9, '#ffe577') + '</button>';
    }).join('');
    if (!list.length) h += t('NOBODY MATCHES', 10, 130, 460, 20, 10, '#d4e6fa', 'center');
    page.querySelector('.f-list').innerHTML = h + t((v.at + 1) + ' / ' + n, 372, 236, 56, 24, 8, '', 'center') + btn('<', 'pg:-1', 342, 234, 28, 27, '', v.at < 1) + btn('>', 'pg:1', 430, 234, 28, 27, '', v.at >= n - 1);
  }
  function draw() {
    if (v.pick) return detail();
    var h = '<div class="rbc-ui-stage">' + UI.header('FIND A PLAYER', {badges: false, right: esc(v.right)});
    h += TABS.map(function (k, i) { return btn(k, 'tab:' + k, 10 + i * 42, 32, 40, 21, 'f-tab' + (v.tab === k ? ' rbc-ui-sel' : '')); }).join('');
    h += '<input type="text" maxlength="30" autocomplete="off" autocorrect="off" spellcheck="false" aria-label="Search by name or team" placeholder="SEARCH NAME OR TEAM" value="' + esc(v.q || '') + '" style="' + UI.at(10, 57, 230, 22) + '">' + t(v.note, 246, 57, 224, 22, 7, '#d4e6fa', 'flex-end');
    page.innerHTML = h + '<div class="f-list"></div>' + back() + '</div>'; rows();
  }
  function detail() {
    var p = v.pick, o = v.got || (v.got = v.offers(p)), sure = v.sure, h = '<div class="rbc-ui-stage">' + UI.header(v.done ? 'TRADE COMPLETE' : sure ? 'MAKE THIS TRADE?' : 'WHAT THEY WANT', {badges: false});
    h += '<div class="rbc-ui-frame" style="' + UI.at(8, 40, 168, 184) + '"><div class="rbc-ui-ft"><span>' + esc(p.pos) + '</span></div></div>' + t(p.name, 12, 52, 160, 18, p.name.length > 14 ? 9 : 11, '#ffe577', 'center') + t(v.team(p), 12, 70, 160, 14, 8, '#d4e6fa', 'center') + '<div class="f-t" style="' + UI.at(12, 86, 160, 18) + ';justify-content:center">' + UI.stars(v.stars(p)) + '</div>' + t(v.info(p) + '   AGE ' + p.age, 12, 104, 160, 14, 8, '', 'center');
    if (p.at) ['SPEED', 'STRENGTH', 'SKILL', 'STAMINA'].forEach(function (k, i) { h += t(k, 20, 126 + i * 21, 70, 14, 7) + '<div class="f-bar" style="' + UI.at(88, 130 + i * 21, 76, 7) + '"><i style="width:' + p.at[i] * 10 + '%"></i></div>'; });
    else h += t('$' + p.p.salary + 'M A YEAR', 12, 130, 160, 16, 9, '', 'center') + t(p.p.years + (p.p.years === 1 ? ' YEAR LEFT' : ' YEARS LEFT'), 12, 148, 160, 16, 9, '', 'center');
    h += '<div class="rbc-ui-frame" style="' + UI.at(184, 40, 288, 184) + '"><div class="rbc-ui-ft"><span>' + (v.done || sure ? 'YOU SEND' : 'THEY WOULD TAKE') + '</span></div></div>';
    if (v.done || sure) {
      var d = o.list[v.at2]; d.lines.forEach(function (l, i) { h += t(l, 192, 62 + i * 20, 272, 18, 9, '#ffe577', 'center'); });
      h += w(v.msg || (v.done ? last(p.name) + ' is on your roster now. Check your depth chart.' : 'The players switch teams right away and it counts as one of your trades.'), 200, 140, 256, 9, v.msg ? '#ff9a93' : '');
      h += back() + (v.done ? btn('DONE', 'done', 349, 232, 123, 31) : btn('CONFIRM', 'yes', 349, 232, 123, 31));
    } else {
      o.list.forEach(function (d, i) { var y = 50 + i * 57; h += '<div class="f-bar" style="' + UI.at(190, y, 276, 53) + ';background:#0003"></div>' + d.lines.slice(0, 4).map(function (l, k) { return t(l, 196, y + 3 + k * 12, 192, 12, 7, k ? '' : '#fff'); }).join('') + btn(v.kind === 'nfl' ? 'REVIEW' : 'TRADE', 'deal:' + i, 390, y + 12, 72, 29); });
      if (!o.list.length) h += w('NO DEAL RIGHT NOW', 200, 80, 256, 12, '#ffe577') + w(o.why, 200, 104, 256, 9);
      h += back() + (o.own ? btn('BUILD MY OWN OFFER', 'own', 319, 232, 153, 31) : '');
    }
    page.innerHTML = h + '</div>';
  }
  function act(a) {
    if (!v) return; var q = a.split(':');
    if (a === 'back') { if (v.done) return close(); if (v.sure) { v.sure = false; v.msg = ''; } else if (v.pick) { v.pick = v.got = null; } else return close(); return draw(); }
    if (q[0] === 'tab') { v.tab = q[1]; v.at = 0; return draw(); }
    if (q[0] === 'pg') { v.at += num(q[1]); return rows(); }
    if (q[0] === 'see') { v.pick = v.shown[num(q[1])] || null; v.got = null; return draw(); }
    if (a === 'own') return v.build(v.pick);
    if (q[0] === 'deal') { v.at2 = num(q[1]); if (v.review) return v.review(v.pick, v.got.list[v.at2]); v.sure = true; return draw(); }
    if (a === 'yes' && v.sure && !v.done) { v.msg = v.take(v.pick, v.got.list[v.at2]); if (!v.msg) v.done = true; return draw(); }
    if (a === 'done') return close();
  }
  root.RL27Find = {nfl: nfl, open: openCollege, close: close, state: function () { return v; }};
})(typeof window !== 'undefined' ? window : globalThis);
