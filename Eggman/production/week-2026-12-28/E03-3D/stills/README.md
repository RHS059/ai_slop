# E03 · Knuckles and the Master Emerald

Six 1080 × 1920 stills and five editable Blender 4.3.2 projects. The shrine sits on a small floating islet above the central valley of Angel Island. The wider views show its position relative to the Egg Carrier.

[![Six E03 stills](E03-Still-Overview.jpg)](E03-Still-Overview.jpg)

| Shot | Full-resolution PNG | Project in `scenes/` |
| --- | --- | --- |
| 01 | [Knuckles at the floating shrine](images/01-Angel-Island-Floating-Shrine.png) | `01-Angel-Island-Floating-Shrine.blend` |
| 02 | [Eggman paints the crack](images/02-Eggman-Paints-the-Crack.png) | `02-Eggman-Paints-the-Crack.blend` |
| 03 | [Knuckles tightens the straps](images/03-Knuckles-Tightens-the-Straps.png) | `03-Knuckles-Tightens-the-Straps.blend` |
| 04 | [Angel Island descends](images/04-Angel-Island-Descends.png) | `E03-Angel-Island-and-Egg-Carrier.blend` · scene 04 |
| 05 | [Egg Carrier hangar celebration](images/05-Egg-Carrier-Celebration.png) | `05-Egg-Carrier-Celebration.blend` |
| 06 | [Egg Carrier in shadow](images/06-Egg-Carrier-in-Shadow.png) | `E03-Angel-Island-and-Egg-Carrier.blend` · scene 06 |

## Open the projects

Download this entire folder, including every numbered file in [scenes](scenes/). Four projects are split into numbered parts to fit the upload limit. The hangar scene opens directly. To assemble the other projects, run the following command in the folder containing this README with Python 3.8 or newer.

```sh
python3 restore.py
```

The command verifies the five projects against [scenes/SHA256SUMS](scenes/SHA256SUMS) and keeps existing local edits. If a local scene differs, move your copy aside before restoring it. To verify the distributed files and parts separately, run `sha256sum -c SHA256SUMS` in this folder.

Open a restored project in Blender. For shots 04 and 06, switch scenes in the top bar. Each scene has its own camera and lighting. The files contain the meshes, materials and required sky textures. The [rendering guide](scripts/README.md) covers single-shot renders, optional denoising and rebuilding the geometry from source. The original character inputs are only needed to rebuild the geometry.

## Design references

The [shrine](design/Shrine-Flow.jpg), [carrier](design/Egg-Carrier-Flow.jpg) and [hangar](design/Hangar-Flow.jpg) images are Flow concepts for the sets. The six archived stills were rendered with Cycles. The saved projects retain those settings. The existing [episode project](../README.md) retains its original timeline.

## Future previews

Use Three.js for lighting and camera tests. Use Eevee for new Blender renders. The single-shot helper selects Eevee in memory and leaves the archived project unchanged. The restore command only joins and checks files. It never launches Blender or starts a render.
