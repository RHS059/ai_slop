# Someone Knocked on Your Submarine

E09 · Eggman · Oddtown · 45 seconds · 22 shots · 2,700 frames

Knuckles wants postage. Eggman refuses until seawater hits his favorite rug. The replacement gasket in the parcel is the one he returned to save on shipping.

The camera moves through floating bubbles toward the parcel, cuts to the hatch in profile and follows the service tube exchange. The marked gasket seats over the leaking service plug. The last two shots show the wet rug and Knuckles keeping his fee.

## Rebuild

Use a fresh directory on Linux with Node.js 24, npm, g++, Mesa EGL and GLES, Python 3.11 or newer with NumPy, SciPy and Pillow, FFmpeg and ffprobe with x264 and libass, and DejaVu Sans Bold. On the test host the renderer uses Mesa llvmpipe. Install missing npm packages from the lock file through the build script.

From this source directory run `bash build.sh` to produce a silent captioned preview at `work/picture.mp4`. The script also saves a direct-render frame from each shot and all segment boundaries. To change the default of three concurrent renderers use `JOBS=2 bash build.sh`. Each renderer defaults to two Mesa workers. Set `LP_NUM_THREADS` to adjust this.

For a master, use `bash build.sh /absolute/path/to/private-session` from a fresh source copy. This checks a separately approved private mix using the supplied session's sound.py. The MP4 appears one directory above the source. The standalone source archive contains no sound recordings. A silent build is a draft.

## Edit

| Module | Role |
| --- | --- |
| scene.mjs | Shot times, poses, camera, contact marks, tube exchange and final repair |
| cabin.mjs | Cabin, depth dial, hatch, leak fitting, coin tube and rug |
| water.mjs | Bathyscaphe, coral shelf, swimming fish and translucent bubbles |
| cargo.mjs | Opening parcel, postage label, fare and rubber seal |
| spray.mjs | Stream, airborne droplets, impact ripples and growing puddle |
| cast.mjs and data | Articulated character meshes, elbows and hand targets |
| kit.mjs and look.mjs | Batched geometry, lighting, surface response and animated caustics |
| passes.mjs and render.mjs | E03-style postprocessing, depth and frame capture |
| narration.tsv and captions.py | Spoken copy, timings, word emphasis and subtitle exports |
| shots.json | Cut list regenerated from scene.mjs by reference.sh |

The standing rigs use the existing Eggman production meshes with the E08 renderer's skeletal controls, adapted for the cabin. To repack the same rigs from an authorized copy of the production week, run `python3 prepare.py --week /path/to/week.zip`. The existing two packed rigs are sufficient for a clean build. No external geometry or shots are loaded. Three.js and its license are in vendor.

## Picture and checks

Frames originate at 540 × 960 with a 0.60 specular multiplier. Fifteen 180-frame segments preserve the original 60 fps cadence. The finish pass scales to 1080 × 1920 with Lanczos, converts to BT.709 and burns the captions at output resolution. No interpolated or repeated source frames are required. The sidecar SRT is in sentence case.

The proof folder includes the finished shot sheet, technical measurements, checks at every segment join, and a per-shot report. Recheck a restored master with `python3 verify.py /path/to/master.mp4` and `python3 inspect_cut.py /path/to/master.mp4`. To check the segment endpoints against clean frames, first run `bash reference.sh` after installing dependencies and building the native bridge. Then use `python3 boundaries.py /path/to/master.mp4`.
