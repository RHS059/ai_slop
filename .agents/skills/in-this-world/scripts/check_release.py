#!/usr/bin/env python3
"""Check In This World copy and optional local media. Never edit or publish."""

import argparse
import hashlib
import json
import math
import re
import subprocess
import sys
from fractions import Fraction
from pathlib import Path


def require(condition, message):
    if not condition:
        raise ValueError(message)


def check_copy(title, description):
    for label, value in (("Title", title), ("Description", description)):
        if value is None:
            continue
        require(value == value.strip() and len(value.splitlines()) == 1,
                f"{label} must be one trimmed line")
        require(not re.search(r"\b(ai|github|chatgpt|shorts studio|google flow|"
                              r"rig(?:ged)? by|voiced by|narrated by|credits|"
                              r"produced by|animated by|music by|rendered in|"
                              r"aiassisted|aigenerated)\b|https?://", value, re.I),
                f"Remove production notes, credits or links from the {label.lower()}")
    if title is not None:
        require(1 <= len(title.split()) <= 4 and re.search(r"\w", title) and "#" not in title,
            "Title must contain 1–4 words without hashtags")
    if description is None:
        return
    match = re.fullmatch(r"([^.!?#]+[.!?])((?: #[a-z][a-z0-9_]*)+) #inthisworld", description)
    require(match, "Use one sentence ending in . ! or ? then lowercase hashtags ending in #inthisworld")
    body, tags = match[1], match[2].split()
    require(1 <= len(body.split()) <= 14 and re.search(r"\w", body),
            "Description sentence must contain 1–14 words")
    require("#inthisworld" not in tags and set(tags) - {"#fyp", "#shorts", "#viral", "#foryou"},
            "Add a topic hashtag before the single final #inthisworld")


def inspect(path, video):
    require(path.is_file() and path.stat().st_size, f"Missing or empty file: {path}")
    cmd = ["ffprobe", "-v", "error", "-protocol_whitelist", "file", "-show_entries",
           "stream=codec_type,codec_name,width,height,avg_frame_rate:format=duration,format_name",
           "-of", "json", str(path.absolute())]
    result = subprocess.run(cmd, capture_output=True, text=True, timeout=30)
    require(result.returncode == 0, f"ffprobe could not read {path.name}: {result.stderr.strip()}")
    info = json.loads(result.stdout)
    streams = info.get("streams", [])
    stream = next((s for s in streams if s.get("codec_type") == "video"), None)
    require(stream, f"No image or video stream in {path.name}")
    w, h = stream.get("width", 0), stream.get("height", 0)
    data = {"file": path.name, "width": w, "height": h}
    if video:
        fmt = info.get("format", {})
        require("mp4" in fmt.get("format_name", "").split(","), "Expected an MP4 container")
        audio = [s.get("codec_name") for s in streams if s.get("codec_type") == "audio"]
        require(audio, "Video must contain audio")
        require((w, h) == (1080, 1920), f"Expected 1080×1920 video, got {w}×{h}")
        duration = float(fmt.get("duration", 0))
        require(math.isfinite(duration) and duration > 0, "Missing or invalid duration")
        try:
            fps = float(Fraction(stream.get("avg_frame_rate", "0/1")))
        except (ValueError, ZeroDivisionError):
            raise ValueError("Invalid video frame rate") from None
        data.update(audio=audio, duration_seconds=duration, fps=fps)
    else:
        codec = "png" if path.suffix.lower() == ".png" else "mjpeg"
        require(stream.get("codec_name") == codec and len(streams) == 1,
                "Cover must be a JPEG or PNG matching its extension")
        require(h >= 640 and math.isclose(w / h, 9 / 16, rel_tol=0.02),
                f"Expected a near-9:16 cover at least 640 px tall, got {w}×{h}")
    digest = hashlib.sha256()
    with path.open("rb") as src:
        for chunk in iter(lambda: src.read(1024 * 1024), b""):
            digest.update(chunk)
    data["sha256"] = digest.hexdigest()
    return data


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--title", help="Check a new or revised title")
    parser.add_argument("--description", help="Check new description text")
    parser.add_argument("--video", type=Path)
    parser.add_argument("--cover", type=Path)
    parser.add_argument("--fps", type=float, default=60, help="Expected frame rate (default 60)")
    a = parser.parse_args()
    require(any(v is not None for v in (a.title,a.description,a.video,a.cover)),
            "Supply new copy or a video and cover pair")
    check_copy(a.title, a.description)
    require(math.isfinite(a.fps) and a.fps > 0, "Expected a positive frame rate")
    require(bool(a.video) == bool(a.cover), "Supply --video and --cover together")
    report = {"copy": "passed" if a.title or a.description else "not requested"}
    if a.video:
        require(a.video.suffix.lower() == ".mp4" and a.cover.suffix.lower() in (".jpg", ".jpeg", ".png"),
                "Supply an MP4 and a JPG or PNG cover")
        require(a.video.stem == a.cover.stem, "Video and cover must have matching filename stems")
        report["video"] = inspect(a.video, True)
        fps = report["video"]["fps"]
        require(math.isclose(fps, a.fps, rel_tol=0.002), f"Expected {a.fps:g} fps, got {fps:g}")
        report["cover"] = inspect(a.cover, False)
    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    try:
        main()
    except (OSError, ValueError, subprocess.TimeoutExpired) as error:
        sys.exit(f"Release check failed: {error}")
