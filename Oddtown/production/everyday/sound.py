"""Preflight private Sound originals, route actual samples and check final muxes."""
import argparse
import hashlib
import json
import math
from pathlib import Path
import re
import subprocess as sp
import tempfile

import numpy as np


RATE = 48000
R8 = "C-original + R8"
ROUTES = {"sfx": "generate_audio", "ambience": "generate_audio",
          "music": "generate_audio", "speech": "extend_audio"}


def sha(path):
    with path.open("rb") as f:
        return hashlib.file_digest(f, "sha256").hexdigest()


def checked(path, expected):
    if not path.is_file() or not path.stat().st_size or sha(path) != expected:
        raise ValueError(f"Missing, empty or changed input: {path.name}")


def samples(cue, name, default=0):
    seconds = cue.get(name, default)
    if type(seconds) not in (int, float) or not math.isfinite(seconds) or seconds < 0:
        raise ValueError(f"Invalid {name} in Sound cue")
    return round(seconds * RATE)


def decode(path, channels):
    raw = sp.check_output(["ffmpeg", "-nostdin", "-v", "error", "-xerror",
                           "-f", "wav", "-i", path, "-map", "0:a:0",
                           "-ar", str(RATE), "-ac", str(channels), "-f", "f64le", "-"])
    return np.frombuffer(raw, "<f8").reshape(-1, channels)


def load(tag, src):
    manifest = src / "sound.json"
    if not manifest.is_file():
        raise ValueError(f"{tag}: Sound required. See SOUND.md for sound.json and originals.")
    data = json.loads(manifest.read_text())
    if not re.fullmatch(r"[TE][0-9]{2,}", tag) or data.get("id") != tag:
        raise ValueError("Wrong Sound episode")
    cues = data.get("cues")
    if data.get("provider") != "Sound" or not isinstance(cues, list) or not cues:
        raise ValueError("Every new Short needs at least one completed Sound cue")
    if tag.startswith("E") and data.get("voice") != R8:
        raise ValueError("Keep the approved C-original + R8 voice for Eggman")
    checked(src / "Voice.flac", data.get("voice_sha256"))
    checked(src / "Effects.flac", data.get("effects_sha256"))
    for cue in cues:
        role = cue.get("role")
        if role not in ROUTES or cue.get("tool") != ROUTES[role]:
            raise ValueError("Wrong Sound tool or role")
        name = cue.get("wav", "")
        if not name.endswith(".wav") or Path(name).name != name:
            raise ValueError("Use the original Sound WAV beside sound.json")
        wav = src / name
        checked(wav, cue.get("sha256"))
        checked(wav.with_suffix(".dat"), cue.get("state_sha256"))
    return data


def apply(tag, src, data, voice, effects, bed, custom):
    """Route clips before narration ducking, limiting and mastering."""
    if tag.startswith("E") and not np.any(voice):
        raise ValueError("Missing Eggman performance")
    v, fx = voice.copy(), effects.copy()
    score = [c for c in data["cues"] if c["role"] == "music"]
    if custom:
        checked(custom, data.get("music_sha256"))
    if score and (not custom or score[0]["sha256"] != sha(custom)):
        raise ValueError("A new score needs its matching --music Sound WAV")
    music = np.zeros_like(fx) if score else bed.copy()
    if len(music) < len(v):
        raise ValueError("Supply a longer score or the approved seamless loop.")
    for cue in data["cues"]:
        bus = {"speech": v, "sfx": fx, "ambience": fx, "music": music}[cue["role"]]
        at, start = samples(cue, "at"), samples(cue, "trim")
        gain = cue.get("gain_db", 0)
        if type(gain) not in (float, int) or not -96 <= gain <= 36:
            raise ValueError("Invalid Sound gain")
        clip = decode(src / cue["wav"], bus.shape[1])
        n = samples(cue, "duration") if "duration" in cue else len(clip) - start
        if n <= 0 or at + n > len(v) or start + n > len(clip):
            raise ValueError("Sound cue outside clip or picture. Trim it explicitly.")
        region = clip[start:start+n] * 10 ** (gain / 20)
        if not np.isfinite(region).all() or np.max(np.abs(region)) < 1 / 32768:
            raise ValueError("Silent or invalid Sound cue")
        bus[at:at+n] += region
    delta = (v - voice) + (fx - effects) + (music[:len(v)] - (0 if score else bed[:len(v)]))
    if not np.isfinite(delta).all() or np.max(np.abs(delta)) < 1 / 32768:
        raise ValueError("No net Sound signal")
    return v, fx, music


def receipt(src, data):
    # Keep local paths, voice IDs, jobs and continuation state private.
    return {"provider": "Sound", "manifest_sha256": sha(src / "sound.json"),
            "cues": [{k: c[k] for k in ("role", "tool", "sha256", "at", "trim",
                                         "duration", "gain_db") if k in c}
                     for c in data["cues"]]}


def duration(path, stream):
    raw = sp.check_output(["ffprobe", "-v", "error", "-select_streams", stream,
                           "-show_entries", "stream=duration", "-of", "csv=p=0", path])
    return float(raw)


def mux(tag, src, mixdir, picture, output):
    """Combine a captioned picture with exactly the mix that passed preflight."""
    data = load(tag, src)
    report = json.loads((mixdir / "audio-ready.json").read_text())
    if report.get("id") != tag or report.get("sound") != receipt(src, data):
        raise ValueError("Wrong episode or changed Sound manifest. Remix first.")
    wav = mixdir / "mix.wav"
    checked(wav, report["sha256"])
    seconds = report["audio_samples"] / RATE
    if abs(duration(picture, "v:0") - seconds) > 1 / 60:
        raise ValueError("Picture and mix differ by more than one frame")
    if output.exists():
        raise FileExistsError(output)
    with tempfile.TemporaryDirectory(dir=output.parent) as folder:
        tmp = Path(folder) / "master.mp4"
        sp.run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", picture,
                "-i", wav, "-map", "0:v:0", "-map", "1:a:0", "-c:v", "copy",
                "-c:a", "aac", "-b:a", "256k", "-movflags", "+faststart", tmp], check=True)
        if abs(duration(tmp, "a:0") - seconds) > .025 or abs(duration(tmp, "v:0") - seconds) > 1 / 60:
            raise ValueError("Check mux timing")
        tmp.replace(output)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=mux.__doc__)
    parser.add_argument("tag")
    for field in ("source", "mixdir", "picture", "output"):
        parser.add_argument(field, type=Path)
    args = parser.parse_args()
    mux(args.tag, args.source, args.mixdir, args.picture, args.output)
