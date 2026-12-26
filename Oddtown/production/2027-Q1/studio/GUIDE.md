# Oddtown Studio · Q1 2027

## Open the workbench

From this unpacked folder, run the command below. Open [Oddtown Studio](http://127.0.0.1:8173/) in a WebGL 2 browser. The editor and its models run locally. The ready-built edition needs no compilation for editing.

```sh
python3 -m http.server 8173 --bind 127.0.0.1
```

- Select **Tour all 78 places** for a two-second camera view at each location. The [contact sheet](scouts/Oddtown-Locations.jpg) shows Joe for scale.
- Use **Q1 additions** to filter the location cards. Each card opens a separate stationary scene with its camera, actor mark and lighting. Expand **Blocking and coordinates** to see the safe walking area.
- Select **Vehicles and weather** for the animated reel with seated passengers, moving scenery, a rainy bus stop and a basketball game. Scrub the timeline or choose a shot to edit its tracks. See [the practical sets guide](TOWNSETS.md).
- Select **Meet the new cast** for 22 residents and two extra Mayor Gilt poses. The seven original actors remain available. Use the asset search for `mayor_gilt` or `student`. Read [the cast notes](CAST.md) for the head kits, sizes and scripted poses.

## Edit a story

Choose a story on the home page or the workbench menu. **Save** writes to this browser on this address and port. Use **JSON** to keep a portable copy. **Import** loads that copy. Back up edits separately before rebuilding.

[The episode list](episodes.json) covers the original T01–T21 plus the Q1 picture projects installed in this edition. T22 is a review draft awaiting narration. T23 follows the spilled rain into the library. In T24, a wish at the fountain goes to the next child in line. The new cuts open silently. Each new story folder under `week` includes its own README, script, scene builder, props, caption timings and editable timeline.

The private Drive distribution includes the approved drumless score and T01–T21 playback audio. A repository build opens without those tracks unless they have been restored. The [baseline guide](EVERYDAY.md) covers those 21 projects and their credits. [The baseline checksums](masters.json) describe the original releases. Only attach an approved matching movie to a private copy, for example with `python3 attach.py T23 T23.mp4`.

## Build or verify

For local rendering install Node 24, Python 3.11+, a C++17 compiler, Mesa EGL and GLES, FFmpeg with x264 and libass, ffprobe and DejaVu Sans. Work from the studio root. Run the checks before making manual edits.

```sh
npm install
python3 -m pip install -r requirements.txt
sh engine/build.sh
node verify-q1.mjs
python3 -B -m unittest -v test_sound.py
```

To regenerate one new cut from its source, run `node week/T23/scene.mjs` with the relevant episode ID. This overwrites the generated timeline and captions in the working copy. Run `bash picture.sh T23 picture23.mp4` to render the existing timeline as a captioned, silent draft. The native renderer captures 540 × 960 at 60 fps and scales to 1080 × 1920 before adding captions. Use a new output filename.

For a new story, use the [Sound workflow](SOUND.md) and checked mixer. Keep session inputs, signed continuation files, manifests and recordings outside the served folder and the repository. A picture export is a draft until its required sound and narration have been approved and the final export has been checked. Preserve the existing narrator. T22 must remain a draft while its narration is unavailable.

## Sources and credits

Preserve [asset credits](key/studio/ASSET-CREDITS.txt), [Three.js notices](key/studio/vendor/three-license.txt), [font licensing](week/fonts/OFL.txt) and the credits in the cast and episode guides. The original map is [Town of Robloxia by mariofanzach](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with changed terrain, recentering, removed nodes and additional architecture. The actors use [Aeresei’s R6 rig](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405).
