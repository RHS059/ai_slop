# Oddtown • Winter production week

The editable master contains 21 portrait stories for December 28, 2026 through January 3, 2027. Each story uses its own 60 fps timeline. The project includes body and face tracks, camera cuts, props, sets, wardrobe textures, captions, and the procedural recipes used to build the scene files.

## Open in Shorts Studio

From this directory run the following command.

```sh
python3 -m http.server 8173 --bind 127.0.0.1
```

Open [the story index](http://127.0.0.1:8173/) in a WebGL 2 browser. Pick any episode to open the local workbench. The project menu switches between all 21 stories. Each source timeline stays unchanged when you save a draft to the device. Use the JSON export control to move an edit between machines. Keep a copy of the original project before replacing it.

The browser uses the included Three.js runtime and licensed fonts. The portable copy has no embedded account, publishing, or upload configuration. All narration recordings, soundtracks and finished video files are excluded. The editable text includes story beats and captions.

## Files to edit

| Path | Contents |
| --- | --- |
| `week/T01/project.json` through `week/T21/project.json` | Editable timelines with frames, lights, cameras, characters, attachments and facial animation |
| `week/Txx/beats.json` | Narration text and staging cues in seconds |
| `week/Txx/captions.json` | Caption timing in frames |
| `week/Txx/captions.ass` | Burn-in text, punctuation, per-cue placement and emphasis |
| `week/one.mjs`, `week/T02.mjs` through `week/T21.mjs` | Scene authoring recipes |
| `week/core.mjs`, `week/kit.mjs`, `week/shapes.mjs` | Reusable pose, camera, timing and shape utilities |
| `key/studio/models/week/` | Finished episode props in glTF binary format |
| `key/studio/models/` | R6 cast, hair, winter wardrobe, town sets and vault |
| `key/studio/` | Browser workbench, texture editor, native action library and lighting passes |
| `engine/` | Headless Three.js runner, cached set pass and local EGL bridge |
| `week/render/jobs.py` | Picture render, mux and full-decode verification |
| `winter/stills/` | Two locally rendered prop textures for the newspaper and parade banner |

## Rebuild and check

Use Node.js 24, Python 3.11 or newer, and GNU/Linux for the optional headless runner. The render path needs a C++17 compiler, Mesa EGL and GLES, FFmpeg with libx264 and libass, ffprobe, DejaVu Sans and the npm and Python dependencies listed here. The bundled browser editor works independently of the Linux runner.

```sh
python3 verify.py
npm install
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
sh engine/build.sh
FAST=1 LP_NUM_THREADS=3 python render.py T01 --frames 0
python render.py T01 T02
```

The first render command writes a diagnostic JPEG beneath `week/T01/render/frames/`. To sample every shot midpoint, use `--frames mid`. The second command produces two silent H.264 picture masters beneath the corresponding episode render directories. Static set color and depth are cached for each shot. Animated actors, props, and moving stage elements are drawn at every timeline frame. The layout assumes static cameras within each cut, which the render command checks. Use the browser renderer if adding continuous camera moves.

For a finished release with your own approved mix, place an exact-duration, 48 kHz WAV under `week/T01/mix.wav` and run `python render.py T01 --mux`. The burn-in pass scales the native 540 × 960 images to 1080 × 1920 and applies the ASS captions at the delivery resolution. It writes a 60 fps MP4, a contact sheet covering every cut, and a QA record. The checker decodes every frame and compares the encoded audio with the supplied mix. Review the sheet and listen to the complete mix before release.

To regenerate a recipe, work in a duplicate folder. Running `node week/one.mjs` or `node week/T02.mjs` overwrites that story’s timeline and generated assets. Run the scripts from the project root in numerical order for a complete rebuild. Shared props may be borrowed by later episodes. Keep the shipped JSON as the record of final manual edits and use a diff before adopting a rebuild. All baked props required for playback are already included.

## Credits

See `key/studio/ASSET-CREDITS.txt` for the Town of Robloxia scene credit, modifications and R6 source attribution. See `key/studio/vendor/` for Three.js, MP4 muxer and Inter licenses and `week/fonts/OFL.txt` for Barlow Condensed. Existing third-party licenses continue to apply.


## Optional sound editing

The local tools in `week/_sound/` contain the timing, caption placement, effect cue and mix processing logic. They require compatible local source stems, SciPy, Pillow and the separate audio sources named in the scripts. The portable playback copy is silent. To use a new mix with the renderer, supply the finished WAV directly. To preview it in the editor, give the timeline an `audioSource` of `./../../week/T01/mix.wav` with the appropriate title number. Rebuilding captions may replace manually adjusted placements, including the meter close-ups in T02.

The distribution check inspects 21 timelines covering 339 shots, 56,940 frames and 758 caption groups. It resolves 229 glTF files, including the hair attachments. Run it before editing. The file checksums intentionally change when you modify the project.
