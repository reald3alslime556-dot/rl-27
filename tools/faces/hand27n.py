"""Long hair, redrawn: every loc starts at the part, bends over the head and hangs down, with its own shadow, its own light and a thin tip."""
from hand27h import _mix
FAM = [('k', 'm', 'K'), ('b', 't', 'T'), ('r', 'q', 'R')] # dark, middle, light: his hair, his lighter ends, dyed locs
def depth(hair, solid): # how far in from the open air each hair pixel is, going over the top and round the sides
    D = {}
    for x, y in hair:
        side = -1 if x < 16 else 1; a = 0
        while (x + side * (a + 1), y) in solid: a += 1
        b = 0
        while (x, y - b - 1) in solid: b += 1
        c = 0
        while (x + side * (c + 1), y - c - 1) in solid: c += 1
        D[x, y] = min(a, b, int(c * 1.35))
    return D
def locs(m, pal, ends=1, wide=2, seed=0, tips=True):
    g = [list(r.ljust(32, '.')[:32]) for r in m.split('\n')]; g += [['.'] * 32 for _ in range(36 - len(g))]; g = g[:36]
    fam = {c: f for f in FAM if f[1] == 'm' or f[1] in pal for c in f}
    hair = {(x, y) for y in range(36) for x in range(32) if g[y][x] in fam}; solid = {(x, y) for y in range(36) for x in range(32) if g[y][x] != '.'}
    if tips: # uneven, thin ends
        for side in (0, 1):
            cols = [x for x in (range(16) if not side else range(31, 15, -1)) if any((x, y) in hair for y in range(17, 36))]
            for i, x in enumerate(cols):
                ys = [y for y in range(17, 36) if (x, y) in hair]; B = max(ys)
                if B < 18: continue
                cut = ((1, 0) if wide == 2 else (1, 0, 1))[i % wide] + (0, 1, 0, 2, 1)[(i // wide + side * 2 + seed) % 5]
                for y in range(B - cut + 1, B + 1):
                    if y > 17 and (x, y) in hair and (x, y + 1) not in solid: pass
                    if (x, y) in hair: hair.discard((x, y)); solid.discard((x, y)); g[y][x] = '.'
    D = depth(hair, solid)
    for (x, y), d in D.items():
        n = d // wide; i = d % wide; f = fam[g[y][x]]; h = abs(x - 15.5); s = int(h * .8) + y # how far down the loc
        turn = (s * 1 + n * 3 + (x > 15) * 2 + seed) % 6
        if i == wide - 1: c = f[0] # the gap in shadow
        else: c = f[2] if turn in (0, 1) or (3 <= h <= 8 and y < 8 and turn == 2) else f[1]
        g[y][x] = c
    return '\n'.join(''.join(r) for r in g)
def flow(m, tones='mKmk', seed=0): # straight hair, brushed down from the part
    g = [list(r.ljust(32, '.')[:32]) for r in m.split('\n')]; g += [['.'] * 32 for _ in range(36 - len(g))]; g = g[:36]
    hair = {(x, y) for y in range(36) for x in range(32) if g[y][x] in 'kKmM'}; solid = {(x, y) for y in range(36) for x in range(32) if g[y][x] != '.'}
    for x in range(32): # soft, uneven ends
        ys = [y for y in range(20, 36) if (x, y) in hair]
        if ys:
            for y in range(max(ys) - (1, 0, 2, 0, 1, 3)[(x + (x > 15)) % 6] + 1, max(ys) + 1): hair.discard((x, y)); solid.discard((x, y)); g[y][x] = '.'
    for (x, y), d in depth(hair, solid).items():
        h = abs(x - 15.5); c = tones[(d + seed + (x > 15)) % len(tones)]
        if 3 < h < 8.5 and y + int(h * .5) in (7, 8) and c != 'k': c = 'K'
        g[y][x] = c
    return '\n'.join(''.join(r) for r in g)
LOCS = '''Jonathan Taylor|CeeDee Lamb|Cam Ward|Derek Stingley|Malik Nabers|A.J. Brown|James Cook|Ashton Jeanty|Jalen Ramsey|Marvin Harrison Jr.|Jeremiah Smith|Malachi Toney|Jesse Legree|Colin Simmons|Xavier Gilliam|Sammy Omosigho|Ashton Hampton|KJ Bolden|LaDainian Fields|Dylan Riley|Wayne Knight|Trey'Dez Green|Makilan Thomas|Evan Tengesdahl|Tobi Osunsanmi|Princewill Umanmielen|Bear Alexander|Kelley Jones|DJ Pickett|Dakorien Moore|Xavier McKinney|Nik Bonitto|Demario Davis|Jaycee Horn|Rashee Rice|Omarion Hampton|Quinshon Judkins|Omar Cooper|Makai Lemon|David Bailey|Arvell Reese|Ryan Wingo|Bryce Underwood|Deuce Geralds|Kayden Dixon-Wyatt|Calvin Russell|Mason Lewis|Savion Hiter|Jermaine Bishop|Chris Henry|Tyler Atkinson|Jett Washington|Emmett Johnson'''.split('|')
STRAIGHT = 'George Kittle|Trevor Lawrence|Tyler Warren'.split('|')
# read off the photos: how far out his hair reaches at each row (columns from the middle), and the row it ends on
FULL = {
'Jesse Legree': ('8-8 14-9 26-9', 26), 'KJ Bolden': ('8-9 14-9 20-10', 24), 'LaDainian Fields': ('8-9 14-11 20-13 26-14', 32), 'Wayne Knight': ('8-8 14-9 20-11 26-11', 30),
'Princewill Umanmielen': ('8-10 14-11 20-13 26-14', 32), 'DJ Pickett': ('8-10 14-11 20-12 28-13', 32), 'Xavier McKinney': ('8-10 14-11 20-12 26-13', 30), 'Quinshon Judkins': ('8-9 14-10 20-11 26-11', 28),
'Omar Cooper': ('8-9 14-10 20-12 26-13', 29), 'Makai Lemon': ('8-8 14-10 20-12 26-14', 30), 'David Bailey': ('8-8 16-9 23-10', 25), 'Arvell Reese': ('8-8 14-10 20-12 24-13', 27), 'Ryan Wingo': ('8-9 14-9 18-10', 22),
'Bryce Underwood': ('8-8 14-10 20-11 26-12', 30), 'Deuce Geralds': ('8-9 12-10 18-12 24-14', 30), 'Kayden Dixon-Wyatt': ('8-9 14-11 24-12', 28), 'Savion Hiter': ('8-10 16-11 21-12', 24), 'Jermaine Bishop': ('8-9 14-10 20-11', 23),
'Chris Henry': ('8-8 14-9 20-11 25-12', 29), 'Tyler Atkinson': ('8-8 14-9 20-10 24-11', 27), 'Jett Washington': ('8-9 14-9 20-10 24-11', 26), 'Marvin Harrison Jr.': ('8-9 16-10 24-11', 30), 'Sammy Omosigho': ('8-9 14-10 20-11', 25),
'Dylan Riley': ('8-9 14-10 20-11', 26), 'Evan Tengesdahl': ('8-8 14-9 20-10', 26), 'Cam Ward': ('8-9 16-10 22-10', 26), 'Jonathan Taylor': ('8-8 16-9 20-9', 24)}
def full(m, rows, end, tip=None, two=False):
    g = [list(r.ljust(32, '.')[:32]) for r in m.split('\n')]; g += [['.'] * 32 for _ in range(36 - len(g))]; g = g[:36]
    P = [tuple(map(int, q.split('-'))) for q in rows.split()]
    for y in range(P[0][0], 36):
        a = max((p for p in P if p[0] <= y)); b = min((p for p in P if p[0] >= y), default=a)
        w = a[1] if a[0] == b[0] else round(a[1] + (b[1] - a[1]) * (y - a[0]) / (b[0] - a[0])); inn = 6 if y < 26 else 7
        for d in range(5 if y > 12 else 6, 16):
            for x, right in ((15 - d, 0), (16 + d, 1)):
                on = inn <= d < w and y <= end - (2 if d == w - 1 else 1 if d == w - 2 else 0)
                if on: g[y][x] = 't' if (tip and y >= tip + (d // 2 * 3 + right) % 3) or (two and right) else 'k'
                elif g[y][x] in 'kmKbtT' and (d >= inn or y > 15): g[y][x] = '.'
    return '\n'.join(''.join(r) for r in g)
def smooth(m, first=None, hat=False): # a round top and no stray pixels on the outline
    g = [list(r.ljust(32, '.')[:32]) for r in m.split('\n')]; top = next(y for y in range(36) if any(c != '.' for c in g[y]))
    H = 'kmKbtTrqR'
    if first:
        for y in range(8):
            for x in range(32):
                if (15 - x if x < 16 else x - 16) >= first and g[y][x] in H: g[y][x] = '.'
    if not hat:
        for y, w in ((top, 5), (top + 1, 7), (top + 2, 8)):
            for x in range(32):
                if (15 - x if x < 16 else x - 16) >= w and g[y][x] in H: g[y][x] = '.'
    for _ in range(2):
        for y in range(1, 24):
            for x in list(range(0, 11)) + list(range(21, 32)):
                o = x - 1 if x < 16 else x + 1
                if g[y][x] in H and (not 0 <= o < 32 or g[y][o] == '.') and g[y - 1][x] == '.' and g[y + 1][x] == '.': g[y][x] = '.'
    return '\n'.join(''.join(r) for r in g)
HAT = ('Jeremiah Smith', 'Nik Bonitto', 'Demario Davis', 'Jaycee Horn', 'Rashee Rice', 'Mason Lewis', 'Bear Alexander', 'Calvin Russell', 'Princewill Umanmielen')
def apply(S):
    for i, n in enumerate(LOCS):
        if n in ('Jeremiah Smith', 'Deuce Geralds'): continue # they keep the hair they had
        o = S[n]; p = o['pal'] = dict(o.get('pal') or {})
        if n == 'Ashton Jeanty': # brown locs with gold ends
            o['map'] = o['map'].translate(str.maketrans('bBy', 'rqt')); p.update(r='4a2716', q='8a4f1e', R='a9682b', b='7d4f1c', t='c88734', T='e6ad58')
        if n in FULL: o['map'] = full(o['map'], *FULL[n], tip={'Deuce Geralds': 21, 'Dylan Riley': 17, 'KJ Bolden': 7}.get(n), two=n == 'Quinshon Judkins')
        o['map'] = smooth(o['map'], int(FULL[n][0].split()[0].split('-')[1]) if n in FULL else None, n in HAT)
        if n in ('Deuce Geralds', 'Chris Henry'): o['brow'] = 'line'
        o['map'] = locs(o['map'], p, seed=i % 5); hl = o.get('hl') or '3a3230'
        p['m'] = _mix(o.get('hr') or '15100f', hl, .55)
    for n in STRAIGHT: S[n]['map'] = flow(S[n]['map'])
    o = S['Sam Cosmi']; o['pal'] = dict(o.get('pal') or {}, m=_mix(o.get('hr') or '15100f', o.get('hl') or '3a3230', .5)) # black and wavy, tucked behind his ears
    o['map'] = flow(full(o['map'], '15-8 18-10 22-12 27-12', 28), 'kmkK')
    for q in ('ear', 'stud', 'extra'): S['Wayne Knight'].pop(q, None)
