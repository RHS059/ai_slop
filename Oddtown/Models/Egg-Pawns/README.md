# Oddtown / Egg Pawn variants
Use Classic for any grip, reach or escort and Cannon for ranged patrol and formation roles. These are the production actors in Hide and Seek and The Third Knock. The native Studio packer is in qa/convert.mjs.

## Inspect

Open Egg-Pawn-Viewer.html locally in a current desktop browser with WebGL 2. Choose either model for true front, side and rear views. Drag to orbit, use the wheel to zoom, and toggle Wireframe to see the triangulated GLB. Both mode uses opposing three-quarter offsets. The viewer includes the models and renderer. The separate studio directory also works from a local HTTP server.

## Edit

Open either source file in Blender 4.3 or newer. Each has its supplied sheet packed as a hidden viewport reference. Use the Outliner and enable Extras to see the pivot controls. Rotate the empty objects named UpperArm.L, LowerArm.L, Hand.L, UpperLeg.L, LowerLeg.L, Foot.L and their right counterparts. The left of the character is positive X. Pivots are rigid parents. There are no animation clips.

Classic has a head pivot, three independent long digits and a thumb per hand. Cannon has a fixed faceplate, an optics group and a three-bore pod under each Hand pivot. Skip finger animation on Cannon. Sand shell depth, pod depth, and rear bay layout are inferred from the two angled views. Both use the existing P1 stage height of 2.15 m.

Color comes from PBR materials with a separate Contact vertex color layer for short-range ambient occlusion. The GLBs store color factors and COLOR_0. Keep vertex colors enabled. The local box UVs overlap and are intended for these palette materials. For unique painted textures, unwrap into a new, non-overlapping UV set.

## In Shorts Studio

The GLBs are standard Y-up, facing positive Z. The included adapter restores Z-up, forward negative Y and a ground-level root, with scale set to 1. Rotations on the child pivots still use the glTF local axes. Previous P1 rotation clips need axis conversion and pose review.

```js
import * as T from './studio/vendor/three.module.min.js'
import { forStage } from './studio/pawns.mjs'
const { actor, controls } = await forStage(T, 'Cannon')
scene.add(actor)
controls['LowerArm.L'].rotation.x = Math.PI / 18
```

For an in-memory load, pass the binary ArrayBuffer as the third argument. The standalone adapter is supplied for integration. The Station Square kit uses the same meshes in compressed, Z-up form in both Studio cuts.

## Checks

The Blender meshes were built with profile lofts, nested socket geometry, native BMesh bevels and mirrored parts. Each rigid part was checked separately for edge closure, orientation, degenerate faces, UV area and reflected vertex positions. Reports are in qa. These are articulated assemblies with intentional mechanical overlaps.

The final GLBs were loaded with the project’s Three.js renderer. Run `node qa/validate-rig.mjs` with Node 22 or newer to check the anchor, facing direction and the left and right joint pairs at rest and at a ten-degree rotation. The test also checks sibling independence and restores the rest bounds. For ground contact and the clearance between adjacent marching actors, run `PAWN_STRICT=1 node qa/motion-qa.mjs ../Hide-and-Seek 60` and `PAWN_STRICT=1 node qa/formation-qa.mjs ../Hide-and-Seek 120`. These tests cover sampled motion on level ground.
