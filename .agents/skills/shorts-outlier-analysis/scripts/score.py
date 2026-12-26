#!/usr/bin/env python3
"""Score the first 30 Shorts per channel, including each Short in its own baseline."""

import argparse
import csv
from pathlib import Path
import re
from urllib.parse import parse_qs, urlsplit

LIMIT = 30
REQUIRED = ("channel", "title", "views", "url")
METRICS = ("median_views", "ratio", "winner_2x", "breakout_5x", "n", "partial_sample")


def url_key(raw):
    """Collapse common YouTube aliases while allowing links to source listings."""
    url = urlsplit(raw)
    host = (url.hostname or "").removeprefix("www.")
    path = url.path.rstrip("/")
    video = ""
    if host == "youtu.be":
        video = path.lstrip("/")
    elif host in {"youtube.com", "m.youtube.com"}:
        if path == "/watch":
            video = parse_qs(url.query).get("v", [""])[0]
        elif path.startswith("/shorts/"):
            video = path.split("/")[2]
    return ("video", video) if video else ("url", url.netloc.lower(), path, url.query)


def read_input(path):
    seen, channels = {}, {}
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream, strict=True)
        fields = [name.strip() for name in reader.fieldnames or []]
        if len(fields) != len(set(fields)) or "" in fields:
            raise ValueError("CSV headers must be unique and nonempty")
        missing = [name for name in REQUIRED if name not in fields]
        if missing:
            raise ValueError("Missing required columns: " + ", ".join(missing))
        reader.fieldnames = fields
        for row in reader:
            line = reader.line_num
            if None in row:
                raise ValueError(f"Line {line}: too many fields. Quote comma-separated counts.")
            for key in REQUIRED:
                row[key] = (row[key] or "").strip()
                if not row[key]:
                    raise ValueError(f"Line {line}: empty {key}")
            if not re.fullmatch(r"[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+", row["views"]):
                raise ValueError(f"Line {line}: expected nonnegative integer views, got {row['views']!r}")
            row["views"] = int(row["views"].replace(",", ""))
            key = url_key(row["url"])
            if key in seen:
                raise ValueError(f"Line {line}: duplicate URL (first seen on line {seen[key]})")
            seen[key] = line
            group = channels.setdefault(row["channel"], [])
            if len(group) < LIMIT:
                group.append(row)
    if not channels:
        raise ValueError("CSV contains no Shorts")
    return [f for f in fields if f not in METRICS] + list(METRICS), channels


def score(channel, rows):
    counts = sorted(row["views"] for row in rows)
    n = len(counts)
    # Twice the median keeps even samples and inclusive thresholds exact.
    twice = counts[(n - 1) // 2] + counts[n // 2]
    if not twice:
        raise ValueError(f"{channel}: zero median, cannot compute ratios")
    median = twice // 2 if twice % 2 == 0 else twice / 2
    for row in rows:
        views = row["views"]
        row.update(median_views=median, ratio=2 * views / twice,
                   winner_2x=int(views >= twice), breakout_5x=int(2 * views >= 5 * twice),
                   n=n, partial_sample=int(n < LIMIT))
    total = sum(counts)
    return (f"{channel}  n={n}{' (PARTIAL)' if n < LIMIT else ''}  median_views={median}  "
            f"winner_2x={sum(r['winner_2x'] for r in rows)}  "
            f"breakout_5x={sum(r['breakout_5x'] for r in rows)}  "
            f"top_1_share={counts[-1]/total:.2%}  top_3_share={sum(counts[-3:])/total:.2%}")


def main():
    parser = argparse.ArgumentParser(description=__doc__,
        epilog="Supply channel,title,views,url and optional columns. Filter to Shorts first, newest first within each channel.")
    parser.add_argument("input", type=Path, metavar="INPUT.csv")
    parser.add_argument("output", type=Path, metavar="OUTPUT.csv")
    args = parser.parse_args()
    try:
        if args.output.exists() and args.input.samefile(args.output):
            raise ValueError("Use separate input and output paths")
        fields, channels = read_input(args.input)
        summaries = [score(name, rows) for name, rows in channels.items()]
        with args.output.open("w", encoding="utf-8", newline="") as stream:
            writer = csv.DictWriter(stream, fieldnames=fields)
            writer.writeheader()
            for rows in channels.values():
                writer.writerows(rows)
        print(*summaries, sep="\n")
    except (ValueError, OSError, csv.Error, OverflowError) as exc:
        parser.error(str(exc))


if __name__ == "__main__":
    main()
