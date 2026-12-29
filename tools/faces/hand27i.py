"""Four more by eye: bangs that sweep the way his do, and a softer mustache."""
from hand27b import tidy
from hand27d import put
def flow(m, a, b, pat='KKmmkmm', turn=0): # locks run along a*x + b*y; turn: the column where he parts it
    return '\n'.join(''.join(c if c != 'k' else pat[((a * abs(x - turn) + b * y) // 2) % len(pat)] for x, c in enumerate(q)) for y, q in enumerate(m.split('\n')))
k = lambda n: 'k' * n
NEW = {
'Drew Bobo': dict(hr='3f291d', hl='74503a', pal=dict(m='593c2a'), map=flow(put({
 1: [(13, k(7))], 2: [(11, k(11))], 3: [(9, k(14))], 4: [(8, k(16))], 5: [(8, k(17))], 6: [(7, k(18))], 7: [(7, k(18))], 8: [(7, k(11)), (19, k(6))], 9: [(7, k(8)), (20, k(5))], 10: [(7, k(5)), (21, k(4))], 11: [(7, k(3)), (22, k(3))], 12: [(7, k(2)), (23, k(2))], 13: [(7, k(2)), (23, k(2))], 14: [(8, 'k'), (23, 'k')], 17: [(8, 'k'), (23, 'k')], 18: [(7, 'kk'), (23, 'k')], 19: [(8, 'k')]}), 2, 1, turn=19)),
'Tate Sandell': dict(hr='7c5d39', hl='a98455', pal=dict(m='93714a'), map=flow(put({
 0: [(13, k(6))], 1: [(11, k(10))], 2: [(9, k(14))], 3: [(8, k(16))], 4: [(8, k(17))], 5: [(7, k(18))], 6: [(7, k(18))], 7: [(7, k(19))], 8: [(7, k(19))], 9: [(7, k(4)), (13, k(13))], 10: [(7, k(3)), (18, k(8))], 11: [(7, k(2)), (22, k(4))], 12: [(8, 'k'), (23, k(3))], 13: [(8, 'k'), (23, k(2))], 14: [(23, 'k')]}), 1, -2, turn=0)),
'Cooper Ranvier': dict(hr='a87633', hl='e8c27c', pal=dict(m='cd9d50'), map=flow(put({
 0: [(12, 'kk.kkk.k')], 1: [(9, 'kk.' + k(11))], 2: [(8, k(17))], 3: [(7, k(18))], 4: [(6, k(20))], 5: [(6, k(20))], 6: [(7, k(19))], 7: [(6, k(20))], 8: [(7, k(7)), (15, 'kk.kk'), (21, k(5))], 9: [(7, k(5)), (13, 'k'), (16, 'k'), (21, k(4))], 10: [(8, k(3)), (22, k(3))], 11: [(8, k(2)), (22, k(2))], 12: [(9, 'k'), (22, 'k')]}), 2, -1, 'KKmmKmk', turn=17)),
'Luke Montgomery': dict(bm=(17, ['mmmn', '...m'])),
}
def apply(S):
    for n, o in NEW.items():
        if 'map' in o: o['map'] = tidy(o['map'])
        S[n].update(o)
    S['Luke Montgomery']['pal'] = dict(m='5f4331', n='94694f')
