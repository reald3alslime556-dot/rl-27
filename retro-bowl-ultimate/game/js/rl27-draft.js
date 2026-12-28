/*
 * RL 27 draft night: the wait, the call, the podium and the walk out.
 *
 * The NFL league has already made every pick when this plays; it only tells
 * the story. First-round talent waits in the green room, everybody else at
 * home. Picks before yours tick by (your rival's too), and if you go later
 * than the scouts said, the room notices. The phone rings, you answer the GM
 * (what you say counts), the pick is announced and you hold up the jersey.
 *
 * RL27Draft.due(x) is called by the draftNight page and plays it once
 * (journey.show27). RL27Draft.play(x) shows it again without the choice.
 * Console, in a pro career: RL27Draft.play(RBC27Journey.context())
 */
(function (root) {
  'use strict';
  var S = root.RL27Stage, H = root.RBC27Journey, C = root.RBC27Career;
  if (!S || !H || !C || root.RL27Draft) return;
  var api = root.RL27Draft = {enabled: true, play: play, due: due, ordinal: ordinal, story: story};
  function ordinal(n) { var s = ['TH', 'ST', 'ND', 'RD'], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); }
  // Where the scouts had him against where he went: 'slide', 'rise' or ''.
  function story(round, pick) { if (!pick) return round ? 'slide' : ''; if (!round) return 'rise'; return pick > round * 32 + (round === 1 ? 0 : 12) ? 'slide' : pick <= (round - 1) * 32 - 8 ? 'rise' : ''; }
  function due(x) {
    if (!api.enabled || !x || !x.pro || !x.pro.entry || x.j.show27 || S.active || due.busy) return; due.busy = true;
    root.setTimeout(function () { due.busy = false; var y = H.context(); if (H.current() !== 'draftNight' || !y || !y.pro || y.j.show27) return; y.j.show27 = 1; play(y, true); H.save(); }, 60);
  }
  function play(x, first) {
    var q = x.pro, e = q && q.entry; if (!e) return false;
    var L = root.RBC27ProLeague, st = !x.preview && L.state(), log = st && (st.rbDrafts || []).slice(-1)[0], all = log && log.picks || [], pick = S.num(e.pick), club = pick ? S.num(e.draftClub) : S.num(q.club, -1), team = club >= 0 ? S.club(club) : null;
    var name = q.player && q.player.name || [x.s.fname, x.s.lname].filter(Boolean).join(' ') || 'Jordan Hill', first27 = name.split(' ')[0], last = name.split(' ').slice(1).join(' ') || name;
    var guess = /ROUND (\d)/.exec(String(H.scouting(x).round)), round = guess ? Number(guess[1]) : 0, went = story(round, pick), green = round === 1 || pick > 0 && pick <= 32;
    var b = x.j.build || {}, number = b.number != null ? b.number : 7, school = '';
    try { school = x.preview ? '' : String(C.get(x.m.gmlmyteam, 'name') || ''); } catch (_) {}
    var suit = S.face({map: C.exists(x.p) ? x.p : S.stranger(name), pos: x.pos, state: x.s, shirt: '#22283a', helmet: '#ffffff'}), kit = null, crest = team && S.crest(club, true), shield = S.crest('nfl', true), color = team ? S.floor(team.primary, team.secondary) : [60, 70, 100];
    if (team) kit = S.face({map: C.exists(x.p) ? x.p : S.stranger(name), pos: x.pos, state: x.s, shirt: '#' + team.primary, helmet: '#' + team.helmet});
    // The picks that go by while you wait: the last dozen before yours.
    var before = all.filter(function (r) { return !pick || r.n < pick; }), tick = before.slice(-Math.min(12, before.length)), crests = {}, STEP = 620, wait = 1500 + tick.length * STEP + 700;
    tick.forEach(function (r) { crests[r.club] = crests[r.club] || S.crest(r.club, true); });
    var rival = x.j.rival27, words = null, said = null, W = S.W;
    function room(t) { // the green room, or the living room
      var h = S.H, f = h - 46; S.hall(green ? '#1f6a4a' : '#7a5230', 0.9, [120]); var g = S.g;
      if (!green) { g.fillStyle = '#2b1d15'; g.fillRect(56, f - 26, 128, 34); g.fillStyle = '#5a3a28'; g.fillRect(50, f - 14, 140, 24); g.fillStyle = '#6b4632'; g.fillRect(50, f - 20, 14, 30); g.fillRect(176, f - 20, 14, 30); }
      S.pic(suit, 120, f + (green ? 8 : 2), Math.min(126, f - 20));
      if (green) { g.fillStyle = '#e9e4d6'; g.fillRect(62, f - 4, 116, 8); g.fillStyle = '#c4beae'; g.fillRect(62, f + 4, 116, 20); }
      g.fillStyle = '#0a0c14'; g.fillRect(152, f - 14, 13, 9); g.fillStyle = '#26304a'; g.fillRect(153, f - 13, 11, 7); // his phone
    }
    var scenes = [
      {sound: 'open', hold: 700, draw: function (t) {
        S.hall('#1d3f8a', 1); S.badge(shield.img, W / 2, S.H - 100, 84 * S.pop(S.span(t, 100, 600))); S.crowd();
        S.fade(S.span(t, 350, 500), function () { S.word('DRAFT NIGHT', W / 2, S.H * 0.17, 30, '#ffe08a', 'center'); });
        S.fade(S.span(t, 900, 500), function () { S.word(green ? 'YOU ARE IN THE GREEN ROOM' : 'WATCHING FROM HOME WITH THE FAMILY', W / 2, S.H * 0.17 + 24, 9, '#fff', 'center'); S.word(round ? 'SCOUTS HAVE YOU IN ROUND ' + round : 'SCOUTS ARE NOT SURE YOU GET PICKED', W / 2, S.H * 0.17 + 38, 8, '#d5ddff', 'center'); });
        var ot7 = (x.j.titles27 || []).filter(function (q) { return q.name === 'OT7 MVP' || q.kind === 'ot7'; }).pop(); if (ot7) S.fade(S.span(t, 1500, 500), function () { S.word(ot7.name === 'OT7 MVP' ? 'THE OT7 MVP. THEY HAVE KNOWN HIS NAME SINCE HIGH SCHOOL.' : 'AN OT7 CHAMPION IN HIGH SCHOOL', W / 2, S.H * 0.86, 8, '#c6ff00', 'center', 440); });
      }},
      {hold: 700, auto: wait + 1500, sound: 'card', draw: function (t) {
        room(t); var g = S.g, i = Math.min(tick.length - 1, Math.floor((t - 900) / STEP)), x0 = 214, top = Math.max(16, S.H * 0.09), over = t > wait;
        S.word(over ? pick ? 'ON THE CLOCK' : 'THE DRAFT IS OVER' : 'THE PICKS ARE IN', x0, top, 9, '#ffe08a');
        for (var n = 0; n < 6; n++) {
          var r = tick[i - n]; if (!r) continue; var k = n ? 1 : S.out(S.span(t, 900 + i * STEP, 260)), y = top + 14 + (n + (n ? S.out(S.span(t, 900 + i * STEP, 260)) - 1 : 0)) * 21, his = rival && r.name === rival.n;
          S.fade((n ? 1 - n * 0.14 : k), function () { g.fillStyle = his ? 'rgba(170,40,40,.85)' : 'rgba(8,10,22,.72)'; g.fillRect(x0, y, 254, 19); S.badge(crests[r.club].img, x0 + 14, y + 9.5, 17); S.word('#' + r.n, x0 + 28, y + 10, 8, '#ffe08a'); S.word(r.pos + ' ' + r.name.toUpperCase(), x0 + 68, y + 10, 8, '#fff', 'left', 112); S.word(his ? 'YOUR RIVAL' : String(r.school || '').toUpperCase(), x0 + 250, y + 10, 6.5, his ? '#fff' : '#b9c4e8', 'right', 64); });
        }
        var y2 = top + 14 + 6 * 21 + 10;
        if (over) S.fade(S.span(t, wait, 300), function () { if (pick) { S.badge(crest.img, x0 + 16, y2 + 2, 26); S.word('#' + pick + '  ' + String(team.name + ' ' + team.mascot).toUpperCase(), x0 + 36, y2 + 2, 10, '#fff', 'left', 216); } else S.word('NOBODY CALLED YOUR NAME', x0, y2 + 2, 11, '#ffa28f', 'left', 250); });
        else if (went === 'slide' && t > wait * 0.45) S.word('YOU ARE SLIDING. THE PHONE IS QUIET.', x0, y2 + 2, 8, '#ffa28f', 'left', 250);
        else if (went === 'rise' && t > wait * 0.45) S.word('SOMEBODY IS TRADING UP...', x0, y2 + 2, 8, '#74e5bd', 'left', 250);
      }},
      {hold: 500, sound: 'ring', picks: [{t: 'ANSWER THE PHONE'}], draw: function (t) {
        room(t); var g = S.g, f = S.H - 46, buzz = Math.sin(t / 22) * (Math.floor(t / 750) % 2 ? 0 : 2), px = 340 + buzz, h = Math.min(130, S.H - 76), y = 14; S.lights(0.6, [340], f);
        g.fillStyle = '#0a0c14'; g.fillRect(px - 36, y, 72, h); g.fillStyle = '#1d2742'; g.fillRect(px - 32, y + 6, 64, h - 12); S.word('INCOMING CALL', px, y + 18, 6, '#b9c4e8', 'center', 56); if (crest) S.badge(crest.img, px, y + 50, 40); S.word(team ? team.city || team.name : 'YOUR AGENT', px, y + 80, 8, '#fff', 'center', 58); S.word('GENERAL MANAGER'.slice(0, team ? 15 : 0), px, y + 92, 5, '#b9c4e8', 'center', 58);
        g.fillStyle = '#3fbf6a'; g.beginPath(); g.arc(px, y + h - 18, 8 + Math.abs(Math.sin(t / 240)) * 2, 0, 7); g.fill();
      }},
      {hold: 900, sound: 'chime', draw: function (t) {
        room(t); talk(t, team ? 'THE ' + team.mascot.toUpperCase() + ' GM' : 'YOUR AGENT', team ? pick ? went === 'slide' ? '"' + first27 + '? We cannot believe you are still here. We are taking you at ' + pick + '. How do you feel?"' : '"' + first27 + ', this is the call you have been waiting for. We are taking you at number ' + pick + '. You ready to go to work?"' :
          '"No draft pick, but the ' + team.mascot + ' want you in camp right now. Nobody is giving you anything. You in?"' : '"Hang in there, ' + first27 + '. Teams are calling about camp spots already. We pick the best one."');
      }}
    ];
    function talk(t, who, line) { var g = S.g, y = Math.max(20, S.H * 0.13); S.fade(S.span(t, 0, 250), function () { g.fillStyle = '#f2eee6'; g.fillRect(212, y, 256, 92); g.fillRect(202, y + 60, 12, 8); }); S.word(who, 222, y + 13, 8, '#a5471f'); g.save(); g.shadowColor = 'transparent'; plain(line.slice(0, Math.floor(t / 16)), 222, y + 30, 9, 236, 13); g.restore(); }
    function plain(s, x0, y, px, wide, lead) { var g = S.g, line = '', n = 0; g.font = px + 'px RBUBoot,RBCOperator8,monospace'; g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#241a35'; s.split(' ').forEach(function (w) { if (line && g.measureText(line + w).width > wide) { g.fillText(line, x0, y + n++ * lead); line = ''; } line += w + ' '; }); g.fillText(line, x0, y + n * lead); }
    if (first) {
      words = [{t: 'LET US GO WIN', me: '"Get me the playbook tonight. I came to win a ring."', back: '"That is what we wanted to hear."', fx: {rep: 4, team: 6}}, {t: 'THANK MY FAMILY', me: '"Can you say that again so my mom can hear it?"', back: '"Put her on. We would love to meet her."', fx: {rep: 8, team: 2}},
        went === 'slide' ? {t: 'THEY WILL PAY', me: '"Every team that passed on me is going to see me twice."', back: '"Good. Bring that chip with you."', fx: {fans: 0.06, rep: -2, team: 3}} : {t: 'BEST IN THE CLASS', me: '"You just got the best player in this draft."', back: '"Big words. We are going to hold you to it."', fx: {fans: 0.08, rep: -4}}];
      scenes[3].hold = 1700; scenes[3].picks = words.map(function (w) { return {t: w.t, go: function () { said = w; answer(x, w, name, team); }}; });
      scenes.push({hold: 700, draw: function (t) { room(t); talk(t, said ? 'YOU' : '', said ? said.me : ''); if (said) S.fade(S.span(t, 900, 300), function () { S.word(said.back, 212, Math.max(20, S.H * 0.13) + 106, 8, '#74e5bd', 'left', 256); }); }});
    }
    if (pick) scenes.push({hold: 3300, sound: 'roll', draw: function (t) {
      var g = S.g, f = S.H - 46; S.hall('#1d3f8a', 1.1, [240]); S.crowd(); // somebody in a suit at the podium, nobody in particular
      g.fillStyle = '#c99a78'; g.fillRect(231, f - 66, 18, 20); g.fillStyle = '#4a4038'; g.fillRect(230, f - 70, 20, 7); g.fillStyle = '#1b2236'; g.fillRect(219, f - 46, 42, 40); g.fillStyle = '#fff'; g.fillRect(236, f - 46, 8, 14); g.fillStyle = '#b3282d'; g.fillRect(238.5, f - 45, 3, 14);
      g.fillStyle = '#2a3c78'; g.fillRect(206, f - 24, 68, 40); g.fillStyle = '#c9a24a'; g.fillRect(206, f - 26, 68, 3); S.badge(shield.img, 240, f - 4, 26); g.fillStyle = '#222'; g.fillRect(239, f - 36, 2, 11);
      S.fade(S.span(t, 100, 400), function () { S.word('WITH THE ' + ordinal(pick) + ' PICK IN THE NFL DRAFT,', W / 2, Math.max(16, S.H * 0.07), 11, '#fff', 'center', 350); });
      S.fade(S.span(t, 1300, 400), function () { S.word('THE ' + (team.name + ' ' + team.mascot).toUpperCase() + ' SELECT...', W / 2, Math.max(16, S.H * 0.07) + 20, 14, '#ffe08a', 'center', 350); });
      if (t > 1300) { var k = S.pop(S.span(t, 1300, 500)); S.badge(crest.img, 90, f - 50, 90 * k); S.badge(crest.img, 390, f - 50, 90 * k); }
      if (t > 3400) S.next();
    }});
    if (team) scenes.push({hold: 1400, sound: 'win', enter: function () { S.confetti([team.primary, team.secondary, '#ffffff', '#ffe08a']); }, draw: function (t) {
      var g = S.g, f = S.H - 46, k = S.out(S.span(t, 0, 700)), top = Math.max(40, S.H * 0.14); S.hall('#' + team.primary, 1.4, [96, 208]); S.badge(crest.img, 150, f - 76, 150, 0.2);
      S.fade(1 - S.span(t, 0, 420), function () { g.fillStyle = '#fff'; g.fillRect(0, 0, W, S.H); }); S.pic(t < 1400 ? suit : kit || suit, 96 - (1 - k) * 90, f + 6, Math.min(140, f - 14)); S.shirt(208 + (1 - k) * 60, f - 88 - Math.sin(t / 420) * 1.5, 92, team.primary, team.secondary, number, last); S.crowd();
      S.fade(S.span(t, 250, 400), function () { S.word(pick ? 'ROUND ' + Math.ceil(pick / 32) + '     PICK ' + pick : 'UNDRAFTED FREE AGENT', 366, top, 10, '#ffe08a', 'center', 200); S.word(first27.toUpperCase(), 366, top + 18, 11, '#fff', 'center', 200); S.word(last.toUpperCase(), 366, top + 38, 22, '#fff', 'center', 204); S.word(x.pos + (school ? '     ' + school.toUpperCase() : ''), 366, top + 57, 8, '#ffe9b0', 'center', 200); });
      S.fade(S.span(t, 800, 400), function () { S.plate(270, top + 68, 194, 40, color); S.badge(crest.img, 290, top + 88, 32); S.word((team.name + ' ' + team.mascot).toUpperCase(), 310, top + 81, 10, '#fff', 'left', 148); S.word(q.years + ' YEARS     $' + S.num(q.salary) * S.num(q.years) + 'M TOTAL', 310, top + 97, 7.5, '#ffe9b0', 'left', 148);
        S.word(went === 'slide' && pick ? 'THEY WILL REGRET WAITING' : went === 'rise' ? 'NOBODY SAW IT COMING' : 'WELCOME TO THE NFL', 366, top + 122, 9, '#74e5bd', 'center', 200); });
    }});
    return S.open({label: 'NFL draft night', scenes: scenes, done: function () { if (H.current && H.current() === 'draftNight') H.refresh(); }});
  }
  function answer(x, w, name, team) {
    var d = x.j.social; if (d) { if (w.fx.rep) d.rep = S.clamp(S.num(d.rep, 50) + w.fx.rep, 0, 100); if (w.fx.team) d.team = S.clamp(S.num(d.team, 50) + w.fx.team, 0, 100); if (w.fx.fans) d.fans = Math.round(S.num(d.fans) * (1 + w.fx.fans)) + 400; }
    if (root.RL27Fans && root.RL27Fans.add) root.RL27Fans.add(x.s, [{kind: 'writer', mood: 'win', who: 'Dana Whitlock', tag: 'DRAFT NIGHT', check: 1, text: name + (team ? ' to the ' + team.mascot + '. ' : ' goes undrafted. ') + w.me}]);
    H.save();
  }
})(typeof window !== 'undefined' ? window : globalThis);
