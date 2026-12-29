"""Give every script the game loads an address that changes only when the file does.

Browsers may reuse a saved copy of a file for ten minutes after a release. With
?v=<fingerprint> on the end, a changed file is a new address and is fetched at
once, and an unchanged one stays saved. Run by the release script: stamp.py <version>
"""
import hashlib, json, os, re, sys
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
GAME = os.path.join(ROOT, 'retro-bowl-ultimate', 'game')
version = int(sys.argv[1])

def stamped(m):
    path = m.group(2).split('?')[0]
    with open(os.path.join(GAME, path), 'rb') as f:
        return f'{m.group(1)}{path}?v={hashlib.sha1(f.read()).hexdigest()[:8]}{m.group(3)}'

page = os.path.join(GAME, 'index.html')
html = open(page, newline='').read()
html = re.sub(r'(<script\b[^>]*\bsrc=")((?!https?:|//)[^"]+)(")', stamped, html)
open(page, 'w', newline='').write(html)

front = os.path.join(ROOT, 'index.html')
html = open(front, newline='').read()
html, n = re.subn(r'(id="game-frame" src="retro-bowl-ultimate/game/)[^"]*(")', rf'\g<1>?v={version}\2', html)
assert n == 1
open(front, 'w', newline='').write(html)
json.dump({'version': version}, open(os.path.join(ROOT, 'version.json'), 'w'))
