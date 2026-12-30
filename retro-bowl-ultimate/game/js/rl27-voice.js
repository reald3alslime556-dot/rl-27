/*
 * RL 27 broadcast booth: recorded voices for the commentary.
 *
 * Two people: a play-by-play caller, and an analyst who reacts after the big
 * plays. rl27-commentary.js sends every event here; this file picks a clip
 * that fits, using the same most-specific-first rules as the written lines.
 * Recorded calls name no player. The 32 NFL teams and 52 of the biggest
 * schools, the 16 OT7 teams, both All-American teams and the two Pro Bowl sides have their name recorded (TEAMS, t-georgia) and a touchdown call of
 * their own (tt-georgia), a plain one (tp-) and a game winner (tw-); the name also follows other touchdowns, comes
 * before the last call, and opens the broadcast. Everybody else: silence.
 *
 * TO ADD A CLIP: put name.mp3 in html5game/sound/rl27 and add its name below.
 *
 * Follows the game's own Sound FX option. RL27Voice.mute(true) turns only the
 * booth off, and is remembered on this device.
 */
(function (root) {
  'use strict';
  if (!root || !root.RL27CommentaryCore || root.RL27Voice) return;
  var K = root.RL27CommentaryCore, DIR = 'html5game/sound/rl27/', MUTE = 'rl27-booth-muted';

  var CALLS = {
    'open': ['open'], 'open.title': ['open-title'], 'open.semi': ['open-playoff'], 'open.playoff': ['open-playoff'],
    'open.bowl': ['open-bowl'], 'open.rivalry': ['open-rivalry'],
    'td': ['td1', 'td2', 'td3', 'td4'], 'td.walkoff': ['gw-td1', 'gw-td2'], 'td.goahead.late': ['td-goahead-late1', 'td-goahead-late2'],
    'td.tying.late': ['td-tying'], 'td.tying': ['td-tying'], 'td.long': ['td-long', 'td-long2'], 'td.goahead': ['td-goahead', 'td1', 'td2'],
    'td.trailing': ['td-trailing', 'td3'], 'td.rout': ['td-rout'], 'td.multi': ['td-multi'], 'td.title': ['td-title'],
    'td.mine': ['td-mine', 'td1', 'td2'], 'td.mine.goahead.late': ['td-mine-late'], 'td.mine.multi': ['td-multi'], 'td.mine.title': ['td-title', 'td-mine'],
    'int': ['int1', 'int2', 'int3'], 'int.late': ['int-late'], 'int.title': ['int-title'], 'int.mine': ['int-mine'],
    'inc': ['inc1', 'inc2', 'inc3', 'inc4', 'inc5', 'inc6', 'inc7'], 'inc.deep': ['inc-deep'], 'inc.third': ['inc-third'],
    'inc.fourth': ['inc-fourth'], 'inc.clock': ['inc-clock'], 'inc.needed': ['inc-needed'], 'inc.streak': ['inc-streak'], 'inc.mine': ['inc-mine'],
    'snap': ['snap1', 'snap2', 'snap3', 'snap4', 'snap5', 'snap6'], 'run': ['run1', 'run2'], 'loose': ['run4', 'run5', 'run6'], 'scramble': ['sc1', 'sc2', 'sc3', 'sc5', 'run3'], 'scramble.late': ['sc4', 'sc1', 'sc2'], 'scramble.hot': ['sc-hot1', 'sc-hot2', 'sc-hot3'], 'scramble.first': ['sc-first1', 'sc-first2', 'sc-first3'], 'loose.qb': ['sc-go1', 'sc-go2'], 'throw': ['throw1', 'throw2', 'throw3'],
    'catch': ['catch1', 'catch2', 'catch3', 'catch4', 'catch5', 'catch6', 'catch7'], 'catch.deep': ['catch-deep1', 'catch-deep2'],
    'catch.first': ['catch-first', 'catch1', 'catch2', 'catch5'], 'catch.fourth': ['catch-first'], 'zone': ['zone1', 'zone2'],
    'fumble': ['fumble', 'fumble2'], 'sack': ['sack1', 'sack2', 'sack3'], 'sack.late': ['sack-late'], 'safety': ['safety'],
    'hit': ['hit1', 'hit2', 'hit3', 'hit4', 'hit5'], 'great': ['gc1', 'gc2', 'gc3', 'gc4', 'gc5'], 'great.one': ['gc-one', 'gc2', 'gc4'],
    'fg.walkoff': ['gw-fg1', 'gw-fg2'], 'fg': ['fg'], 'fg.goahead': ['fg-goahead'], 'fg.goahead.late': ['fg-goahead-late'], 'fg.tying': ['fg-tying'], 'fg.tying.late': ['fg-tying'],
    'miss': ['miss'], 'miss.late': ['miss-late'],
    'xp': ['xp1', 'xp2', 'xp3'], 'xp.tying': ['xp-tying'], 'xp.goahead': ['xp-goahead'], 'xpmiss': ['xp-miss1', 'xp-miss2'], 'xpmiss.late': ['xp-miss-late'],
    'two': ['two-try1', 'two-try2'], 'two.late': ['two-try-late'], 'twogood': ['two-good1', 'two-good2'], 'twogood.tying': ['two-tying'], 'twogood.goahead': ['two-goahead'],
    'twono': ['two-no1', 'two-no2'], 'twono.late': ['two-no-late'],
    // A man beaten on the run (rl27-runcall.js).
    'move.miss': ['mv-miss1', 'mv-miss2', 'mv-miss3', 'mv-miss4', 'mv-miss5', 'mv-miss6'], 'move.truck': ['mv-truck1', 'mv-truck2', 'mv-truck3', 'mv-truck4', 'mv-truck5'],
    'move.break': ['mv-break1', 'mv-break2', 'mv-break3'], 'move.arm': ['mv-arm1', 'mv-break2', 'mv-break3'], 'move.multi': ['mv-multi1', 'mv-multi2', 'mv-multi3', 'mv-multi4'],
    'drive.tied.late': ['drive-tied'], 'drive.trail.late': ['drive-trail'], 'drive.lead.late': ['drive-lead'],
    'half': ['half'], 'half.tied': ['half'], 'record': ['record'],
    'final': ['final'], 'final.winner': ['final-winner', 'final-winner2'], 'final.title': ['final-title'], 'final.bowl': ['final-bowl'],
    'final.rivalry': ['final-rivalry'], 'final.rout': ['final-rout'], 'final.mine.winner': ['final-mine']
  };
  // The biggest games have their own calls, tried first. stage: super, natl,
  // conf, semi, playoff (college, NFL, high school), bowl, rivalry, state.
  // win.td / win.fg: the score that wins it.
  var STAGES = {
    'open.super': ['sp-super-open', 'sp-super-open2', 'sp-super-open3'], 'td.super': ['sp-super-td', 'sp-super-td2', 'sp-super-td3'], 'final.super': ['sp-super-final', 'sp-super-final2'],
    'int.super': ['sp-super-int1', 'sp-super-int2'], 'sack.super': ['sp-super-sack'], 'hit.super': ['sp-super-hit'], 'win.td.super': ['sp-super-win'], 'win.fg.super': ['sp-super-win-fg'],
    'open.natl': ['sp-natl-open', 'sp-natl-open2', 'sp-natl-open3'], 'td.natl': ['sp-natl-td', 'sp-natl-td2', 'sp-natl-td3'], 'final.natl': ['sp-natl-final', 'sp-natl-final2'],
    'int.natl': ['sp-natl-int1', 'sp-natl-int2'], 'sack.natl': ['sp-natl-sack'], 'hit.natl': ['sp-natl-hit'], 'win.td.natl': ['sp-natl-win'], 'win.fg.natl': ['sp-natl-win-fg'],
    'open.playoff': ['sp-playoff-open'], 'td.playoff': ['sp-playoff-td'], 'int.playoff': ['sp-playoff-int'], 'final.playoff': ['sp-playoff-final'],
    'open.semi': ['sp-semi-open'], 'td.semi': ['sp-playoff-td'], 'int.semi': ['sp-playoff-int'], 'final.semi': ['sp-playoff-final'],
    'open.bowl': ['sp-bowl-open', 'open-bowl', 'sp-bowl-open2', 'sp-bowl-open3'], 'td.bowl': ['sp-bowl-td', 'sp-bowl-td2', 'sp-bowl-td3'], 'final.bowl': ['final-bowl', 'sp-bowl-final2'],
    'int.bowl': ['sp-bowl-int1', 'sp-bowl-int2'], 'sack.bowl': ['sp-bowl-sack'], 'win.td.bowl': ['sp-bowl-win'], 'win.fg.bowl': ['sp-bowl-win-fg'],
    'open.rivalry': ['open-rivalry', 'sp-riv-open1', 'sp-riv-open2'], 'td.rivalry': ['sp-riv-td1', 'sp-riv-td2', 'sp-riv-td3'], 'final.rivalry': ['final-rivalry', 'sp-riv-final2'],
    'int.rivalry': ['sp-riv-int1', 'sp-riv-int2'], 'sack.rivalry': ['sp-riv-sack'], 'hit.rivalry': ['sp-riv-hit'], 'win.td.rivalry': ['sp-riv-win'], 'win.fg.rivalry': ['sp-riv-win-fg'],
    // The Pro Bowl (7-on-7 rules), the All-American Game and OT7.
    'open.probowl': ['pb-open1', 'pb-open2'], 'td.probowl': ['pb-td1', 'pb-td2', 'pb-td3', 'ot-td1', 'ot-td4'], 'int.probowl': ['pb-int', 'ot-int1', 'ot-int2'], 'hit.probowl': ['pb-hit'], 'sack.probowl': ['ot-clock1', 'ot-clock2'], 'win.td.probowl': ['pb-win'], 'final.probowl': ['pb-final'],
    'catch.probowl': ['ot-c1', 'ot-c2', 'ot-c3', 'ot-c4'], 'inc.probowl': ['ot-inc1', 'ot-inc2', 'ot-inc3'], 'twogood.probowl': ['ot-one'], 'two.good.probowl': ['ot-two'], 'twono.probowl': ['ot-no'],
    'open.allstar': ['aa-open1', 'aa-open2'], 'td.allstar': ['aa-td1', 'aa-td2', 'aa-td3'], 'int.allstar': ['aa-int'], 'sack.allstar': ['aa-sack'], 'hit.allstar': ['aa-hit'], 'win.td.allstar': ['aa-win'], 'final.allstar': ['aa-final'],
    'open.ot7': ['ot-open1', 'ot-open2'], 'title.ot7': ['ot-title'], 'td.ot7': ['ot-td1', 'ot-td2', 'ot-td3', 'ot-td4'], 'int.ot7': ['ot-int1', 'ot-int2'], 'sack.ot7': ['ot-clock1', 'ot-clock2'], 'win.td.ot7': ['ot-win'], 'final.ot7': ['ot-final'], 'champs.ot7': ['ot-champs'],
    'catch.ot7': ['ot-c1', 'ot-c2', 'ot-c3', 'ot-c4'], 'inc.ot7': ['ot-inc1', 'ot-inc2', 'ot-inc3'], 'twogood.ot7': ['ot-one'], 'two.good.ot7': ['ot-two'], 'twono.ot7': ['ot-no'],
    'open.conf': ['sp-conf-open'], 'final.conf': ['sp-conf-final'], 'open.state': ['sp-state-open'],
    'bowl.rose': ['sp-rose'], 'bowl.sugar': ['sp-sugar'], 'bowl.orange': ['sp-orange'], 'bowl.cotton': ['sp-cotton'], 'bowl.fiesta': ['sp-fiesta'], 'bowl.peach': ['sp-peach']
  };
  // Every bowl (bn-) and the famous rivalries (rv-) by name, for the welcome.
  var GAMES = {};
  'celebration citrus alamo gasparilla reliaquest holiday texas las-vegas gator dukes-mayo sun music-city pinstripe liberty independence cure military armed-forces fenway hawaii birmingham first-responder new-mexico famous-idaho-potato arizona myrtle-beach new-orleans boca-raton frisco 68-ventures pop-tarts camellia puerto-rico cactus poinsettia'.split(' ').forEach(function (n) { GAMES[n + '-bowl'] = 'bn-' + n; });
  'iron-bowl the-game red-river-rivalry egg-bowl cocktail-party clean-old-fashioned-hate third-saturday-in-october backyard-brawl paul-bunyan-trophy apple-cup civil-war holy-war lone-star-showdown bedlam-series palmetto-bowl sunshine-showdown cy-hawk-game commonwealth-cup army-navy-game old-oaken-bucket floyd-of-rosedale paul-bunyans-axe border-war sunflower-showdown jeweled-shillelagh big-game magnolia-bowl governors-cup victory-bell duel-in-the-desert farmageddon little-brown-jug keg-of-nails southwest-classic'.split(' ').forEach(function (n) { GAMES[n] = 'rv-' + n; });
  GAMES['worlds-largest-outdoor-cocktail-party'] = 'rv-cocktail-party'; delete GAMES['cocktail-party']; GAMES['governors-victory-bell'] = GAMES['blue-key-victory-bell'] = 'rv-victory-bell';
  function welcome(e) {
    var w = STAGES['bowl.' + e.bowl], k = stageOf(e); if (w) return w[0]; if (k !== 'bowl' && k !== 'rivalry') return '';
    return GAMES[String(e.game || '').toLowerCase().replace(/['’.]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')] || '';
  }
  function stageOf(e) { return e.stage || (e.kind === 'rivalry' ? 'rivalry' : ''); }
  var ANSWERS = {
    'open.probowl': ['c-pb2'], 'td.probowl': ['c-pb1', 'c-pb3', 'c-ot1'], 'int.probowl': ['c-pb3'], 'hit.probowl': ['c-pb3'], 'final.probowl': ['c-pb1'], 'sack.probowl': ['c-ot3'],
    'open.allstar': ['c-aa1'], 'td.allstar': ['c-aa2', 'c-aa3', 'c-aa1'], 'int.allstar': ['c-aa2'], 'sack.allstar': ['c-aa2'], 'hit.allstar': ['c-aa3'],
    'open.ot7': ['c-ot2'], 'title.ot7': ['c-ot2'], 'td.ot7': ['c-ot1', 'c-ot4', 'c-ot2'], 'int.ot7': ['c-ot2'], 'sack.ot7': ['c-ot3'],
    'open.rivalry': ['cr-hate', 'c-records'], 'td.rivalry': ['cr-hurt', 'cr-dinner'], 'int.rivalry': ['cr-hurt'], 'final.rivalry': ['cr-dinner'],
    'int.super': ['cs-legend'], 'int.natl': ['cs-banner'], 'win.td.super': ['cs-statue'], 'win.td.natl': ['cs-statue'], 'win.td.rivalry': ['cr-dinner'],
    'open.super': ['cs-kid'], 'open.natl': ['cs-kid'], 'open.playoff': ['cs-nextweek'], 'open.semi': ['cs-nextweek'], 'open.conf': ['cs-workouts'], 'open.state': ['cs-workouts'], 'open.bowl': ['cs-workouts'],
    'td.super': ['cs-legend', 'cs-forever'], 'td.natl': ['cs-forever', 'cs-banner'], 'td.playoff': ['cs-january'], 'td.semi': ['cs-january'], 'int.playoff': ['cs-january'], 'int.semi': ['cs-january'],
    'final.super': ['cs-rings'], 'final.natl': ['cs-title', 'cs-rings'], 'final.bowl': ['cs-end', 'cs-seniors', 'cs-trophy'], 'final.conf': ['cs-rings']
  };
  // The analyst's answer. No list for an event means silence.
  var ANALYST = {
    'open.rivalry': ['c-records'],
    'zone': ['c-great', 'c-hope'],
    'td': ['c-blocking', 'c-noanswer', 'c-celebrate1', 'c-celebrate2'], 'td.goahead.late': ['c-goosebumps'], 'td.tying.late': ['c-goosebumps', 'c-ballgame'],
    'td.tying': ['c-ballgame'], 'td.long': ['c-gear'], 'td.rout': ['c-rout'], 'td.mine': ['c-kid', 'c-noanswer'],
    'td.walkoff': ['c-gw1', 'c-gw2', 'c-gw3'], 'fg.walkoff': ['c-gw1', 'c-gw2', 'c-gw3', 'c-ice'],
    'hit': ['c-hit1', 'c-hit2', 'c-hit3', 'c-hit4'], 'great': ['c-gc1', 'c-gc2', 'c-gc3'],
    'int': ['c-throw', 'c-qb', 'c-pick'], 'fumble': ['c-fumble'], 'sack': ['c-sack', 'c-dirt'],
    'inc': ['c-timing', 'c-credit', 'c-back', 'c-down', 'c-samepage'], 'inc.third': ['c-bigstop', 'c-credit'], 'inc.fourth': ['c-bigstop'],
    'inc.needed': ['c-back'], 'inc.streak': ['c-settle'], 'inc.mine': ['c-young', 'c-down'],
    'scramble.first': ['c-sc1', 'c-sc2'], 'loose.qb': ['c-sc1', 'c-sc2', 'c-sc3'],
    'xpmiss': ['c-xp'], 'two': ['c-two1'], 'twono': ['c-two2'],
    'move.miss': ['c-mv3', 'c-mv4'], 'move.truck': ['c-mv1', 'c-mv2', 'c-mv3'], 'move.break': ['c-mv5', 'c-mv2'], 'move.arm': ['c-mv5', 'c-mv2'], 'move.multi': ['c-mv6', 'c-mv2', 'c-mv5'],
    'fg.goahead.late': ['c-ice'], 'fg.tying.late': ['c-ice'], 'miss': ['c-miss'],
    'final': ['c-hats'], 'final.winner': ['c-leave', 'c-gw1', 'c-gw3'], 'final.title': ['c-years']
  };
  var TEAMS = {};
  ('cardinals falcons ravens bills panthers bears bengals browns cowboys broncos lions packers texans colts jaguars chiefs raiders chargers rams dolphins vikings patriots saints giants jets eagles steelers niners seahawks buccaneers titans commanders ' +
    'alabama arizona arizona-state arkansas auburn baylor boise-state byu clemson colorado florida florida-state georgia georgia-tech illinois indiana iowa iowa-state kansas kansas-state kentucky lsu louisville miami michigan michigan-state minnesota mississippi-state missouri nebraska north-carolina notre-dame ohio-state oklahoma oklahoma-state ole-miss oregon penn-state pitt purdue south-carolina tennessee texas texas-am texas-tech ucla usc utah virginia-tech washington west-virginia wisconsin ' +
    'ad-2tenths cali-power five-stars level82 lo-pro midwest-boom pink-outlaws trillion-boys c1n cold-hearts hellstar rg3 raw-miami sfe team-uno wunna-warriors team-roses team-pearls afc nfc').split(' ').forEach(function (n) { TEAMS[n] = 't-' + n; });
  TEAMS['49ers'] = 't-niners'; TEAMS['texas-a-m'] = 't-texas-am'; TEAMS.pittsburgh = 't-pitt'; TEAMS.bucs = 't-buccaneers';
  // The recorded name for a team, or ''. pro: an NFL nickname.
  function called(name) { return TEAMS[String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/-st$/, '-state')] || ''; }
  // Between the two names of the welcome: "Florida ... taking on ... Florida State!"
  var AGAINST = {
    any: ['vs-taking', 'vs-versus', 'vs-head', 'vs-square', 'vs-battle', 'vs-against', 'vs-facing', 'vs-lining'],
    rivalry: ['vs-war', 'vs-rivals', 'vs-bragging', 'vs-battle'], super: ['vs-all', 'vs-title'], natl: ['vs-all', 'vs-title'], conf: ['vs-title', 'vs-head'], state: ['vs-title', 'vs-battle']
  }, lastVs = '';
  function versus(e) {
    var list = (AGAINST[stageOf(e)] || AGAINST.any).filter(function (n) { return n !== lastVs; });
    return lastVs = list[Math.floor(Math.random() * list.length)];
  }
  // Where the names go around a call.
  function named(e, call) {
    var a = called(e.spoken), b = called(e.spokenOther);
    if (e.type === 'td' && /^t[tpw]-/.test(call)) return [call];
    if (e.type === 'td') return a && (e.walkoff || Math.random() < 0.75) ? [call, a] : [call];
    if (e.type === 'fg' && e.swing === 'goahead') return a ? [call, a] : [call];
    if (e.type === 'final') return a ? [a, call] : [call]; // side is the winner
    if (e.type === 'open') { var w = welcome(e); return (w ? [w, call] : [call]).concat(a && b ? [a, versus(e), b] : []); }
    return [call];
  }
  // The countdown on a breakaway. The first line he crosses is a sentence, the
  // rest are shouts, all from the same read.
  var MARKS = {
    first: {50: ['yd-a50', 'yd-c50', 'yd-d50'], 40: ['yd-a40', 'yd-d40'], 30: ['yd-a30', 'yd-d30'], 20: ['yd-a20', 'yd-d20'], 10: ['yd-d10']},
    then: [{40: 'yd-b40', 30: 'yd-b30', 20: 'yd-b20', 10: 'yd-b10', 5: 'yd-b5'}, {40: 'yd-c40', 30: 'yd-c30', 20: 'yd-c20', 10: 'yd-c10', 5: 'yd-c5'}, {40: 'yd-d40', 30: 'yd-d30', 20: 'yd-d20', 10: 'yd-d10', 5: 'yd-b5'}]
  }, counting = {run: null, set: 0};
  function mark(e) {
    if (counting.run === e.run) return MARKS.then[counting.set][e.mark] || '';
    var l = MARKS.first[e.mark]; return l ? l[Math.floor(Math.random() * l.length)] : '';
  }
  function counted(e, name) { if (counting.run === e.run) return; counting = {run: e.run, set: /^yd-d/.test(name) ? 2 : Math.random() < 0.5 ? 0 : 1}; }
  // A bigger moment talks over a smaller one; anything else waits its turn.
  // Under 1 is routine: short, a little quieter, and dropped if it would come late.
  var WEIGHT = {scramble: 1.45, move: 1.7, mark: 1.6, xp: 1.9, xpmiss: 3, two: 2, twogood: 4, twono: 4, great: 2.6, hit: 2.4, loose: 1.5, zone: 2.5, catch: 0.6, run: 0.5, throw: 0.4, snap: 0.3, final: 5, td: 4, int: 4, fumble: 4, safety: 4, fg: 3, miss: 3, record: 3, sack: 2, inc: 2, half: 2, drive: 1, open: 1};

  var files = Object.create(null), used = [], line = null, waiting = null;
  var api = root.RL27Voice = {CALLS: CALLS, ANALYST: ANALYST, log: [], STAGES: STAGES, ANSWERS: ANSWERS, special: special, team: team, GAMES: GAMES, AGAINST: AGAINST, MARKS: MARKS, mark: mark, welcome: welcome, TEAMS: TEAMS, called: called, named: named, say: say, prepare: prepare, pick: pick, stop: stop, bus: bus,
    mute: function (off) { try { root.localStorage.setItem(MUTE, off ? '1' : '0'); } catch (_) {} muted = !!off; if (off) stop(); }};
  var muted = false;
  try { muted = root.localStorage.getItem(MUTE) === '1'; } catch (_) {}

  // The freshest clip in the most specific list that has one.
  function pick(e, table) {
    var lists = K.keys(e, table), i, fresh;
    for (i = 0; i < lists.length; i++) {
      fresh = table[lists[i]].filter(function (n) { return used.indexOf(n) < 0; });
      if (fresh.length) return note(fresh[Math.floor(Math.random() * fresh.length)]);
    }
    if (!lists.length) return '';
    return note(table[lists[0]].slice().sort(function (a, b) { return used.lastIndexOf(a) - used.lastIndexOf(b); })[0]);
  }
  // The call only this kind of game gets, or ''. The first touchdown, pick, sack
  // and hit always get one, later ones now and then.
  var had = {};
  function special(e, table) {
    var seven = /^(ot7|probowl)$/.test(stageOf(e)), last = seven && e.bowl === 'final', k = (e.walkoff ? 'win.' : last && e.type === 'open' ? 'title.' : last && e.type === 'final' ? 'champs.' : '') + (last && /^(open|final)$/.test(e.type) && !e.walkoff ? '' : e.type + '.') + stageOf(e), list = table[k]; if (!list || !e.walkoff && e.type === 'td' && e.late && (e.swing === 'goahead' || e.swing === 'tying')) return '';
    if (seven && table === STAGES && e.type === 'twogood') { var f7 = root.RL27OT7Field && root.RL27OT7Field.game; if (f7 && f7.tried === 2) list = table['two.good.' + stageOf(e)]; }
    if (seven && table === ANSWERS && /^(sack|int)\./.test(k) && Math.random() < 0.5) return '';
    if (seven && table === STAGES) { var free = list.filter(function (n) { return used.slice(-list.length + 1).indexOf(n) < 0; }); return note((free.length ? free : list)[Math.floor(Math.random() * (free.length || list.length))]); } // 7-on-7 always sounds like 7-on-7
    if (table === STAGES && /^(td|int|sack|hit)\./.test(k)) { if (had[k] && Math.random() > (stageOf(e) === 'allstar' ? 0.75 : 0.5)) return ''; had[k] = true; }
    var fresh = list.filter(function (n) { return used.indexOf(n) < 0; }); return fresh.length ? note(fresh[Math.floor(Math.random() * fresh.length)]) : '';
  }
  // A team's touchdown calls: its own line (tt-cowboys), then the plain
  // "Touchdown, Cowboys!" (tp-), then the general calls, and round again. A
  // game winner is tw-. A late lead or tie keeps the big general calls.
  var turn = {};
  function team(e) {
    var t = e.type === 'td' && called(e.spoken), n; if (!t) return '';
    if (e.walkoff) return note(t.replace('t-', 'tw-'));
    if (e.late && (e.swing === 'goahead' || e.swing === 'tying')) return '';
    n = turn[t] = (turn[t] || 0) + 1; return n % 3 === 1 ? note(t.replace('t-', 'tt-')) : n % 3 === 2 ? note(t.replace('t-', 'tp-')) : '';
  }
  function note(n) { used.push(n); if (used.length > 14) used.shift(); return n; }

  function context() {
    var ctx = root.g_WebAudioContext;
    if (muted || !ctx || ctx.state !== 'running' || root.document && root.document.hidden) return null;
    try {
      var m = root.RBC27.master();
      if (!(Number(root.ds_map_find_value(m.gmlmap_options, 'op_soundfx')) > 0)) return null;
    } catch (_) { return null; }
    return ctx;
  }
  // Everything except the booth plays through one fader, which dips while
  // somebody talks, as on TV. The crowd and touchdown files connect to it
  // themselves; the engine's master gain node (global _Ca1) is moved onto it
  // here. If an engine update renames that node, only the dip is lost.
  var DUCK = 0.3, DUCK_BIG = 0.55, DUCK_LIGHT = 0.6, // a big play: he shouts over the crowd, the crowd does not go quiet
     buses = new WeakMap(), moved = null;
  function bus(ctx) {
    var b = buses.get(ctx);
    if (!b) { b = ctx.createGain(); b.connect(ctx.destination); buses.set(ctx, b); }
    return b;
  }
  function duck(ctx, on, light) {
    var b = bus(ctx), master = root._Ca1;
    try {
      if (master && master !== moved && master.context === ctx && master.gain) {
        master.disconnect(); master.connect(b); moved = master;
      }
      b.gain.cancelScheduledValues(ctx.currentTime);
      b.gain.setTargetAtTime(on ? light > 0 ? light : DUCK : 1, ctx.currentTime, on ? 0.06 : 0.35);
    } catch (err) { console.warn('[RL27] duck failed', err); }
  }
  // Keep the small mp3 in memory and decode when needed: decoded audio is
  // about ten times bigger, which matters on phones.
  function load(name) {
    if (!files[name]) files[name] = root.fetch(DIR + name + '.mp3').then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.arrayBuffer();
    }).catch(function (err) { delete files[name]; throw err; });
    return files[name];
  }
  // Clips are fetched ahead of time, a few at once and the ones this game needs
  // first: the welcome, the big-game calls and both teams, then everything else.
  // A clip needed right now never stands in this line (load goes straight out).
  var line_up = [], busy = 0;
  function prepare(e) {
    if (muted || !root.fetch) return;
    if (e) { teams(e); bring(e); }
    Object.keys(MARKS.first).forEach(function (k) { MARKS.first[k].forEach(bringOne); }); MARKS.then.forEach(function (t) { Object.keys(t).forEach(function (k) { bringOne(t[k]); }); });
    [CALLS, AGAINST, ANALYST].forEach(function (t) { Object.keys(t).forEach(function (k) { t[k].forEach(bringOne); }); });
  }
  function bringOne(n) { if (files[n] || line_up.indexOf(n) >= 0) return; line_up.push(n); more(); }
  function more() {
    while (busy < 4 && line_up.length) { busy++; load(line_up.shift()).catch(function () {}).then(function () { busy--; more(); }); }
  }
  function teams(e) { [e.spoken, e.spokenOther].forEach(function (t) { t = called(t); if (t) [t, t.replace('t-', 'tt-'), t.replace('t-', 'tp-'), t.replace('t-', 'tw-')].forEach(bringOne); }); }
  // The big game calls, only for the kind of game this is.
  function bring(e) {
    var k = '.' + stageOf(e), w = welcome(e); if (w) bringOne(w); if (k === '.') return;
    [STAGES, ANSWERS].forEach(function (t) { Object.keys(t).forEach(function (id) { if (id.slice(-k.length) === k) t[id].forEach(bringOne); }); });
  }
  function stop() {
    waiting = null;
    var old = line; line = null;
    if (!old) return;
    old.names = [];
    duck(old.ctx, false);
    try {
      var now = old.ctx.currentTime;
      old.gain.gain.setTargetAtTime(0, now, 0.03);
      if (old.source) old.source.stop(now + 0.15);
    } catch (_) {}
  }
  function play(job) {
    if (line !== job) return;
    var name = job.names.shift();
    if (!name) {
      line = null;
      duck(job.ctx, false);
      var next = waiting; waiting = null;
      if (next && Date.now() - next.at < (next.mark ? 650 : next.move ? 1200 : next.weight < 1 ? 900 : 6000)) begin(next);
      return;
    }
    var asked = Date.now();
    load(name).then(function (data) { return job.ctx.decodeAudioData(data.slice(0)); }).then(function (buffer) {
      if (line !== job) return;
      if (Date.now() - asked > (job.weight < 1 || job.mark ? 900 : 4000) && !job.source) { job.names = []; play(job); return; } // it took too long to arrive: the moment is gone
      var source = job.source = job.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(job.gain);
      source.onended = function () { root.setTimeout(function () { play(job); }, /^vs-/.test(name) || /^vs-/.test(job.names[0]) ? 40 : 220); }; // one sentence: team, against, team
      duck(job.ctx, true, job.weight < 1 ? DUCK_LIGHT : job.weight >= 2.4 ? DUCK_BIG : 0);
      source.start();
      if (job.started) { try { job.started(); } catch (_) {} job.started = null; }
      api.log.push(name);
    }).catch(function (err) { console.warn('[RL27] voice ' + name + ' failed', err); play(job); });
  }
  function begin(job) {
    job.gain = job.ctx.createGain();
    job.gain.gain.value = 1;
    job.gain.connect(job.ctx.destination);
    line = job;
    play(job);
  }
  function say(e) {
    var ctx = context();
    if (!ctx) return;
    if (e.type === 'open') { turn = {}; had = {}; bring(e); teams(e); } // ready before the first score
    var weight = e.type === 'open' ? stageOf(e) ? 2.5 : 2.3 : e.walkoff ? 4.5 : WEIGHT[e.type] || 1; // a big game's welcome is not cut off by an incompletion
    // Two routine calls in a row: finish the word, then say the newer one.
    var both = line && line.weight < 1 && weight < 1, count = e.type === 'mark', move = e.type === 'move' || e.how === 'first';
    // The countdown and the moves never chop a sentence in half: a yard line that would come late is skipped.
    if (line && (count && line.weight >= 1 && line.weight < 2 || move && line.move)) both = true;
    if (line && line.weight >= weight && !both && !/^(record|final|xp|xpmiss|two|twogood|twono)$/.test(e.type)) return;
    if (/^(ot7|probowl)$/.test(stageOf(e)) && /^(two|xp|run|scramble)$/.test(e.type)) return; // calls for things that don't happen without linemen
    // OT7, the Pro Bowl and the All-American Game: the team's own call first, the calls for that kind of game in between.
    var crew = e.type === 'td' && /^(ot7|allstar|probowl)$/.test(stageOf(e)) && !!called(e.spoken), own = crew && team(e) || special(e, STAGES), call = count ? mark(e) : own || !crew && team(e) || pick(e, CALLS);
    if (!call) return;
    var big = e.late || e.walkoff || e.type === 'final' || e.mine;
    var reply = own && special(e, ANSWERS) || (!count && (move ? Math.random() < (e.how === 'multi' || e.how === 'truck' || e.how === 'first' ? 0.4 : 0.15) : big || Math.random() < (/^xp/.test(e.type) ? 0.35 : 0.6)) ? pick(e, ANALYST) : '');
    var job = {ctx: ctx, weight: weight, names: reply ? named(e, call).concat(reply) : named(e, call), at: Date.now(), mark: count, move: move, started: count ? function () { counted(e, call); } : null};
    if (line && (both || line.weight >= weight)) { waiting = job; return; }
    stop();
    begin(job);
  }
  // Somebody on the field (rl27-mic.js): after the booth, never over it. Returns
  // false when there is no sound to play. started() runs as the clip begins.
  api.queue = function (names, started) {
    var ctx = context(); if (!ctx) return false; var job = {ctx: ctx, weight: 1.1, names: names.slice(), at: Date.now(), started: started};
    if (line) { if (waiting && waiting.weight >= 1) return false; waiting = job; return true; } begin(job); return true;
  };
  if (root.document) root.document.addEventListener('visibilitychange', function () { if (root.document.hidden) stop(); });
})(typeof window !== 'undefined' ? window : globalThis);
