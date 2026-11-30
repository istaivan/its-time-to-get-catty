from pathlib import Path
root = Path(r'D:\dps phaser projects\Rosebud Cat Blaster 2025-06-27\live')
music = root / 'assets' / 'music'
sfx = root / 'assets' / 'sfx'
for label, folder in [('music', music), ('sfx', sfx)]:
    exts = {}
    if folder.is_dir():
        for p in folder.iterdir():
            if p.is_file():
                exts[p.suffix] = exts.get(p.suffix, 0) + 1
    print(label, exts)
text = (root / 'catty-music.js').read_text(encoding='utf-8')
import re
print('remote samples', re.findall(r"remote:\s*'([^']+)'", text)[:3])
print('has mp3 remotes', '.mp3' in text)
