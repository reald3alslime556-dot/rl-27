"""The face scans' hair on the career player's smaller head -> js/rl27-hair-stars.js. Long hair is drawn again from the same outlines (hand27q), short cuts are carried over row by row."""
import json, os, re, sys
from stars27 import STARS
from hand27o import at as _at, line
import hand27q as Q
at = lambda P, y: P[0][1] if y < P[0][0] else _at(P, y)
H = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../retro-bowl-ultimate/game/js/rl27-hair-stars.js')
C = 16; K = 11 / 14
ty = lambda y: 1 + (y - 2) * 9 / 11 if y <= 13 else 10 + (y - 13) * 7 / 11
sy = lambda v: 2 + (v - 1) * 11 / 9 if v <= 10 else 13 + (v - 10) * 11 / 7
INN = {'R': [(0, 0), (5, 0), (6, 3), (7, 4), (8, 5), (40, 5)], 'P': [(0, 0), (4, 0), (5, 1), (6, 2), (8, 4), (9, 5), (40, 5)], 'E': [(0, 0), (5, 0), (6, 4), (7, 5), (9, 6), (10, 7), (13, 7), (14, 6), (40, 6)], 'L': [(0, 0), (5, 0), (6, 3), (8, 4), (10, 5), (40, 5)]}
def rgb(h): return [int(h[i:i + 2], 16) for i in (0, 2, 4)]
def long(k, i):
    I = INN[k['inn']]; g = [['.'] * 32 for _ in range(36)]; style = k.get('style', 'loc'); ends = k.get('ends', (0, 2, 1, 3, 0, 2))
    P = lambda s: [(ty(a), b * K) for a, b in (tuple(float(v) for v in q.split(':')) for q in s.split())]
    O = (P(k['out']), P(k.get('right') or k['out'])); E = k['end'] if type(k['end']) is tuple else (k['end'],) * 2; E = [min(22, round(ty(e))) for e in E]
    for side in (0, 1):
        for y in range(max(0, round(O[side][0][0])), 23):
            w = round(at(O[side], y)); o = at(O[side], y); inn = round(at(I, y))
            if style == 'curl' and y > 6: o += (0, .7, .7, 0)[(y + side * 2 + i) % 4]
            for d in range(inn, round(o) + 1):
                if d == 0 and side: continue
                if y <= 4 and k['inn'] in 'PL': n, e = (d - y + 30) // 3, (d - y + 30) % 3 == 2
                else: n, e = (w + 1 - d) // 2, (w - d) % 2 == 0
                if y > 11 and y > E[side] - ends[(n + side * 2 + i) % len(ends)] * .7: continue
                p = y + n * 2 + side + i
                if style == 'braid': c = '#' if e else '+' if p % 2 else 'o'
                elif style == 'twist': c = '#' if e and p % 3 else '+' if p % 3 == 0 else 'o'
                elif style == 'curl': c = '#' if e and p % 4 else '+' if p % 4 in (0, 1) else 'o'
                else: c = '#' if e else '+' if p % 4 == 0 else 'd' if p % 4 == 2 else 'o'
                g[y][C + d if side else C - d] = c
    for b in k.get('bang', ()):
        path = [(round(ty(y)), round(C + (x - 15.5) * K)) for y, x in b]
        for n, (y, x) in enumerate(line(path)):
            if y < 10: g[y][x] = '+' if n % 3 == 1 else '#'
    top = round(O[0][0][0])
    for x in k.get('knots', ()): g[max(0, top - 1)][round(C + (x - 15.5) * K)] = 'o'
    tip = k.get('tip')
    if tip:
        a = ty(tip[0]); s = tip[1] if len(tip) > 1 else None
        for y in range(36):
            for x in range(32):
                if g[y][x] in '#od+' and y >= a + (abs(x - C) * 5 + (x > C)) % 3 * .8 and (s is None or x > C): g[y][x] = {'#': 'x', 'd': 'x', 'o': 'y', '+': 'z'}[g[y][x]]
    seen = set()
    for y in range(36): # nothing floating
        for x in range(32):
            if g[y][x] == '.' or (y, x) in seen: continue
            q = [(y, x)]; seen.add((y, x))
            for a, b in q:
                for e in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                    if 0 <= e[0] < 36 and 0 <= e[1] < 32 and e not in seen and g[e[0]][e[1]] != '.': seen.add(e); q.append(e)
            if len(q) < 4:
                for a, b in q: g[a][b] = '.'
    return g
SH = {'k': 'o', 'K': '+', 'm': 'd', 'y': '+', 'Y': '+', 'f': 'f', 'g': 'l', 's': 'd'}
def short(o, last=13):
    m = [r.ljust(32, '.') for r in o['map'].split('\n')]; g = [['.'] * 32 for _ in range(36)]
    for v in range(0, 11):
        y = round(sy(v)); 
        if not 0 <= y < min(len(m), last): continue
        for x in range(5, 28):
            sx = 15.5 + (x - C) / K; a = m[y][int(sx + .5)] if 0 <= int(sx + .5) < 32 else '.'
            g[v][x] = 'd' if a in 'fg' and abs(x - C) < 5 and v < 7 else SH.get(a, '.' if a == '.' else 'o') # short on top is still hair; only his sides fade
    out = [r[:] for r in g] # a dark edge where hair meets the background, as on the other cuts
    for y in range(11):
        for x in range(5, 28):
            if g[y][x] in 'o+d' and (y == 0 or g[y - 1][x] == '.' and y < 6 or (g[y][x - 1] == '.' and x < 13) or (g[y][x + 1] == '.' and x > 19)): out[y][x] = '#'
    bare = {4: (14, 18), 5: (13, 19), 6: (12, 20), 7: (11, 21), 8: (11, 21)} # no daylight between the hair and his narrower skull
    for y in range(11):
        xs = [x for x in range(32) if out[y][x] != '.']; b = bare.get(y)
        if not xs: continue
        for x in range(xs[0], xs[-1] + 1):
            if out[y][x] == '.' and (y in (2, 3) and out[y - 1][x] != '.' or b and not b[0] < x < b[1] or b and y < 7 and not b[0] <= x <= b[1]): out[y][x] = '#' if b and x in (b[0] - 1, b[1] + 1) else 'o'
    return out
def rows(g):
    ys = [y for y in range(36) if any(c != '.' for c in g[y])]; w = max(abs(x - C) for y in ys for x in range(32) if g[y][x] != '.'); h = 14 if w > 11 else 11
    return ys[0], [''.join(g[y][C - h:C + h + 1]) for y in range(ys[0], ys[-1] + 1)]
SKIP = ('Nik Bonitto', 'Demario Davis', 'Jaycee Horn', 'Rashee Rice') # hair under a cap

MORE = {
'Makai Lemon': dict(inn='E', out='2:5 3:7 5:8 9:9 14:10 20:12 26:14', end=30, style='twist', knots=(14, 17), ends=(0, 3, 1)),
'Jeremiah Smith': dict(inn='R', out='2:5 3:7 5:9 9:11 15:13 21:14', end=(28, 27)),
'Princewill Umanmielen': dict(inn='R', out='2:5 3:7 7:8 13:10 19:12 26:14', end=33, style='twist'),
'George Kittle': dict(inn='P', out='2:5 3:7 8:8 15:10 22:12 28:13', end=(33, 32), ends=(0, 1, 0, 2)),
'Trevor Lawrence': dict(inn='P', out='2:5 3:7 6:8 13:9 19:11 24:12', end=(26, 25), style='curl', ends=(0, 1, 0)),
'Tyler Warren': dict(inn='R', out='2:5 3:7 7:8 14:9 21:11', end=(27, 26), ends=(0, 1, 2, 0)),
'Deuce Geralds': dict(inn='P', out='2:5 3:7 7:8 15:9 23:11', end=(29, 30), tip=(21,), tc=('38241a', '6d482f', 'a0713f')),
'David Gabriel Georges': dict(inn='P', out='2:5 3:7 6:9 12:10 19:11', end=(25, 24), style='twist'),
'Jalen Brewster': dict(inn='P', out='2:5 3:7 5:9 9:10 14:11 20:11', end=(24, 25), style='twist', tip=(18,), tc=('2b1c14', '553725', '8a6040')),
}
NFL = "Ashton Jeanty|CeeDee Lamb|Quinshon Judkins|Derek Stingley|Jalen Ramsey|Malik Nabers|A.J. Brown|James Cook|Jonathan Taylor|Cam Ward|Marvin Harrison Jr.|Omarion Hampton|Xavier McKinney|George Kittle|Trevor Lawrence|Tyler Warren|Makai Lemon|Omar Cooper|David Bailey|Arvell Reese|Emmett Johnson|Patrick Mahomes|Joe Burrow|Lamar Jackson|Josh Allen|Justin Jefferson|Ja'Marr Chase|Jayden Daniels|Caleb Williams|Justin Herbert|Drake Maye|Bo Nix|Jordan Love|Christian McCaffrey|Travis Hunter|Puka Nacua|Zay Flowers|Garrett Wilson|Jaxson Dart|Cam Skattebo|Shedeur Sanders|J.J. McCarthy|Sauce Gardner|Micah Parsons|Aidan Hutchinson|Travis Kelce|Jalen Carter|Jeremiyah Love|Jordyn Tyson".split('|')
COLLEGE = "Jeremiah Smith|Malachi Toney|KJ Bolden|Bryce Underwood|Princewill Umanmielen|Colin Simmons|Dakorien Moore|DJ Pickett|Ryan Wingo|Bear Alexander|Mason Lewis|Calvin Russell|Savion Hiter|Chris Henry|Jalen Brewster|David Gabriel Georges|Deuce Geralds|LaDainian Fields|Dylan Riley|Wayne Knight|Trey'Dez Green|Kelley Jones|Makilan Thomas|Evan Tengesdahl|Tobi Osunsanmi|Jesse Legree|Xavier Gilliam|Sammy Omosigho|Ashton Hampton|Kayden Dixon-Wyatt|Jermaine Bishop|Tyler Atkinson|Jett Washington|Arch Manning|CJ Carr|Darian Mensah|Leonard Moore|Julian Sayin|Josh Hoover".split('|')
def build():
    P = dict(Q.P); P.update(MORE); names = NFL + COLLEGE; last = lambda n: re.sub(r' (Jr\.|II|III)$', '', n).split(' ')[-1].upper(); L = [last(n) for n in names]; out = []
    for i, n in enumerate(names):
        k = P.get(n); top, r = rows(long(k, i % 4) if k else short(STARS[n])); a = last(n); a = a if L.count(a) == 1 else (n[:2].upper() if a == 'LOVE' else n[0]) + '. ' + a
        w = max(max(abs(j - len(q) // 2) for j, c in enumerate(q) if c != '.') for q in r if q.strip('.')); b = top + len(r)
        f = dict(back=5 if b > 20 else 4 if b > 17 else 2 if b > 14 else 0, up=1, side=1 if w > 6 else 0, star=1)
        if k and k.get('tc'): f['dye'] = [rgb(c) for c in k['tc']]
        out.append((a, top, r, f))
    return out
if __name__ == '__main__':
    js = """/* RL 27: the hair on the face scans, for your own player (barber > FACE SCANS).
 * Made by tools/faces/careerhair.py from the outlines read off each player's photo: change it there.
 * x y z are a dye the style comes with (dark, middle, light); picking tips replaces it.
 * Saves keep the number, so the order must never change: add at the end. */
(function (root) {
  'use strict';
  var K = typeof module !== 'undefined' && module.exports ? require('./rl27-hair-core.js') : root.RL27HairCore; if (!K || K.STARS) return;
  K.STARS = K.COUNT;
"""
    for a, top, r, f in build(): js += "  K.add(%s, %d, [\n%s\n  ], %s);\n" % (json.dumps(a), top, ',\n'.join("    '%s'" % q for q in r), json.dumps(f))
    js += "  K.COUNT = K.FIRST + K.STYLES.length;\n  if (typeof module !== 'undefined' && module.exports) module.exports = K;\n})(typeof window !== 'undefined' ? window : globalThis);\n"
    open(H, 'w').write(js); print(len(NFL + COLLEGE), 'styles')
