# Stamp live + ship tooling 5.30 -> 5.41 (11 changes, BATCH_NOTE_v5.41.md).
# Does NOT rewrite KEEP-FOREVER release folders or historical docs, and keeps the v5.30 notes in the
# FULL pack list (the v5.30 stamp's blanket rename dropped v5.28/v5.29 from that list).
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
    ("VERSION = '5.30'", "VERSION = '5.41'"),
    ("DESKTOP_VERSION = '5.30.0'", "DESKTOP_VERSION = '5.41.0'"),
    ('_capture_v530_final', '_capture_v541_final'),
    ('_runtime_portable_v530', '_runtime_portable_v541'),
    ('catblaster-v5_30', 'catblaster-v5_41'),
    ('v5.30', 'v5.41'),
    ('v5.40', 'v5.41'),
])

p = root / 'tools' / 'package_catblaster_zips.py'
t = p.read_text(encoding='utf-8')
t = t.replace('catblaster-v5_30', 'catblaster-v5_41')
t = t.replace('v530_release_checklist', 'v541_release_checklist')
t = t.replace('v5.40', 'v5.41')
if 'BATCH_NOTE_v5.41.md' not in t:
    anchor = '"HANDOFF_v5.30.md", '
    assert t.count(anchor) == 1, 'FULL list anchor'
    t = t.replace(anchor, anchor + '"BATCH_NOTE_v5.41.md", "Y8 SDK STEPS - It\'s Time To Get Catty v5.41.txt", "HANDOFF_v5.41.md", ')
p.write_text(t, encoding='utf-8')
print('stamped tools/package_catblaster_zips.py')

edit('tools/ship_detached.ps1', [('ship-v530', 'ship-v541')])
edit('tools/record_y8_take.mjs', [('v5.30', 'v5.41'), ('_capture_v530', '_capture_v541')])
edit('tools/smoke_catty_electron.js', [('v5.30', 'v5.41'), ('v5.40', 'v5.41')])
edit('desktop/main.js', [('(v5.40)', '(v5.41)')])
edit('tools/smoke_catty_mobile.js', [("=== '5.30'", "=== '5.41'"), ('v5.30', 'v5.41')], required=False)
for rel in ['tools/test_catty_logic.mjs', 'tools/test_release.mjs']:
    edit(rel, [("=== '5.30'", "=== '5.41'"), (", '5.30'", ", '5.41'"), ('v5.30', 'v5.41'), ('=== 5.30', '=== 5.41'),
               ("'5.40'", "'5.41'"), ('v5.40', 'v5.41')])
edit('package.json', [('"version": "5.30.0"', '"version": "5.41.0"')])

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
    for old in ('5.30', '5.40'):
        t = t.replace("CATTY_VERSION = '%s'" % old, "CATTY_VERSION = '5.41'")
        t = t.replace("const VERSION = '%s'" % old, "const VERSION = '5.41'")
        t = t.replace("VERSION: '%s'" % old, "VERSION: '5.41'")
        t = t.replace("version: '%s'" % old, "version: '5.41'")
        t = t.replace("It's Time To Get Catty! v%s" % old, "It's Time To Get Catty! v5.41")
        head = t[:240]
        if ('v' + old) in head:
            t = head.replace('v' + old, 'v5.41', 1) + t[240:]
    # v5.40 was this batch's working stamp inside new comments; the shipped number is 5.41
    t = t.replace('v5.40', 'v5.41')
    if t != orig:
        p.write_text(t, encoding='utf-8')
        print('live', rel)
    else:
        print('unchanged', rel)
print('OK')
