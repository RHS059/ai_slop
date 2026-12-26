# E08 · Sonic Needs You to Slow Down

[![Key moments from the finished film](zones/E08/proof/shot-proof.jpg)](zones/E08/proof/shot-proof.jpg)

Sonic holds up a damaged biplane with one hand and asks Eggman to slow down. The Egg Mobile catches the exposed left axle. Tails has a surprise waiting in the flight log.

The film runs for 42 seconds. The renderer draws 2,520 frames with Three.js r180 at 540 × 960. FFmpeg scales them to 1080 × 1920 with Lanczos, burns in 36 captions and muxes the verified private stereo mix at 48 kHz.

## Edit the film

| Seconds | Action | What to change |
| --- | --- | --- |
| 0–7.40 | Approach, signal and sea skim | Shots 0–2, camera and vehicle bank |
| 7.40–12.54 | The low camera reveals the empty axle | Shots 3–4 and the left strut |
| 12.54–19.98 | Underwing run and reverse angle over the water | Shots 5–7 and the foot cycle |
| 19.98–27.65 | Throttle, speed match and axle catch | Shots 8–10 and the cradle |
| 27.65–32.04 | Release and touchdown | Shots 11–12 and the suspension |
| 32.04–42 | The logbook, the pilot and the assignment | Shots 13–16 and the stamp |

- [scene.mjs](zones/E08/scene.mjs) sets the cut times, lens paths, touchdown and handoff. The camera follows the plane. The runway travels past the camera. The reverse view compresses the visible runway to make the approaching water legible.
- [airframe.mjs](zones/E08/airframe.mjs) builds the Tornado and logbook from separate parts. The blue fuselage, gold trim, engine, red tips, twin-tail emblems and wheel spats follow the supplied aircraft turnaround.
- [cast.mjs](zones/E08/cast.mjs) loads the original voxel meshes. Its inverse kinematics keep the glove on the underside of the wing while the legs cycle. The pilot in the Egg Mobile uses E03's existing motion.
- [runway.mjs](zones/runway.mjs) supplies the coastal set. [vfx.mjs](zones/vfx.mjs) adapts the particle batch and contact flashes from Zord Studio to the film's Z-up space.
- [narration.tsv](zones/E08/narration.tsv) holds the timed script. [captions.srt](zones/E08/captions.srt) and [captions.ass](zones/E08/captions.ass) can be edited directly or regenerated with [captions.py](zones/E08/captions.py).

## Rebuild

Use Linux, Node 24, npm, Mesa EGL and GLES, g++, Bash, Python 3.11+, Pillow, NumPy, SciPy, DejaVu Sans, FFmpeg with libass and libx264, and ffprobe. The exact Three.js files, [license](studio-film/town/Town-Source/key/studio/vendor/three-license.txt), EGL bridge source, canvas lockfile and cast geometry are included.

From this folder run the following for 12 direct reference renders and the contact tests.

```sh
bash build.sh
```

For the full picture run this command from a fresh extraction. A prior render resumes completed segments in the work directory. Use a fresh work directory after changing any geometry or animation.

```sh
JOBS=4 LP_NUM_THREADS=2 bash build.sh render
```

The captioned picture appears at `zones/E08/work/picture.mp4`. For the complete master, provide the extracted private E08 audio session directory as an absolute path in `PRIVATE_AUDIO` when running the render. The audio session stays separate from this source archive. Its mixer checks the source manifest, approved voice, score, effects and mix before muxing.

The included cast buffers are ready to render. To rebuild them from the earlier projects, run the following from this folder with the existing editable week ZIP and exported E03 flight shot.

```sh
python3 zones/E08/prepare.py --week /path/to/editable-week.zip --shot /path/to/studio-film/full/shot06
```

## Check the master

[Contact measurements](zones/E08/proof/contacts.json) cover the supporting glove, left axle seat and right wheel. [Segment comparisons](zones/E08/proof/segments.json) compare each encoded section with an independent Three.js render. [Boundary checks](zones/E08/proof/joins.json) cover both ends of all 12 parts. The [master report](zones/E08/proof/verify.json) records the full decode, frame count, contrast, audio correlation, loudness and checksum.

To rerun boundary checks from `zones/E08`, render the first and last frame of each part, then compare the finished MP4 with those source frames.

```sh
node render.mjs "$(python3 -c 'print(",".join(str(i+d) for i in range(0,2520,210) for d in [0,209]))')"
python3 boundaries.py E08-Sonic-Needs-You-to-Slow-Down.mp4
```

