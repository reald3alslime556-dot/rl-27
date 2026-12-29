"""Long hair in college: locs and braids as real twisted strands with tapered, uneven ends, and new outlines where the old one was off."""
from hand27 import half
from hand27b import tidy
from hand27d import put
from hand27g import R
HAIRY = set('kKtTbBy')
def strands(m, drop=0, tip=None, dark=0):
    """m: his hair as drawn. Every lock is three pixels wide: the shadow between locks, then the lock with light catching each twist.
    drop: rows longer than before. tip: first row of the lighter ends."""
    g = [list(r.ljust(32, '.')) for r in m.split('\n')]; g += [['.'] * 32 for _ in range(36 - len(g))]; g = g[:36]
    for side in (0, 1):
        cs = [x for x in (range(0, 16) if not side else range(31, 15, -1)) if any(g[y][x] in HAIRY for y in range(36))]
        for a in range(0, len(cs), 3): # his locks from the outside in
            lock = cs[a:a + 3]; low = {x: max(y for y in range(36) if g[y][x] in HAIRY) for x in lock}; B = max(low.values())
            if B < 17: continue
            end = B + drop + (0, -2, 1, -1, 0, -2)[(a // 3 + side * 2) % 6]
            for i, x in enumerate(lock):
                if low[x] < 17: continue
                e = end - (0 if i == 1 or len(lock) == 1 else 1 if i == 2 else 2); e = min(35, e if low[x] >= B - 3 else low[x])
                for y in range(16, 36):
                    if y > e and g[y][x] in HAIRY: g[y][x] = '.'
                    elif low[x] < y <= e and g[y][x] == '.': g[y][x] = 'k'
    out = [r[:] for r in g]
    for y in range(36):
        for x in range(32):
            if g[y][x] not in HAIRY: continue
            d = x if x < 16 else 31 - x; n = d // 3; i = d % 3; t = (y + n * 2 + (x > 15)) % 4
            c = 'k' if i == 0 else 'K' if (i == 1 and t in (0, 1)) or (i == 2 and t == 2) else 'm'
            if tip and y >= tip + (n * 5 + (x > 15)) % 3: c = {'k': 'b', 'm': 't', 'K': 'T'}[c]
            out[y][x] = c
    return tidy('\n'.join(''.join(r) for r in out))
def close(m, cut, last=26):
    """Hair that hangs past his jaw sits against his neck, so nothing shows between the two."""
    g = [list(q) for q in m.split('\n')]
    for y in range(15, min(last + 1, len(g))):
        w = max(min(6, cut[0] - 1), cut[min(len(cut) - 1, y - 14)] if y < 25 else 0)
        for face, step in ((15 - w, -1), (16 + w, 1)):
            x = face; n = 0
            while 0 <= x < 32 and g[y][x] == '.' and n < 4: x += step; n += 1
            if n and n < 4 and 0 <= x < 32:
                for i in range(n): g[y][face + step * i] = 'k'
    for y in range(15, min(25, len(g))): # and no pinholes between the locks above his shoulders
        for xs in (range(1, 15), range(17, 31)):
            for x in xs:
                if g[y][x] == '.' and g[y][x - 1] != '.' and g[y][x + 1] != '.': g[y][x] = 'k'
    return '\n'.join(''.join(q) for q in g)
def sweep(m): # straight or wavy hair, combed out from the middle
    return '\n'.join(''.join(c if c == '.' else 'KmkmK'[((x if x < 16 else 31 - x) + y // 3) % 4] for x, c in enumerate(q)) for y, q in enumerate(m.split('\n')))
def curls(m, light=.34):
    from hand27 import _n
    return '\n'.join(''.join(c if c not in 'kK' else 'K' if _n(x // 2 + (y % 2), y, 'c') < light else 'k' for x, c in enumerate(q)) for y, q in enumerate(m.split('\n')))
NECK = ['Jeremiah Smith', 'Malachi Toney', 'DJ Pickett', 'LaDainian Fields', 'Princewill Umanmielen', 'Wayne Knight', "Trey'Dez Green", 'Dylan Riley', 'Dakorien Moore', 'Evan Tengesdahl', 'Sammy Omosigho', 'Bear Alexander', 'Ashton Hampton', 'Xavier Gilliam']
def _mix(a, b, f): return ''.join('%02x' % round(int(a[i:i + 2], 16) * (1 - f) + int(b[i:i + 2], 16) * f) for i in (0, 2, 4))
#            rows longer, first light row, (dark end, light end)
LOCS = {
'Jeremiah Smith': (1,), 'Malachi Toney': (2,), 'DJ Pickett': (5,), 'LaDainian Fields': (5,), 'Princewill Umanmielen': (6,), 'Wayne Knight': (2,),
"Trey'Dez Green": (1,), 'Dylan Riley': (2, 16, ('5d4028', '94683f')), 'Dakorien Moore': (0, 19, ('4a2d1e', '7a4e2e')), 'Evan Tengesdahl': (1,), 'Sammy Omosigho': (0,), 'Bear Alexander': (0,),
'Jesse Legree': (0,), 'Tobi Osunsanmi': (0,), 'Makilan Thomas': (0,), 'Xavier Gilliam': (0,), 'Ashton Hampton': (1,), 'Kelley Jones': (1,), 'David Stone': (0,), 'Colin Simmons': (0,), 'Michael Scott': (0,),
'DeSean Bishop': (0,), 'Umari Hatcher': (0,), 'Gio Lopez': (0,), 'Chris Cole': (0,), 'KJ Bolden': (0, 5, ('8a5e2b', 'd0a256')), 'Ryan Williams': (0,)}
SHAPE = {
'David Stone': dict(bm=(22, ['s', 'sss', 'ssss'])), "Trey'Dez Green": dict(bm=(21, ['s', 's.ss', 'bbbbs', 'bbbb'])), 'DJ Pickett': dict(mus='', bm=(17, ['bbb', '...b', '', '', '', 's', '....s', 'sssss'])),
'Ryan Williams': dict(map=put({
 2: [(13, 'kkkkkk')], 3: [(10, 'Rkkkkkkkkkkk')], 4: [(8, 'RRkkkkkkkkkkkkRR')], 5: [(7, 'RRkkkkkkkkkkkkkkRR')], 6: [(7, 'Rkkk..........kkkRR')], 7: [(7, 'Rkk'), (22, 'kkkR')], 8: [(7, 'kkk'), (22, 'kkkR')], 9: [(7, 'kk'), (22, 'kkkk')], 10: [(6, 'kkk'), (23, 'kkkk')], 11: [(7, 'kk'), (23, 'kkkk')], 12: [(7, 'kk'), (23, 'kkk')], 13: [(7, 'k'), (23, 'kkk')], 14: [(23, 'kkk')], 15: [(23, 'kkkk')], 16: [(24, 'kkk')], 17: [(24, 'kkk')], 18: [(24, 'kk')], 19: [(8, 'k'), (24, 'kk')], 20: [(8, 'k'), (24, 'k')], 21: [(8, 'k')], 22: [(8, 'k')]})),
'Chris Cole': dict(map=put({
 1: [(17, 'kk')], 2: [(12, 'kkkkkkkkkk')], 3: [(9, 'kkkkkkkkkkkkkkk')], 4: [(8, 'kkkkkkkkkkkkkkkkkk')], 5: [(7, 'kkkkkkkkkkkkkkkkkkk')], 6: [(6, 'kkkkkkkkkkkkkkkkkkkkk')], 7: [(6, 'kkkkkkk.kk.kk.kkkkkkkkk')], 8: [(5, 'kkkkkkk..kk.kk..kkkkkkkk')], 9: [(5, 'kkk.kkk..k..kk..kkkkkkk')], 10: [(5, 'kk.kkk...k...k...kkkkkkk')], 11: [(7, 'kkk'), (22, 'kkkkkk')], 12: [(6, 'kkkk'), (22, 'kkk.kk')], 13: [(6, 'kkk'), (23, 'kkkk')], 14: [(6, 'kkk'), (23, 'kkk')], 15: [(6, 'kkk'), (23, 'kkk')], 16: [(7, 'kk'), (23, 'kkk')], 17: [(7, 'kk'), (23, 'kk')], 18: [(7, 'kk'), (23, 'kk')], 19: [(8, 'kk'), (23, 'k')], 20: [(8, 'k')]})),
'KJ Bolden': dict(map=R(6, '10-16 6-21 4-22 3-20 3-10 3-7 3-6 2-5 2-5 2-4 2-4 2-5 2-5 3-6 3-7 3-10 4-20 5-22 6-21 9-16')),
'Jesse Legree': dict(hr='11141b', hl='303a4c'), 'Tobi Osunsanmi': dict(hr='121515', hl='343d3c'),
# not locs: curls, waves and mullets
'Shadre Hurst': dict(bm=(21, ['s', 'bbs', 'bbbs', 'bb']), map=half(['kkkkk', 'kkkkkkk', 'kkkkkkkk', '.kkkkkkkk', '...kkkkkk', '.....kkkk', '......kkk', '......kkk', '......kkk', '.......kk', '.......kk', '........k', '........k', '........k', '........k', '........k', '.......kk', '.......kk', '.......kk', '.......kk', '........k'], 2, .3)),
'Xavier Lewis': dict(ears=3, map=half(['kkkkk', 'kkkkkkk', 'ffffkkkk', '....fkkk', '.....fkk', '.....fkk', '......kk', '......kk', '......fk', '......fk', '......fk', '', '', '........k', '.......kk', '.......kkk', '.......kkk', '.......kkk', '.......kk', '.......k'], 3, .18)),
'Greg Johnson': dict(hr='6a4229', hl='a06c45', pal=dict(m='845538'), map=put({
 1: [(13, 'mKmKmm')], 2: [(11, 'mKKmkKKmKm')], 3: [(9, 'mKKmKk.kKmKKmk')], 4: [(8, 'mKKmK.....mKKmkk')], 5: [(8, 'KKmK........KmKk')], 6: [(7, 'mKKm..........mKmk')], 7: [(7, 'KKm............mKk')], 8: [(7, 'KKm'), (22, 'mKk')], 9: [(6, 'mKKm'), (22, 'mKmk')], 10: [(6, 'KKm'), (22, 'mmKk')], 11: [(6, 'KKm'), (23, 'mKk')], 12: [(6, 'mKk'), (23, 'mKkk')], 13: [(5, 'mKm'), (24, 'mKk')], 14: [(6, 'mk'), (24, 'Kk')], 15: [(7, 'mk'), (23, 'mKk')], 16: [(7, 'mk'), (23, 'mk')], 17: [(8, 'k'), (23, 'mk')], 18: [(8, 'k'), (23, 'Kk')], 19: [(23, 'mk')], 20: [(23, 'k')]})),
'Luke Reynolds': dict(ears=4, hr='4a3020', hl='96693d', pal=dict(m='6e4a2c'), map=put({
 3: [(13, 'mKKmKm')], 4: [(11, 'mKmKKmKmkm')], 5: [(9, 'kmKmKKmKKmkmkk')], 6: [(8, 'kmKKmKmKKmKmkmkk')], 7: [(8, 'mKKmKK.KmKKmKmkk')], 8: [(8, 'mKmKK....mKKmkmk')], 9: [(8, 'mKmK.......mKmkk')], 10: [(8, 'kmk'), (21, 'mkk')], 11: [(8, 'km'), (22, 'kk')], 12: [(8, 'k'), (23, 'k')], 14: [(7, 'k'), (24, 'k')], 15: [(6, 'mk'), (24, 'km')], 16: [(5, 'mKk'), (24, 'kKm')], 17: [(5, 'KmKk'), (23, 'kmKmk')], 18: [(5, 'mKmk'), (23, 'kKmKk')], 19: [(5, 'kmKk'), (23, 'kmKk')], 20: [(6, 'Kmk'), (23, 'kKm')], 21: [(6, 'kmk'), (23, 'kmk')], 22: [(7, 'kk'), (23, 'kk')]})),
'Tony Rojas': dict(map=half(['k.kk.k', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', '..kkkkkkkk', '....kkkkkk', '.....kkkkkk', '......kkkkk', '......kkkkk', '.......kkkk', '.......kkkk', '.......kkkkk', '........kkkk', '........kkk', '........kkkk', '........kkkk', '........kkk', '.......kkkk', '.......kkk', '.......kk', '.......k'], 0, .42)),
'Ty Benefield': dict(map=half(['kkkkk', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', '..kkkkkkkkk', '...kkkkkkkk', '....kkkkkkkk', '.....kkkkkkk', '......kkkkkk', '......kkkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkkk', '.......kkkk', '.......kkkk', '.......kkk', '.......kkk', '.......kk'], 0, .26)),
'Ben Roberts': dict(map=put({
 1: [(13, 'kK.kKk')], 2: [(11, 'kKkkKkkKkk')], 3: [(10, 'kKkkKkkKkkKk')], 4: [(9, 'kkKkkKkkKkkKkk')], 5: [(9, 'kKkkkk.kKk.kKkk')], 6: [(9, 'kkk........kkkk')], 7: [(9, 'kk'), (21, 'kkk')], 8: [(9, 'kk'), (22, 'kkk')], 9: [(9, 'k'), (22, 'kk')], 10: [(8, 'kk'), (22, 'kk')], 11: [(8, 'kk'), (22, 'kk')], 12: [(9, 'k'), (22, 'k')], 14: [(6, 'k'), (25, 'k')], 15: [(6, 'k'), (25, 'k')], 16: [(5, 'Kkk'), (24, 'kkK')], 17: [(6, 'kKk'), (23, 'kKk')], 18: [(7, 'kk'), (23, 'kk')], 19: [(7, 'k'), (24, 'k')]})),
}
def apply(S):
    for n, k in SHAPE.items(): S[n].update(k)
    for n, a in LOCS.items():
        o = S[n]; o['map'] = strands(o['map'], *a[:2]); p = dict(o.get('pal') or {})
        if n == 'KJ Bolden': o['hl'] = '3a2a20'
        p['m'] = _mix(o['hr'], o['hl'], .45)
        if len(a) > 2: p['t'], p['T'] = a[2]; p['b'] = _mix(a[2][0], '0c0806', .38)
        o['pal'] = p
    for n in NECK: S[n]['map'] = close(S[n]['map'], S[n]['cut'])
    for n in ('Greg Johnson', 'Luke Reynolds'): S[n]['map'] = sweep(S[n]['map'])
    S['Matayo Uiagalelei']['map'] = curls(S['Matayo Uiagalelei']['map'])
