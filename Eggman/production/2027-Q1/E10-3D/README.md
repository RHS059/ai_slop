# Sage Puts You on Hold

E10 · Eggman · Oddtown · 45 seconds · 24 shots · 2,700 frames

Eggman overrides his line and hears himself reading Sage the only chapter of a bedtime story he ever recorded. He pulls up a chair and starts the next chapter. Sage switches off every other line on the ship.

## Build

Use Linux with Node.js 24, npm, g++, Mesa EGL and GLES, Python 3.11 or newer with NumPy, SciPy and Pillow, FFmpeg with x264 and libass, ffprobe and DejaVu Sans Bold. The tested software renderer is Mesa llvmpipe.

From a fresh source folder run `bash build.sh` for a silent captioned draft in `work/picture.mp4`. For a master, run `bash build.sh /absolute/path/to/private-session` from a fresh copy. The master appears one level above the source. That build checks the supplied private mix before encoding audio. No recordings are included here.

The default render starts three processes, each with two Mesa workers. Set JOBS and LP_NUM_THREADS to adjust concurrency. The fifteen 180-frame segments originate at 540 × 960 and 60 frames per second. The finish pass scales with Lanczos to 1080 × 1920, converts to BT.709 and burns captions at output resolution.

## Edit

| Module | Contents |
| --- | --- |
| scene.mjs | Cameras, blocking, poses, handset movement, button contacts and relay timings |
| booth.mjs | Glass partition, phone banks, star field and rolling chair |
| console.mjs | Switches, reels, telephone, headset and the hinged storybook |
| kit.mjs and look.mjs | Geometry, surface shading and lighting |
| cast.mjs and data | Articulated meshes, skeletal controls and arm targets |
| passes.mjs and render.mjs | Three.js rendering, depth shading and frame capture |
| captions.py and narration.tsv | Caption timing, emphasis and sentence-case subtitle exports |
| shots.json | Shot starts and descriptions exported from the scene |

The existing production rigs are packed locally. A rebuild needs no external character files. To repack them from an authorized production week use `python3 prepare.py --week /path/to/week.zip`. The included Three.js modules and license are in vendor.

## Check

The proof folder contains a shot sheet and measurements from the master. From this directory use `python3 verify.py /path/to/master.mp4` to check format, audio and cadence. Use `python3 inspect_cut.py /path/to/master.mp4` for captions and shot boundaries. After installing the dependencies and building the native bridge, run `bash reference.sh` followed by `python3 boundaries.py /path/to/master.mp4` to compare the two ends of every segment with direct renders.
