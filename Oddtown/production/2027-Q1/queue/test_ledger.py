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
