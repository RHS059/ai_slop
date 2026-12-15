"""Seed a private review run or stage a checked, additive update. Never writes to Git."""
import argparse
from collections import Counter
import csv
import json
import os
from pathlib import Path
import re
import subprocess
import shutil

import review_queue as queue

ROOT = Path(__file__).resolve().parents[4]
AREA = Path("research/in-this-town")
ACTIVE = {"claimed", "prepared"}
OPEN = {"unattempted", "in_progress"}


def require(ok, msg):
    if not ok:
        raise ValueError(msg)


def checkout(root, base=None):
    if base:
        require(re.fullmatch(r"[a-f0-9]{40}", base), "Supply the full GitHub commit SHA")
        require(not (root / ".git").exists(), "Omit --base for a Git checkout")
        require((root / AREA / "checksums.sha256").is_file(), "Fetch the checksum list from the same commit")
        return base
    def git(*args):
        return subprocess.check_output(["git", "-C", str(root), *args], text=True).strip()
    require(not git("status", "--porcelain", "--", str(AREA)), "Use a clean research checkout")
    return git("rev-parse", "HEAD")


def checksum_list(source):
    result = {}
    if (source / "checksums.sha256").is_file():
        for line in (source / "checksums.sha256").read_text().splitlines():
            sha, path = line.split("  ", 1)
            require(re.fullmatch(r"[a-f0-9]{64}", sha) and path not in result, "Bad checksum list")
            result[path] = sha
    return result


def inventory(root, partial=False):
    """Join by exact strings. Never round TikTok IDs or join on a title."""
    source = root / AREA
    sums, expected = checksum_list(source), {"queue.csv", "index.csv"}
    if sums or partial:
        for path in expected:
            require(sums.get(path) == queue.digest(source / path), "Stale or incomplete " + path)
    posts, entries, urls = {}, {}, set()
    for n, raw in enumerate(queue.inputrows(source / "queue.csv"), 1):
        r = queue.normalize(raw, n)
        k = r["id"]
        require(k not in posts and r["url"] not in urls, "Duplicate queue post " + k)
        require(queue.eligible(r["url"], r["platform"], r["platform_id"]), "Invalid URL " + k)
        canonical = r"https://www\.(youtube\.com/shorts/[A-Za-z0-9_-]{11}|tiktok\.com/@[\w.]+/video/[0-9]{19})"
        require(re.fullmatch(canonical, r["url"]), "Non-canonical URL " + k)
        posts[k] = r
        urls.add(r["url"])
    for r in queue.inputrows(source / "index.csv"):
        k = r["platform"] + "-" + r["video_id"]
        require(k not in entries and k in posts, "Unmatched index row " + k)
        require(r["video_url"] == posts[k]["url"], "URL changed " + k)
        require(r["review_status"] in OPEN | queue.TERMINAL, "Unrecognized status " + k)
        path = f"story-beats/{r['platform']}/{r['video_id']}.md"
        if r["review_status"] == "reviewed":
            expected.add(path)
            require(r["story_beats_path"] == path, "Wrong note path " + k)
            if not partial:
                require((source / path).is_file(), "Missing notes " + k)
                if sums:
                    require(sums.get(path) == queue.digest(source / path), "Note changed " + k)
            require(r["rating"] in {"Good", "Bad", "Not rated"}, "Invalid verdict " + k)
        else:
            require(not r["rating"] and not r["story_beats_path"], "Unfinished row rated " + k)
        entries[k] = r
    require(posts.keys() == entries.keys() and posts, "Index and queue disagree")
    if sums or partial:
        require(set(sums) == expected, "Incomplete checksum list")
    return posts, entries


def validate(d, j, receipts=None):
    """Check a sealed record against its media. Inspect the evidence separately."""
    v, m = queue.read(d / "review.json"), queue.read(d / "media.json")
    queue.verify(v, m)
    require(j["status"] == "reviewed" and not (d / "claim").exists(), "Unsealed " + d.name)
    require(j["id"] == v["id"] == d.name and j["url"] == m["source_url"], "Wrong source " + d.name)
    require(j["worker"] == v["reviewer"] and v["reviewed_at"] and j["reviewed_at"], "No reviewer")
    require(v["duration_seconds"] == m["duration_seconds"] and m["rights_basis"].strip(), "Bad receipt")
    require(v["source_sha256"] == m["source_sha256"], "Wrong source checksum")
    if receipts is not None:
        r = queue.read(receipts / (d.name + ".json"))
        require(r["id"] == d.name and r["verified"] is True and r["verified_at"] <= r["deleted_at"],
                "Incomplete cleanup receipt " + d.name)
        require(r["playback_sha256"] == m["playback_sha256"] and r["source_sha256"] == m["source_sha256"]
                and r["review_sha256"] == queue.digest(d / "review.json"), "Review changed " + d.name)
        require(not any(f.is_file() for sub in MEDIA for f in (d / sub).rglob("*")), "Media still present " + d.name)
        return v
    for src in (d / "download").glob("source.*"):
        require(queue.digest(src) == m["source_sha256"], "Source changed " + d.name)
    playback = (d / m["playback"]).resolve()
    require(playback.is_relative_to(d.resolve()) and queue.digest(playback) == m["playback_sha256"],
            "Playback changed " + d.name)
    return v


MEDIA = ("download", "evidence", "inspect")


def cleanup(work, key):
    """Verify then remove only the job's scratch media directories."""
    d = work / "jobs" / queue.valid_id(key)
    require(not d.is_symlink() and d.resolve().is_relative_to(work.resolve()), "Unsafe job directory")
    j = queue.read(d / "job.json")
    require(key == j["id"] and j["status"] in queue.TERMINAL and not (d / "claim").exists(),
            "Finish or block this job first")
    receipt = work / "deleted" / (key + ".json")
    if receipt.is_file() and queue.read(receipt).get("deleted_at"):
        return
    try:
        if receipt.is_file():
            r = queue.read(receipt)
        elif j["status"] == "reviewed":
            v = validate(d, j)
            r = dict(id=key, verified=True, verified_at=queue.now(), source_sha256=v["source_sha256"],
                     playback_sha256=v["playback_sha256"], review_sha256=queue.digest(d / "review.json"))
        else:
            r = dict(id=key, verified=False)
        queue.write(receipt, r)
    finally:
        for name in MEDIA:
            path = d / name
            if path.is_symlink():
                path.unlink()
            elif path.is_dir():
                shutil.rmtree(path)
    queue.write(receipt, dict(r, deleted_at=queue.now()))


def note(v, url):
    """Allow only original summaries and verified values into the Markdown draft."""
    def phrases(s):
        words = re.findall(r"\w+", s.casefold())
        return {tuple(words[i:i+9]) for i in range(len(words)-8)}
    spoken = phrases(" ".join(t["text"] for t in v["transcript"]))
    spoken |= phrases(" ".join(t["seen"] for t in v["visual"]))
    def clean(s):
        require(not re.search(r"[\x00-\x1f<>|\[\]\\/]|https?:|bearer\s+|(?:cookie|password|token)\s*[:=]|gh[pousr]_", s, re.I),
                "Check summary for private text or markup " + v["id"])
        require(not phrases(s) & spoken, "Paraphrase the passage for " + v["id"])
        return s.strip()
    lines = ["# " + clean(v["rule"]), "", f"[Original post]({url})", "",
             "**" + v["rating"] + "** · " + clean(v["rating_reason"]), "",
             "| Seconds | Beat | Story |", "| --- | --- | --- |"]
    for b in v["beats"]:
        lines.append(f"| {b['start']:.2f}–{b['end']:.2f} | {b['phase']} | {clean(b['summary'])} |")
    return "\n".join(lines + ["", "**Ending** · " + clean(v["payoff_type"]), ""])


def stage(root, work, out, base, posts, entries, retry, receipts=None):
    receipts = receipts or work / "deleted"
    fits = queue.read(work / "fit.json") if (work / "fit.json").is_file() else {}
    require(set(fits) <= entries.keys(), "Unknown format exclusion")
    sums = checksum_list(root / AREA)
    if not sums:
        sums = {r["story_beats_path"]: queue.digest(root / AREA / r["story_beats_path"])
                for r in entries.values() if r["story_beats_path"]}
        sums["queue.csv"] = queue.digest(root / AREA / "queue.csv")
    require(not out.exists(), "Choose a fresh private output directory")
    drafts, changes, hashes = {}, {}, {}
    for d in sorted((work / "jobs").iterdir()):
        j = queue.read(d / "job.json")
        k = j["id"]
        require(k == d.name and k in posts and j["url"] == posts[k]["url"], "Wrong private post " + k)
        row = entries[k]
        old, state = row["review_status"], j["status"]
        require(state in queue.TERMINAL | ACTIVE | {"queued"}, "Bad job state " + k)
        if state == "reviewed":
            v = validate(d, j, receipts)
            if old == "reviewed":
                require(v["rating"] == row["rating"] and str(v["duration_seconds"]) == row["duration_seconds"],
                        "Private result conflicts with published review " + k)
            fit = fits.get(k, row["format_fit"])
            require(fit in {"Core", "Off-format", "Duplicate", "Unconfirmed"}, "Bad format decision")
            source = v["source_sha256"]
            if fit == "Core" and source in hashes and hashes[source] != k:
                raise ValueError("Resolve duplicate footage " + hashes[source] + " and " + k)
            if fit == "Core":
                hashes[source] = k
        if old == "reviewed" or (old == "blocked" and k not in retry) or state == "queued":
            continue
        if state in ACTIVE and old == "blocked":
            continue
        if state in ACTIVE:
            state = "in_progress"
        if state == "reviewed":
            path = f"story-beats/{row['platform']}/{row['video_id']}.md"
            require(path not in sums and not (root / AREA / path).exists(), "Refusing to replace " + path)
            drafts[path] = note(v, row["video_url"])
            status = v["transcript_status"]
            row.update(format_fit=fit, duration_seconds=str(v["duration_seconds"]), rating=v["rating"],
                       story_beats_path=path, transcript_status="private" if status == "speech" else status)
        if state == "blocked":
            require(j["block_category"] and j["block_reason"] and j["blocked_at"], "No block receipt " + k)
        if old != state:
            row["review_status"] = changes[k] = state
    require(changes, "No new statuses")
    target = out / AREA
    target.mkdir(parents=True)
    for path, content in drafts.items():
        (target / path).parent.mkdir(parents=True, exist_ok=True)
        (target / path).write_text(content, encoding="utf-8")
    with (target / "index.csv").open("x", newline="", encoding="utf-8") as f:
        writer = csv.DictWriter(f, fieldnames=list(next(iter(entries.values()))), lineterminator="\n")
        writer.writeheader()
        writer.writerows(entries.values())
    for path in ["index.csv", *drafts]:
        sums[path] = queue.digest(target / path)
    (target / "checksums.sha256").write_text("".join(f"{sums[p]}  {p}\n" for p in sorted(sums)))
    files = {str(AREA / p): queue.digest(target / p) for p in ["index.csv", "checksums.sha256", *drafts]}
    manifest = {"expected_sha": base, "files_sha256": files, "changes": changes,
                "totals": Counter(r["review_status"] for r in entries.values())}
    queue.write(out / "manifest.json", manifest)
    return manifest


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("action", choices=["seed", "cleanup", "stage"])
    p.add_argument("--base", help="Full commit SHA of a verified connector snapshot without .git")
    p.add_argument("--work", type=Path, required=True)
    p.add_argument("--id", help="Completed or blocked job for immediate cleanup")
    p.add_argument("--receipts", type=Path, help="Verified private cleanup receipts for an existing run")
    p.add_argument("--out", type=Path)
    p.add_argument("--recover", action="store_true", help="Resume abandoned in-progress jobs")
    p.add_argument("--retry", action="append", default=[], help="Previously blocked ID with new access")
    a = p.parse_args()
    os.umask(0o077)
    for path in (a.work, a.out, a.receipts):
        if path:
            require(not path.resolve().is_relative_to(ROOT), "Keep private work and drafts outside Git")
    if a.action == "cleanup":
        cleanup(a.work, a.id)
        return
    base = checkout(ROOT, a.base)
    posts, entries = inventory(ROOT, bool(a.base))
    retry = set(a.retry)
    require(all(entries[k]["review_status"] == "blocked" for k in retry), "Only retry blocked posts")
    if a.action == "seed":
        require(not (a.work / "jobs").exists(), "Resume the existing private run directly")
        allowed = OPEN if a.recover else {"unattempted"}
        jobs = a.work / "jobs"
        jobs.mkdir(parents=True)
        for k, r in posts.items():
            if entries[k]["review_status"] in allowed or k in retry:
                queue.write(jobs / k / "job.json", dict(r, status="queued", created_at=queue.now()))
        print("Seeded", len(list(jobs.iterdir())), "jobs at", base)
    else:
        require(a.out is not None, "Supply --out for staging")
        result = stage(ROOT, a.work, a.out, base, posts, entries, retry, a.receipts)
        require(checkout(ROOT, a.base) == base, "Checkout changed. Discard drafts and rebuild")
        print(json.dumps(result["totals"], sort_keys=True))


if __name__ == "__main__":
    main()
