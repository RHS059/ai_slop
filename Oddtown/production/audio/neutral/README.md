# Oddtown theme without drums

The original stereo lead keeps its recorded timing and tuning. Filtering softens its attack and a short room adds depth. The pad and mono sub keep their existing dynamics. The default arrangement omits kick, snare and sleigh bells.

## Masters

| File | Duration | Use |
| --- | --- | --- |
| Oddtown-Theme-Drumless-45s.wav | 45 s | Standalone audition with intro and ending fade |
| Oddtown-Theme-Drumless-Loop.wav | 20.43 s | Repeat from start to end without an intro or fade |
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

The two stems folders contain aligned stereo 24-bit FLAC files for Keys, Pad and Sub. Import one folder at a time with all tracks starting at zero. Keep stereo balance centered and faders at unity with normalization off. The Keys track carries the final rounding difference. Each set has been decoded and summed against its matching WAV sample by sample.
