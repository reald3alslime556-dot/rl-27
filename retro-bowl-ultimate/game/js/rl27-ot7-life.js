/*
 * RL 27 OT7 in a career: what a spring of 7-on-7 does for you.
 *
 *  invites    a club only calls if you have the stars for it (need)
 *  scouts     colleges come to your games: interest, NIL, new faces, offers
 *  squad      four recruits from your own class are on your club; win together
 *             and they are easier to bring to your college (rl27-hs-core start)
 *  rival      he plays for another club in your conference, under his own name
 *  MVP        a big season wins the award: draft night and the Hall of Fame
 *             speech bring it up (journey.titles27)
 *  pro        in the NFL you run a club of your own, once a season
 *
 * rl27-ot7-page.js draws it; the season itself is rl27-ot7-core.js.
 */
(function (root) {
  'use strict';
  var C = root.RBC27Career, K = root.RL27OT7Core, rnd = Math.random;
  if (!C || !K || root.RL27OT7Life) return;
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d || 0; }
  function hash(s) { return root.RL27HsCore.hash(s); }
  function board() { var b = root.RBC27CareerRecruit; return b && b.state ? b.state() : null; }

  // ---- Invites --------------------------------------------------------------
  function need(id) { var p = K.TEAMS[id].power; return p >= 8.2 ? 4 : p >= 6.6 ? 3 : p >= 5.6 ? 2 : 1; }
  function stars() { var st = board(); return st ? num(st.stars, 3) : 3; }
  function invited(id) { return stars() >= need(id); }

  // ---- The squad ---------------------------------------------------------------
  function rows(h) { var st = board(); return root.RL27Hs && st ? root.RL27Hs.ranks(h, st).rows : []; }
  var SKILL = {QB: 1, RB: 1, WR: 1, TE: 1, LB: 1, DB: 1, S: 1};
  function squad(h, id) { // the same four every time you look: hashed by club
    var t = K.TEAMS[id], top = t.power >= 8 ? 5 : t.power >= 6 ? 4 : 3, me = h.position || 'QB', used = {}, out = [];
    rows(h).filter(function (r) { return r.tag !== 'me' && r.tag !== 'rival' && SKILL[r.pos] && r.pos !== me && r.stars <= top; })
      .sort(function (a, b) { return hash(id + a.id) % 997 - a.stars * 90 - (hash(id + b.id) % 997 - b.stars * 90); })
      .some(function (r) { if (used[r.pos]) return false; used[r.pos] = 1; out.push({id: r.id, name: r.name, pos: r.pos, stars: r.stars}); return out.length === 4; });
    return out;
  }
  function trust(h, id) { var d = h.journey && h.journey.hs27; return d && d.ot7 ? num(d.ot7[id]) : 0; }
  function bond(h, s, won) { // counted when you ask them to join you (rl27-hs-core.js)
    var d = h.journey && h.journey.hs27; if (!d) return; d.ot7 = d.ot7 || {};
    (s.squad || []).forEach(function (m) { var up = won ? 6 : 2; d.ot7[m.id] = Math.min(40, num(d.ot7[m.id]) + up); var q = d.peers && d.peers[m.id]; if (q && q.uid == null) q.i = Math.min(100, num(q.i) + up); });
  }

  // ---- Your rival ------------------------------------------------------------------
  function rival(h, me) {
    var V = root.RL27Rival, H = root.RBC27Journey, r = null;
    try { r = h.journey.rival27 || V && V.ensure({setup: true, s: h, j: h.journey, pos: h.position || 'QB'}); } catch (_) {} if (!r) return null;
    var clubs = K.conf(K.TEAMS[me].conf).filter(function (id) { return id !== me && need(id) <= Math.max(num(r.stars, 3), 1); }).sort(function (a, b) { return K.TEAMS[b].power - K.TEAMS[a].power; });
    if (!clubs.length) return null; return {name: r.n, pos: r.pos, team: clubs[hash(r.n) % Math.min(3, clubs.length)], met: 0};
  }

  // A new spring: who is with you, and where he is.
  function begin(h, s) { s.squad = squad(h, s.me); s.rival = rival(h, s.me); s.grades = []; s.news = []; }

  // ---- After a game ----------------------------------------------------------------
  // g = the game, line = your numbers when you played it (null when simulated).
  function after(h, s, g, line, list) {
    var hot = [];
    var mine = g.a === s.me, us = mine ? g.sa : g.sb, them = mine ? g.sb : g.sa, won = us > them, news = [], st = board(), HK = root.RL27HsCore, Sr = root.RBC27CareerSenior, foe = mine ? g.b : g.a;
    var grade = line && Number.isFinite(line.g) ? line.g : null; if (grade != null) s.grades.push(grade); bond(h, s, won);
    if (st && HK && Sr) {
      var big = /semi|final/.test(g.stage) ? 1.5 : 1, uids = grade != null || rnd() < 0.4 ? HK.scouts(st.rows, st.pool || [], num(st.stars, 3), rnd).slice(0, /group|semi|final/.test(g.stage) ? 3 : 2) : [];
      uids.forEach(function (uid) {
        var row = st.rows.filter(function (r) { return r.uid === uid; })[0], fresh = !row;
        if (fresh) { var sc = (st.pool || []).filter(function (q) { return q.uid === uid; })[0]; if (!sc) return; row = Sr.rowFor(sc, st.stars, rnd); st.rows.push(row); }
        var score = grade == null ? won ? 10 : 7 : grade + (won ? 1.5 : 0), up = Math.round(Math.max(-3, Math.min(14, (score - 7.5) * 1.6)) * big); row.interest = Math.max(0, Math.min(100, Math.round(num(row.interest) + up)));
        var w = grade != null ? HK.impress(row, grade, rnd) : null, name = HK.title(row.name).toUpperCase();
        news.push(w && w.promise ? [name + ' SAW THAT. THEY PROMISED YOU A BIGGER ROLE.', 1] : fresh ? [name + ' CAME TO SEE YOU FOR THE FIRST TIME.', 1] : [name + ' WAS WATCHING.  INTEREST ' + (up < 0 ? '' : '+') + up, up > 0 ? 1 : 0]);
      });
      try { hot = root.RL27Buzz ? root.RL27Buzz.game(h, s, g, line, list) : []; } catch (e) { console.warn('[RL27] highlights', e); }
      var k = C.knobs(); if (h.schedule && h.schedule.length) k.crSrWeeks = h.schedule.length;
      Sr.offers(st, k).forEach(function (n) { news.unshift(['OFFER!  ' + HK.title(n).toUpperCase() + ' WANTS YOU.', 2]); });
    }
    if (s.rival && s.rival.team === foe) {
      s.rival.met++; s.rival[won ? 'me' : 'him'] = num(s.rival[won ? 'me' : 'him']) + 1; var r = h.journey.rival27;
      if (r && root.RL27RivalCore) root.RL27RivalCore.met(r, us, them); news.unshift([won ? 'YOU BEAT ' + s.rival.name.toUpperCase() + '. HE IS NOT GOING TO FORGET IT.' : s.rival.name.toUpperCase() + ' GOT THE BETTER OF YOU THIS TIME.', won ? 1 : -1]);
    }
    s.news = hot.concat(news).slice(0, 2); s.buzz = hot.length ? 1 : 0;
  }
  // The season is over: the trophy and the award go in the book.
  function close(h, s) {
    var g = s.grades || [], avg = g.length ? g.reduce(function (a, b) { return a + b; }, 0) / g.length : 0, champ = s.champ === s.me, reached = /RUNNERS|SEMI|CHAMP/.test(K.result(s));
    s.mvp = champ && (g.length >= 3 ? avg >= 9 : rnd() < 0.3) || reached && g.length >= 4 && avg >= 13; var list = h.journey.titles27 = h.journey.titles27 || [];
    if (champ) list.push({y: 0, kind: 'ot7', name: 'OT7 Championship', mvp: s.mvp ? 1 : 0}); if (s.mvp) list.push({y: 0, kind: 'award', name: 'OT7 MVP'});
    if (root.RL27Fans && root.RL27Fans.add && (champ || s.mvp)) root.RL27Fans.add(h, [{kind: 'writer', mood: 'win', who: 'Pete Rourke', tag: 'The Beat', check: 1, text: [h.fname, h.lname].join(' ') + (s.mvp ? ' is your OT7 MVP. ' : ' wins it all in OT7. ') + 'Every college in the country saw it.'}]);
  }

  // ---- Real names on the field: your squad, and your rival on the other side -------------
  var GROUP = {QB: 1, RB: 2, TE: 3, WR: 4, LB: 7, DB: 8, S: 9};
  function rename(list, men) {
    if (list == null || !root.ds_exists(list, 2)) return; var used = {};
    men.forEach(function (m) {
      for (var i = 0; i < root.ds_list_size(list); i++) {
        var p = root.ds_list_find_value(list, i); if (used[i] || !C.exists(p) || C.get(p, 'rb_career_hs') === 1 || num(C.get(p, 'position')) !== GROUP[m.pos]) continue; used[i] = 1;
        var n = String(m.name).split(' '); C.set(p, 'fname', n[0]); C.set(p, 'lname', n.slice(1).join(' ')); ['skill', 'speed'].forEach(function (k) { C.set(p, k, Math.max(num(C.get(p, k)), Math.min(10, m.stars * 2))); }); break;
      }
    });
  }
  function dress(run) {
    var g = root.global, h = run.h, s = h && root.RL27OT7.load(h).season; if (!s) return; var mine = run.home ? g.gmlexh_roster_p1 : g.gmlexh_roster_p0, his = run.home ? g.gmlexh_roster_p0 : g.gmlexh_roster_p1;
    rename(mine, s.squad || []); if (s.rival && s.rival.team === run.them) rename(his, [{name: s.rival.name, pos: s.rival.pos, stars: num(h.journey.rival27 && h.journey.rival27.stars, 4)}]);
  }

  // ---- The pro: a club of your own ----------------------------------------------------------
  function proYear(x) { return num(x.pro && x.pro.year) || num(x.j.proYear, 1); }
  function proDone(x, s) { // a title pays in fans and clout; journey.social is the same store the weekly stories use
    var champ = s.champ === s.me, d = x.j.social; if (d) d.fans = Math.round(num(d.fans) * (champ ? 1.08 : 1.02) + (champ ? 5000 : 500)); x.s.clout = Math.min(100, num(x.s.clout) + (champ ? 5 : 1));
    if (champ) (x.j.titles27 = x.j.titles27 || []).push({y: proYear(x), kind: 'ot7own', name: 'OT7 Championship as owner'});
    var H = root.RBC27Journey; if (H.news) H.news(x, champ ? 'OT7 CHAMPION OWNER' : 'OT7 SPRING', K.TEAMS[s.me].name + (champ ? ' wins the OT7 title under your name.' : ' finished ' + K.record(s, s.me).w + '-' + K.record(s, s.me).l + ' this spring.'));
  }
  root.RL27OT7Life = {need: need, stars: stars, invited: invited, squad: squad, trust: trust, begin: begin, after: after, close: close, dress: dress, proYear: proYear, proDone: proDone};
})(typeof window !== 'undefined' ? window : globalThis);
