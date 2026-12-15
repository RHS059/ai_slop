# Bald base

Use this gender-neutral character for dialogue, reaction shots and new cast members. The bald head leaves room for separate hair pieces. Duplicate the asset before changing the outfit or silhouette.

- [model.blend](model.blend) is the editable Blender 4.3.2 source. It opens in a relaxed A-pose, 1.60 m tall, facing −Y. Feet rest at Z = 0.
- [model.glb](model.glb) is the skinned copy. It includes the same 18 bones and 24 meshes, including all six mouths. Neither file includes hair or animation clips.

## Pose the body

Select `BASE_RIG` in the Outliner. Enter Pose Mode. Use `root` to place the whole character. Rotate the pelvis, spine, chest, neck and head. Pose each limb from the shoulder or hip outward. This is a forward-kinematics rig. `.L` and `.R` refer to the character's sides.

## Animate the face in Blender

Select `FACE_CTRL` in Object Mode. Open **Object Properties → Custom Properties**. Hover over a value and press **I** to key it.

| Control | Values |
| --- | --- |
| `mouth_pose` | 0 REST, 1 CLOSED, 2 WIDE, 3 OPEN, 4 ROUND, 5 SMILE. Use **Constant** interpolation for this track only. |
| `lid.L`, `lid.R` | −1 happy arc, 0 open, 0.5 half shut, 1 blink. |
| `brow_lift.L/R`, `brow_tilt.L/R` | −1 to 1. Positive values lift the brow or its inner corner. Set tilt to −0.25 to level the brow. |
| `brow_arch.L/R` | 0 to 1. Higher values bend the brow. |
| `look_x`, `look_z` | −1 to 1. Move both eyes together. Positive points to the character's left or up. |

For a **deadpan** look, set both lids to 0.5, both tilts to −0.25 and mouth to 1. For **delight**, set both lids to −1, both lifts to 0.45, both arches to 1 and mouth to 5.

## Animate the GLB

The GLB uses morph targets instead of Blender drivers. Set `Show` to 1 on one `Mouth_*` mesh and 0 on the other five. Apply this to every material primitive of each mouth. Use step keys, not fades. At 0 the insert sits inside the head. REST starts at 1.

Use one of `Squint`, `Blink` or `Joy` per eye. Add `LookX` and `LookZ` for gaze. Each brow has `Lift`, `Tilt` and `Arch`. Some importers limit sliders to 0–1. Allow −1 for gaze, lift and tilt if needed.

**Check:** Reopened the source and imported the GLB in separate Blender sessions. Tested head, forearm and shin movement, all six mouth states, eye and brow changes, and 43 timeline samples for mouth switching. These were geometry and control tests, not a visual render review.
