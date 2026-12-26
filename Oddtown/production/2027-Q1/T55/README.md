# T55 · My Pencil Wrote Back

Joe works through the first sum after a conversation with the page. The reply travels word by word up the margin. Both stars use a solid five-point mesh.

The editable 39-second picture has 17 shots and 30 caption phrases across 2,340 frames. The shot sheet samples the finished cut.

## Open the project

Merge the supplied `key` and `week` directories into a working copy of Oddtown Studio Q1 with the location and cast packs installed. Open `week/T55/project.json` in the workbench. The picture opens silently. Save any manual timeline changes separately before rebuilding from the scripts.

## Change a shot

The script and shot descriptions are in `beats.json`. Timing in `aligned.json` uses 60 fps frame numbers with exclusive end frames. The caption builder checks the wording against the story. Change blocking in `scene.mjs`, motion and hand tracking in `action.mjs`, and meshes in `props.mjs`.

To regenerate the editable project, run `node week/T55/scene.mjs` from the studio root. To export a silent picture, use Node 24 with the studio packages, the native Mesa renderer, FFmpeg with libass, ffprobe and DejaVu Sans. Use a fresh output directory for each export.

```sh
sh engine/build.sh
bash week/T55/export.sh review-T55
```

The renderer captures 540 × 960 at 60 fps. The export applies the grade, scales to 1080 × 1920 with Lanczos, and burns captions into `review-T55/T55-picture.mp4`. Use the private T55 session with the studio’s checked Sound workflow to add the finished mix. Keep all recordings, session files and continuation data outside the repository.

## Credits

Retain the studio credits, font license and Three.js notices. The cast uses the studio adaptation of [Aeresei’s R6 rig](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405).
