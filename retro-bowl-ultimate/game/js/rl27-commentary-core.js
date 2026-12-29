/*
 * RL 27 commentary: the words and the rules that pick them.
 *
 * Plain code, no game objects, so node can test it (tests/rl27-commentary.test.cjs).
 * rl27-commentary.js reads the match and hands this file plain values.
 *
 * TO ADD OR CHANGE LINES: edit LINES below. Nothing else needs to change.
 *   {P} player   {T} the team it is about   {O} the other team
 *   {G} the game's name (a rivalry, bowl or title game)
 *   School names read as one team and NFL nicknames as many, so avoid a verb
 *   straight after {T}: "That puts {T} in front", not "{T} take the lead".
 *   {S} score, the team's own points first   {C} clock   {N} a number
 * A line that needs something the play does not have (no player name, say) is
 * skipped, and so is one too wide for the screen, so keep a few short ones in
 * every list. The most specific list that has a usable line wins.
 */
(function (root) {
  'use strict';

  var LINES = {
    // ---- before the first snap
    'open.title':    ['Welcome to the {G}!', '{G}. It all comes down to this.', 'One game for the title!'],
    'open.semi':     ['Win and play for it all.', 'One win from the title game!'],
    'open.playoff':  ['Playoff football. Win or go home.', 'Survive and advance!'],
    'open.bowl':     ['Welcome to the {G}!', 'Bowl season! This is the {G}.', 'Bowl season is here!'],
    'open.rivalry':  ['It\'s time for the {G}!', 'Throw out the records. This is the {G}.', 'These two do not like each other!'],

    // ---- touchdowns
    'td.mine.title':   ['{P}! In the biggest game of his life!', '{P} shows up on the biggest stage!', '{P} scores with a title on the line!'],
    'td.mine.goahead.late': ['{P} puts {T} in front with {C} left!', '{P} with the go-ahead score! {C} to play!', '{P}! Late lead, {T}!'],
    'td.mine.rivalry': ['{P} will be remembered for that one!', '{P} strikes in the rivalry!'],
    'td.mine.multi':   ['{P} again! That\'s {N} today!', 'Nobody can stop {P}! {N} touchdowns!'],
    'td.mine':         ['{P} finds the end zone!', '{P} takes it in for six!', 'That\'s what {P} does!'],
    'td.goahead.late': ['{P} puts {T} in front with {C} left!', 'Go-ahead score, {T}! {C} to go!', 'Late lead for {T}!'],
    'td.tying.late':   ['{P} ties it with {C} left!', 'We are all tied up late!'],
    'td.title':        ['{P} scores on the biggest stage!', 'Points for {T} in the title game!', 'A title game touchdown for {T}!'],
    'td.bowl':         ['{P} lights up the {G}!', 'A bowl game touchdown for {T}!'],
    'td.rivalry':      ['{P} silences the other side!', '{T} on the board in the rivalry!', 'Bragging rights on the line. Six for {T}!'],
    'td.multi':        ['{P} again! That\'s {N} today!', '{N} touchdowns for {P}!'],
    'td.long':         ['{P} goes {N} yards! Goodbye!', '{N} yards to the house!'],
    'td.goahead':      ['{P} gives {T} the lead!', 'That puts {T} in front!'],
    'td.tying':        ['{P} ties it up!', 'All tied up, thanks to {T}!'],
    'td.trailing':     ['{P} keeps {T} in it!', 'Still some fight in {T}!'],
    'td.rout':         ['{P} piles it on!', 'This one is all {T}!'],
    'td':              ['{P} is in for six!', '{P} finds paydirt!', 'Touchdown, {T}!'],

    // ---- the ordinary business of a play
    'snap':        ['{P} takes the snap.', '{P} back there.', 'Snap to {P}.', 'Here\'s the snap.', '{T} snaps it.'],
    'run':         ['Handoff to {P}.', '{P} with the carry.', '{P} on the ground.', 'Give to {P}.'],
    'scramble.hot':   ['{P} escapes the pressure!', '{P} slips the rush!'],
    'scramble.first': ['{P} runs for the first down!', '{P} moves the chains himself!'],
    'scramble':    ['{P} takes off!', '{P} tucks it and runs!', '{P} is going to run it!'],
    'catch':       ['Caught by {P}.', '{P} makes the catch.', 'Complete to {P}.', '{P} hauls it in.', '{P} has it.', 'Good hands by {P}.'],
    'catch.first': ['{P} moves the chains!', 'First down catch, {P}!', '{P} past the sticks!'],
    'catch.deep':  ['{P} with a big one downfield!', 'Deep ball, caught by {P}!', '{P} hauls in the long one!'],
    'catch.fourth': ['{P} keeps the drive alive!', 'Fourth down, and {P} makes the catch!'],
    'zone':        ['{P} is in the zone! {N}!', '{P} is taking over! {N}!'],

    // ---- takeaways and stops (T = the defense)
    'int.mine':  ['{P} picks it off!', '{P} read it all the way!'],
    'int.late':  ['{P} with a huge pick! {C} left!', 'Picked off with {C} left!'],
    'int.title': ['{P} with a title game interception!', 'Intercepted on the biggest stage!'],
    'int':       ['{P} jumps the route!', '{P} takes it away!', 'Picked off by {T}!'],
    'fumble.late': ['Fumble! {T} ball with {C} left!'],
    'fumble':    ['{P} knocks it loose!', 'It\'s out! {T} ball!'],
    'sack.mine': ['{P} gets home!', '{P} buries the quarterback!'],
    'sack.late': ['{P} with the sack when it matters!', 'A huge sack late!'],
    'sack':      ['{P} drops the quarterback!', 'Big sack for {T}!'],
    // Incompletions: only the big ones get words, the booth calls the rest.
    'inc.fourth': ['Stopped on fourth down! {T} ball!'],
    'inc.needed': ['{O} needed that one! {C} left!'],
    'safety':    ['Safety! Two points for {T}!'],

    // ---- kicks
    'fg.goahead.late': ['It\'s good! {T} in front! {C} left!'],
    'fg.tying.late':   ['It\'s good! Tied with {C} left!'],
    'fg.goahead':      ['Good from {N}! Lead to {T}!', 'It\'s good! {T} in front!'],
    'fg':              ['Good from {N} yards out!', 'Three more for {T}!', 'It\'s good!'],
    'miss.late':       ['No good! A huge miss with {C} left!', 'No good! What a time to miss!'],

    // ---- after a touchdown
    'xp.goahead':      ['The extra point puts {T} in front!'],
    'xp.tying':        ['The extra point is good. All tied up!'],
    'xp':              ['The extra point is good.', 'Tack on one more for {T}.'],
    'xpmiss':          ['No good! They missed the extra point!'],
    'two.late':        ['Going for two! The game could be right here!'],
    'two':             ['{T} going for two!', 'They want two!'],
    'twogood.goahead': ['Two points, and {T} in front!'],
    'twogood.tying':   ['Two points! We are tied!'],
    'twogood':         ['The two-point try is good!', 'Two more for {T}!'],
    'twono.late':      ['Stopped! The two-point try fails with {C} left!'],
    'twono':           ['No good on the two-point try!', 'Denied! No two points!'],

    // ---- the situation
    'drive.tied.late':  ['Tied up. {C} left. {T} ball.'],
    'drive.trail.late': ['{T} down {N} with {C} left.', 'Big drive coming up for {T}.'],
    'drive.lead.late':  ['{T} can put this away.', '{T} up {N}, trying to run it out.'],
    'half':             ['Halftime. {T} in front, {S}.', 'At the half: {T} {S}.'],
    'half.tied':        ['All square at the half.'],

    // ---- records
    'record': ['New record! {P}, {N} yards!', 'One for the record book!'],

    // ---- final whistle (T = the winner)
    'final.title.winner': ['{P} wins the title for {T}!', '{P}! Championship winner!'],
    'final.title':        ['Your champions: {T}! {S}!', 'It\'s a title for {T}!'],
    'final.mine.winner':  ['{P}\'s late score wins it, {S}!', '{P} is the hero for {T}!'],
    'final.winner':       ['{P} wins it for {T}, {S}!', 'A late winner for {T}, {S}!'],
    'final.bowl':         ['The {G} goes to {T}, {S}!', 'Bowl champions: {T}, {S}!'],
    'final.playoff':      ['On to the next round: {T}, {S}!'],
    'final.rivalry':      ['The {G} goes to {T}, {S}!', 'Bragging rights to {T}, {S}!'],
    'final.rout':         ['Never in doubt. {T} {S}.'],
    'final':              ['Final: {T}, {S}.']
  };

  var LATE = 120; // seconds left in the 4th that count as "late"
  var BIG = {title: 1, semi: 1, playoff: 1, bowl: 1, rivalry: 1};

  function clock(secs) {
    secs = Math.max(0, Math.floor(Number(secs) || 0));
    return Math.floor(secs / 60) + ':' + ('0' + secs % 60).slice(-2);
  }
  // us/them BEFORE the score, for the team that scores `points`.
  function swing(us, them, points) {
    var after = us + points;
    if (us <= them && after > them) return 'goahead';
    if (us < them && after === them) return 'tying';
    if (after < them) return 'trailing';
    if (after - them >= 21) return 'rout';
    return '';
  }
  // What this fixture is. cat and mid come from the game's competition tables;
  // name is its display name and rivalry the named or unnamed rivalry.
  function gameKind(f) {
    f = f || {};
    var cat = String(f.cat || '').toLowerCase(), name = shortName(f.name);
    // Brackets that share one competition count rounds down: 1.01 is the final.
    // Division II regions (4101 to 4104) end in a 1.01 of their own, one step short.
    var bracketFinal = cat === 'po' && !(f.cid >= 4101 && f.cid <= 4104) && String(f.mid || '').split('.')[0] === '1';
    if (cat === 'f' || cat === 'cc' || bracketFinal) return {kind: 'title', name: name || 'Championship'};
    if (cat === 'sf') return {kind: 'semi', name: name};
    if (cat === 'qf' || cat === 'r1' || cat === 'po') return {kind: 'playoff', name: name};
    if (cat === 'b') return {kind: 'bowl', name: name};
    if (f.rivalry) return {kind: 'rivalry', name: f.rivalry === true ? '' : titleCase(f.rivalry)};
    return {kind: '', name: ''};
  }
  function shortName(name) {
    return String(name || '').replace(/^College Football Playoff /i, '')
      .replace(/^FBS Round$/i, 'College Football Playoff').replace(/^FBS National/i, 'National').replace(/^D2 Super$/i, 'Division II Playoff').replace(/^D2 Football$/i, 'Division II Championship')
      .replace(/ (Conference|Association) (Championship )?Game$/i, ' Championship')
      .replace(/ Championship Game$/i, ' Championship').replace(/ National$/i, ' National Championship')
      .replace(/ Classic$/i, '');
  }
  function titleCase(s) {
    s = String(s);
    if (s !== s.toUpperCase()) return s;
    return s.toLowerCase().replace(/(^|[\s\-(])([a-z])/g, function (_, a, b) { return a + b.toUpperCase(); })
      .replace(/ (Of|The|For|In|On|Than|To)(?= )/g, function (w) { return w.toLowerCase(); });
  }

  // The lists to try for an event, most specific first. `table` is LINES unless
  // another file (rl27-voice.js) brings lists of its own under the same names.
  function keys(e, table) {
    table = table || LINES;
    var t = e.type, out = [], late = e.late, sw = e.swing, k = BIG[e.kind] ? e.kind : '';
    function add(id) { if (table[id] && out.indexOf(id) < 0) out.push(id); }
    if (t === 'open') { add('open.' + k); add('open'); return out; }
    if (e.walkoff && (t === 'td' || t === 'fg')) add(t + '.walkoff');
    if (t === 'td') {
      if (e.mine) {
        if (late && sw === 'goahead') add('td.mine.goahead.late');
        add('td.mine.' + k);
        if (e.count > 1) add('td.mine.multi');
      }
      if (late && (sw === 'goahead' || sw === 'tying')) add('td.' + sw + '.late');
      if (e.mine) add('td.mine');
      add('td.' + k);
      if (e.count > 1) add('td.multi');
      if (e.yards >= 40) add('td.long');
      if (sw) add('td.' + sw);
    } else if (t === 'int' || t === 'fumble' || t === 'sack') {
      if (late && e.close) add(t + '.late');
      if (e.mine) add(t + '.mine');
      add(t + '.' + k);
    } else if (t === 'inc') {
      // The team is the defense, so a positive margin means the passer trails.
      if (e.down === 4) add('inc.fourth');
      if (late && e.close && e.margin >= 0) add('inc.needed');
      if (late) add('inc.clock');
      if (e.down === 3) add('inc.third');
      if (e.streak >= 3) add('inc.streak');
      if (e.mine) add('inc.mine');
      if (e.yards >= 25) add('inc.deep');
    } else if (t === 'fg') {
      if (late && sw) add('fg.' + sw + '.late');
      if (sw) add('fg.' + sw);
    } else if (t === 'miss') {
      if (late && e.close) add('miss.late');
    } else if (t === 'xp' || t === 'twogood') {
      if (sw === 'goahead' || sw === 'tying') add(t + '.' + sw);
    } else if (t === 'two' || t === 'twono' || t === 'xpmiss') {
      if (late && e.close) add(t + '.late');
    } else if (t === 'scramble' || t === 'loose') {
      if (e.how) add(t + '.' + e.how);
    } else if (t === 'move') {
      if (e.how) add('move.' + e.how);
    } else if (t === 'drive') {
      if (late && e.close) add('drive.' + (e.margin === 0 ? 'tied' : e.margin < 0 ? 'trail' : 'lead') + '.late');
    } else if (t === 'catch') {
      if (e.first && e.down === 4) add('catch.fourth');
      if (e.yards >= 20) add('catch.deep');
      if (e.first && e.down >= 2) add('catch.first');
    } else if (t === 'great') {
      if (e.how) add('great.' + e.how);
    } else if (t === 'half') {
      if (e.margin === 0) { add('half.tied'); return out; }
    } else if (t === 'final') {
      if (e.winner) {
        if (k === 'title') add('final.title.winner');
        if (e.mine) add('final.mine.winner');
      }
      if (k === 'title') add('final.title');
      if (e.winner) add('final.winner');
      if (k) add('final.' + (k === 'semi' ? 'playoff' : k));
      if (e.margin >= 21) add('final.rout');
    }
    add(t);
    return out;
  }

  var FIELDS = {P: 'player', T: 'team', O: 'other', G: 'game', S: 'score', C: 'clock', N: 'number'};
  // The finished line, or '' when a value it needs is missing.
  function fill(line, e) {
    var ok = true, text = line.replace(/\{([PTOGSCN])\}/g, function (_, k) {
      var v = e[FIELDS[k]];
      if (v === undefined || v === null || v === '') { ok = false; return ''; }
      return String(v);
    });
    return ok ? text : '';
  }

  // One announcer per match: remembers what it said so lines do not repeat.
  // fits(text) says whether the line is narrow enough for the screen.
  function announcer(random, fits) {
    var used = [];
    random = random || Math.random;
    return function (event) {
      var lists = keys(event);
      for (var pass = 0; pass < 2; pass++) { // first fresh lines, then any
        for (var i = 0; i < lists.length; i++) {
          var usable = LINES[lists[i]].filter(function (line) {
            if (pass === 0 && used.indexOf(line) >= 0) return false;
            var text = fill(line, event);
            return text && (!fits || fits(text));
          });
          if (!usable.length) continue;
          var line = usable[Math.min(usable.length - 1, Math.floor(random() * usable.length))];
          used.push(line);
          if (used.length > 24) used.shift();
          return fill(line, event);
        }
      }
      return ''; // nothing suits: the game keeps its own words
    };
  }

  var api = {LINES: LINES, LATE: LATE, clock: clock, swing: swing, gameKind: gameKind,
    keys: keys, fill: fill, announcer: announcer};
  root.RL27CommentaryCore = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
