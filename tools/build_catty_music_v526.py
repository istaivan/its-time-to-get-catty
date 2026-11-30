#!/usr/bin/env python3
"""
build_catty_music_v526.py — Curate & wire the 8x Background Music Expansion (5 -> 40 BGM tracks)
for It's Time To Get Catty! v5.26.

- Preserves bgm1..bgm5, bossmusic1..5, and dogShipMusic untouched.
- Adds bgm6 (#0875A "She's Got A Great Face For Philosophy (Gap Removal Fix Alpha)")
  plus 34 plot-appropriate, verified non-vocal instrumentals across
  "D:\\SoundCloud tracks\\320 for COBY" and "C:\\Users\\exede\\OneDrive\\Desktop\\OST-JAM".
- Pulls verified 4-service streaming URLs (Spotify, SoundCloud, Apple Music, Tidal)
  from DPS_MUSIC_MASTER.json & DPS_MUSIC_MASTER.txt so all 4 Copy-URL buttons work
  on every single BGM & Boss track in the promo-allowed (non-NP) build.
- Copies bgm6.mp3 .. bgm40.mp3 into live/assets/music/ ready for `polyitch -opus`
  (.opus in Windows .exe, .ogg in -itch.zip / -NP-itch.zip / _FULL.zip).
"""
import csv
import json
import os
import re
import shutil
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MUSIC_DIR = os.path.join(ROOT, "live", "assets", "music")
CATTY_MUSIC_JS = os.path.join(ROOT, "live", "catty-music.js")
MANIFEST_OUT = os.path.join(ROOT, "docs", "MUSIC_EXPANSION_v5.26.json")

MASTER_TXT = r"D:\Dps phaser projects\DPS_MUSIC_MASTER.txt"
MASTER_JSON = r"D:\Dps phaser projects\AI Browser Jam 5 Torch October 2026 Damnatio Memoriae\_out\DPS_MUSIC_MASTER.json"
COBY_DIRS = [
    r"D:\SoundCloud tracks\320 for COBY",
    r"C:\Users\exede\OneDrive\Desktop\SoundCloud tracks\320 for COBY",
]
OST_JAM_DIR = r"C:\Users\exede\OneDrive\Desktop\OST-JAM"

# Locked 35 new BGM tracks (bgm6 .. bgm40): (catalogue, suffix, canonical_display_name)
CURATED_35 = [
    ("0875", "A", "She's Got A Great Face For Philosophy (Gap Removal Fix Alpha)"),
    ("0590", "",  "Nite Prowl"),
    ("0634", "",  "Nite Prowl 2"),
    ("0669", "",  "Nite Prowl 3"),
    ("0614", "",  "Come Closer, So I Can Bite You"),
    ("0784", "",  "Contains Squirrel"),
    ("0989", "",  "Jaguar Fang Overdrive"),
    ("1102", "",  "Neuralink Torpedo Pigeon"),
    ("1087", "",  "Mirror Fall OST 01 - Sunny Skies"),
    ("1088", "",  "Mirror Fall OST 02 - Getting Spicy"),
    ("1089", "",  "Mirror Fall OST 03 - Fanfare Of Plummet"),
    ("1090", "",  "Mirror Fall OST 04 - Procession Of The Luminaries"),
    ("1091", "",  "Mirror Fall OST 05 - Bobbing And Weaving"),
    ("0627", "",  "Damage Per Second"),
    ("0687", "",  "Whimsy Number 5"),
    ("0578", "",  "Odd Little Ways, Parte the First"),
    ("0623", "A", "Odd Little Ways, Parte The Third (Alpha Remaster)"),
    ("0606", "",  "Licence To Crenellate"),
    ("0949", "",  "The Crystal Castle"),
    ("0970", "",  "Kaleidoscopic Revelry Riff"),
    ("0972", "",  "Neon Brick Scream"),
    ("0975", "",  "Elysian Armament Bazaar"),
    ("0807", "",  "Action - Meander!"),
    ("0780", "",  "Flow State Ramble"),
    ("0795", "",  "Liquid Metallic Hydrogen"),
    ("0802", "",  "Zero-Sum Games"),
    ("0821", "",  "Radiant Reverie"),
    ("0850", "",  "Spherical Cow Problem"),
    ("1007", "",  "Venetian Blind Blues"),
    ("1010", "",  "Scintillations of Ariosche"),
    ("1112", "",  "Lab-Born Vengeance"),
    ("1002", "",  "Fluxwobble's Hidden Chute"),
    ("1046", "",  "Ferromagnetic Frolic"),
    ("1051", "",  "Zenith Of The Celestial Clockwork"),
    ("1137", "",  "Hamiltonian"),
]

BANNED_GLASS_WORDS = [
    "battle garegga", "garegga", "batrider", "bakraid", "dimahoo",
    "soukyugurentai", "terra diver", "radiant silvergun", "silvergun",
    "ikaruga", "gradius", "dodonpachi", "guwange", "progear", "ketsui",
    "mushihimesama", "espgaluda", "ibara", "pink sweets", "deathsmiles",
    "akai katana", "shienryu", "raizing", "eighting", "treasure", "cave",
    "warashi", "1942", "1943", "b-25", "metroid", "brinstar", "kraid",
    "norfair", "ridley", "tourian", "kingdom hearts", "terraria",
    "animal crossing", "necrodancer", "qix", "depeche mode", "mach rider",
]


def load_master_urls():
    """Index best 4-URL metadata row per (catalogue_4digit, suffix_upper)."""
    by_key = {}

    def consider(row):
        cat_raw = str(row.get("catalogue") or "").strip()
        if not cat_raw.isdigit():
            return
        cat = cat_raw.zfill(4)
        suf = str(row.get("suffix") or "").strip().upper()
        key = (cat, suf)
        prev = dict(by_key.get(key, {}))
        for field in ("release", "title", "spotify", "soundcloud", "apple", "tidal", "sc_genre", "sc_tags"):
            val = str(row.get(field) or "").strip()
            if val and not prev.get(field):
                prev[field] = val
        by_key[key] = prev

    if os.path.isfile(MASTER_TXT):
        with open(MASTER_TXT, "r", encoding="utf-8") as f:
            for row in csv.DictReader(f, delimiter="\t"):
                consider(row)

    if os.path.isfile(MASTER_JSON):
        data = json.load(open(MASTER_JSON, "r", encoding="utf-8"))
        rows = data.get("tracks") if isinstance(data, dict) else data
        for row in (rows or []):
            if isinstance(row, dict):
                consider(row)

    return by_key


def index_audio_masters():
    """Find best .mp3 master per (cat, suf) across 320 for COBY and OST-JAM."""
    idx = {}

    def score_file(fn):
        low = fn.lower()
        s = 0
        if "mastered with" in low:
            s += 4
        if "final" in low:
            s += 2
        if "v2" in low:
            s += 1
        return s

    for cdir in COBY_DIRS:
        if not os.path.isdir(cdir):
            continue
        for r, _, files in os.walk(cdir):
            for fn in sorted(files):
                if not fn.lower().endswith(".mp3"):
                    continue
                m = re.match(r"^(\d{4})([A-Za-z]?)_Doug Stoothoff_(.+)\.mp3$", fn)
                if not m:
                    continue
                key = (m.group(1), m.group(2).upper())
                fp = os.path.join(r, fn)
                prev = idx.get(key)
                if prev is None or score_file(fn) > score_file(os.path.basename(prev["path"])):
                    idx[key] = {"path": fp, "source": "320 for COBY", "size": os.path.getsize(fp)}

    if os.path.isdir(OST_JAM_DIR):
        for r, _, files in os.walk(OST_JAM_DIR):
            for fn in sorted(files):
                if not fn.lower().endswith(".mp3"):
                    continue
                m = re.match(r"^(\d{4})([A-Za-z]?)_Doug Stoothoff_(.+)\.mp3$", fn)
                if not m:
                    continue
                key = (m.group(1), m.group(2).upper())
                fp = os.path.join(r, fn)
                prev = idx.get(key)
                if prev is None:
                    idx[key] = {"path": fp, "source": "OST-JAM", "size": os.path.getsize(fp)}
                elif prev["source"] == "OST-JAM" and score_file(fn) > score_file(os.path.basename(prev["path"])):
                    idx[key] = {"path": fp, "source": "OST-JAM", "size": os.path.getsize(fp)}
                elif prev["source"] == "320 for COBY":
                    prev["also_in_ost_jam"] = True

    return idx


def js_str(s):
    return "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"


def main():
    assert len(CURATED_35) == 35, f"Expected 35 new tracks, got {len(CURATED_35)}"
    master_urls = load_master_urls()
    audio_idx = index_audio_masters()

    os.makedirs(MUSIC_DIR, exist_ok=True)
    os.makedirs(os.path.dirname(MANIFEST_OUT), exist_ok=True)

    new_entries = []
    seen_cats = set()
    seen_names = set()
    total_mp3_bytes = 0

    for idx_offset, (cat, suf, disp_name) in enumerate(CURATED_35, start=6):
        bgm_key = f"bgm{idx_offset}"
        key = (cat, suf)
        assert key not in seen_cats, f"Duplicate catalogue entry: {key}"
        seen_cats.add(key)

        assert disp_name not in seen_names, f"Duplicate display name: {disp_name}"
        seen_names.add(disp_name)

        # Pure printable ASCII check for Phaser font safety
        assert all(32 <= ord(ch) <= 126 for ch in disp_name), f"Non-ASCII char in {disp_name}"
        low_name = disp_name.lower()
        for bw in BANNED_GLASS_WORDS:
            assert bw not in low_name, f"Banned word '{bw}' in '{disp_name}'"

        assert key in audio_idx, f"Audio master not found for #{cat}{suf} ({disp_name})"
        assert key in master_urls, f"URL master row not found for #{cat}{suf} ({disp_name})"

        ainfo = audio_idx[key]
        uinfo = master_urls[key]

        sp = uinfo.get("spotify", "")
        sc = uinfo.get("soundcloud", "")
        ap = uinfo.get("apple", "")
        td = uinfo.get("tidal", "")

        assert "open.spotify.com/track/" in sp, f"Missing/invalid Spotify track URL for {bgm_key} #{cat}{suf}: {sp}"
        assert "soundcloud.com/doug-stoothoff/" in sc, f"Missing/invalid SoundCloud track URL for {bgm_key} #{cat}{suf}: {sc}"
        assert "music.apple.com/" in ap, f"Missing/invalid Apple Music URL for {bgm_key} #{cat}{suf}: {ap}"
        assert "tidal.com/" in td and "/track/" in td, f"Missing/invalid Tidal track URL for {bgm_key} #{cat}{suf}: {td}"

        dst_mp3 = os.path.join(MUSIC_DIR, f"{bgm_key}.mp3")
        if not os.path.isfile(dst_mp3) or os.path.getsize(dst_mp3) != ainfo["size"]:
            shutil.copy2(ainfo["path"], dst_mp3)

        total_mp3_bytes += ainfo["size"]
        src_label = "320 for COBY + OST-JAM" if ainfo.get("also_in_ost_jam") else ainfo["source"]
        new_entries.append({
            "key": bgm_key,
            "pool": "bgm",
            "file": bgm_key,
            "remote": f"assets/music/{bgm_key}.ogg",
            "catalogue": f"{cat}{suf}",
            "release": uinfo.get("release", ""),
            "name": disp_name,
            "source": src_label,
            "masterFile": os.path.basename(ainfo["path"]),
            "mp3Bytes": ainfo["size"],
            "spotifyUrl": sp,
            "soundCloudUrl": sc,
            "appleUrl": ap,
            "tidalUrl": td,
        })

    # Write manifest JSON
    with open(MANIFEST_OUT, "w", encoding="utf-8") as f:
        json.dump({
            "version": "5.26",
            "bgmCount": 40,
            "newBgmCount": 35,
            "bossCount": 5,
            "dogshipCount": 1,
            "totalTracks": 46,
            "newTracksMp3MB": round(total_mp3_bytes / (1024 * 1024), 2),
            "newTracks": new_entries,
        }, f, indent=2)

    # Generate live/catty-music.js
    new_js_blocks = []
    for e in new_entries:
        block = (
            "  }, {\n"
            f"    key: {js_str(e['key'])}, pool: 'bgm', file: {js_str(e['file'])}, remote: {js_str(e['remote'])},\n"
            f"    catalogue: {js_str(e['catalogue'])},\n"
            f"    name: {js_str(e['name'])},\n"
            f"    spotifyUrl: {js_str(e['spotifyUrl'])},\n"
            f"    soundCloudUrl: {js_str(e['soundCloudUrl'])},\n"
            f"    appleUrl: {js_str(e['appleUrl'])},\n"
            f"    tidalUrl: {js_str(e['tidalUrl'])}"
        )
        new_js_blocks.append(block)

    joined_new_blocks = "\n".join(new_js_blocks)

    catty_music_src = f"""// catty-music.js — lite music backend for It's Time To Get Catty! (v5.26: 8x BGM expansion, 40 BGM + 5 Boss + 1 Dog-Ship = 46 tracks).
// The track database and the playback engine only. The game's own on-screen music system (rainbow song
// title, dancing sixteenth notes, Copy-URL buttons, the random key change per play) stays in main.js.
//
// Desktop Windows .exe streams 96 kbps .opus twins unpacked alongside app.asar; Web/itch/Y8 ZIPs stream
// Vorbis .ogg twins. All 40 BGM tracks and all 5 Boss tracks carry verified 4-service streaming links
// (Spotify, SoundCloud, Apple Music, Tidal) for the promo-allowed release.
(function (g) {{
  const R = 'https://play.rosebud.ai/assets/';
  const TRACKS = [{{
    key: 'bgm1', pool: 'bgm', file: 'bgm1', remote: R + 'bgm1.mp3?haDG',
    catalogue: '0836A',
    name: 'Wah-Wah Walk (Fast Timing Guitar Predominant)',
    spotifyUrl: 'https://open.spotify.com/track/087r592zIAocCgT9XTlZeP',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/wah-wah-walk-fast-timing-guitar-predominant',
    appleUrl: 'https://geo.music.apple.com/us/album/wah-wah-walk-fast-timing-guitar-predominant/1734610173?i=1734610174&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/350150403'
  }}, {{
    key: 'bgm2', pool: 'bgm', file: 'bgm2', remote: R + 'bgm2.mp3?Ck63',
    catalogue: '0794',
    name: 'Moebius Cul-De-Sac',
    spotifyUrl: 'https://open.spotify.com/track/7uRuhcRo3afARY1yMSxHwD',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/moebius-cul-de-sac',
    appleUrl: 'https://geo.music.apple.com/us/album/moebius-cul-de-sac/1721875084?i=1721875095&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/335504510'
  }}, {{
    key: 'bgm3', pool: 'bgm', file: 'bgm3', remote: R + 'bgm3.mp3?5K3I',
    catalogue: '0792',
    name: 'Into The Mousy Girls',
    spotifyUrl: 'https://open.spotify.com/track/2UPTGJ2qr2S08QtGk6vfdJ',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/into-the-mousy-girls',
    appleUrl: 'https://geo.music.apple.com/us/album/into-the-mousy-girls/1721875084?i=1721875092&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/335804320'
  }}, {{
    key: 'bgm4', pool: 'bgm', file: 'bgm4', remote: R + 'bgm4.mp3?vRPD',
    catalogue: '0740',
    name: 'Journey Of Doubt',
    spotifyUrl: 'https://open.spotify.com/track/6fdF7bwCM7JpQn8OS3fap2',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/journey-of-doubt',
    appleUrl: 'https://geo.music.apple.com/us/album/journey-of-doubt/1708695792?i=1708695793&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/317937267'
  }}, {{
    key: 'bgm5', pool: 'bgm', file: 'bgm5', remote: R + 'bgm5.mp3?1ajO',
    catalogue: '0731',
    name: 'Heady Enigma',
    spotifyUrl: 'https://open.spotify.com/track/5qnzonJOEjCv6mFVl4HtEi',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/heady-enigma',
    appleUrl: 'https://geo.music.apple.com/us/album/heady-enigma/1705279468?i=1705279469&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/313742807'
{joined_new_blocks}
  }}, {{
    key: 'bossmusic1', pool: 'boss', file: 'bossmusic1', remote: R + 'bossmusic1.mp3?E6Qs',
    catalogue: '0819',
    name: 'Boss Stage Karen',
    spotifyUrl: 'https://open.spotify.com/track/0TjTAcrt6Id2XS8wFgR88B',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/boss-stage-karen',
    appleUrl: 'https://geo.music.apple.com/us/album/boss-stage-karen/1728526980?i=1728526981&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/342457194'
  }}, {{
    key: 'bossmusic2', pool: 'boss', file: 'bossmusic2', remote: R + 'bossmusic2.mp3?9HzM',
    catalogue: '0769',
    name: 'This Is Making Me Positively Truculent',
    spotifyUrl: 'https://open.spotify.com/track/4Hx2VUYNuOz6WxStaC1dBC',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/this-is-making-me-positively-truculent',
    appleUrl: 'https://geo.music.apple.com/us/album/this-is-making-me-positively-truculent/1715230230?i=1715230231&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/329334293'
  }}, {{
    key: 'bossmusic3', pool: 'boss', file: 'bossmusic3', remote: R + 'bossmusic3.mp3?79LB',
    catalogue: '0841',
    name: 'Angst Nearing The Ides',
    spotifyUrl: 'https://open.spotify.com/track/11HRYfQ6pD6S1EBQrFBeMJ',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/angst-nearing-the-ides',
    appleUrl: 'https://geo.music.apple.com/us/album/angst-nearing-the-ides/1735664149?i=1735664150&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/351612381'
  }}, {{
    key: 'bossmusic4', pool: 'boss', file: 'bossmusic4', remote: R + 'bossmusic4.mp3?A8If',
    catalogue: '0804',
    name: 'Toxoplasma Of Rage',
    spotifyUrl: 'https://open.spotify.com/track/02TPTePxopunfEgX8ZTzUD',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/toxoplasma-of-rage',
    appleUrl: 'https://geo.music.apple.com/us/album/toxoplasma-of-rage/1723438410?i=1723438415&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/339396111'
  }}, {{
    key: 'bossmusic5', pool: 'boss', file: 'bossmusic5', remote: R + 'bossmusic5.mp3?r1ZU',
    catalogue: '0650A',
    name: 'Dealing With Incarnate Mockery (Alpha Remaster)',
    spotifyUrl: 'https://open.spotify.com/track/4yhlAZE6E1OAqueLsD2M5w',
    soundCloudUrl: 'https://soundcloud.com/doug-stoothoff/dealing-with-incarnate-mockery-alpha-remaster',
    appleUrl: 'https://geo.music.apple.com/us/album/dealing-with-incarnate-mockery-alpha-remaster/1780063547?i=1780063548&app=music&ls=1',
    tidalUrl: 'http://www.tidal.com/track/399569125'
  }}, {{
    key: 'dogShipMusic', pool: 'dogship', file: 'dogship', remote: R + 'dogship.mp3?avIM',
    name: 'Complete And Utter Dog-Ship',
    spotifyUrl: R + 'dogship.mp3?avIM'
  }}];

  // the desktop exe plays the 96 kbps Opus twins; browsers the Vorbis Ogg; no Ogg at all, the fallback
  const probe = typeof document !== 'undefined' && document.createElement ? document.createElement('audio') : null;
  const canOgg = !!(probe && probe.canPlayType && probe.canPlayType('audio/ogg; codecs="vorbis"'));
  const desktop = !!g.dpsDesktop;
  const urlFor = (t) => (desktop ? 'assets/music/' + t.file + '.opus' : canOgg ? 'assets/music/' + t.file + '.ogg' : t.remote);

  // one element for every track: it is the one iOS unlocks on the first gesture
  const el = typeof Audio !== 'undefined' ? new Audio() : {{ preload: '', style: {{}}, pause() {{}}, play: () => Promise.resolve(), addEventListener() {{}}, getAttribute: () => null }};
  el.preload = 'auto';
  el.preservesPitch = el.mozPreservesPitch = el.webkitPreservesPitch = false; // rate moves pitch, like 2.05
  const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';
  let unlocked = false;
  let pendingPlay = false; // a play the browser refused before any gesture; retried on the next one
  let userMuted = false;
  const onGesture = () => {{
    if (!unlocked && !el.getAttribute('src')) {{
      el.src = SILENT;
      el.play().then(() => el.pause()).catch(() => {{}});
    }}
    unlocked = true;
    if (pendingPlay && current && !focusWants && !adWants) {{
      pendingPlay = false;
      el.play().catch(() => {{}});
    }}
  }};
  if (g.addEventListener) {{
    ['pointerdown', 'keydown', 'touchend'].forEach((ev) => g.addEventListener(ev, onGesture, {{ capture: true, passive: true }}));
  }}

  // the next shuffle pick per pool, fetched ahead so it cues instantly
  const blobs = new Map();
  const inflight = new Set();
  const upcoming = {{}};
  const randomFrom = (pool, avoid) => {{
    const list = TRACKS.filter((t) => t.pool === pool);
    const pick = list.filter((t) => t !== avoid);
    return (pick.length ? pick : list)[Math.floor(Math.random() * (pick.length || list.length))];
  }};
  function prefetch(t) {{
    if (!t || blobs.has(t.key) || inflight.has(t.key) || (typeof location !== 'undefined' && location.protocol === 'file:') || typeof fetch !== 'function') return;
    inflight.add(t.key);
    fetch(urlFor(t))
      .then((r) => (r.ok ? r.blob() : Promise.reject(new Error(r.status))))
      .then((b) => blobs.set(t.key, URL.createObjectURL(b)))
      .catch(() => {{}})
      .finally(() => inflight.delete(t.key));
  }}
  function releaseUnused() {{
    const keep = new Set(Object.values(upcoming).map((t) => t.key));
    if (current) keep.add(current.track.key);
    for (const [k, u] of blobs) {{
      if (!keep.has(k)) {{
        URL.revokeObjectURL(u);
        blobs.delete(k);
      }}
    }}
  }}

  let current = null;
  let log = []; // what played and when (game clock), for the harness's soundtrack rebuild
  class Handle {{
    constructor(track) {{
      this.track = track;
      this.key = track.key;
      this._vol = 1;
      this._done = [];
    }}
    get isPlaying() {{
      return current === this && !el.paused && !el.ended;
    }}
    get volume() {{
      return this._vol;
    }}
    set volume(v) {{
      this._vol = v;
      if (current === this) el.volume = Math.max(0, Math.min(1, v));
    }}
    stop() {{
      if (current === this) {{
        el.pause();
        current = null;
        pendingPlay = false;
      }}
    }}
    // the Command Reference screen pauses and resumes the music (Phaser-sound API the game already uses)
    pause() {{
      if (current === this) el.pause();
    }}
    resume() {{
      if (current === this && el.paused && !focusWants && !adWants) el.play().catch(() => {{}});
    }}
    on(ev, fn) {{
      if (ev === 'complete') this._done.push(fn);
      return this;
    }}
  }}
  el.addEventListener('ended', () => {{
    const h = current;
    current = null;
    if (h) h._done.forEach((fn) => fn());
  }});

  // Focus loss and an ad break both silence this element. Phaser's sound.mute does not.
  // A release resumes only when neither one still wants silence, and only if this hold
  // was the one that paused a track that was already playing.
  let focusWants = false;
  let adWants = false;
  let resumeTrack = false;
  function applySilence() {{
    const want = focusWants || adWants;
    if (want) {{
      if (current && !el.paused) {{
        el.pause();
        resumeTrack = true;
      }}
    }} else if (resumeTrack && current) {{
      resumeTrack = false;
      el.play().catch(() => {{}});
    }}
  }}
  const hold = () => {{ focusWants = true; applySilence(); }};
  const release = () => {{ focusWants = false; applySilence(); }};
  function pauseForAd() {{ adWants = true; applySilence(); }}
  function resumeForAd() {{ adWants = false; applySilence(); }}
  if (typeof document !== 'undefined' && document.addEventListener) {{
    document.addEventListener('visibilitychange', () => (document.hidden ? hold() : release()));
  }}
  if (g.addEventListener) {{
    g.addEventListener('blur', hold);
    g.addEventListener('focus', release);
  }}

  function selfCheck() {{
    const bgm = TRACKS.filter((t) => t.pool === 'bgm');
    const boss = TRACKS.filter((t) => t.pool === 'boss');
    const dog = TRACKS.filter((t) => t.pool === 'dogship');
    if (bgm.length !== 40) throw new Error('CattyMusic.selfCheck: expected 40 bgm tracks, got ' + bgm.length);
    if (boss.length !== 5) throw new Error('CattyMusic.selfCheck: expected 5 boss tracks, got ' + boss.length);
    if (dog.length !== 1) throw new Error('CattyMusic.selfCheck: expected 1 dogship track, got ' + dog.length);
    const keys = new Set();
    const names = new Set();
    for (const t of TRACKS) {{
      if (keys.has(t.key)) throw new Error('CattyMusic.selfCheck: duplicate key ' + t.key);
      if (names.has(t.name)) throw new Error('CattyMusic.selfCheck: duplicate name ' + t.name);
      keys.add(t.key);
      names.add(t.name);
      if (t.pool === 'bgm' || t.pool === 'boss') {{
        for (const uField of ['spotifyUrl', 'soundCloudUrl', 'appleUrl', 'tidalUrl']) {{
          if (!t[uField] || typeof t[uField] !== 'string' || !/^https?:\\/\\//.test(t[uField])) {{
            throw new Error('CattyMusic.selfCheck: missing ' + uField + ' on ' + t.key);
          }}
        }}
      }}
    }}
    return {{ ok: true, version: '5.26', bgm: bgm.length, boss: boss.length, dogship: dog.length, total: TRACKS.length }};
  }}

  g.CattyMusic = {{
    VERSION: '5.26',
    selfCheck: selfCheck,
    pauseForAd: pauseForAd,
    resumeForAd: resumeForAd,
    isMuted: () => userMuted,
    setMuted(on) {{
      userMuted = !!on;
      el.muted = userMuted;
      const sound = g.phaserGame && g.phaserGame.sound;
      if (sound) {{
        sound.mute = userMuted || focusWants || adWants;
        const gain = sound.masterMuteNode && sound.masterMuteNode.gain;
        if (gain) gain.setValueAtTime(sound.mute ? 0 : 1, sound.context.currentTime);
        const scene = g.phaserGame.scene.getScene('GameScene');
        if (scene) {{
          scene._cattyMuted = sound.mute;
          if (scene.focusHeld) scene._muteBeforeHold = userMuted;
        }}
      }}
    }},
    TRACKS,
    // the on-screen song table: names and streaming links, as main.js's songDatabase
    database: () => TRACKS.map(({{ name, spotifyUrl, soundCloudUrl, appleUrl, tidalUrl }}) => ({{ name, spotifyUrl, soundCloudUrl, appleUrl, tidalUrl }})),
    // the next shuffle pick for a pool (already fetched), and queue the one after it
    pick(pool) {{
      const t = upcoming[pool] || randomFrom(pool);
      upcoming[pool] = randomFrom(pool, t);
      prefetch(upcoming[pool]);
      return t;
    }},
    warm(pool) {{
      if (!upcoming[pool]) upcoming[pool] = randomFrom(pool);
      prefetch(upcoming[pool]);
    }},
    // play a track at a total playback rate (speed and pitch together); returns a Phaser-sound-like handle
    play(track, rate, gameTime) {{
      if (current) current.stop();
      const h = new Handle(track);
      current = h;
      el.pause();
      el.src = blobs.get(track.key) || urlFor(track);
      el.defaultPlaybackRate = el.playbackRate = rate;
      el.volume = 1;
      el.muted = userMuted;
      if (focusWants || adWants) {{
        resumeTrack = true;
        pendingPlay = true;
      }} else el.play().catch(() => {{ pendingPlay = true; }});
      log.push({{ key: track.key, file: track.file, rate, at: gameTime }});
      releaseUnused();
      return h;
    }},
    takeLog() {{
      const l = log;
      log = [];
      return l;
    }},
    element: el,
  }};
  TRACKS.forEach((t) => Object.freeze(t));
  g.CattyMusic.warm('bgm');
}})(typeof window !== 'undefined' ? window : globalThis);
"""
    with open(CATTY_MUSIC_JS, "w", encoding="utf-8", newline="\n") as f:
        f.write(catty_music_src)

    print(f"OK: Copied 35 MP3 masters ({total_mp3_bytes / (1024*1024):.2f} MB) into {MUSIC_DIR}")
    print(f"OK: Wrote {CATTY_MUSIC_JS} (40 BGM + 5 Boss + 1 Dog-Ship = 46 tracks, 4/4 URLs verified on all 45 streaming tracks)")
    print(f"OK: Wrote {MANIFEST_OUT}")


if __name__ == "__main__":
    main()
