import json, pathlib, shutil, sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
plates = pathlib.Path('live/assets/plates')
prov = json.loads((plates / 'PROVENANCE.json').read_text(encoding='utf-8'))
old = {p['file']: p for p in prov['plates']}
new1 = {p['file']: p for p in json.loads(pathlib.Path('tools/_new_plates.json').read_text(encoding='utf-8'))}
cands = {p['file']: p for p in json.loads(pathlib.Path('tools/_plate_candidates/candidates.json').read_text(encoding='utf-8'))}
# Accepted, in plate order: existing 11 (Mississippi), candidates, existing 16 (Yukon) last.
plan = [
    ('live', 'plate11.jpg', new1['plate11.jpg']),
    ('cand', 'cand01.jpg', cands['cand01.jpg']),
    ('cand', 'cand02.jpg', cands['cand02.jpg']),
    ('cand', 'cand03.jpg', cands['cand03.jpg']),
    ('cand', 'cand04.jpg', cands['cand04.jpg']),
    ('cand', 'cand05.jpg', cands['cand05.jpg']),
    ('cand', 'cand06.jpg', cands['cand06.jpg']),
    ('cand', 'cand07.jpg', cands['cand07.jpg']),
    ('cand', 'cand09.jpg', cands['cand09.jpg']),
    ('cand', 'cand10.jpg', cands['cand10.jpg']),
    ('live', 'plate16.jpg', new1['plate16.jpg']),
]
rows = [old[f'plate{i:02d}.jpg'] for i in range(1, 11)]
tmp = pathlib.Path('tools/_plate_stage'); tmp.mkdir(exist_ok=True)
for src, fn, _ in [(s, f, m) for s, f, m in plan if s == 'live']:
    shutil.copy2(plates / fn, tmp / fn)
for i, (src, fn,meta) in enumerate(plan):
    n = 11 + i
    dst = plates / f'plate{n:02d}.jpg'
    if src == 'live':
        shutil.copy2(tmp / fn, dst)
    else:
        shutil.copy2(pathlib.Path('tools/_plate_candidates') / fn, dst)
    r = dict(meta)
    r.pop('query', None)
    r['file'] = dst.name
    r['bytes'] = dst.stat().st_size
    rows.append(r)
    print(dst.name, r['bytes'], r['license'], r['title'])
prov['plates'] = rows
prov['use'] = ('Scrolling ground plates. Each sector atlas crops and bands one of these overhead '
               'photographs under painted rivers and roads; no mirroring. Provenance stays in this '
               'file and the batch note. Plates 11-21 added in v4.40, licenses checked from '
               'Wikimedia Commons extmetadata at fetch time (Public domain or CC0 only).')
(plates / 'PROVENANCE.json').write_text(json.dumps(prov, indent=2), encoding='utf-8')
print('TOTAL', len(rows))
