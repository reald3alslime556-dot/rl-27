/*
 * RL 27 X-Factors: who is a star, and what each kind of star can do.
 *
 * Plain code, no game objects, so node can test it (tests/rl27-xfactor.test.cjs).
 *
 *   SUPERSTAR  one ability that is always on.
 *   X-FACTOR   the same ability, stronger, plus a ZONE ability he has to earn
 *              during the game (and can be knocked out of).
 *
 * TO ADD OR MOVE A PLAYER: edit STARS. Names are matched without case, dots
 * or Jr/Sr/II, together with the position group, so a player keeps his status
 * when he transfers or goes pro. Anyone else can still earn it: see earned().
 * DEFENSE: each position group has two kinds of star, chosen by his bars: an
 * EDGE rusher or an inside BLOCK SHEDDER, a HEAVY HITTER or a SURE TACKLER,
 * a LOCKDOWN corner or a BALL HAWK, a THUMPER or a LAST LINE safety.
 * NFL list: the 2026 season's stars. College: the 2026 All-America teams and Heisman field.
 */
(function (root) {
  'use strict';
  var STARS = {
    x: {
      QB: 'Josh Allen, Joe Burrow, Brock Purdy, Patrick Mahomes, Lamar Jackson, Caleb Williams, Matthew Stafford,' +
        'Darian Mensah, Devon Dampier, Gio Lopez',
      RB: "Jahmyr Gibbs, Bijan Robinson, Kenneth Walker, Christian McCaffrey, Derrick Henry, Jonathan Taylor, Saquon Barkley," +
        'Nate Sheppard, Aiden Flora',
      WR: "Ja'Marr Chase, Jaxon Smith-Njigba, Puka Nacua, CeeDee Lamb, Justin Jefferson, Amon-Ra St. Brown, Nico Collins, Mike Evans," +
        'Jeremiah Smith, Malachi Toney, Jesse Legree',
      TE: 'Trey McBride, George Kittle, Brock Bowers, Luke Reynolds',
      OL: 'Trent Williams, Penei Sewell, Quinn Meinerz, Creed Humphrey, Tristan Wirfs,' +
        'Trevor Lauck, Carter Smith, Kade Pieper, Shadre Hurst, Anthony Boswell',
      F7: 'Myles Garrett, Micah Parsons, Will Anderson, Maxx Crosby, T.J. Watt, Aidan Hutchinson, Jeffery Simmons, Derrick Brown, Chris Jones,' +
        'Nick Bosa, Josh Hines-Allen, Vita Vea, Cam Heyward, Fred Warner, Roquan Smith,' +
        'Colin Simmons, Xavier Gilliam, A.J. Holmes, Chris Cole, Sammy Omosigho',
      DB: 'Pat Surtain, Derek Stingley, Christian Gonzalez, Trent McDuffie, Denzel Ward, Jessie Bates, Antoine Winfield,' +
        'Xavier McKinney, Derwin James, Kyle Hamilton, Jalen Ramsey,' +
        'Leonard Moore, Ashton Hampton, Jelani McDonald, KJ Bolden, LaDainian Fields',
      KP: ''
    },
    s: {
      QB: 'Dak Prescott, Drake Maye, Trevor Lawrence, Jalen Hurts, C.J. Stroud, Jordan Love, Jared Goff, Jayden Daniels,' +
        'Drew Mestemaker, Gunner Stockton, CJ Carr, Arch Manning, Trinidad Chambliss',
      RB: "James Cook, De'Von Achane, Bucky Irving, Kyren Williams, Breece Hall, Chuba Hubbard, Ashton Jeanty," +
        "DeSean Bishop, DeSean, Dylan Riley, Jadan Baugh, Caleb Hawkins, J'Koby Williams, Wayne Knight, Michael Scott, Kewan Lacy, Ahmad Hardy",
      WR: 'DeVonta Smith, Zay Flowers, Chris Olave, Drake London, Terry McLaurin, Malik Nabers, Davante Adams, Tee Higgins, A.J. Brown, Garrett Wilson,' +
        'Charlie Becker, Reed Harris, Carlos Hernandez, Collin Dixon, Umari Hatcher, Easton Messer, Cam Coleman, Ryan Williams, Dallas Wilson',
      TE: "Travis Kelce, Sam LaPorta, Isaiah Likely, Tucker Kraft, Tyler Warren, Colston Loveland, Eli Finley, Rocky Beers, Trey'Dez Green",
      OL: 'Quenton Nelson, Joe Thuney, Garett Bolles, Chris Lindstrom, Kolton Miller, Darnell Wright, Andrew Thomas, Sam Cosmi, Jordan Mailata, Kevin Dotson, Laremy Tunsil,' +
        'Earnest Greene, Monroe Mills, Makilan Thomas, Evan Tengesdahl, Greg Johnson, Trevor Goosby, Zereoue Williams, Luke Montgomery, Roger Carreon, Drew Bobo',
      F7: 'Quinnen Williams, Nik Bonitto, Dexter Lawrence, Jalen Carter, Brian Burns, Danielle Hunter, Greg Rousseau, George Karlaftis, Dallas Turner, Jared Verse,' +
        'Zack Baun, Demario Davis, Jordyn Brooks, Devin Lloyd, Foyesade Oluokun, Blake Cashman, Carson Schwesinger,' +
        'Tobi Osunsanmi, Princewill Umanmielen, Xavier Lewis, Will Echoles, Gideon Lampron, Gideon ESPN Lampron, Mason Posa, Nicholas Rodriguez,' +
        'Matayo Uiagalelei, Andrew Zock, David Stone, Bear Alexander, Ben Roberts, Cam Buffington, Tony Rojas',
      DB: 'Devon Witherspoon, Sauce Gardner, Quinyon Mitchell, Byron Murphy, Jaycee Horn, Travis Hunter, Cooper DeJean, Brian Branch, Minkah Fitzpatrick, Budda Baker,' +
        'Nick Emmanwori, Talanoa Hufanga, Kerby Joseph,' +
        'Ellis Robinson, Scooter Jackson, Alex McLaughlin, Kingston Lopez, Kingston Lopa, Robert Fitzgerald, Kelley Jones, DJ Pickett, Luke Talich, Ty Benefield, Rabbit Evans',
      KP: "Brandon Aubrey, Ka'imi Fairbairn, Chris Boswell, Cameron Dicker, Will Reichard, Michael Dickson, Jack Fox, Jordan Stout," +
        'Nolan Hauser, Sam Keltner, Cooper Ranvier, Tate Sandell, Daniel Sparks, Tyler White, Bailey Ettridge'
    }
  };
  var GROUP = {QB: 'QB', RB: 'RB', WR: 'WR', TE: 'TE', OL: 'OL', DL: 'F7', OLB: 'F7', MLB: 'F7', DB: 'DB', CB: 'DB', S: 'DB', K: 'KP', P: 'KP'};

  // The always-on ability by position, and the zone: need = how many of `does`
  // it takes, lose = what knocks him out of it.
  var ABILITIES = {
    QB:      {id: 'laser',  name: 'LASER',        text: 'Passes get there faster', zone: 'DIALED IN', zoneText: 'Receivers hold on to his throws', does: 'completion', need: 4, lose: ['int', 'sacked']},
    QBrun:   {id: 'escape', name: 'ESCAPE ARTIST', text: 'Explodes out of the pocket', zone: 'DUAL THREAT', zoneText: 'Faster passes and an extra stiff arm', does: 'completion', need: 4, lose: ['int', 'sacked']},
    RB:      {id: 'power',  name: 'STIFF ARM',    text: 'One more stiff arm every carry', zone: 'RUNAWAY TRUCK', zoneText: 'Shrugs off dives too, and hits top gear', does: 'gain10', need: 1, lose: ['fumble']},
    WR:      {id: 'burner', name: 'BURNER',       text: 'Quicker off the line', zone: 'UNGUARDABLE', zoneText: 'Catches everything near him', does: 'catch', need: 2, lose: ['fumble']},
    TE:      {id: 'reach',  name: 'BIG TARGET',   text: 'Wider catch radius', zone: 'MISMATCH', zoneText: 'Catches everything and breaks a tackle', does: 'catch', need: 2, lose: ['fumble']},
    OL:      {id: 'wall',   name: 'IRON WALL',    text: 'Holds blocks longer', zone: 'ROAD GRADER', zoneText: 'Nobody gets past him', does: 'teamgain10', need: 3, lose: ['sacked']},
    DL:      {id: 'shed',   name: 'BLOCK SHEDDER', text: 'Beats blocks sooner', zone: 'WRECKING BALL', zoneText: 'Throws blockers aside', does: 'stop', need: 2, lose: ['tdallowed']},
    EDGE:    {id: 'edge',   name: 'SPEED RUSH',   text: 'Around the tackle in a hurry', zone: 'SACK ARTIST', zoneText: 'Nobody can block him one on one', does: 'stop', need: 2, lose: ['tdallowed']},
    LB:      {id: 'hammer', name: 'SURE TACKLER', text: 'Runners go down on contact', zone: 'HEAT SEEKER', zoneText: 'Closes on the ball and finishes', does: 'tackle', need: 3, lose: ['tdallowed']},
    HIT:     {id: 'heavy',  name: 'HEAVY HITTER', text: 'Big hits, loose balls, lost helmets', zone: 'BONE CRUSHER', zoneText: 'Every tackle can end the drive', does: 'tackle', need: 3, lose: ['tdallowed']},
    LOCK:    {id: 'lock',   name: 'LOCKDOWN',     text: 'Runs step for step with receivers', zone: 'ISLAND', zoneText: 'His side of the field is closed', does: 'defplay', need: 2, lose: ['tdallowed']},
    CB:      {id: 'hawk',   name: 'BALL HAWK',    text: 'Gets a hand on more passes', zone: 'NO FLY ZONE', zoneText: 'Throw at him and pay for it', does: 'breakup', need: 1, lose: ['tdallowed']},
    S:       {id: 'last',   name: 'LAST LINE',    text: 'Better angles, surer tackles', zone: 'ENFORCER', zoneText: 'Covers half the field', does: 'defplay', need: 2, lose: ['tdallowed']},
    THUMP:   {id: 'thump',  name: 'THUMPER',      text: 'Comes downhill and hits like a truck', zone: 'NO MERCY', zoneText: 'Separates the runner from the ball', does: 'bighit', need: 1, lose: ['tdallowed']},
    K:       {id: 'ice',    name: 'ICE WATER',    text: 'The kick meter slows down', zone: '', does: '', need: 0, lose: []},
    P:       {id: 'pin',    name: 'COFFIN CORNER', text: 'Punts die near the goal line', zone: '', does: '', need: 0, lose: []}
  };
  // The size of each effect: [superstar, X-Factor, X-Factor in the zone].
  var POWER = {pace: [0.05, 0.08, 0.15], escape: [0.10, 0.15, 0.20], arms: [1, 1, 2], release: [0.04, 0.07, 0.11], legs: [1, 1.02, 1.05],
    reach: [1, 2, 3.5], hold: [0.08, 0.13, 0.22], shed: [0.07, 0.12, 0.2], tackle: [0.06, 0.1, 0.18], angle: [0.12, 0.2, 0.34],
    hawk: [1, 1.6, 2.6], rush: [0.1, 0.16, 0.26], lock: [0.7, 1.2, 2], close: [1.02, 1.035, 1.06], hit: [0.05, 0.09, 0.16], sweep: [0.72, 0.62, 0.62], punt: [5, 8, 8]};

  function plain(name) {
    return String(name || '').toLowerCase().replace(/[.'’\-]/g, '').replace(/\s+/g, ' ').trim().replace(/ (jr|sr|ii|iii|iv|v|lv|lll|ll)$/, '').replace(/^ryan coleman ?williams$/, 'ryan williams');
  }
  var listed = Object.create(null);
  ['s', 'x'].forEach(function (tier) {
    Object.keys(STARS[tier]).forEach(function (g) {
      STARS[tier][g].split(',').forEach(function (n) { if (n.trim()) listed[g + '|' + plain(n)] = tier; });
    });
  });
  // bars: the four 1-10 ability bars [speed, strength, skill, stamina]. Linemen
  // are never fast, so their speed does not count against them.
  function earned(pos, bars) {
    if (!bars || bars.length !== 4 || !bars.every(function (b) { return b > 0; })) return '';
    var g = GROUP[pos], sum = bars[0] + bars[1] + bars[2] + bars[3];
    if (g === 'KP') return sum >= 32 ? 's' : '';
    if (g === 'OL') sum = bars[1] + bars[2] + bars[3] + 9;
    return sum >= 39 ? 'x' : sum >= 37 ? 's' : '';
  }
  // The rosters have a few namesakes (three men called Chris Jones), so for
  // these a listed name only counts for the man who is rated like a star.
  var NAMESAKES = {'F7|derrick brown': 30, 'F7|chris jones': 29, 'F7|ben roberts': 30};
  function tier(name, pos, bars) {
    var g = GROUP[pos];
    if (!g) return '';
    var key = g + '|' + plain(name), a = listed[key] || '', b = earned(pos, bars);
    if (a && NAMESAKES[key] && bars && bars[0] + bars[1] + bars[2] + bars[3] < NAMESAKES[key]) a = '';
    return a === 'x' || b === 'x' ? 'x' : a || b;
  }
  // bars: [speed, strength, skill, stamina], or just his speed.
  function kind(pos, bars) {
    var b = Array.isArray(bars) ? bars : [bars, 0, 0, 0], speed = b[0], power = b[1], skill = b[2];
    if (pos === 'QB') return speed >= 9 ? 'QBrun' : 'QB';
    if (pos === 'DL') return speed >= 7 ? 'EDGE' : 'DL';
    if (pos === 'OLB' || pos === 'MLB') return power - skill >= 3 ? 'HIT' : 'LB';
    if (pos === 'DB' || pos === 'CB') return speed >= 10 || speed >= 9 && skill >= 8 ? 'LOCK' : 'CB';
    if (pos === 'S') return power - skill >= 3 ? 'THUMP' : 'S';
    return {OLB: 'LB', MLB: 'LB', DB: 'CB'}[pos] || (ABILITIES[pos] ? pos : '');
  }
  // {tier:'x'|'s', ability} or null.
  function star(name, pos, bars) {
    var t = tier(name, pos, bars), k = t && kind(pos, bars || 0);
    if (!k) return null;
    var a = ABILITIES[k];
    // No zone to earn at kicker and punter, so those are superstars at most.
    return {tier: a.zone ? t : 's', ability: a, kind: k};
  }
  // One player's zone during a match. add() returns 'in', 'out' or ''.
  function meter(s) {
    var m = {count: 0, on: false, add: function (what) {
      if (s.tier !== 'x') return '';
      if (s.ability.lose.indexOf(what) >= 0) { var was = m.on; m.on = false; m.count = 0; return was ? 'out' : ''; }
      if (m.on || what !== s.ability.does) return '';
      m.count++;
      if (m.count < s.ability.need) return '';
      m.on = true; return 'in';
    }};
    return m;
  }
  function power(key, s, zone) { return POWER[key][s.tier === 's' ? 0 : zone ? 2 : 1]; }

  root.RL27XFactorCore = {STARS: STARS, GROUP: GROUP, ABILITIES: ABILITIES, POWER: POWER, plain: plain, tier: tier, earned: earned, kind: kind, star: star, meter: meter, power: power};
})(typeof window !== 'undefined' ? window : globalThis);
