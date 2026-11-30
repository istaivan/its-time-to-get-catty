# Fold the unshipped v5.41 stamp into v5.42 (the 12th change, introduction density, landed before
# anything was packaged). Same file set as _stamp_v541.py; every 5.41 token there is this batch's own.
from pathlib import Path
root = Path(__file__).resolve().parents[1]
files = sorted((root / 'live').glob('*.js')) + [root / 'live' / 'index.html'] + [root / r for r in (
    'tools/ship_release.py', 'tools/package_catblaster_zips.py', 'tools/ship_detached.ps1',
    'tools/record_y8_take.mjs', 'tools/smoke_catty_electron.js', 'tools/smoke_catty_mobile.js',
    'tools/test_catty_logic.mjs', 'tools/test_release.mjs', 'package.json', 'desktop/main.js')]
for p in files:
    t = p.read_text(encoding='utf-8')
    n = t.replace('5.41', '5.42').replace('v5_41', 'v5_42').replace('v541', 'v542')
    if n != t:
        p.write_text(n, encoding='utf-8')
        print('stamped', p.relative_to(root).as_posix())
print('OK')
