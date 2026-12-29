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
'Chris Olave': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='c07f52', tone=5, eye='almond', nose='mid', brow='line', bw=3, lips=2, mus='thin', beard='full', extra=[(x, y, 'c07f52' if x in (10, 21) else '96603d') for y in (14, 15, 16) for x in (9, 10, 21, 22)], hr='110e0e', hl='302a29', pal=dict(W='f4f6fa', w='c3ccd8', n='9aa6b4'), clean=1, map=half([
 'kkkk', 'kkkkkk', 'WWkkkkkk', 'WWWWkkkk', 'WWWWWWkkk', 'WWWWWWkkk', 'wwwWWWWkk', '...wwWWkk', '.....wWk', '......wk', '.......k'], 2, .3)),
"De'Von Achane": dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='81523a', tone=3, eye='almond', nose='broad', brow='line', bw=3, lips=2, mus='thin', ear=W, extra=[(x, 24, '35211a') for x in range(12, 20)] + [(x, 23, '4a2e22') for x in (11, 12, 19, 20)] + [(x, 22, '4a2e22') for x in (10, 21)], hr='15100e', hl='2b211d', pal=dict(f='4a2f22'), clean=1, map=half([
 'kkkk', 'kkkkkk', 'kkkkkkk', '...kkkk', '.....kkk', '......kk', '......fk', '......fk', '.......f'], 4, .2)),
'Jaxson Dart': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='eab08c', tone=7, eye='slim', iris='7a9ab0', nose='slim', bridge=1, brow='line', bw=2, browc='6b4526', mouth='grin', lips=1, blush=1, chain='d8d3b0', hr='38230f', hl='754a22', pal=dict(y='bd8a42'), clean=1, map=put({
 2: [(12, 'yKkkkkkkK')], 3: [(10, 'yKyKkkkkkkKk')], 4: [(8, 'KyyKyKkkkkkKkkkk')], 5: [(7, 'KyKyyKyKkkKkkkKkkk')], 6: [(7, 'yKyKyyKyKkkkKkkkKk')], 7: [(6, 'KyKyKyKyK'), (16, 'kkKkkkKkkk')], 8: [(6, 'yKyKyKy'), (18, 'kKkkkKkk')], 9: [(6, 'KyKyK'), (20, 'kKkkKk')],
 10: [(6, 'yKyK'), (22, 'kKkk')], 11: [(6, 'KyK'), (23, 'kkK')], 12: [(7, 'yK'), (23, 'kk')], 13: [(7, 'K'), (24, 'k')], 14: [(7, 'k'), (24, 'k')], 16: [(7, 'k'), (24, 'k')], 15: [(7, 'K'), (24, 'k')], 17: [(6, 'kKk'), (23, 'kkk')], 18: [(6, 'Kkk'), (23, 'kKk')], 19: [(6, 'kKk'), (23, 'kkK')], 20: [(6, 'kkK'), (23, 'Kkk')], 21: [(7, 'kk'), (23, 'kk')], 22: [(8, 'k'), (23, 'k')]})),
'Jalen Carter': dict(w=7, chin=24, ears=0, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4], skin='a56c47', tone=4, eye='squint', nose='broad', brow='line', bw=2, mouth='big', lips=2, mus='thin', beard='short', hr='131010', hl='4a3f3a', map=ropes({
 4: (9, 11), 5: (8, 15), 6: (6, 12), 7: (5, 19), 8: (4, 22), 9: (4, 12), 10: (3, 13), 11: (3, 10), 12: (3, 11), 13: (3, 8), 14: (3, 11), 15: (3, 12), 16: (3, 6), 17: (3, 6), 18: (3, 6), 19: (3, 8), 20: (3, 10), 21: (3, 13), 22: (4, 12), 23: (4, 22), 24: (5, 16), 25: (6, 20), 26: (7, 13), 27: (9, 15)}, 2)),
'Fred Warner': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='b97a4c', tone=5, eye='squint', nose='mid', brow='line', bw=3, mouth='big', lips=2, mus='thin', beard='short', hr='15100f', hl='4a3024', pal=dict(f='5a3b28', g='7f5537', h='9d6840'), clean=1, map=ropes({
 6: (6, 8), 7: (4, 9), 8: (3, 7), 9: (3, 7), 10: (1, 7), 11: (2, 7), 12: (1, 6), 13: (0, 6), 14: (1, 6), 15: (0, 6), 16: (0, 6), 17: (1, 6), 18: (0, 6), 19: (1, 6), 20: (1, 7), 21: (2, 7), 22: (1, 7), 23: (3, 7), 24: (3, 8), 25: (5, 7)}, 3,
 [(9, y, c) for y, c in ((8, 'f'), (9, 'f'), (10, 'g'), (11, 'g'), (12, 'h'))] + [(22, y, c) for y, c in ((8, 'f'), (9, 'f'), (10, 'g'), (11, 'g'), (12, 'h'))])),
}
def streaks(m): # Dart: sun-blond on his right side, dark on his left, everything swept off the part
    return '\n'.join(''.join('.' if c == '.' else ('y' if (2 * x + y) % 6 < 2 else 'K') if x < 14 and y < 13 else ('K' if (2 * x - y) % 7 < 2 else 'k') for x, c in enumerate(q)) for y, q in enumerate(m.split('\n')))
AGAIN['Jaxson Dart']['map'] = streaks(AGAIN['Jaxson Dart']['map'])
for _o in AGAIN.values(): _o['map'] = tidy(_o['map'])
