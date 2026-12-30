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
NEW['Jalen Brewster'] = dict(A, skin='7b4b32', w=8, mouth='', lips=2, eye='squint', nose='broad', brow='line', bw=2, ears=0, chain='b9bcc4', hr='0f0c0b', hl='4a352a',
    bm=(17, ['.sss', '...s', '', '', '', '', 'sss', 'bbs']), pal=dict(m='271d19', t='4b3224', T='7a5538'), clean=1)
def brewster(): # locs parted in the middle, down past his cheeks, lighter toward the ends
    g = [['.'] * 32 for _ in range(36)]
    IN = [(2, 0), (4, 0), (5, 2), (6, 3), (8, 4), (11, 5), (14, 6), (30, 6)]
    L = [[(2, 1), (4, 2), (6, 4), (8, 5), (12, 6), (22, 7)], [(2, 2), (4, 4), (7, 6), (11, 7), (17, 8), (23, 8)], [(2, 3), (4, 6), (7, 8), (13, 9), (21, 9)], [(3, 6), (5, 8), (9, 10), (20, 10)]]
    def inner(y):
        a = max(p for p in IN if p[0] <= y); b = min(p for p in IN if p[0] >= y); return a[1] if a == b else round(a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0]))
    for right in (0, 1):
        P = [line([(y + (right and i % 2 and y > 15), x) for y, x in p]) for i, p in enumerate(L)]
        for y in range(2, 23):
            out = max([x for p in P for q, x in p if q == y] + [3])
            for d in range(inner(y), out + 1): g[y][16 + d if right else 15 - d] = 'k'
        for n, p in enumerate(P):
            for y, d in p: g[y][16 + d if right else 15 - d] = ('T' if (y + n) % 3 == 0 else 't') if y > 15 + n % 2 else 'K' if (y + n + right) % 3 == 0 else 'm'
    for x, c in ((14, 'm'), (15, 'k'), (17, 'm')): g[1][x] = c
    return '\n'.join(''.join(r) for r in g)
def apply(S):
    for n, k in NEW.items():
        o = S[n] = dict(k); h = o['skin']; v = int(h[:2], 16) * .3 + int(h[2:4], 16) * .59 + int(h[4:], 16) * .11
        o['tone'] = next((t for lim, t in ((62, 1), (80, 2), (98, 3), (122, 4), (150, 5), (172, 7)) if v < lim), 8)
        o['map'] = georges() if n.startswith('David') else brewster() if n == 'Jalen Brewster' else tidy(o['map'])
