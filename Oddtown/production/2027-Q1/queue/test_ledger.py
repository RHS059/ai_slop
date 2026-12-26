"""Run locally with python3 -B test_ledger.py."""
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory
import unittest

import ledger
import pack


class QueueTest(unittest.TestCase):
    def setUp(self):
        scratch = TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.root = Path(scratch.name)
        self.reports = self.root / "reports"
        shutil.copytree(ledger.HERE / "reports", self.reports)

    def write(self, report):
        (self.reports / (report["id"] + ".json")).write_text(json.dumps(report))

    def test_slots_and_overlays(self):
        rows = ledger.calendar()
        self.assertEqual(sum(r["mayor_applied"] for r in rows.values()), 11)
        self.assertIn("Mayor Gilt", rows["T35"]["brief"]["beats"])
        self.assertEqual(rows["T99"]["brief"]["workspace"], "2027-Q1/T99")
        self.assertTrue(rows["E77"]["brief"]["local"].endswith("-06:00"))
        self.assertTrue(rows["E79"]["brief"]["local"].endswith("-05:00"))
        self.assertEqual(rows["E09"]["suggest"]["sets"][0]["work"], "custom")
        self.assertEqual(rows["E16"]["suggest"]["actors"], ["Dr. Eggman", "Metal Sonic"])
        props = [r["suggest"]["prop"] for r in rows.values() if r["id"][0] == "E"]
        self.assertEqual(len(set(props)), 89)
        for k in ("T22", "T23", "T24", "E08"):
            rows[k]["status"] = "in_progress"
        self.assertEqual([r["id"] for r in ledger.next_batch(rows, 1)], ["T25", "E09", "T26", "T27"])
        rows["E09"]["status"] = "complete"
        self.assertEqual([r["id"] for r in ledger.next_batch(rows, 1)], ["T25", "T26", "T27"])

    def test_hold(self):
        self.write(dict(id="T22", status="narration_hold", retry=False, replacement=False))
        legacy = ledger.load(self.reports)["T22"]
        self.assertEqual(legacy["status"], "blocked")
        self.assertEqual(legacy["blockers"], ["narration"])
        self.write(dict(id="T22", status="narration_hold", retry=True, replacement=False))
        with self.assertRaises(ValueError):
            ledger.load(self.reports)
        self.write(dict(id="T22", status="in_progress"))
        with self.assertRaises(ValueError):
            ledger.load(self.reports)
        self.write(dict(id="T22", status="in_progress", voice_resolution="user_confirmed"))
        self.assertEqual(ledger.load(self.reports)["T22"]["status"], "in_progress")
        (self.reports / "T22.json").unlink()
        with self.assertRaises(ValueError):
            ledger.load(self.reports)

    def test_narration_blocks_alternate_and_cannot_be_relabeled(self):
        report = dict(id="T22", status="blocked", blockers=["narration"], retry=False, replacement=False)
        self.write(report)
        self.assertEqual(ledger.load(self.reports)["T22"]["status"], "blocked")
        for extra in ({"retry": True}, {"replacement": True}, {"voice_resolution": "user_confirmed"},
                      {"master": dict(file="T22-Caption.mp4", sha256="2"*64, fps=60, frames=2640, bytes=1)}):
            with self.subTest(extra=extra), self.assertRaises(ValueError):
                self.write({**report, **extra})
                ledger.load(self.reports)
        self.write(dict(id="T22", status="blocked", blockers=["render"]))
        with self.assertRaisesRegex(ValueError, "explicit user resolution"):
            ledger.load(self.reports)

    def test_any_blocker_excludes_entire_episode_with_or_without_master(self):
        master = dict(file="T26-Test.mp4", sha256="a"*64, bytes=100, fps=60, frames=2520)
        self.write(dict(id="T26", status="ready_for_review", master=master))
        self.write(dict(id="E09", status="in_progress"))
        before = ledger.summarize(ledger.load(self.reports))
        self.write(dict(id="E09", status="blocked", blockers=["visual_reference"]))
        for blockers in (["private_audio_backup", "captions"], ["private_audio_backup"]):
            self.write(dict(id="T26", status="blocked", blockers=blockers, master=master))
            rows = ledger.load(self.reports)
            self.assertEqual(rows["T26"]["master"], master)
            self.assertEqual(rows["T26"]["blockers"], blockers)
            self.assertFalse({"T26", "E09"} & {r["id"] for r in ledger.next_batch(rows, 89)})
            summary = ledger.summarize(rows, media_verified=1)
            self.assertEqual(summary["finished"], before["finished"] - 1)
            self.assertEqual(summary["ready_for_review"], before["ready_for_review"] - 1)
            self.assertEqual(summary["blocked"], before["blocked"] + 2)
            self.assertEqual(sum(summary[k] for k in ledger.STATES), summary["episodes"])
        self.write(dict(id="T26", status="ready_for_review", master=master))
        self.assertEqual(ledger.summarize(ledger.load(self.reports))["finished"], before["finished"])

    def test_rejects_inconsistent_reports(self):
        for value in (None, [], "audio", [None], ["", "render"], ["render", "render"], ["a/b"]):
            with self.subTest(value=value), self.assertRaises(ValueError):
                self.write(dict(id="T28", status="blocked", blockers=value))
                ledger.load(self.reports)
        for status in ("in_progress", "pending_review", "ready_for_review", "complete"):
            self.write(dict(id="T28", status=status, blockers=["sound"]))
            with self.subTest(status=status), self.assertRaisesRegex(ValueError, "require blocked"):
                ledger.load(self.reports)
        self.write(dict(id="T28", status="blocked", blockers=["caption"], master={}))
        with self.assertRaisesRegex(ValueError, "master fields"):
            ledger.load(self.reports)

    def test_next_skips_blocked_day_and_status_explains_it(self):
        # Use a fixture independent of whichever other jobs have since been claimed.
        for f in self.reports.glob("*.json"):
            f.unlink()
        self.write(dict(id="T22", status="blocked", blockers=["narration"], retry=False, replacement=False))
        for eid in ("E08", "T23", "T24"):
            self.write(dict(id=eid, status="blocked", blockers=["captions"]))
        cli = [sys.executable, "-B", str(ledger.HERE / "ledger.py"), "--reports", str(self.reports)]
        status = json.loads(subprocess.check_output(cli + ["status", "--json"]))
        self.assertEqual(status["summary"]["blocked"], 4)
        self.assertEqual(status["summary"]["finished"], 0)
        self.assertEqual(status["rows"][0]["blockers"], ["narration"])
        upcoming = json.loads(subprocess.check_output(cli + ["next", "--json"]))
        self.assertEqual([x["id"] for x in upcoming["rows"]], ["T25", "E09", "T26", "T27"])
        self.assertNotIn("T22", subprocess.check_output(cli + ["next"], text=True))

    def test_repeated_movie(self):
        master = json.loads((self.reports / "E08.json").read_text())["master"]
        master["file"] = "T25-Copy.mp4"
        self.write(dict(id="T25", status="complete", master=master))
        with self.assertRaisesRegex(ValueError, "reused"):
            ledger.load(self.reports)

    def test_media_roundtrip(self):
        movie, dest = self.root / "T25-Test.mp4", self.root / "media"
        movie.write_bytes(b"0" * 6_000_001)
        digest = hashlib.sha256(movie.read_bytes()).hexdigest()
        pack.package(movie, dest, digest)
        master = dict(file=movie.name, bytes=movie.stat().st_size, sha256=digest, fps=60, frames=2400)
        self.write(dict(id="T25", status="complete", master=master))
        rows = ledger.load(self.reports)
        ledger.verify_media(dest, rows)
        self.write(dict(id="T25", status="blocked", blockers=["backup"], master=master))
        blocked = ledger.load(self.reports)
        ledger.verify_media(dest, blocked)
        self.assertEqual(ledger.summarize(blocked)["finished"], ledger.summarize(rows)["finished"] - 1)
        movie.unlink()
        cmd = [sys.executable, str(dest / "restore.py")]
        subprocess.run(cmd, check=True, capture_output=True)
        self.assertEqual(hashlib.sha256(movie.read_bytes()).hexdigest(), digest)
        (dest / (movie.name + ".002")).write_bytes(b"1")
        with self.assertRaises(ValueError):
            ledger.verify_media(dest, rows)
        self.assertNotEqual(subprocess.run(cmd, capture_output=True).returncode, 0)
        self.assertEqual(hashlib.sha256(movie.read_bytes()).hexdigest(), digest)


if __name__ == "__main__":
    unittest.main()
