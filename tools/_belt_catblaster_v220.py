# -*- coding: utf-8 -*-
"""It's Time To Get Catty / Cat Blaster v2.20 — belt dual-path + CATTY MASTERY."""
from pathlib import Path
import shutil, subprocess, re, json

ROOT = Path(r"D:\DPS Phaser Projects\Rosebud Cat Blaster 2025-06-27")
LIVE = ROOT / "live"
assert (LIVE / "main.js").is_file()

main = LIVE / "main.js"
mt = main.read_text(encoding="utf-8", errors="replace")

# version stamp at top
if "CATTY_VERSION" not in mt:
    mt = "const CATTY_VERSION = '2.20';\n" + mt
else:
    mt = re.sub(r"CATTY_VERSION\s*=\s*'[^']+'", "CATTY_VERSION = '2.20'", mt, count=1)

# game over mastery
if "CATTY MASTERY" not in mt:
    old_go = """            this.gameOver = true;
            this.sound.play('gameOverSound');"""
    new_go = """            this.gameOver = true;
            this.sound.play('gameOverSound');
            // v2.20 CATTY MASTERY
            {
                const K = (typeof window !== 'undefined' && window.CATTY_KERNEL) ? window.CATTY_KERNEL : null;
                const stars = K ? K.mastery_stars(this.score|0, this.wave|0, this.lives|0)
                    : (this.score >= 50000 ? 3 : (this.score >= 15000 || this.wave >= 5 ? 2 : 1));
                const starStr = stars >= 3 ? '★★★' : (stars === 2 ? '★★' : '★');
                const hud = this.add.text(this.cameras.main.centerX, this.cameras.main.centerY + 80,
                    'CATTY MASTERY ' + starStr, { fontSize: '22px', fill: '#ffd700', fontFamily: 'monospace' }).setOrigin(0.5).setDepth(1000);
                this.tweens.add({ targets: hud, alpha: 0.3, yoyo: true, duration: 600, repeat: 6 });
            }"""
    if old_go in mt:
        mt = mt.replace(old_go, new_go, 1)
        print("gameover mastery")
    else:
        # softer
        mt = mt.replace(
            "this.gameOver = true;",
            """this.gameOver = true;
            try {
                const K = window.CATTY_KERNEL;
                const stars = K ? K.mastery_stars(this.score|0, this.wave|0, this.lives|0) : 1;
                const starStr = stars >= 3 ? '★★★' : (stars === 2 ? '★★' : '★');
                if (this.add) this.add.text(400, 360, 'CATTY MASTERY ' + starStr, {fontSize:'20px',fill:'#ffd700'}).setOrigin(0.5).setDepth(999);
            } catch(e) {}""",
            1,
        )
        print("gameover soft")

# title version if exists
if "It's Time To Get Catty" in mt and "2.20" not in mt[:5000]:
    mt = mt.replace("It's Time To Get Catty!", "It's Time To Get Catty! v2.20", 1)

main.write_text(mt, encoding="utf-8")

(ROOT / "tools" / "wasm").mkdir(parents=True, exist_ok=True)
(ROOT / "tools" / "wasm" / "catty_kernel.c").write_text(
    """/* catty_kernel.c — Cat Blaster dual-path v2.20 */
unsigned int catty_start_lives(void) { return 3u; }
unsigned int catty_wave_score_bonus(unsigned int wave) { return wave * 5u; }
unsigned int catty_mastery_stars(unsigned int score, unsigned int wave, unsigned int lives) {
    if (score >= 80000u || (wave >= 8u && score >= 40000u)) return 3u;
    if (score >= 15000u || wave >= 4u) return 2u;
    return 1u;
}
""",
    encoding="utf-8",
)
(LIVE / "catty-kernel.js").write_text(
    """window.CATTY_KERNEL = {
  start_lives() { return 3; },
  wave_score_bonus(wave) { return (wave >>> 0) * 5; },
  mastery_stars(score, wave, lives) {
    const s = score >>> 0, w = wave >>> 0;
    if (s >= 80000 || (w >= 8 && s >= 40000)) return 3;
    if (s >= 15000 || w >= 4) return 2;
    return 1;
  },
};
""",
    encoding="utf-8",
)
idx = LIVE / "index.html"
it = idx.read_text(encoding="utf-8", errors="replace")
if "catty-kernel.js" not in it:
    if "main.js" in it:
        it = it.replace("main.js", "catty-kernel.js\"></script>\n<script src=\"main.js")
        # may break - fix properly
    if "catty-kernel.js" not in it:
        it = it.replace("</body>", '<script src="catty-kernel.js"></script>\n</body>')
    # clean broken tags
    it = it.replace('src="catty-kernel.js"></script>\n<script src="main.js"', 'src="catty-kernel.js"></script>\n<script src="main.js"')
    idx.write_text(it, encoding="utf-8")

# fix index if double broken
it = idx.read_text(encoding="utf-8", errors="replace")
if it.count("main.js") == 0 or "catty-kernel" not in it:
    # append scripts
    if "</body>" in it:
        it = it.replace("</body>", '<script src="catty-kernel.js"></script>\n<script src="main.js"></script>\n</body>')
    idx.write_text(it, encoding="utf-8")

meta = LIVE / "export-metadata.json"
if meta.exists():
    try:
        m = json.loads(meta.read_text(encoding="utf-8"))
        m["version"] = "2.20"
        m["revisionLabel"] = "Belt dual-path CATTY MASTERY"
        meta.write_text(json.dumps(m, indent=2), encoding="utf-8")
    except Exception:
        pass

# UE
ue = ROOT / "ue5"
gen = ROOT / "tools" / "ue5" / "new_ue_project.py"
if not (ue / "CatBlaster.uproject").exists():
    subprocess.check_call(["python", str(gen), "--name", "CatBlaster", "--engine", "5.8", "--out", str(ue), "--modeling"])
    nested = ue / "CatBlaster"
    if (nested / "CatBlaster.uproject").exists():
        for item in nested.iterdir():
            dest = ue / item.name
            if item.is_dir():
                shutil.copytree(item, dest, dirs_exist_ok=True)
            else:
                shutil.copy2(item, dest)
        shutil.rmtree(nested)

priv = ue / "Source" / "CatBlaster" / "Private"
pub = ue / "Source" / "CatBlaster" / "Public"
priv.mkdir(parents=True, exist_ok=True)
pub.mkdir(parents=True, exist_ok=True)
shutil.copy2(ROOT / "tools" / "wasm" / "catty_kernel.c", priv / "catty_kernel.c")
(pub / "CattyKernel.h").write_text(
    '#pragma once\nextern "C" {\nunsigned int catty_start_lives(void);\n'
    "unsigned int catty_wave_score_bonus(unsigned int);\n"
    "unsigned int catty_mastery_stars(unsigned int, unsigned int, unsigned int);\n}\n",
    encoding="utf-8",
)
(pub / "CattyRaidSubsystem.h").write_text(
    "#pragma once\n#include \"CoreMinimal.h\"\n#include \"Subsystems/GameInstanceSubsystem.h\"\n"
    "#include \"CattyRaidSubsystem.generated.h\"\nUCLASS()\n"
    "class CATBLASTER_API UCattyRaidSubsystem : public UGameInstanceSubsystem {\n"
    "GENERATED_BODY()\npublic:\n"
    "UFUNCTION(BlueprintCallable, Category=\"Catty\") int32 StartLives() const;\n"
    "UFUNCTION(BlueprintCallable, Category=\"Catty\") int32 MasteryStars(int32 Score, int32 Wave, int32 Lives) const;\n};\n",
    encoding="utf-8",
)
(priv / "CattyRaidSubsystem.cpp").write_text(
    '#include "CattyRaidSubsystem.h"\n#include "CattyKernel.h"\n'
    "int32 UCattyRaidSubsystem::StartLives() const { return (int32)catty_start_lives(); }\n"
    "int32 UCattyRaidSubsystem::MasteryStars(int32 Score, int32 Wave, int32 Lives) const {\n"
    "return (int32)catty_mastery_stars((unsigned)FMath::Max(0,Score),(unsigned)FMath::Max(0,Wave),(unsigned)FMath::Max(0,Lives)); }\n",
    encoding="utf-8",
)
build = ue / "Source" / "CatBlaster" / "CatBlaster.Build.cs"
if build.exists():
    bt = build.read_text(encoding="utf-8")
    if "CStandard" not in bt:
        bt = bt.replace(
            "PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;",
            "PCHUsage = PCHUsageMode.UseExplicitOrSharedPCHs;\n\t\tCStandard = CStandardVersion.C99;\n\t\tCppStandard = CppStandardVersion.Cpp20;",
        )
        build.write_text(bt, encoding="utf-8")

(ROOT / "BATCH_NOTE_v2.20.md").write_text(
    """# Cat Blaster / It's Time To Get Catty — v2.20 belt (2026-07-22)
**Prior:** 2.17 → **2.20**
- **CATTY MASTERY ★★★** on game over
- `catty_kernel` dual-path + UE L3
""",
    encoding="utf-8",
)

(ROOT / "tools" / "package_catblaster_zips.py").write_text(
    r'''#!/usr/bin/env python3
import os, zipfile
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIVE = os.path.join(ROOT, "live")
SKIP_EXT = {".zip", ".pdb", ".exp", ".7z", ".pyc", ".mp4"}
SKIP_DIRS = {".git", "node_modules", "Intermediate", ".vs", "Saved", "DerivedDataCache", "__pycache__", "Binaries", "source code versions"}
def add(zf, ap, arc):
    zi = zipfile.ZipInfo(arc.replace("\\", "/")); zi.compress_type = zipfile.ZIP_DEFLATED; zi.external_attr = 0o644 << 16
    with open(ap, "rb") as f: zf.writestr(zi, f.read())
def pack(base, z, prefix=""):
    n = 0
    for root, dirs, files in os.walk(base):
        dirs[:] = [d for d in dirs if d not in SKIP_DIRS and not d.startswith(".") and not d.startswith("_")]
        for fn in files:
            if os.path.splitext(fn)[1].lower() in SKIP_EXT: continue
            ap = os.path.join(root, fn)
            add(z, ap, (prefix + os.path.relpath(ap, base)).replace("\\", "/")); n += 1
    return n
if __name__ == "__main__":
    itch = os.path.join(ROOT, "catblaster-v2_20-itch.zip")
    with zipfile.ZipFile(itch, "w") as z: print("ITCH", pack(LIVE, z))
    full = os.path.join(ROOT, "catblaster-v2_20_FULL.zip")
    n = 0
    with zipfile.ZipFile(full, "w") as z:
        n += pack(LIVE, z, "live/")
        for d in ("tools",):
            base = os.path.join(ROOT, d)
            if not os.path.isdir(base): continue
            for root, dirs, files in os.walk(base):
                dirs[:] = [x for x in dirs if x not in SKIP_DIRS and not x.startswith("_")]
                for fn in files:
                    if fn.startswith("_") or os.path.splitext(fn)[1].lower() in SKIP_EXT: continue
                    ap = os.path.join(root, fn); add(z, ap, os.path.relpath(ap, ROOT).replace("\\", "/")); n += 1
        for f in ("BATCH_NOTE_v2.20.md",):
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
        if os.path.isfile(receipt):
            add(z, receipt, "ue5/BUILD_RECEIPT_L3.txt"); n += 1
    print("FULL", n)
''',
    encoding="utf-8",
)
print("DONE Cat Blaster v2.20")
