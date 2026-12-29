/*
 * RL 27 game day: which games are theme games and what each school does.
 * Plain code (tests/rl27-gameday.test.cjs). rl27-gameday.js puts it on the field.
 */
(function (root) {
  'use strict';
  function hash(s) { var h = 2166136261, i; s = String(s); for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; return h >>> 0; }
  function roll(s) { return hash(s) / 4294967296; }
  var NAME = {whiteout: 'WHITE OUT', blackout: 'BLACKOUT', stripeout: 'STRIPE OUT', checkers: 'CHECKERBOARD', greenout: 'GREEN OUT', colorout: 'COLOR OUT', pinkout: 'PINK OUT', neon: 'NEON NIGHT'};
  var WEAR = {whiteout: 'Wear white.', blackout: 'Wear black.', stripeout: 'Check your section. Every stripe counts.', checkers: 'Check your section before you get dressed.', greenout: 'Wear green.', colorout: 'Wear our color, head to toe.', pinkout: 'Wear pink.', neon: 'Brightest shirt you own.'};
  // The home crowd's theme, or null. The same game always gets the same answer, so it can be announced early.
  // f: home, away, year, week, rival; kinds: what the school does (colleges); hs, primary, secondary for high schools.
  function theme(f) {
    var k = [f.home, f.year, f.week, 'theme'].join('.'), r = roll(k), list, kind; if (r >= (f.rival ? 0.75 : f.hs ? 0.24 : 0.2)) return null;
    if (f.hs) { list = ['whiteout', 'blackout', 'colorout', 'stripeout', 'neon']; if (f.week >= 5 && f.week <= 8) list.push('pinkout', 'pinkout'); }
    else { list = (f.kinds || []).filter(function (q) { return NAME[q]; }); if (list.length > 1) list = list.filter(function (q) { return q !== 'colorout'; }).concat(f.rival ? [] : ['colorout']); }
    if (!list.length) return null; kind = list[Math.floor(roll(k + 'kind') * list.length)]; return {kind: kind, name: NAME[kind], wear: WEAR[kind], loud: f.rival ? 1.4 : 1};
  }
  function n6(c, d) { var m = /([0-9a-f]{6})/i.exec(String(c || '')); return m ? parseInt(m[1], 16) : d; }
  function paint(kind, primary, secondary) { // how a high school crowd is dressed
    var p = n6(primary, 0x24407a), s = n6(secondary, 0xffffff);
    return {whiteout: {mode: 'solid', primary: 0xffffff, secondary: 0xffffff}, blackout: {mode: 'solid', primary: 0x101014, secondary: 0x101014}, colorout: {mode: 'solid', primary: p, secondary: p}, stripeout: {mode: 'stripe', primary: p, secondary: s === p ? 0xffffff : s}, pinkout: {mode: 'solid', primary: 0xff6fae, secondary: 0xff6fae}, neon: {mode: 'stripe', primary: 0xd6ff1f, secondary: 0xff4fd8}}[kind] || null;
  }
  // when: lead (runs out before the first kick), score (after a home touchdown), side (stands by the bench), fly.
  var LIVE = {
    129: {b: 'buffalo', when: 'lead', t: 'THE BUFFALO RUN', d: 'A live buffalo leads the team out.'}, 61: {b: 'wagon', when: 'score', t: 'THE WAGON', d: 'Two white ponies pull the wagon out after every touchdown.'},
    64: {b: 'steer', when: 'side', cannon: 1, t: 'THE STEER AND THE CANNON', d: 'A longhorn on the sideline and a cannon after every score.'}, 142: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'He watches from the sideline in his red jersey.', coat: 1},
    134: {b: 'white', when: 'score', rider: 1, t: 'THE WHITE HORSE', d: 'A rider on a white horse after every touchdown.'}, 51: {b: 'pony', when: 'score', t: 'THE LITTLE BLACK PONY', d: 'He runs the field after every touchdown.'},
    62: {b: 'black', when: 'score', rider: 1, t: 'THE BLACK HORSE', d: 'Horse and rider run the field after every touchdown.'}, 65: {b: 'black', when: 'lead', rider: 1, t: 'THE MASKED RIDER', d: 'Horse and rider lead the team out.'},
    150: {b: 'collie', when: 'side', t: 'THE COLLIE', d: 'First lady of the sideline.'}, 149: {b: 'hound', when: 'score', t: 'THE HOUND', d: 'He runs the end line after every touchdown.'},
    145: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'He watches from the sideline.', coat: 1}, 139: {b: 'boar', when: 'side', t: 'THE HOG', d: 'A live hog comes to every home game.'},
    50: {b: 'goat', when: 'side', t: 'THE GOAT', d: 'On the sideline since 1893.', coat: 1}, 96: {b: 'mule', when: 'side', cannon: 1, t: 'THE MULES AND THE CANNON', d: 'Mules on the sideline, a cannon after every score.'},
    114: {b: 'falcon', when: 'fly', t: 'THE FALCON', d: 'A live falcon flies the stadium.'}, 140: {b: 'eagle', when: 'fly', t: 'THE EAGLE', d: 'An eagle circles the stadium before the kick.'},
    116: {b: 'ram', when: 'lead', t: 'THE RAM', d: 'A live ram leads the team out.'}, 40: {b: 'ram', when: 'side', t: 'THE RAM', d: 'He watches from the sideline with painted horns.'},
    136: {b: 'husky', when: 'lead', t: 'THE HUSKY', d: 'He leads the team out of the tunnel.'}, 100: {b: 'husky', when: 'side', t: 'THE HUSKY', d: 'He watches from the sideline.'}, 35: {b: 'spotted', when: 'lead', t: 'THE SPOTTED HORSE', d: 'He rides out to midfield before the kick.'},
    125: {b: 'pony', when: 'score', t: 'THE PONY', d: 'He runs after every touchdown.'}, 115: {b: 'brown', when: 'lead', t: 'THE BRONCO', d: 'A horse leads the team onto the blue.'}, 43: {b: 'brown', when: 'lead', rider: 1, t: 'THE CAVALIER', d: 'A rider gallops out ahead of the team.'},
    79: {b: 'white', when: 'score', rider: 1, t: 'THE KNIGHT', d: 'A knight on horseback after every touchdown.'}, 117: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'He watches from the sideline.', coat: 1}, 206: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'College football\'s first live mascot.'},
    246: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'He watches from the sideline.', coat: 1}, 249: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'He watches from the sideline.', coat: 1}, 258: {b: 'bulldog', when: 'side', t: 'THE BULLDOG', d: 'He watches from the sideline.'},
    44: {when: 'flags', cannon: 1, t: 'THE CANNON', d: 'The cadets fire it after every score.'}, 87: {when: 'flags', cannon: 1, t: 'THE CANNON', d: 'It goes off after every score.'}
  };
  var FLAGS = {when: 'flags', t: 'THE FLAG RUN', d: 'Three big flags race down the field after every touchdown.'};
  function custom(uid) { return LIVE[uid] || FLAGS; }
  // What a defender gets to wear for taking the ball away.
  var PROP = {chain: 'THE CHAIN', belt: 'THE BELT', crown: 'THE CROWN'};
  function prop(uid) { return Number(uid) === 38 ? 'chain' : Object.keys(PROP)[hash(uid + '.prop') % 3]; }
  // Animals in a few pixels. Facing right, feet on y = 0; f counts 0..5 through one stride.
  var BEAST = {
    buffalo: {l: 20, h: 11, leg: 6, body: '#4b2f1c', dark: '#2e1b0f', hump: 5, head: [7, 7], drop: 5, horn: 'short', mane: '#2a180d', tail: '#2e1b0f'}, steer: {l: 21, h: 9, leg: 8, body: '#c0672d', dark: '#8a4519', head: [6, 5], neck: 3, horn: 'long', patch: '#f4efe6', tail: '#8a4519'},
    white: {l: 19, h: 8, leg: 10, body: '#f4f2ee', dark: '#c4c0b8', head: [6, 4], neck: 7, mane: '#ffffff', tail: '#ffffff'}, black: {l: 19, h: 8, leg: 10, body: '#1d1b20', dark: '#0c0b0e', head: [6, 4], neck: 7, mane: '#34313a', tail: '#34313a'}, brown: {l: 19, h: 8, leg: 10, body: '#7a4523', dark: '#532c14', head: [6, 4], neck: 7, mane: '#2a1609', tail: '#2a1609'},
    spotted: {l: 19, h: 8, leg: 10, body: '#a4683b', dark: '#704321', head: [6, 4], neck: 7, mane: '#3b2413', tail: '#3b2413', patch: '#f6f0e6'}, pony: {l: 14, h: 7, leg: 6, body: '#1d1b20', dark: '#0c0b0e', head: [5, 4], neck: 4, mane: '#3a3640', tail: '#3a3640'}, ivory: {l: 15, h: 7, leg: 7, body: '#f4f2ee', dark: '#c4c0b8', head: [5, 4], neck: 5, mane: '#ffffff', tail: '#ffffff'},
    mule: {l: 18, h: 8, leg: 9, body: '#8b7355', dark: '#62503a', head: [6, 4], neck: 6, ear: 4, mane: '#4d3d2a', tail: '#4d3d2a'}, bulldog: {l: 11, h: 6, leg: 3, body: '#f2efe8', dark: '#c9c2b4', head: [6, 6], neck: 0, ear: 1, tail: ''}, collie: {l: 13, h: 6, leg: 5, body: '#a86a34', dark: '#5f3a1a', head: [6, 4], neck: 3, ear: 2, patch: '#ffffff', tail: '#a86a34'},
    hound: {l: 13, h: 5, leg: 6, body: '#6f7f95', dark: '#3f4b5e', head: [6, 4], neck: 3, ear: -3, tail: '#6f7f95'}, husky: {l: 13, h: 6, leg: 5, body: '#6b7078', dark: '#f2f2f4', head: [6, 5], neck: 3, ear: 2, tail: '#6b7078'}, boar: {l: 15, h: 8, leg: 4, body: '#5a3b2a', dark: '#3a251a', head: [7, 5], neck: 0, drop: 2, ear: 2, tusk: 1, mane: '#2a1a11', tail: ''},
    ram: {l: 13, h: 8, leg: 5, body: '#e9e2d2', dark: '#c3b9a2', head: [5, 5], neck: 2, horn: 'curl', tail: ''}, goat: {l: 13, h: 7, leg: 6, body: '#f0ede4', dark: '#c9c3b2', head: [5, 4], neck: 3, horn: 'back', tail: '#f0ede4', beard: 1}
  };
  var api = {hash: hash, roll: roll, theme: theme, paint: paint, NAME: NAME, WEAR: WEAR, LIVE: LIVE, FLAGS: FLAGS, custom: custom, PROP: PROP, prop: prop, BEAST: BEAST};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27GameDayCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
