#!/usr/bin/env python3
"""Second slow plate fetch: fills tools/_plate_candidates/ for visual vetting."""
import json, pathlib, sys, time, urllib.parse, urllib.request, re
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
API = 'https://commons.wikimedia.org/w/api.php'
HDR = {'User-Agent': 'CattyPlateFetch/1.0 (DPS game asset tooling)'}
OUT = pathlib.Path('tools/_plate_candidates'); OUT.mkdir(exist_ok=True)
QUERIES = [
    'desert dunes satellite ASTER', 'canyon Landsat satellite', 'farmland aerial fields',
    'forest aerial view drone', 'coast satellite Landsat', 'volcano satellite ASTER',
    'tundra satellite Landsat', 'river floodplain satellite', 'salt flats satellite',
    'mountain satellite ASTER', 'wetland satellite Landsat', 'island aerial drone beach',
]

def api(params):
    params = dict(params, format='json')
    req = urllib.request.Request(API + '?' + urllib.parse.urlencode(params), headers=HDR)
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode('utf-8'))

def clean(h):
    return re.sub(r'<[^>]+>', '', h or '').replace('\n', ' ').strip()[:200]

rows = []
n = 0
for q in QUERIES:
    if n >= 12:
        break
    try:
        d = api({'action': 'query', 'generator': 'search', 'gsrsearch': q + ' filetype:bitmap',
                 'gsrnamespace': 6, 'gsrlimit': 6, 'prop': 'imageinfo',
                 'iiprop': 'url|size|extmetadata', 'iiurlwidth': 960})
    except Exception as e:
        print('SEARCH FAIL', q, e); time.sleep(20); continue
    pages = sorted((d.get('query', {}).get('pages', {}) or {}).values(), key=lambda p: p.get('index', 99))
    got = False
    for p in pages:
        if got or n >= 12:
            break
        if not p['title'].lower().endswith(('.jpg', '.jpeg')):
            continue
        ii = (p.get('imageinfo') or [{}])[0]
        em = ii.get('extmetadata') or {}
        lic = ((em.get('LicenseShortName') or {}).get('value') or '').strip()
        if lic not in ('Public domain', 'CC0'):
            continue
        if (ii.get('width') or 0) < 700 or not ii.get('thumburl'):
            continue
        if re.search(r'label|map|diagram|chart|locator', p['title'], re.I):
            continue
        try:
            req = urllib.request.Request(ii['thumburl'], headers=HDR)
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
        except Exception as e:
            print('DL FAIL', p['title'], e); continue
        if len(data) < 25000:
            continue
        n += 1
        fn = f'cand{n:02d}.jpg'
        (OUT / fn).write_bytes(data)
        rows.append({'file': fn, 'title': clean(p['title'].replace('File:', '')),
                     'page': ii.get('descriptionurl'), 'license': lic,
                     'credit': clean(((em.get('Artist') or {}).get('value') or ''))[:150],
                     'creditLine': clean(((em.get('Credit') or {}).get('value') or ''))[:180],
                     'description': clean(((em.get('ImageDescription') or {}).get('value') or '')),
                     'bytes': len(data), 'query': q})
        print('OK', fn, lic, p['title'])
        got = True
    time.sleep(9)
(OUT / 'candidates.json').write_text(json.dumps(rows, indent=2), encoding='utf-8')
print('CANDIDATES', len(rows))
