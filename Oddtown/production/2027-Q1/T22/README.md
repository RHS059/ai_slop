# T22 · The Hill Got Hungry

**Private review draft, narration pending.** The [20-frame strip](T22-review.jpg) samples every shot. The 44-second timeline has 19 cuts, 2,640 frames at 60 fps and 40 timed captions. The last cut tracks Dad’s first tricycle toward the blue house as one more bump rolls uphill.

## Open the cut

Install the Oddtown cast extension in the everyday studio first. Merge the `key` and `week` directories into that studio. Load `week/T22/project.json` in the workbench. The project references its own cutaway version of Joe’s downhill street. The baseline street and existing timelines stay intact.

## Edit and rebuild

1. In `week/T22/beats.json`, edit the timing or story. `narration.txt` is the plain script. If you change dialogue, keep the phrase groups in `subtitles.mjs` in step. Frame ranges use exclusive ends. Caption timings follow the beat boundaries. An optional `week/T22/aligned.json` can hold reviewed frame-accurate cues.
2. Use `hill.mjs` for the road aperture, `props.mjs` for the bicycle, tricycle, shaker and hinged pavement, and `scene.mjs` for camera, animation and character tracks. The wheels rotate from distance traveled. Dad’s hip angles and the trike’s pedals share one phase.
3. Run `node week/T22/scene.mjs` from the studio root with Node 24 and the everyday dependencies. This regenerates the bespoke models, captions and editable timeline. For midpoint stills use `node engine/weekly-ring.cjs 288 mid review-T22 "$PWD/week/T22/project.json"`.
4. Use the separately stored private editing session for review sound. It contains five Sound effects, the drumless score and an empty narration channel. The episode remains on hold for narration. Keep audio and private production files out of Git.

The episode uses the studio’s original Joe and the new Dad actor, both based on [Aeresei’s R6 mesh](https://devforum.roblox.com/t/r6-ik-fk-blender-rig-v25/3586405).
