#!/usr/bin/env python3
"""
Procedural 48 kHz Arcade DSP Sound Effects Builder (v4.86)
Powered by `polyasset v1.32.0` (`D:\\DPS Polyasset UE5 Tool\\polyasset\\shmup.py` + `photoreal.py`):
  - Synthesizes 20 high-punch 2000s Raizing/Eighting & Cave-inspired arcade sound effects
    for all 8 Shot-Weapon styles, 6 Player Missile-Weapon ignition families, 4 scaling
    Warhead/Ordnance Explosion tiers, and 2 Rock-Paper-Scissors Crit/Plink feedback cues.
  - Runs each cue through `polyasset.photoreal.master` (ITU-R BS.1770 K-weighted loudness,
    gentle tanh saturation, 4x-oversampled 5 ms look-ahead true-peak limiter, TPDF dither).
  - Encodes masters (.wav) + Vorbis (.ogg for itch/Y8/recorder) + 96 kbps Opus (.opus for Electron)
    via `D:\\toolchains\\ffmpeg\\bin\\ffmpeg.exe` (with PATH fallback) and updates `polyitch-audio.json`.
"""
import json
import math
import os
from pathlib import Path
import shutil
import subprocess
import sys
import wave
import numpy as np

ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "live" / "assets" / "sfx"
POLYITCH_JSON = ROOT / "polyitch-audio.json"
POLYASSET_ROOT = Path(r"D:\DPS Polyasset UE5 Tool")
TOOLCHAIN_FFMPEG = Path(r"D:\toolchains\ffmpeg\bin\ffmpeg.exe")
SR = 48000

if POLYASSET_ROOT.is_dir() and str(POLYASSET_ROOT) not in sys.path:
    sys.path.insert(0, str(POLYASSET_ROOT))

from polyasset import photoreal, shmup  # noqa: E402


def _ffmpeg_bin() -> str:
    if TOOLCHAIN_FFMPEG.is_file():
        return str(TOOLCHAIN_FFMPEG)
    found = shutil.which("ffmpeg")
    if not found:
        raise RuntimeError("ffmpeg not found in D:\\toolchains or PATH")
    return found


def _single_vulcan_rapid() -> shmup.Sound:
    """Single-round rapid-fire vulcan shot (75 ms) using polyasset.shmup's DSP primitives."""
    dur = 0.075
    t = np.arange(int(dur * SR)) / SR
    r = np.random.default_rng(101)
    bolt = np.sin(shmup._phase_sweep(t, 2450.0, 360.0, 0.45)) * shmup._env_ad(t, 0.0008, 0.016)
    thump = np.sin(shmup._phase_sweep(t, 240.0, 88.0, 0.6)) * shmup._env_ad(t, 0.001, 0.026)
    grit = shmup._bp(r.standard_normal(len(t)), 700.0, 5600.0) * shmup._env_ad(t, 0.0006, 0.019)
    return shmup._pcm_sound(shmup._norm_drive(0.75 * bolt + 0.85 * thump + 0.65 * grit, -3.8))


# (cue_name, polyasset_generator, target_lufs, true_peak_ceiling_db)
CUES = [
    # 8 Shot-Weapon discharge cues (mastered slightly leaner so rapid-fire Space sits cleanly under BGM)
    ("sfx_vulcan", _single_vulcan_rapid, -18.5, -2.0),
    ("sfx_laser", lambda: shmup.kind_prismrail(1), -18.5, -2.0),
    ("sfx_ripple", lambda: shmup.kind_phaseripple(2), -18.5, -2.0),
    ("sfx_pink_whip", lambda: shmup.kind_plasmalash(3), -18.0, -2.0),
    ("sfx_pink_fork", lambda: shmup.kind_steppedarc(4), -18.0, -2.0),
    ("sfx_pink_coil", lambda: shmup.kind_helixcoil(5), -18.0, -2.0),
    ("sfx_loom", lambda: shmup.kind_harploom(6), -18.5, -2.0),
    ("sfx_gyre", lambda: shmup.kind_chakramgyre(7), -18.5, -2.0),
    # 6 Player Missile-Weapon ignition cues
    ("sfx_msl_hound", lambda: shmup.kind_houndrack(1), -16.5, -1.5),
    ("sfx_msl_torpedo", lambda: shmup.kind_coldtorpedo(2), -16.0, -1.5),
    ("sfx_msl_mortar", lambda: shmup.kind_sonarmortar(3), -16.5, -1.5),
    ("sfx_msl_pink", lambda: shmup.kind_arcseeker(4), -16.5, -1.5),
    ("sfx_msl_net", lambda: shmup.kind_netbeacon(5), -17.0, -1.5),
    ("sfx_msl_pendulum", lambda: shmup.kind_gyreboom(6), -16.5, -1.5),
    # 4 Scaling Warhead / Ordnance Explosion tiers (progressive punch from flak-pop to Mach shockwave)
    ("sfx_blast_t0", lambda: shmup.kind_flakpop(0), -15.5, -1.2),
    ("sfx_blast_t1", lambda: shmup.kind_warheadhit(1), -14.8, -1.1),
    ("sfx_blast_t2", lambda: shmup.kind_mirvblast(2), -14.0, -1.0),
    ("sfx_blast_t3", lambda: shmup.kind_machboom(3), -13.2, -1.0),
    # 2 Rock-Paper-Scissors matchup feedback cues
    ("sfx_rps_crit", lambda: shmup.kind_armorcrunch(1), -15.5, -1.2),
    ("sfx_rps_plink", lambda: shmup.kind_armorplink(2), -16.5, -1.5),
]


def write_sound_wav(path: Path, snd: shmup.Sound) -> None:
    with wave.open(str(path), "wb") as wf:
        wf.setnchannels(snd.channels)
        wf.setsampwidth(2)
        wf.setframerate(snd.rate)
        wf.writeframes(snd.pcm)


def encode_twins(ffmpeg_exe: str, wav_path: Path, ogg_path: Path, opus_path: Path) -> None:
    subprocess.run(
        [ffmpeg_exe, "-y", "-hide_banner", "-loglevel", "error", "-i", str(wav_path), "-c:a", "libvorbis", "-q:a", "5", str(ogg_path)],
        check=True,
    )
    subprocess.run(
        [ffmpeg_exe, "-y", "-hide_banner", "-loglevel", "error", "-i", str(wav_path), "-c:a", "libopus", "-b:a", "96k", str(opus_path)],
        check=True,
    )


def update_polyitch_manifest(names: list[str]) -> None:
    data = json.loads(POLYITCH_JSON.read_text(encoding="utf-8"))
    existing = {entry["src"]: entry for entry in data.get("files", [])}
    for name in names:
        src = f"live/assets/sfx/{name}.wav"
        entry = {
            "src": src,
            "ogg": f"live/assets/sfx/{name}.ogg",
            "opus": f"live/assets/sfx/{name}.opus",
        }
        if src not in existing:
            data["files"].append(entry)
            existing[src] = entry
    POLYITCH_JSON.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")


def main() -> None:
    SFX_DIR.mkdir(parents=True, exist_ok=True)
    ff = _ffmpeg_bin()
    built = []
    for name, gen_fn, target_lufs, ceiling_db in CUES:
        snd = gen_fn()
        raw_wav = SFX_DIR / f"_{name}_raw.wav"
        wav_p = SFX_DIR / f"{name}.wav"
        ogg_p = SFX_DIR / f"{name}.ogg"
        opus_p = SFX_DIR / f"{name}.opus"
        write_sound_wav(raw_wav, snd)
        photoreal.master(raw_wav, wav_p, lufs=target_lufs, sat=0.12, ceiling_db=ceiling_db)
        raw_wav.unlink(missing_ok=True)
        encode_twins(ff, wav_p, ogg_p, opus_p)
        assert ogg_p.stat().st_size > 200, f"Empty ogg for {name}"
        assert opus_p.stat().st_size > 200, f"Empty opus for {name}"
        built.append(name)
    update_polyitch_manifest(built)
    print(f"SFX-OK built={len(built)} mastered via polyasset v1.32.0 (.wav + .ogg + .opus) in {SFX_DIR}")


if __name__ == "__main__":
    main()
