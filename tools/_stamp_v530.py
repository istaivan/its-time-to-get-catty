# Stamp live + ship tooling 5.29 → 5.30. Does NOT rewrite KEEP-FOREVER release folders or historical docs.
from pathlib import Path
root = Path(r'D:\dps phaser projects\Rosebud Cat Blaster 2025-06-27')

p = root / 'tools' / 'ship_release.py'
t = p.read_text(encoding='utf-8')
for a, b in [
    ("VERSION = '5.29'", "VERSION = '5.30'"),
    ("DESKTOP_VERSION = '5.29.0'", "DESKTOP_VERSION = '5.30.0'"),
    ('_capture_v529_final', '_capture_v530_final'),
    ('_runtime_portable_v529', '_runtime_portable_v530'),
    ('RELEASE_v5.29.json', 'RELEASE_v5.30.json'),
    ('ItsTimeToGetCatty-v5.29.0-win64.exe', 'ItsTimeToGetCatty-v5.30.0-win64.exe'),
    ('catblaster-v5_29', 'catblaster-v5_30'),
]:
    t = t.replace(a, b)
t = t.replace("'5.29'", "'5.30'")
t = t.replace("'5.29.0'", "'5.30.0'")
t = t.replace('v5.29', 'v5.30')
p.write_text(t, encoding='utf-8')
print('ship_release.py done')

p = root / 'tools' / 'package_catblaster_zips.py'
t = p.read_text(encoding='utf-8')
t = t.replace('catblaster-v5_29', 'catblaster-v5_30')
t = t.replace('v529_release_checklist', 'v530_release_checklist')
t = t.replace('v5.29', 'v5.30')
# Ensure BATCH_NOTE_v5.30 is in the FULL pack list if v5.29 is listed
if 'BATCH_NOTE_v5.30.md' not in t and 'BATCH_NOTE_v5.29.md' in t:
    t = t.replace('BATCH_NOTE_v5.29.md', 'BATCH_NOTE_v5.29.md", "BATCH_NOTE_v5.30.md')
if 'Y8 SDK STEPS - It\'s Time To Get Catty v5.30.txt' not in t and "Y8 SDK STEPS - It's Time To Get Catty v5.29.txt" in t:
    t = t.replace(
        "Y8 SDK STEPS - It's Time To Get Catty v5.29.txt",
        "Y8 SDK STEPS - It's Time To Get Catty v5.29.txt\", \"Y8 SDK STEPS - It's Time To Get Catty v5.30.txt",
    )
if 'HANDOFF_v5.30.md' not in t and 'HANDOFF_v5.29.md' in t:
    t = t.replace('HANDOFF_v5.29.md', 'HANDOFF_v5.29.md", "HANDOFF_v5.30.md')
p.write_text(t, encoding='utf-8')
print('package_catblaster_zips.py done')

p = root / 'tools' / 'ship_detached.ps1'
t = p.read_text(encoding='utf-8')
t = t.replace('ship-v529', 'ship-v530')
p.write_text(t, encoding='utf-8')
print('ship_detached.ps1 done')

p = root / 'tools' / 'record_y8_take.mjs'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.29', 'v5.30')
t = t.replace('_capture_v529', '_capture_v530')
p.write_text(t, encoding='utf-8')
print('record_y8_take.mjs done')

p = root / 'tools' / 'smoke_catty_electron.js'
t = p.read_text(encoding='utf-8')
t = t.replace('v5.29', 'v5.30')
p.write_text(t, encoding='utf-8')
print('smoke_catty_electron.js done')

for rel in ['tools/test_catty_logic.mjs', 'tools/test_release.mjs']:
    p = root / rel
    t = p.read_text(encoding='utf-8')
    t = t.replace("=== '5.29'", "=== '5.30'")
    t = t.replace(", '5.29'", ", '5.30'")
    t = t.replace('v5.29', 'v5.30')
    t = t.replace('=== 5.29', '=== 5.30')
    p.write_text(t, encoding='utf-8')
    print(rel, 'done')

p = root / 'package.json'
t = p.read_text(encoding='utf-8')
t = t.replace('"version": "5.29.0"', '"version": "5.30.0"')
p.write_text(t, encoding='utf-8')
print('package.json done')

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
    'live/catty-arcade.js',
    'live/catty-touch.js',
    'live/index.html',
]
for rel in live_files:
    p = root / rel
    if not p.exists():
        print('skip missing', rel)
        continue
    t = p.read_text(encoding='utf-8')
    orig = t
    t = t.replace("CATTY_VERSION = '5.29'", "CATTY_VERSION = '5.30'")
    t = t.replace("const VERSION = '5.29'", "const VERSION = '5.30'")
    t = t.replace("VERSION: '5.29'", "VERSION: '5.30'")
    t = t.replace("version: '5.29'", "version: '5.30'")
    t = t.replace('v5.29', 'v5.30', 1) if 'v5.29' in t[:240] else t
    # index title
    t = t.replace("It's Time To Get Catty! v5.29", "It's Time To Get Catty! v5.30")
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print('live', rel)
    else:
        print('unchanged', rel)

# smoke_catty_mobile may mention 5.29
p = root / 'tools' / 'smoke_catty_mobile.js'
if p.exists():
    t = p.read_text(encoding='utf-8')
    t2 = t.replace("=== '5.29'", "=== '5.30'").replace("touchVersion === '5.29'", "touchVersion === '5.30'")
    t2 = t2.replace('v5.29', 'v5.30')
    if t2 != t:
        p.write_text(t2, encoding='utf-8')
        print('smoke_catty_mobile.js done')

print('OK')
