"""Class of 2027 recruits who are already 18 (birthdates checked), drawn by hand from their photos."""
from hand27 import half
from hand27b import tidy, W
from hand27d import put
from hand27h import _mix
from hand27j import J7
from hand27l import A
from hand27o import line
NEW = {
'David Gabriel Georges': dict(A, skin='7d4e34', mouth='', lips=2, eye='squint', ears=3, bw=2, hr='100d0c', hl='43362f', bm=(17, ['.sss', '...s', '', '', '', 's', 'ssss', 'ssss']),
    pal=dict(c='1b1c21', d='101115', e='2d2f36', l='6a6d76', m='261e1b'), clean=1),
'Elijah Haven': dict(A, skin='915b3b', cut=J7, w=7, mouth='', lips=2, nose='mid', eye='almond', ears=4, ear=W, bw=2,
    map=half(['kkkk', 'kkkkkk', 'kkkkkkk', 'kkkkkkk', '...kkkk', '.....kk', '......k', '......k', '......k', '......k'], 3, .1)),
}
def georges(): # a black skull cap, his curly dreads coming out behind his ears
    g = [list(r.ljust(32, '.')) for r in put({3: [(11, 'eeeeeeeeee')], 4: [(9, 'ceeeeeeeeeeeec')], 5: [(8, 'cceeeeeeeeeeeecc')], 6: [(8, 'ccccccelleccccc' + 'c')], 7: [(8, 'cccccccccccccccc')], 8: [(8, 'cccccccccccccccc')], 9: [(8, 'ddd'), (21, 'ddd')], 10: [(8, 'd'), (23, 'd')], 11: [(8, 'd'), (23, 'd')]}).split('\n')]
    g += [['.'] * 32 for _ in range(36 - len(g))]
    for n, p in enumerate([[(17, 8), (20, 8), (24, 8)], [(16, 7), (19, 7), (22, 6), (25, 6)], [(17, 6), (20, 5), (23, 4)], [(17, 23), (20, 23), (24, 23)], [(16, 24), (19, 24), (22, 25), (25, 25)], [(17, 25), (20, 26), (24, 27)]]):
        for y, x in line(p): g[y][x] = 'K' if (y + n) % 3 == 0 else 'm' if (y + n) % 3 == 1 else 'k'
    for y in range(18, 23): # shadow between them
        for x in (5, 6, 7, 8, 23, 24, 25, 26):
            if g[y][x] == '.' and g[y][x - 1] != '.' and g[y][x + 1] != '.': g[y][x] = 'k'
    return '\n'.join(''.join(r) for r in g)
def apply(S):
    for n, k in NEW.items():
        o = S[n] = dict(k); h = o['skin']; v = int(h[:2], 16) * .3 + int(h[2:4], 16) * .59 + int(h[4:], 16) * .11
        o['tone'] = next((t for lim, t in ((62, 1), (80, 2), (98, 3), (122, 4), (150, 5), (172, 7)) if v < lim), 8)
        o['map'] = georges() if n.startswith('David') else tidy(o['map'])
