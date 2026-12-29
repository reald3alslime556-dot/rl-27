"""Star portraits, close up: 32 x 36, the face fills the card. Chunky pixels, two skin tones and a deep one, bold brows,
white and black eyes, a bar for the nose, big lips. Every man has his own head, brows, eyes, nose, mouth, beard and hair.
Everything is counted in steps out from the middle: step i is columns 15 - i and 16 + i."""
import zlib
from PIL import Image
#        base      shade     deep      lip       low lip
SKIN = ['5c3520 41230f 28140a 93504a 6b2f30', '714527 52300f 351d0b a05a50 77363a', '8a5630 673b18 45250d b0645a 84403a', 'a86b3a 7f4b20 573110 c26f60 963f3a', 'bd8450 93602f 633d18 cc7565 a24a40',
        'd99c66 b07440 7a4a22 e07e6e b84a42', 'e6b283 c08a57 8d5c30 e4877a bb5249', 'f9c18c d9975f a86a38 ee8d7e c65a50', 'fdd0a4 e3aa7b b67d4e ee958a c9665c', 'ffdebc eab991 c08d64 f0a096 ce7268']
HAIR = {'k': '0c0405 2c1f1e', 'd': '20130e 40291f', 'b': '3c2313 623d22', 'm': '5f3d1f 87592f', 'l': '8d6231 b98a4c', 'y': 'c4923f ecc874', 'w': 'e2cd92 fff0c4', 'r': '94411a c4652e', 'a': '6a3820 8a5030', 'o': '9a5a24 c78438', 'g': '5b5753 8c8782', 'x': 'b98a34 e6bd62'}
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))
def mix(a, b, k=.5): return tuple(round(p + (q - p) * k) for p, q in zip(a, b))
def noise(*a): return (zlib.crc32(repr(a).encode()) & 1023) / 1023
LINE = {'round': [0] * 6 + [4, 6, 6, 7, 7, 7, 7], 'sharp': [0] * 6 + [6, 6, 7, 7, 7, 7, 7], 'high': [0] * 5 + [5, 6, 6, 6, 7, 7, 7, 7], 'low': [0] * 7 + [5, 6, 7, 7, 7, 7], 'peak': [0] * 5 + [(3, 6)[0], 5, 6, 6, 7, 7, 7, 7]}
#  name: how far out it goes on each row from the top of the card, hairline, texture, how bumpy, rows the clippers got
STYLE = {
 'curls': ([2, 5, 7, 8, 9, 9, 10, 10, 9, 10, 9, 8, 8], 'round', 'curl', 0, 99), 'curltop': ([4, 6, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8], 'sharp', 'curl', 1, 7), 'fade': ([0, 2, 5, 7, 7, 8, 8, 8, 8, 8, 8, 8], 'sharp', 'curl', 0, 7), 'waves': ([0, 2, 5, 7, 8, 8, 8, 8, 8, 8, 8], 'round', 'curl', 0, 99),
 'low': ([0, 0, 4, 6, 7, 8, 8, 8, 8, 8, 8], 'sharp', 'curl', 0, 6), 'buzz': ([0, 0, 4, 6, 7, 8, 8, 8, 8], 'round', 'none', 0, 0), 'afro': ([6, 8, 10, 10, 11, 11, 12, 12, 11, 11, 10, 9, 8], 'round', 'curl', 1, 99), 'bigafro': ([9, 11, 12, 13, 13, 14, 14, 14, 14, 13, 13, 12, 11, 10], 'round', 'curl', 1, 99),
 'hightop': ([7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8], 'sharp', 'curl', 0, 7), 'frohawk': ([5, 6, 6, 6, 6, 7, 8, 8, 8, 8, 8], 'sharp', 'curl', 1, 4), 'twists': ([7, 8, 8, 9, 9, 9, 9, 9, 8, 8, 8], 'round', 'twist', 1, 99),
 'short': ([0, 5, 7, 8, 8, 8, 8, 8, 8, 8, 8], 'round', 'line', 0, 99), 'crop': ([0, 5, 7, 8, 8, 8, 8, 8, 8, 8], 'low', 'line', 0, 7), 'side': ([4, 6, 8, 8, 9, 9, 8, 8, 8, 8, 8], 'round', 'line', 0, 99), 'swept': ([5, 7, 8, 8, 8, 8, 8, 8, 8, 8], 'high', 'line', 0, 7), 'spiky': ([6, 7, 8, 8, 8, 8, 8, 8, 8, 8], 'round', 'line', 2, 99),
 'thin': ([0, 4, 6, 7, 8, 8, 8, 8, 8, 8, 8], 'peak', 'line', 0, 99), 'mop': ([6, 8, 9, 10, 10, 10, 10, 10, 9, 9, 8], 'low', 'line', 1, 99), 'curly': ([5, 8, 9, 10, 10, 11, 11, 10, 11, 10, 10, 9, 9], 'low', 'curl', 1, 99), 'flow': ([4, 7, 8, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9, 10, 10, 10, 9], 'round', 'line', 0, 99),
 'long': ([4, 6, 8, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 11, 10], 'round', 'line', 0, 99), 'mullet': ([3, 6, 8, 8, 9, 9, 9, 9, 8, 8, 8, 8, 8, 8, 9, 9, 9, 10, 10, 10, 10, 10, 9], 'round', 'line', 0, 99),
 'shortlocs': ([5, 7, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9], 'round', 'rope', 1, 99), 'locs': ([4, 7, 8, 9, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10], 'round', 'rope', 0, 99), 'longlocs': ([4, 7, 8, 9, 10, 10, 11, 11, 11, 11, 11, 11, 12, 12, 12, 12, 12, 12, 12, 12, 12, 13, 13, 13, 13, 13, 13, 13, 12, 12, 11], 'round', 'rope', 0, 99),
 'braids': ([0, 5, 7, 8, 8, 9, 9, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 10, 9], 'round', 'rope', 0, 99), 'cornrows': ([0, 2, 5, 7, 8, 8, 8, 8, 8, 8, 8], 'round', 'rows', 0, 99), 'bun': ([3, 3, 6, 7, 8, 8, 8, 8, 8, 8], 'high', 'line', 0, 99), 'locbun': ([4, 5, 5, 7, 8, 8, 8, 8, 8, 8], 'round', 'rope', 1, 99), 'bald': ([], 'round', 'none', 0, 0), 'balding': ([0, 0, 0, 0, 0, 8, 8, 8, 8, 8, 8], 'high', 'curl', 0, 99)}
JAW = {'round': [0, 0, 1, 1, 2, 3, 4], 'square': [0, 0, 0, 1, 1, 2, 3], 'narrow': [0, 1, 1, 2, 3, 4, 5], 'wide': [-1, 0, 0, 0, 1, 2, 3]}
D = dict(tone=5, hair='curls', c='k', bc=None, w=7, chin=23, jaw='round', ears=4, brow='drop', by=10, eye='', lid=1, iris=None, nose=2, bridge=0, lips=2, mouth='', mus='', beard='', edge=0, ear='', chain='', band='', bandd='', line='', seed=1, tips='', out=None, extra=(), neck=0, white=0, blush=0, crease=0, eb=0, scar=0, wide=0, rag='', turtle='', browc='', cup=0, skin='', dip=0, bw=2, map=None, cut=None, low=0, hr='', hl='', hy='', pal=None, clean=0, bm=None)
EYE = {'round': 'LLL. wkw. wiw.', 'almond': 'LLLs wkwL siws', 'slim': 'LLLs wiwL sss.', 'squint': 'LLLL vkvL cccs', 'hood': 'sss. LLLL wiw.', 'down': 'LLs. wkwL siwL', 'up': 'LLLL wkw. siw.'}
BROW = {'curve': '..... .BBB. ....B', 'line': '..... .BBBB .....', 'arch': '.BBB. ....B .....', 'full': '..... BBBBB ....B', 'angle': '..... ..BBB .b...', 'short': '..... .BBB. .....', 'slab': '..... BBBB. .BBB.'}
NOSE = {'slim': '... n..', 'mid': '... sn.', 'broad': '... sns'}
def shape(mm): # how wide his face is at the mouth in his headshot (100 is slim, 145 is as wide as they come) -> head and jaw
    return (7, 'narrow') if mm < 107 else (7, 'round') if mm < 113 else (8, 'narrow') if mm < 118 else (8, 'round') if mm < 125 else (8, 'square') if mm < 131 else (9, 'narrow') if mm < 138 else (9, 'round')
def draw(name, spec, **kit):
    o = dict(D); o['w'], o['jaw'] = shape(spec['wide']) if spec.get('wide') else (7, 'round'); o.update(spec); im = Image.new('RGBA', (32, 36)); px = im.load(); base, sh, deep, lip, low = map(rgb, SKIN[o['tone']].split())
    if o['skin']: base = rgb(o['skin']); v = sum(base) / 3; sh = tuple(round(base[i] * (.78, .70, .64)[i]) for i in range(3)); deep = tuple(round(base[i] * (.5, .4, .34)[i]) for i in range(3)); t = max(0, min(9, round((v - 62) / 17))); lip, low = [mix(rgb(q), base, .12) for q in SKIN[t].split()[3:]]
    hr, hl = map(rgb, HAIR[o['c']].split()); bd, bl = map(rgb, HAIR[o['bc'] or o['c']].split()); seed = zlib.crc32(name.encode()) & 4095; ink = (10, 6, 8)
    def put(x, y, c):
        if 0 <= x < 32 and 0 <= y < 36: px[x, y] = tuple(c) + (255,)
    def P(i, y, c): put(15 - i, y, c); put(16 + i, y, c)
    def R(a, b, y, c): [P(i, y, c) for i in range(a, b + 1)]
    if o['hr']: hr, hl = rgb(o['hr']), rgb(o['hl'])
    hm = o['map'].strip('\n').split('\n') if o['map'] else None; span = {y: [x for x, ch in enumerate(q) if ch != '.'] for y, q in enumerate(hm)} if hm else {} # his own hair, traced
    outer, ln, kind, bump, clip = STYLE[o['hair']]; outer = [0] * o['low'] + list(o['out'] or outer); inner = [0] * o['low'] + list(LINE[o['line'] or ln]); clip += o['low']; W, chin = o['w'], o['chin']; grow = W - 7
    inner = [max(0, v + grow) if v > 3 else v for v in inner]; outer = [v + grow if v > 4 else v for v in outer]; G, M, T = (0, 255, 0), (255, 0, 255), (255, 0, 0)
    def tint(i, side, y): # which of the hair's two colors goes here
        x = 15 - i if side < 0 else 16 + i; edge = i >= (outer[y] if y < len(outer) else 0) - 3 or y < 3; n = noise(x // 2, (y + x // 2 % 2) // 2, seed)
        if o['tips'] and not o['dip'] and kind in ('rope', 'twist') and (y >= len(outer) - 4 or (kind == 'twist' and y < 2)): return rgb(HAIR[o['tips']].split()[y % 2])
        if kind == 'curl': return hl if edge and n > .38 else hl if n > .9 and y < 5 else hr
        if kind == 'line': return hl if (noise(x // 2, seed) > .5 and y in range(1, 5) and noise(x, y, seed) > .3) or (y > 12 and x % 3 == seed % 3) else hr
        if o['dip'] and y >= o['dip'] - (x % 3): return rgb(HAIR[o['tips']].split()[x % 2])
        if kind == 'rope': return (hl if (x + y // 5) % 2 else hr) if y > 6 else hl if noise(x // 2, y // 2, seed) > .6 else hr
        if kind == 'twist': return hl if (x + y) % 3 == 0 else hr
        if kind == 'rows': return mix(hr, sh, .5) if i in (2, 5) and y < 6 else hl if i in (1, 4, 7) and y < 7 else hr
        return hr
    def lock(under): # under: before the face, so the lengths tuck in behind it
        for y, w in enumerate(outer):
            for side in (-1, 1):
                a = inner[y] if y < len(inner) else W + 1; ww = w
                if bump and w and noise(y // 1, side, seed, 'b') > .62 and y < len(outer) - 1: ww -= 1
                for i in range(0, ww):
                    if kind in ('rope', 'line') and len(outer) > 12 and y > len(outer) - 5 and noise(15 - i if side < 0 else 16 + i, seed, 'end') * 4 < y - (len(outer) - 5): continue
                    if i < (a if not under else min(a, 6 if y > 11 else a)): continue
                    c = tint(i, side, y)
                    if y >= clip and i >= W - 0: c = mix(sh, hr, .62 if y < clip + 2 else .4)
                    if o['hair'] == 'buzz': c = mix(sh, hr, .58)
                    put(15 - i if side < 0 else 16 + i, y, c)
                if bump and y == 0:
                    for i in range(0, w): 
                        if noise(i // 1, side, seed, 'top') > (.55 if bump == 1 else .45) and i % 2: 
                            x = 15 - i if side < 0 else 16 + i; px[x, 0] = (0, 0, 0, 0)
    longer = len(outer) > 14 and not hm
    if longer: lock(True)
    # jersey: shirt, collar and sleeve trim in the club's own colors
    for y, w in ((25, 8), (26, 11), (27, 13), (28, 14), (29, 15), (30, 15), (31, 16), (32, 16), (33, 16), (34, 16), (35, 16)): R(0, w - 1, y, G)
    for y in (25, 26, 27, 28, 29, 30): i = [7, 7, 6, 5, 3, 1][y - 25]; R(max(0, i - 1), i, y, M); 
    for y in range(29, 36): P(13, y, M)
    for y in range(30, 36): P(14, y, T)
    # neck, with the shadow of his chin
    for y in range(20, 30): w = [6, 6, 6, 6, 6, 6, 6, 5, 4, 2][y - 20] + min(0, grow); R(0, w - 1, y, base)
    for y in range(20, chin + 4): R(0, 5 + min(0, grow) - (y - chin if y > chin else 0) * 2, y, sh)
    R(0, 1, chin + 3, deep) if o['cup'] else None
    if o['neck']: [R(0, w, y, mix(base, (30, 34, 46), .34)) for y, w in ((25, 4), (26, 4), (27, 3))]
    if o['turtle']: c = rgb(o['turtle']); [R(0, w, y, c if y > 25 else mix(c, ink, .12)) for y, w in ((25, 6), (26, 5), (27, 5), (28, 4), (29, 2))]
    if o['chain']: c = rgb(o['chain']); [P(q, y, c if q % 2 else mix(c, ink, .25)) for q, y in ((5, 25), (5, 26), (4, 27), (3, 28), (2, 29), (1, 30), (0, 30))]
    # ears
    e = o['ears']
    for y in range(12, 12 + e + 1): P(W, y, base if y != 13 else sh)
    if e > 4: [P(W + 1, y, base) for y in range(12, 11 + e)]; P(W + 1, 13, base); P(W, 13, sh); P(W, 14, sh)
    # the face, with the darker tone running down its edge
    J = JAW[o['jaw']]
    def half(y):
        if o['cut'] and y >= 14: return o['cut'][min(len(o['cut']) - 1, y - 14)]
        k = chin - y; return W - (J[len(J) - 1 - k] if 0 <= k < len(J) else 0)
    if hm: # the top of his head, only as far out as his hair goes
        lo, hi = 99, -1; seen = 0
        for y in range(0, 10):
            q = span.get(y) or []; q = q if seen or not q or q[-1] - q[0] < len(q) else []; seen += bool(q)
            if q: lo, hi = min(lo, q[0]), max(hi, q[-1])
            elif seen: lo, hi = lo - 1, hi + 1
            if y > 7: lo, hi = 0, 31
            if seen: [put(x, y, base) for x in range(max(lo, 16 - W), min(hi, 15 + W) + 1)]
    for y in range(10 if hm else 6 + o['low'] if o['hair'] == 'bald' else 4 + o['low'], chin + 1):
        w = half(y); top = inner[y] if y < len(inner) and o['hair'] not in ('bald',) else W; R(0, w - 1, y, base); P(w - 1, y, sh)
        if y < chin and half(y + 1) < w: R(half(y + 1) - 1, w - 1, y, sh)
        if y < 10 and o['hair'] != 'bald':
            up = inner[y - 1] if y - 1 < len(inner) else W
            for i in range(up, w): P(i, y, sh)
    if o['hair'] == 'bald' and not hm: [(R(0, a, y, base), P(a, y, sh)) for y, a in ((2 + o['low'], W - 4), (3 + o['low'], W - 3), (4 + o['low'], W - 2), (5 + o['low'], W - 1))]; R(1, 3, 4, mix(base, (255, 236, 210), .16))
    R(0, half(chin) - 1, chin, sh)
    if o['blush']: c = mix(base, (232, 104, 92), .4); [P(i, 17, c) for i in (3, 4)]
    if o['crease']: P(3, 17, sh); P(4, 18, sh)
    # brows
    B = mix(hr, ink, .3) if not o['browc'] else rgb(o['browc']); y = o['by']; b = o['brow']
    if b in BROW: # a faint brow lets the skin show through
        B = mix(B, base, {1: .45, 2: .16, 3: 0}[o['bw']]); [P(i + 1, y - 1 + r, B if ch == 'B' else mix(B, base, .45)) for r, q in enumerate(BROW[b].split()) for i, ch in enumerate(q) if ch != '.']
    if b == 'drop': R(2, 4, y, B); P(1, y + 1, mix(B, deep, .35)); P(5, y + 1, B)
    if b == 'thick': R(1, 5, y, B); P(5, y + 1, B); P(2, y + 1, mix(B, deep, .55)); P(3, y + 1, mix(B, deep, .55))
    if b == 'flat': R(2, 5, y, B)
    if b == 'thin': R(2, 4, y, B); P(5, y + 1, B)
    if b == 'mean': R(3, 5, y, B); R(1, 3, y + 1, B)
    if b == 'arch': R(3, 4, y - 1, B); R(2, 2, y, B); P(5, y, B)
    if o['scar']: put(20, y, base)
    # eyes
    wt = (252, 252, 252); iris = rgb(o['iris']) if o['iris'] else ink; el = o['eye']; lid = mix(deep, ink, .4); R(2, 4, 12, lid if o['lid'] else sh); 
    if el == 'big': R(2, 4, 12, wt); P(3, 12, ink); R(2, 4, 11, lid) if y < 11 and b in ('flat', 'thin', 'arch') else None
    R(2, 4, 13, wt); P(3, 13, ink)
    if el in ('', 'big', 'wide'): R(2, 4, 14, wt); P(3, 14, iris)
    if el == 'wide': P(5, 13, wt); P(5, 12, lid); P(5, 14, wt)
    if el == 'narrow': P(3, 13, iris); R(2, 4, 14, sh)
    if el == 'sleepy': R(2, 4, 13, sh); R(2, 4, 14, wt); P(3, 14, ink)
    if el in EYE: # L lash line, w white, v white in the shade of his lids, k pupil, i iris, s shade, c crease, . skin: from beside the nose out, three rows
        key = dict(L=lid if o['lid'] else mix(sh, deep, .25), w=wt, k=mix(iris, ink, .55) if o['iris'] else ink, i=iris, v=mix(wt, base, .18), s=sh, c=mix(sh, deep, .35)); key['.'] = base
        for r, q in enumerate(EYE[el].split()): [P(i + 2, 12 + r, key[ch]) for i, ch in enumerate(q)]
    P(1, 12, sh)
    if o['eb']: R(2, 4, 15, (18, 18, 20)); (o['eb'] > 1 and R(3, 4, 16, (18, 18, 20)))
    # nose
    n = o['nose']; [put(16, yy, sh) for yy in range(13, 16)] if o['bridge'] else None
    if n in NOSE: [P(i, 15 + r, sh if ch == 's' else mix(sh, deep, .45)) for r, q in enumerate(NOSE[n].split()) for i, ch in enumerate(q) if ch != '.']
    else: R(0, n - 1, 16, mix(sh, deep, .45)); (n > 2 and P(n - 1, 15, sh))
    if o['bridge'] > 1 and n not in NOSE: R(0, 1, 16, sh); R(0, 1, 17, mix(sh, deep, .45)) if not o['mus'] else None
    # mouth
    m = o['mouth']; L = o['lips']
    def mouth():
        if not m or m == 'smirk':
            R(0, 1, 18, lip) if L > 1 else None; R(0, 2, 19, lip); P(2, 19, mix(lip, low, .5)); R(0, 1, 20, low if L > 1 else sh)
            if L > 2: R(0, 2, 18, lip); R(0, 2, 20, low); P(3, 19, mix(lip, low, .5))
            if L == 1: R(0, 2, 19, mix(low, deep, .3)); R(0, 1, 20, lip); R(0, 1, 18, base)
            if m == 'smirk': put(19, 18, low); put(19, 19, sh)
        if m == 'grin': R(0, 2, 18, low); R(0, 1, 19, wt); P(2, 19, mix(lip, low, .5)); R(0, 1, 20, lip) # an easy smile
        if m == 'big': R(0, 2, 18, low); P(3, 18, mix(sh, low, .6)); R(0, 2, 19, wt); R(0, 1, 20, lip); P(2, 20, low) # all the way, about half his face
    # beard: trimmed, one flat color with clean edges, and skin left clear around the mouth
    k = o['beard']; q = {'short': mix(sh, bd, .54 if o['tone'] > 5 else .7), 'stub': mix(base, bd, .24 if o['tone'] > 5 else .34)}.get(k, bd); faint = mix(sh, bd, .34 if o['tone'] > 5 else .45)
    if o['edge'] and k != 'stub': [P(half(y) - 1, y, faint if o['edge'] < 2 else mix(sh, bd, .7)) for y in range(15, chin + 1)]
    if k in ('stub', 'short', 'full', 'big'):
        for y in range(14, chin + 1): # sideburn, cheek line, then the whole chin
            w = half(y); a = w - 1 if y < 16 else w - 2 if y < 18 else (4 if k in ('full', 'big') else max(4, w - 3)) if y < 21 else 1 if y == 21 and k != 'stub' else 0; R(max(0, a), w - 1, y, q)
        for y, w in {'full': [(chin + 1, half(chin) - 1)], 'big': [(chin + 1, half(chin) + 1), (chin + 2, half(chin)), (chin + 3, half(chin) - 2)]}.get(k, []): R(0, w - 1, y, q)
    if k == 'strap': [P(half(y) - 1, y, q) for y in range(13, chin + 1)]; R(0, half(chin) - 1, chin, q); R(0, 3, chin + 1, q)
    if k == 'goatee' and o['cup']: P(0, 21, bd); [P(i, 22, bd) for i in (0, 2, 3)]; R(0, 3, 23, bd); P(0, 23, bl); R(0, 2, 24, bd); P(4, 21, faint); P(4, 22, faint)
    elif k in ('goatee', 'goat'): g = chin - 23; R(0, 1, 22 + g, bd); R(0, 2, 23 + g, bd); R(0, 1, 24 + g, bd); (k == 'goat' and R(0, 2, 22 + g, bd))
    if k == 'chin': R(0, 1, chin - 1, bd); R(0, 1, chin, bd)
    if k == 'long': g = chin - 23; R(0, 1, 22 + g, bd); R(0, 2, 23 + g, bd); R(0, 2, 24 + g, bd); R(0, 1, 25 + g, bd); R(0, 1, 26 + g, bd)
    if o['bm']: # a beard drawn by hand: first row, then rows from the middle out. b solid, s thin enough to see skin
        for yy, row in enumerate(o['bm'][1]): [P(i, o['bm'][0] + yy, {'b': bd, 'l': bl, 's': mix(base, bd, .5)}.get(ch) or rgb(o['pal'][ch])) for i, ch in enumerate(row) if ch != '.']
    mouth()
    u = o['mus']; mc = {'short': q}.get(k, bd if u == 'full' or k in ('full', 'big') else mix(sh, bd, .72))
    if u and o['cup']: P(1, 17, mix(bd, deep, .25)); P(2, 17, mix(bd, deep, .25)); P(3, 18, mix(bd, deep, .35))
    elif u == 'split' and k not in ('short', 'full', 'big'): R(1, 2, 17, mix(sh, bd, .36)) # just a light one, bare in the middle
    elif u or k in ('short', 'full', 'big'): R(0, 3 if u == 'full' or k in ('full', 'big') else 2, 17, mc)
    if (u or k in ('short', 'full', 'big')) and u not in ('split', 'bushy') and not o['cup']: P(0, 17, mix(base, mc, .3 if u == 'thin' else .5)) # the dip under his nose
    if (u == 'full' and not k) or k in ('full', 'big'): P(4, 17, mc)
    if u == 'bushy': R(0, 3, 17, bd); P(4, 18, bd); R(1, 2, 16, bd); P(0, 16, mix(sh, deep, .45))
    if k == 'goat' or (k in ('full', 'big') and half(20) > 6): P(4, 18, mc) if not o['mouth'] else None
    if o['ear']: c = rgb(o['ear']); P(W, 12 + e, c); P(W, 13 + e, mix(c, ink, .15)) if e > 3 else None
    if hm:
        for y, q in enumerate(hm):
            for x, ch in enumerate(q):
                if ch == '.' and not o['clean'] and 0 < y < 11 and hm[y - 1][x] != '.' and 16 - W <= x <= 15 + W and px[x, y][:3] in (base, sh) and px[x, y][3]: put(x, y, sh) # its shadow on the forehead
                if ch != '.': put(x, y, {'k': hr, 'K': hl, 'Y': rgb(o['hy'] or o['hl'])}.get(ch) or rgb(o['pal'][ch]))
    elif not longer: lock(False)
    if longer: # only what sits on his forehead; the lengths stay behind the shoulders' front edge
        for y, w in enumerate(outer):
            for side in (-1, 1):
                a = inner[y] if y < len(inner) else W + 1
                for i in range(a, w): put(15 - i if side < 0 else 16 + i, y, tint(i, side, y))
    if o['rag'] and not hm: # a durag, tied flat
        c = rgb(o['rag']); hi = mix(c, (255, 255, 255), .16)
        z = o['low']
        for y, w in enumerate([3, 6, 7, 8, 8, 8, 8][z // 2:]): y += z; R(0, W + w - 8 if w > 6 else w, y, c); (y < 6 + z // 2 and P(max(0, w - 5), y, hi))
        P(W, 8, c); P(W, 9, c); R(0, W, 5 + z, mix(c, (0, 0, 0), .35))
    if o['band']:
        c = rgb(o['band']); c2 = rgb(o['bandd']) if o['bandd'] else mix(c, ink, .2)
        for y in (4 + o['low'], 5 + o['low'], 6 + o['low']): R(0, W, y, c if y < 6 + o['low'] or o['bandd'] else c2)
        if o['bandd']: [put(x, y, c2) for y in (4 + o['low'], 5 + o['low'], 6 + o['low']) for x in range(15 - W, 17 + W) if (x + (y % 2) * 2) % 4 < 2]
    for x, y, c in o['extra']: # one-off pixels: a lock of hair, a curl, a nose stud
        if hm and (len(c) < 6 or y < 10): continue
        c = {'k': hr, 'K': hl, 'b': base, 's': sh, 'd': deep, 'B': bd, '.': None}.get(c, 0) if len(c) < 6 else rgb(c)
        if c is None: px[x, y] = (0, 0, 0, 0)
        else: put(x, y, c)
    return im
