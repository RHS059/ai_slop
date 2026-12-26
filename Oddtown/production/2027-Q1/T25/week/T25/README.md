# T25 · Sunday on Wheels

Joe’s bed rolls past the bakery. A trail of burnt toast leads him uphill to Dad and an impossible stack of pancakes. The 40-second cut has 24 shots, 32 captions and 2,400 frames. The contact sheet samples the finished movie at the midpoint of each shot.

## Open the project

Merge the supplied `key` and `week` folders into a working copy of Oddtown Studio Q1 with its actors and location pack. Load `week/T25/project.json` in the workbench. The picture opens silently. The bakery, Main Street incline and blue house use the Q1 sets. The bed, wheel forks, tray, star pajamas and custom street scenery belong to this episode.

## Edit and rebuild

Edit the camera and actor tracks in `scene.mjs`, the generated props and clothing in `props.mjs`, and the words and timings in `beats.json` and `subtitles.mjs`. The subtitle builder checks the wording against the story. The bed and seated riders share the same transform. The caster rotation follows distance traveled along the slope.

From the studio root, with Node 24, the studio packages, FFmpeg with libass, DejaVu Sans and the Mesa renderer installed, use the commands below. The picture command regenerates the scripted project before rendering, so save any manual workbench edits separately first.

```sh
sh engine/build.sh
bash week/T25/picture.sh T25-picture.mp4
```

The native capture is 540 × 960 at 60 fps. The export applies the studio grade, scales to 1080 × 1920 and burns in the captions. For the final mix use the verified private T25 audio session in accordance with SOUND.md. Choose unused output paths. Keep private audio outside the repository.

## Credits

Keep the studio’s original model credits, Three.js notices and font licenses. Joe and Dad use the studio’s adaptation of [Aeresei’s R6 rig](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405). The blue house and hill use [Town of Robloxia by mariofanzach](https://sketchfab.com/3d-models/town-of-robloxia-c5db091e3d8c410bb43dd13c2bcb43aa) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), with the studio’s revised terrain, lighting, added scenery and repositioned map elements.
