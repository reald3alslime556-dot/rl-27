"""Stars drawn by hand on the photo's own grid, where tracing was not good enough.
half: each row from the middle out, mirrored. full: the whole row. Letters: k dark hair, K light hair, the rest from pal."""
import zlib
def _n(x, y, *a): return ((zlib.crc32(b'%d,%d' % (x * 37 + 11, y * 91 + 5)) * 2654435761 >> 13) & 1023) / 1023
def half(rows, top=0, curl=0, locs=0): # curl: how much of the hair catches light
    out = ['.' * 32] * top
    for y, r in enumerate(rows):
        r = r.ljust(16, '.'); L = [r[15 - x] if x < 16 else r[x - 16] for x in range(32)]
        if locs: L = ['K' if c == 'k' and (x + (y // 4) % 2) % 3 == 1 and y % 4 != 3 else c for x, c in enumerate(L)] # strands hanging down
        out.append(''.join('K' if c == 'k' and curl and _n(x // 1, y, 'c') < curl else c for x, c in enumerate(L)))
    return '\n'.join(out)
def full(rows, top=0): return '\n'.join(['.' * 32] * top + [r.ljust(32, '.') for r in rows])
HAND = {
'Arch Manning': dict(w=7, chin=23, cut=[7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='e0aa88', brow='line', bw=2, eye='almond', nose='slim', mouth='big', browc='4a2e1c', hr='3a2314', hl='6a4325', map=full([
 '.............kk.kKk.............',
 '..........kkKkkkKkkkKk..........',
 '........kkkKkkkkKkkkkKkkk.......',
 '.......kKkkkkKkkkkkKkkkKkk......',
 '.......kkkKkkkkKkkkkKkkkkKk.....',
 '......kKkkkkKkkkKkkKkkkKkkk.....',
 '......kkKkkkKkKkkkKkkKkkKkkk....',
 '.......kkkkk.Kkk.kKk.kkkkKkk....',
 '......kkKk............kkKkk.....',
 '......kkk..............kkkk.....',
 '.......kk..............kKkk.....',
 '......kKk..............kkk......',
 '.......kk..............kk.......'], 1)),
'Jeremiah Smith': dict(w=6, chin=24, ears=0, cut=[6, 6, 6, 6, 6, 6, 6, 5, 5, 4, 2], skin='7d4a28', band='', out=None, hr='100c0c', hl='332c2b', pal=dict(r='d0202a', s='98141c'), brow='curve', bw=2, map=half([
 'rrkkkk', 'rrrkkkkk', 'rrrrkkkkk', 'rrrrrkkkk', 'rrrrrkkkkk', 'ssssrrkkkkk', '....ssrkkkk', '......rkkkk', '......kkkkkk', '......kkkkkk', '......kkkkkkk', '......kkkkkkk', '......kkkkkkk', '......kkkkkkkk',
 '......kkkkkkkk', '......kkkkkkkk', '......kkkkkkkk', '......kkkkkkkk', '.....kkkkkkkkkk', '.....kkkkkkkkkk', '.....kkkkkkkkkk', '.....kkkkkkkkkk', '......kk.kkk.kk', '.......k..kk..k'], 3, locs=1)),
'Ryan Williams': dict(w=8, chin=24, cut=[8, 8, 8, 8, 8, 8, 7, 7, 6, 5, 3], skin='b5673a', hr='120c0b', hl='352825', pal=dict(R='a01c26'), mus='thin', brow='curve', bw=3, map=half([
 'kkkk', 'kkkkkkkR', 'kkkkkkkkRR', 'kkkkkkkkkkR', '......kkkkkR', '.......kkkkR', '........kkkR', '........kkkk', '........kkkkk', '........kkkk', '........kkkk', '........kkkk', '........kkk', '........kkk', '........kkk', '........kk', '.........k'], 3, .3)),
'CJ Carr': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='dfae90', hr='523826', hl='64472f', pal=dict(e='76543b', f='8d694f', g='ad8569', h='c39a7d'), clean=1, eye='slim', iris='6c6a45', brow='line', bw=3, browc='4b3527', nose='mid', mouth='big', crease=1, map=half([
 'kkk', 'kkkkk', 'eeekkk', '....ekk', '.....he', '......e', '......f', '......f', '......g', '......g'], 4, .3)),
'Gunner Stockton': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 6, 6, 6, 5, 5, 3], skin='e8bd9f', hr='2c1a10', hl='553621', brow='slab', bw=3, lid=0, browc='3a2417', eye='slim', nose='mid', crease=1, map=full([
 '..............kkKkkk............',
 '...........kkKkkkKkkkk..........',
 '.........kkkkKkkkkKkkKkk........',
 '........kkKkkkkk.kkkkKkkk.......',
 '........kkkk.......kkkkKk.......',
 '........kk...........kkkk.......',
 '........kk............kKk.......',
 '........kk.............kk.......',
 '........kK.............kk.......',
 '........kk.............kk.......',
 '........kk.............kK.......',
 '.........k.............k........'], 2)),
'Trinidad Chambliss': dict(w=9, chin=23, cut=[9, 9, 9, 9, 8, 8, 7, 6, 5, 3], skin='965c32', band='', out=None, hr='100b0a', hl='33282a', pal=dict(W='f6f6f8', w='c6ccd4'), map=half([
 'kkkkk', 'kkkkkkkk', 'kkkkkkkkkk', 'kkkkkkkkkkk.k', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkkkk', 'WWWWkkkkkkkkkk', 'WWWWWWWkkkkkkkk', 'wwwwWWWWkkkkkkk', '....wwwWWkkkkkkk', '.......wWWkkkkk', '.........wkkkkk', '..........kkk.k', '...........kk'], 0, .34)),
'Dante Moore': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 3], skin='bd8054', tone=5, hair='bigafro', c='k', wide=112, eye='almond', nose='mid', brow='line', bw=3, mouth='grin', lips=2, mus='full', beard='full', hr='1d1311', hl='3d281f', clean=0, map=half([
 'kkkkkkk', 'kkkkkkkkk.k', 'kkkkkkkkkkk', 'kkkkkkkkkkkk', 'kkkkkkkkkkkkk', 'kkkkkkkkkkkkk.', 'kkkkkkkkkkkkkk', 'kkkkkkkkkkkkkkk', '......kkkkkkkk', '.......kkkkkkkk', '.......kkkkkkk', '.......kkkkkkkk', '........kkkkkk', '........kkkkkkk',
 '........kkkkkk', '........kkkkkk', '........kkkkkkk', '........kkkkk', '.......kkkkkk.k', '.......kkkkkk', '.......kkkkk', '........kkk.k', '.........k'], 0, .36)),
'Dakorien Moore': dict(w=7, chin=24, cut=[7, 7, 7, 7, 7, 7, 6, 6, 5, 5, 3], skin='a8683f', tone=3, hair='locs', c='k', wide=112, ears=0, eye='almond', nose='mid', brow='curve', bw=3, mouth='big', lips=2, mus='thin', hr='120d0c', hl='342723', pal=dict(b='4a2d1e', B='74482b'), map=half([
 'kkkkk', 'kkkkkkk', 'kkkkkkkk', '...kkkkkk', '.....kkkk', '......kkkk', '......kkkk', '......kkkk', '.......kkk', '.......kkkk', '.......kkkk', '.......kkkk', '.......kkkk', '.......kkkk', '.......kkkkk', '.......kkkkk',
 '......kkbkkb', '......kbkkbk', '......kbBkbk', '......kbBkbB', '......kbBbkB', '.......bB.bBk', '.......bB.bB', '........B..B'], 4, locs=1)),
}
