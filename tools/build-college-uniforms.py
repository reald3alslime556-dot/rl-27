#!/usr/bin/env python3
"""Turns tools/college-uniforms.txt into the uniform files the game reads.

Every college team gets a home, a road and its alternates. Teams missing from
the list (most of Division II) are built from their two real colors.
"""
import colorsys, csv, glob, json, os, re
HERE = os.path.dirname(os.path.abspath(__file__))
V2 = os.path.join(HERE, '..', 'retro-bowl-ultimate', 'game', 'html5game', 'v2')
PARTS = ['helmet', 'logo', 'shirt', 'sleeve', 'pants', 'stripe', 'socks1', 'socks2']
MAX_ALTS = 10  # plus home and road: 12 uniforms, the most the game can show
SHARED = {'w': 'ffffff', 'k': '000000', 'g': 'a2a9ad', 's': 'c8ccd0', 'n': '3b3f45'}


def clean(value):
    return value.strip().strip('$#').lower().zfill(6)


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


def goldless(value):
    return plain(value) and 90 < int(value[:2], 16) < 225


def from_colors(a, b):
    """home, away, alternates, extras for a team known only by its colors"""
    if goldish(b):
        return 'a/a/b,p=a', 'a/w/a,p=b', 'a/a/a,p=b;b/b/a,p=b', 'l:a=b t:a=b'
    if b == '000000':
        return 'a/a/w,p=k', 'a/w/k,p=a', 'k/k/k;a/a/k,p=a', 'l:a=k t:a=k'
    if plain(b):
        return 'a/a/w', 'w/w/a', 'a/a/a;k/k/k' if a != '000000' else 'a/a/a;w/w/w', ''
    if a == '000000':
        return 'a/a/a,p=b', 'w/w/a,t=b,p=b', 'b/b/a,t=a,p=b;b/b/b,t=a', 'l:a=b l:w=b t:a=b'
    return 'a/a/w,p=b', 'w/w/a,t=b,p=b', 'b/b/b,t=a,p=a;a/a/a,p=b', 'l:a=b l:w=a t:a=b'


def mix(alts, home, away, wanted):
    """More looks from the pieces a team already wears, the most natural first"""
    look = lambda kit: kit.split(',')[0]
    seen = {look(k) for k in [home, away] + alts}
    pieces = [k.split('/') for k in seen if not set(k) & set('cdgsn')]
    options = []
    for h in sorted({p[0] for p in pieces}):
        for j in sorted({p[1] for p in pieces}):
            for p in sorted({p[2] for p in pieces}):
                if '%s/%s/%s' % (h, j, p) in seen or len({h, j, p}) == 3:
                    continue
                score = 2 * (h == p) + 2 * (h == j) + (j == p) + (j != 'w') - 2 * ('k' in (h, p) and j != 'k')
                options.append((-score, h + '/' + j + '/' + p))
    for _, option in sorted(options):
        if len(alts) >= wanted:
            break
        alts.append(option)
    return alts


PALETTES = {}


def nearest(value, choices):
    rgb = lambda h: [int(h[i:i + 2], 16) for i in (0, 2, 4)]
    return min(choices, key=lambda c: sum(abs(x - y) for x, y in zip(rgb(value), rgb(c))))


def recolor(path, kits, names):
    """Point every other color table (scoreboard, field, crowd, menus) at the same codes"""
    text = open(path, encoding='utf-8', newline='').read()
    end = '\r\n' if '\r\n' in text else '\n'
    rows = [line.split('\t') for line in text.split(end)]
    head = [k.lstrip('\ufeff').lower() for k in rows[0]]
    cols, changed = [head.index(n) for n in names], 0
    for row in rows[1:]:
        own = PALETTES.get(row[0].strip())
        if not own or len(row) <= max(cols):
            continue
        first = None
        for c in cols:
            old = row[c]
            if not re.fullmatch(r'\$?#?[0-9A-Fa-f]{1,6}', old.strip()):
                continue
            choices = own + ['ffffff', '000000']
            if first and names == ['color', 'color2']:
                choices = [x for x in choices if x != first]
            new = nearest(clean(old), choices)
            if first and names == ['color', 'color2']:
                was = clean(old)
                if len(own) == 2 and was != 'ffffff':
                    new = own[1] if first == own[0] else own[0]
                elif new == '000000' and new not in own and sum(int(was[i:i + 2], 16) for i in (0, 2, 4)) > 120:
                    new = 'ffffff'
            elif names == ['color', 'color2'] and len(own) == 2 and new not in own:
                new = own[0]
            first = first or new
            row[c] = ('$' + new) if '$' in old else new.upper()
            changed += row[c].lower() != old.lower()
    open(path, 'w', encoding='utf-8', newline='').write(end.join('\t'.join(r) for r in rows))
    return changed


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
        if goldless(pal['b']) and len(colors) > 1:
            pal['g'] = pal['s'] = pal['b']  # the school has its own gray
        PALETTES[uid] = list(dict.fromkeys(colors[:2]))
        wanted = int(team.pop('alts', 0))
        try:
            looks = {'home': make_kit(home, 'home', team, pal), 'away': make_kit(away, 'away', team, pal)}
            alts = [a for a in alts.split(';') if a]
            alts = mix(alts, home, away, wanted)
            assert 1 <= len(alts) <= MAX_ALTS
            for i, alt in enumerate(alts, 1):
                looks['alt%d' % i] = make_kit(alt, 'alt', team, pal)
        except (KeyError, ValueError, AssertionError) as error:
            raise SystemExit('%s %s: %r' % (uid, listed.get(uid, ['', ''])[1], error))
        shown = [tuple(k.items()) for k in looks.values()]
        if len(set(shown)) != len(shown):
            raise SystemExit(uid + ': two uniforms are the same')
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
    print(recolor(os.path.join(V2, 'lookup.csv'), kits, ['color', 'color2']), 'scoreboard and field colors changed')
    print(recolor(os.path.join(V2, 'Teams_CO.txt'), kits, ['colhelmet', 'colshirt', 'colpants', 'coltertiary']), 'menu colors changed')
    print(recolor(os.path.join(V2, 'CrowdThemes_CO.txt'), kits, ['primary', 'secondary']), 'crowd colors changed')
    script = [f for f in glob.glob(os.path.join(V2, '..', '..', 'js', '*.js')) if 'bundledCrowdText = "' in open(f, encoding='utf-8').read()]
    source = open(script[0], encoding='utf-8', newline='').read()
    crowd = open(os.path.join(V2, 'CrowdThemes_CO.txt'), encoding='utf-8-sig').read()
    source = re.sub(r'bundledCrowdText = "(?:[^"\\]|\\.)*"', lambda m: 'bundledCrowdText = ' + json.dumps(crowd, ensure_ascii=False), source, count=1)
    open(script[0], 'w', encoding='utf-8', newline='').write(source)
    print(max(len(k) for k in kits.values()), 'uniforms at most,', sum(len(k) == 12 for k in kits.values()), 'teams with 12')
    print(sum(len(k) for k in kits.values()), 'uniforms')
