# E03 · You Trick Knuckles Into Helping You Steal the Master Emerald

[![Thirty-two frames from the finished episode](proof/shot-proof.jpg)](proof/shot-proof.jpg)

The film runs 45 seconds at 60 fps. The Oddtown Shorts Studio renderer drew 2,700 frames with Three.js r180 at 540 × 960. FFmpeg scaled the picture to 1080 × 1920 with Lanczos, burned in 36 captions at that size and added 48 kHz stereo audio.

## Watch the revised export

Download this folder including all eight [video parts](media/). Run the following command inside `studio-film`. It verifies the parts, joins them without re-encoding and checks the complete file against the [export report](proof/verify.json). It preserves any existing file.

```sh
python3 restore.py
```

Open `E03-Knuckles-and-the-Master-Emerald.mp4`. The file has 86,068,163 bytes. To check the entire GitHub release, run `sha256sum -c SHA256SUMS`.

## Edit the shots

[The timeline](full/timeline.json) gives the inclusive first frame and exclusive end frame of each shot group. [film.py](full/director/film.py) reads the Blender meshes and opening motion curves. [action.py](full/director/action.py) stages the remaining action, including the ship, dancing pilots, winch reversal and ticket handoff.

| Group | Seconds | Action |
| --- | --- | --- |
| 01–03 | 0–10 | Paint the crack, tighten both straps and throw the winch lever |
| 04–06 | 10–16 | Lift the Emerald, drop the shrine into the gorge and cut back to Eggman |
| 07 | 16–22 | Crane down from the high shrine to the Egg Carrier |
| 08–09 | 22–28 | Sound the evacuation alarm and reveal the party in the hangar |
| 10 | 28–30.60 | Bank the Egg Mobile and pull the jammed winch twice |
| 14 | 30.60–31.85 | Cut back to the party in the hangar |
| 15 | 31.85–34 | Force the winch into reverse and dive toward the shrine |
| 11–12 | 34–40 | Seat the Emerald and stop the rock just above the bridge |
| 13 | 40–45 | Hand over the ticket and reveal the reserved sign |

## Adjust the highlights

The [lighting shader](full/engine/shader.mjs) sets `specularScale` to `0.60`. This reduces the previous linear specular contribution by 40% before tone mapping. The [environment passes](full/engine/passes.mjs) apply the same factor to metallic reflections, rim highlights and sun glints. Diffuse lighting, emission and exposure remain unchanged.

[Compare four matched frames](proof/highlights.jpg). Each pair shows the original and revised lighting from left to right. The cameras and geometry match within each pair.

## Rebuild from source

Use a Linux checkout with the [episode folder](../README.md) and [stills](../stills/README.md) intact. The separate source ZIP can also be unpacked into that episode folder. The corresponding GitHub tree is [E03-3D](https://github.com/RHS059/ai_slop/tree/main/Eggman/production/week-2026-12-28/E03-3D). If using another checkout, set `EPISODE` to its absolute E03-3D directory.

The build uses Blender 4.3.2, Node.js 24 with npm, Mesa EGL and GLES, g++ with OpenMP, Python 3 with NumPy, FFmpeg with libx264 and libass, ffprobe, DejaVu Sans and Bash. The [Town-Source subset](town/Town-Source/) contains the EGL bridge source, dependency lock and exact Three.js modules with their [license](town/Town-Source/key/studio/vendor/three-license.txt).

```sh
bash prepare.sh
bash full/director/export 1 2 3 4 5 6 7 8 9 10 14 15 11 12 13
LP_NUM_THREADS=3 node full/engine/run.mjs full/shot02 360 check
```

The preparation script restores the winch and five set files, links their paths, builds the renderer bridge and generates the cloud environment. Blender evaluates geometry and motion without drawing the movie. The preview command renders the first, middle and last frames of group 02. Each group has a geometry buffer and frame-by-frame camera, visibility and transform data. Change `check` to a comma-separated list of local frame numbers for a closer look.

## Rebuild the soundtrack and picture

Place the three [released FLAC stems](full/audio/) in `full/audio` if using the source-only ZIP. The voice stem is mono. The effects and music stems are stereo. All three run from frame zero at 48 kHz with levels already set. The sum script reproduces the PCM mix from the three stems. The [ASS file](full/audio/captions.ass) controls the on-screen layout. The [SRT file](full/audio/captions.srt) supplies plain timed text.

```sh
python3 full/audio/sum.py
bash full/engine/draw.sh 1 2 3 4 5 6 7 8 9 10 14 15 11 12
bash full/engine/split.sh
python3 full/engine/finish.py
```

The split script renders the last 300 frames in three 100-frame jobs. Use `bash full/engine/draw.sh 13` for a single job on smaller systems. The final check decodes all frames and compares audio against the mix. Rebuilds write to `full/` and preserve the restored master in the folder above. Driver, shader and encoder changes can alter the output bytes. Use the eight distributed parts for the exact master.

[Render evidence](proof/verify.json) includes each group’s renderer, frame count, triangle count, moving batches and render timings, along with image contrast, sampled duplicate frames, audio correlation and file hashes.
