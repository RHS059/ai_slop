# T43 · The Second Finish Line

Joe chases a running finish line across the East Meadow. Two sneakered posts carry a red ribbon. They stop when he does and follow him in the opposite direction. Joe wins backward.

The editable 38-second picture has 20 shots and 23 caption phrases across 2,280 frames. The shot sheet samples the finished cut.

## Open the project

Merge the supplied `key` and `week` directories into a working copy of Oddtown Studio Q1 with the location and cast packs installed. Open `week/T43/project.json` in the workbench. The picture opens silently. Save any manual timeline changes separately before rebuilding from the scripts.

## Change a shot

The script and shot descriptions are in `beats.json`. Timing in `aligned.json` uses 60 fps frame numbers with exclusive end frames. The caption builder checks the wording against the story. Change blocking in `scene.mjs`, motion and hand tracking in `action.mjs`, and meshes in `props.mjs`.

To regenerate the editable project, run `node week/T43/scene.mjs` from the studio root. To export a silent picture, use Node 24 with the studio packages, the native Mesa renderer, FFmpeg with libass, ffprobe and DejaVu Sans. Use a fresh output directory for each export.

```sh
sh engine/build.sh
bash week/T43/export.sh review-T43
```

The renderer captures 540 × 960 at 60 fps. The export applies the grade, scales to 1080 × 1920 with Lanczos, and burns captions into `review-T43/T43-picture.mp4`. Use the private T43 session with the studio’s checked Sound workflow to add the finished mix. Keep all recordings, session files and continuation data outside the repository.

## Credits

Retain the studio credits, font license and Three.js notices. The cast uses the studio adaptation of [Aeresei’s R6 rig](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405). Town environments include [Town of Robloxia by mariofanzach](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with studio staging, cropping and lighting.
