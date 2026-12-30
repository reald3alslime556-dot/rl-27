"""The 2026 rookies, more of college's big names and the best freshmen, each drawn by hand on the photo grid."""
from hand27 import half
from hand27b import tidy, W, G
from hand27d import put
from hand27h import strands, close, sweep, _mix
from hand27j import J7, J7W, J8, K, FADE, low, box
from hand27k import GOAT, GOATEE, CHIN, SHORTB, STUBR, wavy
from skin27 import SKIN
def fall(top, rows, locs=1): # each row: (columns of skin from the middle, columns out to the edge of his hair)
    return half(['.' * a + 'k' * (b - a) for a, b in rows], top)
def rope(top, head, side): # hair over the top row by row, then (inner, outer) repeated for the lengths
    r = list(head)
    for a, b, n in side: r += [(a, b)] * n
    return fall(top, r)
def curly(top, rows, light=.3): return half(['.' * a + 'k' * (b - a) for a, b in rows], top, light)
def glass(c='141416'): # his glasses
    r = [(x, 11) for x in (10, 11, 12, 13, 14, 17, 18, 19, 20, 21)] + [(x, 15) for x in (11, 12, 13, 18, 19, 20)] + [(x, y) for x in (10, 14, 17, 21) for y in (12, 13, 14)] + [(15, 12), (16, 12), (9, 12), (22, 12)]
    return [(x, y, c) for x, y in r]
ROW = dict(s='4f3322') # the parts between his braids
SOFT = (17, ['.sss', '', '', '', '', 's', 'sss', 'sss'])
A = dict(K, eye='almond', nose='broad', brow='line', bw=2, lips=2, mouth='')
B = dict(K, eye='slim', nose='mid', bridge=1, brow='line', bw=2, lips=1, mouth='big')
NEW = {
'Fernando Mendoza': dict(B, ears=4, iris='7a6a48', hr='2e1f17', hl='6b4b37', pal=dict(m='493226'), browc='3f2c21', map=wavy({1: [(13, 6)], 2: [(10, 12)], 3: [(9, 14)], 4: [(8, 17)], 5: [(8, 17)], 6: [(7, 18)], 7: [(7, 7), (17, 8)], 8: [(7, 3), (21, 4)], 9: [(8, 2), (22, 3)], 10: [(8, 2), (22, 2)], 11: [(8, 1), (23, 1)], 12: [(8, 1), (23, 1)]}, 2, 1, 20)),
'Carnell Tate': dict(A, cut=J7, mouth='big', ears=4, ear=W, bm=CHIN, pal=dict(ROW), clean=1, map=half(['kskk', 'kskksk', 'kskkskk', 'kskkskk', '..fkksk'.replace('f', 's'), '....kks', '.....kk', '......k', '......k', '......k', '', '', '', '', '', '.......k', '.......k', '.......kk', '........k', '........kk'], 3)),
'Jonah Coleman': dict(A, mouth='big', ears=4, ear=W, neck=1, bm=GOATEE, pal=dict(n='13233f', N='23385c', o='f26522', w='eef1f5'), clean=1, map=put({3: [(12, 'nnnnnnnn')], 4: [(10, 'nnnnnnnnnnnn')], 5: [(9, 'nnnnnwwwoonnnn')], 6: [(8, 'nnnnnwwwwnoonnnn')], 7: [(8, 'nnnnnnnnnnnnnnnn')], 8: [(8, 'nnnnnnnnnnnnnnnn')], 9: [(8, 'nNNNNNNNNNNNNNNn')], 10: [(8, 'nnN'), (21, 'Nnn')], 11: [(8, 'n'), (23, 'n')]})),
'KC Concepcion': dict(A, cut=J7, mouth='big', nose='mid', bm=(17, ['.sss', '...s', '', '', 's..s', 'ssss', 'bbbs', 'bbb']), map=curly(0, [(0, 11), (0, 12), (0, 12), (0, 13), (0, 13), (0, 13), (0, 13), (3, 13), (5, 13), (6, 13), (6, 12), (7, 13), (7, 12), (8, 12), (8, 12), (8, 11), (8, 10), (9, 10)], .16)),
'Denzel Boston': dict(A, mouth='big', ears=5, eye='squint', bm=GOAT, pal=dict(ROW), clean=1, map=half(['kskk', 'kskksk', 'kskkskk', 'sskkskk', '..sskksk', '....skkk', '.....skkk', '......kkk', '......kkk', '.......kk', '.......kk', '........k', '........k', '........k', '........k', '........k', '........kk', '........kk', '........k', '........kk', '.......kk', '.......k'], 3)),
'Omar Cooper': dict(A, ears=0, mouth='big', turtle='f4f4f6', bm=SHORTB, hl='3a3230', map=rope(2, [(0, 4), (0, 7), (0, 8), (0, 9), (2, 9), (4, 10), (5, 10), (5, 10), (6, 10)], [(6, 10, 5), (6, 11, 5), (6, 12, 9)])),
'Jordyn Tyson': dict(A, cut=J7, nose='mid', brow='full', bw=3, ears=4, bm=(22, ['.', 'sss', 'sss']), hr='1c1412', hl='4a352d', map=curly(0, [(0, 6), (0, 8), (0, 10), (0, 10), (0, 11), (0, 11), (2, 11), (4, 11), (5, 12), (6, 11), (6, 11), (7, 12), (7, 11), (7, 11), (8, 11), (8, 11), (8, 10), (8, 9)], .4)),
'Makai Lemon': dict(A, ears=3, ear=W, mouth='big', bm=GOAT, hl='3b302c', map=rope(2, [(0, 4), (0, 7), (0, 8), (2, 9), (4, 9), (5, 9), (6, 9), (6, 9), (7, 9), (7, 9)], [(7, 9, 3), (7, 10, 4), (7, 11, 3), (7, 12, 4), (7, 13, 4)])),
'Kenyon Sadiq': dict(A, ear=W, nose='mid', bw=3, bm=GOATEE, pal=dict(b='17171a', B='29292e'), clean=1, map=half(['kkkk.k', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkk', 'bbbbbkkkkkk', 'bbbbbbbkkkk', 'bbbbbbbkkkk', 'BBBBbbbkkkk', '....BbbKkk', '......bkkk', '......kkk', '.......kk'], 0, .22)),
'David Bailey': dict(A, bm=(17, ['.sss', '......s', '......s', '.....ss', 's...ss', 'ssssss', 'sssss', 'sss']), ears=0, map=rope(2, [(0, 5), (0, 7), (0, 8), (0, 8), (1, 8), (2, 9), (2, 9), (3, 9), (4, 9), (4, 9), (5, 9)], [(5, 9, 4), (6, 9, 3), (6, 9, 3), (6, 9, 2)])),
'Arvell Reese': dict(A, eye='squint', mouth='big', ears=3, ear=W, bm=CHIN[:1] + (['.sss', '', '', '', '', 's', 'sss', 'sss'],), hl='41342f', map=rope(2, [(0, 4), (0, 6), (0, 8), (2, 8), (4, 9), (5, 9), (6, 9), (6, 9), (7, 10)], [(7, 10, 4), (7, 11, 3), (7, 12, 4), (7, 14, 4)])),
'Sonny Styles': dict(A, nose='mid', bw=3, ear=W, bm=CHIN, map=half(['kkkkk', 'kkkkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '....kkkk', '.....kkk', '......kk', '......kk', '......kk', '......k'], 2, .14)),
'Rueben Bain': dict(A, brow='line', bm=(17, ['.sss', '...s', '', '......s', '.....ss', 's..sss', 'ssssss', 'bbbs', 'bb']), map=half(['kkkkk', 'kkkkkkk', 'kkkkkkkk', '..kkkkkk', '....kkkkk', '.....kkkk', '......kkk', '......kkk', '......kkk', '......kk', '......kk', '.......k'], 2, .2)),
'Caleb Downs': dict(A, ear=W, nose='mid', cut=J7, bm=(22, ['s', 'sss', 'sss']), map=curly(1, [(0, 6), (0, 8), (0, 9), (0, 9), (0, 10), (3, 10), (5, 10), (6, 10), (6, 10), (7, 9), (7, 10), (7, 9), (8, 9)], .24)),
'Jacob Rodriguez': dict(B, eye='almond', mouth='', bridge=0, bw=3, ears=4, hr='241914', hl='4f392e', pal=dict(m='38271f', t='4a3024'), browc='2b1d17', bm=(16, ['ttt', 'tttt', '.ttt', '....t']), map=wavy({2: [(12, 9)], 3: [(10, 12)], 4: [(8, 16)], 5: [(8, 16)], 6: [(7, 18)], 7: [(7, 18)], 8: [(7, 4), (15, 3), (20, 5)], 9: [(7, 3), (22, 3)], 10: [(7, 2), (22, 3)], 11: [(7, 2), (23, 2)], 12: [(8, 1), (23, 1)], 15: [(8, 1)], 16: [(7, 2)], 17: [(8, 1)]}, 2, 1, 12)),
'Josiah Trotter': dict(A, mouth='big', nose='mid', ears=4, ear=G, bm=(17, ['.sss', '', '', '', '', 'bbb', 'bbbb', 'bbb']), map=half(['kkk.k', 'kkkkkk', 'kkkkkkk', '..kkkkkk', '....kkkk', '.....kkk', '......kk', '......kk', '......kk', '......k'], 3, .3)),
# college
'Julian Sayin': dict(B, ears=4, mouth='grin', iris='7d8a66', hr='35261c', hl='775a43', pal=dict(m='533b2b'), browc='4a3527', map=wavy({1: [(13, 6)], 2: [(11, 11)], 3: [(9, 15)], 4: [(8, 17)], 5: [(8, 17)], 6: [(7, 8), (16, 9)], 7: [(7, 6), (18, 7)], 8: [(7, 5), (19, 7)], 9: [(7, 4), (20, 6)], 10: [(6, 4), (19, 2), (22, 4)], 11: [(7, 2), (22, 4)], 12: [(7, 2), (23, 2)], 13: [(7, 1), (23, 3)], 14: [(7, 1), (24, 2)], 15: [(7, 1), (24, 1)], 16: [(24, 2)], 17: [(24, 1)]}, 2, 1, 15)),
'Ryan Wingo': dict(A, mouth='big', ears=2, bm=(22, ['.', 'sss', 'sss']), hl='3c302b', map=rope(2, [(0, 5), (0, 7), (0, 8), (2, 8), (4, 9), (5, 9), (6, 9), (6, 9), (6, 9)], [(7, 9, 7), (7, 9, 4)])),
'LaNorris Sellers': dict(A, by=9, bw=1, eye='slim', cut=J7, ear=W, extra=glass(), bm=CHIN, map=curly(1, [(0, 5), (0, 8), (0, 9), (0, 9), (2, 10), (4, 9), (5, 10), (6, 9), (6, 10), (7, 9), (7, 10), (8, 9)], .24)),
'Sam Leavitt': dict(B, ears=5, iris='6f8a5c', hr='2f211a', hl='705240', pal=dict(m='4b3529', r='d0a083'), browc='3e2c22', bm=(23, ['rrr', 'rrr']), map=wavy({0: [(14, 5)], 1: [(11, 11)], 2: [(9, 14)], 3: [(8, 16)], 4: [(8, 16)], 5: [(8, 7), (17, 7)], 6: [(8, 5), (18, 6)], 7: [(8, 4), (20, 4)], 8: [(8, 3), (21, 3)], 9: [(8, 2), (22, 2)], 10: [(9, 1), (22, 1)], 11: [(9, 1), (22, 1)], 12: [(9, 1), (22, 1)]}, 2, 1, 16)),
'Bo Jackson': dict(A, ears=4, eye='hood', turtle='c8102e', bm=GOATEE, pal=dict(r='d0202a', R='a0141e'), clean=1, map=half(['rrrr', 'rrrrrr', 'rrrrrrr', 'rrrrrrr', 'rrrrrrrr', 'rrrrrrrr', 'rrrrrrrr', 'RRRrrrrr', '....Rrrr', '......rr', '......rr', '.......r', '', '', '', '........k', '.......kkk', '.......kkk', '........kk', '.........k'], 2)),
'Jayden Maiava': dict(A, nose='mid', bw=3, ears=5, ear=W, lips=2, bm=GOATEE, map=curly(1, [(0, 6), (0, 8), (0, 9), (0, 10), (0, 10), (0, 11), (2, 10), (4, 10), (5, 11), (6, 10), (7, 10), (8, 11), (8, 9)], .36)),
'Marcel Reed': dict(A, mouth='big', nose='broad', bw=3, ears=5, ear=W, map=half(['kkkk', 'kkkkkk', 'kkkkkkk', '..kkkkk', '....kkkk', '.....kkk', '......kk', '......kk', '......k', '......k'], 3, .16)),
'Josh Hoover': dict(B, ears=4, eye='almond', bw=3, hr='2a1e19', hl='5e463a', pal=dict(m='402e26', r='c79a80'), browc='2c1f19', bm=(23, ['rrr', 'rrr']), map=wavy({1: [(14, 5)], 2: [(11, 11)], 3: [(9, 15)], 4: [(8, 17)], 5: [(8, 17)], 6: [(7, 6), (16, 9)], 7: [(7, 4), (19, 7)], 8: [(7, 3), (21, 5)], 9: [(7, 3), (22, 4)], 10: [(7, 2), (22, 4)], 11: [(7, 2), (22, 3)], 12: [(8, 1), (23, 2)], 16: [(8, 1), (23, 1)], 17: [(8, 1), (23, 2)], 18: [(8, 1), (23, 2)], 19: [(23, 2)], 20: [(23, 1)]}, 2, 1, 13)),
'Keelon Russell': dict(A, cut=J7, eye='round', mouth='grin', ears=2, bm=SOFT, pal=dict(s='4f3322', w='b08a70'), clean=1, map=put({2: [(12, 'kkkwkkkk')], 3: [(10, 'kkskkwkkskkk')], 4: [(9, 'kskkskwkskkskk')], 5: [(8, 'kkskkskkskkskkkk')], 6: [(8, 'kskkkk....kkkksk')], 7: [(8, 'kksk........kskk')], 8: [(8, 'ksk'), (21, 'ksk')], 9: [(8, 'kk'), (22, 'kk')], 10: [(8, 'ks'), (22, 'sk')], 11: [(8, 'kk'), (22, 'kk')], 12: [(8, 'k'), (23, 'k')], 13: [(8, 'k'), (23, 'k')], 14: [(8, 'k')], 15: [(8, 'k')], 16: [(8, 'k')], 17: [(7, 'kk')], 18: [(8, 'k')]})),
'Nyck Harbor': dict(A, by=9, bw=1, eye='slim', lips=3, ears=4, ear=W, extra=glass(), bm=(16, ['......s', '.sss..s', '......s', '.....ss', '.....ss', 's...sss', 'ssssss', 'bbbbb', 'bbbb']), pal=dict(s='3b271c'), clean=1, map=half(['kskk', 'kskksk', 'kskkskk', '..kkskk', '....kksk', '.....kkk', '......ks', '......kk', '......k', '......k'], 3)),
'Bryce Underwood': dict(A, mouth='big', ears=0, bm=SOFT, map=rope(2, [(0, 5), (0, 7), (0, 8), (2, 9), (4, 9), (5, 9), (6, 9), (6, 9), (6, 9)], [(6, 9, 4), (6, 10, 5), (6, 10, 4), (7, 11, 3)])),
'DJ Lagway': dict(A, cut=J7, mouth='big', ears=4, brow='curve', bm=(23, ['ss', 'ss']), map=half(['kkkk', 'kkkkkk', '..kkkkk', '...kkkk', '....kkk', '.....kk', '......k', '......k', '......k', '......k'], 3, .12)),
'Jared Curtis': dict(B, ears=4, bw=3, chain=G, blush=1, hr='241a16', hl='4f3a30', browc='2a1d17', map=half(['k.kk.k', 'kkkkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '.k.kkkkk', '.....kkk', '......kk', '......kk', '......k', '......k'], 1, .4)),
'Legend Glasker': dict(A, cut=J7, nose='mid', bm=SOFT, map=curly(0, [(0, 4), (0, 7), (0, 9), (0, 10), (0, 10), (0, 11), (3, 10), (5, 11), (6, 10), (6, 11), (7, 10), (7, 9), (7, 10), (8, 9)], .26)),
'Rasean Jones': dict(A, hr='1b1310', hl='4a342a', nose='mid', bw=3, ears=4, ear=W, bm=(17, ['.sss', '', '', '', '', '', 'sss', 'ssss']), map=half(['kk.kk', 'kkkkkk.', 'kkkkkkkk', '.kkkkkkk', '...kkkkk', '....kkkk', '.....kkk', '......kk', '......kk', '......kk', '......kk', '.......k'], 2, .36)),
'Trent Mosley': dict(A, mouth='big', nose='mid', cut=J7, bm=(17, ['.sss']), hr='1f1613', hl='55403a', map=curly(0, [(0, 4), (0, 7), (0, 9), (0, 10), (0, 10), (0, 10), (0, 11), (4, 10), (6, 11), (6, 10), (6, 10), (7, 10), (7, 9), (8, 9)], .4)),
'Mark Bowman': dict(B, ears=5, cut=J7, hr='4f3828', hl='b08d68', pal=dict(m='7d5d44'), browc='4b3728', map=wavy({0: [(16, 2)], 1: [(12, 9)], 2: [(10, 12)], 3: [(9, 14)], 4: [(8, 16)], 5: [(8, 16)], 6: [(8, 6), (17, 7)], 7: [(7, 5), (19, 5)], 8: [(7, 3), (21, 4)], 9: [(8, 2), (22, 2)], 10: [(8, 2), (22, 2)], 11: [(9, 1), (22, 1)], 12: [(9, 1), (22, 1)], 16: [(8, 1), (23, 1)], 17: [(7, 2), (23, 2)], 18: [(8, 1), (23, 1)], 19: [(8, 1), (23, 1)]}, 2, 1, 15)),
'Luke Wafle': dict(B, mouth='', iris='76806a', bw=3, ears=4, hr='3a2a20', hl='74594a', browc='3a2a20', map=half(['k.k.k', 'kkkkkk.', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'k.kkkkkk', '...k.kkk', '......kk', '......kk', '......k', '......k'], 1, .44)),
'Zion Elee': dict(A, ears=4, bw=3, bm=(17, ['.sss', '', '', '', '', 's', 'bbb', 'bb']), map=half(['k.kkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkkk', '....kkkk', '......kk', '......kk', '......kk', '......k', '......k'], 2, .22)),
'Deuce Geralds': dict(A, ears=0, mouth='big', brow='curve', bm=SHORTB, map=rope(2, [(0, 4), (0, 7), (0, 8), (0, 9), (3, 9), (4, 9), (5, 10), (5, 10), (6, 10)], [(6, 10, 5), (6, 11, 6), (6, 12, 8)])),
'Kayden Dixon-Wyatt': dict(A, ears=0, bw=3, bm=SOFT, hl='403836', map=rope(2, [(0, 4), (0, 7), (0, 8), (1, 9), (4, 9), (5, 9), (6, 10), (6, 10), (6, 10)], [(6, 10, 5), (6, 11, 6), (6, 12, 5)])),
'Jackson Cantwell': dict(B, eye='almond', w=7, mouth='grin', blush=1, bw=3, ears=4, hr='17120f', hl='3e322c', pal=dict(m='261d19', r='6b5040', R='4a372c'), browc='1f1713', bm=(17, ['.rrr', '...rr', '....r', '....r', 'r..rr', 'rrRRr', 'RRRR', 'RRR']), map=wavy({2: [(12, 9)], 3: [(10, 13)], 4: [(9, 15)], 5: [(8, 16)], 6: [(8, 16)], 7: [(8, 6), (17, 7)], 8: [(8, 5), (20, 4)], 9: [(8, 3), (21, 3)], 10: [(8, 2), (22, 2)], 11: [(8, 2), (22, 2)], 12: [(8, 1), (23, 1)], 16: [(8, 1), (23, 1)], 17: [(7, 2), (23, 2)], 18: [(7, 2), (23, 2)], 19: [(8, 1), (23, 2)], 20: [(8, 1), (23, 1)]}, 2, 1, 12)),
}
LONG = {'Omar Cooper': 0, 'Makai Lemon': 0, 'David Bailey': 0, 'Arvell Reese': 1, 'Ryan Wingo': 0, 'Bryce Underwood': 1, 'Deuce Geralds': (0, 21, '3a261d', '6b4833'), 'Kayden Dixon-Wyatt': 0}
def apply(S):
    for n, k in NEW.items():
        o = S[n] = dict(k, skin=SKIN[n]); v = int(o['skin'][:2], 16) * .3 + int(o['skin'][2:4], 16) * .59 + int(o['skin'][4:], 16) * .11
        o['tone'] = next((t for lim, t in ((62, 1), (80, 2), (98, 3), (122, 4), (150, 5), (172, 7)) if v < lim), 8)
        a = LONG.get(n)
        if a is not None:
            a = a if type(a) is tuple else (a, None); o['map'] = strands(o['map'], a[0], a[1]); p = o['pal'] = dict(o.get('pal') or {}, m=_mix(o['hr'], o['hl'], .45))
            if a[1]: p['t'], p['T'], p['b'] = a[2], a[3], _mix(a[2], '0c0806', .38)
            old = o['map'].split('\n'); new = close(o['map'], o['cut']).split('\n'); end = max(y for y, z in enumerate(old) if z.strip('.'))
            o['map'] = '\n'.join(q if y < end - 3 else z for y, (z, q) in enumerate(zip(old, new)))
            if n == 'Omar Cooper': # one loc falls across his forehead
                z = [list(q) for q in o['map'].split('\n')]
                for x, y in ((13, 5), (13, 6), (12, 7), (12, 8), (11, 9), (11, 10), (10, 11), (10, 12), (10, 13), (10, 14), (10, 15), (9, 16), (9, 17)): z[y][x] = 'k' if y % 3 else 'K'
                o['map'] = '\n'.join(''.join(q) for q in z)
        elif n == 'Jonah Coleman': # his locs come down behind his neck
            a = o['map'].split('\n'); b = strands(fall(19, [(7, 8), (7, 9), (7, 10), (7, 10), (7, 11), (7, 11), (7, 11), (7, 11), (8, 12), (8, 12)]), 0).split('\n')
            o['map'] = '\n'.join(a[y] if y < len(a) and y < 13 else b[y] if y < len(b) else '.' * 32 for y in range(36)); o['pal']['m'] = _mix(o['hr'], o['hl'], .45)
        else: o['map'] = tidy(o['map'])
