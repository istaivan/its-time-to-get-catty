from pathlib import Path
import json

root = Path(r'D:\dps phaser projects\Rosebud Cat Blaster 2025-06-27')
r = json.load(open(root / 'docs/RELEASE_v5.28.json', encoding='utf-8'))
print('state', r['state'], r['version'], r['desktopVersion'], r.get('completedAt'))
print('artifacts', len(r['artifacts']))
for a in r['artifacts']:
    print(f"  {a['file']}  {a['bytes']}  {a['sha256'][:12]}")
print('check_keys', sorted(r['checks'].keys()))
print('--- phase resume ---')
print((root / 'tools/_perf/ship_v528_phase_timings.txt').read_text(encoding='utf-8'))
for p in [
    'catblaster-v5_28-itch.zip',
    'catblaster-v5_28-NP-itch.zip',
    'catblaster-v5_28_FULL.zip',
    'catblaster-v5_28_ARCHIVE_FULL.zip',
    'ItsTimeToGetCatty-v5.28.0-win64.exe',
]:
    fp = root / p
    print(('OK' if fp.exists() else 'MISS'), p, fp.stat().st_size if fp.exists() else 0)
