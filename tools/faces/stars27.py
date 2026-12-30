# The stars, one man at a time, from team headshots (December 2026). See bust.py for what each word draws.
# wide: how wide his face is at the mouth, measured on the headshot (100 slim, 145 very wide). It sets the head and jaw.
G, W, B = 'e2b33c', 'f4f4f6', '141418'
STARS = {
'Jaxon Smith-Njigba': dict(w=7, jaw='round', skin='f0994f', wide=118, tone=5, hair='curls', brow='drop', mus='split', cup=1, beard='goatee', extra=[(14, 0, 'k'), (17, 0, 'k'), (15, 4, 'K')]),
'Patrick Mahomes': dict(skin='c4875e', wide=111, tone=5, hair='curltop', out=[6, 7, 8, 8, 8, 8, 8, 8, 8, 8, 8, 8], brow='thin', eye='narrow', ears=5, nose=3, mouth='big', mus='split', beard='chin'),
'Josh Allen': dict(skin='e8bfa0', wide=118, tone=8, hair='swept', c='d', out=[4, 7, 8, 9, 9, 9, 8, 8, 8, 8], line='round', brow='flat', browc='4a3322', iris='6b5a30', bridge=1, mouth='grin', lips=1, beard='short', bc='d', blush=1, chin=24),
'Joe Burrow': dict(skin='f3c19f', wide=117, tone=8, hair='side', c='m', out=[4, 7, 8, 9, 9, 9, 9, 9, 8, 8, 8], brow='flat', browc='9a7448', eye='narrow', iris='4f8fc0', bridge=2, lips=1, jaw='square', blush=1, chin=24, extra=[(12, 6, 'k'), (11, 6, 'K'), (12, 7, 'k'), (11, 7, 'k'), (12, 8, 'k'), (8, 17, 'k'), (8, 18, 'k'), (7, 19, 'k'), (23, 17, 'k'), (23, 18, 'k'), (24, 19, 'k')]),
'Lamar Jackson': dict(skin='9f6539', wide=125, tone=3, hair='cornrows', brow='drop', eye='sleepy', nose=3, mus='split', beard='goatee', edge=1, extra=[(8, 18, 'k'), (8, 19, 'k'), (7, 20, 'k'), (23, 18, 'k'), (23, 19, 'k'), (24, 20, 'k')]),
'Justin Jefferson': dict(skin='a87044', wide=121, tone=4, hair='cornrows', line='high', out=[2, 4, 7, 8, 8, 8, 8, 8, 8, 8], brow='thin', iris='8a7a3a', nose=3, mouth='big', mus='thin', beard='long', bc='b', ear=W, turtle=W, chain='c9d2da', jaw='narrow', extra=[(12, 0, 'k'), (19, 0, 'k')]),
'George Kittle': dict(skin='e3b089', wide=114, tone=8, hair='long', c='l', line='peak', brow='flat', browc='8d6231', iris='6f8a5a', bridge=1, mouth='grin', lips=1, beard='big', bc='r', ears=0),
'Jalen Hurts': dict(skin='a66d44', wide=113, tone=4, hair='low', brow='thick', mouth='big', mus='bushy', jaw='square', chin=24, extra=[(23, 17, W)]),
"Ja'Marr Chase": dict(skin='a5673b', wide=124, tone=3, hair='low', brow='drop', nose=2, lips=2, mus='thin', beard='short', ear=W),
'Brock Purdy': dict(skin='e4b18c', wide=111, tone=8, hair='short', c='b', brow='flat', browc='4a2f1a', iris='7a6a35', mouth='grin', lips=1, bridge=1, blush=1, ears=5),
'Caleb Williams': dict(skin='d29266', wide=125, tone=5, hair='afro', brow='thick', lips=2, mus='full', beard='full', jaw='narrow'),
'Matthew Stafford': dict(skin='e8b995', wide=120, tone=8, hair='curly', c='b', brow='flat', browc='6b4a2c', iris='6b7a66', bridge=1, mouth='grin', lips=1, beard='short', bc='b', edge=0),
'Jahmyr Gibbs': dict(low=3, skin='935f3c', wide=112, tone=2, hair='locs', brow='thin', lips=3, rag='b9b9be', chain=W, out=[0] * 6 + [8, 9, 9, 10, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 10]),
'Bijan Robinson': dict(skin='9e6438', wide=109, tone=3, hair='low', out=[0, 0, 6, 7, 7, 8, 8, 8, 8, 8, 8], brow='thin', mouth='big', mus='split', beard='goatee', ear=W, nose=3, extra=[(12, 0, 'k'), (13, 0, 'k'), (18, 0, 'k'), (19, 0, 'k')] + [(x, 1, 'k') for x in (11, 12, 13, 14, 17, 18, 19, 20)]),
'Kenneth Walker': dict(low=2, skin='744528', wide=122, tone=1, hair='bald', brow='drop', nose=3, lips=2, beard='', edge=1, mus='thin', ear=G),
'Christian McCaffrey': dict(skin='ebbc98', wide=105, tone=8, hair='crop', c='b', brow='flat', browc='5a3a22', iris='6f9a8a', lips=1, edge=1, beard='stub', bc='b', bridge=1),
'Derrick Henry': dict(skin='925a34', wide=127, tone=2, hair='cornrows', line='high', brow='drop', nose=3, lips=3, mus='thin', beard='full', jaw='square'),
'Jonathan Taylor': dict(out=[0, 5, 7, 8, 9, 9, 9, 10, 10, 10, 10, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10], skin='b47a4c', wide=116, tone=4, hair='braids', brow='drop', mouth='big', mus='split', beard='goatee', extra=[(15, 1, 's'), (16, 2, 's'), (15, 3, 's'), (16, 4, 's')]),
'Saquon Barkley': dict(skin='b0764c', wide=117, tone=4, hair='waves', brow='drop', mouth='big', mus='split', beard='goatee', edge=1, ear='', extra=[(23, 17, W)], jaw='square'),
'CeeDee Lamb': dict(skin='aa7048', wide=117, tone=4, hair='longlocs', line='high', brow='drop', mouth='big', mus='thin', beard='strap'),
'Amon-Ra St. Brown': dict(skin='c48a5f', wide=112, tone=5, hair='low', brow='drop', mouth='grin', mus='split', beard='goatee'),
'Nico Collins': dict(skin='905932', wide=145, tone=2, hair='curltop', line='round', brow='drop', mouth='grin', nose=3, beard='big', mus='full'),
'Mike Evans': dict(skin='bf8253', wide=121, tone=5, hair='waves', line='peak', brow='drop', mouth='grin', beard='big', mus='full'),
'Trey McBride': dict(skin='ecbf9a', wide=139, tone=8, hair='spiky', c='y', out=[7, 8, 9, 9, 9, 9, 9, 9, 8, 8, 8], brow='flat', browc='a87a42', iris='6a90a8', mouth='grin', lips=1, beard='stub', bc='l', bridge=1, extra=[(13, 6, 'k'), (16, 6, 'k'), (13, 7, 'k'), (19, 6, 'k')]),
'Brock Bowers': dict(skin='e7bc9a', wide=109, tone=8, hair='balding', c='b', out=[0, 3, 5, 6, 7, 8, 8, 8, 8, 8, 8], brow='flat', browc='4a2f1c', iris='6a93a8', lips=1, beard='stub', bc='b', bridge=1, jaw='narrow'),
'Myles Garrett': dict(low=2, skin='86532f', wide=119, tone=2, hair='curltop', band='ece9dc', bandd='17171b', brow='drop', mouth='big', nose=3, mus='full', beard='short'),
'Micah Parsons': dict(skin='85512e', wide=129, tone=2, hair='waves', brow='mean', nose=3, lips=2, mus='thin', beard='full', ear=W),
'Will Anderson': dict(skin='6f4226', wide=132, tone=1, hair='bigafro', out=[6, 9, 11, 12, 13, 14, 14, 14, 14, 13, 13, 12, 11, 10], brow='thick', nose=3, lips=2, mus='full', beard='big', extra=[(x, y, 'x') for x, y in ()] + [(x, y, c) for x, y, c in ((8, 1, 'ecc874'), (7, 1, 'c4923f'), (10, 0, 'ecc874'), (9, 1, 'ecc874'), (5, 2, 'c4923f'), (6, 3, 'ecc874'), (6, 2, 'ecc874'), (7, 3, 'c4923f'), (4, 4, 'ecc874'), (11, 0, 'c4923f'), (8, 2, 'c4923f'), (4, 5, 'c4923f'))]),
'Maxx Crosby': dict(skin='e2ba9a', wide=138, tone=8, hair='bald', brow='flat', browc='b06a3a', iris='7fa8b8', lips=1, beard='big', bc='r', mus='full', c='r', rag='1c1c20', bridge=1),
'T.J. Watt': dict(skin='e7b998', wide=116, tone=8, hair='short', c='d', out=[2, 6, 8, 8, 8, 8, 8, 8, 8, 8, 8], brow='flat', browc='3c2618', iris='7a9a7a', mouth='big', lips=1, beard='short', bc='b', jaw='square', bridge=1),
'C.J. Stroud': dict(skin='c78a61', wide=112, tone=5, hair='twists', brow='thick', mouth='grin', lips=2, beard='stub', ear=G),
'Jordan Love': dict(skin='b67a50', wide=127, tone=5, hair='cornrows', brow='drop', mouth='big', mus='split', beard='goatee', chain=G, extra=[(8, 18, 'k'), (8, 19, 'K'), (7, 20, 'k'), (23, 18, 'k'), (23, 19, 'K'), (24, 20, 'k')]),
'Jared Goff': dict(skin='edbf9d', wide=122, tone=8, hair='swept', c='m', out=[4, 7, 8, 8, 8, 8, 8, 8, 8, 8], brow='flat', browc='7a5530', iris='7a7a45', mouth='grin', lips=1, beard='stub', bc='b', bridge=2, chin=24, jaw='narrow'),
'Jayden Daniels': dict(skin='b67e50', wide=105, tone=4, hair='curls', out=[3, 6, 7, 8, 8, 8, 8, 8, 8, 8, 8], brow='drop', mouth='big', mus='split', beard='goatee', ear=W),
'Justin Herbert': dict(skin='dcae89', wide=119, tone=8, hair='side', c='b', out=[5, 8, 9, 9, 10, 10, 9, 9, 9, 9, 8], brow='flat', browc='4f341f', iris='5a8fb0', mouth='grin', lips=1, beard='stub', bc='m', bridge=1, extra=[(19, 6, 'k'), (20, 6, 'k'), (19, 7, 'k')]),
'Baker Mayfield': dict(skin='e5bfa2', wide=131, tone=8, hair='swept', c='d', out=[4, 7, 8, 9, 9, 8, 8, 8, 8, 8], brow='flat', browc='2c1c12', iris='6a5530', lips=1, mus='full', beard='full', bc='d', chain='c8c8cc', extra=[(24, 1, 'k'), (24, 2, 'k')]),
'Sam Darnold': dict(skin='f1c29f', wide=112, tone=8, hair='swept', c='b', brow='flat', browc='8a5a34', iris='6f9068', mouth='grin', lips=1, beard='short', bc='r', bridge=1, jaw='square', blush=1),
'Bo Nix': dict(skin='ecb994', wide=121, tone=8, hair='spiky', c='m', line='round', brow='flat', browc='4a321c', iris='5f94a0', mouth='big', lips=1, bridge=1, blush=1),
'Aaron Rodgers': dict(skin='e7bd9f', wide=106, tone=8, hair='spiky', c='d', brow='flat', browc='33241a', iris='4f8fc0', mouth='grin', lips=1, beard='stub', bc='g', bridge=2, chin=24, crease=1),
'Cam Ward': dict(skin='7f4f2c', wide=112, tone=2, hair='shortlocs', out=[4, 7, 9, 9, 10, 10, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 11, 10, 10], brow='thin', lips=2, mouth='smirk', mus='split', beard='', extra=[(11, 6, 'k'), (14, 6, 'k'), (20, 6, 'k')]),
'Aidan Hutchinson': dict(skin='f3c7a5', wide=140, tone=8, hair='curltop', c='b', out=[5, 7, 9, 9, 9, 9, 9, 9, 8, 8, 8, 8], line='round', brow='flat', browc='6a4526', iris='7a9aa5', lips=1, beard='short', bc='m', bridge=1, blush=1),
'Pat Surtain': dict(skin='b37545', wide=125, tone=4, hair='waves', out=[2, 6, 7, 8, 8, 9, 9, 8, 8, 8, 8], brow='drop', mouth='grin', mus='split', beard='goatee', ear=W),
'Derek Stingley': dict(skin='ae7348', wide=119, tone=4, hair='longlocs', c='b', bc='k', brow='drop', browc='1c1210', iris='8a8a45', lips=3, mus='split', beard='goatee'),
'Kyle Hamilton': dict(skin='d2966b', wide=113, tone=6, hair='curls', out=[4, 6, 8, 9, 9, 9, 9, 9, 9, 9, 8, 8], brow='thin', eye='narrow', mouth='big', lips=2),
'Dak Prescott': dict(low=2, skin='bb825a', wide=129, tone=5, hair='buzz', brow='drop', mouth='grin', mus='full', beard='full'),
'Drake Maye': dict(skin='efc09e', wide=139, tone=8, hair='side', c='b', out=[5, 8, 9, 9, 9, 9, 9, 9, 8, 8], brow='flat', browc='5f3f26', iris='7a9a9a', mouth='grin', lips=1, bridge=1, blush=1),
'Trevor Lawrence': dict(skin='ebbd9a', wide=110, tone=8, hair='long', c='m', line='peak', brow='flat', browc='a07a4c', eye='narrow', iris='5a96bb', lips=1, bridge=2, chin=24, ears=0, extra=[(15, 1, 's'), (16, 2, 's'), (15, 3, 's')]),
'Puka Nacua': dict(skin='be8a63', wide=121, tone=6, hair='mop', c='k', out=[6, 8, 10, 10, 10, 10, 10, 9, 9, 9, 8], brow='thick', eye='narrow', mouth='grin', nose=3, mus='full', beard='full', bc='k'),
'Malik Nabers': dict(skin='86512e', wide=120, tone=2, hair='braids', brow='drop', nose=3, mouth='grin', mus='split', beard='chin', chain=G, extra=[(9, 7, 'k'), (10, 6, 'k')]),
'Drake London': dict(skin='c68a5c', wide=119, tone=5, hair='afro', c='d', out=[5, 7, 9, 10, 10, 11, 11, 11, 10, 10, 9, 8], brow='thick', browc='20130e', iris='4a3018', lips=2, mus='thin', beard='full', bc='d', jaw='narrow'),
'Terry McLaurin': dict(skin='a0673b', wide=119, tone=3, hair='fade', brow='thin', iris='4a3a20', mouth='big', mus='thin', beard='', edge=1, ear='c8c8cc', nose=2),
'Davante Adams': dict(skin='905b32', wide=122, tone=3, hair='shortlocs', rag='1a1a1e', brow='drop', mouth='grin', mus='thin', beard='short', ear=G, extra=[(8, 17, 'k'), (8, 18, 'k'), (7, 19, 'k'), (23, 17, 'k'), (23, 18, 'k'), (24, 19, 'k')], out=[0, 0, 0, 0, 0, 0, 0, 0, 0, 8, 8, 8, 8]),
'Tee Higgins': dict(skin='84512d', wide=123, tone=2, hair='waves', brow='drop', nose=3, mouth='big', mus='split', beard='long', ear=W),
'A.J. Brown': dict(skin='825232', wide=121, tone=2, hair='locs', line='high', brow='thin', nose=3, mouth='big', mus='thin', beard='', edge=1),
'Garrett Wilson': dict(skin='a5673c', wide=102, tone=3, hair='curls', out=[4, 6, 8, 9, 9, 10, 10, 10, 9, 10, 9, 9, 8], brow='thin', nose=3, mouth='big', mus='thin', turtle=W, ear='c8c8cc'),
'DeVonta Smith': dict(skin='9c6842', wide=106, tone=3, hair='low', rag='141417', brow='thin', lips=2, mus='thin', ear=W, chain='c8ccd2'),
'Zay Flowers': dict(skin='a16438', wide=102, tone=3, hair='bigafro', out=[4, 8, 10, 11, 12, 12, 13, 13, 12, 12, 11, 10, 9], brow='thin', nose=3, mouth='big', ear=G),
'Chris Olave': dict(low=2, skin='c28657', wide=111, tone=5, hair='curls', band='f2f4f8', brow='drop', lips=2, mus='full', beard='full'),
'Travis Kelce': dict(low=2, skin='ddaf8d', wide=112, tone=8, hair='buzz', c='b', brow='flat', browc='5a3a22', iris='7a9a9a', mouth='grin', lips=1, mus='full', beard='full', bc='a', turtle=W, bridge=1, blush=1, crease=1),
'Sam LaPorta': dict(skin='e3b695', wide=118, tone=8, hair='short', c='d', out=[3, 6, 8, 8, 8, 8, 8, 8, 8, 8], brow='flat', browc='3c2618', iris='6a5535', mouth='grin', lips=1, mus='bushy', bc='b', bridge=1),
'Alvin Kamara': dict(skin='8d5731', wide=108, tone=2, hair='afro', out=[2, 5, 8, 9, 9, 9, 9, 9, 9, 9, 9, 8, 8], line='high', brow='drop', nose=3, lips=3, mus='thin', beard='full', ear=G, chain='c8c8cc', extra=[(20, 15, W)]),
'James Cook': dict(skin='86512e', wide=122, tone=2, hair='longlocs', brow='drop', eye='sleepy', nose=3, mouth='grin', mus='thin', beard='full'),
"De'Von Achane": dict(skin='875634', wide=113, tone=2, hair='waves', brow='drop', nose=3, lips=3, mus='thin', ear=W),
'Bucky Irving': dict(skin='885839', wide=135, tone=2, hair='curls', out=[4, 7, 8, 9, 9, 9, 9, 9, 9, 8, 8], brow='thin', nose=3, lips=3, mus='', beard='chin', ear='c8c8cc'),
'Kyren Williams': dict(skin='b07c52', wide=125, tone=5, hair='curly', out=[5, 8, 10, 11, 11, 12, 12, 12, 12, 12, 11, 10, 8], c='k', brow='thick', nose=3, mouth='grin', mus='full', beard='big', extra=[(11, 7, 'k'), (12, 8, 'k'), (14, 7, 'k'), (17, 7, 'k'), (18, 8, 'k'), (20, 7, 'k')]),
'Breece Hall': dict(skin='9c6239', wide=112, tone=3, hair='low', rag='17171b', brow='drop', mouth='big', mus='split', beard='goatee', chain='d8dce2', nose=3),
'Ashton Jeanty': dict(skin='895634', wide=112, tone=2, hair='longlocs', tips='o', brow='thin', nose=3, lips=3, mus='thin', beard='', edge=1, dip=12),
'Tua Tagovailoa': dict(skin='ac7448', wide=106, tone=4, hair='curltop', out=[6, 8, 9, 9, 9, 9, 8, 8, 8, 8, 8], brow='thick', nose=3, mouth='big', edge=1, ear='c8c8cc'),
'Geno Smith': dict(skin='855433', wide=122, tone=2, hair='cornrows', line='high', brow='thin', mouth='grin', nose=2, mus='thin', beard='short'),
'Bryce Young': dict(skin='d4966a', wide=122, tone=5, hair='frohawk', out=[7, 8, 9, 9, 10, 10, 9, 9, 8, 8, 8], brow='thick', mouth='grin', mus='split', beard='chin', jaw='narrow', extra=[(8, 0, 'k'), (22, 0, 'k')]),
'Jaxson Dart': dict(skin='efbc98', wide=115, tone=8, hair='flow', c='m', out=[4, 7, 9, 10, 10, 10, 10, 9, 9, 9, 9, 9, 9, 9, 9, 10, 10, 9], brow='flat', browc='7a5530', eye='narrow', iris='7a9ab0', mouth='grin', lips=1, bridge=1, blush=1, chain='d8d3b0', extra=[(10, 2, 'ecc874'), (12, 1, 'c4923f'), (18, 2, 'ecc874'), (20, 3, 'c4923f'), (14, 3, 'c4923f')]),
'Cam Skattebo': dict(skin='f2c5a5', wide=125, tone=8, hair='short', c='b', out=[4, 7, 8, 9, 9, 9, 9, 8, 8, 8, 8], line='peak', brow='mean', browc='3c2618', iris='7a9a90', lips=1, mus='full', beard='full', bc='b', bridge=1),
'Shedeur Sanders': dict(skin='ac7442', wide=117, tone=4, hair='bigafro', out=[5, 8, 10, 11, 12, 12, 12, 12, 12, 11, 11, 10, 9], brow='thick', mouth='big', mus='full', beard='full', ears=5),
'Michael Penix Jr.': dict(skin='a1663b', wide=112, tone=3, hair='low', rag='111115', brow='thin', nose=2, lips=3, mus='split', beard='chin', ear=W),
'J.J. McCarthy': dict(skin='e4b594', wide=108, tone=8, hair='flow', c='b', out=[5, 7, 9, 10, 10, 10, 10, 9, 9, 9, 9, 9, 9, 9, 9, 9, 9], brow='flat', browc='5a3a20', eye='narrow', iris='7aa0a8', lips=1, mouth='smirk', bridge=1, blush=1, extra=[(11, 6, 'k'), (12, 7, 'k'), (11, 7, 'k')]),
'Travis Hunter': dict(skin='81502d', wide=114, tone=2, hair='curls', out=[2, 5, 7, 8, 9, 9, 9, 9, 8, 8, 8], brow='thin', eye='narrow', nose=3, mouth='big', mus='thin', chain=G),
'Sauce Gardner': dict(skin='a26638', wide=113, tone=3, hair='shortlocs', out=[5, 8, 10, 11, 12, 12, 13, 13, 13, 12, 12, 10, 9], line='low', brow='thin', eye='sleepy', nose=2, mouth='smirk', lips=3, ear=W),
'Jalen Ramsey': dict(skin='ae7043', wide=117, tone=4, hair='longlocs', out=[4, 8, 9, 10, 11, 12, 12, 12, 13, 13, 13, 13, 13, 13, 12, 12, 13, 13, 13, 13, 13, 12, 12, 12], line='high', brow='drop', lips=2, mus='split', beard='', edge=2),
'Derwin James': dict(skin='976034', wide=125, tone=3, hair='cornrows', line='high', brow='drop', nose=3, mouth='big', mus='full', beard='goatee', edge=1),
'Nick Bosa': dict(skin='e7b795', wide=113, tone=8, hair='spiky', c='d', out=[6, 8, 9, 9, 9, 9, 8, 8, 8, 8, 8], brow='flat', browc='3a2618', iris='5a4530', mouth='grin', lips=1, mus='thin', beard='short', bc='d', bridge=1, blush=1, jaw='square'),
'Chris Jones': dict(skin='a56539', wide=121, tone=3, hair='low', brow='drop', nose=3, mouth='big', mus='thin', beard='goat', turtle=W, edge=2, extra=[(23, 17, W)]),
'Jared Verse': dict(skin='9f6637', wide=145, tone=3, hair='waves', out=[3, 6, 8, 9, 9, 9, 9, 8, 8, 8, 8], brow='drop', nose=3, mouth='big', mus='full', beard='big'),
'Jalen Carter': dict(skin='9d653a', wide=142, tone=3, hair='locs', out=[5, 9, 11, 12, 12, 13, 13, 13, 14, 14, 14, 14, 14, 14, 14, 13, 13, 12, 12], line='low', brow='flat', eye='narrow', nose=3, mouth='grin', mus='thin', beard='strap', extra=[(12, 7, 'k'), (12, 8, 'k'), (13, 8, 'k'), (18, 7, 'k'), (20, 8, 'k')]),
'Fred Warner': dict(skin='b77b4c', wide=106, tone=5, hair='low', out=[7, 8, 7, 6, 6, 7, 8, 8, 8, 8, 8], brow='thick', nose=3, mouth='grin', mus='thin', beard='short', extra=[(8, 1, 'k'), (8, 2, 'K'), (7, 2, 'k'), (7, 3, 'k'), (9, 2, 'k'), (22, 2, 'k'), (23, 1, 'k'), (23, 2, 'K'), (24, 2, 'k'), (24, 3, 'k')]),
'Roquan Smith': dict(skin='85522f', wide=137, tone=2, hair='waves', brow='thin', nose=3, mouth='grin', edge=2, scar=1),
'DK Metcalf': dict(skin='8b5934', wide=114, tone=2, hair='twists', brow='mean', eye='big', nose=3, lips=2, mus='thin', beard='goatee', ear=W, chain='d8dce2', extra=[(18, 16, 'd8d8dc')]),
'Stefon Diggs': dict(skin='a96a3c', wide=112, tone=3, hair='cornrows', out=[4, 6, 8, 8, 9, 9, 8, 8, 8, 8, 8], line='high', brow='thin', nose=2, lips=2, mus='split', beard='goatee'),
'Marvin Harrison Jr.': dict(skin='5e3a26', wide=107, tone=2, hair='longlocs', brow='thin', nose=2, mouth='big', chin=24),
'Cooper DeJean': dict(skin='e8ba99', wide=120, tone=8, hair='curly', c='b', out=[7, 9, 10, 10, 10, 10, 10, 9, 9, 8, 8], line='low', brow='thick', browc='4a2f1c', iris='6a5535', mouth='grin', lips=1, bridge=1, blush=1, ears=5, chain='c8c8cc'),
}

from college27 import COLLEGE
STARS.update(COLLEGE) # the college stars, drawn from their headshots the same way
from shape27 import SHAPE
from hair27 import HAIR
for n, h in SHAPE.items(): STARS[n].update(h)
for n, h in HAIR.items():
    if n in STARS and not STARS[n].get('hand'): STARS[n].update(h)
from eyes27 import EYES
for n, k in EYES.items(): STARS[n]["eye"] = k
from brow27 import BROW
for n, k in BROW.items(): STARS[n].update(k)
from hand27 import HAND
for n, k in HAND.items(): STARS.setdefault(n, {}).update(k)
from hand27b import MORE as HAND2
HAND = dict(HAND, **HAND2)
for n, k in HAND2.items(): STARS[n] = dict(k)
from hand27c import REST
for n, k in REST.items(): STARS[n] = dict(k)
from hand27d import AGAIN
for n, k in AGAIN.items(): STARS[n] = dict(k)
# Head sizes checked against the photos: these were a step too wide, so one column comes out of each side of the head, hair and beard.
SLIM = ['Trinidad Chambliss', 'Trent Williams', 'Creed Humphrey', 'Kolton Miller', 'Joe Thuney', 'Darnell Wright', 'Jordan Mailata', 'Kevin Dotson', 'Tristan Wirfs']
for n in SLIM:
    o = STARS[n]; o['w'] -= 1; o['cut'] = [v - 1 for v in o['cut']]
    o['map'] = '\n'.join('.' + q[:9] + q[10:22] + q[23:] + '.' for q in o['map'].split('\n'))
    if o.get('bm'): o['bm'] = (o['bm'][0], [q[:6] + q[7:] for q in o['bm'][1]])
from hand27e import BIG, TOPS, KEEP
for n, k in KEEP.items(): STARS[n].update(k)
for n, k in BIG.items(): STARS[n] = dict(k)
for n, m in TOPS.items(): STARS[n]['map'] = m; STARS[n]['cut'] = [7, 7, 7, 7, 7, 7, 7, 6, 6, 5, 4]
from hand27f import CFB
for n, k in CFB.items(): STARS[n] = dict(k)
from hand27g import REST2
def _tone(h):
    v = sum(int(h[i:i + 2], 16) * m for i, m in ((0, .3), (2, .59), (4, .11)))
    return next((t for lim, t in ((62, 1), (80, 2), (98, 3), (122, 4), (150, 5), (172, 7)) if v < lim), 8)
for n, k in REST2.items(): # his own eyes, nose and brows stay, the head and hair are the new ones
    o = {a: b for a, b in STARS[n].items() if a in ('skin', 'eye', 'iris', 'nose', 'bridge', 'brow', 'bw', 'browc', 'lid', 'by', 'mouth', 'lips', 'mus', 'ear', 'chain', 'blush', 'turtle')}
    STARS[n] = dict(o, tone=_tone(o['skin']), **{}); STARS[n].update(k)
STARS['Gideon Lampron'] = dict(STARS['Gideon ESPN Lampron']) # the same man under both spellings
import hand27h
hand27h.apply(STARS)
import hand27i
hand27i.apply(STARS)
import hand27j
hand27j.apply(STARS)
import hand27k
hand27k.apply(STARS)
import hand27l
hand27l.apply(STARS)
import hand27m
hand27m.apply(STARS)
import hand27n
hand27n.apply(STARS)
import hand27o
hand27o.apply(STARS)
import hand27p
hand27p.apply(STARS)
import hand27q
hand27q.apply(STARS)
import hand27r
hand27r.apply(STARS)
