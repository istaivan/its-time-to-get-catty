import json, pathlib, sys
sys.stdout.reconfigure(encoding='utf-8', errors='replace')
p = pathlib.Path('live/assets/plates/PROVENANCE.json')
d = json.loads(p.read_text(encoding='utf-8'))
print('OLD USE:', d['use'])
d['use'] = (
    'Scrolling ground plates. Each sector atlas bands one of these overhead photographs (two crops, '
    'serpentine-flipped at their joins so the scrolling ground has no cut line) under painted rivers and roads. '
    'Provenance stays in this file and the batch note. Plates 11-21 added in v4.40, licenses checked from '
    'Wikimedia Commons extmetadata at fetch time (Public domain or CC0 only); a labelled globe, an oblique '
    'city aerial, and a grocery storefront offered by the same search were looked at and refused.')
p.write_text(json.dumps(d, indent=2), encoding='utf-8')
print('provenance updated')
desc = ("It's Time To Get Catty! is a fast vertical scrolling shooter over true countryside: 106 sectors of "
        "fields, deltas, canyons and coasts photographed from above, with meandering rivers, bending roads, "
        "bridges, convoys, boats, and weather overhead. Shoot the dog and mouse craft, knock out ground and "
        "sea targets to win bells, spend bells on fresh hull, and beat the boss dog ship at the end of the "
        "sector. Original tunes by Douglas P. Stoothoff play as you go; now with the milk run, fresh hull "
        "instead of one-hit deaths, and new enemy types. Needs a keyboard or a touch screen.")
print('desc chars:', len(desc))
