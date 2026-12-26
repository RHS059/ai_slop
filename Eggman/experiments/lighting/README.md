# Knuckles at the shrine · Three.js lighting test

[![Original Cycles still at left and Three.js test at right](Knuckles-Cycles-Left-Three-Right.jpg)](Knuckles-Cycles-Left-Three-Right.jpg)

[Full-size Three.js image](Knuckles-Three-1080.png) · [Original E03 still](../../production/week-2026-12-28/E03-3D/stills/images/03-Knuckles-Tightens-the-Straps.png) · [Timing samples](Knuckles-Timing.json)

The left image is the archived Cycles still for shot 03. The right image is a new Three.js render using the camera, evaluated geometry and vertex colors from that Blender scene. The comparison keeps both 1080 × 1920 frames uncropped.

The geometry exporter groups 494,958 triangles into 36 batches. It averages character normals along mesh edges while preserving separate emerald facets. The renderer uses a warm key, blue rim, green bounce near the gem, a 1024-pixel shadow map and screen-space contact shading. The shaders approximate stone texture, reflections and atmospheric haze. The gloves, emerald reflections, background focus and cast shadows differ from the original.

## Fixed-camera measurements

Node 24.24, Three.js r180, Mesa llvmpipe with LLVM 19.1.7 and five software rasterizer threads. Each timed sample includes drawing and WebGL pixel readback. The renderer discards the first draw and three warm-up pairs. It alternates the order of the cached and refreshed draws.

| Output | Samples per mode | Cached set, median | Refreshed set, median | PNG save |
| --- | ---: | ---: | ---: | ---: |
| 540 × 960 | 21 | 146.03 ms | 178.08 ms | 183.83 ms |
| 1080 × 1920 | 15 | 253.23 ms | 313.82 ms | 741.21 ms |

The cache contains a Three.js render of the fixed environment at 62% of output resolution. The character, emerald, paint, straps, pedestal, shadow map and final shading redraw in both modes. The refreshed measurement also redraws the environment from loaded geometry. Neither number includes startup, geometry extraction, file loading or PNG encoding. PNG save is a single separate observation. Hardware and shared CPU load affect these results. This test measures one pose and camera only.

## Reproduce

Use a local copy of the Oddtown winter Town-Source project with its existing Three.js r180 vendor files, installed Node dependencies and compiled Linux EGL bridge. The source project includes the bridge build instructions. Use Blender 4.3.2 and a restored copy of the [shot 03 Blender file](../../production/week-2026-12-28/E03-3D/stills/README.md). From this directory run

```sh
export TOWN_SOURCE=/path/to/Town-Source
export LP_NUM_THREADS=5
export OPENBLAS_NUM_THREADS=1
blender -b ../../production/week-2026-12-28/E03-3D/stills/scenes/03-Knuckles-Tightens-the-Straps.blend -t 3 --disable-autoexec --python-exit-code 1 -P extract.py
node render.mjs 540 21
node render.mjs 1080 15
```

Blender only extracts geometry. It writes geometry.bin and manifest.json locally. The Node command creates a PNG and timing log for the specified width. Repeating the commands replaces the generated files. Neither the source Blender file nor the Town renderer is modified.
