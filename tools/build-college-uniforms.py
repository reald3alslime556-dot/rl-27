#!/usr/bin/env python3
"""Turns tools/college-uniforms.txt into the uniform files the game reads.

Every college team gets a home, a road and its alternates. Teams missing from
the list (most of Division II) are built from their two real colors.
"""
import colorsys, csv, os, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
V2 = os.path.join(HERE, '..', 'retro-bowl-ultimate', 'game', 'html5game', 'v2')
PARTS = ['helmet', 'logo', 'shirt', 'sleeve', 'pants', 'stripe', 'socks1', 'socks2']
MAX_ALTS = 6
SHARED = {'w': 'ffffff', 'k': '111111', 'g': 'a2a9ad', 's': 'c8ccd0', 'n': '3b3f45'}


def clean(value):
    value = value.strip().strip('$#').lower().zfill(6)
    return '111111' if value in ('000000', '010101') else value


def pairs(text):
    out = {}
    for item in re.split(r'[,\s]+', text.strip()):
        if not item:
            continue
        key, _, value = item.partition('=')
        if not value:
            raise ValueError('bad extra: ' + item)
        out[key] = value
    return out


def make_kit(text, side, team, pal):
    look, _, extra = text.partition(',')
    h, j, p = look.split('/')
    own = pairs(extra)
    get = lambda key, on, base: own.get(key) or team.get('%s:%s' % (key, on)) or team.get(key) or base
    logo = get('l', h, 'a' if h != 'a' else 'w')
    trim = get('t', j, 'a' if j != 'a' else 'w')
    stripe = own.get('p') or ('a' if p != 'a' else 'w')
    if pal[stripe] == pal[p]:
        stripe = 'w' if pal[p] != 'ffffff' else 'a'
    sock = own.get('k') or ('w' if side == 'away' else j)
    mask = get('m', h, 'w' if h == 'a' else 'a')
    c = {k: pal[v] for k, v in dict(helmet=h, mask=mask, logo=logo, shirt=j, sleeve=trim, pants=p,
                                    stripe=stripe, socks1=sock, socks2=sock).items()}
    if c['logo'] == c['helmet'] and not own.get('l') and not (team.get('l:' + h) == h):
        raise ValueError('invisible helmet logo: ' + text)
    return c


def goldish(value):
    r, g, b = (int(value[i:i + 2], 16) / 255 for i in (0, 2, 4))
    h, s, v = colorsys.rgb_to_hsv(r, g, b)
    return 33 / 360 < h < 70 / 360 and s > .2 and v > .5


def plain(value):
    r, g, b = (int(value[i:i + 2], 16) for i in (0, 2, 4))
    return max(r, g, b) - min(r, g, b) < 24


def from_colors(a, b):
    """home, away, alternates, extras for a team known only by its colors"""
    if goldish(b):
        return 'a/a/b,p=a', 'a/w/a,p=b', 'a/a/a,p=b;b/b/a,p=b', 'l:a=b t:a=b'
    if b == '111111':
        return 'a/a/w,p=k', 'a/w/k,p=a', 'k/k/k;a/a/k,p=a', 'l:a=k t:a=k'
    if plain(b):
        return 'a/a/w', 'w/w/a', 'a/a/a;k/k/k' if a != '111111' else 'a/a/a;w/w/w', ''
    if a == '111111':
        return 'a/a/a,p=b', 'w/w/a,t=b,p=b', 'b/b/a,t=a,p=b;b/b/b,t=a', 'l:a=b l:w=b t:a=b'
    return 'a/a/w,p=b', 'w/w/a,t=b,p=b', 'b/b/b,t=a,p=a;a/a/a,p=b', 'l:a=b l:w=a t:a=b'


def build():
    lookup = {r['uid']: r for r in csv.DictReader(open(os.path.join(V2, 'lookup.csv'), encoding='utf-8-sig'), delimiter='\t')}
    listed = {}
    for n, line in enumerate(open(os.path.join(HERE, 'college-uniforms.txt'), encoding='utf-8'), 1):
        line = line.strip()
        if not line or line.startswith('#'):
            continue
        f = line.split('|')
        if len(f) != 7 or f[0] in listed:
            raise ValueError('line %d: %s' % (n, line))
        listed[f[0]] = f
    kits = {}
    for uid in map(str, range(32, 459)):
        if uid in listed:
            _, name, colors, home, away, alts, extra = listed[uid]
            colors = colors.split()
        else:
            row = lookup[uid]
            colors = [row['color'], row['color2'] or 'FFFFFF']
            home, away, alts, extra = from_colors(*map(clean, colors))
        colors = list(map(clean, colors))
        team, pal = pairs(extra), dict(SHARED)
        pal['a'] = colors[0]
        pal['b'] = colors[1] if len(colors) > 1 else 'ffffff'
        for key in 'cd':
            if key in team:
                pal[key] = clean(team.pop(key))
        try:
            looks = {'home': make_kit(home, 'home', team, pal), 'away': make_kit(away, 'away', team, pal)}
            alts = [a for a in alts.split(';') if a]
            assert 1 <= len(alts) <= MAX_ALTS
            for i, alt in enumerate(alts, 1):
                looks['alt%d' % i] = make_kit(alt, 'alt', team, pal)
        except (KeyError, ValueError, AssertionError) as error:
            raise SystemExit('%s %s: %r' % (uid, listed.get(uid, ['', ''])[1], error))
        if looks['away']['shirt'] != 'ffffff' or looks['home']['shirt'] == 'ffffff':
            raise SystemExit(uid + ': home must be colored and away white, or the teams look alike')
        kits[uid] = looks
    return kits


def write(path, kits, old_prefix):
    text = open(path, encoding='utf-8-sig', newline='').read()
    end = '\r\n' if '\r\n' in text else '\n'
    rows = [line.split('\t') for line in text.replace('\r', '').rstrip('\n').split('\n')]
    keys = rows[0]
    for name in ['home', 'away'] + ['alt%d' % i for i in range(1, MAX_ALTS + 1)]:
        for part in PARTS + ['mask']:
            if '%s_%s' % (name, part) not in keys:
                keys.append('%s_%s' % (name, part))
    done = 0
    for row in rows[1:]:
        row += [''] * (len(keys) - len(row))
        looks = kits.get(row[0].strip())
        if not looks:
            continue
        done += 1
        for i, key in enumerate(keys):
            name, _, part = key.partition('_')
            if part in PARTS + ['mask'] and re.match(r'home|away|alt\d+$', name):
                row[i] = old_prefix + looks[name][part] if name in looks else ''
    bom = '\ufeff' if open(path, 'rb').read(3) == b'\xef\xbb\xbf' else ''
    open(path, 'w', encoding='utf-8', newline='').write(bom + end.join('\t'.join(r) for r in rows) + end)
    return done


if __name__ == '__main__':
    kits = build()
    print(write(os.path.join(V2, 'uniforms_default_CO.txt'), kits, '$'), 'teams in the main file')
    print(write(os.path.join(V2, 'd2', 'uniforms_default_CO.txt'), kits, ''), 'teams in the Division II file')
    print(sum(len(k) for k in kits.values()), 'uniforms')
