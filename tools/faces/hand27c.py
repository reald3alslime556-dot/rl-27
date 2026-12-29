"""The rest of the NFL stars, each written down from his own headshot.
One line a man: name | head width | skin | haircut | hair dark/light | eyes | nose | brows + weight | mouth | lips | mustache | beard | extras"""
from hand27 import half
from hand27b import loc, tidy, W, G
CUT = { # first row, then half rows for a head 7 wide
 'buzz': (4, ['kkkk', 'kkkkkk', 'kkkkkkk', '....kkk', '......kk', '......kk', '.......k', '.......k']),
 'low': (3, ['kkkk', 'kkkkkk', 'kkkkkkk', 'kkkkkkkk', '....kkkk', '......kk', '.......k', '.......k', '.......k']),
 'top': (2, ['kkkk', 'kkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '.....kkk', '......kk', '......kk', '.......k', '.......k']),
 'curl': (2, ['kkk.k', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', '....kkkkk', '......kkk', '.......kk', '.......kk', '.......kk', '.......k']),
 'bush': (1, ['kkkk.k', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkk', '....kkkkkkk', '......kkkkk', '.......kkkkk', '.......kkkk', '.......kkkk', '........kk', '........k']),
 'afro': (0, ['kkkkkk', 'kkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkk', '...kkkkkkkkkk', '......kkkkkk', '.......kkkkkk', '.......kkkkk', '.......kkkkkk', '........kkkk', '........kkkk', '........kkkk', '........kkk', '.........k']),
 'crop': (2, ['kkkkk', 'kkkkkkk', 'kkkKkkkk', 'kKkkKkkk', 'KkkKkkkk', '.....kkk', '......kk', '......kk', '.......k', '.......k', '.......k']),
 'swept': (1, ['kkk', 'kkkkkk', 'kkKkkkkk', 'KkkKkkkkk', 'kkKkkkkkk', 'k..kkkkkk', '.....kkkk', '......kkk', '.......kk', '.......kk', '.......k']),
 'mop': (2, ['kkkkk', 'kkkkkkkk', 'kKkkKkkkk', 'KkkKkkkkk', 'kkKkkKkkkk', 'kKkkKkkkkk', 'k.kK.kkkkk', '..k...kkkk', '.......kkk', '.......kkk', '........kk', '........k']),
 'thin': (4, ['kkk', 'kkkkk', 'k.kkkk', '....kkk', '.....kk', '......kk', '.......k', '.......k', '.......k']),
 'corn': (3, ['Kkk.kk', 'kkKkkKk', 'KkkKkkK', 'kkKkkKkk', '....kkKk', '......kk', '.......k', '.......k', '.......k']),
 'cap': (3, ['kkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '....kkkk', '......kk', '.......k', '.......k']),
}
B, D, DB, BR, LB = '0f0c0b/2d2522', '17110f/352a24', '2a1b12/4a3322', '432b1a/6d4a2c', '6b4a2a/9a7040'
BL = 'a5762f/dcb25e'
T = """Trent Williams|8|a5683f|top|@B|almond|broad|line 3|grin|2|full|big|ear=W,chain='d8dce2',neck=1
Penei Sewell|8|d0966a|low|@B|almond|broad|line 3||2|full|goatee|edge=1
Quinn Meinerz|8|eabf9f|buzz|@DB|slim|mid|line 2|smirk|1|full|full|bc='a',browc='3b281b'
Creed Humphrey|8|ecc0a4|crop|@DB|almond|mid|line 2||1|full|full|bc='a',iris='7a9478',turtle='f4f4f6',browc='3a261a',blush=1
Tristan Wirfs|8|dba47c|mop|@B|almond|mid|line 3||2|thin|full|ear=W
Jeffery Simmons|8|8f5c3c|low|@B|round|broad|curve 2|big|2|full|big|
Josh Hines-Allen|8|7b4a2f|top|@B|almond|broad|line 2|big|2|thin|full|
Vita Vea|7|bd8157|top|@B|squint|broad|line 3|big|2|thin|goatee|edge=1
Trent McDuffie|7|c08355|curl|@B|squint|broad|curve 2|big|2|split|goat|neck=1
Denzel Ward|7|9a6744|bush|@B|almond|broad|curve 2|grin|2|thin|full|ear=W
Jessie Bates|7|c98c60|thin|@B|almond|mid|line 2|grin|1|full||
Antoine Winfield|7|cb946a|bush|@B|squint|mid|curve 3|big|2|split|short|
Xavier McKinney|7|a2683f|locs|@B|hood|broad|line 2||2|full|goatee|ears=0,neck=1
Chuba Hubbard|7|bd8056|curl|@B|round|mid|line 3||2|split|chin|turtle='17171b'
Isaiah Likely|7|bd7c4e|afro|@B|round|broad|line 2|big|2|thin|goatee|edge=1
Tucker Kraft|7|e8b896|top|@DB|almond|mid|line 3|grin|1|full|full|bc='a',iris='7a93a0',browc='3b281b'
Tyler Warren|7|eabd9d|warren|7a5529/c08f48|almond|mid|line 1||1||stub|iris='7a9ab8',browc='8a6236',ears=0
Colston Loveland|7|ddab88|swept|@DB|slim|mid|line 3||1|split||iris='77805a',browc='2a1b12'
Quenton Nelson|8|e4b594|flow|@DB|almond|mid|line 2||1|full|full|bc='d',chain='c9a13c',browc='2a1b12'
Joe Thuney|8|eec2a6|crop|@BR|almond|mid|line 1|grin|1|full|full|bc='a',iris='7f98a4',browc='8a5a36'
Garett Bolles|7|e0ad8b|thin|@LB|slim|mid|line 1||1|||iris='7d8468',browc='8a6540'
Chris Lindstrom|8|d9a07c|crop|@BR|squint|mid|line 2|big|1|||browc='4a3020'
Kolton Miller|8|e6b290|crop|@BR|almond|mid|line 2|grin|1|full|full|bc='a',iris='6f98a0',browc='6b4527'
Darnell Wright|8|c48a62|top|@B|almond|broad|line 3||2|full|big|ear=W
Andrew Thomas|8|8a5638|low|@B|squint|broad|curve 1|big|2|thin|big|
Sam Cosmi|8|e8b999|flow|@D|almond|mid|line 2||1|full|big|browc='2a1d16'
Jordan Mailata|8|c08257|curl|@B|squint|broad|line 3|big|1|full|full|
Kevin Dotson|8|5a3a2a|low|@B|squint|broad|curve 1|big|2|split|big|
Laremy Tunsil|8|8a583c|bald|@B|hood|broad|short 1|grin|2||stub|ear=W,neck=1
Quinnen Williams|7|754630|low|@B|squint|broad|curve 2|big|2|split|stub|
Nik Bonitto|7|b1744a|bonitto|@B|round|broad|curve 2|big|2|thin|goatee|ears=0,edge=1
Dexter Lawrence|8|a26a45|bald|@B|squint|broad|curve 1|grin|2|thin|goatee|ear=G
Brian Burns|7|7c4a2f|curl|@B|round|mid|curve 2|big|2|thin|full|ear=W
Danielle Hunter|7|94603f|low|@B|almond|broad|line 2|smirk|2|thin|short|
Greg Rousseau|7|a76e4b|rousseau|@B|almond|broad|line 2||2|full|goatee|
George Karlaftis|7|e6b392|crop|@D|squint|mid|line 3|grin|1||stub|turtle='f4f4f6',browc='2a1d16'
Dallas Turner|7|8b5638|top|@B|round|mid|curve 3|grin|2|thin|short|
Zack Baun|7|c98c62|bald|@B|almond|mid|line 3|big|1|full|goatee|
Demario Davis|8|7b4c36|davis|@B|squint|broad|line 1|grin|2|full|big|ears=0
Jordyn Brooks|7|a56c45|top|@B|almond|mid|line 2||2|thin|full|ear=W
Devin Lloyd|7|6a4231|lloyd|@B|almond|broad|line 2|grin|2|thin|short|
Foyesade Oluokun|7|6b422d|low|@B|squint|broad|curve 1|big|2|split|chin|edge=1
Blake Cashman|7|e0a987|low|@DB|squint|mid|line 3|big|1|thin|short|browc='2a1b12'
Carson Schwesinger|7|eebf9c|schwes|a06f30/e0b45e|squint|mid|line 1|big|1|||iris='6f98b0',browc='a07a4c',blush=1
Devon Witherspoon|7|935c3c|curl|@B|slim|broad|line 2||2|thin|full|
Quinyon Mitchell|8|84533a|low|@B|squint|broad|arch 2|big|2|split|chin|
Byron Murphy|7|d29f7b|afro|1c1312/45302a|round|mid|curve 2||2|thin|goatee|ear=W
Jaycee Horn|7|a5704c|horn|@B|almond|broad|line 1|grin|2|split||ears=0
Brian Branch|7|a77049|bush|@B|hood|broad|line 2||2|split|chin|
Minkah Fitzpatrick|7|ba805a|afro|@B|round|mid|line 3||2|thin|goatee|
Budda Baker|7|9a6340|low|@B|almond|broad|line 2||2|thin|big|neck=1
Nick Emmanwori|7|875336|afro|@B|squint|broad|curve 2|big|2|split|chin|edge=1
Talanoa Hufanga|7|d29a74|hufanga|@B|almond|mid|line 3|big|2|thin|short|
Kerby Joseph|7|4f342a|bush|@B|round|mid|line 2||2|full|goatee|ear=W,turtle='f4f4f6'
Brandon Aubrey|7|e6b695|swept|@BR|almond|mid|line 2|grin|1|||iris='7a9488',browc='4a3020',ears=5
Ka'imi Fairbairn|7|d29a72|swept|@B|squint|mid|curve 3|big|1|||browc='1c1411',ears=5
Chris Boswell|7|ecbca0|boz|6b5240/7d6350|round|slim|line 1|grin|1||stub|bc='l',iris='4f98c4',browc='8a6540',ears=5
Cameron Dicker|7|dda27a|mop|@DB|almond|mid|line 2|big|1|||iris='6f7450',browc='38251a'
Will Reichard|7|ecbfa2|reich|@BR|almond|mid|line 2|grin|1|||browc='4a3020'
Michael Dickson|7|e4b492|swept|@BR|squint|mid|line 2|big|1|thin|stub|bc='m',iris='748468',browc='5a3b24'
Jack Fox|7|e4b08e|swept|@DB|almond|slim|line 2|big|1|thin|stub|bc='b',browc='3b281b',ears=5
Jordan Stout|7|dfa886|stout|@BR|squint|mid|line 2|big|1|full|full|bc='a',chain='c9a13c',browc='4a3020'
Kirk Cousins|7|e4b190|crop|@BR|almond|mid|line 2|big|1|thin|short|bc='m',iris='74906c',browc='5a3b24'
Tyler Shough|7|e9b793|swept|8a5f35/c09258|almond|mid|line 2|big|1|thin|short|bc='l',iris='6f96b4',browc='8a6236'
Rome Odunze|7|c98f68|corn|@B|almond|mid|line 3||2|thin|short|ear=G
Rashee Rice|7|7a4a34|rice|@B|almond|broad|curve 2|big|2|split||ears=0,turtle='f4f4f6'
Xavier Worthy|7|5a3428|low|@B|round|broad|angle 1|big|2|||turtle='f4f4f6',ear=W
Mark Andrews|7|dfa986|low|@DB|almond|mid|line 3|big|1|full|full|bc='d',browc='2a1b12'
Dalton Kincaid|7|e0ab8c|kincaid|@DB|almond|mid|line 2||1|full|full|bc='b',iris='7f9490',browc='38251a'
Lane Johnson|8|dfa88a|bald|@DB|squint|mid|line 1|big|1|full|big|bc='b',iris='7d8a70',browc='6b4a30'
Abdul Carter|7|a26640|top|@B|almond|broad|line 2||2|thin|chin|edge=1,chain='d8dce2'
Khalil Mack|7|6f4430|low|@B|slim|broad|line 2||2|full|goatee|
Tyler Allgeier|7|d09c77|bush|@B|squint|broad|line 2|big|2|split|goatee|
Omarion Hampton|7|8a5434|hampton|@B|almond|broad|curve 1|big|2|split|short|ears=0
Ladd McConkey|7|d99f78|curl|3a2417/6a4427|squint|mid|line 2|big|1|split|chin|bc='b',browc='38251a',ears=5
Quinshon Judkins|7|8b563a|judkins|@B|almond|broad|line 2|big|2|split|chin|ears=0,neck=1
Joe Alt|8|dfa988|crop|@BR|squint|mid|line 2|big|1|||browc='4a3020'
James Conner|8|cb9770|curl|@B|almond|mid|line 3|grin|2|thin|short|
David Montgomery|8|945436|low|@B|round|broad|arch 1||2|split|chin|ear=W
D'Andre Swift|7|a36c49|corn|@B|squint|broad|line 2|big|2|thin|full|
Jaylen Waddle|7|96603e|low|@B|almond|broad|line 3||2|full|goatee|
Tetairoa McMillan|7|d29d76|low|@B|squint|mid|line 2|big|1||goatee|turtle='17171b'
Emeka Egbuka|7|b98058|curl|@B|round|mid|line 3||2|full|goatee|
Derrick Brown|8|7f4d33|low|@B|squint|broad|curve 2|big|2|split|chin|
Christian Gonzalez|7|c98e68|gonz|@B|almond|mid|line 3|big|1|||ear=W
Cam Heyward|8|bf8157|curl|@B|squint|broad|line 3|big|2|full|full|
Tyreek Hill|8|5c3c2c|top|@B|almond|broad|line 2|big|2|split||ear=W,neck=1"""
S = {} # the ones no barber's chart covers: first row, half rows, colors, options
S['locs'] = (3, ['kkkk', 'kkkkkk', 'kkkkkkkkk', '..kkkkkkkk', '....kkkkkk', '.....kkkkkk', '......kkkkk', '......kkkkkk', '......kkkkkk', '......kkkkkk', '.......kkkkk', '.......kkkkkk', '.......kkkkkk', '.......kkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkkk', '.......kkkkkkkk', '.......kkkkkkkk', '.......kkkkkkkk', '.......kkk.kkkk', '........kk.kk.k', '........k..kk'], {}, dict(locs=1))
S['warren'] = (3, ['kkkk', 'kkkkkk', 'KKkKkkkk', '..KKkKkk', '....KKkkk', '.....KKkk', '......Kkk', '......KKk', '......KKkk', '.......KKk', '.......Kkk', '.......KKkk', '.......KkKk', '.......kKKkk', '.......KKkKk', '.......KkKKkk', '.......kKkKKk', '.......KKkKkKk', '.......KkKKkKk', '.......kKkKKkKk', '.......KKkKkKk', '........K.kK.k'], {}, {})
S['flow'] = (2, ['kkkkk', 'kkkkkkk', 'kkKkkKkk', 'KkkKkkkk', '...kkkkk', '.....kkk', '......kkk', '.......kk', '.......kk', '........k', '........k', '........kk', '........kk', '........kkk', '........kKk', '........kkKk', '........kKkkk', '........kkKkk', '........kKkkKk', '........kkKkkk', '........kKkkKk', '.........kkKk.', '.........k.k'], {}, {})
S['bonitto'] = (2, ['kkkkk', 'gggkkkk', 'ggggkkkk', 'gggggkkkk', 'ggggggkkk', 'hhggggkkkk', '...hhgkkkk', '.....hkkkk', '......kkkk', '......kkkkk', '.......kkkk', '.......kkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkkk', '.......kkkkkk', '.......kkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kk.kkk', '........k..k'], dict(g='33343c', h='1f2026'), dict(locs=1))
S['rousseau'] = (3, ['kkkkk', 'wwkkkkk', 'bwwkwkkk', 'rwwkwwkkk', 'wwwkwwkkk', 'vvvkvwwkkk', '...k..vwkkk', '......vkkkk', '.......kkkk', '.......kkkkk', '.......kkkk', '........kkkk', '........kkk', '........kkkk', '........k.kk', '.........k'], dict(w='eceff2', v='bcc4cc', b='1f55b0', r='c8242e'), dict(locs=1))
S['davis'] = (2, ['..kkkk', 'cccccc', 'WWcccccc', 'cWWccccc', 'cccccccc', 'cccccccc', 'dddccccc', '....dccc', '......dc', '.......k', '.......kk', '........kk', '........kk', '........kkk', '........kkk', '........kkk', '........kkkk', '........kkkk', '........kkkk', '........kkkkk', '........kkkkk', '........kkkkk', '........kkkkkk', '........kkkkkk', '........kkkkkk', '........kkkkkk', '........kkkkkk'], dict(c='1a1a1f', d='0d0d10', W='e8e8ec'), dict(locs=1))
S['horn'] = (3, ['ccccc', 'ccccccc', 'bccccccc', 'bbcccccc', 'cccccccc', 'ccccccccc', 'ddddccccc', '....ddccc', '......ddc', '.......k', '.......kk', '.......kk', '.......kkk', '.......kkk', '.......kkkk', '.......kkkk', '.......kkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkk', '.......k.kk', '.........k'], dict(c='1b1b20', d='0d0d11', b='2f94d6'), dict(locs=1))
S['hufanga'] = (2, ['..kkk', 'wwwkkk', 'wwwwwww', 'nwwwwwww', 'oowwwwww', 'wwwwwwww', 'vvvvwwww', '....vvww', '......vv', '.......k', '.......k'], dict(w='f2f4f8', v='c0c8d4', o='f0672b', n='1b2c52'), {})
S['kincaid'] = (2, ['kkkkk', 'wwwkkkk', 'bbwwwwk', 'brwwwwww', 'wwwwwwww', 'vvvwwwww', '...vvwww', '.....vww', '......vv', '.......k', '.......k'], dict(w='eef3f8', v='bccad8', b='1f55b0', r='c8242e'), {})
S['rice'] = (2, ['kkkkk', 'WrrkkkkK', 'WWrrrkkkk', 'Wrrrrrkkkk', 'rrrrrrrkkk', 'srrrrrrkkkk', '..ssrrrkkkk', '....ssrkkkk', '......skkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkkk', '.......kkkkkk', '.......kkkkk', '.......kkkkkk', '.......kk.kkk', '........k..k'], dict(r='d3202e', s='97141f', W='f4f4f6'), dict(locs=1))
S['lloyd'] = 'full'
S['judkins'] = 'full'
S['schwes'] = (1, ['kkKk', 'kKKkkKk', 'KKkKKkKkk', 'KkKKkKKkKk', 'KKkKkKKkKkk', '.KK.KkKKkKk', '....KKkKKkKk', '.....kKkKkKkk', '......kkKkKkk', '.......kkKkKkk', '........kKkkKk', '........kkKkkk', '........kKkkk', '........kkkKk', '........kkkk', '........kkk', '.........kk'], {}, {})
S['reich'] = (2, ['kkkkk', 'kkKkkkkk', 'kKkkKkkkk', 'KkkKkkKkkk', 'KkKkkkkkkk', '...KkkKkkk', '.....kkkkk', '......kkkk', '.......kkk', '.......kkk', '.......kk', '........k'], {}, {})
S['stout'] = (2, ['kkkkk', 'kkKkkkkk', 'kKkkKkkkk', 'KkkKkkKkk', '...kKkkkkk', '.....kKkkk', '......kkKkk', '.......kkkkk', '.......kKkkk', '........kkKkk', '........kKkk', '........kkkk', '........kkKkk', '........kKkkk', '........kkkKk', '........kkKk', '........kkkk', '........kKk', '........kk'], {}, {})
S['boz'] = (4, ['kkkk', 'kkkkkk', 'gkkkkkk', '...gkkk', '.....gkk', '......gk', '.......g', '.......g'], dict(g='a58468'), {})
S['hampton'] = (1, ['kkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', '.k.kkkkkkkkk', '.k..kkkkkkkk', '.k..k.kkkkkk', '.k..k.kkkkkk', '.k..k.kkkkkkk', '......kkkkkkk', '......kkkkkkk', '.......kkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkkkkkk', '.......kkk.kkk', '.......kk..kk', '........k...k'], {}, dict(locs=1))
S['gonz'] = (3, ['Kkkk', 'kkKkkk', 'kKkkKkkk', '..kkkKkkk', '...k.kkkk', '....k..kkk', '....k..kkk', '....k..kkk', '.......kk', '.......kk', '.......kkk', '........kk', '........k'], {}, {})
def lloyd():
    m = half(CUT['low'][1], CUT['low'][0]).split('\n'); m += ['.' * 32] * (22 - len(m)); m = [list(r) for r in m]
    for y, a, b in ((4, 5, 8), (5, 3, 9), (6, 2, 8), (7, 1, 4), (7, 5, 8), (8, 4, 7), (9, 2, 6), (10, 1, 3), (10, 5, 8), (11, 4, 7), (12, 4, 6), (13, 6, 8), (14, 5, 7), (15, 5, 7), (16, 6, 7), (17, 5, 6), (6, 23, 26), (7, 23, 27), (8, 24, 27), (9, 24, 26)):
        for x in range(a, b): m[y][x] = 'K' if (x + y) % 3 == 0 else 'k'
    return '\n'.join(''.join(r) for r in m)
def judkins(): # black on one side, blond on the other
    r = ['kkkkk', 'kkkkkkk', 'kkkkkkkk', '..kkkkkkk', '....kkkkk', '.....kkkkk'] + ['......kkkkk'] * 3 + ['.......kkkk'] * 2 + ['.......kkkkk'] * 5 + ['.......kkkkkk'] * 5 + ['.......kk.kkk', '........k..k']
    out = []
    for y, row in enumerate(half(r, 2, locs=1).split('\n')):
        out.append(''.join(c if c == '.' or x < 16 else ('y' if (x + y // 4) % 3 == 0 else 'b' if (x + y // 4) % 3 == 1 and y % 4 != 3 else 'B') for x, c in enumerate(row)))
    return '\n'.join(out)
def strands(m, every=3): # long hair: lighter strands running down, bending a little on the way
    return '\n'.join(''.join('.' if c == '.' else 'K' if (abs(2 * x - 31) // 2 + (y // 3) % 2) % every == 1 else 'k' for x, c in enumerate(r)) for y, r in enumerate(m.split('\n')))
def widen(rows): return [(r[0] + r) for r in rows]
JAW = {7: [7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], 8: [8, 8, 8, 8, 8, 8, 8, 7, 7, 6, 4]}
REST = {}
for line in T.split('\n'):
    n, w, skin, cut, col, eye, nose, brow, mouth, lips, mus, beard, ex = line.split('|'); w = int(w); b, bw = brow.split()
    col = globals()[col[1:]] if col[0] == '@' else col; hr, hl = col.split('/')
    v = sum(int(skin[i:i + 2], 16) for i in (0, 2, 4)) / 3
    o = dict(w=w, chin=24, cut=JAW[w], skin=skin, tone=max(0, min(9, round((v - 62) / 17))), eye=eye, nose=nose, brow=b, bw=int(bw), mouth=mouth, lips=int(lips), mus=mus, beard=beard, hr=hr, hl=hl)
    if v > 175: o['bridge'] = 1
    o.update(eval('dict(%s)' % ex))
    if cut == 'bald': o.update(hair='bald', low=1)
    elif cut == 'lloyd': o['map'] = lloyd()
    elif cut == 'judkins': o.update(map=judkins(), pal=dict(b='8a6a34', B='c9a55c', y='e2c684'))
    else:
        top, rows, pal, kw = S[cut] if cut in S else CUT[cut] + ({}, dict(curl=.3) if cut in ('low', 'top', 'curl', 'bush', 'afro', 'buzz') and hr[:2] < '30' else {})
        o['map'] = tidy(half(widen(rows) if w == 8 else rows, top, **kw)); o['map'] = strands(o['map']) if cut in ('warren', 'flow', 'schwes', 'stout', 'reich', 'mop') and hr != '0f0c0b' else o['map']; o['pal'] = pal; o['clean'] = int(bool(pal))
    REST[n] = o
