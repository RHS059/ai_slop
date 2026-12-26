# Oddtown theme

The original stereo lead keeps its recorded timing and tuning. Filtering softens its attack and a short room adds depth. A new pad and mono sub enter underneath. The first measure has no drums. The kick and snare fade up over the next three measures, reaching full level at 10.215 seconds. The mix uses no sleigh layer.

## Masters

| File | Duration | Use |
| --- | --- | --- |
| Oddtown-Theme-45s.wav | 45 s | Standalone audition with intro and ending fade |
| Oddtown-Theme-Loop.wav | 20.43 s | Repeat from start to end at full groove |
| music.wav | 49 s | Episode music with intro and no ending fade |

All three masters use stereo 48 kHz PCM at 16 bits. The loop spans eight bars and exactly 980,640 frames. Loop it at that sample count to prevent drift. For a finished short, trim music.wav to picture, duck under narration and fade at the ending.

## Session

The private source archive includes clean.wav, the supplied lead recording. Place that file beside score.py if using the code checkout. Its SHA-256 is c099c65074a143851bfc4988850cdfabbe7b363b3bb0639a11358d491f7a8fc3.

Use Python 3.12 with NumPy 2.3.5 and SciPy 1.17.0. Stem export also requires FFmpeg on PATH. Run the commands in the session directory. The scripts overwrite the named exports.

```sh
python score.py
python stems.py
```

For a custom standalone version between 41 and 49 seconds, pass the length to score.py, for example `python score.py 46.5`. For an unfaded episode bed in Python, use `master(mix(build(), 46.5, fade=False))`.

The two stems folders contain aligned stereo 24-bit FLAC files for Keys, Pad, Sub, Kick and Snare. Import one folder at a time with all tracks starting at zero. Keep stereo balance centered and faders at unity with normalization off. The Keys track carries the final rounding difference. Each set has been decoded and summed against its matching WAV sample by sample.
