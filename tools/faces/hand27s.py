"""Ja'Marr Chase: a goatee (thin mustache, corners, chin), clean cheeks and jaw. Run after hand27r.py."""
import os
from PIL import Image
P = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../retro-bowl-ultimate/game/html5game/faces/jamarr-chase.png')
im = Image.open(P).convert('RGBA'); px = im.load()
S = px[15, 9]      # skin
D = px[11, 24]     # skin in shade
B = px[15, 23]     # beard
T = tuple((a + 2 * b) // 3 for a, b in zip(S, B))[:3] + (255,)  # short hair over skin
# From under the ears down: skin inside, shade along the jaw, one pixel narrower on the way to the chin.
for y, a, b in ((17, 9, 22), (18, 9, 22), (19, 9, 22), (20, 9, 22), (21, 10, 21), (22, 10, 21), (23, 11, 20), (24, 12, 19)):
    for x in range(9, 23):
        if 12 <= x <= 19 and y in (17, 18, 19, 20) and not (x in (12, 19) and y == 18): continue  # the mustache and the mouth stay
        if x < a or x > b: px[x, y] = D if y >= 22 and 10 <= x <= 21 else (0, 0, 0, 0)
        else: px[x, y] = D if x in (a, b) or y == 24 else S
# The goatee: light hair from the corners of the mustache, a little under the lip, the rest on the chin.
L = tuple((3 * a + 2 * b) // 5 for a, b in zip(S, B))[:3] + (255,)
for y, c in ((18, T), (19, L), (20, L), (21, T)): px[12, y] = px[19, y] = c
for x in range(13, 19): px[x, 21] = T if x in (15, 16) else S
for x in range(12, 20): px[x, 22] = T if x in (12, 19) else B
for x in range(13, 19): px[x, 23] = B
im.save(P)
