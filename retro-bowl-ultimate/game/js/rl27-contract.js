/*
 * RL 27: negotiate your contract (your own player).
 *
 * NFL: years, pay per year and a signing bonus with your club, or with a club
 *   that offers you a deal as a free agent. The salary goes on the league's
 *   books (careerContract in dynasty/pro-league), so it uses real cap room.
 * College: what the school's collective pays you each week, for one or two
 *   years. It is the normal COLLECTIVE deal in s.deals; moving schools ends it.
 * Three tries. Then they walk away for a few weeks.
 *
 * Saved in journey.deal27. Rules: rl27-contract-core.js.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, L = root.RBC27ProLeague, K = root.RL27ContractCore;
  if (!H || !H.ui || !C || !L || !L.careerTerms || !K || root.RL27Contract) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', SEASON = 14;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function cash(n) { return '$' + Math.round(n).toLocaleString('en-US'); }
  function talk(x, posts) { if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(x.s, posts); }
  function last(x) { return x.pro ? String(x.pro.player.name || '').split(' ').slice(1).join(' ') : String(C.get(C.player(x.m), 'lname') || 'He'); }
  function live(x) { return !!(x && !x.preview && !x.setup && !x.j.retired && (x.pro ? x.pro.player && !x.pro.retired : C.playerSeason(x.m) && C.exists(C.player(x.m)) && !x.j.declaring)); }
  function collective(x) { return (x.s.deals || []).filter(function (d) { return / COLLECTIVE$/.test(d.brand); })[0] || null; }
  function schoolName(x) { return String(C.get(x.m.gmlmyteam, 'name') || 'YOUR SCHOOL'); }
  function when(x) { return x.pro ? x.pro.year * 100 + (x.pro.finished ? 60 : x.pro.week) : num(x.m.gmlyear) * 100 + num(x.m.gmlweek); }

  // Everything about these talks. club: an NFL club offering you a deal, or null for your own team.
  function terms(x, years, club) {
    var d = x.s.journey.social, luck = side(x, club).luck, o;
    if (x.pro) {
      var q = x.pro, own = club == null, t = L.careerTerms(x.m, years, own ? q.club : club), offer = !own && (q.offers || []).filter(function (a) { return a.club === club; })[0];
      if (!t) return null;
      o = {pro: true, club: own ? q.club : club, name: L.team(own ? q.club : club), market: t.market, room: t.room, step: 1, most: 4, pay: num(q.salary), left: num(q.years), few: 1, free: !own || num(q.years) <= 0, rookie: num(x.j.proYear, 1) < 2 && !q.finished,
        lev: K.leverage({starter: own ? q.player.start : offer && offer.gap >= 0, rank: own ? t.rank : 99, trust: own && d ? d.hc : 50, award: own && awards(q), last: own && q.years <= 1, luck: luck})};
      return o;
    }
    var c = collective(x), k = C.knobs(), uid = num(x.m.gmlmyteam_id), stars = root.RBC27CareerOffers && root.RBC27CareerOffers.programStars ? num(root.RBC27CareerOffers.programStars(x.m)[uid], 3) : 3, grade = root.RBC27CareerBuilder.grade(x.s) / 20;
    return {pro: false, club: uid, name: schoolName(x), market: K.snap(num(k.crPortalNil, 400) * stars * (0.6 + grade / 5) * (1 + (years - 1) * 0.04), 50), room: Infinity, step: 50, most: Math.max(1, Math.min(2, num(root.RBC27CareerOffseason && root.RBC27CareerOffseason.remaining ? root.RBC27CareerOffseason.remaining(x.m) : 1) + 1)),
      pay: c ? c.pay : 0, left: c ? c.weeks : 0, few: 4, free: !c, rookie: false, lev: K.leverage({starter: !num(C.get(C.player(x.m), 'backup')), rank: 99, trust: num(x.m.gmlrelationship_boss, 50), luck: luck})};
  }
  function awards(q) { try { return JSON.stringify(q.award || '').indexOf('"' + q.player.name + '"') >= 0; } catch (_) { return false; } }
  function side(x, club) {
    var id = (x.pro ? 'n' : 'c') + (club == null ? (x.pro ? x.pro.club : num(x.m.gmlmyteam_id)) : club), d = x.j.deal27, year = x.pro ? x.pro.year : num(x.m.gmlyear);
    if (!d || d.id !== id || d.year !== year) d = x.j.deal27 = {id: id, year: year, left: K.K.patience, luck: Math.random(), until: 0, said: '', back: null};
    if (d.until && when(x) >= d.until) { d.until = 0; d.left = K.K.patience; d.said = ''; d.back = null; }
    return d;
  }
  function money(o, v) { return o.pro ? '$' + v + 'M' : cash(v); }
  function max(o) { return K.ceiling(o.market, o.lev, o.room, o.step, 0); }
  function sign(x, o, offer, club) {
    try {
      if (o.pro) { if (!L.careerContract(x.m, {years: offer.years, salary: offer.pay}, club == null ? null : club)) return H.toast('That deal is gone.'); }
      else {
        var c = collective(x); x.s.deals = (x.s.deals || []).filter(function (d) { return d !== c; });
        x.s.deals.push({brand: o.name.toUpperCase() + ' COLLECTIVE', pay: offer.pay, weeks: SEASON * offer.years, energy: 0, uid: o.club});
      }
    } catch (e) { C.warn('contract talks', e); return H.toast(String(e && e.message || 'Could not save that deal.')); }
    var bonus = offer.bonus * (o.pro ? 1000000 : 1); x.s.money = num(x.s.money) + bonus; if (o.pro) x.j.proEarnings = num(x.j.proEarnings) + bonus;
    delete x.j.deal27;
    var words = o.pro ? offer.years + (offer.years === 1 ? ' year, ' : ' years, ') + '$' + (offer.years * offer.pay + offer.bonus) + 'M' : offer.years + (offer.years === 1 ? ' year' : ' years') + ' at ' + cash(offer.pay) + ' a week';
    talk(x, [{kind: 'writer', mood: 'win', who: o.pro ? 'Lena Marsh' : 'Pete Rourke', tag: o.pro ? 'Sunday Wire' : 'The Beat', check: 1, text: 'DONE DEAL: ' + last(x) + ' and ' + (o.pro ? 'the ' : '') + o.name + ' agree on ' + words + '.'}, {kind: 'fan', mood: 'win', who: '@touchdown_tina', tag: '', text: last(x).toUpperCase() + ' GOT PAID. As he should.'}]);
    if (H.news) H.news(x, 'NEW CONTRACT', o.name + ': ' + words + '.');
    H.save(); if (!o.pro) C.save(x.s, x.m);
    var f = H.frame(); f.signedKey = H.context().key; f.signed = words + (offer.bonus ? (o.pro ? ', with ' : ' plus ') + money(o, offer.bonus) + (o.pro ? ' of it up front' : ' up front') : ''); H.refresh();
  }
  function propose(x, o, offer, club) {
    var d = side(x, club), top = max(o), a = K.answer(offer, top);
    if (a.result === 'yes') return sign(x, o, offer, club);
    d.left = Math.max(0, d.left - a.lose); d.back = top >= o.step ? K.counter(offer, top, o.step) : null;
    if (a.trust && x.pro && x.s.journey.social) x.s.journey.social.hc = Math.max(0, x.s.journey.social.hc + a.trust);
    if (a.trust && !x.pro) x.m.gmlrelationship_boss = Math.max(20, num(x.m.gmlrelationship_boss, 50) + a.trust);
    d.said = d.left <= 0 ? '"We are done talking for now."' : o.pro && K.cost(offer) > o.room ? '"We do not have the cap room for that."' : a.result === 'close' ? '"We are close. Come down a little."' : a.result === 'insult' ? '"Is that a joke?"' : '"That is not our number."';
    if (d.left <= 0) { d.until = when(x) + K.K.cool; talk(x, [{kind: 'writer', mood: 'loss', who: o.pro ? 'Lena Marsh' : 'Pete Rourke', tag: o.pro ? 'Sunday Wire' : 'The Beat', check: 1, text: 'Contract talks between ' + last(x) + ' and ' + (o.pro ? 'the ' : '') + o.name + ' have stalled.'}]); }
    H.save(); H.refresh();
  }
  function stepper(label, value, y, less, more, sub) {
    return T(label, 163, y, 72, 28, 8, muted) + H.button('-', 236, y, 32, 28, less, 'j-tab') + T(value, 270, y + (sub ? 1 : 0), 158, sub ? 16 : 28, 12, '#fff', 'center') + (sub ? T(sub, 270, y + 17, 158, 11, 7, muted, 'center') : '') + H.button('+', 430, y, 32, 28, more, 'j-tab');
  }
  H.page('contractTalk', function (x) {
    if (!live(x)) return {title: 'CONTRACT TALKS', extra: B(60, 80, 360, 60) + ui.para('Contract talks open once you are on a college or NFL team.', 78, 98, 326, 2, 8)};
    var f = H.frame(), club = x.pro && x.pro.club < 0 ? (x.pro.offers || []).some(function (a) { return a.club === f.club; }) ? f.club : talkClub : null;
    if (x.pro && x.pro.club < 0 && !(x.pro.offers || []).some(function (a) { return a.club === club; }) && (!f.signed || f.signedKey !== x.key)) club = x.pro.offers && x.pro.offers[0] ? x.pro.offers[0].club : null;
    if ((!f.signed || f.signedKey !== x.key) && x.pro && x.pro.club < 0 && club == null) return {title: 'CONTRACT TALKS', extra: B(60, 80, 360, 60) + ui.para('No club has an offer for you this week.', 78, 98, 326, 2, 8)};
    f.club = club;
    var id = f.signed && f.signedKey === x.key && x.pro ? x.pro.club : club == null ? x.pro ? x.pro.club : num(x.m.gmlmyteam_id) : club, name = x.pro ? L.team(id) : schoolName(x);
    var out = B(8, 34, 142, 197) + ui.logo(id, 48, 40, 60, !!x.pro) + T(name, 12, 104, 134, 16, 9, gold, 'center');
    if (f.signed && f.signedKey !== x.key) delete f.signed;
    if (f.signed) return {title: 'DEAL SIGNED', extra: out + T(x.pro ? 'UNDER CONTRACT' : 'YOU ARE STAYING', 12, 126, 134, 16, 8, green, 'center') + B(155, 34, 317, 197) + T('CONGRATULATIONS', 163, 60, 300, 24, 15, gold, 'center') + ui.para(f.signed.charAt(0).toUpperCase() + f.signed.slice(1) + '.', 175, 98, 277, 4, 10) + H.button(x.pro ? 'TEAM' : 'BANKING', 235, 180, 156, 36, function () { delete f.signed; H.open(x.pro ? 'pros' : 'banking'); }, 'rbc-ui-pick')};
    var who = (x.pro ? 'n' + x.pro.year : 'c' + x.m.gmlyear) + ':' + id; if (f.who !== who) { f.who = who; f.years = f.pay = f.bonus = 0; }
    var years = f.years || 2, o = terms(x, years, club);
    if (!o) return {title: 'CONTRACT TALKS', extra: B(60, 80, 360, 60) + ui.para('The front office is closed right now.', 78, 98, 326, 2, 8)};
    if (years > o.most) { years = o.most; o = terms(x, years, club); }
    var d = side(x, club), why = K.open(o), pay = f.pay || Math.max(o.step, K.snap(o.market, o.step)), bonus = f.bonus || 0, stepB = o.pro ? 1 : 500, offer = {years: years, pay: pay, bonus: bonus};
    out += T('NOW', 16, 126, 40, 13, 7, muted) + T(o.free && club != null ? 'FREE AGENT' : o.pay ? money(o, o.pay) + (o.pro ? ' / YEAR' : ' / WEEK') : 'NO DEAL', 50, 126, 92, 13, 8, '#fff', 'right') + T('LEFT', 16, 142, 40, 13, 7, muted) + T(!o.left || club != null ? '--' : o.left + (o.pro ? o.left === 1 ? ' YEAR' : ' YEARS' : ' WEEKS'), 50, 142, 92, 13, 8, '#fff', 'right') +
      T('GOING RATE', 16, 158, 70, 13, 7, muted) + T(money(o, o.market), 80, 158, 62, 13, 8, gold, 'right') + (o.pro ? T('CAP ROOM', 16, 174, 70, 13, 7, muted) + T('$' + Math.max(0, o.room) + 'M', 80, 174, 62, 13, 8, o.room < o.market ? red : '#fff', 'right') : '') +
      T('THEIR PATIENCE', 16, 194, 126, 12, 7, muted) + [0, 1, 2].map(function (i) { return B(16 + i * 43, 210, 40, 9, i < d.left ? d.left === 1 ? red : green : '#4b3b66'); }).join('');
    out += B(155, 34, 317, 197);
    if (d.until || why) return {title: 'CONTRACT TALKS', extra: out + T(d.until ? 'TALKS ARE OFF' : 'NOT RIGHT NOW', 163, 62, 300, 22, 13, gold, 'center') + ui.para(d.until ? (d.said ? d.said + ' ' : '') + 'Give it about ' + K.K.cool + ' weeks and try again.' : why, 180, 98, 267, 5, 10)};
    function set(k, v) { return function () { f.years = years; f.pay = pay; f.bonus = bonus; f[k] = v; H.refresh(); }; }
    var total = years * pay + (o.pro ? bonus : 0);
    out += T('YOUR OFFER', 163, 38, 150, 15, 9, gold) + T(o.pro ? '$' + total + 'M TOTAL' : cash(pay * SEASON * years + bonus) + ' TOTAL', 313, 38, 150, 15, 9, green, 'right') +
      stepper('YEARS', String(years), 57, years > 1 ? set('years', years - 1) : null, years < o.most ? set('years', years + 1) : null) +
      stepper(o.pro ? 'PAY' : 'WEEKLY PAY', money(o, pay), 90, pay > o.step ? set('pay', pay - o.step) : null, set('pay', pay + o.step), o.pro ? 'A YEAR' : 'A WEEK') +
      stepper('BONUS', money(o, bonus), 123, bonus > 0 ? set('bonus', bonus - stepB) : null, set('bonus', bonus + stepB), 'UP FRONT, IN YOUR BANK TODAY');
    out += d.said ? T(d.said, 163, 156, 300, 16, 9, '#fff', 'center') + (d.back ? T('THEY OFFER ' + money(o, d.back.pay) + (o.pro ? ' A YEAR' : ' A WEEK') + ' FOR ' + d.back.years + (d.back.years === 1 ? ' YEAR' : ' YEARS'), 163, 172, 300, 14, 8, gold, 'center') : '') : T('A bonus counts against what they will pay each year.', 163, 160, 300, 14, 7, muted, 'center') + T(d.left + ' tries before they walk away.', 163, 173, 300, 13, 7, muted, 'center');
    out += d.back ? H.button('TAKE THEIR OFFER', 163, 190, 147, 36, function () { sign(x, o, d.back, club); }, 'j-tab') + H.button('MAKE OFFER', 316, 190, 147, 36, function () { propose(x, o, offer, club); }, 'rbc-ui-pick') : H.button('MAKE OFFER', 163, 190, 300, 36, function () { propose(x, o, offer, club); }, 'rbc-ui-pick');
    return {title: 'CONTRACT TALKS', extra: out, footer: o.pro && club == null && o.left > 0 ? T((x.pro.finished ? 'New years are added after the ' : 'The new years start after the ') + o.left + ' you have left. The new pay starts now.', 152, 238, 318, 28, 7, muted, 'right') : ''};
  });
  var talkClub = null;
  // A collective only pays its own players.
  H.week('rl27contract', function (x) {
    if (!live(x) || x.pro) return; var uid = num(x.m.gmlmyteam_id);
    x.s.deals = (x.s.deals || []).filter(function (d) { return d.uid == null || num(d.uid) === uid; });
  });
  root.RL27Contract = {live: live, terms: terms, max: max, with: function (club) { talkClub = club; H.open('contractTalk'); },
    line: function (x) { var c = collective(x); return c ? cash(c.pay) + ' a week, ' + c.weeks + ' weeks left' : 'Ask your school to pay you'; }};
})(typeof window !== 'undefined' ? window : globalThis);
