/*
 * RL 27 NFL endorsements (your own player). Phone DEALS, the TEAM page and
 * WALLET all open the page. One deal per product; two brands fight for each.
 *
 * Brands call when your star power is high enough: fame, reputation, followers,
 * rating, starting and awards. Signed deals pay every week of the season, pay
 * extra for a big game, and want one commercial a season. Cleats come with
 * your own pair for the field.
 *
 * Saved in journey.endorse27 {deals, offers, cool, at, games, earned, awarded}.
 * Rules and brands: rl27-endorse-core.js. The old weekly jobs are SIDE JOBS.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27EndorseCore, S = root.RL27Stage, W = root.RBC27CareerSocial, G = root.RBC27CareerGear;
  if (!H || !H.ui || !C || !K || !S || !W || !W.earn || root.RL27Endorse) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', rnd = Math.random, cat = 'cleats', sure = '';
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function cash(n) { n = Math.round(n); return n >= 1e6 ? '$' + (n / 1e6).toFixed(2).replace(/\.?0+$/, '') + 'M' : n >= 1e4 ? '$' + Math.round(n / 1e3) + 'K' : '$' + n.toLocaleString('en-US'); }
  function live(x) { return !!(x && x.pro && x.pro.player && !x.preview && !x.setup && !x.pro.retired && !x.j.retired); }
  function social(x) { W.mood(x.s); return x.s.journey.social; }
  function named(x) { return String(x.pro.player.name || 'The rookie'); }
  function last(x) { return named(x).split(' ').slice(1).join(' ') || named(x); }
  function talk(x, posts) { if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(x.s, posts); }
  function touch(x, e) { if (root.RL27Fans && root.RL27Fans.apply) root.RL27Fans.apply(x.s, e); }
  function award(q) { try { return JSON.stringify(q.award || '').indexOf('"' + q.player.name + '"') >= 0; } catch (_) { return false; } }
  function power(x) { var d = social(x), q = x.pro; return K.star({fame: x.s.clout, rep: d.rep, fans: d.fans, ovr: q.rating, start: q.player.start, pos: q.player.pos, award: award(q)}); }
  function now(x) { return {year: x.pro.year, week: x.pro.finished ? K.K.weeks + 1 : Math.max(1, num(x.pro.week, 1))}; }
  function book(x) {
    var e = x.j.endorse27;
    if (!e) { e = x.j.endorse27 = {deals: [], offers: [], cool: {}, at: now(x), games: num((x.pro.player.stats || {}).games), earned: 0, awarded: 0}; e.offers = K.calls(e, power(x), rnd, true); }
    return e;
  }
  function pay(x, e, n, label) { if (n > 0) { W.earn(x.s, n, label); e.earned = num(e.earned) + n; } }
  function find(e, b) { return {deal: e.deals.filter(function (d) { return d.b === b.id; })[0], offer: e.offers.filter(function (o) { return o.b === b.id; })[0], rival: e.deals.filter(function (d) { return d.b !== b.id && K.brand(d.b).cat === b.cat; })[0]}; }

  H.week('rl27endorse', function (x) {
    if (!live(x)) return; if (!x.j.endorse27) { book(x); return; }
    var e = book(x), at = now(x), q = x.pro, stats = q.player.stats || {}, games = num(stats.games), weeks = K.due(e.at, at), turned = at.year !== e.at.year, d = social(x), i, total = 0, notes = [];
    if (turned) e.games = 0;
    e.deals.forEach(function (v) { var b = K.brand(v.b); for (i = 0; i < weeks; i++) total += K.weekly(v, turned ? K.K.weeks : num(e.at.week) + i); if (!turned && K.late(v, at.week) && !v.warned && at.week <= K.K.weeks) { v.warned = 1; notes.push([b.name, 'Still waiting on your commercial. Half pay until it is done.']); } });
    pay(x, e, total, 'ENDORSEMENTS');
    if (games > num(e.games) && K.big(q.player.pos, q.player.last)) { var extra = 0; e.deals.forEach(function (v) { extra += v.big; v.bigs = num(v.bigs) + 1; }); pay(x, e, extra, 'BIG GAME BONUS'); if (extra) notes.push(['BIG GAME BONUS', cash(extra) + ' from your sponsors.']); }
    e.games = games;
    if (q.finished && e.awarded !== at.year && award(q) && e.deals.length) { e.awarded = at.year; var prize = 0; e.deals.forEach(function (v) { prize += Math.round(v.year * K.K.award); }); pay(x, e, prize, 'AWARD BONUS'); notes.push(['AWARD BONUS', cash(prize) + ' from your sponsors.']); }
    if (d.rep < K.K.scandal && e.deals.length) { // the clause nobody reads
      var gone = e.deals.slice().sort(function (a, b) { return b.year - a.year; })[0], gb = K.brand(gone.b); e.deals = e.deals.filter(function (v) { return v !== gone; }); e.cool[gb.id] = 12;
      notes.push([gb.name, 'Dropped you over your reputation.']); talk(x, [{kind: 'writer', mood: 'loss', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: gb.name + ' has cut ties with ' + last(x) + '. "We wish him well."'}]);
    }
    if (turned) e.deals = e.deals.filter(function (v) {
      v.years--; v.shot = 0; v.bigs = 0; delete v.warned; if (v.years > 0) return true;
      var b = K.brand(v.b), o = power(x) >= b.need ? K.quote(b, power(x), rnd) : null; notes.push([b.name, o ? 'Your deal is up. They want you back.' : 'Your deal is up.']); if (o) { o.said = 'They want you back.'; e.offers.push(o); } return false;
    });
    Object.keys(e.cool).forEach(function (k) { if (--e.cool[k] <= 0) delete e.cool[k]; });
    e.offers = e.offers.filter(function (o) { return --o.left > 0; }); delete e.called;
    var fresh = K.calls(e, power(x), rnd); fresh.forEach(function (o) { notes.push([K.brand(o.b).name, 'Wants to talk about a deal.']); }); e.offers = e.offers.concat(fresh); e.at = at;
    if (H.news) notes.slice(0, 3).forEach(function (n) { H.news(x, n[0], n[1]); });
  });

  // ---- Deals -----------------------------------------------------------------------------------
  function sign(x, b) {
    var e = book(x), f = find(e, b); if (!f.offer || f.rival || f.deal) return; var o = f.offer, v = K.deal(o);
    e.deals.push(v); e.offers = e.offers.filter(function (q) { return K.brand(q.b).cat !== b.cat; }); pay(x, e, o.sign, b.name + ' SIGNING'); touch(x, {fans: 400, rep: 1});
    if (b.gear && G) { var w = G.wardrobe(x.s); if (w.owned.indexOf(b.gear) < 0) w.owned.push(b.gear); w.equipped.cleats = b.gear; x.s.gear = w; }
    talk(x, [{kind: 'writer', mood: 'win', who: 'Lena Marsh', tag: 'Sunday Wire', check: 1, text: b.cat === 'cover' ? last(x) + ' IS ON THE COVER OF ' + b.name + '.' : last(x) + ' signs with ' + b.name + ': ' + o.years + (o.years === 1 ? ' season, ' : ' seasons, ') + cash(o.year) + ' a year.'}, {kind: 'fan', mood: 'win', who: '@touchdown_tina', tag: '', text: b.cat === 'cleats' ? 'I need those ' + last(x) + ' cleats YESTERDAY' : b.cat === 'cover' ? last(x).toUpperCase() + ' COVER ATHLETE!!! I called it' : 'Not me buying ' + b.name + ' because of ' + last(x)}]);
    if (H.news) H.news(x, 'SIGNED WITH ' + b.name, cash(o.year) + ' a season. ' + cash(o.sign) + ' up front.'); H.save(); H.refresh(); H.toast(cash(o.sign) + ' in your bank');
  }
  function more(x, b) {
    var e = book(x), f = find(e, b), a; if (!f.offer) return; a = K.ask(f.offer, power(x)); e.offers = e.offers.filter(function (o) { return o !== f.offer; });
    if (a) e.offers.push(a); else { e.cool[b.id] = K.K.cool; H.toast(b.name + ' walked away'); } H.save(); H.refresh();
  }
  function agent(x, b) { var e = book(x), f = find(e, b); if (f.offer || f.deal || f.rival || e.called || e.cool[b.id] || power(x) < b.need || !H.spend(1)) return; e.called = 1; var o = K.quote(b, power(x), rnd, 0.12); o.said = 'Your agent made the call.'; e.offers.push(o); H.save(); H.refresh(); }
  function drop(x, b) { var e = book(x); sure = ''; e.deals = e.deals.filter(function (v) { return v.b !== b.id; }); e.cool[b.id] = 10; touch(x, {rep: -K.K.dropRep}); H.save(); H.refresh(); H.toast('Deal ended'); }

  // ---- Products: [x, y, w, h, color] on a 20 x 16 grid. '*' is the brand's color. -------------------
  var ART = {
    cleats: [[2, 5, 5, 6, '*'], [1, 4, 2, 4, '*'], [6, 5, 3, 1, '#fff'], [7, 6, 4, 5, '*'], [11, 7, 4, 4, '*'], [15, 8, 3, 3, '*'], [8, 6, 1, 2, '#fff'], [10, 7, 1, 2, '#fff'], [12, 7, 1, 2, '#fff'], [3, 9, 8, 1, '#fff'], [2, 11, 17, 1, '#f4f4f4'], [3, 12, 2, 2, '#222'], [7, 12, 2, 2, '#222'], [12, 12, 2, 2, '#222'], [16, 12, 2, 2, '#222']],
    drink: [[8, 0, 4, 2, '#f4f4f4'], [8, 2, 4, 1, '#222'], [7, 3, 6, 12, '*'], [6, 5, 8, 10, '*'], [6, 7, 8, 5, '#f4f4f4'], [9, 7, 3, 2, '#222'], [8, 9, 3, 1, '#222'], [9, 10, 2, 2, '#222'], [7, 4, 1, 3, 'rgba(255,255,255,.5)']],
    truck: [[1, 7, 18, 5, '*'], [8, 3, 7, 4, '*'], [9, 4, 2, 3, '#bfe4f7'], [12, 4, 2, 3, '#bfe4f7'], [1, 6, 7, 1, '#222'], [18, 8, 1, 2, '#fff2a8'], [1, 8, 1, 2, '#ff6a5a'], [3, 10, 4, 4, '#222'], [13, 10, 4, 4, '#222'], [4, 11, 2, 2, '#c9d2e0'], [14, 11, 2, 2, '#c9d2e0'], [1, 11, 2, 1, '#c9d2e0'], [17, 11, 2, 1, '#c9d2e0']],
    audio: [[5, 1, 10, 2, '#222'], [3, 2, 2, 6, '#222'], [15, 2, 2, 6, '#222'], [1, 7, 5, 7, '*'], [14, 7, 5, 7, '*'], [2, 9, 2, 3, '#f4f4f4'], [16, 9, 2, 3, '#f4f4f4'], [6, 8, 1, 5, '#222'], [13, 8, 1, 5, '#222']],
    food: [[2, 1, 16, 3, '#c98a3c'], [3, 4, 14, 2, '#ffd35c'], [4, 6, 12, 2, '#ffd35c'], [5, 8, 10, 2, '#ffd35c'], [6, 10, 8, 2, '#ffd35c'], [8, 12, 4, 2, '#ffd35c'], [9, 14, 2, 1, '#ffd35c'], [5, 4, 3, 3, '*'], [12, 5, 3, 3, '*'], [8, 8, 3, 3, '*']],
    cover: [[3, 0, 14, 16, '#222'], [4, 1, 12, 3, '*'], [4, 4, 12, 11, '#20365e'], [8, 5, 4, 4, '#f4f4f4'], [11, 7, 2, 1, '#c9d2e0'], [6, 9, 8, 6, '*'], [9, 10, 2, 4, '#fff']]
  };
  ART.chips = [[4, 1, 12, 14, '*'], [4, 0, 12, 1, '#f4f4f4'], [4, 15, 12, 1, '#f4f4f4'], [5, 4, 10, 4, '#f4f4f4'], [6, 5, 8, 2, '#222'], [6, 10, 4, 3, '#ffd35c'], [10, 9, 4, 3, '#ffe08a']];
  function art(b) { return ART[b.id === 'crunch' ? 'chips' : b.cat]; }
  function icon(b, x, y, k) { return art(b).map(function (r) { return B(x + r[0] * k, y + r[1] * k, r[2] * k, r[3] * k, r[4] === '*' ? b.color : r[4]); }).join(''); }
  function product(b, x, y, k) { var g = S.g; art(b).forEach(function (r) { g.fillStyle = r[4] === '*' ? b.color : r[4]; g.fillRect(x + r[0] * k, y + r[1] * k, r[2] * k, r[3] * k); }); }

  // ---- Pages ----------------------------------------------------------------------------------------
  function closed(title) { return {title: title, extra: B(60, 80, 360, 60) + ui.para('Endorsements open once you are playing in the NFL.', 78, 98, 326, 2, 8)}; }
  function open(id) { return function () { cat = id; sure = ''; H.open('endorseDeal'); }; }
  H.page('endorse', function (x) {
    if (!live(x)) return closed('ENDORSEMENTS');
    var e = book(x), n = power(x), at = now(x), week = 0; e.deals.forEach(function (d) { week += K.weekly(d, at.week); });
    var out = B(8, 34, 464, 38) + T('STAR POWER', 16, 37, 90, 13, 8, muted) + T(n, 16, 51, 40, 18, 14, gold) + T(K.tier(n), 58, 53, 110, 14, 8, '#fff') + ui.bar(112, 41, 118, 6, n, 100, gold) +
      T('A WEEK', 250, 37, 70, 13, 7, muted) + T(cash(week), 250, 51, 90, 17, 11, green) + T('EARNED', 352, 37, 110, 13, 7, muted, 'right') + T(cash(num(e.earned)), 352, 51, 110, 17, 11, green, 'right');
    K.CATS.forEach(function (c, i) {
      var bs = K.of(c[0]), d = e.deals.filter(function (v) { return K.brand(v.b).cat === c[0]; })[0], os = e.offers.filter(function (o) { return K.brand(o.b).cat === c[0]; }), b = d ? K.brand(d.b) : os.length ? K.brand(os[0].b) : bs[0], need = Math.min(bs[0].need, bs[1].need), locked = !d && !os.length && n < need, l = 8 + i % 2 * 235, y = 76 + Math.floor(i / 2) * 52;
      var state = d ? (d.shot ? 'SIGNED' : 'SHOOT DUE') : os.length ? os.length + (os.length === 1 ? ' OFFER' : ' OFFERS') : locked ? 'LOCKED' : 'OPEN', tone = d ? d.shot ? green : gold : os.length ? gold : locked ? red : muted;
      out += H.button(ui.cell(icon(b, 6, 8, 2) + T(c[1], 53, 5, 116, 14, c[1].length > 13 ? 7 : 8, '#fff') + T(state, 160, 5, 64, 14, 7, tone, 'right') + T(d ? b.name : os.length ? os.map(function (o) { return K.brand(o.b).name; }).join(' + ') : locked ? 'Needs ' + need + ' star power' : 'No calls yet', 53, 19, 170, 13, os.length > 1 ? 7 : 8, d || os.length ? gold : muted) +
        T(d ? cash(d.year) + ' a season' : os.length ? 'Up to ' + cash(Math.max.apply(null, os.map(function (o) { return o.year; }))) + ' a season' : 'Up to ' + cash(Math.max(bs[0].pay, bs[1].pay)) + '+ a season', 53, 32, 170, 12, 7, muted)), l, y, 229, 49, open(c[0]), d ? 'j-selected' : os.length ? 'j-tab' : 'j-flat', true, {'aria-label': c[1] + ', ' + state});
    });
    return {title: 'ENDORSEMENTS', extra: out, footer: H.button('SIDE JOBS', 262, 238, 100, 28, function () { H.open('nil'); }, 'j-tab') + H.button('BANKING', 368, 238, 104, 28, function () { H.open('banking'); }, 'j-tab')};
  });
  function row(l, y, a, b, ink) { return T(a, l + 10, y, 104, 14, 7, muted) + T(b, l + 90, y, 129, 14, 9, ink || '#fff', 'right'); }
  function card(x, e, b, l) {
    var f = find(e, b), n = power(x), d = f.deal, o = f.offer, at = now(x), out = B(l, 34, 229, 197, d ? '#3b2a55' : null) + B(l, 34, 229, 3, b.color) + icon(b, l + 10, 43, 2.2) + T(b.name, l + 62, 42, 160, 17, b.name.length > 13 ? 9 : 11, gold) + ui.para(b.line, l + 62, 59, 160, 2, 7, '#fff'), y = 88, say = '', tone = muted;
    if (d || o) {
      var v = d || o;
      out += row(l, y, 'A SEASON', cash(v.year), green) + row(l, y + 16, d ? 'SEASONS LEFT' : 'LENGTH', d ? String(d.years) : o.years + (o.years === 1 ? ' SEASON' : ' SEASONS')) + (d ? row(l, y + 32, 'EACH WEEK', cash(K.weekly(d, at.week)), K.late(d, at.week) ? red : green) : row(l, y + 32, 'TODAY', cash(o.sign), gold)) + row(l, y + 48, 'BIG GAME', '+' + cash(v.big), gold) + T(K.goal(x.pro.player.pos), l + 10, y + 62, 209, 12, 7, muted, 'right');
    } else out += row(l, y, 'STAR POWER', n + ' / ' + b.need, n >= b.need ? green : red) + row(l, y + 16, 'PAYS ABOUT', cash(b.pay) + '+') + T(b.style === 'games' ? 'Pays more for big games.' : 'Pays more every week.', l + 10, y + 34, 209, 13, 7, muted) + (b.gear ? T('Comes with your own cleats.', l + 10, y + 47, 209, 13, 7, muted) : '');
    if (d) {
      say = d.shot ? 'Commercial done. ' + num(d.bigs) + (num(d.bigs) === 1 ? ' big game' : ' big games') + ' so far.' : K.late(d, at.week) ? 'Half pay until you film the commercial.' : 'One commercial due by week ' + K.K.shootBy + '.'; tone = d.shot ? green : gold; out += T(say, l + 10, 168, 209, 14, 7, tone);
      if (sure === b.id) return out + H.button('KEEP IT', l + 8, 188, 104, 36, function () { sure = ''; H.refresh(); }, 'j-primary') + H.button('END (REP -' + K.K.dropRep + ')', l + 117, 188, 104, 36, function () { drop(x, b); }, 'j-tab');
      return out + (d.shot ? H.button('WATCH IT AGAIN', l + 8, 188, 138, 36, function () { shoot(x, b, true); }, 'j-tab') : H.button(x.time < 2 ? 'NEEDS 2 TIME' : 'FILM IT (2 TIME)', l + 8, 188, 138, 36, x.time < 2 ? null : function () { shoot(x, b, false); }, 'j-primary')) + H.button('END DEAL', l + 151, 188, 70, 36, function () { sure = b.id; H.refresh(); }, 'j-flat');
    }
    if (f.rival) return out + T('You are with ' + K.brand(f.rival.b).name + '.', l + 10, 194, 209, 24, 8, muted, 'center');
    if (o) return out + T(o.said || o.left + (o.left === 1 ? ' week' : ' weeks') + ' to decide.', l + 10, 168, 209, 14, 7, o.firm ? red : o.said ? green : muted) + H.button('SIGN', l + 8, 188, 104, 36, function () { sign(x, b); }, 'j-primary') + H.button(o.firm ? 'PUSH AGAIN' : 'ASK FOR MORE', l + 117, 188, 104, 36, function () { more(x, b); }, 'j-tab');
    if (n < b.need) return out + ui.para('Win, post and play well to get on their list.', l + 10, 168, 209, 2, 7, muted);
    if (e.cool[b.id]) return out + T('Not talking to you right now.', l + 10, 194, 209, 24, 8, red, 'center');
    return out + T(e.called ? 'Your agent already called someone this week.' : 'They pay a little less if you call them.', l + 10, 168, 209, 14, 6, muted) + H.button(x.time < 1 ? 'NEEDS 1 TIME' : 'HAVE AGENT CALL (1 TIME)', l + 8, 188, 213, 36, e.called || x.time < 1 ? null : function () { agent(x, b); }, 'j-tab');
  }
  H.page('endorseDeal', function (x) {
    if (!live(x)) return closed('ENDORSEMENTS');
    var e = book(x), bs = K.of(cat), name = K.CATS.filter(function (c) { return c[0] === cat; })[0][1];
    return {title: name, extra: card(x, e, bs[0], 8) + card(x, e, bs[1], 243), footer: H.button('ALL DEALS', 368, 238, 104, 28, function () { H.open('endorse'); }, 'j-tab')};
  });

  // ---- The commercial ----------------------------------------------------------------------------------
  var SAY = {cool: {cleats: 'You can chase me. You will not catch me.', drink: 'Fourth quarter. Still going.', truck: 'I carry the team. It carries me.', audio: 'Eighty thousand people. I hear none of them.', food: 'Game day starts here.', cover: 'You wanted me on your team. Now you have me.'},
    funny: {cleats: 'My grandma ran a 4.4 in these.', drink: 'I put it on my cereal. Do not do that.', truck: 'It fits five linemen. We tried six.', audio: 'What? I cannot hear you. That is the point.', food: 'My nutritionist is not allowed to see this ad.', cover: 'My rating is too low and I have called about it.'},
    heart: {cleats: 'I had one pair growing up. My mom taped them every week.', drink: 'For everyone still practicing after the lights go off.', truck: 'My dad drove me to every game. This one is for him.', audio: 'Before every game I play the song my family danced to.', food: 'Every Friday the whole team ate at our house.', cover: 'I used to stay up all night playing this with my brother.'}};
  function views(n) { return n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : Math.round(n / 1e3) + 'K'; }
  function shoot(x, b, again) {
    var e = book(x), d = find(e, b).deal, q = x.pro, club = q.club >= 0 ? S.club(q.club) : null, shirt = club ? '#' + club.primary : '#24407a', pic = S.face({map: C.exists(x.p) ? x.p : S.stranger(named(x)), pos: x.pos, state: x.s, shirt: shirt, helmet: club ? '#' + club.helmet : '#ffffff'}), got = null, chosen = again && d && d.take || 'cool', money = d ? Math.round(d.year * K.K.shoot / 1000) * 1000 : 0;
    if (!d || S.active || !again && (d.shot || !H.spend(2))) return;
    function set(t, a) { // a studio: seamless backdrop in the brand's color, two lights, the product on a stand
      var g = S.g, f = S.H - 40, c = S.rgb(b.color), bg = g.createLinearGradient(0, 0, 0, f); bg.addColorStop(0, S.css(S.mix(c, [10, 8, 20], 0.72))); bg.addColorStop(1, S.css(S.mix(c, [10, 8, 20], 0.32))); g.fillStyle = bg; g.fillRect(0, 0, S.W, f); g.fillStyle = S.css(S.mix(c, [10, 8, 20], 0.5)); g.fillRect(0, f, S.W, S.H - f); g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(0, f, S.W, 1.5); S.lights(0.8, [130, 360], f);
      S.pic(pic, 118 - (1 - a) * 60, f + 6, Math.min(170, S.H - 74)); var k = Math.min(6, (S.H - 130) / 20), px = 350 - k * 10, py = f - 22 - k * 16 + Math.sin(t / 600) * 2; g.fillStyle = '#1a1426'; g.fillRect(350 - k * 9, f - 18, k * 18, 20); g.fillStyle = b.color; g.fillRect(350 - k * 9, f - 18, k * 18, 2); product(b, px, py, k);
    }
    function slate(t) { // the clapperboard
      var g = S.g, y = S.H / 2 - 52, open = t < 700 ? 0.32 : Math.max(0, 0.32 - (t - 700) / 260); g.fillStyle = 'rgba(6,4,12,.72)'; g.fillRect(0, 0, S.W, S.H); g.fillStyle = '#17131f'; g.fillRect(150, y + 18, 180, 92); g.save(); g.translate(150, y + 16); g.rotate(-open); for (var i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#17131f' : '#f4f4f4'; g.fillRect(i * 20, -14, 20, 14); } g.restore();
      S.word(b.name, 240, y + 38, 15, b.color, 'center', 164); S.word('STARRING ' + last(x).toUpperCase(), 240, y + 62, 9, '#fff', 'center', 164); S.word('TAKE 1', 170, y + 90, 9, '#cfc6e0'); S.word('YEAR ' + num(x.j.proYear, 1), 310, y + 90, 9, '#cfc6e0', 'right');
    }
    function pick(id) { chosen = id; got = K.take(id, power(x), rnd); d.shot = 1; d.take = id; d.seen = got.views; pay(x, e, money, b.name + ' COMMERCIAL'); touch(x, {fans: got.fans, rep: got.rep});
      talk(x, [got.mood === 'viral' ? {kind: 'fan', mood: 'win', who: '@endzone_eddie', tag: '', text: 'The ' + last(x) + ' ' + b.name + ' ad has ' + views(got.views) + ' views and I am 400 of them'} : got.mood === 'flop' ? {kind: 'troll', mood: 'loss', who: '@film_dont_lie', tag: '', text: last(x) + ' in that ' + b.name + ' ad... stick to football'} : {kind: 'fan', mood: 'good', who: '@sunday_sam', tag: '', text: 'ok the new ' + b.name + ' commercial with ' + last(x) + ' is pretty good'}]); H.save(); }
    var scenes = [{sound: 'card', hold: 900, auto: 1900, draw: function (t) { set(t, 1); slate(t); }}];
    if (!again) scenes.push({hold: 500, picks: K.TAKES.map(function (q) { return {t: q.t, go: function () { pick(q.id); }}; }), draw: function (t) { set(t, S.out(S.span(t, 0, 500))); S.word('HOW DO YOU PLAY IT?', S.W / 2, Math.max(22, S.H * 0.1), 14, '#fff', 'center'); S.word(K.TAKES.map(function (q) { return q.t + ': ' + q.note.toLowerCase(); }).join('     '), S.W / 2, Math.max(22, S.H * 0.1) + 18, 7, '#ffe9b0', 'center', 450); }});
    scenes.push({hold: 1700, sound: 'open', draw: function (t) { set(t, 1); var line = '"' + SAY[chosen][b.cat] + '"', g = S.g; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(0, 0, S.W, 46); S.wrap(line.slice(0, Math.floor(t / 26)), S.W / 2, line.length > 30 ? 15 : 24, 10, '#fff', 310, 16, 'center'); S.fade(S.span(t, 1700, 400), function () { S.g.fillStyle = 'rgba(0,0,0,.6)'; S.g.fillRect(0, S.H - 42, S.W, 42); S.word(b.name, 14, S.H - 21, 16, b.color, 'left', 200); S.word(b.line, S.W - 14, S.H - 28, 9, '#fff', 'right', 240); }); }});
    if (b.cat === 'cover') scenes.push({hold: 1300, sound: 'win', enter: function () { S.confetti([b.color, '#ffffff', shirt], 80); }, draw: function (t) { // the box
      var g = S.g, h = S.H - 34, w = h * 0.74, k = S.out(S.span(t, 0, 600)), l = 150 - w / 2 - (1 - k) * 80, y = 17; S.hall(b.color, 1, [150]); g.fillStyle = '#0c0a12'; g.fillRect(l - 4, y - 4, w + 8, h + 8); var bg = g.createLinearGradient(0, y, 0, y + h); bg.addColorStop(0, shirt); bg.addColorStop(1, '#0c1024'); g.fillStyle = bg; g.fillRect(l, y, w, h); g.save(); g.beginPath(); g.rect(l, y, w, h); g.clip(); S.pic(pic, l + w / 2, y + h - 26, h * 0.72); g.restore(); g.fillStyle = b.color; g.fillRect(l, y, w, 30); S.word(b.name, l + w / 2, y + 16, 13, '#14141f', 'center', w - 12); g.fillStyle = 'rgba(0,0,0,.75)'; g.fillRect(l, y + h - 28, w, 28); S.word(named(x).toUpperCase(), l + w / 2, y + h - 14, 11, '#fff', 'center', w - 12);
      S.fade(S.span(t, 600, 400), function () { S.word('COVER ATHLETE', 366, S.H * 0.4, 18, '#ffe08a', 'center', 200); S.word('IN STORES EVERYWHERE', 366, S.H * 0.4 + 24, 9, '#fff', 'center', 200); }); }});
    scenes.push({hold: 900, sound: 'chime', draw: function (t) { var seen = got ? got.views : num(d.seen, 200000), mood = got ? got.mood : 'good', y = S.H * 0.24; set(t, 1); S.g.fillStyle = 'rgba(8,5,16,.78)'; S.g.fillRect(0, 0, S.W, S.H); S.word(mood === 'viral' ? 'IT WENT VIRAL' : mood === 'flop' ? 'THE INTERNET HAS JOKES' : 'THAT IS A WRAP', S.W / 2, y, 20, mood === 'flop' ? '#ffa28f' : '#ffe08a', 'center', 420); S.word(views(seen * S.out(S.span(t, 200, 1100))) + ' VIEWS', S.W / 2, y + 38, 24, '#fff', 'center');
      if (got) S.fade(S.span(t, 900, 400), function () { S.word('+' + cash(money) + ' FOR THE SHOOT', S.W / 2, y + 72, 11, '#74e5bd', 'center'); S.word('FOLLOWERS ' + (got.fans < 0 ? '' : '+') + got.fans.toLocaleString('en-US') + (got.rep ? '     REPUTATION ' + (got.rep > 0 ? '+' : '') + got.rep : ''), S.W / 2, y + 92, 9, '#fff', 'center'); }); }});
    // Leaving before a pick still films it, so the time is never wasted.
    S.open({label: b.name + ' commercial', scenes: scenes, done: function () { if (!again && !got) pick('cool'); H.refresh(); }});
  }
  root.RL27Endorse = {live: live, book: book, power: power, shoot: shoot, unread: function (x) { return live(x) && x.j.endorse27 ? x.j.endorse27.offers.length : 0; }};
})(typeof window !== 'undefined' ? window : globalThis);
