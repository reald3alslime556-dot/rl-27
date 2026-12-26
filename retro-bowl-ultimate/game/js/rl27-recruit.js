/*
 * RL 27 player recruiting: the RECRUIT app on the career phone.
 *
 * Meet real players from other schools, build a friendship during the season
 * and pitch them on your school. After the season (career-offseason.js calls
 * step() between your own portal choice and signing day) each one decides, and
 * those who say yes join your roster with their ratings, face and stats.
 *
 * Rules and words: rl27-recruit-core.js. Friends are kept in the career's own
 * save (journey.rl27). Moving a player is dynasty recruiting's job:
 * RBC27Recruiting.moveOne. College only: not in high school or the NFL.
 */
(function (root) {
  'use strict';
  var H = root.RBC27Journey, C = root.RBC27Career, K = root.RL27RecruitCore;
  if (!H || !H.ui || !C || !K || root.RL27Recruit) return;
  var ui = H.ui, T = ui.text, B = ui.box, gold = ui.gold, muted = ui.muted, green = ui.green, red = '#ffa28f', pink = '#ff8fb0';
  var picked = null, mode = '', receipt = null; // the open conversation

  function book(x) {
    var b = x.j.rl27 || (x.j.rl27 = {friends: [], landed: []});
    return b;
  }
  function college(x) { return !!x && !x.setup && !x.pro && !x.preview && !x.j.retired; }
  function num(v, d) { v = Number(v); return Number.isFinite(v) ? v : d; }

  // ---- The league ----------------------------------------------------------
  function team(m, uid) { return root.gml_Script_s_get_team_by_id(m, m, uid); }
  function roster(m, uid) {
    var t = team(m, uid);
    return C.exists(t) && root.rb_dynasty_from_team(t) || [];
  }
  function school(m, uid) { var t = team(m, uid); return C.exists(t) ? String(C.get(t, 'name') || '') : ''; }
  var starCache = {key: '', stars: {}};
  function stars(x) {
    if (starCache.key !== x.key) starCache = {key: x.key, stars: root.RBC27CareerOffers.programStars(x.m)};
    return starCache.stars;
  }
  function classOf(age) { return ['FR', 'SO', 'JR', 'SR'][K.clamp(num(age, 18) - 18, 0, 3)]; }
  function card(p, uid) {
    return {ref: String(p.id), uid: uid, name: String(p.name || ''), pos: p.pos, stars: Math.round(num(p.stars, 1) * 10) / 10, age: num(p.age, 18),
      face: [num(p.skin, 0), 0, num(p.face_y, 0), num(p.face_x, 0)], line: statLine(p)};
  }
  function statLine(p) {
    var s = p.stats || {}, n = function (k) { return num(s[k], 0); };
    if (p.pos === 'QB' && n('yards')) return n('yards') + ' YDS ' + n('touchdowns') + ' TD';
    if (n('rush_yards') > n('yards')) return n('rush_yards') + ' RUSH ' + n('rush_touchdowns') + ' TD';
    if (n('yards')) return n('yards') + ' YDS ' + n('touchdowns') + ' TD';
    if (n('tackles')) return n('tackles') + ' TKL' + (n('sacks') ? ' ' + n('sacks') + ' SCK' : '');
    return '';
  }
  // Where he is now (a player can change schools without you).
  function locate(m, f) {
    var has = function (uid) { return roster(m, uid).filter(function (p) { return String(p.id) === f.ref; })[0]; };
    var p = has(f.uid);
    if (p) return {p: p, uid: f.uid};
    for (var i = 0; i < root.ds_list_size(m.gmlteamlist); i++) {
      var uid = num(C.get(root.ds_list_find_value(m.gmlteamlist, i), 'uid'), -1);
      if (uid !== f.uid && uid !== num(m.gmlmyteam_id, -2) && (p = has(uid))) { f.uid = uid; return {p: p, uid: uid}; }
    }
    return null;
  }

  // The four places you can meet people.
  var SOURCES = [['OPPONENT', 'opp'], ['CONFERENCE', 'conf'], ['TOP STARS', 'top'], ['OLD SCHOOL', 'old']];
  var listCache = {key: '', list: []};
  function people(x, source, pos) {
    var m = x.m, me = num(m.gmlmyteam_id, -1), key = [x.key, source, pos, me].join('|');
    if (listCache.key === key) return listCache.list;
    var uids = [];
    if (source === 'opp') { var o = ui.matchup(x); if (o.uid != null) uids = [num(o.uid, -1)]; }
    else if (source === 'old') uids = (x.s.schools || []).map(Number);
    else {
      var level = stars(x), conf = num(C.get(m.gmlmyteam, 'conference'), -1);
      Object.keys(level).forEach(function (uid) {
        uid = Number(uid);
        if (source === 'conf' && num(C.get(team(m, uid), 'conference'), -2) !== conf) return;
        uids.push(uid);
      });
    }
    var out = [];
    uids.filter(function (u, i) { return u >= 0 && u !== me && uids.indexOf(u) === i; }).forEach(function (uid) {
      roster(m, uid).forEach(function (p) {
        // A senior has no season left to give you.
        if (!p || !p.id || num(p.age, 18) >= 21 || pos !== 'ALL' && p.pos !== pos) return;
        out.push(card(p, uid));
      });
    });
    out.sort(function (a, b) { return b.stars - a.stars; });
    listCache = {key: key, list: out.slice(0, 60)};
    return listCache.list;
  }

  // How true each pitch is of your school right now.
  function facts(x, f) {
    var m = x.m, level = stars(x), mine = num(level[num(m.gmlmyteam_id, -1)], 2.5), his = num(level[f.uid], 2.5), above = 0;
    for (var i = 0; i < root.ds_list_size(m.gmlroster); i++) {
      var p = root.ds_list_find_value(m.gmlroster, i);
      if (C.exists(p) && String(C.get(p, 'rb_depth_pos') || '') === f.pos &&
        num(C.get(p, 'rb_nil_stars'), num(C.get(p, 'starrating'), 0)) >= f.stars) above++;
    }
    var slots = (root.RBC27Recruiting && root.RBC27Recruiting.SLOTS || []).filter(function (s) { return s === f.pos; }).length;
    var w = num(C.get(m.gmlmyteam, 'wins'), 0), l = num(C.get(m.gmlmyteam, 'losses'), 0);
    return {playing: K.playingTruth(above, slots), winning: (w + 1.5) / (w + l + 3) * 0.6 + mine / 5 * 0.4,
      nil: K.clamp(0.5 + (mine - his) / 4 + mine / 20, 0, 1), friend: K.clamp(0.3 + f.bond / 100, 0, 1), gap: his - mine};
  }

  // ---- Drawing helpers ---------------------------------------------------------
  function face(x, f, l, y, n) {
    var k = f.face || [0, 0, 0, 0];
    return ui.portrait(Object.assign({}, x, {p: null, pos: f.pos,
      s: {position: f.pos, journey: {build: {look: {skin: k[0], face: k[1], row: k[2], set: k[3]}}}}}), l, y, n);
  }
  function starText(n) { return (Math.round(n * 2) / 2).toFixed(1).replace('.0', '') + ' STAR'; }
  function meter(label, n, l, y, w, c) { return T(label, l, y, w - 30, 12, 8) + T(n, l + w - 30, y, 30, 12, 8, c, 'right') + ui.bar(l, y + 14, w, 5, n, 100, c); }
  function nav(id) { return function () { H.open(id); }; }
  function sorry(title) {
    return {title: title, extra: B(60, 80, 360, 90) + ui.para('This opens once you are playing in college. Make friends around the country, then talk them into joining you.', 78, 96, 326, 4, 8)};
  }
  function friendAt(x) { return book(x).friends.filter(function (f) { return f.ref === picked; })[0]; }
  function talk(f) { picked = f.ref; mode = ''; receipt = null; f.unread = false; H.open('recruitTalk'); }

  // ---- RECRUIT: your people ------------------------------------------------------
  H.page('recruits', function (x) {
    if (!college(x)) return sorry('RECRUIT');
    var b = book(x), out = '';
    if (!b.friends.length) {
      out += B(8, 34, 464, 197) + T('BRING THEM WITH YOU', 20, 44, 440, 18, 10, gold) +
        ui.para('Meet players on other teams and build a real friendship. Learn what they like and what they want in a school.', 20, 70, 440, 3, 8) +
        ui.para('When the season ends, the ones who believe you will transfer in and play beside you.', 20, 116, 440, 3, 8) +
        H.button('FIND PLAYERS', 150, 172, 180, 38, nav('recruitFind'), 'rbc-ui-pick');
      return {title: 'RECRUIT', extra: out};
    }
    b.friends.forEach(function (f, i) {
      var y = 34 + i * 33, warm = K.chance(f);
      out += H.button(ui.cell(B(0, 32, 464, 1, 'var(--j-rule,#796093)') + face(x, f, 4, 2, 28) + T(f.pos + ' ' + f.name, 40, 3, 172, 14, 8, f.unread ? gold : '#fff') +
        T(school(x.m, f.uid).toUpperCase() + '  ' + starText(f.stars), 40, 17, 172, 12, 7, muted) + ui.logo(f.uid, 214, 4, 24) +
        T('BOND', 246, 3, 60, 12, 7, muted) + ui.bar(246, 17, 84, 5, f.bond, 100, pink) +
        T('INTEREST', 340, 3, 70, 12, 7, muted) + ui.bar(340, 17, 84, 5, f.interest, 100, warm > 0 ? green : gold) +
        (f.unread ? B(434, 9, 24, 13, '#e0485e') + T('NEW', 434, 9, 24, 13, 7, '#fff', 'center') : T('›', 440, 4, 16, 24, 11, gold, 'right'))),
        8, y, 464, 33, function () { talk(f); }, 'j-quiet', true, {'aria-label': f.name});
    });
    var room = K.K.maxFriends - b.friends.length;
    return {title: 'RECRUIT', extra: out, footer:
      H.button(room ? 'FIND PLAYERS' : 'LIST IS FULL', 318, 237, 152, 28, room ? nav('recruitFind') : null, 'rbc-ui-pick')};
  });

  // ---- FIND PLAYERS ------------------------------------------------------------------
  var POS = ['ALL', 'QB', 'RB', 'WR', 'TE', 'OL', 'DL', 'OLB', 'MLB', 'DB', 'S', 'K', 'P'];
  H.page('recruitFind', function (x) {
    if (!college(x)) return sorry('FIND PLAYERS');
    var b = book(x), st = H.frame(), out = '';
    var tabs = SOURCES.filter(function (s) { return s[1] !== 'old' || (x.s.schools || []).some(function (u) { return Number(u) !== num(x.m.gmlmyteam_id, -1); }); });
    if (!st.source) st.source = ui.matchup(x).uid != null ? 'opp' : 'conf';
    st.pos = st.pos || 'ALL'; st.at = st.at || 0;
    var w = Math.floor((356 - tabs.length * 4) / tabs.length);
    tabs.forEach(function (s, i) {
      out += H.button(s[0], 8 + i * (w + 4), 33, w, 24, function () { st.source = s[1]; st.at = 0; }, st.source === s[1] ? 'j-selected' : 'j-tab');
    });
    out += H.button('POS: ' + st.pos, 368, 33, 104, 24, function () { st.pos = POS[(POS.indexOf(st.pos) + 1) % POS.length]; st.at = 0; }, 'j-tab');
    var known = {};
    b.friends.forEach(function (f) { known[f.ref] = 1; });
    var list = people(x, st.source, st.pos), per = 5, pages = Math.max(1, Math.ceil(list.length / per));
    st.at = Math.min(st.at, pages - 1);
    if (!list.length) out += ui.para(st.source === 'opp' ? 'No game this week. Try your conference.' : 'Nobody here at that position.', 20, 110, 440, 2, 8, muted);
    list.slice(st.at * per, st.at * per + per).forEach(function (p, i) {
      var y = 61 + i * 34;
      out += B(8, y, 464, 32) + face(x, p, 11, y + 2, 28) + T(p.pos + ' ' + p.name, 46, y + 3, 176, 14, 8) +
        T(starText(p.stars) + '  ' + classOf(p.age), 46, y + 17, 176, 12, 7, gold) + ui.logo(p.uid, 226, y + 4, 24) +
        T(school(x.m, p.uid).toUpperCase(), 256, y + 3, 124, 14, 8) + T(p.line, 256, y + 17, 124, 12, 7, muted) +
        (known[p.ref] ? T('IN YOUR PHONE', 380, y + 9, 86, 14, 7, green, 'center') :
          H.button('TEXT HIM', 384, y + 4, 80, 24, b.friends.length < K.K.maxFriends ? function () {
            var f = K.meet(Object.assign({from: String(x.s.fname || C.get(x.p, 'fname') || 'me')}, p), x.key);
            b.friends.push(f); talk(f);
          } : null, 'j-primary'));
    });
    var move = function (d) { return function () { st.at = (st.at + d + pages) % pages; }; };
    return {title: 'FIND PLAYERS', extra: out, footer: (pages > 1 ? H.button('<', 170, 237, 34, 28, move(-1), 'j-tab') +
      T((st.at + 1) + '/' + pages, 206, 237, 60, 28, 8, gold, 'center') + H.button('>', 268, 237, 34, 28, move(1), 'j-tab') : '') +
      H.button('MY PEOPLE', 366, 237, 104, 28, nav('recruits'), 'j-tab')};
  });

  // ---- One friend -----------------------------------------------------------------------
  function after(f, r, what) {
    if (!r) return;
    receipt = (r.bond ? 'BOND ' + (r.bond > 0 ? '+' : '') + r.bond : '') + (r.interest ? '  INTEREST ' + (r.interest > 0 ? '+' : '') + r.interest : '');
    if (!receipt) receipt = what;
    mode = '';
  }
  H.page('recruitTalk', function (x) {
    if (!college(x)) return sorry('RECRUIT');
    var f = friendAt(x), b = book(x);
    if (!f) return {title: 'RECRUIT', extra: T('He is not in your phone anymore.', 20, 110, 440, 20, 8, muted, 'center'), footer: H.button('MY PEOPLE', 366, 237, 104, 28, nav('recruits'), 'j-tab')};
    f.unread = false;
    var n = K.nature(f.ref), key = x.key, out = '';
    // Left: who he is and what you have learned.
    out += B(8, 34, 158, 197) + face(x, f, 14, 40, 46) + T(f.pos + ' ' + classOf(f.age), 66, 42, 96, 13, 8, gold) + T(starText(f.stars), 66, 57, 96, 13, 8) +
      T(K.rank(f), 66, 72, 96, 13, 7, pink) + ui.logo(f.uid, 14, 91, 20) + T(school(x.m, f.uid).toUpperCase(), 38, 94, 124, 14, 8) +
      meter('BOND', f.bond, 16, 116, 142, pink) + meter('INTEREST', f.interest, 16, 140, 142, K.chance(f) > 0 ? green : gold) +
      T(K.mood(f), 16, 162, 142, 13, 7, muted) +
      T('LIKES', 16, 180, 142, 11, 7, muted) + T(f.bond >= K.K.likeBond ? K.find(K.TOPICS, n.likes).label : 'KEEP TALKING', 16, 191, 142, 12, 7, f.bond >= K.K.likeBond ? '#fff' : muted) +
      T('WANTS', 16, 205, 142, 11, 7, muted) + T(f.bond >= K.K.wantBond ? K.find(K.ANGLES, n.wants).want : 'GET CLOSER TO HIM', 16, 216, 142, 12, 7, f.bond >= K.K.wantBond ? '#fff' : muted);
    // Right: the phone.
    out += ui.phone(172, 34, 300, 197, f.name.toUpperCase(), '');
    var log = f.log.slice(-3), y = 51;
    log.forEach(function (e) {
      out += ui.bubble(e.text, e.me ? 214 : 180, y, 250, 27, !!e.me, undefined, 7);
      y += 30;
    });
    if (receipt) out += T(receipt, 180, 143, 284, 12, 8, /-/.test(receipt) ? red : green, 'center');
    var opts = mode === 'chat' ? K.TOPICS : mode === 'pitch' ? K.ANGLES : null;
    if (opts) {
      opts.forEach(function (o, i) {
        out += H.button(o.label, 180 + (i % 2) * 145, 158 + Math.floor(i / 2) * 35, 139, 31, function () {
          if (mode === 'chat') { after(f, K.chat(f, o.id, key), 'SENT'); return; }
          if (!H.spend(K.K.pitchCost)) return;
          after(f, K.pitch(f, o.id, facts(x, f), key), 'SENT');
        }, 'j-primary');
      });
    } else {
      var chat = K.can(f, 'chat', key), hang = K.can(f, 'hang', key), pitch = K.can(f, 'pitch', key);
      out += H.button(chat ? 'TEXT HIM (FREE)' : 'TEXTED THIS WEEK', 180, 158, 139, 31, chat ? function () { mode = 'chat'; receipt = null; } : null, 'j-primary') +
        H.button(hang ? 'HANG OUT (1 TIME)' : 'MET THIS WEEK', 325, 158, 139, 31, hang ? function () { if (H.spend(K.K.hangCost)) after(f, K.hang(f, key), 'DONE'); } : null, 'j-primary') +
        H.button(f.bond < K.K.pitchBond ? 'PITCH AT 25 BOND' : pitch ? 'PITCH YOUR SCHOOL (1 TIME)' : 'PITCHED THIS WEEK', 180, 193, 284, 31,
          pitch ? function () { mode = 'pitch'; receipt = null; } : null, 'rbc-ui-pick');
    }
    var foot = (opts ? H.button('NEVER MIND', 250, 237, 108, 28, function () { mode = ''; }, 'j-tab') :
        H.button(mode === 'drop' ? 'SURE?' : 'LOSE TOUCH', 250, 237, 108, 28, function () {
          if (mode !== 'drop') { mode = 'drop'; return; }
          b.friends.splice(b.friends.indexOf(f), 1); mode = ''; H.open('recruits');
        }, 'j-quiet')) + H.button('MY PEOPLE', 366, 237, 104, 28, nav('recruits'), 'j-tab');
    return {title: 'RECRUIT', extra: out, footer: foot};
  });

  // ---- The week turns --------------------------------------------------------------------
  H.week('rl27.recruit', function (x) {
    if (!college(x) || !x.j.rl27) return;
    x.j.rl27.friends.forEach(function (f) { K.week(f); });
  });

  // ---- After the season --------------------------------------------------------------------
  // done(m) goes on with the offseason. message(m, text) shows the native card,
  // whose Continue calls the offseason's own next step.
  function step(m, done, message) {
    var s = C.state(m), b = s && s.journey && s.journey.rl27, year = num(m.gmlyear, 1);
    if (!b || !b.friends.length || b.year === year || !root.RBC27Recruiting || !root.RBC27Recruiting.moveOne) return done();
    b.year = year; // decided once, even if the page is reloaded
    if (typeof root.rb_dynasty_sync_rosters === 'function') root.rb_dynasty_sync_rosters(m);
    var me = num(m.gmlmyteam_id, -1), gone = [], here = [];
    b.friends = b.friends.filter(function (f) {
      if (f.uid === me) { gone.push(f.name + ' is your teammate now.'); return false; } // you moved to his school
      var at = locate(m, f);
      if (!at) { gone.push(f.name + ' has played his last college game.'); return false; }
      f.age = num(at.p.age, f.age); f.stars = Math.round(num(at.p.stars, f.stars) * 10) / 10;
      here.push(f);
      return true;
    });
    var room = root.RBC27Recruiting.rosterRoom(m), lines = [], tried = false;
    K.decide(here, room).forEach(function (d) {
      var f = d.friend, from = school(m, f.uid);
      if (d.result === 'coming') {
        var ok = false;
        try { ok = root.RBC27Recruiting.moveOne(m, f.uid, f.ref); } catch (e) { C.warn('recruit move', e); }
        tried = true;
        if (ok) {
          lines.push(f.pos + ' ' + f.name + ' is IN! He is leaving ' + from + ' to play with you.');
          b.landed.push({name: f.name, pos: f.pos, from: from, year: year});
          b.friends.splice(b.friends.indexOf(f), 1);
          try { root.RBC27CareerWeek.news(m, f.pos + ' ' + f.name + ' transfers from ' + from + ' to ' + school(m, me) + '. "My guy talked me into it."'); } catch (_) {}
          return;
        }
      }
      if (d.result === 'full' || d.result === 'coming') { tried = true; lines.push(f.name + ' wanted in, but there was no roster spot.'); }
      else if (d.result === 'stays') { tried = true; lines.push(f.name + ' thought hard about it and is staying at ' + from + '.'); }
      f.interest = Math.round(f.interest * 0.6);
    });
    C.save(s, m);
    lines = lines.concat(gone).slice(0, 6);
    if (!lines.length) return done();
    message(m, (tried ? 'YOUR PHONE BLOWS UP' : 'AROUND THE COUNTRY') + '\n\n' + lines.join('\n'));
  }

  root.RL27Recruit = {step: step, facts: facts, people: people, book: book,
    unread: function (x) { return x && x.j.rl27 ? x.j.rl27.friends.filter(function (f) { return f.unread; }).length : 0; }};
})(typeof window !== 'undefined' ? window : globalThis);
