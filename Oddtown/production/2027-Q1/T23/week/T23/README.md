# T23 • I Ordered a Little Rain

A 41-second Oddtown short. Joe spills his rain at the library and Priya opens an atlas to catch it. The geography shelf, painted ceramic cup, ocean, coast, sailboats and storm are generated for this cut. Priya uses the student character from the new cast. The cloud, globe and Minnow ferry come from the new location pack. The 18 shots run at 60 fps.

## Rebuild

Merge this episode into a built everyday studio with Node 24, the resident and location extensions, and the approved studio dependencies. The accompanying camera project opens in the workbench. A source build can recreate it from the studio root.

```sh
node week/people.mjs
node week/townsets.mjs
node week/T23/scene.mjs
sh engine/build.sh
bash week/T23/picture.sh picture23.mp4
```

The last command uses the studio’s 540 × 960 Three.js capture, then applies the grade, scales to 1080 × 1920 and burns in the captions. Use an unused output filename. The picture is silent until the final mix is added.

## Sound

Use the current production SOUND.md, the private T23 audio session and the approved drumless bed. The session contains the checked cue sheet, original narration continuation and pickup, and four story effects. Use the private folder in place of SESSION.

```sh
python3 neutral.py T23 SESSION SESSION/remix
python3 sound.py T23 SESSION SESSION/remix picture23.mp4 T23.mp4
```

The Sound mixer reads the timed speech and effects from the private session. Keep audio, the private session manifest and all continuation data out of Git. Listen to the exported master through the final question. Retain the baseline studio, map and cast credits.
