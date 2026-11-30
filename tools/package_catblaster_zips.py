#!/usr/bin/env python3
import os, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, "live")
SKIP_EXT = {".zip", ".pdb", ".exp", ".7z", ".pyc", ".mp4"}
SKIP_DIRS = {".git", "node_modules", "Intermediate", ".vs", "Saved", "DerivedDataCache", "__pycache__", "Binaries", "source code versions"}
def add(zf, ap, arc):
    zi = zipfile.ZipInfo(arc.replace("\\", "/")); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
    with open(ap, "rb") as f: zf.writestr(zi, f.read())
# polyitch -opus doctrine (MUSIC_CONVERSION_PLAYBOOK): itch and FULL zips carry the Vorbis .ogg twin,
# never the .opus (Electron only), and drop a master only when its non-empty .ogg sibling exists
AUDIO_MASTER_EXT = {".mp3", ".wav", ".flac", ".aif", ".aiff", ".m4a"}
def skip_audio_master(path):
    ext = os.path.splitext(path)[1].lower()
    if ext == ".opus": return True
    if ext not in AUDIO_MASTER_EXT: return False
    ogg = os.path.splitext(path)[0] + ".ogg"
    return os.path.isfile(ogg) and os.path.getsize(ogg) > 0
def pack(base, z, prefix="", overrides=None, exclude=()):
    n = 0
    for root, dirs, files in os.walk(base):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".") and not d.startswith("_")]
        for fn in files:
            if os.path.splitext(fn)[1].lower() in SKIP_EXT: continue
            ap = os.path.join(root, fn)
            if skip_audio_master(ap): continue
            arc = (prefix + os.path.relpath(ap, base)).replace("\\", "/")
            if arc in exclude: continue
            if overrides and arc in overrides:
                zi = zipfile.ZipInfo(arc); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
                z.writestr(zi, overrides[arc]); n += 1; continue
            add(z, ap, arc); n += 1
    return n
# Y8_COMPLIANCE_PLAYBOOK: the ids file is source, and every zip keeps those two strings.
Y8_IDS_NAME = "catty-y8-ids.js"
Y8_APP = "6ae41e8d10ebf5837d800a2f"
Y8_GAME = "290301"
def require_y8_ids(text, where):
    if ("appId: '%s'" % Y8_APP) not in text and ('appId: "%s"' % Y8_APP) not in text:
        raise SystemExit("Y8 App ID missing from " + where)
    if ("gameId: '%s'" % Y8_GAME) not in text and ('gameId: "%s"' % Y8_GAME) not in text:
        raise SystemExit("Y8 Game ID missing from " + where)
def zip_has_y8_ids(path, arc):
    with zipfile.ZipFile(path) as z:
        require_y8_ids(z.read(arc).decode("utf-8"), path + " :: " + arc)
require_y8_ids(open(os.path.join(LIVE, Y8_IDS_NAME), encoding="utf-8").read(), Y8_IDS_NAME)
# v5.42 - Y8_COMPLIANCE_PLAYBOOK, "Ads ride only in the NP zip". The ad module and the Y8 CDN script go
# into the NP zip and nowhere else: itch.io, Game Jolt and the exe (package.json build.files) carry no
# advertising code. live/index.html must not load either; the NP override adds both tags.
ADS_NAME = "catty-y8-ads.js"
SDK_TAG = '<script src="https://cdn.y8.com/minimal-sdk/2-0/y8.min.js" async></script>'
ADS_TAG = '<script src="%s"></script>' % ADS_NAME
BRIDGE_TAG = '<script src="catty-y8.js"></script>'
# ad-API markers that must not appear in a non-Y8 build's own code; the module name counts only in HTML
AD_MARKERS = ("showAd(", "cdn.y8.com/minimal-sdk", "beforeReward", "adBreakDone")
def np_index(html):
    if "cdn.y8.com/minimal-sdk" in html or ADS_NAME in html:
        raise SystemExit("live/index.html must not load the Y8 SDK or " + ADS_NAME + " (NP-only)")
    if html.count(BRIDGE_TAG) != 1:
        raise SystemExit("live/index.html must load catty-y8.js exactly once")
    html = html.replace("</head>", "    " + SDK_TAG + "\n</head>", 1)
    # the ad module loads before the services bridge, so the bridge's init sees CATTY_ADS
    return html.replace(BRIDGE_TAG, ADS_TAG + "\n        " + BRIDGE_TAG, 1)
def assert_no_ads(path, prefix=""):
    """A non-Y8 web build: no ad module, no SDK tag, no ad API anywhere in its own code."""
    with zipfile.ZipFile(path) as z:
        names = z.namelist()
        if (prefix + ADS_NAME) in names:
            raise SystemExit("AD LEAK: " + ADS_NAME + " inside " + path)
        for name in names:
            if name.endswith((".js", ".html", ".htm", ".json")) and not name.startswith(prefix + "vendor/"):
                text = z.read(name).decode("utf-8", "replace")
                for marker in AD_MARKERS + ((ADS_NAME,) if name.endswith((".html", ".htm")) else ()):
                    if marker in text:
                        raise SystemExit("AD LEAK: %r in %s :: %s" % (marker, path, name))
def assert_np_ads(path):
    with zipfile.ZipFile(path) as z:
        if ADS_NAME not in z.namelist():
            raise SystemExit("NP zip lacks " + ADS_NAME + ": " + path)
        html = z.read("index.html").decode("utf-8")
        if SDK_TAG not in html or ADS_TAG not in html or html.index(ADS_TAG) > html.index(BRIDGE_TAG):
            raise SystemExit("NP index.html must load the SDK and " + ADS_NAME + " before catty-y8.js: " + path)
if __name__ == "__main__":
    for suffix in ('-itch.zip', '-NP-itch.zip', '_FULL.zip', '_ARCHIVE_FULL.zip'):
        target = os.path.join(ROOT, 'catblaster-v5_55' + suffix)
        if os.path.exists(target):
            raise SystemExit('REFUSING to overwrite existing artifact: ' + target)
    itch = os.path.join(ROOT, "catblaster-v5_55-itch.zip")
    with zipfile.ZipFile(itch, "w") as z: print("ITCH", pack(LIVE, z, exclude={ADS_NAME}))
    zip_has_y8_ids(itch, Y8_IDS_NAME)
    assert_no_ads(itch)
    # NP ("no promo", from v2.66) = the portal build: the itch zip with catty-build.js flipped to noPromo
    # (Copy-URL streaming buttons hidden) and, from v2.68, noTestControls (test keys off) - Y8's rules.
    # From v5.42 it is also the only zip with Y8 advertising: catty-y8-ads.js plus the SDK script tag.
    np_build = open(os.path.join(LIVE, "catty-build.js"), encoding="utf-8").read()
    assert "noPromo: false" in np_build and "noTestControls: false" in np_build, "catty-build.js must ship both flags false"
    np = os.path.join(ROOT, "catblaster-v5_55-NP-itch.zip")
    with zipfile.ZipFile(np, "w") as z:
        np_text = np_build.replace("noPromo: false", "noPromo: true").replace("noTestControls: false", "noTestControls: true")
        index_html = np_index(open(os.path.join(LIVE, "index.html"), encoding="utf-8").read())
        print("NP ITCH", pack(LIVE, z, overrides={
            "catty-build.js": np_text.encode("utf-8"),
            "index.html": index_html.encode("utf-8"),
        }))
    zip_has_y8_ids(np, Y8_IDS_NAME)
    assert_np_ads(np)
    full = os.path.join(ROOT, "catblaster-v5_55_FULL.zip")
    n = 0
    with zipfile.ZipFile(full, "w") as z:
        n += pack(LIVE, z, "live/")
        for d in ("tools", "desktop", "docs", "_playbooks"):
            base = os.path.join(ROOT, d)
            if not os.path.isdir(base): continue
            for root, dirs, files in os.walk(base):
                dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith("_") and x != 'recovery']
                for fn in files:
                    if fn.startswith("_") or os.path.splitext(fn)[1].lower() in SKIP_EXT: continue
                    ap = os.path.join(root, fn); add(z, ap, os.path.relpath(ap, ROOT).replace("\\", "/")); n += 1
        for f in ("BATCH_NOTE_v2.55.md", "BATCH_NOTE_v2.58.md", "BATCH_NOTE_v2.64.md", "BATCH_NOTE_v2.66.md", "BATCH_NOTE_v2.68.md", "BATCH_NOTE_v2.72.md", "BATCH_NOTE_v2.74.md", "BATCH_NOTE_v2.77.md", "BATCH_NOTE_v2.80.md", "BATCH_NOTE_v2.84.md", "BATCH_NOTE_v2.96.md", "BATCH_NOTE_v2.97.md", "BATCH_NOTE_v2.98.md", "BATCH_NOTE_v2.99.md", "BATCH_NOTE_v3.01.md", "BATCH_NOTE_v3.02.md", "BATCH_NOTE_v3.12.md", "BATCH_NOTE_v3.14.md", "BATCH_NOTE_v3.15.md", "Y8 SDK STEPS - It's Time To Get Catty v2.96.txt", "Y8 SDK STEPS - It's Time To Get Catty v2.97.txt", "Y8 SDK STEPS - It's Time To Get Catty v2.98.txt", "Y8 SDK STEPS - It's Time To Get Catty v2.99.txt", "Y8 SDK STEPS - It's Time To Get Catty v3.01.txt", "Y8 SDK STEPS - It's Time To Get Catty v3.02.txt", "Y8 SDK STEPS - It's Time To Get Catty v3.12.txt", "Y8 SDK STEPS - It's Time To Get Catty v3.14.txt", "Y8 SDK STEPS - It's Time To Get Catty v3.15.txt", "BATCH_NOTE_v3.18.md", "Y8 SDK STEPS - It's Time To Get Catty v3.18.txt", "BATCH_NOTE_v3.19.md", "Y8 SDK STEPS - It's Time To Get Catty v3.19.txt", "BATCH_NOTE_v3.20.md", "Y8 SDK STEPS - It's Time To Get Catty v3.20.txt", "BATCH_NOTE_v3.21.md", "Y8 SDK STEPS - It's Time To Get Catty v3.21.txt", "BATCH_NOTE_v4.00.md", "Y8 SDK STEPS - It's Time To Get Catty v4.00.txt", "BATCH_NOTE_v4.01.md", "Y8 SDK STEPS - It's Time To Get Catty v4.01.txt", "BATCH_NOTE_v4.10.md", "Y8 SDK STEPS - It's Time To Get Catty v4.10.txt", "BATCH_NOTE_v4.40.md", "Y8 SDK STEPS - It's Time To Get Catty v4.40.txt", "BATCH_NOTE_v4.56.md", "Y8 SDK STEPS - It's Time To Get Catty v4.56.txt", "BATCH_NOTE_v4.86.md", "Y8 SDK STEPS - It's Time To Get Catty v4.86.txt", "HANDOFF_v4.86.md", "BATCH_NOTE_v5.26.md", "Y8 SDK STEPS - It's Time To Get Catty v5.26.txt", "HANDOFF_v5.26.md", "BATCH_NOTE_v5.27.md", "Y8 SDK STEPS - It's Time To Get Catty v5.27.txt", "HANDOFF_v5.27.md", "BATCH_NOTE_v5.30.md", "Y8 SDK STEPS - It's Time To Get Catty v5.30.txt", "HANDOFF_v5.30.md", "BATCH_NOTE_v5.42.md", "Y8 SDK STEPS - It's Time To Get Catty v5.42.txt", "HANDOFF_v5.42.md", "BATCH_NOTE_v5.51.md", "Y8 SDK STEPS - It's Time To Get Catty v5.51.txt", "HANDOFF_v5.51.md", "BATCH_NOTE_v5.52.md", "Y8 SDK STEPS - It's Time To Get Catty v5.52.txt", "HANDOFF_v5.52.md", "BATCH_NOTE_v5.55.md", "Y8 SDK STEPS - It's Time To Get Catty v5.55.txt", "HANDOFF_v5.55.md", "ROADMAP.md", "package-lock.json", "package.json", "polyitch-audio.json"):
            # docs/ (incl. v555_release_checklist.md) is packed by the docs/ walk above — do not re-add.
            p = os.path.join(ROOT, f)
            if os.path.isfile(p): add(z, p, f); n += 1
        ue = os.path.join(ROOT, "ue5")
        for root, dirs, files in os.walk(ue):
            rel = os.path.relpath(root, ue).replace("\\", "/")
            parts = [] if rel == "." else rel.split("/")
            if parts and parts[0] == "Binaries":
                for fn in files:
                    if "CatBlaster" in fn and (fn.endswith(".dll") or fn.endswith(".modules") or fn.endswith(".target")):
                        ap = os.path.join(root, fn); add(z, ap, os.path.relpath(ap, ROOT).replace("\\", "/")); n += 1
                dirs[:] = [d for d in dirs if d == "Win64"]
                continue
            if any(p in SKIP_DIRS for p in parts): dirs.clear(); continue
            for fn in files:
                if os.path.splitext(fn)[1].lower() in SKIP_EXT: continue
                if fn.endswith((".sln", ".slnx")): continue
                ap = os.path.join(root, fn); add(z, ap, os.path.relpath(ap, ROOT).replace("\\", "/")); n += 1
        receipt = os.path.join(ue, "BUILD_RECEIPT_L3.txt")
        if os.path.isfile(receipt) and "ue5/BUILD_RECEIPT_L3.txt" not in z.namelist():  # the walk usually has it
            add(z, receipt, "ue5/BUILD_RECEIPT_L3.txt"); n += 1
    print("FULL", n)
    zip_has_y8_ids(full, "live/" + Y8_IDS_NAME)
    # ARCHIVE_FULL (from v2.64): the full blossoming of the tree, not bound by the itch HTML cap.
    # It keeps what itch/FULL leave out: audio masters and .opus twins beside the .ogg, the original
    # assets/, docs/, the desktop wrap, root notes and promo art. Douglas, Riders 2026-10-17: "the
    # philosophy of full and archive is to catch all the things". Only re-derivable or bulky things
    # stay out: prior zips, videos, node_modules, build output, the old source-zip shelf.
    # v5.42: failed partial zips too (_failed_partials_*): 1.37 GB of v5.30's 2.2 GB archive was v5.27's.
    archive = os.path.join(ROOT, "catblaster-v5_55_ARCHIVE_FULL.zip")
    ARCH_SKIP_DIRS = {".git", "node_modules", "Intermediate", "Saved", ".vs", "DerivedDataCache",
                      "__pycache__", "dist-desktop", "source code versions"}
    ARCH_SKIP_EXT = {".zip", ".7z", ".mp4", ".exe", ".pdb", ".exp", ".pyc"}  # built exes are kept forever on their own
    n = 0
    with zipfile.ZipFile(archive, "w") as z:
        for root, dirs, files in os.walk(ROOT):
            dirs[:] = sorted(d for d in dirs if d not in ARCH_SKIP_DIRS
                             and not d.startswith(('recovered-electron-data-', '_capture-', '_capture_', '_release-', '_release_', '_runtime', '_build-cache', '_smoke_out', '_perf', '_failed_partials'))
                             and d != '_reading')
            for fn in sorted(files):
                if os.path.splitext(fn)[1].lower() in ARCH_SKIP_EXT: continue
                ap = os.path.join(root, fn)
                add(z, ap, os.path.relpath(ap, ROOT).replace("\\", "/")); n += 1
    print("ARCHIVE_FULL", n)
    zip_has_y8_ids(archive, "live/" + Y8_IDS_NAME)
    for target in (itch, np, full, archive):
        with zipfile.ZipFile(target) as z:
            if len(z.namelist()) != len(set(z.namelist())) or z.testzip():
                raise SystemExit('ZIP verification failed: ' + target)
            if target in (itch, np) and (len(z.namelist()) > 1000 or os.path.getsize(target) > 500_000_000):
                raise SystemExit('Web ZIP budget exceeded: ' + target)
            print('ZIP VERIFIED', os.path.basename(target), len(z.namelist()), os.path.getsize(target))
    print('PACKAGE PASS')
