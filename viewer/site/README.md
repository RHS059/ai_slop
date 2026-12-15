# Shorts Studio | Static viewer

An independent browser build of Shorts Studio. It reuses the local viewer’s renderer, timeline, base character, interface and pinned Three.js and Inter packages. It does not start the local Node or FFmpeg service.

## Build

Place this folder at `viewer/site/`. From `viewer/` in the repository, using Node 20 or later:

```sh
npm ci
cd site
npm ci
npm run build
npm test
```

Serve only `dist/` on HTTPS or localhost. No CDN, inline import map or cross-origin assets are required. The default build includes the two-shot **First take** demo only. It expects the base GLB in the path specified by the demo timeline. Set `VIEWER_ROOT` if the viewer folder is elsewhere.

## Optional private build

Set `SILENT_PROJECT` to the path of the approved, locally held 26-shot benchmark timeline before building. The build reconstructs a numeric animation manifest and copies only its standalone geometry models. It does not import reference footage, source sound, original caption text, raw timeline files, or transcripts. Keep this build private. Do not check generated builds or private inputs into Git. Older builds are moved to ignored `.prior-*` folders. Do not host the parent directory.

The project selector switches between the silent benchmark and the demo. When present, the benchmark opens by default. Use `?project=demo` for a direct demo link. The original demo has an optional caption; the benchmark does not.

## Preview and export

Select a shot or drag the time ruler to seek. Space plays or pauses. The left and right arrow keys step one frame. Home restarts playback. Select **Export MP4**, choose the resolution and confirm. Keep the tab active, then select **Save MP4** after the playback check.

Export draws each frame, encodes silent H.264 with browser WebCodecs and muxes it in memory with mp4-muxer 5.2.2 (MIT). The check requires the expected dimensions and duration, a decoded first frame and a seek to the last frame. The browser must support WebGL 2, H.264 encoding and playback of local blob URLs. If the H.264 encoder is unavailable, or the project needs audio, run the local viewer with FFmpeg instead. Browser exports never upload frames.

## Verification

After building, `npm test` checks the asset inventory, imports, shot timing, camera data, GLB parsing and keyed rig controls. As a browser smoke test, open **First take**, export at 360 × 640 and save. Confirm a single silent H.264 stream with 96 decoded frames, 24 fps, and 4.00 seconds:

```sh
ffprobe -v error -count_frames -show_entries stream=codec_name,width,height,avg_frame_rate,duration,nb_read_frames First-take.mp4
ffmpeg -v error -xerror -i First-take.mp4 -f null -
```



## Lighting calibration and MCP

The lighting lab is available under `/lighting-lab/`. It shows a matte and a chrome sphere in a four-wall scene. The window and the overhead panel can be isolated without changing exposure. The browser room traces reflection rays and up to six diffuse bounces. It samples the actual rectangular ceiling emitter, and directional sunlight is clipped by the side window. Use `?bounce=off` for a direct-light control and `?palette=neutral` or `?palette=rgb` to compare wall finishes. These controls keep camera and exposure fixed. Browsers without float render targets get labeled pre-rendered RGB stills. This room is a controlled renderer test, not a photometric calibration or an animated-scene renderer.

For the authenticated Worker build, place the static output under `dist/client`, run `node mcp/build.mjs /absolute/path/to/dist https://your-site-host`, bind those static assets as `ASSETS`, apply the migrations under `mcp/drizzle/` to the `DB` binding, and enable Sites MCP on the private Site. The Worker supports listing projects, inspecting a timeline, resolving an exact frame URL and reading or saving the calibration lights, palette, and bounce setting. It does not encode movies on the server.

Select **Add audio** to hear your own local soundtrack or the audio from an MP4 during preview. The source stays on your device, and the hosted export remains silent.
