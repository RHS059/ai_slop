"""Inspect Q1, validate master records and list the next unclaimed slots."""
import argparse
from collections import Counter
from datetime import date, timedelta
import hashlib
import json
from pathlib import Path
import re

HERE = Path(__file__).resolve().parent
QUEUE_SHA = "c3903b65909411a67d19fc5e45804fa56c2c06fcd18754d8e79b46821d1665ea"
STATES = ("planned", "in_progress", "blocked", "pending_review", "ready_for_review", "complete")
FINISHED = ("ready_for_review", "complete")
STORY = ("title", "hook", "beats", "payoff", "camera", "sound", "closing")
SLOTS = ("09:00", "12:00", "14:00", "19:00")


def require(ok, reason):
    if not ok:
        raise ValueError(reason)


def calendar():
    raw = (HERE / "queue.jsonl").read_text(encoding="utf-8")
    seen, rows = {}, {}
    for i, line in enumerate(raw.splitlines()):
        row = json.loads(line)
        b = {**row["brief"], **row.get("mayor", {})}
        eid = b["id"]
        day, slot = divmod(i, 4)
        d = (date(2027, 1, 2) + timedelta(days=day)).isoformat()
        expected = (f"E{day+8:02}" if slot == 1 else f"T{day*3+(22,0,23,24)[slot]}")
        offset = "-06:00" if d < "2027-03-14" else "-05:00"
        require((eid, b["date"], b["time"], b["local"]) ==
                (expected, d, SLOTS[slot], f"{d}T{SLOTS[slot]}:00{offset}"), f"Wrong slot for {eid}")
        for field in STORY:
            key = (field, " ".join(b[field].casefold().split()))
            require(key[1] and key not in seen, f"{eid} empty or repeated {field} from {seen.get(key)}")
            seen[key] = eid
        rows[eid] = {"id": eid, "status": "planned", "brief": b, "mayor_applied": "mayor" in row,
                     "suggest": row["suggest"]}
    require(len(rows) == 356, "Expected 356 distinct slots")
    require(hashlib.sha256(raw.encode()).hexdigest() == QUEUE_SHA,
            "Queue changed. Compare regenerated output with the reviewed calendar and Gilt overlays.")
    return rows


def unique_fields(pairs):
    require(len(dict(pairs)) == len(pairs), "Duplicate report field")
    return dict(pairs)


def load(reports):
    rows = calendar()
    require(reports.is_dir(), "Report directory unavailable")
    used = set()
    for path in sorted(reports.glob("*.json")):
        r = json.loads(path.read_text(encoding="utf-8"), object_pairs_hook=unique_fields)
        eid, state = r["id"], r["status"]
        require(eid in rows and eid == path.stem, f"{path.name} unknown ID or name mismatch")
        # Older narration-only holds must also block the entire episode.
        if state == "narration_hold":
            require("blockers" not in r, f"{eid} use blocked for multiple blockers")
            r["status"] = state = "blocked"
            r["blockers"] = ["narration"]
        require(state in STATES[1:], f"{eid} unsupported report state")
        keys = {"id", "status"}
        blockers = r.get("blockers", [])
        if state == "blocked":
            keys.add("blockers")
            require(isinstance(blockers, list) and blockers and
                    all(isinstance(b, str) and re.fullmatch("[a-z][a-z0-9_]{0,63}", b) for b in blockers)
                    and len(set(blockers)) == len(blockers), f"{eid} specify distinct blocked components")
            # pack.py requires a matching T22 master. Keep all T22 alternates private.
            require(eid != "T22" or "master" not in r, "T22 blocked. Keep alternate media private.")
        else:
            require("blockers" not in r, f"{eid} unresolved blockers require blocked status")
        if eid == "T22" and "narration" not in blockers:
            keys.add("voice_resolution")
            require(r.get("voice_resolution") == "user_confirmed", "T22 needs explicit user resolution")
        if "narration" in blockers:
            keys.update(("retry", "replacement"))
            require(r.get("retry") is False and r.get("replacement") is False, f"{eid} preserve voice hold")
        if state in FINISHED or (state == "blocked" and "master" in r):
            keys.add("master")
            master = r["master"]
            require(set(master) == {"file", "sha256", "bytes", "fps", "frames"}, f"{eid} master fields")
            require(re.fullmatch(eid + r"-[A-Za-z0-9_-]+\.mp4", master["file"]), f"{eid} unsafe filename")
            digest = master["sha256"]
            require(re.fullmatch("[a-f0-9]{64}", digest) and digest not in used, f"{eid} bad or reused SHA-256")
            used.add(digest)
            require(all(type(master[k]) is int and master[k] > 0 for k in ("bytes", "fps", "frames"))
                    and master["fps"] == 60, f"{eid} expected positive counts and 60 fps")
        require(set(r) == keys, f"{eid} unexpected report fields")
        rows[eid].update(r)
    require(rows["T22"]["status"] != "planned", "T22 hold report missing. No retry or replacement.")
    return rows


def verify_media(folder, rows):
    info = json.loads((folder / "manifest.json").read_text(), object_pairs_hook=unique_fields)
    filename = info["file"]
    master = rows[filename.split("-")[0]]["master"]
    require(all(master[k] == info[k] for k in ("file", "sha256", "bytes")), "Report and media disagree")
    digest, size = hashlib.sha256(), 0
    for n, part in enumerate(info["parts"], 1):
        name = f"{filename}.{n:03d}"
        require(part["name"] == name, "Missing or reordered media pieces")
        block = (folder / name).read_bytes()
        require(len(block) == part["bytes"] and hashlib.sha256(block).hexdigest() == part["sha256"],
                f"Bad part {name}")
        digest.update(block)
        size += len(block)
    require(size == master["bytes"] and digest.hexdigest() == master["sha256"], "Combined MP4 differs")


def next_batch(rows, days):
    planned = [x for x in rows.values() if x["status"] == "planned"]
    dates = list(dict.fromkeys(x["brief"]["date"] for x in planned))[:days]
    return [x for x in planned if x["brief"]["date"] in dates]


def summarize(rows, media_verified=0):
    count = Counter(row["status"] for row in rows.values())
    return {"episodes": len(rows), "mayor_overlays": sum(x["mayor_applied"] for x in rows.values()),
            "media_verified": media_verified, **{s: count[s] for s in STATES},
            "finished": sum(count[s] for s in FINISHED)}


def main():
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("action", choices=("check", "status", "next", "show"))
    cli.add_argument("id", nargs="?")
    cli.add_argument("--reports", type=Path, default=HERE / "reports")
    cli.add_argument("--media", type=Path, action="append", default=[], help="Verify a split master directory")
    cli.add_argument("--days", type=int, default=1)
    cli.add_argument("--json", action="store_true")
    args = cli.parse_args()
    try:
        rows = load(args.reports)
        for folder in args.media:
            verify_media(folder, rows)
        require(args.days > 0, "Use a positive day count")
        if args.action == "show":
            require(args.id in rows, "Provide an episode ID such as T35")
            print(json.dumps(rows[args.id], ensure_ascii=False, indent=2))
            return
        require(args.id is None, "Only show accepts an ID")
        summary = summarize(rows, len(args.media))
        selection = (next_batch(rows, args.days) if args.action == "next"
                     else [r for r in rows.values() if r["status"] != "planned"] if args.action == "status" else [])
        if args.json:
            print(json.dumps(dict(summary=summary, rows=selection), ensure_ascii=False, indent=2))
            return
        print("  ".join(f"{key}={value}" for key, value in summary.items()))
        for row in selection:
            b = row["brief"]
            reason = f"  [{', '.join(row['blockers'])}]" if row["status"] == "blocked" else ""
            print(f"{b['date']} {b['time']}  {row['id']:4}  {row['status']:17}  {b['title']}{reason}")
        if args.action != "next" and "narration" in rows["T22"].get("blockers", []):
            print("T22 is blocked by narration. No retry or replacement.")
    except (KeyError, ValueError, TypeError, AttributeError, OSError) as exc:
        cli.error(str(exc))


if __name__ == "__main__":
    main()
