from pathlib import Path
p = Path(r'D:\dps phaser projects\Rosebud Cat Blaster 2025-06-27\tools\package_catblaster_zips.py')
t = p.read_text(encoding='utf-8')
needle = 'HANDOFF_v5.27.md", "ROADMAP.md"'
insert = (
    'HANDOFF_v5.27.md", "BATCH_NOTE_v5.28.md", '
    '"Y8 SDK STEPS - It\'s Time To Get Catty v5.28.txt", "HANDOFF_v5.28.md", "ROADMAP.md"'
)
if 'BATCH_NOTE_v5.28.md' in t:
    print('already present')
elif needle in t:
    p.write_text(t.replace(needle, insert), encoding='utf-8')
    print('patched')
else:
    print('NEEDLE MISSING')
    i = t.find('HANDOFF_v5.27')
    print(repr(t[i:i + 100]))
