"""Dreads drawn loc by loc from the photo: Makai Lemon and Princewill Umanmielen."""
from hand27h import _mix
L = [ # each loc: (row, column) from the root to the tip, back ones first
 [(20, 9), (24, 9), (27, 8), (30, 8)], [(19, 8), (22, 7), (25, 7), (28, 6), (32, 6)], [(9, 8), (12, 7), (18, 7), (21, 6), (24, 5), (27, 4), (31, 4)], [(6, 8), (9, 7), (11, 6), (16, 6), (18, 5), (21, 4), (24, 3), (27, 2), (30, 2)]]
R = [
 [(20, 22), (23, 22), (26, 23), (31, 23)], [(18, 23), (21, 24), (25, 24), (28, 25), (31, 25)], [(9, 23), (13, 24), (17, 24), (20, 25), (23, 26), (27, 27), (32, 27)], [(6, 23), (9, 24), (12, 25), (17, 25), (19, 26), (22, 27), (25, 28), (28, 29), (30, 29)]]
TOP = {1: [(12, 'm'), (15, 'mk'), (18, 'k')], 2: [(11, 'mkKmkmKkmk')], 3: [(10, 'mKkmkKkmkKmk')], 4: [(9, 'mkKkmkkmkkKkmk')], 5: [(8, 'mkmkkkkkkkkkkmkm')], 6: [(8, 'kmkf........fkmk')], 7: [(8, 'kkf..........fkk')], 8: [(8, 'kf'), (22, 'fk')], 9: [(8, 'kf'), (22, 'fk')], 10: [(8, 'kg'), (22, 'gk')], 11: [(8, 'kg'), (22, 'gk')], 12: [(8, 'k'), (23, 'k')], 13: [(8, 'k'), (23, 'k')]}
def line(p):
    out = []
    for (a, x), (b, z) in zip(p, p[1:]):
        for y in range(a, b): out.append((y, round(x + (z - x) * (y - a) / (b - a))))
    return out + [p[-1]]
def lemon():
    g = [['.'] * 32 for _ in range(36)]
    for y, q in TOP.items():
        for x, s in q:
            for i, c in enumerate(s):
                if c != '.': g[y][x + i] = c
    for side, step in ((L, 1), (R, -1)):
        P = [line(p) for p in side]; at = [dict(p) for p in P]
        for y in range(7, 29): # the shadow behind and between them
            xs = [a[y] for a in at if y in a]
            if xs:
                for x in range(min(xs), max(xs) + 1):
                    if g[y][x] == '.': g[y][x] = 'k'
        for n, p in enumerate(P):
            for y, x in p: g[y][x] = 'K' if y < p[-1][0] - 1 and (y + n * 2 + (step < 0)) % 3 == 0 else 'm'
    for y in (18, 19): g[y][8] = g[y][23] = 'k' # under his ears
    return '\n'.join(''.join(r) for r in g)
def at(P, y):
    a = max(p for p in P if p[0] <= y); b = min((p for p in P if p[0] >= y), default=a)
    return a[1] if a[0] == b[0] else a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])
def princewill(): # long, straight, fanning out from his hairline and closing in at his neck
    g = [['.'] * 32 for _ in range(36)]
    OUT = [(1, 2), (2, 5), (3, 7), (4, 8), (5, 9), (8, 10), (12, 11), (16, 12), (20, 13), (24, 14), (28, 15), (35, 15)]; IN = [(1, 0), (5, 0), (6, 5), (7, 6), (8, 7), (22, 7), (23, 6), (35, 6)]
    for right in (0, 1):
        for y in range(1, 36):
            o, i = round(at(OUT, y)), round(at(IN, y))
            def loc(d): return (o - 1 - d) // 2 if y > 5 else (d + 20 - max(0, 5 - y) // 2) // 2
            for d in range(i, o):
                n = loc(d); last = (34, 32, 35, 33, 31)[(n + right * 2) % 5] if y > 6 else 99
                if y > last: continue
                edge = (o - 1 - d) % 2 == 1 if y > 5 else d + 1 < o and loc(d + 1) != n
                x = 16 + d if right else 15 - d
                g[y][x] = 'k' if edge else 'K' if (y + n * 2 + right) % 5 in (0, 1) else 'm'
    g[1] = ['.'] * 32
    for x, c in ((12, 'm'), (13, 'k'), (16, 'k'), (17, 'm'), (18, 'k')): g[1][x] = c # the knots on top
    return '\n'.join(''.join(r) for r in g)
def apply(S):
    o = S['Princewill Umanmielen']; o.update(map=princewill(), hr='0b090a', hl='39343a'); o['pal'] = dict(m='252124')
    o = S['Makai Lemon']; o.update(map=lemon(), hr='0f0b0a', hl='48382f', ears=4, bm=(17, ['.sss', '...s', '', '', '', '', 'bbs', 'bb']))
    o['pal'] = dict(m='2d2320', f=_mix(o['skin'], '100c0c', .6), g=_mix(o['skin'], '100c0c', .3))
