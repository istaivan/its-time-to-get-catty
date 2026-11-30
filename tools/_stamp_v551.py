# Stamp live + ship tooling 5.42 -> 5.51 (9 deliverables, BATCH_NOTE_v5.51.md).
# Does NOT rewrite KEEP-FOREVER release folders or historical docs, and keeps the v5.42 notes in the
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
    ("VERSION = '5.42'", "VERSION = '5.51'"),
    ("DESKTOP_VERSION = '5.42.0'", "DESKTOP_VERSION = '5.51.0'"),
    ('_capture_v542_final', '_capture_v551_final'),
    ('_runtime_portable_v542', '_runtime_portable_v551'),
    ('catblaster-v5_42', 'catblaster-v5_51'),
    ('v5.42', 'v5.51'),
])

p = root / 'tools' / 'package_catblaster_zips.py'
t = p.read_text(encoding='utf-8')
t = t.replace('catblaster-v5_42', 'catblaster-v5_51')
t = t.replace('v542_release_checklist', 'v551_release_checklist')
if 'BATCH_NOTE_v5.51.md' not in t:
    anchor = '"HANDOFF_v5.42.md", '
    assert t.count(anchor) == 1, 'FULL list anchor'
    t = t.replace(anchor, anchor + '"BATCH_NOTE_v5.51.md", "Y8 SDK STEPS - It\'s Time To Get Catty v5.51.txt", "HANDOFF_v5.51.md", ')
p.write_text(t, encoding='utf-8')
print('stamped tools/package_catblaster_zips.py')

edit('tools/ship_detached.ps1', [
    ('ship-v542.log', 'ship-v551.log'),
    ('ship-v542.err.log', 'ship-v551.err.log'),
    ('ship-v542.pid', 'ship-v551.pid'),
])

edit('tools/record_y8_take.mjs', [
    ('v5.42', 'v5.51'),
    ('_capture_v542', '_capture_v551'),
])

edit('tools/smoke_catty_electron.js', [
    ('v5.42', 'v5.51'),
])

edit('desktop/main.js', [
    ('(v5.42)', '(v5.51)'),
])

edit('tools/smoke_catty_mobile.js', [
    ("=== '5.42'", "=== '5.51'"),
    ('v5.42', 'v5.51'),
], required=False)

for rel in ['tools/test_catty_logic.mjs', 'tools/test_release.mjs']:
    edit(rel, [
        ("=== '5.42'", "=== '5.51'"),
        (", '5.42'", ", '5.51'"),
        ('v5.42', 'v5.51'),
        ('=== 5.42', '=== 5.51'),
        ("'5.42'", "'5.51'"),
    ])

edit('package.json', [
    ('"version": "5.42.0"', '"version": "5.51.0"'),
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
    t = t.replace("CATTY_VERSION = '5.42'", "CATTY_VERSION = '5.51'")
    t = t.replace("const VERSION = '5.42'", "const VERSION = '5.51'")
    t = t.replace("VERSION: '5.42'", "VERSION: '5.51'")
    t = t.replace("version: '5.42'", "version: '5.51'")
    t = t.replace("It's Time To Get Catty! v5.42", "It's Time To Get Catty! v5.51")
    head = t[:240]
    if 'v5.42' in head:
        t = head.replace('v5.42', 'v5.51', 1) + t[240:]
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print('live stamped', rel)
    else:
        print('live unchanged', rel)

print('STAMP v5.51 OK')
