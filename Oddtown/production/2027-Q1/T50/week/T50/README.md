# T50 · I Hired a Puddle

Joe needs a matching pair. A raised copper penny, water rings and mirrored three-dimensional shoes show how he tricks the puddle. His spare left shoe becomes a boat.

The editable 40-second picture has 22 shots and 32 caption phrases across 2,400 frames. The shot sheet samples the finished cut.

## Open the project

Merge the supplied `key` and `week` directories into a working copy of Oddtown Studio Q1 with the location and cast packs installed. Open `week/T50/project.json` in the workbench. The picture opens silently. Save any manual timeline changes separately before rebuilding from the scripts.

## Change a shot

The script and shot descriptions are in `beats.json`. Timing in `aligned.json` uses 60 fps frame numbers with exclusive end frames. The caption builder checks the wording against the story. Change blocking in `scene.mjs`, motion and hand tracking in `action.mjs`, and meshes in `props.mjs`.

To regenerate the editable project, run `node week/T50/scene.mjs` from the studio root. To export a silent picture, use Node 24 with the studio packages, the native Mesa renderer, FFmpeg with libass, ffprobe and DejaVu Sans. Use a fresh output directory for each export.

```sh
sh engine/build.sh
bash week/T50/export.sh review-T50
```

The renderer captures 540 × 960 at 60 fps. The export applies the grade, scales to 1080 × 1920 with Lanczos, and burns captions into `review-T50/T50-picture.mp4`. Use the private T50 session with the studio’s checked Sound workflow to add the finished mix. Keep all recordings, session files and continuation data outside the repository.

## Credits

Retain the studio credits, font license and Three.js notices. The cast uses the studio adaptation of [Aeresei’s R6 rig](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405). Town environments include [Town of Robloxia by mariofanzach](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) with studio staging, cropping and lighting.
