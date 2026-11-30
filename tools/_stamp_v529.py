# Stamp live + ship tooling 5.28 → 5.29. Does NOT rewrite KEEP-FOREVER release folders or historical docs.
from pathlib import Path
root = Path(r'D:\dps phaser projects\Rosebud Cat Blaster 2025-06-27')

# —— ship_release.py ——
p = root / 'tools' / 'ship_release.py'
t = p.read_text(encoding='utf-8')
for a, b in [
    ("VERSION = '5.28'", "VERSION = '5.29'"),
    ("DESKTOP_VERSION = '5.28.0'", "DESKTOP_VERSION = '5.29.0'"),
    ('_capture_v528_final', '_capture_v529_final'),
    ('_runtime_portable_v528', '_runtime_portable_v529'),
    ('RELEASE_v5.28.json', 'RELEASE_v5.29.json'),
    ('ItsTimeToGetCatty-v5.28.0-win64.exe', 'ItsTimeToGetCatty-v5.29.0-win64.exe'),
    ('catblaster-v5_28', 'catblaster-v5_29'),
]:
    t = t.replace(a, b)
# version string literals used for media names / folder labels
t = t.replace("'5.28'", "'5.29'")
t = t.replace("'5.28.0'", "'5.29.0'")
t = t.replace('v5.28', 'v5.29')
p.write_text(t, encoding='utf-8')
print('ship_release.py done')

# —— package_catblaster_zips.py ——
p = root / 'tools' / 'package_catblaster_zips.py'
t = p.read_text(encoding='utf-8')
t = t.replace('catblaster-v5_28', 'catblaster-v5_29')
t = t.replace('v528_release_checklist', 'v529_release_checklist')
t = t.replace('v5.28', 'v5.29')
p.write_text(t, encoding='utf-8')
print('package_catblaster_zips.py done')

# —— ship_detached.ps1 ——
p = root / 'tools' / 'ship_detached.ps1'
t = p.read_text(encoding='utf-8')
t = t.replace('ship-v528', 'ship-v529')
p.write_text(t, encoding='utf-8')
print('ship_detached.ps1 done')

# —— record_y8_take.mjs ——
p = root / 'tools' / 'record_y8_take.mjs'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.28', 'v5.29')
t = t.replace('_capture_v528', '_capture_v529')
p.write_text(t, encoding='utf-8')
print('record_y8_take.mjs done')

# —— electron smoke banner ——
p = root / 'tools' / 'smoke_catty_electron.js'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.28', 'v5.29')
p.write_text(t, encoding='utf-8')
print('smoke_catty_electron.js done')

# —— logic / release tests (version asserts only) ——
for rel in ['tools/test_catty_logic.mjs', 'tools/test_release.mjs']:
    p = root / rel
    t = p.read_text(encoding='utf-8')
    t = t.replace("=== '5.28'", "=== '5.29'")
    t = t.replace(", '5.28'", ", '5.29'")
    t = t.replace('v5.28', 'v5.29')
    t = t.replace('=== 5.28', '=== 5.29')
    p.write_text(t, encoding='utf-8')
    print(rel, 'done')

# —— package.json ——
p = root / 'package.json'
t = p.read_text(encoding='utf-8')
t = t.replace('"version": "5.28.0"', '"version": "5.29.0"')
p.write_text(t, encoding='utf-8')
print('package.json done')

# —— live VERSION constants (authority) ——
live_files = [
    'live/main.js',
    'live/catty-options.js',
    'live/catty-bosses.js',
    'live/catty-music.js',
    'live/catty-achievements.js',
    'live/catty-weapons.js',
    'live/CatTheater.js',
    'live/catty-folk.js',
    'live/catty-marches.js',
    'live/catty-terrain.js',
    'live/catty-y8.js',
    'live/catty-field.js',
    'live/catty-kernel.js',
    'live/catty-y8-ids.js',
]
for rel in live_files:
    p = root / rel
    if not p.exists():
        print('skip missing', rel)
        continue
    t = p.read_text(encoding='utf-8')
    orig = t
    t = t.replace("CATTY_VERSION = '5.28'", "CATTY_VERSION = '5.29'")
    t = t.replace("const VERSION = '5.28'", "const VERSION = '5.29'")
    t = t.replace("VERSION: '5.28'", "VERSION: '5.29'")
    t = t.replace("version: '5.28'", "version: '5.29'")
    # Banner first-line only when still advertising 5.28 as current
    if t[:200].count('v5.28'):
        t = t.replace('v5.28', 'v5.29', 1)
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print('live', rel)
    else:
        print('unchanged', rel)

print('OK')
