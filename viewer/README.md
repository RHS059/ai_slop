# Shorts Studio

Preview and export portrait animation in Three.js. A JSON edit names the sets, GLBs, camera moves, performance keys, captions and optional soundtrack. No Blender render or screen recording is involved.

## Run the demo

Use Node 20+, npm and a browser with WebGL 2. For MP4 export, put FFmpeg with libx264 and AAC, and ffprobe, on PATH. From the repository root:

```sh
cd viewer
npm ci
npm test
npm start
```

Open **http://127.0.0.1:4173**. Keep the terminal open. The demo loads [the shared character](../characters/bald-base/model.glb) and [a four-second edit](examples/demo/timeline.json). It has no soundtrack. If FFmpeg is not installed, you can still preview.

- Press Space to play or pause. Use ← / → to step one frame. Click a shot or scrub the timeline.
- **CC** controls both preview and burned-in captions. The speaker only mutes the preview.
- Choose a resolution and click **Export MP4**. Keep the tab open. The button becomes **Cancel** during export.

The preview follows the audio clock, or elapsed time for silent edits. On a slow GPU it can skip preview frames. Export evaluates every frame in order, sends each completed PNG to the loopback encoder, and verifies H.264 video, resolution, frame count, duration and optional AAC before download. Short audio is padded; long audio is trimmed to picture. Only the film canvas is exported.

## Load another edit or automate a render

Stop the server before switching projects. From `viewer/`:

```sh
npm start -- ../projects/example/timeline.json
npm run render -- --project ../projects/example/timeline.json --width 720 --out film.mp4
npm run render -- --width 360 --start 42 --end 54 --out cut.mp4
```

The CLI launches installed Chrome with Playwright Core. For another Chromium executable, pass `--browser "/path/to/chrome"` or set `CHROME_BIN`. Omit `--project` to use the included demo. The range uses absolute, zero-based frame numbers and excludes `--end`. To speed up a review, use `--draft` to omit dynamic shadows. Use `--mute` to export without audio. `--screenshot studio.png` also saves the player UI at the first requested frame. Output widths include 360, 540, 720 and 1080. Height is always 16/9 of width.

Use trusted, self-contained GLBs. Keep assets under the edit's directory or use the repository's `characters/` for shared GLBs. Put audio under the edit's directory. File paths are relative to the JSON file. This is a local tool, not a public hosting service. No source videos, third-party soundtracks, private edits or encoded output belong in this folder.

## Lighting and contact shadows

The studio uses a warm cyclorama; the benchmark uses warm interior key lights with cooler edge light. Stage IDs `home`, `atrium`, and `doorway` select distinct light setups; other stage assets use the warm interior setup. A shot keeps a stable shadow camera while its view camera moves. Put a named `floor` mesh in a GLB set for contact shadows to follow its surface near the stage origin.

The private benchmark's cast revision uses connected sculpted surfaces for the main forms. It uses the existing performance keys; the model and GLB source pack stays private.

## Timeline contract

See [the working edit](examples/demo/timeline.json). All times are integer frames. Shots cover `[0,frames)` once, without gaps. An end frame is the next shot's first frame. Camera positions are metres, +Y up, +Z toward a front camera, +X screen right. FOV is vertical degrees. Rotations are radians.

| Field | Meaning |
| --- | --- |
| `title`, `fps`, `frames` | Project name, integer frame rate, total frame count. |
| `assets` | ID → relative GLB path. The current and next shots load on demand. Requests for the same path share a promise. Each subject gets a separate rig. |
| `audio` | Optional relative path to a mixed WAV, MP3, M4A or OGG file. |
| `captions` | Non-overlapping `{start,end,text}` cues. `captionY` is normalized from the top, default 0.559. |
| `shots[]` | `{title,start,end,stage,camera,subjects}`. Omit the stage asset ID for the studio backdrop. |
| `camera` | `eye`, `target` and `fov`. Optional `endEye`, `endTarget`, `endFov` interpolate through the last visible frame. |
| `subjects[]` | Unique per-shot `id`, `asset` ID, optional `position`, `yaw`, `rotation`, uniform `scale`, `bones` and `keys`. `contact: false` disables the floor contact shadow. `pose: "prop"` opts out unless the asset is a recognized floor-standing prop. Pose and action labels do not generate motion. |
| `clip` | Optional embedded GLB animation name on a subject. `offset` is seconds, `speed` a multiplier, `loop` defaults to true. Explicit bone keys override the corresponding animated nodes. |

Each key has an absolute `frame` and any subset of subject channels. Values interpolate independently from the subject's starting values. Mouth switches are stepped. For example:

```json
{"frame":24, "position":[0,0,0.25], "yaw":0.1, "bones":{"head":[0.1,0,0]}, "mouth":3, "look":[0.3,0], "blink":0}
```

- `bones` maps original GLB node names or `extras.control` names to local XYZ Euler offsets from rest.
- `mouth`: 0 rest, 1 closed, 2 wide, 3 open, 4 round, 5 smile. Supports the base's Show morphs and numbered mouth nodes.
- `look`: horizontal and vertical gaze, −1 to 1. `blink`: 0 open, 0.5 squint, 1 closed. The base also supports −1 for happy eyes.
- `browLift`, `browTilt`, `browArch`: [left, right] morph pairs. Use −1 to 1 for lift and tilt, 0 to 1 for arch.

The edit is the source of truth. Reuse a character by pointing another subject at its asset ID. Reuse a performance by moving its keys to the new shot's frame range.
