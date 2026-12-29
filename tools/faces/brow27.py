"""Nose and eyebrows of each star, judged one at a time from his headshot.
nose: slim, mid, broad.  brow: curve, line, arch, full (thick), angle (down toward the nose), short.  weight: 1 faint, 2 normal, 3 dark."""
ROWS = """Patrick Mahomes mid curve 2|Josh Allen mid line 1|Joe Burrow slim line 2|Lamar Jackson mid angle 2|Justin Jefferson mid curve 2|George Kittle slim line 2|Jalen Hurts mid full 3|Ja'Marr Chase mid curve 3
Brock Purdy mid curve 2|Caleb Williams mid full 3|Matthew Stafford slim arch 2|Jahmyr Gibbs mid curve 2|Bijan Robinson broad arch 2|Kenneth Walker mid curve 1|Christian McCaffrey slim line 1|Derrick Henry mid curve 2|Jonathan Taylor mid arch 2
Saquon Barkley broad curve 1|CeeDee Lamb mid arch 3|Amon-Ra St. Brown mid curve 2|Nico Collins mid curve 1|Mike Evans mid arch 3|Trey McBride slim line 2|Brock Bowers slim arch 2|Myles Garrett broad curve 2|Micah Parsons mid line 2|Will Anderson mid full 3
Maxx Crosby slim short 1|T.J. Watt mid line 2|C.J. Stroud mid line 3|Jordan Love mid full 3|Jared Goff slim line 1|Jayden Daniels mid curve 2|Justin Herbert slim line 3|Baker Mayfield slim arch 2|Sam Darnold slim line 1|Bo Nix slim full 2|Aaron Rodgers slim curve 3
Cam Ward mid line 2|Aidan Hutchinson slim line 1|Pat Surtain mid curve 2|Derek Stingley mid arch 2|Kyle Hamilton mid line 3|Dak Prescott mid curve 2|Drake Maye mid line 2|Trevor Lawrence slim line 1|Puka Nacua mid full 3|Malik Nabers mid line 2|Drake London mid full 3
Terry McLaurin mid arch 1|Davante Adams mid curve 3|Tee Higgins broad line 2|A.J. Brown mid curve 1|Garrett Wilson mid line 3|DeVonta Smith mid curve 2|Zay Flowers mid arch 1|Chris Olave mid line 3|Travis Kelce slim curve 2|Sam LaPorta slim line 2|Alvin Kamara mid short 1
James Cook mid line 3|De'Von Achane broad curve 2|Bucky Irving broad curve 1|Kyren Williams mid line 3|Breece Hall mid curve 2|Ashton Jeanty mid line 2|Tua Tagovailoa broad line 3|Geno Smith mid arch 1|Bryce Young mid full 3|Jaxson Dart slim line 2|Cam Skattebo slim angle 2
Shedeur Sanders mid curve 3|Michael Penix Jr. mid curve 1|J.J. McCarthy slim angle 2|Travis Hunter broad angle 1|Sauce Gardner mid curve 1|Jalen Ramsey slim line 2|Derwin James mid arch 3|Nick Bosa slim arch 2|Chris Jones broad full 3|Jared Verse broad arch 3|Jalen Carter broad line 1
Fred Warner mid full 3|Roquan Smith mid curve 1|DK Metcalf mid angle 1|Stefon Diggs mid curve 1|Marvin Harrison Jr. mid arch 1|Cooper DeJean slim angle 2"""
BROW = {}
for q in ROWS.replace('\n', '|').split('|'):
    n, nose, brow, w = q.rsplit(' ', 3); BROW[n] = dict(nose=nose, brow=brow, bw=int(w))
