#!/usr/bin/env python3
"""
Procedural 48 kHz Wingcat Option, Array Formation, Secret-Codicil & Breed-Discharge SFX Builder (v5.22)
Powered by `polyasset v1.33.0` (`D:\\DPS Polyasset UE5 Tool\\polyasset\\shmup.py` + `photoreal.py`):
  - Synthesizes 11 distinct 48 kHz sound effects for 'O' Option pickups, '[C]' formation shifts,
    hidden easter-egg codicil discoveries, and all 8 feline breed weapon discharges.
  - Masters each cue through `polyasset.photoreal.master` (BS.1770 LUFS + gentle saturation +
    4x-oversampled 5 ms look-ahead true-peak limiter + TPDF dither).
  - Encodes `.wav` + `.ogg` + `.opus` in `live/assets/sfx/` and updates `polyitch-audio.json`.
"""
import json
from pathlib import Path
import shutil
import subprocess
import sys
import wave

ROOT = Path(__file__).resolve().parent.parent
SFX_DIR = ROOT / "live" / "assets" / "sfx"
POLYITCH_JSON = ROOT / "polyitch-audio.json"
POLYASSET_ROOT = Path(r"D:\DPS Polyasset UE5 Tool")
TOOLCHAIN_FFMPEG = Path(r"D:\toolchains\ffmpeg\bin\ffmpeg.exe")

if POLYASSET_ROOT.is_dir() and str(POLYASSET_ROOT) not in sys.path:
    sys.path.insert(0, str(POLYASSET_ROOT))

from polyasset import photoreal, shmup  # noqa: E402

CUES = [
    ("sfx_opt_pickup",    lambda: shmup.kind_optpickup(1),    -15.5, -1.5),
    ("sfx_opt_form",      lambda: shmup.kind_optform(2),      -16.5, -1.5),
    ("sfx_opt_codicil",   lambda: shmup.kind_codicilchime(3), -15.0, -1.2),
    ("sfx_opt_boomerang", lambda: shmup.kind_boomerclaw(0),   -19.2, -2.0),
    ("sfx_opt_confetti",  lambda: shmup.kind_confettipop(1),  -19.2, -2.0),
    ("sfx_opt_ricochet",  lambda: shmup.kind_billiardping(2), -19.2, -2.0),
    ("sfx_opt_buzzsaw",   lambda: shmup.kind_buzzbiscuit(3),  -19.0, -2.0),
    ("sfx_opt_steplaser", lambda: shmup.kind_steplaser(4),    -19.2, -2.0),
    ("sfx_opt_staticpuff",lambda: shmup.kind_staticpuff(5),   -19.2, -2.0),
    ("sfx_opt_pounce",    lambda: shmup.kind_pouncefang(6),   -19.0, -2.0),
    ("sfx_opt_purr",      lambda: shmup.kind_purrhalo(7),     -19.0, -2.0),
]


def _ffmpeg_bin() -> str:
    if TOOLCHAIN_FFMPEG.is_file():
        return str(TOOLCHAIN_FFMPEG)
    found = shutil.which("ffmpeg")
    if not found:
        raise RuntimeError("ffmpeg not found in D:\\toolchains or PATH")
    return found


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
        photoreal.master(raw_wav, wav_p, lufs=target_lufs, sat=0.10, ceiling_db=ceiling_db)
        raw_wav.unlink(missing_ok=True)
        encode_twins(ff, wav_p, ogg_p, opus_p)
        assert ogg_p.stat().st_size > 200, f"Empty ogg for {name}"
        assert opus_p.stat().st_size > 200, f"Empty opus for {name}"
        built.append(name)
    update_polyitch_manifest(built)
    print(f"OPTIONS-SFX-OK built={len(built)} mastered via polyasset v1.33.0 (.wav + .ogg + .opus) in {SFX_DIR}")


if __name__ == "__main__":
    main()
