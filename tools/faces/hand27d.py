"""Redone one at a time on the photo grid after a second look."""
from hand27 import half
from hand27b import tidy, W, G
def put(rows): # {row: [(first column, letters), ...]}
    out = []
    for y in range(max(rows) + 1):
        r = ['.'] * 32
        for x, s in rows.get(y, []):
            for i, c in enumerate(s):
                if c != '.': r[x + i] = c
        out.append(''.join(r))
    return '\n'.join(out)
def ropes(cols, light=3, extra=()): # {column: (top row, bottom row)}: every column is its own strand
    g = [['.'] * 32 for _ in range(28)]
    for x, (a, b) in cols.items():
        for y in range(a, b + 1): g[y][x] = 'K' if x % light == 1 and (y + x) % 5 not in (3, 4) else 'k'
    for x, y, c in extra: g[y][x] = c
    return '\n'.join(''.join(q) for q in g)
AGAIN = {
'Chris Olave': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='c07f52', tone=5, eye='almond', nose='mid', brow='line', bw=3, lips=2, mus='thin', beard='full', extra=[(x, y, 'c07f52' if x in (10, 21) else '96603d') for y in (14, 15, 16, 17) for x in (9, 10, 21, 22)] + [(9, 18, '96603d'), (22, 18, '96603d'), (10, 18, 'c07f52'), (21, 18, 'c07f52'), (10, 19, '96603d'), (21, 19, '96603d')], hr='110e0e', hl='302a29', pal=dict(W='f4f6fa', w='c3ccd8', n='9aa6b4'), clean=1, map=half([
 'kkkk', 'kkkkkk', 'WWkkkkkk', 'WWWWkkkk', 'WWWWWWkkk', 'WWWWWWkkk', 'wwwWWWWkk', '...wwWWkk', '.....wWk', '......wk', '.......k'], 2, .3)),
"De'Von Achane": dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='81523a', tone=3, eye='almond', nose='broad', brow='line', bw=3, lips=2, mus='thin', ear=W, extra=[(x, 24, '35211a') for x in range(12, 20)] + [(x, 23, '4a2e22') for x in (11, 12, 19, 20)] + [(x, 22, '4a2e22') for x in (10, 21)], hr='15100e', hl='2b211d', pal=dict(f='4a2f22'), clean=1, map=half([
 'kkkk', 'kkkkkk', 'kkkkkkk', '...kkkk', '.....kkk', '......kk', '......fk', '......fk', '.......f'], 4, .2)),
'Jaxson Dart': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='eab08c', tone=7, eye='slim', iris='7a9ab0', nose='slim', bridge=1, brow='line', bw=2, browc='6b4526', mouth='grin', lips=1, blush=1, chain='d8d3b0', hr='38230f', hl='754a22', pal=dict(y='bd8a42'), clean=1, map=put({
 2: [(12, 'yKkkkkkkK')], 3: [(10, 'yKyKkkkkkkKk')], 4: [(8, 'KyyKyKkkkkkKkkkk')], 5: [(7, 'KyKyyKyKkkKkkkKkkk')], 6: [(7, 'yKyKyyKyKkkkKkkkKk')], 7: [(6, 'KyKyKyKyK'), (16, 'kkKkkkKkkk')], 8: [(6, 'yKyKyKy'), (18, 'kKkkkKkk')], 9: [(6, 'KyKyK'), (20, 'kKkkKk')],
 10: [(6, 'yKyK'), (22, 'kKkk')], 11: [(6, 'KyK'), (23, 'kkK')], 12: [(7, 'yK'), (23, 'kk')], 13: [(7, 'K'), (24, 'k')], 14: [(7, 'k'), (24, 'k')], 16: [(7, 'k'), (24, 'k')], 15: [(7, 'K'), (24, 'k')], 17: [(6, 'kKk'), (23, 'kkk')], 18: [(6, 'Kkk'), (23, 'kKk')], 19: [(6, 'kKk'), (23, 'kkK')], 20: [(6, 'kkK'), (23, 'Kkk')], 21: [(7, 'kk'), (23, 'kk')], 22: [(8, 'k'), (23, 'k')]})),
'Jalen Carter': dict(w=7, chin=24, ears=0, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='a56c47', tone=4, eye='slim', nose='broad', brow='line', bw=2, mouth='big', lips=2, mus='thin', bm=(17, ['......b', '......b', '......b', '.....bb', '....bb', '...bbb', 'bbbbb', 'bbbb']), hr='131010', hl='4a3f3a', map=ropes({
 4: (9, 11), 5: (8, 15), 6: (6, 12), 7: (5, 19), 8: (4, 22), 9: (4, 12), 10: (3, 11), 11: (3, 8), 12: (3, 9), 13: (3, 8), 14: (3, 11), 15: (3, 12), 16: (3, 6), 17: (3, 6), 18: (3, 6), 19: (3, 8), 20: (3, 9), 21: (3, 11), 22: (4, 12), 23: (4, 22), 24: (5, 16), 25: (6, 20), 26: (7, 13), 27: (9, 15)}, 2)),
'Fred Warner': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='b97a4c', tone=5, eye='squint', nose='mid', brow='line', bw=3, mouth='big', lips=2, mus='thin', beard='short', hr='15100f', hl='4a3024', pal=dict(f='5a3b28', g='7f5537', h='9d6840'), clean=1, map=ropes({
 6: (6, 8), 7: (4, 9), 8: (3, 7), 9: (3, 7), 10: (1, 7), 11: (2, 7), 12: (1, 6), 13: (0, 6), 14: (1, 6), 15: (0, 6), 16: (0, 6), 17: (1, 6), 18: (0, 6), 19: (1, 6), 20: (1, 7), 21: (2, 7), 22: (1, 7), 23: (3, 7), 24: (3, 8), 25: (5, 7)}, 3,
 [(9, y, c) for y, c in ((8, 'f'), (9, 'f'), (10, 'g'), (11, 'g'), (12, 'h'))] + [(22, y, c) for y, c in ((8, 'f'), (9, 'f'), (10, 'g'), (11, 'g'), (12, 'h'))])),
'Quenton Nelson': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='e3b192', tone=7, eye='almond', nose='mid', bridge=1, brow='line', bw=3, browc='3a281e', lips=1, mus='full', beard='short', bc='k', chain='c9a13c', hr='1f1917', hl='453a35', clean=1, map=half([
 'kKkk', 'KkkKkk', 'kKkkKkk', '....KkK', '.....kkk', '......kk', '......Kk', '......kk', '.......k', '........k', '........k', '........k', '........k', '........kk', '.......kkK', '.......kKkk', '.......KkkKk', '.......kkKkk', '.......kKk.k', '........k.k'], 3)),
'Sam Cosmi': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='ecc0a2', tone=8, eye='slim', nose='mid', bridge=1, brow='line', bw=3, browc='2a1d16', lips=1, mus='thin', beard='big', extra=[(x, y, 'ecc0a2' if x in (10, 21) else 'b9886a') for y in (14, 15, 16) for x in (9, 10, 21, 22)], hr='15100f', hl='3b2c27', clean=1, map=half([
 'kkKk', 'KkkkKk', 'kKkkkKk', '....Kkk', '.....kk', '......k', '......kk', '......kk', '.......k', '........k', '........k', '........k', '.......kk', '.......kkk', '.......kKkk', '.......kkKkk', '.......KkkKkk', '.......kKkkKk', '......kkkKkkk', '......kkkkKkkk', '......kkKkkKkk', '......kkkKkkKk', '.......kkkKkkKk', '........k.kKk.k', '..........k.k'], 3)),
'Carson Schwesinger': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3], skin='f0c3a6', tone=8, eye='slim', iris='5f92b8', nose='mid', bridge=1, brow='line', bw=2, browc='9a7040', mouth='big', lips=1, blush=1, hr='5e3c1c', hl='a37030', pal=dict(y='e0b45e'), clean=1, map=put({
 1: [(12, 'KyKKyyKK')], 2: [(10, 'KyyKKyKyyKKy')], 3: [(8, 'KyyKyyKKyKyyyKKyK')], 4: [(7, 'KyyKKyyKKkKyyKKyyKK')], 5: [(6, 'KyKKKyyKKkkKKyyKKyyK')], 6: [(6, 'yyKkKyyKKkkKKyyKKyyK')], 7: [(5, 'KyKkKyyK'), (19, 'KKyyKkyK')], 8: [(5, 'yKkKyyK'), (20, 'KyyKkyK')], 9: [(5, 'KkkKyK'), (21, 'yyKkKK')],
 10: [(4, 'kkKkKK'), (21, 'KyKkkk')], 11: [(3, 'kkkKkkK'), (22, 'KKkkkkk')], 12: [(4, 'kKkkk'), (23, 'kkKkk')], 13: [(4, 'kkKk'), (24, 'kKkk')], 14: [(5, 'kkk'), (24, 'kkk')], 15: [(6, 'kk'), (24, 'kk')], 16: [(6, 'kk'), (24, 'kk')], 17: [(6, 'kkk'), (23, 'kkk')], 18: [(7, 'Kk'), (23, 'kK')], 19: [(7, 'kk'), (23, 'kk')], 20: [(8, 'k'), (23, 'k')]})),
'Andrew Thomas': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='9c5c36', tone=4, eye='squint', nose='broad', brow='curve', bw=2, mouth='big', lips=2, mus='thin', bm=(16, ['......b', '......bb', '.....bbb', '.....bbb', '.....bbb', 'bs..bbbb', 'bbbbbbb', 'bbbbbbb', 'bbbbbb', 'bbbb']), hr='17100e', hl='2b1f1a', pal=dict(f='4c2c1c', g='6f4229'), clean=1, map=half([
 'kkk', 'fkkkk', '.gfkkk', '....fkk', '.....fk', '......k', '......k', '......f', '......f'], 4)),
'Jeffery Simmons': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='a96f4c', tone=4, eye='almond', nose='broad', brow='curve', bw=3, mouth='big', lips=2, mus='full', bm=(16, ['......b', '......bb', '.....bbb', '....bbbbb', '....bbbbb', 'bs.bbbbbb', 'bbbbbbbbb', 'bbbbbbbb', 'bbbbbbbb', 'bbbbbbb', 'bbbbb', 'bb']), hr='12100f', hl='322a27', pal=dict(f='5d3d2b'), clean=1, map=half([
 'kk.k', 'kkkkkk', 'kkkkkkk', '...kkkk', '.....kkk', '......kk', '......k', '......f', '......f'], 3, .3)),
'Josh Hines-Allen': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='81492d', tone=3, eye='almond', nose='mid', brow='line', bw=1, mouth='big', lips=2, mus='split', bm=(17, ['......b', '......b', '.....bb', '.....bb', '...bbb', 'bbbbbb', 'bbbbb', 'bbbb', 'b']), extra=[(16, 19, 'b3a19a')], hr='0f0c0c', hl='2f2725', pal=dict(f='4b2b1c'), clean=1, map=half([
 'kkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '...kkkkk', '.....kkk', '......kk', '......kk', '......fk', '......fk'], 2, .3)),
'Kevin Dotson': dict(w=8, chin=24, cut=[8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4], skin='583a2c', tone=1, eye='squint', nose='broad', brow='angle', bw=3, mouth='big', lips=2, mus='split', bm=(18, ['.......b', '.......bb', '.......bb', '......bbb', '.....bbb', 'bbbbbbbb', 'bbbbbbb', 'bbbbb']), extra=[(16, 19, 'a8968f')], hr='0c0a0a', hl='241d1b', pal=dict(f='33211a'), clean=1, map=half([
 'kkkkk', 'kkkkkkk', '.kkkkkkk', '....kkkk', '......kk', '.......k', '.......k', '.......f', '.......f'], 4, .15)),
'Brian Burns': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 4, 3], skin='8f4e33', tone=3, eye='almond', nose='mid', brow='line', bw=3, mouth='big', lips=2, mus='thin', ear=W, bm=(16, ['......b', '......b', '.....bb', '....bbb', '....bbb', 'b...bbb', 'bbbbbbb', 'bbbbbb', 'bbbbb', 'bbbb', 'bb']), hr='0e0c0c', hl='312927', clean=1, map=half([
 'kk.kk', 'kkkkkkk', 'kkkkkkkk.k', 'kkkkkkkkk', 'kkkkkkkkk', '.....kkkkk', '.....kkkk', '.....kkkkk', '......kkk', '......kkk', '......kk', '.......k'], 1, .32)),
'Darnell Wright': dict(w=8, chin=24, cut=[8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4], skin='c98c66', tone=5, eye='almond', nose='broad', brow='line', bw=3, browc='1a110d', lips=2, mus='thin', bc='b', ear=W, bm=(16, ['.......b', '......bb', '.....bbb', '.....bbb', '....bbbb', 's..bbbbb', 'bbbbbbbb', 'bbbbbbb', 'bbbbbb', 'bbbb']), hr='0d0b0b', hl='292321', pal=dict(f='5d4030', g='8d6047'), clean=1, map=half([
 'kkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkk', '..k..kkkk', '......kfk', '.......f', '.......f', '.......g'], 1, .18)),
'Trent Williams': dict(w=8, chin=24, cut=[8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4], skin='a5683f', tone=4, eye='slim', nose='broad', brow='curve', bw=3, mouth='grin', lips=2, mus='full', ear=W, chain='d8dce2', neck=1, bm=(15, ['.......b', '......bb', '....bbbb', '....bbbb', '....bbbb', '....bbbb', '.bbbbbbb', 'bbbbbbbb', 'bbbbbbb', 'bbbbbbb', 'bbbbb', 'bbb']), hr='0c0a0a', hl='262120', pal=dict(f='4a2c1b', g='74472b'), clean=1, map=half([
 'kkkk', 'kkkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '......kk', '......fk', '.......f', '.......f', '.......g'], 1, .16)),
'Jordan Mailata': dict(w=8, chin=24, cut=[8, 8, 8, 8, 8, 8, 8, 8, 7, 6, 4], skin='b97a52', tone=5, eye='squint', nose='broad', brow='slab', bw=3, lid=0, mouth='big', lips=1, mus='full', bm=(17, ['.......b', '......bb', '.....bbb', '....sbbb', 'b...bbbb', 'bb.bbbbb', 'bbbbbbb', 'bbbbbb', 'bbbb']), hr='0f0d0d', hl='3a3230', clean=1, map=half([
 '.kk.k', 'kkkkkk.k', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'k.kk.kkkkk', '.....kkkk', '......kkkk', '.......kk', '.......kkk', '.......kk', '........k'], 1, .42)),
'Cam Heyward': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='c47f57', tone=5, eye='squint', nose='broad', brow='curve', bw=3, mouth='big', lips=1, mus='full', bm=(16, ['......s', '......s', '.....ss', '.....sb', '....sbb', 'b..sbbb', 'bbbbbb', 'bbbbbb', 'bbbbb', 'bbb']), hr='141110', hl='453a36', pal=dict(f='5f3b28'), clean=1, map=half([
 'kk.kk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkk', 'kkkkkkkk', '.....kkk', '......kk', '......kk', '......fk', '......f', '......f'], 2, .46)),
'Devon Witherspoon': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='955c3d', tone=3, eye='slim', nose='mid', brow='line', bw=2, lips=2, mus='split', bm=(17, ['......b', '......b', '......b', '.....bb', '....bb', 's.bbbb', 'bbbbbb', 'bbbbb', 'bbbb']), hr='0c0a0a', hl='26201f', clean=1, map=half([
 'kkkk', 'kkkkkk', 'kkkkkkk', '..kkkkkk', '....kkkk', '.....kkk', '.....kkk', '.....kkk', '......kk', '......kk', '.......k'], 2, .2)),
'Jordyn Brooks': dict(w=7, chin=24, ears=5, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='a56a43', tone=4, eye='almond', nose='mid', brow='line', bw=3, lips=1, mus='full', ear=W, bm=(16, ['......s', '......b', '....bbb', '....bbb', '....bbb', 'bbbbbb', 'bbbbbb', 'bbbbbb', 'bbbbb', 'bbb']), hr='15100e', hl='33281f', pal=dict(f='53331f', g='7d4f31'), clean=1, map=half([
 'kkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', '..kkkkkk', '.....ffk', '......f', '......f', '......g', '......g'], 2, .3)),
}
def streaks(m): # Dart: sun-blond on his right side, dark on his left, everything swept off the part
    return '\n'.join(''.join('.' if c == '.' else ('y' if (2 * x + y) % 6 < 2 else 'K') if x < 14 and y < 13 else ('K' if (2 * x - y) % 7 < 2 else 'k') for x, c in enumerate(q)) for y, q in enumerate(m.split('\n')))
AGAIN['Jaxson Dart']['map'] = streaks(AGAIN['Jaxson Dart']['map'])
for _o in AGAIN.values(): _o['map'] = tidy(_o['map'])
