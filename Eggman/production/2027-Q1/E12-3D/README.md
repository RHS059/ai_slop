# Surge Steals Your Blackout

E12 · Eggman · Oddtown · 41 seconds · 24 shots · 2,460 frames

Surge shows off the price of a light. Eggman follows the wall to a backup bike and pedals until he illuminates the terms of the rental. The jointed Surge model is in surge.mjs. The crank, bulbs, cash drawer and rental sign are in cellar.mjs.

## Rebuild

Use Linux with Node.js 24, npm, g++, Mesa EGL and GLES, Python 3.11 or newer with NumPy, SciPy and Pillow, DejaVu Sans Bold, FFmpeg with x264 and libass, and ffprobe. The bundled Three.js version is r188. The tested renderer uses Mesa llvmpipe. The scene renders at 540 × 960 and 60 fps. The master scales the pixel art with Lanczos to 1080 × 1920, uses BT.709 and burns captions at the output size.

From a fresh source folder run `bash build.sh` for the silent captioned picture in `work/picture.mp4`. To rebuild the master with private audio, run `bash build.sh /absolute/path/to/private-session` in a fresh copy. Audio checks run against the session manifest. The master goes into the parent directory. Set JOBS and LP_NUM_THREADS to tune rendering concurrency.

## Edit

The shot list is in shots.json. Edit scene.mjs for acting, camera moves and timing. The camera, staging and two-bone controllers are in camera.mjs and cast.mjs. The kit.mjs and look.mjs files control materials, light and geometry. The frame pass and render code are in passes.mjs and render.mjs. Edit captions.py and narration.tsv together for new titles or timing.

The packed rigs are included in data. The optional prepare.py script can repack them from a production week archive. The vendor directory includes Three.js and its license.

## Check

Run `python3 verify.py /path/to/master.mp4` for format, audio and frame checks. Run `python3 inspect_cut.py /path/to/master.mp4` for caption and motion checks. After installing dependencies and building the native bridge, use `bash reference.sh` and then `python3 boundaries.py /path/to/master.mp4` to check frame joins. The proof directory contains the review sheet and measured results.
