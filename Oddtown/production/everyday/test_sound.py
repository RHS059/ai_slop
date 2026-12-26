"""Offline format and routing tests. Local tone fixtures have no provider provenance."""
import contextlib
import io
import json
from pathlib import Path
import subprocess as sp
import tempfile
import unittest
from unittest.mock import patch

import numpy as np

import neutral
import sound


def fixture(path, channels, seconds, hz):
    sp.run(["ffmpeg", "-nostdin", "-v", "error", "-y", "-f", "lavfi", "-i",
            f"sine=frequency={hz}:sample_rate=48000:duration={seconds}",
            "-ac", str(channels), path], check=True)


class TestSound(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.p = p = Path(tmp.name)
        fixture(p/"Voice.flac", 1, 2, 420)
        fixture(p/"Effects.flac", 2, 2, 0)
        fixture(p/"clip.wav", 1, .2, 1200)
        (p/"clip.dat").write_bytes(b"test fixture only")
        self.cue = dict(role="sfx", tool="generate_audio", at=.1, wav="clip.wav",
                        sha256=sound.sha(p/"clip.wav"), state_sha256=sound.sha(p/"clip.dat"))
        self.data = dict(id="T123", provider="Sound", cues=[self.cue],
                         voice_sha256=sound.sha(p/"Voice.flac"),
                         effects_sha256=sound.sha(p/"Effects.flac"))

    def save(self):
        (self.p/"sound.json").write_text(json.dumps(self.data))

    def test_missing_inputs_block_both_series_before_mix(self):
        for tag in ["T123", "E08"]:
            with self.assertRaisesRegex(ValueError, "Sound required"):
                neutral.produce(tag, self.p, self.p/"out")
        self.assertFalse((self.p/"out").exists())

    def test_wrong_provenance(self):
        for update in [dict(id="T124"), dict(provider="local"), dict(cues=[]),
                       dict(cues=[dict(self.cue, role="speech")]),
                       dict(cues=[dict(self.cue, sha256="changed")]),
                       dict(voice_sha256="changed")]:
            with self.subTest(update=update), patch.dict(self.data, update):
                self.save()
                with self.assertRaises(ValueError):
                    sound.load("T123", self.p)
        self.save()
        (self.p/"clip.dat").unlink()
        with self.assertRaisesRegex(ValueError, "clip.dat"):
            sound.load("T123", self.p)

    def test_preserve_voice(self):
        self.data.update(id="E08", voice="replacement")
        self.save()
        with self.assertRaisesRegex(ValueError, "R8"):
            sound.load("E08", self.p)

    def test_route_and_trim(self):
        zero = np.zeros((48000, 2))
        args = ("T123", self.p, self.data, zero[:, :1], zero, zero, None)
        for role in ["sfx", "speech", "ambience"]:
            self.cue.update(role=role, tool=sound.ROUTES[role], duration=.05, trim=.1)
            self.save()
            sound.load("T123", self.p)
            v, fx, _ = sound.apply(*args)
            bus = v if role == "speech" else fx
            self.assertTrue(bus[4800:7200].any())
            self.assertFalse(bus[:4800].any() or bus[7200:].any())
        self.cue.update(at=.98)
        with self.assertRaisesRegex(ValueError, "outside"):
            sound.apply(*args)
        self.cue.update(at=0)
        fixture(self.p/"clip.wav", 1, .2, 0)
        with self.assertRaisesRegex(ValueError, "Silent"):
            sound.apply(*args)

    def test_music(self):
        zero = np.zeros((48000, 2))
        self.cue.update(role="music")
        self.data["music_sha256"] = self.cue["sha256"]
        _, _, bed = sound.apply("T123", self.p, self.data, zero[:, :1], zero,
                                None, self.p/"clip.wav")
        self.assertFalse(bed[:4800].any())
        self.assertTrue(bed[4800:].any())

    def test_mix_mux_and_changes(self):
        p = self.p
        fixture(p/"score.wav", 2, 2, 200)
        fixture(p/"caper.wav", 2, 2, 230)
        def preset(name):
            return dict(source=name, sha256=sound.sha(p/name))
        cfg = dict(**preset("score.wav"), eggman=preset("caper.wav"))
        picture = p/"picture.mp4"
        sp.run(["ffmpeg", "-nostdin", "-v", "error", "-f", "lavfi", "-i",
                "color=s=90x160:r=60:d=2", "-c:v", "libx264", picture], check=True)
        for tag in ["E08", "T123"]:
            self.data.update(id=tag, voice=sound.R8 if tag=="E08" else "approved")
            self.save()
            out = p/tag
            with patch.object(neutral, "ROOT", p), patch.object(neutral, "CFG", cfg), \
                    contextlib.redirect_stdout(io.StringIO()):
                neutral.produce(tag, p, out)
            report = json.loads((out/"audio-ready.json").read_text())
            self.assertEqual(report["music_sha256"], (cfg["eggman"] if tag=="E08" else cfg)["sha256"])
            self.assertEqual(report["sound"]["cues"][0]["sha256"], self.cue["sha256"])
            self.assertNotIn("state_sha256", json.dumps(report))
            sound.mux(tag, p, out, picture, out/"master.mp4")
            with patch.dict(self.cue, at=.2):
                self.save()
                with self.assertRaisesRegex(ValueError, "manifest"):
                    sound.mux(tag, p, out, picture, out/"bad.mp4")
            self.save()
            (out/"mix.wav").write_bytes(b"changed")
            with self.assertRaisesRegex(ValueError, "mix.wav"):
                sound.mux(tag, p, out, picture, out/"bad.mp4")
