"""RL 27 jersey numbers. Writes html5game/v2/numbers.json for every real player on the game's rosters.
python3 tools/numbers/make.py <nflverse roster_2026.csv> <cfbfastR-data cfb_rosters_2026.csv> [game_rosters_2026.csv]
"""
import collections, csv, difflib, json, os, re, sys
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'retro-bowl-ultimate', 'game', 'html5game', 'v2')
def plain(n): return re.sub(r' (jr|sr|ii|iii|iv|v|ll|lll|lv)$', '', re.sub(r'\s+', ' ', re.sub(r"[^a-z0-9 ]", '', n.lower().replace('-', ''))).strip())
def rows(f): return [r for r in csv.reader(open(os.path.join(G, f), encoding='utf-8-sig'))][1:]
SAME = {'fiu': 'florida international', 'hawaii': 'hawaii', 'pitt': 'pittsburgh', 'illinois st': 'illinois state', 'indiana st': 'indiana state', 'michigan st': 'michigan state', 'umass': 'massachusetts', 'app state': 'appalachian state', 'ul monroe': 'louisiana monroe', 'uconn': 'connecticut'}
def tm(t):
    t = plain(t.replace('í', 'i').replace('é', 'e').replace('ʻ', '')); return SAME.get(t, t)
nfl, nteam = collections.defaultdict(dict), collections.defaultdict(dict); CODE = {}
for r in csv.DictReader(open(sys.argv[1])):
    if not r['jersey_number']: continue
    for n in {r['full_name'], r['first_name'] + ' ' + r['last_name'], (r['football_name'] or r['first_name']) + ' ' + r['last_name']}:
        nfl[plain(n)].setdefault(r['team'], (int(r['jersey_number']), r['status'])); nteam[r['team']][plain(n)] = int(r['jersey_number'])
col, cteam = collections.defaultdict(dict), collections.defaultdict(dict)
def put(name, team, num):
    try: v = int(float(num))
    except ValueError: return
    if 0 <= v <= 99: col[plain(name)][tm(team)] = v; cteam[tm(team)][plain(name)] = v
for r in csv.DictReader(open(sys.argv[2])): put(r['first_name'] + ' ' + r['last_name'], r['team'], r['jersey'])
if len(sys.argv) > 3:
    last = {}
    for r in csv.DictReader(open(sys.argv[3])):
        k = (r['athlete_id'], r['team_location'])
        if r['jersey'] and (k not in last or float(r['week'] or 0) >= last[k][0]): last[k] = (float(r['week'] or 0), r['full_name'], r['jersey'])
    for (_, t), (_, n, j) in last.items(): put(n, t, j)
out, stat, lost = collections.defaultdict(dict), collections.Counter(), []
AB = {'Arizona Cardinals': 'ARI', 'Atlanta Falcons': 'ATL', 'Baltimore Ravens': 'BAL', 'Buffalo Bills': 'BUF', 'Carolina Panthers': 'CAR', 'Chicago Bears': 'CHI', 'Cincinnati Bengals': 'CIN', 'Cleveland Browns': 'CLE', 'Dallas Cowboys': 'DAL', 'Denver Broncos': 'DEN', 'Detroit Lions': 'DET', 'Green Bay Packers': 'GB', 'Houston Texans': 'HOU', 'Indianapolis Colts': 'IND', 'Jacksonville Jaguars': 'JAX', 'Kansas City Chiefs': 'KC', 'Las Vegas Raiders': 'LV', 'Los Angeles Chargers': 'LAC', 'Los Angeles Rams': 'LA', 'Miami Dolphins': 'MIA', 'Minnesota Vikings': 'MIN', 'New England Patriots': 'NE', 'New Orleans Saints': 'NO', 'New York Giants': 'NYG', 'New York Jets': 'NYJ', 'Philadelphia Eagles': 'PHI', 'Pittsburgh Steelers': 'PIT', 'San Francisco 49ers': 'SF', 'Seattle Seahawks': 'SEA', 'Tampa Bay Buccaneers': 'TB', 'Tennessee Titans': 'TEN', 'Washington Commanders': 'WAS'}
def close(name, pool):
    a = name.split(' '); best = None
    for n in pool:
        b = n.split(' ')
        if len(a) < 2 or len(b) < 2: continue
        q = difflib.SequenceMatcher(None, name, n).ratio(); same = a[-1] == b[-1]
        if q >= .86 or same and (q >= .72 and a[0][0] == b[0][0]) or a[0] == b[0] and difflib.SequenceMatcher(None, a[-1], b[-1]).ratio() >= .7:
            if best is None or q > best[0]: best = (q, n)
    return best and best[1]
for f, kind in (('nfl_rosters.csv', 'nfl'), ('community_rosters.csv', 'col'), ('year1_rosters.csv', 'col')):
    for r in rows(f):
        if len(r) < 14 or not r[1]: continue
        name, key = r[1] + ' ' + r[2], plain(r[1] + ' ' + r[2]); stat[f + ' all'] += 1; v = None
        if kind == 'nfl':
            t = AB[r[0]]; v = nteam[t].get(key)
            if v is None and key in nfl: v = nfl[key][sorted(nfl[key])[0]][0] if len(nfl[key]) == 1 or True else None
            if v is None: c = close(key, nteam[t]); v = nteam[t][c] if c else None
            uid = r[14]
        else:
            t = tm(r[0]); v = cteam[t].get(key)
            if v is None and len(col.get(key, {})) == 1: v = list(col[key].values())[0]
            if v is None: c = close(key, cteam[t]); v = cteam[t][c] if c else None
            uid = r[14] if len(r) > 14 else ''
        if v is None: lost.append(name + ' (' + r[0] + ')'); stat[f + ' missing'] += 1; continue
        if uid == '' and out[key]: continue
        out[key][uid] = v
data = {k: (list(set(d.values()))[0] if len(set(d.values())) == 1 else {u or '0': n for u, n in d.items()}) for k, d in sorted(out.items())}
json.dump(data, open(os.path.join(G, 'numbers.json'), 'w'), separators=(',', ':'))
print(dict(stat), len(data), 'names'); print(', '.join(lost))
