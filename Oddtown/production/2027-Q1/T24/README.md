# T24 · The Wrong Wish Came True

At the fountain, every wish goes to the next kid in line. Joe asks for a puppy. By the time the last penny lands, the puppy has a very happy dog walker.

The [shot sheet](T24-review.jpg) samples all 20 cuts. The editable timeline is 43 seconds long with 2,580 frames at 60 fps and 37 timed caption phrases.

## Open the project

Install the Oddtown cast extension in the everyday studio. Merge this kit’s `key` and `week` directories into the studio root. Load `week/T24/project.json` in the workbench. Keep the studio’s original Joe, Friend and location files in place. Kit uses the student rig in the cast extension.

## Edit the scene

- `week/T24/beats.json` contains nine story beats. `narration.txt` is the script. `aligned.json` holds the reviewed frame positions for the spoken captions. Use exclusive end frames. Update the alignment when changing the dialogue or set the alignment file aside to restore the estimates in `subtitles.mjs`.
- `props.mjs` builds the paw-print penny, puppy, leash, water ripples and street behind the fountain. The coin has relief geometry on both faces.
- `scene.mjs` samples the shoulder and hand motion to release each coin. The puppy has separate ears, head, tail and legs. Opposite paws share a stride and nine red segments follow the moving wrist and collar. Edit the camera and animation paths here.

## Rebuild the picture

From the studio root use Node 24, the everyday studio dependencies and the native renderer. Run `node week/T24/scene.mjs` to regenerate the 14 episode models, captions and timeline. For framing checks, run `node engine/weekly-ring.cjs 288 mid review-T24-stills "$PWD/week/T24/project.json"`.

Run `bash week/T24/export.sh review-T24` using FFmpeg with libass and DejaVu Sans. Choose an unused output directory. The renderer produces the base pass at 540 × 960. The script grades that pass, enlarges it with Lanczos and draws captions at 1080 × 1920. The output `review-T24/T24-picture.mp4` is silent. The finished movie uses the separate private T24 audio session with the approved narrator, three new Sound effects and the drumless score.

The actors use the studio’s adaptation of [Aeresei’s R6 mesh](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405).
