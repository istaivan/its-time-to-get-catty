"""Count maintained client, desktop, release tooling and native source."""
from pathlib import Path
from collections import Counter
import re
ROOT = Path(__file__).resolve().parents[1]
LANG = {'.js':'JavaScript', '.mjs':'JavaScript', '.py':'Python', '.ps1':'PowerShell', '.html':'HTML', '.c':'C', '.cpp':'C++', '.h':'C++', '.cs':'C#'}
counts = Counter()
for base in ('live', 'desktop', 'tools', 'ue5/Source'):
    for path in (ROOT / base).rglob('*'):
        rel = path.relative_to(ROOT)
        if not path.is_file() or path.suffix not in LANG:
            continue
        if any(p in ('vendor','assets','__pycache__') or p.startswith('_') for p in rel.parts):
            continue
        counts[LANG[path.suffix]] += len(path.read_text(encoding='utf-8').splitlines())
block = '<!-- CODELINES:START -->\n## Code-lines inventory\n\nAuthored current source and maintained tools; excludes vendored code, assets, generated output and recovery snapshots. Physical lines.\n\n| Language | Lines |\n|---|---:|\n'
block += ''.join(f'| {lang} | {count:,} |\n' for lang,count in sorted(counts.items()))
block += f'| **Total** | **{sum(counts.values()):,}** |\n<!-- CODELINES:END -->'
path = ROOT / 'ROADMAP.md'; text = path.read_text(encoding='utf-8')
if '<!-- CODELINES:START -->' in text:
    text = re.sub(r'<!-- CODELINES:START -->.*?<!-- CODELINES:END -->', lambda _:block, text, flags=re.S)
else:
    head, rest = text.split('\n', 1); text = head + '\n\n' + block + '\n' + rest
path.write_text(text, encoding='utf-8', newline='\n')
print('CODE INVENTORY', dict(counts), 'TOTAL', sum(counts.values()))
