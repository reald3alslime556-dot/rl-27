"""Foreheads: these hairlines sat a row or two above where they are in the photo (measured from the eyes up). The hair comes down, the head stays."""
ONE = "Greg Johnson|Ty Benefield|James Conner|George Kittle|Rocky Beers|Foyesade Oluokun|Xavier Lewis|Terry McLaurin|Jett Washington|A.J. Holmes|Tyler Allgeier|Mike Evans|J'Koby Williams|Chris Jones|Vita Vea|Matayo Uiagalelei|Mason Lewis|Jaylen Waddle|Ja'Marr Chase|Devon Witherspoon|Bailey Ettridge|Abdul Carter|Zereoue Williams|Trevor Lawrence|Tony Rojas|Tobi Osunsanmi|Patrick Mahomes|Devon Dampier|Quinshon Judkins|Kodi Greene|Khalil Mack|Garett Bolles|Danielle Hunter|CeeDee Lamb|Brian Burns|Brandon Aubrey|Bear Alexander|Xavier Worthy|Tyler Warren|Tucker Kraft|Trent McDuffie|Tee Higgins|Stefon Diggs|Sam Cosmi|Malik Nabers|Josh Hines-Allen|Jeffery Simmons|Emeka Egbuka|Drake London|Devin Lloyd|DJ Pickett|DJ Lagway|Chris Lindstrom|Caleb Downs|Byron Murphy|Arvell Reese|Travis Kelce|Omar Cooper|Jayden Daniels|Derek Stingley|Bucky Irving|Zay Flowers|Tyreek Hill|Travis Hunter|Ryan Wingo|Pat Surtain|Emmett Johnson|David Montgomery|Dallas Wilson|Cam Ward|Ashton Hampton|Andrew Thomas|Ahmad Hardy|Tyler Atkinson|Trey'Dez Green|Tetairoa McMillan|Saquon Barkley|Sam Leavitt|Quinn Meinerz|Malachi Toney|Kayden Dixon-Wyatt|Jared Goff|Derrick Brown|Dakorien Moore|Brock Purdy|Sam Keltner|LaNorris Sellers|Kirk Cousins|Jonathan Taylor|Cam Skattebo|Amon-Ra St. Brown|Tyler Shough|Sammy Omosigho|Sam LaPorta|Rueben Bain|Quinyon Mitchell|Princewill Umanmielen|Makai Lemon|James Cook|Derrick Henry|Bryce Underwood|Shadre Hurst|Rome Odunze|Quenton Nelson|Micah Parsons|Marvin Harrison Jr.|Ladd McConkey|Jack Fox|Christian McCaffrey|Chris Henry|Baker Mayfield|Will Echoles|Nico Collins|Evan Tengesdahl|Dylan Riley|Denzel Ward|Xavier McKinney|Wayne Knight|Ryan Williams|Robert Fitzgerald|Rasean Jones|Ka'imi Fairbairn|Jordan Love|Jelani McDonald|Gunner Stockton|Garrett Wilson|DK Metcalf|A.J. Brown|Tyler White|Drake Maye|Aidan Hutchinson".split('|')
TWO = "Greg Johnson|James Conner|Rocky Beers|Xavier Lewis|Terry McLaurin|A.J. Holmes|Tyler Allgeier|J'Koby Williams|Matayo Uiagalelei".split('|')
def lower(m):
    g = [list(r.ljust(32, '.')) for r in m.split('\n')]
    while len(g) < 12: g.append(['.'] * 32)
    y = 9
    while y > 1 and sum(g[y][x] in '.fgs' for x in range(13, 19)) >= 3: y -= 1 # the lowest row of hair over the middle of his forehead
    for v in range(min(8, y + 3), y, -1):
        for x in range(9, 23):
            if g[v][x] == '.' and g[v - 1][x] != '.': g[v][x] = g[v - 1][x]
    return '\n'.join(''.join(r) for r in g)
def apply(S):
    for n in ONE + TWO: S[n]['map'] = lower(S[n]['map'])
