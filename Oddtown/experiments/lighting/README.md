# Oddtown winter street lighting

The left frame uses the original Shorts Studio fast renderer. The right frame uses the experimental lighting pass. Both show T01, shot 5, frame 540, with the same camera, character poses, scenery, textures and final grading filter.

![Original lighting on the left and the optional lighting test on the right](Oddtown-Original-Left-Lighting-Test-Right.png)

## What changes

The static set keeps its cached color and depth. The test uses a warm directional light, cooler sky fill, a rim light and a depth-based haze adjustment. A separate 384 × 384 depth map projects actor and prop shadows onto the set and onto other actors. The actor shader uses an approximate ground bounce and a highlight roll-off. The light direction and shadow coverage are tuned for this one street composition.

This is a standalone test for the fast Three.js export path. It leaves the original renderer and editor defaults untouched. The comparison covers a single fixed frame. Moving cameras, changing poses, other environments and full video throughput remain untested.

## Measured on the CPU

Node 24.24, Mesa llvmpipe with LLVM 19.1.7, three software-rendering threads, FAST=1, 540 × 960. Each measurement includes drawing the same frame and reading it back from WebGL. PNG encoding, audio, captions and movie encoding fall outside the timed interval.

| Metric | Original | Test |
| --- | ---: | ---: |
| Warm median | 14.72 ms | 22.39 ms |
| Warm mean | 15.81 ms | 24.49 ms |
| Warm 90th percentile | 18.03 ms | 29.06 ms |
| Process initialization through first frame | 1.67–3.23 s | 1.62–2.40 s |

The median rose by 7.68 ms, about 52%. Setup time varied across runs and includes loading assets, compiling shaders and filling the static set cache. These are timings on a shared CPU. Other hardware will give different results.

The two rounds in `measurements.json` each use A1, B1, B2, A2 order. A is the original. B is the test. Each new process builds the cache once, discards five warm-up draws and measures 50 more draws. The pooled metrics use 200 draws for each setup. The second round used the packaged script. Both rounds produced byte-identical PNGs for each respective setup.

## Reproduce the comparison

Use a local copy of the Oddtown winter production week project with its existing models and timelines. Install the project dependencies and build its EGL bridge as described in the project README. Run the following from the Town-Source root, replacing the path to this script.

```sh
node /path/to/lighting/compare.cjs
```

The script verifies both engine file revisions, writes isolated variants inside a fresh lighting-proof directory, and prints the output location. Each run has its own shot.png and log. The timings.json file holds the four runs from that invocation. Run twice for two rounds. The project files and source assets remain unchanged.
