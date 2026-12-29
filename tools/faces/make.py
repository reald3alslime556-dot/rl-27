"""RL 27 face scans. Draws every portrait in html5game/faces from stars.py and the lists below.
No photo is in the game and nobody else's art: hair outlines, face widths and skin tones of the 89 men in stars27.py were read off their headshots, and each face is a set of drawn features (face shape, hairline, hair, brows, beard, what he wears)
on the game's own body. Green, pink and red are the game's uniform masks (jersey, pants and collar, trim).
The head is 9 wide and 11 tall: x 12-20, y 5-15 on a 32 x 36 card.
Run: python3 tools/faces/make.py    (needs Pillow)
"""
import json, os, random, re, sys, zlib
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.join(HERE, '..', '..')
GAME = os.path.join(ROOT, 'retro-bowl-ultimate', 'game'); OUT = os.path.join(GAME, 'html5game', 'faces')
W, H = 32, 36
BODY = """
....GGG.............GGG....
...GGGGGMM.......MMGGGGG...
..MMGGGGRMM.....MMRGGGGMM..
..RRMGGGGRRMMMMMRRGGGGMRR..
...GRGGGGGGRRMRRGGGGGGRG...
...sGGGGGGGGGGGGGGGGGGss...
...sssGGGGGGGGGGGGGGGsss...
..Ssss.GGGGGGGGGGGGG.sssS..
..Ssss.GGGGGGGGGGGGG.sssS..
..Ssss.GGGGGGGGGGGGG.sssS..
.Ssss..GGGGGGGGGGGGG..sssS.
.Ssss...GGGGGGGGGGG...sssS.
.Ssss...GGGGGGGGGGG....sss.
.Sss....GGGGGGGGGGG....ssS.
sssss...MGGGGGGGGGM...sssss
Ssss....MMMMMMMMMMM....sssS
.Sss...MMMMMMMMMMMMM...ssS.
.......MMMMMMMMMMMMM.......
.......MMMMMMMMMMMMM.......
.......MMMMMMMMMMMMM.......""".strip('\n').split('\n')
#        base      shade     deep      lip       light
TONES = [('4a2f1d', '38220f', '25150a', '7a4238', '61402a'), ('5e3f25', '472e19', '2f1d0f', '8a4f44', '755233'), ('75502d', '5a3c20', '3b2612', 'a0604f', '8f673c'),
         ('8f6538', '704d29', '4a3118', 'ad6c5a', 'aa7c48'), ('ab7c49', '8a6236', '5f4122', 'b87663', 'c4945e'), ('cb9660', 'a87848', '7a5430', 'c27f6c', 'e0b07b'),
         ('e6b27c', 'c4905d', '94683f', 'd48d78', 'f6c998'), ('f5c490', 'd8a16d', 'a8774b', 'e09a86', 'ffdab0'), ('ffd3a8', 'e6b283', 'b98a60', 'eba392', 'ffe6cb'), ('ffdfc0', 'eabf9c', 'c0936f', 'f0ab9c', 'fff0e0')]
HAIR = {'k': ('0d0b0c', '2f2a2d'), 'd': ('1f1410', '3f2c23'), 'b': ('3d2615', '5f3f25'), 'm': ('5e3d22', '815a36'), 'l': ('8a6236', 'b08550'), 'y': ('c89a4e', 'ebc67c'), 'w': ('e8d6a0', 'fff2c8'), 'r': ('9a4520', 'c66534'), 'g': ('5a5652', '8a857f'), 'x': ('b9782c', 'dc9f3f')}
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, k=.5): return '%02x%02x%02x' % tuple(round(x + (y - x) * k) for x, y in zip(rgb(a), rgb(b)))
L, R, C = 12, 20, 16

class Face:
    def __init__(s, spec):
        s.im = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        s.o = dict(tone=5, hair='short', c='k', beard='', bc=None, eyes='2a1a10', sleeve='', band='', eb=0, ear='', tips='', jaw='', brow=1, tat=0, glass=0, smile=0, nose='', chain='', neck=0, scar=0, lid=0, wide=0, seed=1); s.o.update(spec)
        if s.o['wide'] and not s.o['jaw']: s.o['jaw'] = 'square'
        s.t = TONES[s.o['tone']]; s.h = HAIR[s.o['c']]; s.b = HAIR[s.o['bc'] or s.o['c']]
        s.f = mix(s.t[1], s.h[0], .55) # clippered sides
    def p(s, x, y, c, w=1, h=1):
        c = rgb(c) + (255,)
        for j in range(h):
            for i in range(w):
                if 0 <= x + i < W and 0 <= y + j < H: s.im.putpixel((x + i, y + j), c)
    def dots(s, c, *pts):
        for x, y in pts: s.p(x, y, c)
    def draw(s): s.back(); s.body(); s.head(); s.beard(); s.eyes(); s.top(); s.extra(); return s.im
    def body(s):
        base, sh, dp, _, li = s.t
        for y, row in enumerate(BODY):
            for x, ch in enumerate(row):
                if ch != '.': s.p(x + 3, y + 16, {'G': '00ff00', 'M': 'ff00ff', 'R': 'ff0000', 's': base, 'S': sh}[ch])
        for x in (7, 24): s.p(x, 23, li, 1, 2) # light on the arms
        def arm(side, a, b, col):
            for y in range(a, b):
                for x, ch in enumerate(BODY[y]):
                    if ch in 'sS' and (x < 8) == (side == 'L'): s.p(x + 3, y + 16, mix(col, '000000', .25) if ch == 'S' else col)
        if s.o['tat']:
            for y in range(6, 14):
                for x, ch in enumerate(BODY[y]):
                    if ch in 'sS' and (x * 7 + y * 5) % 3 != 1 and (s.o['tat'] >= 2 or x < 8): s.p(x + 3, y + 16, mix(s.t[0], '20242c', .5 if (x + y) % 2 else .32))
        for part in [q for q in s.o['sleeve'].split(' ') if q]: # B both, L or R: full sleeve. b l r: a wristband. e: elbow
            side, col = part.split(':'); a, b = (5, 13) if side in 'BLR' else (11, 13)
            for k in {'B': 'LR', 'b': 'LR'}.get(side, side.upper()): arm(k, a, b, col)
    def head(s):
        base, sh, dp, lip, li = s.t; j = s.o['jaw']
        s.p(13, 15, sh, 7, 1); s.p(14, 16, sh, 5, 1); s.p(13, 17, base, 7, 1); s.p(13, 18, base, 7, 1); s.p(14, 18, base, 5, 1); s.p(16, 19, base) # neck
        s.p(L, 5, base, 9, 7); s.p(L, 12, base, 9, 1); s.p(L + 1, 13, base, 7, 1); s.p(L + 1, 14, base, 7, 1); s.p(L + 2, 15, base, 5, 1)
        s.p(L, 9, sh, 1, 4); s.p(R, 9, sh, 1, 4); s.dots(sh, (L + 1, 13), (R - 1, 13), (L + 1, 14), (R - 1, 14), (L + 2, 15), (R - 2, 15))
        if j == 'square': s.p(L, 13, sh); s.p(R, 13, sh); s.p(L + 1, 15, sh); s.p(R - 1, 15, sh); s.p(L + 1, 13, base); s.p(R - 1, 13, base); s.p(L + 2, 15, base); s.p(R - 2, 15, base)
        if j == 'narrow':
            for x, y in ((L, 12), (R, 12), (L + 1, 14), (R - 1, 14), (L + 2, 15), (R - 2, 15)): s.im.putpixel((x, y), (0, 0, 0, 0))
            s.dots(sh, (L + 1, 12), (R - 1, 12), (L + 2, 14), (R - 2, 14))
        s.p(L - 1, 8, base, 1, 2); s.p(R + 1, 8, base, 1, 2); s.p(L - 1, 10, sh); s.p(R + 1, 10, sh) # ears
        s.p(14, 6, li, 4, 1); s.dots(li, (13, 10), (19, 10), (16, 14)) # forehead, cheeks and chin catch the light
        s.p(16, 9, li); s.p(16, 10, li); s.p(15, 9, sh)
        n = {'': ((15, 11), (17, 11)), 'wide': ((14, 11), (18, 11), (15, 11), (17, 11)), 'long': ((15, 11), (17, 11), (15, 10))}[s.o['nose']]; s.dots(sh, *n); s.p(16, 11, dp if s.o['tone'] < 6 else sh)
        if s.o['smile'] == 1: s.p(14, 13, 'ffffff', 5, 1); s.dots(dp, (13, 12), (19, 12)); s.p(15, 14, lip, 3, 1)
        elif s.o['smile'] == 2: s.p(14, 13, lip, 4, 1); s.p(18, 12, lip) # a smirk
        else: s.p(14, 13, lip, 5, 1); s.dots(mix(lip, dp, .45), (14, 13), (18, 13))
    def eyes(s):
        t = s.o['tone']; br = '0d0b0c' if t < 5 else s.h[0] if s.o['c'] in 'kdbm' else mix(HAIR['m'][0], s.h[0], .4); k = s.o['brow']; sh, dp = s.t[1], s.t[2]
        if k == 1: s.p(13, 7, br, 2, 1); s.p(18, 7, br, 2, 1)
        if k == 2: s.p(12, 7, br, 3, 1); s.p(18, 7, br, 3, 1)
        if k == 3: s.p(13, 7, br); s.p(19, 7, br); s.p(14, 8, br) if False else s.p(14, 7, br); s.p(18, 7, br); s.p(15, 7, mix(br, s.t[0], .4)); s.p(17, 7, mix(br, s.t[0], .4)) # a scowl
        if k == 4: s.p(13, 6, br, 2, 1); s.p(18, 6, br, 2, 1) # raised
        if k == 5: s.p(13, 7, mix(br, s.t[0], .45), 2, 1); s.p(18, 7, mix(br, s.t[0], .45), 2, 1) # light
        s.p(13, 8, 'f6f3ee'); s.p(14, 8, s.o['eyes']); s.p(18, 8, s.o['eyes']); s.p(19, 8, 'f6f3ee')
        if s.o['lid']: s.dots(sh, (13, 8), (19, 8)); s.dots(dp, (14, 8), (18, 8))
        s.dots(sh, (13, 9), (19, 9)) if t > 2 else s.dots(dp, (13, 9), (19, 9))
        if s.o['eb'] == 1: s.p(13, 9, '0a0a0a', 2, 1); s.p(18, 9, '0a0a0a', 2, 1)
        if s.o['eb'] == 2: s.p(13, 9, '0a0a0a', 2, 1); s.p(18, 9, '0a0a0a', 2, 1); s.dots('0a0a0a', (13, 10), (19, 10), (13, 11), (19, 11))
        if s.o['glass']: g = '1a1a1e'; s.p(12, 7, g, 4, 1); s.p(17, 7, g, 4, 1); s.dots(g, (12, 8), (15, 8), (16, 8), (17, 8), (20, 8)); s.p(12, 9, g, 4, 1); s.p(17, 9, g, 4, 1)
    def beard(s):
        k, c, l, t = s.o['beard'], s.b[0], s.b[1], s.t; thin = mix(t[1], c, .38); half = mix(t[1], c, .7); sq = s.o['jaw'] == 'square'
        if not k: return
        mus = lambda q: (s.p(14, 12, q, 5, 1), s.dots(q, (13, 12), (19, 12)))
        if k == 'stub': mus(thin); s.dots(thin, (L, 11), (R, 11), (L, 12), (R, 12), (13, 13), (19, 13), (13, 14), (19, 14)); s.p(14, 14, thin, 5, 1); s.p(14, 15, thin, 5, 1)
        if k == 'mus': mus(c); s.dots(c, (13, 13), (19, 13))
        if k == 'wisp': s.dots(half, (14, 12), (18, 12), (16, 14), (16, 15))
        if k == 'chin': s.p(15, 14, c, 3, 1); s.p(15, 15, c, 3, 1); s.dots(half, (14, 12), (18, 12))
        if k in ('goat', 'goatbig'): mus(c); s.dots(c, (13, 13), (19, 13), (13, 14), (19, 14)); s.p(14, 14, c, 5, 1); s.p(14, 15, c, 5, 1); s.p(16, 14, half)
        if k == 'goatbig': s.p(14, 16, c, 5, 1); s.p(15, 17, c, 3, 1); s.dots(l, (15, 15), (17, 16))
        if k == 'strap': s.p(L, 9, c, 1, 4); s.p(R, 9, c, 1, 4); s.dots(c, (13, 13), (19, 13), (13, 14), (19, 14)); s.p(14, 15, c, 5, 1); s.dots(half, (14, 12), (18, 12), (16, 14))
        if k in ('short', 'full', 'big'): # sides, moustache, chin; the lip shows through
            q = half if k == 'short' else c; s.p(L, 9, q, 1, 4); s.p(R, 9, q, 1, 4); s.p(13, 11, q); s.p(19, 11, q); mus(q); s.p(13, 13, q); s.p(19, 13, q); s.p(13, 14, q, 7, 1); s.p(14, 15, q, 5, 1); s.dots(c, (15, 14), (17, 14)); s.p(14, 13, t[3], 5, 1); s.dots(l, (13, 14), (18, 15), (15, 15))
            if s.o['smile'] == 1: s.p(14, 13, 'ffffff', 5, 1)
            if sq: s.p(L, 13, q); s.p(R, 13, q); s.p(13, 15, q); s.p(19, 15, q)
        if k == 'big': s.p(13, 15, c, 7, 1); s.p(13, 16, c, 7, 1); s.p(14, 17, c, 5, 1); s.p(15, 18, c, 3, 1); s.dots(l, (14, 16), (17, 15), (16, 17), (18, 16))
    # ---- Hair. What hangs behind the shoulders goes first. ----
    def strand(s, x, y, n):
        for i in range(n): s.p(x, y + i, s.h[1] if (i + x) % 3 == 0 else s.h[0])
        if s.o['tips']: s.p(x, y + n - 2, HAIR[s.o['tips']][0]); s.p(x, y + n - 1, HAIR[s.o['tips']][1])
    def back(s):
        k, c = s.o['hair'], s.h[0]
        if k in ('long', 'longwave'): s.p(10, 6, c, 13, 12); s.p(9, 9, c, 2, 9); s.p(22, 9, c, 2, 9); s.p(10, 18, c, 3, 1); s.p(20, 18, c, 3, 1)
        if k == 'curlylong': s.p(9, 5, c, 15, 12); s.p(8, 8, c, 2, 8); s.p(23, 8, c, 2, 8)
        if k == 'mullet': s.p(11, 10, c, 2, 8); s.p(20, 10, c, 2, 8)
        if k in ('locs', 'longlocs', 'braids'): s.p(11, 6, c, 11, 9)
        if k == 'bigafro': s.p(8, 1, c, 17, 11); s.p(10, 0, c, 13, 1); s.p(7, 3, c, 19, 7)
        if k == 'afro': s.p(9, 2, c, 15, 9)
    def sides(s, c, a=5, n=3): s.p(L, a, c, 1, n); s.p(R, a, c, 1, n)
    def cap(s, top, line=5): s.p(L + 1, top, s.h[0], 7, 1); s.p(L, top + 1, s.h[0], 9, line - top - 1)
    def top(s):
        k, c, l, t, f = s.o['hair'], s.h[0], s.h[1], s.t, s.f
        if k == 'bald': s.p(L + 1, 3, t[0], 7, 1); s.p(L, 4, t[0], 9, 1); s.p(14, 3, t[4], 3, 1); s.p(14, 4, t[4], 2, 1); return
        if k == 'balding': s.p(L + 1, 3, t[0], 7, 1); s.p(L, 4, t[0], 9, 1); s.p(14, 4, t[4], 3, 1); s.sides(c, 4, 5); s.p(L + 1, 4, c); s.p(R - 1, 4, c); return
        if k == 'buzz': s.p(L + 1, 3, f, 7, 1); s.p(L, 4, f, 9, 1); s.sides(f, 5, 2); s.p(14, 3, mix(f, t[4], .3), 3, 1); return
        if k == 'fade': s.cap(2); s.p(L + 1, 5, c); s.p(R - 1, 5, c); s.sides(f, 5, 3); s.p(14, 3, l, 3, 1); return
        if k == 'waves': s.cap(2); [s.p(L + 1 + i * 2, 3 + i % 2, l) for i in range(4)]; s.p(15, 2, l, 2, 1); s.p(L + 1, 5, c); s.p(R - 1, 5, c); s.sides(f, 5, 3); return
        if k == 'short': s.cap(2); s.p(L, 5, c, 2, 1); s.p(R - 1, 5, c, 2, 1); s.p(L, 6, c); s.p(R, 6, c); s.p(13, 3, l, 3, 1); s.p(17, 2, l, 2, 1); s.p(16, 4, l); return
        if k == 'crop': s.cap(2); s.p(L, 5, c, 9, 1); s.dots(t[0], (14, 5), (18, 5)); s.sides(f, 6, 2); s.p(13, 3, l, 4, 1); return # a short fringe
        if k == 'side': s.cap(1); s.p(L, 5, c, 5, 1); s.p(L, 6, c, 2, 1); s.p(R, 5, c, 1, 2); s.p(14, 2, l, 4, 1); s.p(15, 3, l, 4, 1); s.p(13, 4, l, 2, 1); return
        if k == 'swept': s.cap(1); s.p(L + 1, 0, c, 6, 1); s.sides(c, 5, 2); s.p(13, 2, l, 2, 2); s.p(16, 1, l, 1, 3); s.p(19, 2, l, 1, 2); return # up and back
        if k == 'mid': s.cap(1); s.p(16, 2, t[1], 1, 3); s.p(L, 5, c, 3, 1); s.p(R - 2, 5, c, 3, 1); s.p(L, 6, c, 1, 4); s.p(R, 6, c, 1, 4); s.p(L - 1, 4, c, 1, 6); s.p(R + 1, 4, c, 1, 6); s.p(13, 2, l, 2, 1); s.p(18, 2, l, 2, 1); return
        if k == 'flow': s.cap(0); s.p(L - 1, 3, c, 1, 9); s.p(R + 1, 3, c, 1, 9); s.sides(c, 5, 4); s.dots(l, (13, 1), (15, 1), (18, 1), (14, 2), (17, 2), (13, 3), (19, 3), (16, 3), (L - 1, 6), (R + 1, 7)); s.p(L - 1, 12, c, 1, 1); s.p(R + 1, 12, c, 1, 1); return
        if k == 'mop': s.cap(1); s.p(L + 1, 0, c, 6, 1); s.p(L - 1, 3, c, 1, 4); s.p(R + 1, 3, c, 1, 4); s.sides(c, 5, 2); s.dots(c, (13, 5), (14, 5), (14, 6), (16, 5), (17, 5), (17, 6), (19, 5)); s.dots(l, (13, 1), (16, 1), (18, 2), (14, 3), (17, 3), (12, 3), (20, 4), (15, 5)); return
        if k == 'spiky': s.cap(2); [s.p(L + i * 2, 1, c) for i in range(5)]; s.dots(l, (13, 2), (17, 2), (15, 3), (19, 3)); s.sides(c, 5, 2); return
        if k == 'mullet': s.cap(1); s.p(L, 5, c, 3, 1); s.p(R - 1, 5, c, 2, 1); s.sides(c, 6, 3); s.p(14, 2, l, 4, 1); s.p(13, 3, l, 2, 1); s.dots(l, (11, 13), (21, 14), (11, 16), (21, 17)); return
        if k == 'curly': s.cap(1); s.p(L - 1, 2, c, 1, 5); s.p(R + 1, 2, c, 1, 5); [s.p(L + i * 2, 0, c) for i in range(5)]; s.sides(c, 5, 3); s.dots(c, (13, 5), (15, 5), (18, 5)); s.dots(l, (12, 1), (14, 2), (16, 1), (18, 2), (20, 1), (13, 3), (15, 4), (17, 3), (19, 4), (11, 4), (21, 4)); return
        if k == 'curltop': s.p(L, 1, c, 9, 4); [s.p(L + i * 2, 0, c) for i in range(5)]; s.dots(l, (13, 1), (15, 2), (17, 1), (19, 2), (12, 3), (14, 4), (16, 3), (18, 4)); s.dots(c, (13, 5), (16, 5), (19, 5)); s.sides(f, 5, 3); return
        if k == 'frohawk': s.p(14, 0, c, 5, 1); s.p(13, 1, c, 7, 4); s.dots(l, (14, 1), (16, 0), (18, 1), (15, 2), (17, 2), (14, 3), (16, 3), (18, 3)); s.p(L, 3, f, 1, 5); s.p(R, 3, f, 1, 5); s.p(L + 1, 3, f, 1, 2); s.p(R - 1, 3, f, 1, 2); s.dots(c, (15, 5), (17, 5)); return
        if k == 'hightop': s.p(L, 0, c, 9, 5); s.p(13, 1, l, 3, 1); s.p(17, 2, l, 2, 1); s.p(14, 3, l, 2, 1); s.sides(f, 5, 4); return
        if k == 'afro': s.p(L - 2, 1, c, 13, 4); s.p(L, 0, c, 9, 1); s.p(L - 2, 5, c, 2, 5); s.p(R + 1, 5, c, 2, 5); s.sides(c, 5, 2); s.p(13, 5, c, 7, 1) if False else None; s.dots(l, (11, 2), (13, 1), (15, 2), (17, 1), (19, 2), (21, 3), (10, 5), (22, 6), (14, 4), (18, 4), (11, 8)); return
        if k == 'bigafro': s.p(9, 1, c, 15, 4); s.p(8, 4, c, 4, 7); s.p(21, 4, c, 4, 7); s.dots(l, (10, 2), (13, 1), (16, 2), (19, 1), (22, 2), (9, 5), (23, 6), (9, 8), (22, 9), (12, 3), (20, 4), (15, 4)); s.sides(c, 5, 2); return
        if k == 'twists':
            s.p(L, 2, c, 9, 3); [s.p(L + i * 2, 0 + i % 2, c, 1, 2) for i in range(5)]; [s.p(L + i * 2, 2, l) for i in range(5)]; s.dots(c, (13, 5), (15, 5), (17, 5), (19, 5)); s.sides(f, 5, 3)
            if s.o['tips']: [s.p(L + i * 2, 0 + i % 2, HAIR[s.o['tips']][i % 2]) for i in range(5)]
            return
        if k == 'cornrows': s.cap(2); [s.p(L + 1 + i * 2, 2, t[1], 1, 3) for i in range(4)]; s.sides(c, 5, 2); return
        if k == 'braids': s.cap(2); [s.p(L + 1 + i * 2, 2, t[1], 1, 3) for i in range(4)]; [s.strand(x, 5, n) for x, n in ((11, 11), (12, 6), (20, 6), (21, 11))]; return
        if k == 'shortlocs': # sprouting from the crown, falling round the brow
            s.p(L, 1, c, 9, 4); s.p(L + 1, 0, c, 7, 1); s.dots(l, (13, 1), (15, 2), (17, 1), (19, 2), (12, 3), (16, 4)); [s.strand(x, y, n) for x, y, n in ((11, 3, 7), (12, 4, 4), (14, 4, 2), (18, 4, 2), (20, 4, 4), (21, 3, 7), (16, 4, 2) if s.o.get('fringe') else (13, 4, 2))]; return
        if k in ('locs', 'longlocs'):
            z = 5 if k == 'longlocs' else 0; s.p(L, 1, c, 9, 4); s.p(L + 1, 0, c, 7, 1); s.dots(l, (13, 1), (15, 2), (18, 1), (12, 3), (16, 3), (19, 3)); [s.strand(x, y, n + z) for x, y, n in ((9, 6, 8), (10, 4, 12), (11, 3, 11), (12, 5, 5), (20, 5, 5), (21, 3, 11), (22, 4, 12), (23, 6, 8))]; s.dots(c, (13, 5), (19, 5)); return
        if k == 'locbun': s.p(L, 2, c, 9, 3); s.p(14, 0, c, 5, 2); s.dots(l, (15, 0), (17, 1), (13, 3), (16, 3), (19, 3)); s.sides(c, 5, 2); return
        if k == 'bun': s.cap(2); s.p(14, 0, c, 4, 2); s.p(15, 0, l, 2, 1); s.p(14, 3, l, 3, 1); s.sides(f, 5, 3); return
        if k in ('long', 'longwave'): s.cap(1); s.p(L + 1, 0, c, 7, 1); s.p(16, 1, t[1], 1, 2); s.p(L, 5, c, 2, 1); s.p(R - 1, 5, c, 2, 1); s.p(L, 6, c, 1, 5); s.p(R, 6, c, 1, 5); s.p(11, 4, c, 1, 14); s.p(21, 4, c, 1, 14); s.dots(l, (13, 1), (14, 2), (18, 1), (19, 2), (12, 3), (20, 4), (10, 9), (11, 12), (10, 15), (22, 10), (21, 13), (22, 16), (9, 13), (23, 14)); return
        if k == 'curlylong': s.p(10, 1, c, 13, 4); s.p(12, 0, c, 9, 1); s.p(9, 4, c, 3, 11); s.p(21, 4, c, 3, 11); s.sides(c, 5, 3); s.dots(c, (13, 5), (19, 5)); s.dots(l, (11, 2), (14, 1), (17, 2), (20, 1), (22, 4), (9, 6), (10, 9), (8, 11), (10, 13), (22, 7), (23, 10), (24, 13), (22, 14), (13, 4), (18, 4)); return
        raise SystemExit('unknown hair ' + k)
    def extra(s):
        o = s.o
        if o['band']: s.p(L, 4, o['band'], 9, 1); s.p(L, 5, o['band'], 9, 1); s.p(L, 5, mix(o['band'], '000000', .18), 9, 1)
        if o['ear']: s.p(L - 1, 10, o['ear']); s.p(R + 1, 10, o['ear'])
        if o['chain']: s.dots(o['chain'], (13, 17), (14, 18), (15, 19), (16, 19), (17, 19), (18, 18), (19, 17))
        if o['neck']: s.dots(mix(s.t[1], '20242c', .5), (14, 16), (15, 17), (17, 17), (18, 16), (13, 17))
        if o['scar']: s.p(18, 7, s.t[0]) # a slit in the brow

HAIRS = {0: 'fade waves twists shortlocs locs braids afro cornrows longlocs bald buzz curltop hightop locbun frohawk'.split(), 1: 'fade curltop curly afro twists braids bun crop short buzz curlylong shortlocs'.split(), 2: 'short side mid flow mop spiky mullet buzz crop swept long curly balding'.split()}
BEARDS = ['', '', '', 'stub', 'wisp', 'chin', 'goat', 'mus', 'strap', 'short', 'full', 'big']
SLEEVES = ['', '', '', 'B:101014', 'B:f4f4f6', 'L:f4f4f6', 'R:101014', 'L:101014', 'R:f4f4f6', 'b:f4f4f6', 'b:101014']
def rolled(key, skin, wide=False):
    r = random.Random(zlib.crc32(key.encode())); tone = {0: [1, 2, 2, 3, 3], 1: [4, 4, 5, 5], 2: [7, 7, 8, 8, 8, 9]}[skin]; c = {0: 'kkkkd', 1: 'kkddb', 2: 'dbbmmllyyr'}[skin]
    o = dict(tone=r.choice(tone), hair=r.choice(HAIRS[skin]), c=r.choice(c), beard=r.choice(BEARDS), sleeve=r.choice(SLEEVES), brow=r.choice([1, 1, 2, 3, 4]), eb=int(r.random() < .14), jaw='square' if wide else r.choice(['', '', '', 'narrow', 'square']), nose=r.choice(['', '', 'wide', 'long']), tat=int(r.random() < .15), smile=r.choice([0, 0, 0, 0, 1, 2]))
    if skin == 2: o['eyes'] = r.choice(['4a7fae', '3f2a1a', '5a7d45', '3f2a1a']); o['nose'] = r.choice(['', 'long'])
    if skin == 0 and r.random() < .2 and o['hair'] in ('locs', 'shortlocs', 'twists', 'longlocs', 'braids'): o['tips'] = r.choice(['x', 'y', 'r'])
    if r.random() < .1: o['ear'] = 'f4f4f6'
    if r.random() < .08: o['chain'] = 'e2b33c'
    return o
S = {}
def add(text): # name: skin, hair, hair color, beard, extras
    for row in text.strip().split('\n'):
        n, v = row.split(':', 1); v = v.split(','); o = dict(tone=int(v[0]), hair=v[1].strip(), c=v[2].strip(), beard=v[3].strip())
        for e in v[4:]: k, q = e.strip().split('=', 1); o[k] = int(q) if k in ('eb', 'wide', 'brow', 'tat', 'glass', 'smile', 'lid', 'neck', 'scar', 'fringe') else q
        S[n.strip()] = o
exec(open(os.path.join(HERE, 'stars.py')).read())
# ---- The close-up style (bust.py). Men in stars27.py were drawn from their headshots; everybody else is turned from the notes above. ----
sys.path.insert(0, HERE); import bust; from stars27 import STARS
def close(name, o, big=False): # old notes -> what bust.py wants, with little things of his own so no two men match
    r = random.Random(zlib.crc32(('close' + name).encode())); t = o['tone']; hair = {'curlylong': 'flow', 'longwave': 'long', 'mid': 'side'}.get(o['hair'], o['hair']); b = o.get('beard') or ''; hair = 'curls' if hair == 'waves' and r.random() < .4 else hair; light = t > 6
    n = dict(tone=t, hair=hair, c=o.get('c', 'k'), bc=o.get('bc'), wide=r.randint(126, 146) if big or o.get('wide') or o.get('jaw') == 'square' else r.randint(101, 112) if o.get('jaw') == 'narrow' else r.randint(107, 130), chin=r.choice([23, 23, 24]), nose=3 if o.get('nose') == 'wide' else 2 if light else r.choice([2, 2, 3]), bridge=2 if o.get('nose') == 'long' else int(light), lips=1 if light else r.choice([2, 2, 3]), ears=r.choice([4, 4, 4, 5]))
    n['brow'] = {1: 'flat' if light else r.choice(['drop', 'drop', 'thin']), 2: 'thick', 3: 'mean', 4: 'arch', 5: 'flat' if light else 'thin'}[o.get('brow', 1)]; n['eye'] = r.choice(['', '', '', 'narrow', 'sleepy'] if not light else ['', '', 'narrow'])
    if light and o.get('c') not in ('k', 'd'): n['browc'] = {'b': '4f341f', 'm': '7a5530', 'l': 'a07a4c', 'y': 'a87a42', 'w': 'b8945c', 'r': '9a5a30', 'g': '6b6660'}.get(o.get('c'), '4f341f')
    if o.get('eyes'): n['iris'] = o['eyes']
    n['mouth'] = {1: r.choice(['grin', 'grin', 'big']), 2: 'smirk'}.get(o.get('smile', 0), r.choice(['', '', '', 'grin'])); n['blush'] = int(t > 7 and r.random() < .5)
    n['beard'], n['mus'], n['edge'] = {'': ('', '', 0), 'stub': ('stub', '', 1), 'wisp': ('', 'split', 0), 'chin': ('chin', 'split', 0), 'goat': (r.choice(['goat', 'goatee']), 'thin', 0), 'goatbig': ('long', 'full', 0), 'mus': ('', 'full', 0), 'strap': ('strap', 'split', 0), 'short': ('short', '', 0), 'full': ('full', 'full', 0), 'big': ('big', 'full', 0)}[b]
    for k in ('ear', 'chain', 'neck', 'tips', 'scar', 'eb'):
        if o.get(k): n[k] = o[k]
    if o.get('band'): n['band'] = o['band']
    return n
def portrait(name, spec, big=False): return bust.draw(name, STARS.get(name) or close(name, spec, big))
def plain(n): return re.sub(r' (jr|sr|ii|iii|iv|v)$', '', re.sub(r'\s+', ' ', re.sub(r"[.'’\-]", '', n.lower())).strip())
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    for f in os.listdir(OUT): os.remove(os.path.join(OUT, f))
    core = open(os.path.join(GAME, 'js', 'rl27-xfactor-core.js')).read(); part = core[core.index('var STARS'):core.index('var GROUP')]; names = []
    for group, chunk in re.findall(r"^\s+(QB|RB|WR|TE|OL|F7|DB|KP): ((?:.|\n)*?)(?=,\n\s+(?:QB|RB|WR|TE|OL|F7|DB|KP):|\n\s+\})", part, re.M):
        text = ''.join(a or b for a, b in re.findall(r'"([^"]*)"|\'([^\']*)\'', chunk)); names += [(n.strip(), group) for n in text.split(',') if n.strip()]
    names += [(n, '') for n in MORE]; tone = {}
    for f in ('year1_rosters.csv', 'community_rosters.csv', 'nfl_rosters.csv'):
        rows = open(os.path.join(GAME, 'html5game', 'v2', f), encoding='utf-8').read().split('\n'); d = '\t' if '\t' in rows[0] else ','
        for l in rows[1:]:
            c = l.strip('\r').split(d)
            if len(c) >= 14 and c[13] in ('0', '1', '2'): tone[plain(c[1] + ' ' + c[2])] = int(c[13])
    stars, own = {}, 0
    for n, g in names:
        k = plain(n).replace(' ', '-')
        if k in stars: continue
        spec = S.get(n); own += bool(spec); spec = dict(spec or rolled('star' + k, tone.get(plain(n), 0), g == 'OL'))
        if g == 'OL': spec.setdefault('jaw', 'square')
        portrait(n, spec, g == 'OL').save(os.path.join(OUT, k + '.png'), optimize=True); stars[k] = 1
    left = [n for n in list(S) + list(STARS) if plain(n).replace(' ', '-') not in stars]
    if left: raise SystemExit('not on the star list: ' + ', '.join(left))
    BANK = 40
    for skin in range(3):
        seen = set(); i = tries = 0
        while i < BANK:
            o = rolled('bank%d-%d' % (skin, tries), skin); tries += 1; key = (o['hair'], o['c'], o['beard'])
            if key in seen or sum(1 for q in seen if q[0] == o['hair']) >= BANK // len(HAIRS[skin]) + 1: continue
            seen.add(key); portrait('any%d-%d' % (skin, i), o).save(os.path.join(OUT, 'any-%d-%d.png' % (skin, i)), optimize=True); i += 1
    open(os.path.join(GAME, 'js', 'rl27-faces-list.js'), 'w').write('/* Made by tools/faces/make.py. */\n(function (root) {\n  \'use strict\';\n  var L = {bank: %d, stars: %s};\n  if (typeof module !== \'undefined\' && module.exports) module.exports = L;\n  if (root) root.RL27FaceList = L;\n})(typeof window !== \'undefined\' ? window : null);\n' % (BANK, json.dumps(' '.join(sorted(stars)))))
    print(len(stars), 'stars,', own, 'by hand,', BANK * 3, 'for everybody else')
