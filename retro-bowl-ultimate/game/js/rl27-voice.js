/*
 * RL 27 broadcast booth: recorded voices for the commentary.
 *
 * Two people: a play-by-play caller, and an analyst who reacts after the big
 * plays. rl27-commentary.js sends every event here; this file picks a clip
 * that fits, using the same most-specific-first rules as the written lines.
 * Recorded calls name no player. The 32 NFL teams and 52 of the biggest
 * schools have their name recorded (TEAMS); it follows a touchdown, comes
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
    'td': ['td1', 'td2', 'td3'], 'td.goahead.late': ['td-goahead-late1', 'td-goahead-late2'],
    'td.tying.late': ['td-tying'], 'td.tying': ['td-tying'], 'td.long': ['td-long'], 'td.goahead': ['td-goahead', 'td1', 'td2'],
    'td.trailing': ['td-trailing', 'td3'], 'td.rout': ['td-rout'], 'td.multi': ['td-multi'], 'td.title': ['td-title'],
    'td.mine': ['td-mine', 'td1', 'td2'], 'td.mine.goahead.late': ['td-mine-late'], 'td.mine.multi': ['td-multi'], 'td.mine.title': ['td-title', 'td-mine'],
    'int': ['int1', 'int2'], 'int.late': ['int-late'], 'int.title': ['int-title'], 'int.mine': ['int-mine'],
    'inc': ['inc1', 'inc2', 'inc3', 'inc4', 'inc5', 'inc6', 'inc7'], 'inc.deep': ['inc-deep'], 'inc.third': ['inc-third'],
    'inc.fourth': ['inc-fourth'], 'inc.clock': ['inc-clock'], 'inc.needed': ['inc-needed'], 'inc.streak': ['inc-streak'], 'inc.mine': ['inc-mine'],
    'snap': ['snap1', 'snap2', 'snap3', 'snap4', 'snap5', 'snap6'], 'run': ['run1', 'run2', 'run4', 'run3'], 'run.keep': ['run3'], 'throw': ['throw1', 'throw2', 'throw3'],
    'catch': ['catch1', 'catch2', 'catch3', 'catch4', 'catch5', 'catch6', 'catch7'], 'catch.deep': ['catch-deep1', 'catch-deep2'],
    'catch.first': ['catch-first', 'catch1', 'catch2', 'catch5'], 'catch.fourth': ['catch-first'], 'zone': ['zone1', 'zone2'],
    'fumble': ['fumble'], 'sack': ['sack1', 'sack2'], 'sack.late': ['sack-late'], 'safety': ['safety'],
    'fg': ['fg'], 'fg.goahead': ['fg-goahead'], 'fg.goahead.late': ['fg-goahead-late'], 'fg.tying': ['fg-tying'], 'fg.tying.late': ['fg-tying'],
    'miss': ['miss'], 'miss.late': ['miss-late'],
    'drive.tied.late': ['drive-tied'], 'drive.trail.late': ['drive-trail'], 'drive.lead.late': ['drive-lead'],
    'half': ['half'], 'half.tied': ['half'], 'record': ['record'],
    'final': ['final'], 'final.winner': ['final-winner'], 'final.title': ['final-title'], 'final.bowl': ['final-bowl'],
    'final.rivalry': ['final-rivalry'], 'final.rout': ['final-rout'], 'final.mine.winner': ['final-mine']
  };
  // The biggest games have their own calls, tried first. stage: super, natl,
  // conf, semi, playoff (college, NFL, high school), bowl, state.
  var STAGES = {
    'open.super': ['sp-super-open'], 'td.super': ['sp-super-td'], 'final.super': ['sp-super-final'],
    'open.natl': ['sp-natl-open'], 'td.natl': ['sp-natl-td'], 'final.natl': ['sp-natl-final'],
    'open.playoff': ['sp-playoff-open'], 'td.playoff': ['sp-playoff-td'], 'int.playoff': ['sp-playoff-int'], 'final.playoff': ['sp-playoff-final'],
    'open.semi': ['sp-semi-open'], 'td.semi': ['sp-playoff-td'], 'int.semi': ['sp-playoff-int'], 'final.semi': ['sp-playoff-final'],
    'open.bowl': ['sp-bowl-open', 'open-bowl'], 'td.bowl': ['sp-bowl-td'], 'open.conf': ['sp-conf-open'], 'final.conf': ['sp-conf-final'], 'open.state': ['sp-state-open'],
    'bowl.rose': ['sp-rose'], 'bowl.sugar': ['sp-sugar'], 'bowl.orange': ['sp-orange'], 'bowl.cotton': ['sp-cotton'], 'bowl.fiesta': ['sp-fiesta'], 'bowl.peach': ['sp-peach']
  };
  var ANSWERS = {
    'open.super': ['cs-kid'], 'open.natl': ['cs-kid'], 'open.playoff': ['cs-nextweek'], 'open.semi': ['cs-nextweek'], 'open.conf': ['cs-workouts'], 'open.state': ['cs-workouts'], 'open.bowl': ['cs-workouts'],
    'td.super': ['cs-forever'], 'td.natl': ['cs-forever'], 'td.playoff': ['cs-january'], 'td.semi': ['cs-january'], 'int.playoff': ['cs-january'], 'int.semi': ['cs-january'],
    'final.super': ['cs-rings'], 'final.natl': ['cs-rings'], 'final.bowl': ['cs-end'], 'final.conf': ['cs-rings']
  };
  // The analyst's answer. No list for an event means silence.
  var ANALYST = {
    'open.rivalry': ['c-records'],
    'zone': ['c-great', 'c-hope'],
    'td': ['c-blocking', 'c-noanswer', 'c-celebrate1', 'c-celebrate2'], 'td.goahead.late': ['c-goosebumps'], 'td.tying.late': ['c-goosebumps', 'c-ballgame'],
    'td.tying': ['c-ballgame'], 'td.long': ['c-gear'], 'td.rout': ['c-rout'], 'td.mine': ['c-kid', 'c-noanswer'],
    'int': ['c-throw', 'c-qb'], 'fumble': ['c-fumble'], 'sack': ['c-sack'],
    'inc': ['c-timing', 'c-credit', 'c-back', 'c-down', 'c-samepage'], 'inc.third': ['c-bigstop', 'c-credit'], 'inc.fourth': ['c-bigstop'],
    'inc.needed': ['c-back'], 'inc.streak': ['c-settle'], 'inc.mine': ['c-young', 'c-down'],
    'fg.goahead.late': ['c-ice'], 'fg.tying.late': ['c-ice'], 'miss': ['c-miss'],
    'final': ['c-hats'], 'final.winner': ['c-leave'], 'final.title': ['c-years']
  };
  var TEAMS = {};
  ('cardinals falcons ravens bills panthers bears bengals browns cowboys broncos lions packers texans colts jaguars chiefs raiders chargers rams dolphins vikings patriots saints giants jets eagles steelers niners seahawks buccaneers titans commanders ' +
    'alabama arizona arizona-state arkansas auburn baylor boise-state byu clemson colorado florida florida-state georgia georgia-tech illinois indiana iowa iowa-state kansas kansas-state kentucky lsu louisville miami michigan michigan-state minnesota mississippi-state missouri nebraska north-carolina notre-dame ohio-state oklahoma oklahoma-state ole-miss oregon penn-state pitt purdue south-carolina tennessee texas texas-am texas-tech ucla usc utah virginia-tech washington west-virginia wisconsin').split(' ').forEach(function (n) { TEAMS[n] = 't-' + n; });
  TEAMS['49ers'] = 't-niners'; TEAMS['texas-a-m'] = 't-texas-am'; TEAMS.pittsburgh = 't-pitt'; TEAMS.bucs = 't-buccaneers';
  // The recorded name for a team, or ''. pro: an NFL nickname.
  function called(name) { return TEAMS[String(name || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').replace(/-st$/, '-state')] || ''; }
  // Where the names go around a call.
  function named(e, call) {
    var a = called(e.spoken), b = called(e.spokenOther);
    if (e.type === 'td') return a && Math.random() < 0.75 ? [call, a] : [call];
    if (e.type === 'fg' && e.swing === 'goahead') return a ? [call, a] : [call];
    if (e.type === 'final') return a ? [a, call] : [call]; // side is the winner
    if (e.type === 'open') { var w = STAGES['bowl.' + e.bowl]; return (w ? e.stage === 'bowl' ? [w[0]] : [w[0], call] : [call]).concat(a && b ? [a, b] : []); }
    return [call];
  }
  // A bigger moment talks over a smaller one; anything else waits its turn.
  // Under 1 is routine: short, a little quieter, and dropped if it would come late.
  var WEIGHT = {zone: 2.5, catch: 0.6, run: 0.5, throw: 0.4, snap: 0.3, final: 5, td: 4, int: 4, fumble: 4, safety: 4, fg: 3, miss: 3, record: 3, sack: 2, inc: 2, half: 2, drive: 1, open: 1};

  var files = Object.create(null), used = [], line = null, waiting = null;
  var api = root.RL27Voice = {CALLS: CALLS, ANALYST: ANALYST, log: [], STAGES: STAGES, ANSWERS: ANSWERS, special: special, TEAMS: TEAMS, called: called, named: named, say: say, prepare: prepare, pick: pick, stop: stop, bus: bus,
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
  // The call only this kind of game gets, or ''. Said once, then the usual
  // calls take over until it is fresh again.
  function special(e, table) {
    var list = e.stage && table[e.type + '.' + e.stage]; if (!list || e.type === 'td' && e.late && (e.swing === 'goahead' || e.swing === 'tying')) return '';
    var fresh = list.filter(function (n) { return used.indexOf(n) < 0; }); return fresh.length ? note(fresh[Math.floor(Math.random() * fresh.length)]) : '';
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
  var DUCK = 0.25, DUCK_LIGHT = 0.6, buses = new WeakMap(), moved = null;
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
      b.gain.setTargetAtTime(on ? light ? DUCK_LIGHT : DUCK : 1, ctx.currentTime, on ? 0.06 : 0.35);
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
  function prepare() {
    if (muted || !root.fetch) return;
    [CALLS, ANALYST, STAGES, ANSWERS].forEach(function (t) {
      Object.keys(t).forEach(function (k) { t[k].forEach(function (n) { load(n).catch(function () {}); }); });
    });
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
      if (next && Date.now() - next.at < (next.weight < 1 ? 900 : 6000)) begin(next);
      return;
    }
    load(name).then(function (data) { return job.ctx.decodeAudioData(data.slice(0)); }).then(function (buffer) {
      if (line !== job) return;
      var source = job.source = job.ctx.createBufferSource();
      source.buffer = buffer;
      source.connect(job.gain);
      source.onended = function () { root.setTimeout(function () { play(job); }, 220); };
      duck(job.ctx, true, job.weight < 1);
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
    var weight = e.type === 'open' && e.stage ? 2.5 : WEIGHT[e.type] || 1; // a big game's welcome is not cut off by an incompletion
    // Two routine calls in a row: finish the word, then say the newer one.
    var both = line && line.weight < 1 && weight < 1;
    if (line && line.weight >= weight && !both && e.type !== 'record' && e.type !== 'final') return;
    var own = special(e, STAGES), call = own || pick(e, CALLS);
    if (!call) return;
    var big = e.late || e.type === 'final' || e.mine;
    var reply = own && special(e, ANSWERS) || (big || Math.random() < 0.55 ? pick(e, ANALYST) : '');
    var job = {ctx: ctx, weight: weight, names: reply ? named(e, call).concat(reply) : named(e, call), at: Date.now()};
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
