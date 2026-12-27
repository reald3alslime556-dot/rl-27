/*
 * RL 27: the TRANSFER PORTAL page (FOOTBALL and the phone).
 *
 * During the season you can put your name in: schools call, you call back,
 * you ask about any school you want, and the window at the end of the season
 * opens with that list. Between seasons (offseason stages and before your
 * first game) you can move the same day.
 *
 * Saved in journey.portal27 {rows, year}. Rules: rl27-transfer-core.js. The
 * move itself, the board and the offers: career-offseason.js, career-portal.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, O = root.RBC27CareerOffseason, W = root.RBC27CareerWeek, K = root.RL27TransferCore;
  if (!H || !H.ui || !C || !O || !K || root.RL27Transfer) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', sure = '';
  function money(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function mine(s) { return s && s.journey && s.journey.portal27 || null; }
  function live(x) { return !!(x && !x.setup && !x.preview && !x.pro && C.playerSeason(x.m) && C.exists(C.player(x.m)) && !x.j.declaring && !x.j.retired); }
  function status(x) {
    return K.status({pro: x.pro, left: O.remaining(x.m), used: x.s.transfers, limit: C.knob('crTransferMax'), phase: x.j.phase, year: x.m.gmlyear, week: x.m.gmlweek, games: x.s.season && x.s.season.g});
  }
  function talk(s, posts) { if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(s, posts); }
  function last(x) { return String(C.get(C.player(x.m), 'lname') || 'He'); }
  function school(x) { return String(C.get(x.m.gmlmyteam, 'name') || 'your school'); }

  // Your name goes in. The coach finds out, and so does everybody else.
  function enter(x) {
    var s = x.s; s.journey.portal27 = {year: Number(x.m.gmlyear), rows: O.board(x.m)};
    if (W && W.applyNative) W.applyNative(x.m, {coach: K.K.coach, team: K.K.team});
    var d = s.journey.social; if (d) d.rep = Math.max(0, d.rep + K.K.rep);
    talk(s, [{kind: 'writer', mood: 'loss', who: 'Pete Rourke', tag: 'The Beat', check: 1, text: 'BREAKING: ' + last(x) + ' has entered the transfer portal. ' + school(x) + ' did not see it coming.'},
      {kind: 'crowd', mood: 'loss', who: '@' + school(x).replace(/[^A-Za-z0-9]/g, '') + '_section', tag: 'STUDENT SECTION', text: 'say it is not true ' + last(x) + '. SAY IT.'}]);
    C.save(s, x.m); H.save();
  }
  function leave(x) {
    delete x.s.journey.portal27; if (W && W.applyNative) W.applyNative(x.m, {coach: K.K.backCoach, team: 2});
    talk(x.s, [{kind: 'fan', mood: 'good', who: '@touchdown_tina', tag: '', text: last(x).toUpperCase() + ' IS STAYING. I can breathe again.'}]);
    C.save(x.s, x.m); H.save();
  }
  // The two-week window, right now.
  function go(x) {
    var m = x.m, back = x.j.phase != null ? 'offseason' : 'hub', rows = mine(x.s) && mine(x.s).rows || O.board(m);
    H.close();
    O.openWindow(m, rows, function (moved) { if (!moved) delete C.state(m).journey.portal27; C.save(C.state(m), m); H.home(back); });
  }
  // Called by the move itself (career-offseason.js) for every kind of transfer.
  function arrived(m, from) {
    var s = C.state(m); if (!s || !s.journey) return;
    delete s.journey.portal27;
    var x = {m: m, s: s}, to = school(x), w = s.journey.wall27; if (w && w.c) w.c.school = to;
    talk(s, [{kind: 'crowd', mood: 'win', who: '@' + to.replace(/[^A-Za-z0-9]/g, '') + '_section', tag: 'STUDENT SECTION', text: 'WELCOME TO ' + to.toUpperCase() + ', ' + last(x).toUpperCase() + '. We already made the sign.'},
      {kind: 'troll', mood: 'loss', who: '@' + String(from).replace(/[^A-Za-z0-9]/g, '') + '_4life', tag: 'OLD FAN', text: 'Took ' + last(x) + '\'s poster down. It was crooked anyway.'}]);
  }

  H.week('rl27transfer', function (x) {
    var p = live(x) && mine(x.s); if (!p) return;
    var c = x.s.journey.wall27 && x.s.journey.wall27.c;
    K.week(p.rows, c && c.level === 'college' && Number(c.week) === Number(x.m.gmlweek) - 1 ? c.grade : null, Math.random);
  });

  function bubble(x) { // the left column
    var s = x.s, team = ui.team(x), left = O.remaining(x.m), trust = Number(x.m.gmlrelationship_boss) || 0;
    return B(8, 34, 142, 197) + ui.logo(team.uid, 50, 40, 56) + T(team.name, 12, 100, 134, 16, 9, gold, 'center') +
      T('COACH TRUST', 16, 122, 90, 12, 7, muted) + T(Math.round(trust), 106, 122, 36, 12, 8, '#fff', 'right') + ui.bar(16, 136, 126, 6, trust, 100, trust <= 35 ? red : green) +
      T('SEASONS LEFT', 16, 152, 90, 14, 7, muted) + T(left, 106, 152, 36, 14, 9, '#fff', 'right') + T('TRANSFERS USED', 16, 170, 90, 14, 7, muted) + T((s.transfers || 0) + '/' + C.knob('crTransferMax'), 106, 170, 36, 14, 9, '#fff', 'right') +
      (root.RL27Bidding ? root.RL27Bidding.button(x, 14, 186, 130, 20) : '') + T(mine(s) ? 'IN THE PORTAL' : 'NOT IN THE PORTAL', 12, 206, 134, 16, 8, mine(s) ? green : muted, 'center');
  }
  H.page('transfer', function (x) {
    if (!live(x)) return {title: 'TRANSFER PORTAL', extra: B(60, 80, 360, 60) + ui.para('The transfer portal is for college players.', 78, 98, 326, 2, 8)};
    var st = status(x), p = mine(x.s), out = bubble(x), key = x.key, foot = '';
    out += B(155, 34, 317, 197);
    if (st === 'senior' || st === 'used') {
      out += T('THE PORTAL IS CLOSED TO YOU', 165, 42, 297, 18, 10, gold) + ui.para(st === 'senior' ? 'You have no seasons of eligibility left to use somewhere else.' : 'You have used all ' + C.knob('crTransferMax') + ' of your transfers.', 165, 70, 297, 4, 9);
      return {title: 'TRANSFER PORTAL', extra: out};
    }
    if (sure) {
      var yes = sure === 'in' ? 'PUT MY NAME IN' : 'TAKE MY NAME OUT';
      out += T('ARE YOU SURE?', 165, 44, 297, 20, 13, gold) + ui.para(sure === 'in' ? (st === 'open' ? 'The window is open. You will see offers right away and can move today. Your NIL deals and coach trust start over at a new school.' : 'Coach trust drops by 10 and the locker room will hear about it. You keep playing here. When the season ends, the window opens with the schools on your list.') :
        'You stay at ' + school(x) + '. The schools on your list move on, and coach takes you most of the way back.', 165, 76, 297, 6, 9) +
        H.button('CANCEL', 165, 188, 120, 34, function () { sure = ''; H.refresh(); }, 'j-tab') + H.button(yes, 291, 188, 172, 34, function () {
          var was = sure; sure = ''; if (was === 'out') leave(x); else if (st === 'open') return go(x); else enter(x); H.refresh();
        }, 'rbc-ui-pick');
      return {title: 'TRANSFER PORTAL', extra: out, back: function () { sure = ''; H.refresh(); }};
    }
    if (!p) {
      out += T(st === 'open' ? 'THE WINDOW IS OPEN' : 'THINKING ABOUT LEAVING?', 165, 42, 297, 20, 12, st === 'open' ? green : gold) +
        ui.para(st === 'open' ? 'You can transfer today. Look at offers, visit schools, compare your spot and your NIL, then commit or come back.' : 'Put your name in any time. Schools will call, you can call them, and you can ask about any school in the country. You move when the season ends.', 165, 70, 297, 6, 9) +
        T('You move ' + (st === 'open' ? 'before the next game.' : 'after the last game.'), 165, 158, 297, 14, 8, muted) +
        H.button('ENTER THE PORTAL', 165, 182, 298, 40, function () { sure = 'in'; H.refresh(); }, 'rbc-ui-pick');
      return {title: 'TRANSFER PORTAL', extra: out};
    }
    out += T('YOUR LIST', 163, 36, 120, 13, 8, gold) + T('NIL/WK', 300, 36, 50, 13, 7, muted, 'right') + T('INTEREST', 356, 36, 52, 13, 7, muted, 'center');
    p.rows.sort(function (a, b) { return b.interest - a.interest; }).forEach(function (r, i) {
      var y = 50 + i * 25.5, done = r.call === key;
      out += B(158, y, 311, 24, i % 2 ? 'transparent' : 'rgba(255,255,255,.05)') + ui.logo(r.uid, 161, y + 2, 20) + T(r.name, 185, y + 1, 110, 13, 8) + T(r.spot, 185, y + 13, 110, 10, 6, r.spot === 'STARTER' ? green : r.spot === 'BATTLE' ? gold : muted) +
        T(money(r.nil), 292, y, 58, 24, 8, '#fff', 'right') + T(r.interest, 356, y + 1, 52, 13, 8, r.interest >= C.knob('crPortalCommitAt') ? green : '#fff', 'center') + ui.bar(360, y + 16, 44, 4, r.interest, 100, r.interest >= C.knob('crPortalCommitAt') ? green : gold) +
        H.button(done ? 'CALLED' : 'CALL', 412, y + 2, 54, 20, done || x.time < 1 ? null : function () { if (!H.spend(1)) return; var up = K.call(r, key); H.save(); H.refresh(); H.toast(r.name + ': interest +' + up + ', NIL ' + money(r.nil)); }, 'j-primary');
    });
    if (!p.rows.length) out += T('Nobody yet. Ask about a school.', 163, 110, 300, 20, 9, muted, 'center');
    foot += H.button('LEAVE THE PORTAL', 150, 237, 108, 28, function () { sure = 'out'; H.refresh(); }, 'j-tab') + H.button('FIND A SCHOOL', 262, 237, 92, 28, function () { H.open('transferFind'); }, 'j-tab') +
      (st === 'open' ? H.button('PICK A SCHOOL', 358, 237, 112, 28, function () { go(x); }, 'rbc-ui-pick') : T('WINDOW: END OF SEASON', 358, 237, 114, 28, 7, muted, 'right'));
    return {title: 'TRANSFER PORTAL', extra: out, footer: foot};
  });

  // Any school in the country: ask, and see what they say.
  H.page('transferFind', function (x) {
    var p = live(x) && mine(x.s); if (!p) return {title: 'FIND A SCHOOL', extra: T('Enter the portal first.', 20, 110, 440, 20, 8, muted, 'center')};
    var f = H.frame(), all = O.schools(x.m), out = '', me = O.worth(x.m), per = 7; f.tab = f.tab || 'best';
    [['BEST PROGRAMS', 'best'], ['MY LEVEL', 'fit'], ['EASIEST TO START', 'low'], ['A TO Z', 'abc']].forEach(function (q, i) {
      out += H.button(q[0], 8 + i * 116, 33, 114, 22, function () { f.tab = q[1]; f.at = 0; H.refresh(); }, f.tab === q[1] ? 'j-selected' : 'j-tab');
    });
    all.sort(f.tab === 'best' ? function (a, b) { return b.stars - a.stars; } : f.tab === 'fit' ? function (a, b) { return Math.abs(a.stars - me) - Math.abs(b.stars - me); } : f.tab === 'low' ? function (a, b) { return a.stars - b.stars; } : function (a, b) { return a.name < b.name ? -1 : 1; });
    var pages = Math.ceil(all.length / per); f.at = Math.max(0, Math.min(pages - 1, f.at || 0));
    all.slice(f.at * per, f.at * per + per).forEach(function (r, i) {
      var y = 57 + i * 25, on = p.rows.some(function (q) { return q.uid === r.uid; });
      out += B(8, y, 464, 24, 'var(--j-pane,#281e3c)') + ui.logo(r.uid, 12, y + 2, 20) + T(r.name, 38, y, 180, 24, 9) + T('★★★★★'.slice(0, Math.max(1, Math.round(r.stars))), 226, y, 80, 24, 9, gold) +
        H.button(on ? 'ON YOUR LIST' : 'ASK (1 TIME)', 356, y + 2, 112, 20, on || x.time < 1 ? null : function () {
          if (!H.spend(1)) return; var row = O.row(x.m, r.uid); if (!row) return;
          p.rows = K.add(p.rows, row); H.save(); H.refresh(); H.toast(row.name + ': ' + row.spot + ', ' + money(row.nil) + ' a week, interest ' + row.interest);
        }, 'j-primary');
    });
    var turn = function (n) { return function () { f.at = (f.at + n + pages) % pages; H.refresh(); }; };
    return {title: 'FIND A SCHOOL', extra: out, footer: H.button('<', 156, 237, 32, 28, turn(-1), 'j-tab') + T((f.at + 1) + '/' + pages, 190, 237, 56, 28, 8, gold, 'center') + H.button('>', 248, 237, 32, 28, turn(1), 'j-tab') + H.button('MY LIST', 366, 237, 104, 28, H.back, 'j-tab')};
  });
  root.RL27Transfer = {arrived: arrived, rows: function (s) { var p = mine(s); return p && p.rows || null; }, status: status, live: live};
})(typeof window !== 'undefined' ? window : globalThis);
