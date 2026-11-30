import pathlib, sys, re
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
L = pathlib.Path('tools/record_y8_take.mjs').read_text(encoding='utf-8', errors='replace').splitlines()
for i in range(275, 345):
    print(f'{i+1}: {L[i]}')
M = pathlib.Path('live/main.js').read_text(encoding='utf-8', errors='replace')
for i, l in enumerate(M.splitlines(), 1):
    if re.search(r"(spaceBar|SPACE|shoot|fireRate|lastFired|KeyCodes\.SPACE)", l):
        print('MAIN', i, l.strip()[:190])
