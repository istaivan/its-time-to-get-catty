#!/usr/bin/env python3
"""Fetch 10 more overhead plates (11-20) from Wikimedia Commons.

Only Public domain / CC0 files are accepted, checked from the Commons API
extmetadata at fetch time. Provenance rows are printed as JSON for
live/assets/plates/PROVENANCE.json. Existing plates 01-10 are untouched.
"""
import json, pathlib, sys, urllib.parse, urllib.request

sys.stdout.reconfigure(encoding='utf-8', errors='replace')
API = 'https://commons.wikimedia.org/w/api.php'
HDR = {'User-Agent': 'CattyPlateFetch/1.0 (DPS game asset tooling)'}

# Hand-picked overhead Earth views: rivers, deltas, coasts, deserts, fields.
WANT = [
    'Mississippi Delta',
    'Yukon Delta Landsat',
    'Okavango Delta ASTER',
    'Namib Desert ASTER dunes',
    'Richat Structure Landsat',
    'Great Salt Lake Landsat',
    'Earth as Art',
    'Lena Delta',
    'aerial view river meander',
    'satellite view farmland aerial',
    'Volga Delta Landsat',
    'Colorado River delta satellite',
]

def api(params):
    params = dict(params, format='json')
    url = API + '?' + urllib.parse.urlencode(params)
    req = urllib.request.Request(url, headers=HDR)
    with urllib.request.urlopen(req, timeout=40) as r:
        return json.loads(r.read().decode('utf-8'))

def meta(title):
    d = api({'action': 'query', 'titles': title, 'prop': 'imageinfo',
             'iiprop': 'url|size|extmetadata', 'iiurlwidth': 960})
    for p in (d.get('query', {}).get('pages', {}) or {}).values():
        ii = (p.get('imageinfo') or [{}])[0]
        if not ii:
            return None
        em = ii.get('extmetadata') or {}
        def v(k):
            return (em.get(k) or {}).get('value') or ''
        return {'title': p.get('title', title), 'thumb': ii.get('thumburl') or ii.get('url'),
                'page': ii.get('descriptionurl'), 'w': ii.get('width'), 'h': ii.get('height'),
                'license': v('LicenseShortName'), 'artist': v('Artist'),
                'credit': v('Credit'), 'desc': v('ImageDescription')}
    return None

def search(q, n=8):
    d = api({'action': 'query', 'generator': 'search', 'gsrsearch': q + ' filetype:bitmap',
             'gsrnamespace': 6, 'gsrlimit': n, 'prop': 'info'})
    pages = (d.get('query', {}).get('pages', {}) or {}).values()
    return [p['title'] for p in sorted(pages, key=lambda p: p.get('index', 99))
            if p['title'].lower().endswith(('.jpg', '.jpeg', '.png'))]

def clean(html):
    import re
    return re.sub(r'<[^>]+>', '', html or '').replace('\n', ' ').strip()[:220]

out = []
seen = set()
plates_dir = pathlib.Path('live/assets/plates')
for q in WANT:
    if len(out) >= 10:
        break
    try:
        titles = search(q)
    except Exception as e:
        print('SEARCH FAIL', q, e)
        continue
    for t in titles:
        if len(out) >= 10:
            break
        if t in seen:
            continue
        seen.add(t)
        try:
            m = meta(t)
        except Exception as e:
            print('META FAIL', t, e)
            continue
        if not m or not m['thumb'] or not m['w'] or m['w'] < 700:
            continue
        lic = m['license'].strip()
        if lic not in ('Public domain', 'CC0'):
            print('skip license', lic, t)
            continue
        n = 11 + len(out)
        fn = f'plate{n:02d}.jpg'
        dst = plates_dir / fn
        try:
            req = urllib.request.Request(m['thumb'], headers=HDR)
            with urllib.request.urlopen(req, timeout=60) as r:
                data = r.read()
        except Exception as e:
            print('DL FAIL', t, e)
            continue
        if len(data) < 20000:
            print('skip tiny', t, len(data))
            continue
        dst.write_bytes(data)
        out.append({'title': clean(m['title'].replace('File:', '')), 'page': m['page'],
                    'license': lic, 'credit': clean(m['artist'] or m['credit'])[:160],
                    'creditLine': clean(m['credit'])[:200], 'description': clean(m['desc']),
                    'file': fn, 'bytes': len(data)})
        print('OK', fn, len(data), lic, m['title'])

pathlib.Path('tools/_new_plates.json').write_text(json.dumps(out, indent=2), encoding='utf-8')
print('FETCHED', len(out))
