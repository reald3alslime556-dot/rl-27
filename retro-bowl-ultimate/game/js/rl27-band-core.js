/*
 * RL 27 marching bands: the songs. Plain code (tests/rl27-band.test.cjs).
 *
 * SONGS holds old fight songs whose tunes were published before 1929 (public
 * domain), melody and chords only, in ABC-style text. The parts around them are
 * our own. A school with no old tune of its own gets a march written here from
 * its team number: the same school always gets the same song.
 *
 * mel: notes, | between bars. L is the length of a plain note in beats.
 * ch: a chord a bar, + splits a bar in two. bar: beats in a bar.
 * The second half use raw: a letter a note (A is the G below middle C, up in half
 * steps), then its length, u to a beat; . is a rest; pk is the pickup in beats.
 */
(function (root) {
  'use strict';
  var SONGS = {
    victors: {t: 'THE VICTORS', y: 1898, key: 'Bb', L: 1, bar: 2, bpm: 138, mel: 'd2|Bc|dB|cd|e2|cd|ec|de|f2|g2|de|Bc|d2|cB|f2-|f2|d2|Bc|dB|cd|e2|cd|ec|de|f2|g2|de|Bc|df|dc|B2-|B2', ch: 'Bb Bb Bb F7 F7 F7 F7 Bb Bb Eb Bb Gm Bb C7 F7 F7 Bb Bb Bb F7 F7 F7 F7 Bb Bb Eb Bb Eb Bb F7 Bb Bb'},
    wisconsin: {t: 'ON, WISCONSIN!', y: 1909, key: 'G', L: 1, bar: 2, bpm: 136, mel: 'd3/2^c/|ed|g3/2f/|ag|bb|bb|b2-|b2|a3/2^g/|ab|=g3/2a/|bg/g/|fe|fg|a2-|a2|d3/2^c/|ed|g3/2f/|ag|ag|a^a|b2-|b2|c\'2|ga|bc\'|d\'e\'|b2|a2|g2-|g2', ch: 'G G G G G G G G D7 D7 G E7 A7 A7 D7 D7 G G G G D7 D7 G G7 C C G E7 G D7 G G'},
    notredame: {t: 'VICTORY MARCH', y: 1908, key: 'F', L: 1, bar: 4, bpm: 268, mel: 'A4|^G2A2|BB2A|B4|BB2B|A2B2|cc2=B|c4|d2f2|e2d2|c2A2|F4|AG2^F|A2G2|^FG3|c4|AA2A|^G2A2|BB2A|B4|BB2B|A2B2|cc2=B|c4|d2f2|e2d2|c2A2|F2G2|Ac2B|A2G2|F4-|F4', ch: 'F F C7 C7 C7 C7 F F7 Bb Bb F Dm G7 G7 C7 C7 F F C7 C7 C7 C7 F F7 Bb Bb F Dm F C7 F F'},
    sooner: {t: 'BOOMER SOONER', y: 1905, key: 'C', up: -2, L: 1, bar: 2, bpm: 136, mel: 'E3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|Gc-|cE3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|c2-|c2', ch: 'C C C C G7 G7 C C C C C C G7 G7 C C'},
    boola: {t: 'BOOLA BOOLA', y: 1901, key: 'C', up: 1, L: 1, bar: 2, bpm: 126, mel: 'E3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|Gc-|cE3/4F/4|Ge-|ed3/4e/4|cG-|GA3/4G/4|GB-|BA3/4G/4|c2-|c2', ch: 'C C C C G7 G7 C C C C C C G7 G7 C C'},
    buckeye: {t: 'BUCKEYE BATTLE CRY', y: 1919, key: 'Ab', L: 1, bar: 2, bpm: 172, mel: 'e/e/=d/_d/|c2|=Bc|A/F/E-|E2|AA3/4A/4|B/AB/|d2-|d2|d2|cd|B/G/E-|E/G/F/_F/|EB|=AB|ce|ee|c2|=Bc|A/F/E-|EE|Ac|BA|d2-|dF/G/|A/GA/|_cB/A/|=c/=Bc/|ed|c2|B2|A2-|A2', ch: 'Ab Ab Ab Ab Ab Fm Bb7 Eb7 Eb7 Eb7 Eb7 Eb7 Eb7 Eb7 Eb7 Ab Eb7 Ab Ab Ab Ab F7 F7 Bbm Bbm Ab Abm Ab Ab F7 Eb7 Ab Ab'},
    oregon: {t: 'MIGHTY OREGON', y: 1916, key: 'Ab', L: 1, bar: 2, bpm: 132, mel: 'A3/2E/|AB|cA-|AA/G/|FA|BA|E2-|Ec/d/|cB|Ec|BA-|AG/A/|BF|c_c|B2-|Bc/B/|A3/2E/|AB|cA-|AA/G/|FG|AB|c2-|cc/c/|e=d|_dc|BF-|FA/B/|c/e/c-|cB|A2-|A2', ch: 'Ab Ab Ab Ab7 Db Db Ab Ab Ab Ab Ab F7 Bb7 Bb7 Eb7 Eb7 Ab Ab Ab Ab7 Db Db C7 C7 Ab F7 Bb7 Db Ab Eb7 Ab Ab'},
    army: {t: 'ON, BRAVE OLD ARMY TEAM', y: 1910, key: 'Eb', L: 1, bar: 4, bpm: 144, mel: 'e2Bc|G2/3F1/3E3|e2ce|f4|e2Bc|G2/3F1/3E2E2/3F1/3|G2/3B1/3e2/3B1/3GF|E4|e2Bc|G2/3F1/3E3|e2ce|f4|e2Bc|G2/3F1/3E2E2/3F1/3|G2/3B1/3e2/3B1/3GF|E4', ch: 'Eb Eb Ab Bb7 Eb Eb Eb+Bb7 Eb Eb Eb Ab Bb7 Eb Eb Eb+Bb7 Eb'},
    navy: {t: 'ANCHORS AWEIGH', y: 1906, key: 'D', L: 0.5, bar: 4, bpm: 152, mel: 'D4F2A2|B3FB4|d4e2A2|d8|B4d2B2|A2B2c2d2|^G2B2e2d2|c2A2G2E2|D4F2A2|B3FB4|d4e2A2|d8|B4d2B2|A2B2c2d2|f3/2A/^GAe3/2A/GA|d8', ch: 'D G D+A7 D G D E7 A7 D G D+A7 D G D D+A7 D'},
    glory: {t: 'GLORY, GLORY', y: 1862, key: 'D', L: 1, bar: 4, bpm: 168, mel: 'A3G|F3/2A/d3/2e/|f4|d4|B3c|d3/2c/d3/2B/|A4|F4|A3G|F3/2A/d3/2e/|f4|d4|e4|d2c2|d4-|d4', ch: 'D D D D G G D D D D F#7 Bm Em A7 D D'},
    wreck: {t: "RAMBLIN' WRECK", y: 1905, key: 'F', L: 1 / 3, bar: 2, bpm: 132, mel: 'C/C/|F2FF2G|A2AA2F|G2FF2G|F3-FzG|A2AA2B|c2cc2c|d2GG2A|G3-Gzc|d2dB2c|df2-fed|c2dc2A|c3-cAG|F2FF2G|A2AA2F|GGGF2E|F3-Fz', ch: 'F F F F F F G7 C7 Bb Bb F F F F C7 F'},
    texas: {t: 'THE EYES OF TEXAS', y: 1903, key: 'D', L: 0.5, bar: 4, bpm: 176, mel: 'd2d3/2A/d3/2A/d3/2e/|f4d4|g2g3/2f/d2e2|f8|d2d3/2A/d3/2A/d3/2e/|f4d2f2|f2e2e2f2|e8|e2e3/2d/e3/2d/f3/2e/|d4A4|g2g3/2f/d2e2|f8|B2B3/2c/d3/2c/d3/2c/|A4d4|f2e2d2c2|d8', ch: 'D D G D D Bm E7 A7 A7 D G F#7 G D A7 D'},
    virginia: {t: 'THE GOOD OLD SONG', y: 1895, key: 'D', L: 0.5, bar: 4, bpm: 144, mel: 'A,2|D3DD2F2|E3DE2F2|D3DF2A2|B6B2|A3FF2D2|E3DE2F2|D3B,B,2A,2|D6B2|A3FF2D2|E3DE2B2|A3FF2A2|B6B2|A3FF2D2|E3DE2F2|D3B,B,2A,2|D6', ch: 'D A7 D G D A7 G+A7 D D A7 D G D A7 G+A7 D'},
    ncstate: {t: 'RED AND WHITE MARCH', y: 1908, key: 'F', L: 1, bar: 4, bpm: 208, mel: 'cA|c2cA|c2cA|c3/2d/2cB|c2AB|cB2G|cB2G|F4-|F2cc|f2f2|c3c|d3/2e/2fd|c4|ff2e|d2ef|e4-|e2c2|f2f2|e3e|d3/2e/2fd|c2AB|cB2G|cB2G|F4-|F2', ch: 'F F F F C7 C7 F F Bb F Bb F Dm G7 C7 C7 Bb F Bb F C7 C7 F F'},
    tiger: {t: 'TIGER RAG', y: 1917, key: 'Bb', L: 0.25, bar: 4, bpm: 208, mel: 'f4f2d2B8|B2d2f2b2a2g2f2d2|f4f2d2B8|d2f2a2b2c\'4b4|f4f2d2B8|B2d2f2_a2f2d2B4|f4_a4f2d2B4|_a4f4d4B4|e2g2b4g2e2g4|b4g2e2g4b4|e2f2g2a2b2c\'2b2g2|b4=e2=g2b4g4|f4f2d2B8|c2e2f2a2c\'2a2f4|b2a2g2f2e2c2A4|B8B8', ch: 'Bb Bb Bb Bb Bb Bb7 Bb7 Bb7 Eb Eb Eb C7 Bb F7 F7 Bb'},
    davy: {t: 'GIVE MY REGARDS TO DAVY', y: 1904, key: 'D', L: 0.25, bar: 2, bpm: 132, mel: 'AB2cd2e2|d4c3A|BBBBc2c2|A8|AB2cd2B2|c2d2ecBA|d2B2c2d2|e8|AB2cd2e2|d4c3A|BBBBc2c2|A8|f^d2Bg2f2|e2^d2e=ded|f3dd2e2|d8', ch: 'D D G D D A7 E7 A7 D D G D B7 E7 D+A7 D'},
    swing: {t: 'THE SWING', y: 1910, key: 'Bb', L: 1, bar: 4, bpm: 216, mel: 'FGA|B2A2|G2A2|G_GF2-|FFGA|B2A2|G2F2|A^GA2|AA^AB|c2B2|A2G2|G_GF2-|FFGA|c2=B2|c2^c2|dz/B/AG|FFGA|B2A2|G2A2|G_GF2-|FFGA|B2A2|B2=B2|=BcG2|zG^FG|c2B2|A2G2|BGF2-|F=EF^F|G2^G2|A2d2|B4-|B4', ch: 'Bb Bb Bb Bb Bb Bb F7 F7 F7 F7 F7 F7 F7 F7 Bb F7 Bb Bb Bb Bb Bb Bb7 Eb Eb Eb Eb Bb G7 C7 F7 Bb Bb'},
    aggie: {t: "AGGIE WAR HYMN", y: 1921, bar: 2, bpm: 132, u: 4, pk: 0, raw: 'P2P4O2P2O2P2Q2.2R4P2M8O2O4O1O1O2K2M2O2P4M4K8P2P4O1O1P2O2P2Q2.2R4P2M8R2R4R2R2M2O2P2R16P2P4O2P2O2P2Q2.2R4P2M8O2O4O2O2O2P2R2T12O4P2P4O2P2O2P2Q2.2R4P2M8O2O4O2O2K2M2O2P1P1P1P1P2.2P1P1P1P1P2.2P2P2P2P2T1T1R1R1P2', ch: 'Bb Bb C7 C7 F7 F7 Bb Bb Bb Bb C7 C7 C7 C7 F7 F7 Bb Bb C7 C7 F7 F7 D7 D7 Bb Bb C7 C7 F7 F7 Bb Eb Bb Bb'},
    bow: {t: "BOW DOWN TO WASHINGTON", y: 1916, bar: 2, bpm: 128, u: 6, pk: 0, raw: 'O12M10K2K4J2J18O12M10K2K4J2J18H4G2H4J2K4M2O4Q2R4M2M4M2M10M2K4J2K4M2O4Q2R4T2V4Q2Q4Q2Q6Q4P2Q4Q2Q12O4M2Q4Q2Q12O4M2L4J2H4J2L4M2O4P2Q6Q18', ch: 'F G7 G7+C C F G7 G7+C C G7 G7 C+G7 C G7 Dm Em+B7 Em G G+D7 G G+D7 D7 D7 G G7'},
    stanford: {t: "COME JOIN THE BAND", y: 1907, bar: 2, bpm: 128, u: 6, pk: 0, raw: 'P12R6U6M16P2R4T2U6T6R6M6N16.8R12T6U6W16U2T4R2P6Q6R6N6M16.8P12R6U6M16P2R4T2U6T6R6M6N18N6R6W6R6Q6P6U6P6O6N4P2T4R2P4R2N4K2I14', ch: 'Eb Eb Eb Eb Eb Eb Bb7 Bb7 Fm Bb7 Bb7 Bb7 Bb7 Bb7 Eb Bb7 Eb Eb Eb Eb Eb Eb Bb7 Bb7 Ab Ab+Abm Eb Eb Bb7 Bb7 Ab Ab'},
    syracuse: {t: "DOWN, DOWN THE FIELD", y: 1914, bar: 4, bpm: 216, u: 4, pk: 0, raw: 'P8R4P4O8P4O4M8M8M4K4M4O4P8R4P4O8P4O4M20.12P8O4M4I8K4M4P16O16M4L4M4O4P4O4P4Q4R4.4O4.4M4.4K4', ch: 'Bb Bb Gm+Eb Bb+F7 Bb D7 Eb+G7 Cm F7 F7 C7 F7 Cm C7 F7 F7'},
    cal: {t: "FIGHT FOR CALIFORNIA", y: 1909, bar: 2, bpm: 128, u: 6, pk: 1, raw: 'T6T10T2T6S6T18T6T10T2S6T6T18T6S10S2S6S6T10T2T6T6T6T6T6T6S6S6S6S6T10T2T6S6T18T6T10T2Q6T6T18T6T6.4T2T6T6T6T6T4T2T4T2T4T2T4T2T6T6T4Y2W4V2T6', ch: 'D E7+A7 D Bm+D G A7+G D D A7 A7 D D E7 E7 A7 A7 D Em+A7 D D G G D D G E7 D Gm D E7+A7 D D'},
    pennstate: {t: "FIGHT ON, STATE", y: 1915, bar: 4, bpm: 224, u: 4, pk: 0, raw: 'I4.4J4K12.8I4.4J4K12.8I4.4J4K8.4L8M8.24K4.4L4M8.2M6L4K4.4L4M8.8I4R8M4P8K4N8M4.4L4K8J4I8I4.4J4K12.8I4.4J4K12.8N8.8P8N8K8.20K4N4M4N4M4N4M4N4P4R4Q4R4Q4R4R4S4R4K8.8M8.8N8P8R8U8K8.8M8.4I4N20', ch: 'Ab Fm+Ab Ab Fm+Ab Ab Fm+F7 Eb7 Eb7 Bbm+Eb7 Eb7 Bbm+Eb7 Eb7 Ab Fm Eb7 Bbm+Eb7 Ab Fm+Ab Ab Fm+Ab Ab7 C7+Ab7 Db Bb7 Fm Fm Ab Ab7+F7 Bb7 Eb7 Fm+Eb7 Ab Bb7 Eb7 Ab Ab'},
    forboston: {t: "FOR BOSTON", y: 1885, bar: 4, bpm: 160, u: 4, pk: 1, raw: 'K4P8K4K4T8P4K4M4R4P4O4P8.4K4R8T4R4P8O4O4R4P4O4M4K8.4K4R2Q2R2Q2R4T2R2P4K4K4K2K2R2Q2R2Q2R4T2R2P4K4K4K4M8P4U4T8P4P2P2T4R4P4O4P8', ch: 'Bb Bb Cm+F7 Bb F7 C7+F7 C7 F7 F7 Bb F7 Bb Eb Bb F7 Bb'},
    northwestern: {t: "GO U NORTHWESTERN", y: 1912, bar: 4, bpm: 224, u: 4, pk: 0, raw: 'H16I8J8K16T16R8P8M8P8K32M12O4P8M8K4T12O8P8R8M8T8S8R4.4R4.4R4.4R4.4H16I8J8K16T16R8P8M8P8T32R4P8M4P8M8K4T12U8T8R4M4L4M4T8R8P20', ch: 'Bb F7 Bb Bb7 Eb Eb Bb Bb Eb Eb Bb D7+Gm C7 C7 F7 Cm+F7 Bb F7 Bb Bb7 Eb Eb D7 D7 Eb Eb Bb Eb+G7 C7 F7 Bb Bb'},
    purdue: {t: "HAIL PURDUE", y: 1913, bar: 2, bpm: 126, u: 4, pk: 0, raw: 'I8K4M4N6P2R4R4S4S2S2N4P2Q2R16R8R4P4N6P2R4R4P4K2M2N4M2K2P16I6I2K4M4N6P2R4R2R2S4S4N4P4R16K6M2N4K4I4N4R4I4K6R2P6N2N16', ch: 'Ab Eb7 Ab Ab Db Db+Dbm Ab Ab C7 C7 Fm Ab Bb7 Bb7 Eb7 Eb7 Ab Eb7 Ab Ab Db Db C7 C7 Db Db Ab F7 Bb7 Eb7 Ab Ab'},
    pitt: {t: "HAIL TO PITT", y: 1910, bar: 2, bpm: 128, u: 6, pk: 1, raw: 'U4T2R6P4M2K6I4K2M4P2P12U4T2R6P4M2K6I4J2K4N2N6N10M2N4M2N4M2N4M2N2M2N2P4O2P4O2P4O2P2P2M2K4M2O4P2R4T2U4R2T4P2R4O2P6U4R2U6T4M2K4K2I4K2M4P2P10P2O4P2S6R6M2N2P2N4M2K4N2M4N2K10M2N4M2N4M2N2N2M2N4O2P4O2P4O2P4O2P4M2K6M4N2M6K6I18', ch: 'Eb Eb Eb+Bb7 Eb+F7 Eb Eb Fm Fm Bb7 Bb7 Gm Gm Bb F7 Bb7+F7 Bb7 Eb Eb Eb+Bb7 Eb C7 C7 Fm+C7 Fm Bb7 Bb7 Eb Eb Fm+C7 Eb+Bb7 Eb Eb'},
    westvirginia: {t: "HAIL, WEST VIRGINIA", y: 1915, bar: 4, bpm: 152, u: 4, pk: 1.5, raw: 'J2I2J2M4M6J2I2J2O4O6M2O2Q2T4R4M4L4K10H2G2H2K4K6H2G2H2O4O6M2O2Q2V4T4Q4O4M10M2L2K2J4J6J2K2L2M4M6M2O2Q2T4R4M4N4O10O2N2O2T4S4T4U4V4R4Q4O4M3M1L2M2V4T4R10', ch: 'C C C G7 G7 Dm D7 G7 C C C F F C+D7 G7 C'},
    illinois: {t: "ILLINOIS LOYALTY", y: 1907, bar: 4, bpm: 232, u: 4, pk: 2, raw: 'O8O4Q8O4L8J6H2L24O6O2O4Q8O4L8J6H2M24Q8Q4S8Q4J8L6M2O4Q8O4L8L6K2J4N8O4Q8R6R2S8S4.4S4.4O8O4Q8O4L8J6H2L24O8O4Q8O4L8J6H2Q24Q8J4J8L4M6O2Q4S4L4L8M4O6Q2S4T4V4Q8T4T8S6O2T20', ch: 'D D D Bm+A7 D D G+A7 Em+B7 A7 A7 D D+Bm E7 E7 A7 A7 D D D Bm+A7 D D G B7+Em Em A7 D D E7 D+A7 D D'},
    jayhawk: {t: "I'M A JAYHAWK", y: 1920, bar: 2, bpm: 136, u: 4, pk: 1.5, raw: 'E2F2G2H8Q8O4M4J2H2M2O2Q2M6J2L6M10E2F2G2H8Q8O4M4J2H2L2M2O4Q4L2J6O16M2O2Q2M2O2Q2M2O2Q2M2O2Q2M8M2O2Q2M2O2Q2M2O2Q2M2J2H4E2F2G2H8Q8O4M4J2H2M2O2Q4M4Q2P2Q4M10', ch: 'G G C G G D7 G G G G C G D7 A7 D7 D7 G G G G Em A7 G G G G C G G D7 G G'},
    indiana: {t: "INDIANA, OUR INDIANA", y: 1912, bar: 2, bpm: 136, u: 4, pk: 1, raw: 'F2G2H4K6H2K2H2H4J8F2G2H4J6F2J2P2O12F2G2H4K6H2K2H2H4J8J2K2M4O6M2K2H2F12F2G2H4K6H2K2H2H4J8F2G2H4J6F2J2P2O12N2O2T4R6P2O2T2O4M8G2H2K2J4H2J4M4K12', ch: 'F F C7 C7 C7 C7 F F F F C7 C7 G7 G7 C7 C7 F F C7 C7 C7 C7 A7 A7 D7 D7 G7 G7 C7 C7 F F'},
    michiganstate: {t: "MSU FIGHT SONG", y: 1919, bar: 2, bpm: 136, u: 4, pk: 1, raw: 'T2S2T4K4M4O4P4T8T2S2T4K4M4O4P8.4P4T2T4S2T4R4P4M8T2S2R4M4O4P4R8.4T2S2T4K4M4O4P4T8R2P2M2M4O2P4R4T16T2S4T2U4T4T8R8T8S8R16', ch: 'Bb Eb Bb Bb Bb Eb Bb Bb Gm D7 Gm Gm C7 C7 F7 F7 Bb Eb Bb Bb Eb Eb D7 D7 G7 G7 C7 C7 C7 C7 F7 F7'},
    minnesota: {t: "MINNESOTA ROUSER", y: 1909, bar: 2, bpm: 116, u: 4, pk: 0, raw: 'Q4Q4Q4Q4Q2M4Q2T8O4O4O4O4O2T4R2Q3O1T2R2Q4Q4Q4Q4Q2M4Q2T8T2T2R2R2R2R2Q4V4T4R4Q4T2Q4M2O6T2M16', ch: 'G Em G G D7 B7 D7 D7 G Em G G C Am C Am G D7 G G'},
    wakeforest: {t: "O HERE'S TO WAKE FOREST", y: 1904, bar: 2, bpm: 126, u: 4, pk: 1, raw: 'I4N4R3P1P2N4M2K4K3K1K2P4S2S2R2N2R2R2P2N2M2N12I4N4R3P1P2N4M2K4K3K1K2P4S2S2R2N2R2R2P2N2M2N16P8R6R2S4N4R8N4N2N2N2N2M2N2P12I4N4R3P1P2N4M2K4K3K1K2P4S2S2R2N2R2R2P2N2M2N12', ch: 'Ab Ab Db Bbm Ab Eb7 Ab Ab Ab Ab Db Bbm Ab Eb7 Ab Ab Eb7 Ab Db Ab Fm Bb7 Eb7 Eb7 Ab Ab Db Bbm Ab Eb7 Ab Ab'},
    oniowa: {t: "ON IOWA", y: 1919, bar: 2, bpm: 128, u: 6, pk: 0, raw: 'R12Q6O6M4O2Q4O2M12R12Q6O6M4O2Q4O2M12J4O2O4Q2R4Q2O4J2J4O2O4Q2R12Q4O2N4O2Q4O2Q4R2T24R12Q6O6M4O2Q4O2M10M2J4J2J4J2O4O2Q4R2Q24O4N2O4Q2R4Q2R6M4O2M4J2M6L4M2O4N2O4P2Q4P2Q4M2R16', ch: 'C Em+F G7 G7 C Em+F G7 G7 Am Am Am Am D7 D7 G7 D7+G7 C Em+F G7 G7 Am Am+F E7 E7 Am Am C7 A7 Dm G7 C C'},
    nebraska: {t: "DEAR OLD NEBRASKA U", y: 1924, bar: 4, bpm: 224, u: 4, pk: 0, raw: 'N4P8N4M4N8M4K16I16N4N8N4M8N8P24I4I4M4M8M4M4K8I4N4N8N4N4P8R4P4K8K4K4M8N4P32N4P8N4M4N8M4K16I16N12N4P8R8K28K4M4M8M4M4K8I4N4N8N4N4P8R4P4K8N4M8I8N20', ch: 'Ab Ab Bb7 Ab Ab Ab Eb7 Eb7 Eb7 Eb7 Ab Ab Bb7 Bb7 Eb7 Eb7 Ab Ab Bb7 Ab Ab Ab7 Db+F7 Bbm Eb7 Eb7 Ab Ab Bb7 Eb7 Ab Ab'},
    washingtonstate: {t: "WSU FIGHT SONG", y: 1919, bar: 2, bpm: 132, u: 4, pk: 0, raw: 'Q4Q4Q4Q4Q2P4Q2T8R4Q4P2Q6M16J4M4T4R4R2Q4P2Q8Q2O4M2J2L2M2N2Q2O4L2J4H4Q4Q4Q4Q4Q2L4M2H8J2I4J2L2M2O2P2Q12H4M4M4O4P4Q2P4Q2T4Q4M8O8M16', ch: 'G Em G G D7 D7 G G7 C C G G A7 A7 D7 D7 G Em G G C C B7 G7 G7 C G E7 A7 D7 G G'},
    kstate: {t: "WILDCAT VICTORY", y: 1927, bar: 4, bpm: 224, u: 4, pk: 0, raw: 'T4.8K4M8K8M8R16R8R12K4M8K8P32P12P4O8M8K8T8T8T8R12R4R8R8R32T12K4M8K8M8R24R8Q8R8S8T32R12P4O8M8K8T8U8T8M8M8O8K8P20', ch: 'Bb Gm+Bb C7 C7 F7 F7 Bb C7+D7 Eb C7 Bb Bb C7 C7 F7 F7 Bb Gm+Bb C7 C7 F7 F7 D7 D7 Cm C7 Bb G7 C7 F7 Bb Bb'},
    alabama: {t: "YEA ALABAMA", y: 1926, bar: 4, bpm: 232, u: 4, pk: 0, raw: 'R8N7I1K4I16N8K4N16M4M4K4I4M4M4K4I4.4I8F4I16L8K7F1I4K16G8I4K16D4F4H4D4F4H4F4D4M12M2K2I4K4M4I4R8N7I1K4I16N8K4N12K4M4M4K4I4M4M4N4P4R4R4R4Q4P16K4O8K4R8K4S4S16R8.4H4K4K8M4N4N8P4R16P16R8N7I1K4I16N8K4N12K4M4M4K4I4M8N4P4N20', ch: 'Ab Ab Bb7 Bb7 Eb7 Eb7+F7 Ab Ab Fm F7 Bbm Db Bb7 Bb7 Eb7 Eb7 Ab Ab Bb7 Bb7 Eb7 Eb7 Cm C7 F7 F7+Db Db F7 Bb7 Bb7 Eb7 Eb7 Ab Ab Bb7 Bb7 Eb7 Eb7 Ab Ab'},
    baylor: {t: "THAT GOOD OLD BAYLOR LINE", y: 1902, bar: 3, bpm: 176, u: 4, pk: 1, raw: 'K4H8K4P8R4T20R4P8R4P4M4P4K20K4H8K4P8R4T8R4P8P4R8T4R8T4R20K4H8K4P8R4T8R4P8P4P8R4P4M4P4K20K4H8K4P8R4T8R4P8K4M4P8P8R4P16', ch: 'Bb Gm Bb D7 Eb C7 Bb F7 Bb Gm Bb Gm C7 C7 F7 F7 Bb Gm Bb Gm Eb C7 Bb F7 Bb Gm D7 Gm C7 F7 Bb Bb'},
    utahman: {t: "UTAH MAN", y: 1885, bar: 2, bpm: 120, u: 6, pk: 1 / 3, raw: 'K2K4K2K2K2K2K4K2H4K2M4M2M4M2M6.4M2O4O2O4O2O4O2O2M2O2M4K2K4M2K6.4K2K4K2K4K2K4K2H4K2M4M2M4M2M6.4M2O4O2O4O2O4O2O4M1M1K2K2K2M4O2P6', ch: 'Bb Bb Eb Eb F7 F7 Bb Bb Bb Bb Eb Eb F7 F7 F7+F7 Bb'},
    mizzou: {t: "EVERY TRUE SON", y: 1912, bar: 2, bpm: 132, u: 4, pk: 1, raw: 'H2I2K4K6K2M2O2P4T8T2R2P4M8P4K8.4P2H2K4K6K2M2O2P4T8P2Q2R4M4O4P4R8.8K4K8M2O2P4T8.4U4M4P4R4T8.4P2R2T4T4T2P2R2P2M8K4P4T4P8R4P8.4', ch: 'Bb Bb Bb Bb Eb Eb Bb Bb Bb Bb Bb G7 C7 F7 F7 F7 Bb Bb Bb Bb Eb C7 D7 D7 Bb Bb Eb F7 Bb C7+F7 Bb Bb'},
    usc: {t: "FIGHT ON", y: 1922, bar: 4, bpm: 152, u: 4, pk: 1, raw: 'R4R11O1P3M1O11U1T3S1R11O1P3J1K12R4R11O1P3M1O11U1T3S1R11O1P3J1K3H1K3O1R4U4U11R1S3P1R11X1W3V1U11R1S3M1N12U4U11R1S3P1R11X1W3V1U11R1S3M1N3K1N3R1U4', ch: 'F F+Dm F+C7 F F F+Dm F+C7 F Ab Ab+Fm Ab+Eb7 Ab Ab Ab+Fm Ab+Eb7 Ab'},
    kentucky: {t: "ON, ON, U OF K", y: 1922, bar: 4, bpm: 264, u: 4, pk: 0, raw: 'P16R16M4N4P16M4N4P8M4N4P8R8T32N12M4K8P8M4K4I16I4J4K8O8T8R8P4.4P8R8T8U16P8R8M4N4P16M4N4P8M4K4I8P4Q4R20.4R4T4U4.4R4T4U4.4R4T4U4T8R4P8M4M4N4R8N4M8T8U32', ch: 'Eb Cm Eb Eb Eb Eb+C7 Bb7 Bb7 Bb7 Bb7 Eb Eb F7 F7 Bb7 Bb7 Eb Eb+C7 Eb Eb Eb Eb Ab Ab Ab F7 Eb C7 F7 Bb7 Eb Eb'},
    peruna: {t: "PERUNA", y: 1899, bar: 4, bpm: 264, u: 4, pk: 2, raw: 'H4J4M4M4M4M4J4H4E4H4M24M4O4Q4Q4Q4Q4T4Q4O4M4O24T4R4Q4Q4Q4Q4O4M4M4M4J4J4J4J4O4M4L4J4H4H4H4H4Q4O4M4L4M24', ch: 'G G G G G G D7 D7 G G7 C C D7 D7 G G'}
  };
  // Whose song is whose. Everybody else gets a march of their own.
  var SCHOOL = {71: 'victors', 80: 'wisconsin', 99: 'notredame', 61: 'sooner', 206: 'boola', 76: 'buckeye', 130: 'oregon', 96: 'army', 50: 'navy', 142: 'glory', 140: 'glory', 129: 'glory', 36: 'wreck', 64: 'texas', 43: 'virginia', 39: 'ncstate', 33: 'tiger', 144: 'tiger', 201: 'davy', 150: 'aggie', 136: 'bow', 132: 'stanford', 42: 'syracuse', 128: 'cal', 77: 'pennstate', 32: 'forboston', 75: 'northwestern', 78: 'purdue', 41: 'pitt', 66: 'westvirginia', 67: 'illinois', 59: 'jayhawk', 68: 'indiana', 72: 'michiganstate', 73: 'minnesota', 45: 'wakeforest', 69: 'oniowa', 74: 'nebraska', 137: 'washingtonstate', 60: 'kstate', 138: 'alabama', 57: 'baylor', 135: 'utahman', 146: 'mizzou', 134: 'usc', 143: 'kentucky', 51: 'peruna'};
  // High schools borrow the famous ones, as they do in life.
  var BORROW = ['wisconsin', 'victors', 'notredame', 'swing', 'navy', 'army', 'sooner'];

  // ---- Reading ------------------------------------------------------------------------------------
  var STEP = {C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11}, KEYS = {C: '', G: 'F#', D: 'F#C#', A: 'F#C#G#', F: 'Bb', Bb: 'BbEb', Eb: 'BbEbAb', Ab: 'BbEbAbDb', Db: 'BbEbAbDbGb'};
  function sign(key) { var o = {}; (KEYS[key].match(/../g) || []).forEach(function (q) { o[q[0]] = q[1] === '#' ? 1 : -1; }); return o; }
  function read(s) { // {notes: [[at, long, pitch]], beats, pick, bars: beats in each bar}
    var ks = sign(s.key), acc = {}, at = 0, notes = [], bars = [], here = 0, tie = null, re = /\||([_^=]?)([A-Ga-gz])([,']*)(\d*)(\/?)(\d*)(-?)/g, m, up = s.up || 0;
    function close() { bars.push(here); here = 0; acc = {}; }
    while ((m = re.exec(s.mel))) {
      if (m[0] === '|') { close(); continue; }
      var long = (m[4] ? Number(m[4]) : 1) / (m[5] ? (m[6] ? Number(m[6]) : 2) : 1) * s.L, low = m[2].toUpperCase(), p = null;
      if (m[2] !== 'z') { var k = m[2] + m[3]; if (m[1]) acc[k] = m[1] === '^' ? 1 : m[1] === '_' ? -1 : 0; p = 60 + STEP[low] + (m[2] !== low ? 12 : 0) + (m[3].match(/'/g) || []).length * 12 - (m[3].match(/,/g) || []).length * 12 + (acc[k] != null ? acc[k] : ks[low] || 0) + up; }
      if (p != null) { if (tie && tie[2] === p) tie[1] += long; else { notes.push([at, long, p]); } tie = m[7] ? notes[notes.length - 1] : null; }
      at += long; here += long;
    }
    close(); var pick = bars[0] < s.bar - 1e-6 ? bars.shift() : 0; return {notes: notes, beats: at, pick: pick, bars: bars, last: here};
  }
  function letters(s) { // the raw kind
    var at = 0, notes = [], re = /([A-Z.])(\d+)/g, m, bars = s.ch.split(' ').length; while ((m = re.exec(s.raw))) { var long = Number(m[2]) / s.u; if (m[1] !== '.') notes.push([at, long, m[1].charCodeAt(0) - 10]); at += long; } // A is 55
    return {notes: notes, beats: bars * s.bar, pick: s.pk, bars: [], last: 0, sung: at};
  }
  function chord(name, up) { var m = /^([A-G])([#b]?)(m?)(7?)/.exec(name), r = (STEP[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (up || 0) + 24) % 12, t = [r, r + (m[3] ? 3 : 4), r + 7]; if (m[4]) t.push(r + 10); return t.map(function (n) { return n % 12; }); }

  // ---- Writing: a sixteen bar march from a number -----------------------------------------------
  function dice(seed) { var a = (seed * 2654435761) >>> 0 || 1; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  var ROADS = [[1, 1, 5, 5, 5, 5, 1, 1, 1, 1, 4, 4, 1, 2, 5, 1], [1, 1, 4, 1, 1, 6, 2, 5, 1, 1, 4, 4, 1, 6, 5, 1], [1, 5, 1, 1, 4, 1, 2, 5, 1, 5, 1, 1, 4, 1, 5, 1], [1, 1, 1, 5, 5, 5, 5, 1, 1, 1, 7, 4, 4, 1, 5, 1]];
  var CELLS = [[2, 1, 1], [1.5, 0.5, 1, 1], [1, 1, 2], [1, 1, 1, 1], [1.5, 0.5, 1.5, 0.5], [2, 2], [1, 2, 1], [3, 1]], HOME = ['Bb', 'Eb', 'Ab', 'F', 'C', 'G'], FIRST = ['FIGHT ON', 'MARCH ON', 'STAND UP AND CHEER,', 'ONWARD', 'RAISE THE COLORS,', 'VICTORY FOR', 'HAIL TO', 'HERE COME THE'];
  function compose(seed) {
    var r = dice(seed * 7 + 11), key = HOME[Math.floor(r() * HOME.length)], tonic = STEP[key[0]] + (key[1] === 'b' ? -1 : 0), road = ROADS[Math.floor(r() * ROADS.length)], scale = [0, 2, 4, 5, 7, 9, 11], CH = {1: [0, 4, 7], 2: [2, 6, 9, 12], 4: [5, 9, 12], 5: [7, 11, 14, 17], 6: [9, 13, 16], 7: [0, 4, 7, 10]};
    var a = CELLS[Math.floor(r() * 5)], b = CELLS[1 + Math.floor(r() * 6)], c = CELLS[Math.floor(r() * CELLS.length)], base = 60 + tonic + (tonic > 7 ? -12 : 0), notes = [], at = 0, now = [4, 7, 12][Math.floor(r() * 3)], drift = r() < 0.5 ? 1 : -1, first = [];
    function tone(ch, near) { var best = 0, d = 99; CH[ch].forEach(function (t) { for (var o = -12; o <= 12; o += 12) { var v = t + o, e = Math.abs(v - near); if (v >= -1 && v <= 17 && e < d) { d = e; best = v; } } }); return best; }
    function walk(from, way) { var v = from + way, n = 0; while (scale.indexOf(((v % 12) + 12) % 12) < 0 && n++ < 3) v += way; return Math.max(-1, Math.min(17, v)); }
    for (var i = 0; i < 16; i++) {
      var ch = road[i], end = i === 7 || i === 15, again = i >= 8 && i < 12, cell = end ? [4] : i % 4 === 3 ? [2, 2] : i % 2 ? b : i >= 12 ? c : a, bar = [];
      if (again && road[i] === road[i - 8]) bar = first[i - 8].map(function (n) { return n.slice(); });
      else { var t = 0; cell.forEach(function (long, k) {
        if (k === 0 || long >= 2) { if (Math.abs(now) > 14 || now < 1) drift = now < 1 ? 1 : -1; now = tone(ch, now + (k ? 0 : drift * Math.floor(1 + r() * 4))); } else now = r() < 0.72 ? walk(now, r() < 0.7 ? drift : -drift) : tone(ch, now + drift * 4);
        if (i === 15) now = tone(1, 12) % 12 === 0 ? 12 : 12; if (i === 14 && k === cell.length - 1) now = 11; if (r() < 0.22) drift = -drift; bar.push([t, long, now]); t += long; }); }
      first[i] = bar; if (again) now = bar[bar.length - 1][2]; bar.forEach(function (n) { notes.push([at + n[0], n[1], base + n[2]]); }); at += 4;
    }
    // Two of the same note in a row stay separate, but never more than three.
    for (i = 3; i < notes.length; i++) if (notes[i][2] === notes[i - 1][2] && notes[i][2] === notes[i - 2][2] && notes[i][2] === notes[i - 3][2]) notes[i][2] += 12 <= 0 ? 0 : -(notes[i][2] - (base + tone(road[Math.floor(notes[i][0] / 4)], notes[i][2] - base - 5)));
    return {t: '', own: true, bar: 4, bpm: 184 + Math.floor(r() * 9) * 6, notes: notes, beats: 64, pick: 0, chords: road.map(function (q) { return [CH[q].map(function (v) { return (v + tonic + 24) % 12; })]; }), opener: FIRST[Math.floor(r() * FIRST.length)]};
  }
  function score(id) { // ready to play. A tune too high or low for the horns moves as a whole, chords and all
    var s = written(id), p = s.notes.map(function (n) { return n[2]; }), hi = Math.max.apply(null, p), lo = Math.min.apply(null, p), by = hi > 82 ? 82 - hi : lo < 58 ? 58 - lo : 0; if (!by) return s;
    s.notes.forEach(function (n) { n[2] += by; }); s.chords = s.chords.map(function (c) { return c.map(function (q) { return q.map(function (v) { return (v + by + 24) % 12; }); }); }); return s;
  }
  function written(id) {
    var s = SONGS[id]; if (!s) return compose(Number(String(id).replace(/\D/g, '')) || 1); var o = s.raw ? letters(s) : read(s);
    return {t: s.t, y: s.y, bar: s.bar, bpm: s.bpm, notes: o.notes, beats: o.beats, pick: o.pick, bars: o.bars, chords: s.ch.split(' ').map(function (c) { return c.split('+').map(function (q) { return chord(q, s.up); }); }), triple: s.u === 6 || s.L < 0.4 && Math.abs(s.L - 1 / 3) < 0.01};
  }
  function pick(uid) { uid = Number(uid) || 0; if (SCHOOL[uid]) return SCHOOL[uid]; if (uid >= 1000000) { var r = dice(uid)(); if (r < 0.45) return BORROW[Math.floor(r / 0.45 * BORROW.length)]; } return 'own' + uid; }
  function title(uid, name) { var id = pick(uid), s = SONGS[id]; if (s) return s.t; var o = compose(Number(id.slice(3)) || 1).opener; return (/,$/.test(o) || !/THE$/.test(o) ? o + ' ' + String(name || 'TEAM').toUpperCase() : 'FIGHT ON ' + String(name || 'TEAM').toUpperCase()); }
  var api = {SONGS: SONGS, SCHOOL: SCHOOL, BORROW: BORROW, read: read, letters: letters, chord: chord, compose: compose, score: score, pick: pick, title: title};
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.RL27BandCore = api;
})(typeof window !== 'undefined' ? window : globalThis);
