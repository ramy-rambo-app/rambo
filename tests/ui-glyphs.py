"""Release gate for built-in Rambo UI copy. Requires fonttools.
Checks whole app-owned UI sources, including hidden states and CSS, more
strictly than collecting what happens to be visible in one browser run.
User, provider, and publisher content are not part of the UI inventory.
"""
import re
from pathlib import Path
from fontTools.ttLib import TTFont

root = Path(__file__).resolve().parents[1]
css_path = root / 'fonts/ui.css'
css = css_path.read_text()
fonts = re.findall(r"src:url\('\./([^']+)'\)", css)
assert fonts, 'No bundled UI font declared'
coverage = set()
for font in fonts:
    coverage.update(cp for cp, glyph in TTFont(css_path.parent/font).getBestCmap().items() if glyph != '.notdef')
paths = {root/'cloud.html', root/'index.html', css_path, root/'mode-nav.css'}
for page in (root/'cloud.html', root/'index.html'):
    html = page.read_text()
    assert 'href="./fonts/ui.css?' in html, f'{page.name}: font stylesheet not linked'
    paths.update(root/p for p in re.findall(r'<script src="([^"?]+)\?', html))
missing = []
for p in sorted(paths):
    for i, line in enumerate(p.read_text().splitlines(), 1):
        for ch in sorted(set(line)):
            if not ch.isspace() and (ord(ch) not in coverage or ch in '□�'):
                missing.append(f'{p.name}:{i} U+{ord(ch):04X}')
if missing:
    raise SystemExit('\n'.join(missing))
print(f'PASS glyph coverage across {len(paths)} UI source files, {len(fonts)} local fonts')
