/*
 * RL 27 rivalry trophies: the pictures in html5game/trophies/rivalry, by the two
 * schools' ids (lower first). The first 27 rows are the real trophies of those
 * games; the rest have no real trophy with that name, so they went to the game
 * they suit best. To move one, change the ids. No row: the rivalry trophy.
 * [picture, what it is called]
 */
(function (root) {
  'use strict';
  var CUPS = {
    '71:73': ["little-brown-jug", "THE LITTLE BROWN JUG"],
    '73:80': ["paul-bunyans-axe", "PAUL BUNYAN'S AXE"],
    '69:73': ["floyd-of-rosedale", "FLOYD OF ROSEDALE"],
    '68:78': ["old-oaken-bucket", "THE OLD OAKEN BUCKET"],
    '145:147': ["golden-egg", "THE GOLDEN EGG"],
    '61:64': ["golden-hat", "THE GOLDEN HAT"],
    '139:144': ["golden-boot", "THE GOLDEN BOOT"],
    '128:132': ["stanford-axe", "THE STANFORD AXE"],
    '126:127': ["territorial-cup", "THE TERRITORIAL CUP"],
    '71:72': ["paul-bunyan-trophy", "THE PAUL BUNYAN TROPHY"],
    '136:137': ["apple-cup", "THE APPLE CUP"],
    '99:134': ["jeweled-shillelagh", "THE JEWELED SHILLELAGH"],
    '72:77': ["land-grant-trophy", "THE LAND GRANT TROPHY"],
    '58:69': ["cy-hawk-trophy", "THE CY-HAWK TROPHY"],
    '119:123': ["fremont-cannon", "THE FREMONT CANNON"],
    '115:117': ["milk-can", "THE MILK CAN"],
    '116:125': ["bronze-boot", "THE BRONZE BOOT"],
    '133:134': ["victory-bell-gold", "THE VICTORY BELL"],
    '34:40': ["victory-bell-silver", "THE VICTORY BELL"],
    '46:109': ["victory-bell-gold", "THE VICTORY BELL"],
    '74:146': ["victory-bell-silver", "THE VICTORY BELL"],
    '43:44': ["commonwealth-cup", "THE COMMONWEALTH CUP"],
    '97:124': ["old-wagon-wheel", "THE OLD WAGON WHEEL"],
    '68:72': ["old-brass-spittoon", "THE OLD BRASS SPITTOON"],
    '69:80': ["heartland-trophy", "THE HEARTLAND TROPHY"],
    '73:77': ["governors-victory-bell", "THE GOVERNOR'S VICTORY BELL"],
    '51:63': ["iron-skillet", "THE IRON SKILLET"],
    '244:245': ["rivalry-trophy", "THE RIVALRY TROPHY"],
    '59:146': ["border-trophy", "THE BORDER TROPHY"],
    '59:60': ["kansas-cup", "THE KANSAS CUP"],
    '64:150': ["lone-star-trophy", "THE LONE STAR TROPHY"],
    '35:141': ["sunshine-trophy", "THE SUNSHINE TROPHY"],
    '69:74': ["corn-bowl", "THE CORN BOWL"],
    '33:148': ["palm-bowl", "THE PALM BOWL"],
    '116:129': ["mountain-trophy", "THE MOUNTAIN TROPHY"],
    '130:136': ["evergreen-trophy", "THE EVERGREEN TROPHY"],
    '63:65': ["ranch-hand-trophy", "THE RANCH HAND TROPHY"],
    '48:89': ["bucket", "THE BUCKET"],
    '86:161': ["trojan-trophy", "THE TROJAN TROPHY"],
    '85:111': ["rivalry-bell", "THE RIVALRY BELL"],
    '54:90': ["rivalry-bell", "THE RIVALRY BELL"],
    '190:210': ["coastal-trophy", "THE COASTAL TROPHY"],
    '450:456': ["rock", "THE ROCK"],
    '115:171': ["state-trophy", "THE STATE TROPHY"],
    '157:268': ["silver-boot", "THE SILVER BOOT"]
  };
  function cup(a, b) { a = Number(a); b = Number(b); var r = CUPS[Math.min(a, b) + ':' + Math.max(a, b)]; return r ? {file: 'rivalry/' + r[0], name: r[1]} : null; }
  var api = root.RL27Cups = {CUPS: CUPS, cup: cup, other: 'rivalry/rivalry-trophy'};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
