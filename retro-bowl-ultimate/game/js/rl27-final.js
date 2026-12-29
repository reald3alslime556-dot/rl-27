/*
 * RL 27 full time. Two jobs, both so one game never runs into the next:
 *
 *   FINAL   after an NFL career game: the score, who won and your line. The
 *           game used to drop you straight on your week, with PLAY GAME under
 *           the thumb that was still tapping. (dynasty/pro career play calls it
 *           once the result is saved.)
 *   guard   PLAY, SIM and ADVANCE buttons ignore taps left over from the game:
 *           for two seconds after your week comes back, and as long as you are
 *           still tapping. Every level: high school, college, NFL.
 */
(function (root) {
  'use strict';
  var QUIET = 450, REST = 2000, WORDS = /^(PLAY|SIM|ADVANCE|TEST) ?(GAME|WEEK|REPS|WK|\d|$)/;
  // now, the last tap before this one, and when the page came back after a game (0: long ago).
  function blocked(now, before, back) { return !!back && (now - back < REST || now - back < 15000 && now - before < QUIET); }
  function starts(label) { return WORDS.test(String(label || '').replace(/\s+/g, ' ').trim().toUpperCase()); }
  if (typeof module !== 'undefined' && module.exports) module.exports = {blocked: blocked, starts: starts, REST: REST, QUIET: QUIET};
  var R = root && root.RBC27, S = root && root.RL27Stage, doc = root && root.document; if (!R || !doc || root.RL27Final) return;
  var api = root.RL27Final = {enabled: true, show: show, stopped: 0}, played = false, back = 0, last = -1e9;
  function now() { return root.performance.now(); }
  function room() { try { return root.room_get_name(root.g_pBuiltIn.get_current_room()); } catch (_) { return ''; } }
  function shown() { return ['rbc-journey', 'rbc-recruit', 'rl27-ot7'].some(function (id) { var e = doc.getElementById(id); return e && e.offsetWidth > 0; }); }
  root.setInterval(function () { if (room() === 'rm_match') { played = true; back = 0; } else if (played && shown() && !(S && S.active)) { played = false; back = now(); } }, 60);
  doc.addEventListener('click', function (e) {
    var t = now(), before = last, b = e.target && e.target.closest && e.target.closest('button'); last = t; if (!api.enabled || !b || !b.closest('#rbc-journey,#rbc-recruit,#rl27-ot7')) return;
    if (played && !back) back = t; if (!starts(b.getAttribute('aria-label') || b.innerText) || !blocked(t, before, back)) return; e.preventDefault(); e.stopImmediatePropagation(); api.stopped++;
  }, true);

  // o: {us, them (club ids), score: [us, them], line, name, pos, week}
  function show(o) {
    if (!api.enabled || !S || S.active) return false; var a = S.club(o.us), b = S.club(o.them), ca = S.crest(o.us, true), cb = S.crest(o.them, true), W = S.W, win = o.score[0] > o.score[1], tie = o.score[0] === o.score[1], face = null;
    try { var x = root.RBC27Journey.context(); face = S.face({map: x.p, pos: x.pos, state: x.s, shirt: '#' + a.primary, helmet: '#' + a.helmet}); } catch (_) {}
    return S.open({label: 'Final score', scenes: [{hold: 1300, sound: win ? 'win' : 'low', enter: function () { if (win) S.confetti(['#' + a.primary, '#' + a.secondary, '#ffffff'], 80); }, picks: [{t: 'CONTINUE'}], draw: function (t) {
      var H = S.H, k = S.out(S.span(t, 0, 420)), y = H * 0.33, n = S.span(t, 250, 700); S.stadium('#' + (win ? a : b).primary, t); S.g.fillStyle = 'rgba(6,5,16,.55)'; S.g.fillRect(0, 0, W, H);
      S.word('FINAL', W / 2 - 14, 20, 20, '#ffe08a', 'center'); S.badge(ca.img, 62 - (1 - k) * 80, y, 78); S.badge(cb.img, W - 62 + (1 - k) * 80, y, 78);
      S.word(Math.round(o.score[0] * n), 168, y, 44, win ? '#fff' : '#b9b4c9', 'center'); S.word('-', W / 2, y, 26, '#b9b4c9', 'center'); S.word(Math.round(o.score[1] * n), W - 168, y, 44, win || tie ? '#b9b4c9' : '#fff', 'center');
      S.word(String(a.mascot).toUpperCase(), 62, y + 50, 9, '#fff', 'center', 110); S.word(String(b.mascot).toUpperCase(), W - 62, y + 50, 9, '#fff', 'center', 110); S.word(tie ? 'A TIE' : win ? 'YOU WIN' : 'YOU LOSE', W / 2, y + 40, 13, win ? '#74e5bd' : tie ? '#fff' : '#ffa28f', 'center');
      S.fade(S.span(t, 700, 400), function () { S.plate(W / 2 - 150, y + 62, 300, 34, '#' + a.primary); if (face) { S.g.save(); S.g.beginPath(); S.g.rect(W / 2 - 150, y + 50, 44, 46); S.g.clip(); S.pic(face, W / 2 - 128, y + 108, 58); S.g.restore(); } S.word(String(o.name || 'YOU').toUpperCase() + '   ' + (o.pos || ''), W / 2 - 100, y + 73, 9, '#ffe9b0', 'left', 240); S.word(o.line || 'NO STATS TODAY', W / 2 - 100, y + 87, 9, '#fff', 'left', 240); });
    }}], done: function () { // back in the real hub, or the shows that wait for it never come
      try { if (room() !== 'rm_home') { var hub = (root.JSON_game.GMRooms || []).findIndex(function (r) { return r && r.pName === 'rm_home'; }); if (hub >= 0) root.room_goto(root.YYASSET_REF(0x03000000 + hub)); } } catch (e) { console.warn('[RL27] final', e); }
    }});
  }
})(typeof window !== 'undefined' ? window : null);
