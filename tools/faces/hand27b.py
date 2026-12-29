"""More stars drawn by hand on the photo grid (see hand27.py). These replace the older notes on the man completely."""
from hand27 import half, _n
W, G = 'f4f4f6', 'e2b33c'
def mk(ch, row): return ''.join(ch(i) if c == '#' else c for i, c in enumerate(row))
def loc(rows, a, start, tips=None): # colored locs: '#' becomes strands, tips from that row on
    out = []
    for r, row in enumerate(rows):
        y = start + r
        out.append(mk(lambda i: ('y' if tips and y >= tips and a[(i + y // 4) % len(a)] in 'Bb' and (i * 7 + y * 3) % 5 < 3 else a[(i + y // 4) % len(a)]), row))
    return out
def zig(rows, start): # Garrett's band: one black zigzag running through the cream, following the curve of the band
    drop = [0, 0, 0, 0, 1, 2, 4, 6]
    return [mk(lambda i: 'z' if i < 8 and start + r - drop[i] in ((1, 2, 1, 0)[i % 4] + 5,) else 'w', row) for r, row in enumerate(rows)]
MORE = {
'Jahmyr Gibbs': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='965f3c', tone=3, eye='almond', nose='mid', brow='curve', bw=3, lips=3, chain='e8ebf0', ear=W, hr='110c0c', hl='352a28', pal=dict(g='d2cfd6', h='a29fa8', b='2f9fe0'), clean=1, map=half([
 'kkkkk', 'bbggggk', 'gbbggggk', 'ggggggggk', 'hhhggggg', '...hhggg', '.....hhg', '......hg', '.......h', '.......kk', '........k', '........k', '........k', '.......kk', '.......kk', '.......kk', '......kk', '......kkk', '.......kk', '.......kkk', '........k.k', '.........kk', '..........kk', '...........k'], 4)),
'Zay Flowers': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='9c5f38', tone=3, eye='squint', nose='mid', brow='arch', bw=1, mouth='big', lips=2, ear=W, hr='0e0b0b', hl='2e2624', map=half([
 '..kk', 'kkkkkk.k', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', '...kkkkkkkkk', '.....kkkkkkk', '......kkkkkkk', '.......kkkkkkk', '.......kkkkkk', '.......kkkkkkk', '.......kkkkkk', '........kkkkk', '........kkkk', '........kkk', '.........k'], 1, .28)),
'Ashton Jeanty': dict(w=6, chin=24, ears=0, cut=[6, 6, 6, 6, 6, 6, 5, 5, 5, 4, 3], skin='854f38', tone=3, eye='almond', nose='mid', brow='line', bw=2, lips=3, mus='split', beard='chin', hr='14100f', hl='332824', pal=dict(b='5b3019', B='91551f', y='c88734'), map=half(
 ['kkkk', 'kkkkkk', '..kkkkk', '...kkkkk', '....kkkkk', '.....kkkk', '.....kkkkk'] + loc(['.....k####', '......####', '......####', '......####', '......####', '......#####', '......#####', '......#####', '.....######', '.....######', '.....#######', '.....#######', '.....#######', '.....#######', '.....#######', '.....#######', '.....########', '......#######', '......##.####', '.......#.#.##', '.......#...#'], 'bBbk', 10, 24), 3, locs=1)),
'Sauce Gardner': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='9a5f38', tone=3, eye='hood', nose='mid', brow='curve', bw=2, mouth='grin', lips=2, ear=W, neck=1, hr='12121a', hl='2f2f3c', map=half([
 '.kkkkk', 'kkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkkk', '....kkkkkkk', '......kkkkkk', '.......kkkk', '.......kkkkk', '.......kk.k', '........kk', '.........k'], 1, .36)),
'C.J. Stroud': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='c58558', tone=5, eye='round', nose='mid', brow='line', bw=3, mouth='grin', lips=2, beard='stub', mus='split', ear=W, hr='0f0c0c', hl='302826', map=half([
 'kkkkk', 'kkkkkkk', 'kkkkkkkk', 'kkkkkkkkk', '....kkkkk', '......kkkk', '.......kkk', '.......kk', '.......kk', '.......kk', '.......k'], 3, .34)),
'Myles Garrett': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='8a5733', tone=3, eye='squint', nose='broad', brow='curve', bw=2, mouth='big', lips=2, mus='full', beard='short', hr='0e0b0b', hl='2f2725', pal=dict(w='d9d4c4', z='17171c'), clean=1, map=half(
 ['kkkk', 'kkkkkk', 'kkkkkkkk'] + zig(['####kkkk', '#####kkk', '######kk', '...####k', '.....###', '......##', '.......#', '.......#'], 5), 2, .3)),
'Jaxon Smith-Njigba': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 4], skin='d2925f', tone=6, eye='almond', nose='mid', brow='curve', bw=2, lips=2, mus='thin', beard='goatee', edge=1, hr='0f0c0b', hl='2d2522', map=half([
 'kkkk', 'kkkkkk', 'kkkkkkkk', 'kkkkkkkkk', '.....kkkk', '......kkk', '.......kk', '.......kk', '.......kk', '.......kk', '.......k'], 3, .26)),
'Scooter Jackson': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3], skin='8a5234', tone=2, eye='almond', nose='broad', brow='curve', bw=2, mouth='big', lips=2, hr='0d0b0d', hl='2b262b', map=half([
 'kkkkkkkkkk.k', 'kkkkkkkkkkkk', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', '..kkkkkkkkkkkkk', '....kkkkkkkkkk', '......kkkkkkkkk', '.......kkkkkkkk', '.......kkkkkkk', '.......kkkkkkkk', '........kkkkkk', '........kkkkkkk', '........kkkkkk', '........kkkkk.k', '........kkkk', '.........kk.k'], 0, .34)),
'Nate Sheppard': dict(w=7, chin=23, cut=[7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='b9754a', tone=5, by=11, eye='almond', nose='broad', brow='line', bw=2, lips=2, mus='split', beard='chin', ear=W, hr='110d0c', hl='3a2c27', map=half([
 '.kkkk.k', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkkk', '.kk.kkkkkkkkk', '....k.kkkkkkkk', '......kkkkkkk', '.......kkkkkkk', '........kkkkk', '........kkkkk', '........kkkk', '.........k.k'], 1, .4)),
'Kingston Lopa': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='b98452', tone=5, eye='almond', nose='mid', brow='curve', bw=3, lips=2, mus='thin', beard='goatee', ear=G, hr='110e0d', hl='3b2f28', clean=1, map=half([
 'kkkkk', 'kkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkk', 'k.kkkkkkkkk', '.k..k.kkkkkk', '.......kkkk', '.......kkkkk', '.......kkk', '........k.k', '.........k'], 3, .36)),
'Leonard Moore': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='8f5a3e', tone=3, eye='round', nose='mid', brow='curve', bw=3, mouth='grin', lips=2, mus='thin', beard='chin', ear=W, hr='16121a', hl='383040', map=half([
 'kkkk.k', 'kkkkkkk', 'kkkkkkkkk', 'kkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk', '....kkkkkk', '......kkkkk', '.......kkkk', '.......kkkkk', '.......kkkk', '........kkk', '........kkk', '........kk', '.........k'], 1, .36)),
'KJ Bolden': dict(w=7, chin=24, ears=0, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='a9683f', tone=4, eye='round', nose='broad', brow='line', bw=3, mouth='big', lips=2, mus='thin', hr='17110f', hl='2e2320', pal=dict(b='7d5327', B='b8863f', y='d3a65c'), map=half(
 ['kkk', 'kkkkb'] + loc(['.kk###', '....####', '.....####', '......###', '......###', '......####', '.......###', '.......###', '.......###', '.......###', '.......###', '.......###', '.......###', '.......####', '.......###', '......####', '......##.#', '.......#.#', '.........#'], 'bBy', 5), 3)),
'Earnest Greene': dict(w=8, chin=24, cut=[8, 8, 8, 8, 8, 8, 7, 7, 6, 5, 3], skin='77482c', tone=2, eye='round', nose='broad', brow='arch', bw=2, mouth='big', lips=2, hr='0f0c0b', hl='33271f', map=half([
 '.k..k.k', 'kkkkkkkk.k', 'kkkkkkkkkkk', 'kkkkkkkkkkkk.k', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkkk.k', '.....kkkkkkkk', '.......kkkkkk', '........kkkkkk', '........kkkk', '........kkkk.k', '.........kk', '.........k'], 0, .34)),
'Luke Reynolds': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='efc6ad', tone=8, eye='slim', iris='7f9aa0', nose='slim', bridge=1, brow='line', bw=2, browc='6b4a2e', mouth='grin', lips=1, mus='split', blush=1, hr='4a3020', hl='8a6038', map=half([
 'kkkk', 'kkkkkk', 'kkKkkkkk', 'kKKkKkkk', 'KKkKKKkkk', '.K..KKKkk', '......KKk', '.......Kk', '.......kk', '........k', '........k', '........kk', '........kkk', '........Kkk', '........Kkkk', '.......kKkkk', '.......kkKkk', '......kkkKkk', '......kkKkkk', '......kkKkk', '.......kk.k'], 3)),
'Nolan Hauser': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 4], skin='e2b090', tone=7, by=11, eye='almond', iris='8a8a70', nose='slim', bridge=1, brow='line', bw=2, browc='5b3a20', lips=1, hr='4a2a12', hl='855426', pal=dict(y='ad7a3c'), map=half([
 'kkkkkk', 'kkkkkkkk', 'kkKkkkkkk', 'kKKkkKkkkk', 'KKKkKKkkkk', 'KyKkKyKkkk', 'KyKKKyKKkkk', 'yyKKyyKKkkk', 'y.KKy.KKkkK', '......KKkkK', '.......kkkKkk', '........kkKKk', '........kkk.k', '........kk', '........k'], 2)),
}

def tidy(m): # nothing floats beside his head
    q = m.split('\n'); on = lambda x, y: 0 <= y < len(q) and 0 <= x < 32 and q[y][x] != '.'
    return '\n'.join(''.join('.' if c != '.' and not any(on(x + a, y + b) for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1))) else c for x, c in enumerate(r)) for y, r in enumerate(q))
for _o in MORE.values(): _o['map'] = tidy(_o['map'])
