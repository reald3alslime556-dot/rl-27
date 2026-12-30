"""Three more rookies and the freshmen with elite potential, each drawn by hand on the photo grid."""
from hand27 import half
from hand27b import tidy, W, G
from hand27h import strands, close, _mix
from hand27j import J7, J7W, J8
from hand27k import GOAT, GOATEE, CHIN, SHORTB, wavy
from hand27l import A, B, ROW, SOFT, rope, fall, curly, glass
from skin27 import SKIN
MUS = (17, ['.sss', '...s'])
NEW = {
# rookies
'Jeremiyah Love': dict(A, mouth='big', ears=4, ear=W, eye='squint', bw=3, bm=(16, ['......s', '.sss..b', '...ss.b', '......b', '.....bb', 's...bbb', 'bbbbbbb', 'bbbbbb', 'bbbbb']), map=half(['kkkkk', 'kkkkkkk', 'kkkkkkkk', '..kkkkkk', '.....kkk', '......kk', '......kk', '......kk', '......kk', '......kk', '.......k', '.......k'], 3, .12)),
'Emmett Johnson': dict(A, mouth='big', ears=0, eye='slim', turtle='f4f4f6', bm=(17, ['.sss', '', '', '', '', 's', 'sss', 'ss']), hl='352b28', map=rope(2, [(0, 4), (0, 7), (0, 8), (0, 9), (1, 9), (4, 9), (6, 9), (6, 9), (7, 9)], [(7, 10, 4), (7, 10, 3), (8, 10, 2)])),
'Brandon Cisse': dict(A, cut=J7, mouth='big', nose='mid', ears=4, bm=(17, ['.sss', '', '', '', '', 's', 'sss', 'ss']), map=curly(0, [(0, 4), (0, 7), (0, 9), (0, 9), (0, 10), (0, 10), (3, 10), (5, 10), (6, 10), (6, 10), (7, 10), (7, 9), (7, 9), (8, 8)], .22)),
# freshmen
'Javian Mallory': dict(A, ears=3, lips=3, bm=(17, ['.sss', '', '', '', '', 'bb', 'bbb', 'bbb']), map=curly(1, [(0, 5), (0, 7), (0, 8), (0, 9), (0, 9), (2, 9), (5, 9), (6, 9), (6, 9), (6, 9), (7, 9), (7, 9), (7, 9), (8, 9)], .2)),
'Cardae Mack': dict(A, cut=J7, mouth='big', brow='full', bw=3, ears=5, chain=W, bm=(17, ['.sss', '...s', '', '', 's', 'bbb', 'bbbb', 'bbb']), map=half(['kkkk', 'kkkkkk', 'kkkkkkk', 'kkkkkkkk', '...kkkkk', '.....kkk', '......kk', '......kk', '......kk', '......kk', '......k'], 2, .1)),
'Kodi Greene': dict(A, w=8, eye='slim', mouth='big', nose='mid', ears=3, bm=(17, ['.sss', '...s', '', '', '', 'bb', 'bbbs', 'bbb']), map=curly(0, [(0, 6), (0, 8), (0, 10), (0, 10), (0, 11), (0, 11), (3, 11), (5, 11), (6, 11), (7, 11), (7, 11), (8, 11), (8, 11), (8, 11), (8, 10), (8, 10), (8, 9)], .2)),
'Zykie Helton': dict(A, mouth='big', brow='curve', ears=4, bm=(17, ['.sss', '', '', '', '', 's', 'sss', 'sss']), map=half(['.kk.k', 'kkkkkkk', 'kkkkkkkk.', 'kkkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkk', '....kkkkkk', '......kkkk', '......kkkk', '.......kkk', '.......kk', '.......kk', '........k'], 0, .26)),
'Jonaz Walton': dict(A, mouth='big', brow='full', bw=3, ears=4, bm=(17, ['.sss', '...s', '...s', '....s', '....s', 's..s', 'ssss', 'sss']), hl='43332c', map=curly(1, [(0, 5), (0, 7), (0, 8), (0, 9), (0, 9), (3, 9), (5, 9), (6, 9), (6, 9), (7, 9), (7, 9), (7, 9), (8, 9)], .34)),
'Kenny Darby': dict(A, cut=J7, mouth='big', nose='mid', bw=2, ears=5, bm=(17, ['.sss', '...s', '', '', '', 's', 'bbb', 'bb']), hl='403230', map=half(['k.k.k', 'kkkkkk.k', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', '....kkkkkk', '......kkkk', '......kkkk', '.......kkk', '.......kkk', '.......kk', '........k'], 0, .34)),
'Darius Gray': dict(A, mouth='big', eye='squint', ears=4, ear=G, bm=(16, ['......b', '.sss..b', '...ss.b', '.....bb', '.....bb', 's..bbbb', 'bbbbbbb', 'bbbbbb', 'bbbbb']), pal=dict(ROW), clean=1, map=half(['kkskk', 'kkskksk', 'kskkskkk', '..kkskkk', '....kksk', '.....kkk', '......kk', '......kk', '......kk', '......k', '......k', '......k', '', '', '', '........k', '........kk', '.........k', '.........kk', '..........k'], 2)),
'JJ Dunnigan': dict(A, cut=J7, nose='mid', mouth='big', brow='full', bw=3, ears=5, hr='1f1613', hl='5a4236', browc='1f1512', map=curly(0, [(0, 5), (0, 8), (0, 9), (0, 9), (0, 10), (0, 10), (0, 10), (4, 10), (6, 10), (6, 10), (7, 10), (7, 10), (7, 9), (8, 9), (8, 9)], .4)),
'Damon Ferguson': dict(A, cut=J7, lips=2, ears=2, map=half(['.kk.k', 'kkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkk', '...kkkkkkk', '.....kkkk', '......kkkk', '......kkk', '.......kkk', '.......kk', '........k'], 0, .2)),
'Calvin Russell': dict(A, cut=J7, ears=0, lips=2, bm=(17, ['.sss', '', '', '', '', 's', 'sss', 'sss']), hl='3f3330', map=rope(1, [(0, 5), (0, 7), (0, 9), (0, 10), (0, 11), (1, 11), (4, 12), (5, 12), (5, 12)], [(5, 13, 4), (6, 13, 4), (6, 13, 3), (7, 12, 2)])),
'Craig Dandridge': dict(A, cut=J7, nose='mid', mouth='big', ears=5, ear=W, bm=(17, ['.sss', '...s']), pal=dict(ROW), clean=1, extra=[(13, 8, '3b241a')], map=half(['kkskk', 'kskksk', 'kskkskk', '..kkskkk', '....kksk', '.....kkk', '......kk', '......kk', '......k', '......k', '', '', '', '', '', '........k', '........k'], 3)),
'Mason Lewis': dict(A, ears=0, mouth='big', eye='squint', ear=W, bm=(17, ['.sss', '', '', '', '', '', 'ss']), hl='3c302e', map=rope(1, [(0, 5), (0, 8), (0, 10), (0, 11), (1, 12), (3, 12), (5, 13), (5, 13)], [(6, 13, 5), (6, 14, 4), (7, 13, 4), (7, 13, 2), (8, 12, 1)])),
'Josiah Zayas': dict(A, cut=J7W, nose='broad', ears=4, hr='1c1512', hl='41322b', browc='2a1c16', map=curly(2, [(0, 5), (0, 7), (0, 8), (0, 9), (2, 9), (5, 9), (6, 9), (6, 9), (7, 9), (7, 9), (7, 9), (8, 9)], .3)),
'Bott Mulitalo': dict(A, eye='slim', ears=3, brow='curve', bm=(17, ['..ss', '', '', '', '', 's', 'sss']), hl='352c2a', map=curly(0, [(0, 5), (0, 8), (0, 10), (0, 10), (0, 11), (0, 11), (0, 11), (0, 12), (3, 12), (5, 12), (6, 12), (7, 12), (7, 12), (8, 12), (8, 12), (8, 12), (8, 12), (8, 11), (8, 11), (8, 10), (8, 10), (9, 9)], .3)),
'LaDamion Guyton': dict(A, cut=J7, nose='mid', ears=5, bm=(17, ['.sss', '...s', '', '', '', '', 'ss']), extra=[(x, y, '4a2c1e') for x, y in ((12, 27), (14, 28), (13, 29), (17, 27), (19, 28), (18, 29), (15, 30))], map=half(['..k.kk', 'kk.kkk.k', 'kkkkkkkkk', 'kkkkkkkkk.', 'kkkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', '...kkkkkkk', '.....kkkkk', '......kkk', '.......kkk', '.......kk', '.......kk', '........k'], 0, .28)),
'Jay Timmons': dict(A, cut=J7, mouth='big', nose='mid', brow='curve', bw=3, ears=0, ear=W, turtle='f4f4f6', hl='352b29', map=half(['.kkkk.k.kk', 'kkkkkkkkkkk', 'kkkkkkkkkkkk.', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', '...kkkkkkkkkkk', '.....kkkkkkkk.', '......kkkkkkkk', '......kkkkkkk', '.......kkkkkkk', '.......kkkkkk', '........kkkkkk', '........kkkkk', '........kkkk.', '.........kkk', '.........k.k', '.........k'], 0, .3)),
'Faizon Brandon': dict(A, cut=J7, nose='mid', eye='almond', ears=3, ear=W, lips=3, bm=(17, ['.sss', '', '', '', '', 'bs', 'bbb', 'ss']), pal=dict(ROW), clean=1, map=half(['kksk', 'kskksk', 'kskkskk', 'sskkskk', '...sksk', '.....kk', '......k', '......k', '......k', '......k', '', '', '', '', '.......k', '.......kk', '........k', '........kk', '.........k'], 3)),
'Keisean Henderson': dict(A, cut=J7, mouth='big', eye='squint', ears=4, bm=(17, ['.sss', '', '', '', '', 's', 'ss']), map=half(['.kkk.k', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkk', '..kkkkkkkkk', '....kkkkkkk', '......kkkkk', '......kkkk', '.......kkkk', '.......kkkk', '........kkk', '........kkk', '........kk.', '........kk'], 0, .24)),
'Savion Hiter': dict(A, mouth='big', eye='squint', ears=0, ear=W, hl='3c302d', map=rope(1, [(0, 5), (0, 7), (0, 9), (0, 9), (0, 10), (1, 10), (4, 11), (5, 11), (6, 11)], [(6, 11, 4), (6, 12, 4), (6, 12, 2), (7, 12, 2)])),
'Jermaine Bishop': dict(A, cut=J7, mouth='big', ears=0, nose='mid', hl='41332d', map=rope(2, [(0, 5), (0, 7), (0, 8), (0, 9), (2, 9), (4, 10), (5, 10), (6, 10)], [(6, 10, 4), (6, 11, 4), (7, 11, 3), (7, 10, 2)])),
'Lamar Brown': dict(A, lips=3, bw=3, ears=3, bm=(17, ['.sss', '', '', '', '', 's', 'sss', 'sss']), map=half(['.kk.k', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', '...kkkkkk', '......kkk', '......kkk', '......kkk', '.......kk', '.......kk', '........k'], 1, .22)),
'Immanuel Iheanacho': dict(A, by=9, bw=1, ears=2, mouth='grin', extra=[(x, y, '100d0d') for x in (7, 8, 23, 24) for y in (11, 12)] + glass(), bm=(17, ['.sss..s', '......s', '......s', '.....ss', 's...sss', 'ssssss', 'sssss']), map=curly(1, [(0, 5), (0, 7), (0, 8), (0, 9), (0, 9), (2, 10), (5, 10), (6, 10), (7, 10), (7, 10), (8, 10), (8, 10), (8, 10), (8, 9), (8, 9)], .2)),
'Chris Henry': dict(A, cut=J7, nose='mid', ears=0, eye='slim', lips=2, brow='curve', bm=(17, ['..ss', '', '', '', '', 's', 'sss']), hl='54423a', map=rope(3, [(0, 4), (0, 6), (0, 7), (1, 8), (4, 8), (5, 9), (6, 9)], [(6, 9, 4), (6, 10, 5), (6, 11, 5), (7, 11, 2), (7, 10, 1)])),
'EJ Crowell': dict(A, mouth='big', ears=3, map=curly(1, [(0, 5), (0, 7), (0, 8), (0, 9), (0, 9), (2, 10), (5, 10), (6, 10), (6, 9), (7, 10), (7, 9), (7, 9), (8, 9)], .24)),
'TK Keys': dict(A, cut=J7, ears=3, ear=W, bw=3, bm=(17, ['.sss', '', '', '', '', 's', 'sss', 'sss']), hl='463732', map=half(['..kk', 'kkkkkk', 'kkkkkkkk.k', 'kkkkkkkkkk', 'kkkkkkkkkkk', '..kkkkkkkk.k', '.....kkkkkk', '......kkkk', '.......kkkk', '.......kkkk', '........kkk', '........kk.', '.........kk', '.........k', '..........k', '.........k'], 1, .3)),
'Dia Bell': dict(A, cut=J7, nose='mid', eye='slim', mouth='grin', ears=5, bm=(17, ['.sss']), hr='271b14', hl='6f4f3a', browc='241812', map=half(['.kk..kk.k', 'kkkkkkkk.k', 'kkkkkkkkkkk', 'kkkkkkkkkkkk.', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkk', '...kkkkkkkkkk', '.....kkkkkkkk', '......kkkkkkk', '......kkkkkkk.', '.......kkkkkk', '........kkkkk', '........kkkkk', '.........kkk', '.........kkk', '.........kk', '.........k'], 0, .42)),
'Tyler Atkinson': dict(A, cut=J7, nose='mid', ears=0, mouth='big', bm=(17, ['.sss', '', '', '', '', 's', 'sss']), hr='191210', hl='4a3a33', map=rope(2, [(0, 4), (0, 7), (0, 8), (0, 8), (3, 9), (5, 9), (6, 9)], [(6, 9, 4), (7, 9, 4), (7, 10, 4), (7, 10, 4)])),
'Kendre Harrison': dict(A, cut=J7, mouth='big', ears=4, bm=(17, ['.sss', '...s', '', '', '', 's', 'bbb', 'bbs']), map=curly(1, [(0, 5), (0, 7), (0, 8), (0, 9), (0, 9), (3, 9), (5, 9), (6, 9), (6, 9), (7, 9), (7, 9), (8, 9)], .22)),
'Kaiden Prothro': dict(A, eye='slim', nose='mid', brow='curve', bw=3, ears=4, lips=2, hr='19110f', hl='4c3c36', pal=dict(t='8a6450'), browc='1b1310', bm=(17, ['.tt']), map=half(['..kkk', 'kkkkkk.', 'kkkkkkkkk', 'kkkkkkkkk.k', 'kkkkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'k.kkkkkkkkk', '...k.kkkkk.', '......kkkkk', '.......kkkk', '.......kkk.', '........kkk', '........kk', '.........kk', '........k'], 0, .44)),
'Jett Washington': dict(A, cut=J7, nose='mid', ears=0, mouth='grin', hl='3b302d', map=rope(2, [(0, 5), (0, 7), (0, 8), (0, 9), (3, 9), (5, 9), (6, 9), (6, 9)], [(6, 9, 4), (6, 10, 4), (7, 10, 4), (7, 11, 2)])),
'Xavier Griffin': dict(A, ears=4, lips=2, brow='curve', map=curly(1, [(0, 6), (0, 8), (0, 9), (0, 9), (0, 9), (4, 9), (6, 9), (6, 9), (7, 9), (7, 9), (7, 9), (8, 9)], .12)),
'Noah Best': dict(B, eye='slim', iris='78805f', ears=4, blush=1, hr='38281d', hl='735340', browc='503a2b', map=half(['k.kk', 'kkkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '..kkkkkk', '.....kkk', '......kk', '......kk', '......k', '......k'], 2, .36)),
'Jeron Jones': dict(A, cut=J7W, eye='almond', nose='mid', brow='curve', bw=3, ears=2, ear=W, lips=2, browc='1d1411', bm=(17, ['.sss', '', '', '', '', 's', 'ss']), map=curly(0, [(0, 9), (0, 11), (0, 12), (0, 12), (0, 13), (0, 13), (0, 13), (1, 13), (4, 13), (6, 13), (6, 13), (7, 12), (7, 12), (8, 12), (8, 11), (8, 11), (8, 10)], .22)),
'Brandon Arrington': dict(A, cut=J7, nose='broad', eye='slim', ears=4, bm=(17, ['.sss', '...s', '', '', '', 's', 'bbb', 'bb']), hl='3d302c', map=half(['.k.kk', 'kkkkkk.k', 'kkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', '...kkkkkkk', '.....kkkkkk', '......kkkk.', '.......kkkk', '.......kkkk', '.......kkk', '........kkk', '........kk', '........k'], 0, .28)),
'Kevin Brown': dict(B, cut=J7W, mouth='', eye='slim', iris='7a7458', bw=3, ears=2, hr='5b3d28', hl='a87a52', pal=dict(m='7d583b'), browc='4d3525', map=wavy({1: [(14, 5)], 2: [(11, 11)], 3: [(9, 15)], 4: [(8, 16)], 5: [(7, 18)], 6: [(7, 9), (17, 8)], 7: [(7, 6), (18, 7)], 8: [(6, 5), (20, 5)], 9: [(6, 4), (21, 4)], 10: [(7, 3), (22, 3)], 11: [(7, 2), (22, 3)], 12: [(7, 2), (23, 2)], 13: [(7, 1), (24, 1)], 14: [(7, 1), (24, 1)]}, 2, 1, 14)),
}
LONG = {'Emmett Johnson': 0, 'Calvin Russell': 0, 'Mason Lewis': 0, 'Savion Hiter': 0, 'Jermaine Bishop': 0, 'Chris Henry': 0, 'Tyler Atkinson': 0, 'Jett Washington': 0}
# single locs that fall across the forehead
BANG = {'Calvin Russell': [(12, y) for y in range(6, 13)] + [(18, 6), (19, 7), (19, 8), (19, 9)], 'Savion Hiter': [(13, 6), (13, 7), (13, 8), (12, 9), (12, 10), (12, 11), (17, 6), (18, 7), (18, 8), (19, 9), (20, 9), (20, 10), (21, 11), (21, 10)], 'Jermaine Bishop': [(14, 5), (14, 6), (14, 7), (14, 8), (17, 5), (18, 6), (18, 7), (19, 8), (19, 9)]}
LOWER = 'Jeremiyah Love|Brandon Cisse|Javian Mallory|Josiah Zayas|Zykie Helton|LaDamion Guyton|Lamar Brown|Keisean Henderson|Jonaz Walton|Damon Ferguson|Kendre Harrison|EJ Crowell|Xavier Griffin|Dia Bell|Darius Gray|Cardae Mack|Brandon Arrington'.split('|')
SHUT = 'Immanuel Iheanacho|Dia Bell|Kodi Greene|Jeron Jones|Bott Mulitalo|Jay Timmons|Keisean Henderson|TK Keys'.split('|')
TWIST = ('Chris Henry', 'Jett Washington', 'Jermaine Bishop', 'Emmett Johnson')
def lower(m): # his hairline one row further down
    r = m.split('\n'); y = next(y for y in range(1, len(r)) if r[y][15:17] == '..' and r[y - 1][15:17] != '..'); r.insert(y, r[y - 1]); return '\n'.join(r[:36])
def twist(z): # two strands wound around each other: the light runs down each twist on a slant
    for y in range(len(z)):
        for x in range(32):
            d = x if x < 16 else 31 - x
            if z[y][x] in 'kKm' and d % 3: z[y][x] = 'K' if (y + d // 3) % 3 == d % 3 - 1 else 'k' if (y + d // 3) % 3 == 2 and d % 3 == 1 else 'm'
def apply(S):
    S['Deuce Geralds']['bm'] = (17, ['.sss', '', '', '', 's', 'sbb', 'bbbb', 'bbb']) # clean cheeks, only the goatee
    for n, k in NEW.items():
        o = S[n] = dict(k, skin=SKIN[n]); v = int(o['skin'][:2], 16) * .3 + int(o['skin'][2:4], 16) * .59 + int(o['skin'][4:], 16) * .11
        o['tone'] = next((t for lim, t in ((62, 1), (80, 2), (98, 3), (122, 4), (150, 5), (172, 7)) if v < lim), 8)
        if n in LOWER: o['map'] = lower(o['map'])
        if n not in LONG: o['map'] = tidy(o['map']); o['map'] = close(o['map'], o.get('cut') or J8) if n in SHUT else o['map']; continue
        o['map'] = strands(o['map'], LONG[n], None); p = o['pal'] = dict(o.get('pal') or {}, m=_mix(o['hr'], o['hl'], .45))
        old = o['map'].split('\n'); new = close(o['map'], o['cut']).split('\n'); end = max(y for y, z in enumerate(old) if z.strip('.'))
        z = [list(q if y < end - 3 else a) for y, (a, q) in enumerate(zip(old, new))]
        if n in TWIST: twist(z)
        for x, y in BANG.get(n, []): z[y][x] = 'k' if y % 3 else 'K'
        if n == 'Mason Lewis': # his locs are dyed red on one side
            p.update(r='5a1722', R='8d2636', q='70202c')
            for y in range(7, 26):
                for x in range(0, 9):
                    if (x < 6 or y > 10) and z[y][x] in 'kKm' and (x + y // 3) % 3: z[y][x] = {'k': 'r', 'K': 'R', 'm': 'q'}[z[y][x]]
        o['map'] = '\n'.join(''.join(q) for q in z)
