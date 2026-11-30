# tools/_stamp_v555.py
# Stamp live + ship tooling 5.52 -> 5.55 (3 innovations + indicator lifecycle hardening).
# Does NOT rewrite KEEP-FOREVER release folders or historical docs, and keeps the v5.52 notes in the
# FULL pack list.
from pathlib import Path

root = Path(__file__).resolve().parents[1]

def edit(rel, pairs, required=True):
    p = root / rel
    if not p.exists():
        if required:
            raise SystemExit('missing ' + rel)
        print('skip missing', rel)
        return
    t = p.read_text(encoding='utf-8')
    orig = t
    for a, b in pairs:
        t = t.replace(a, b)
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print('stamped', rel)
    else:
        print('unchanged', rel)

edit('tools/ship_release.py', [
    ("VERSION = '5.52'", "VERSION = '5.55'"),
    ("DESKTOP_VERSION = '5.52.0'", "DESKTOP_VERSION = '5.55.0'"),
    ('_capture_v552_final', '_capture_v555_final'),
    ('_runtime_portable_v552', '_runtime_portable_v555'),
    ('v5.52', 'v5.55'),
])

p = root / 'tools' / 'package_catblaster_zips.py'
t = p.read_text(encoding='utf-8')
t = t.replace('catblaster-v5_52', 'catblaster-v5_55')
t = t.replace('v552_release_checklist', 'v555_release_checklist')
if 'BATCH_NOTE_v5.55.md' not in t:
    anchor = '"HANDOFF_v5.52.md", '
    assert t.count(anchor) == 1, 'FULL list anchor'
    t = t.replace(anchor, anchor + '"BATCH_NOTE_v5.55.md", "Y8 SDK STEPS - It\'s Time To Get Catty v5.55.txt", "HANDOFF_v5.55.md", ')
p.write_text(t, encoding='utf-8')
print('stamped tools/package_catblaster_zips.py')

edit('tools/ship_detached.ps1', [
    ('ship-v552.log', 'ship-v555.log'),
    ('ship-v552.err.log', 'ship-v555.err.log'),
    ('ship-v552.pid', 'ship-v555.pid'),
])

edit('tools/record_y8_take.mjs', [
    ('v5.52', 'v5.55'),
    ('_capture_v552', '_capture_v555'),
])

edit('tools/smoke_catty_electron.js', [
    ('v5.52', 'v5.55'),
])

edit('desktop/main.js', [
    ('(v5.52)', '(v5.55)'),
])

edit('tools/smoke_catty_mobile.js', [
    ("=== '5.52'", "=== '5.55'"),
    ('v5.52', 'v5.55'),
], required=False)

for rel in ['tools/test_catty_logic.mjs', 'tools/test_release.mjs']:
    edit(rel, [
        ("=== '5.52'", "=== '5.55'"),
        (", '5.52'", ", '5.55'"),
        ('v5.52', 'v5.55'),
        ('=== 5.52', '=== 5.52'),
        ("'5.52'", "'5.55'"),
    ])

edit('package.json', [
    ('"version": "5.52.0"', '"version": "5.55.0"'),
])

live_files = [
    'live/main.js', 'live/catty-options.js', 'live/catty-bosses.js', 'live/catty-music.js',
    'live/catty-achievements.js', 'live/catty-weapons.js', 'live/CatTheater.js', 'live/catty-folk.js',
    'live/catty-marches.js', 'live/catty-terrain.js', 'live/catty-y8.js', 'live/catty-y8-ads.js',
    'live/catty-y8-ids.js', 'live/catty-field.js', 'live/catty-kernel.js', 'live/catty-arcade.js',
    'live/catty-touch.js', 'live/index.html',
]

for rel in live_files:
    p = root / rel
    t = p.read_text(encoding='utf-8')
    orig = t
    t = t.replace("CATTY_VERSION = '5.52'", "CATTY_VERSION = '5.55'")
    t = t.replace("const VERSION = '5.52'", "const VERSION = '5.55'")
    t = t.replace("VERSION: '5.52'", "VERSION: '5.55'")
    t = t.replace("version: '5.52'", "version: '5.55'")
    t = t.replace("It's Time To Get Catty! v5.52", "It's Time To Get Catty! v5.55")
    head = t[:240]
    if 'v5.52' in head:
        t = head.replace('v5.52', 'v5.55', 1) + t[240:]
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print('live stamped', rel)
    else:
        print('live unchanged', rel)

print('STAMP v5.55 OK')
