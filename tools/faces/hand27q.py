"""Every long-haired player again, one at a time from his photo: where it parts, how far it reaches at each row, where it ends, what falls on his forehead."""
from hand27h import _mix
from hand27o import at, line
HAIR = set('kKmbtTrqRBy')
INN = {
'R': [(1, 0), (5, 0), (6, 4), (7, 5), (8, 6), (40, 6)],            # pulled back, a round hairline
'P': [(1, 0), (4, 0), (5, 2), (6, 3), (8, 4), (11, 5), (14, 6), (40, 6)],  # parted, falling past his temples
'E': [(1, 0), (5, 0), (6, 5), (7, 6), (12, 7), (13, 8), (18, 8), (19, 7), (22, 6), (40, 6)], # behind his ears
'L': [(1, 0), (6, 0), (7, 3), (9, 4), (12, 5), (15, 6), (40, 6)],  # low over his brow
'C': [(1, 0), (14, 7), (40, 6)]}                                   # comes out from under a cap
def draw(inn, out, end, style='loc', right=None, bang=(), knots=(), tip=None, seed=0, cut=None, ends=(0, 2, 1, 3, 0, 2), top=None):
    g = [['.'] * 32 for _ in range(36)]; I = INN[inn]
    pts = lambda s: [tuple(float(v) for v in q.split(':')) for q in s.split()]
    O = (pts(out), pts(right or out)); E = end if type(end) is tuple else (end, end)
    for side in (0, 1):
        for y in range(int(O[side][0][0]), 36):
            o = at(O[side], y); i = round(at(I, y))
            if cut and 18 <= y <= 25: i = min(i, cut[min(10, y - 14)])
            if style in ('curl', 'wave') and y > 8: o += (0, .6, .6, 0)[(y + side * 2 + seed) % 4]
            o, w = round(o), round(at(O[side], y)) # his locs hang straight even where the outline is ragged
            for d in range(i, o):
                if y <= 5 and inn in 'PL': n, edge = (d - y + 42) // 3, (d - y + 42) % 3 == 2 # combed away from the part
                elif y <= 5: n, edge = (d + side) // 2, (d + side) % 2 == 1
                else: n, edge = (w + 1 - d) // 2, (w + 1 - d) % 2 == 1
                if y > 15 and y > E[side] - ends[(n + side * 2 + seed) % len(ends)]: continue
                p = y + n * 2 + side + seed
                if style == 'braid': c = 'k' if edge else 'K' if p % 2 else 'm'
                elif style == 'twist': c = 'k' if edge and p % 3 else 'K' if p % 3 == 0 else 'm'
                elif style == 'curl': c = 'k' if edge and p % 4 else 'K' if p % 4 in (0, 1) else 'm'
                else: c = 'k' if edge else 'K' if p % 5 in (0, 1) else 'm'
                g[y][16 + d if side else 15 - d] = c
    for x in knots: g[int(O[0][0][0]) - 1][x] = 'k' if x % 2 else 'm'
    for n, p in enumerate(bang):
        for y, x in line(p): g[y][x] = 'K' if (y + n) % 3 == 0 else 'k'
    seen = set() # no loose ends floating on his collar
    for y in range(36):
        for x in range(32):
            if g[y][x] == '.' or (y, x) in seen: continue
            q = [(y, x)]; seen.add((y, x))
            for a, b in q:
                for e in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= e[0] < 36 and 0 <= e[1] < 32 and e not in seen and g[e[0]][e[1]] != '.': seen.add(e); q.append(e)
            if len(q) < 5:
                for a, b in q: g[a][b] = '.'
    if tip:
        for y in range(36):
            for x in range(32):
                c = g[y][x]; d = 15 - x if x < 16 else x - 16; s = tip[1] if len(tip) > 1 else None
                if c in 'kmK' and y >= tip[0] + (d * 5 + (x > 15)) % 3 and (s is None or (x > 15) == (s == 'R')): g[y][x] = {'k': 'b', 'm': 't', 'K': 'T'}[c]
    return '\n'.join(''.join(r) for r in g)
B = lambda *p: [[(int(a), int(b)) for a, b in (q.split(':') for q in s.split())] for s in p] # locs on his forehead: row:column
P = {
# NFL
'Jonathan Taylor': dict(inn='R', out='3:5 4:7 6:8 12:9 20:9', end=(24, 23), style='braid', ends=(1, 0, 2), ear=0),
'CeeDee Lamb': dict(inn='E', out='2:5 3:7 5:8 9:9 13:11 20:11 26:13 32:14', end=32, style='twist', knots=(14, 17)),
'Cam Ward': dict(inn='R', out='3:5 4:7 7:9 13:9 20:9', end=(24, 27), style='twist', ends=(1, 0, 2, 0)),
'Derek Stingley': dict(inn='P', out='2:5 3:7 5:9 9:10 13:11 20:12 26:13', end=31, tip=(13,), hr='22150f', hl='5b3b28', tc=('38241a', '6d482f', 'a0713f')),
'Malik Nabers': dict(inn='P', out='3:5 4:7 7:8 13:9 20:9', end=(24, 23), style='twist', bang=B('5:12 8:11 11:10'), ends=(2, 0, 3, 1)),
'A.J. Brown': dict(inn='R', out='3:5 4:7 7:9 13:10 19:11', right='3:5 4:7 7:9 13:9 18:11 21:12', end=(24, 23), style='twist'),
'James Cook': dict(inn='R', out='2:5 3:7 6:8 13:9 20:9 27:11', end=30, style='curl', knots=(13, 14, 17), ends=(1, 0, 2, 0)),
'Ashton Jeanty': dict(inn='P', out='2:5 3:7 5:8 9:9 13:10 20:11 26:13', end=(31, 32), style='twist', tip=(9,), tc=('5f3414', 'a4631f', 'd99a45')),
'Jalen Ramsey': dict(inn='R', out='1:5 2:7 4:9 9:11 16:11 24:10', end=(28, 25), style='curl', ends=(0, 1, 0)),
'Marvin Harrison Jr.': dict(inn='P', out='2:5 3:7 6:8 13:9 20:9 27:10', end=32, tip=(24,), tc=('140f0d', '2c211c', '6b5342')),
# college
'Malachi Toney': dict(inn='P', out='2:5 3:7 6:9 11:10 16:12 23:12', end=(29, 28), tip=(20,), tc=('1c1512', '3a2a22', '5f4536')),
'Jesse Legree': dict(inn='R', out='2:5 3:7 6:8 13:9 19:9', end=(26, 25), style='braid', ends=(0, 2, 6)),
'Colin Simmons': dict(inn='L', out='2:5 3:7 6:8 12:9 18:10', end=(21, 22), style='twist', bang=B('6:14 9:13', '6:17 8:18 10:18', '6:11 10:11', '6:20 10:21')),
'Xavier Gilliam': dict(inn='P', out='2:5 3:7 5:9 9:10 14:11 20:11', end=(24, 23), bang=B('4:16 7:18 10:20 13:21', '4:15 7:12 10:11')),
'Sammy Omosigho': dict(inn='R', out='2:5 3:7 6:8 11:9 17:10 21:11', end=(23, 25), style='braid', ends=(0, 3, 1, 2)),
'Ashton Hampton': dict(inn='P', out='2:4 3:6 5:8 10:9 16:9 20:10', end=(21, 22), style='braid', bang=B('5:12 8:11 12:10 15:10', '5:19 8:20 12:21')),
'KJ Bolden': dict(inn='P', out='2:5 3:7 6:8 13:9 18:10 22:10', end=(24, 25), style='curl', tip=(4,), tc=('6b4720', 'a87a38', 'e0b867')),
'LaDainian Fields': dict(inn='P', out='2:5 3:7 5:8 9:10 14:11 20:13 26:14', end=33),
'Dylan Riley': dict(inn='P', out='1:4 3:6 6:8 10:9 16:9 21:10', end=25, tip=(15,), tc=('3e2b1b', '6f4b2d', 'a87849')),
'Wayne Knight': dict(inn='R', out='3:5 4:6 7:7 11:9 17:10 22:11', end=(30, 29), style='curl', ends=(1, 3, 0, 2)),
"Trey'Dez Green": dict(inn='R', out='2:5 3:7 6:9 11:10 20:11', end=(25, 26), knots=(15, 16)),
'Makilan Thomas': dict(inn='L', out='3:5 4:7 7:8 16:8 20:9', end=(23, 22), style='curl', bang=B('6:13 8:12 9:12', '6:15 8:16 9:15', '6:18 9:19', '6:21 10:21')),
'Evan Tengesdahl': dict(inn='R', out='3:5 4:6 7:8 13:9 20:10', end=26, style='curl'),
'Tobi Osunsanmi': dict(inn='P', out='3:5 4:7 7:9 13:9 20:10', end=(22, 23), style='braid', bang=B('5:18 8:20 12:21 15:21')),
'Bear Alexander': dict(inn='R', out='1:4 2:6 4:8 8:10 14:12 20:12 23:11', end=(24, 25), style='curl', ends=(0, 1, 0)),
'Kelley Jones': dict(inn='L', out='1:5 2:7 4:9 9:10 15:11', end=(20, 21), style='twist', bang=B('6:13 9:12', '6:19 9:20', '6:11 11:10')),
'DJ Pickett': dict(inn='R', out='2:6 4:8 8:9 14:10 20:11 26:13', end=33, ends=(0, 1, 2)),
'Dakorien Moore': dict(inn='R', out='3:5 4:7 7:8 15:9 21:10', end=27, style='curl', tip=(18,), tc=('2c1b12', '583622', '8a5a38')),
'Xavier McKinney': dict(inn='P', out='2:5 3:7 6:9 11:10 16:12 22:11 27:12', end=(29, 30), style='curl', ends=(0, 2, 0, 1), bang=B('5:13 7:12 10:10')),
'Nik Bonitto': dict(inn='R', out='2:6 4:8 9:9 14:9 19:10 24:11', end=(27, 26)),
'Demario Davis': dict(inn='C', out='13:7 17:9 21:10 25:12', end=(30, 31)),
'Jaycee Horn': dict(inn='C', out='14:9 18:10 23:9', end=(26, 25), style='curl'), # drawn whole in horn(); keeps everyone's place in the list
'Rashee Rice': dict(inn='R', out='2:6 4:8 8:9 14:10 19:9', end=(23, 24), style='curl', ends=(0, 1, 0)),
'Omarion Hampton': dict(inn='L', out='1:5 2:7 4:9 9:10 14:11 20:12', end=(26, 25), style='curl', bang=B('6:15 9:15 12:14', '6:17 10:18', '6:12 11:11', '6:20 11:21')),
'Quinshon Judkins': dict(inn='P', out='2:5 3:7 6:8 13:9 20:10', right='2:5 3:7 6:9 14:9 20:11', end=(28, 29), tip=(0, 'R'), tc=('8a6630', 'c79f54', 'ecd08c')),
'Omar Cooper': dict(inn='R', out='2:4 3:6 6:8 11:9 16:10 21:12 27:13', end=30, bang=B('5:13 8:12 12:11 16:10')),
'David Bailey': dict(inn='L', out='2:5 3:7 6:8 12:9 20:10', end=(24, 25), style='braid', ends=(1, 0, 2)),
'Arvell Reese': dict(inn='E', out='2:4 3:6 6:8 11:10 16:11 21:12', end=(27, 26), style='curl', knots=(15,)),
'Ryan Wingo': dict(inn='R', out='3:6 4:7 7:8 12:9 17:10', end=(21, 20), style='twist', ends=(0, 2, 1)),
'Bryce Underwood': dict(inn='R', out='2:5 3:7 7:8 13:9 18:11 23:12', end=(30, 29), style='twist'),
'Kayden Dixon-Wyatt': dict(inn='R', out='2:5 3:7 5:9 10:10 16:11 22:12', end=(27, 28), style='curl', ends=(0, 2, 1, 3)),
'Calvin Russell': dict(inn='P', out='1:4 2:7 4:9 8:12 13:13 18:12', end=(23, 22), knots=(14, 16, 19), bang=B('5:14 8:12 13:11', '5:18 7:19 9:20'), ends=(0, 3, 1, 4)),
'Mason Lewis': dict(inn='P', out='1:5 2:7 4:10 7:12 11:14 16:13 20:12', end=(23, 24), style='curl', bang=B('5:18 8:20 11:21')),
'Savion Hiter': dict(inn='P', out='1:4 2:6 4:8 9:10 15:11', end=(23, 22), bang=B('5:14 8:13 12:12', '5:17 8:18 11:19', '5:19 8:20 12:21')),
'Jermaine Bishop': dict(inn='P', out='2:4 3:6 5:8 10:9 16:10', end=(22, 23), style='twist', bang=B('4:14 9:14', '4:17 7:18 10:19'), ends=(0, 3, 1)),
'Chris Henry': dict(inn='R', out='3:5 4:7 7:8 12:9 17:10 21:11 26:12', end=(29, 30), style='twist', ends=(0, 2, 1)),
'Tyler Atkinson': dict(inn='R', out='2:5 3:7 6:8 12:9 20:9 24:11', end=(26, 27), style='curl', ends=(0, 2, 1)),
'Jett Washington': dict(inn='P', out='2:5 3:7 7:8 13:9 18:10', end=(25, 23), style='twist', ends=(0, 2, 4, 1)),
'Emmett Johnson': dict(inn='R', out='2:5 3:7 6:8 10:9 15:10', end=(22, 18), style='twist', ends=(0, 2, 1)),
}
KEEPS = ('hr', 'hl', 'ear')
def apply(S):
    for i, (n, k) in enumerate(P.items()):
        o = S[n]; k = dict(k); tc = k.pop('tc', None); old = [list(r.ljust(32, '.')) for r in o['map'].split('\n')]
        for q in KEEPS:
            if q in k:
                v = k.pop(q)
                if v == 0: o.pop(q, None)
                else: o[q] = v
        if k['inn'] == 'E': o['ears'] = 4
        g = [list(r) for r in draw(seed=i % 4, cut=o.get('cut'), **k).split('\n')]; p = dict(o.get('pal') or {})
        for y, r in enumerate(old): # caps, headbands and faded temples stay
            for x, c in enumerate(r):
                if (c not in HAIR or n == 'Rashee Rice' and c == 'r') and c != '.' and y < 36 and not (c == 'f' and g[y][x] != '.'): g[y][x] = c
        if n != 'Evan Tengesdahl': o['hl'] = _mix(o.get('hl') or '3a3230', '120e0d', .2)
        hl = o['hl']; p['m'] = _mix(o.get('hr') or '100d0c', hl, .48)
        if tc: p['b'], p['t'], p['T'] = tc
        if n == 'Mason Lewis': # red on his right side only
            p.update(r='54141f', q='7a2231', R='a5324a')
            for y in range(6, 26):
                for x in range(0, 9):
                    if g[y][x] in 'kmK' and (x < 4 or y > 11 and x < 7 and (x + y // 5) % 3): g[y][x] = {'k': 'r', 'm': 'q', 'K': 'R'}[g[y][x]]
        o['pal'] = p; o['map'] = '\n'.join(''.join(r) for r in g)
    horn(S['Jaycee Horn'])
def horn(o): # a snug skull cap down to his temples, ears out, locs hanging from behind them, longer on his right
    r = {3: (12, 'cccccccc'), 4: (10, 'cccccccccccc'), 5: (9, 'ccccccccppcccc'), 6: (9, 'ccccccpppppccc'), 7: (8, 'cccccpppccpccccc'), 8: (8, 'cccccccccccccccc'), 9: (8, 'cCCCCCCCCCCCCCCc'), 10: (8, 'ccCC........CCcc'), 11: (8, 'cc............cc'), 12: (8, 'c..............c'),
    }
    g = []
    for y in range(36):
        x, t = r.get(y, (0, '')); g.append(('.' * x + t).ljust(32, '.')[:32])
    # behind the jaw both sides mirror: keep his left side tight to the neck
    g[18] = '.......kK..............Kk.......'; g[19] = '.......kmk............kmk.......'; g[20] = '......kKkm............mkKk......'; g[21] = '......kmkK............KkmK......'; g[22] = '......KkmkK..........KkmkK......'
    g[23] = '.......kKkmk........mkKkmk......'; g[24] = '......kmkKkm........kKkmkKk.....'; g[25] = '......kKkmkK........mkmkKkm.....'; g[26] = '......KkmkKk.........k.kmkK.....'
    g[27] = '.......kKkmk....................'; g[28] = '........mkKk....................'; g[29] = '.........km.....................'
    o['map'] = '\n'.join(g); o['ears'] = 5; o['hl'] = '352c29'; o['pal'] = dict(o['pal'], m='1f1a18')
