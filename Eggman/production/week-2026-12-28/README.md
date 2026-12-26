# Eggman · December 28, 2026 – January 3, 2027

Seven vertical animated shorts. Each project uses 2,700 frames at 60 fps. The default export is a 45-second 1080 × 1920 H.264 file with burned-in captions. The source package excludes reference artwork, recordings and finished videos. A local render creates a silent audio track when no mix is present.

## Updated E03 scene

The [solid 3D edition of You Trick Knuckles Into Helping You Steal the Master Emerald](E03-3D/README.md) includes a neutral Blender rig, the full ten-second opening in three animated Blender files and the complete 45-second Python timeline. The original seven versions are preserved below.

## Start with a character

Open a file from `editor/` in Blender 4.3.2. The eight files are self-contained neutral models with packed textures. Use Material Preview, keep the view slightly above the model, and rotate an object in Object Mode to pose its joint. The origin of each object is its pivot. The head follows the neck and the fingers follow the palm. The thin layers can disappear at a perfectly level view.

| Blender file | Objects including pivots | Textured horizontal layers |
| --- | ---: | ---: |
| eggman.blend | 36 | 1,259 |
| sonic.blend | 68 | 1,383 |
| metal.blend | 67 | 1,167 |
| shadow.blend | 84 | 1,577 |
| knuckles.blend | 71 | 2,017 |
| tails.blend | 75 | 1,530 |
| sage.blend | 51 | 919 |
| props.blend | 99 | 3,683 |

The cast uses a shared world scale with the feet at zero. Knuckles stands 205 units tall and Tails stands 189. The Blender files are separate editing copies. The episode renderer reads the original stack artwork and the motion in Python. Edits to a Blender copy stay in that file.

## Build and preview

Use Linux, Python 3.11 or 3.12, a C++17 compiler, the DejaVu Sans family including Condensed and Mono, and FFmpeg with libass, libx264, AAC and ffprobe. From this folder, run

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python build.py
python week/_egg/run.py E01 qa
```

Run `python check.py` after building to inspect three poses in every narration beat of all seven stories. Use `python check.py E02 E04` for a shorter pass. The build checks each strip archive, unpacks missing PNGs, compiles the renderer and creates the caches in each model's `review/` directory. It preserves edited PNGs. Use `python build.py --check` to unpack without compiling or `python build.py --only tails` to rebuild a single model. The optional `--restore` replaces local PNG edits with the originals from the archives.

## Choose a scene

| ID | Story | Script |
| --- | --- | --- |
| E01 | Sonic Gives Your Trap One Star | [e01.py](week/_egg/e01.py) |
| E02 | Metal Sonic Refuses to Win | [e02.py](week/_egg/e02.py) |
| E03 | Knuckles Helps You Steal the Emerald | [e03.py](week/_egg/e03.py) |
| E04 | Shadow Stops New Year’s Eve | [e04.py](week/_egg/e04.py) |
| E05 | Your Robots Quit on January 1st | [e05.py](week/_egg/e05.py) |
| E06 | Tails Found a Loose Screw | [e06.py](week/_egg/e06.py) |
| E07 | Sage Won’t Delete Your Worst Defeat | [e07.py](week/_egg/e07.py) |

The `qa` command writes `week/_egg/E01-qa.jpg`. Supply times in seconds to inspect specific poses. Run the command without times to render the whole episode. This overwrites the previous preview or export for the same episode.

```sh
python week/_egg/run.py E03 0.5 8 17.5 28 36 44
python week/_egg/run.py E03
```

The episode folder, such as `week/E03/`, contains `beats.json` for timed narration and action cues, plus `captions.json` and the burn-in subtitle source `captions.ass`. To use your own recording, put a 45-second stereo 48 kHz file called `mix.wav` there. The MP4 appears in the same folder. The frame sample sheet and encoding report appear in its `render/` subfolder. For different dialogue, update the timing and ASS subtitles together.

## Change the art or motion

- Edit each episode's `movie()` function in `week/_egg/eXX.py` and its shared tools in `film.py`. Time is in seconds. Use `actor(..., extra={...})` to key individual joint rotations in degrees. A positive X coordinate is screen right at the front view, forward is negative Y and Z is up.
- Each `layers/model.json` lists the parent, pivot, strip, dimensions and origin. The PNGs in `strips.zip` contain RGBA slices from the bottom up, left to right. Knuckles and Tails use a one-third cell pitch for their eyelids, sclerae and pupils. Read the per-node `cell` field when importing. Keep each part's pixel dimensions and alpha mask registration when repainting. The CPU renderer builds a depth-tested exterior cache from the source slices.
- To regenerate an editable Blender copy, run `python editor.py knuckles` or `python editor.py all`. This rewrites the corresponding files in `editor/`. The exporter crops each occupied slice, adds a transparent gutter, then maps it to one quad. Separate parts use a small height offset to reduce flicker at the joints.
- The original construction scripts are `castpair.py` for Knuckles and Tails, `casthedge.py` for Sonic, Metal Sonic, Sage and Shadow, `model/sculpt.py` for Eggman, and `props/build.py` for props. For example, after the initial build, `python week/_egg/castpair.py tails` regenerates that character's strip files. Make a backup before regenerating artwork.
- `model/rebuild.sh` and `props/make.sh` are optional standalone examples retained with the older CPU and Blender tools. They produce separate demonstration projects. Their local readmes describe those optional outputs.

## Structure and verification

All eight editor files were reopened in Blender 4.3.2. They contain 551 objects including pivots, 13,535 horizontal textured quads and packed atlases. A clean build reproduced every character and prop cache byte for byte. The scene scripts, episode sheets, stack artwork and renderer source rebuild the pictures locally. The editable Blender copies and the rendered episodes use different geometry representations, so lighting and edges may vary.
