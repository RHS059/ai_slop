# Default hairless character

Use as a neutral character or duplicate it to create a cast variant. The model opens in a relaxed A-pose, facing -Y, about 1.60 units tall. Z is up.

- `model.blend`: Editable source. Use the 18-bone `BASE_RIG` for poses and the hand bones for fist controls. Use `FACE_CTRL` for gaze, blink, brows, and mouth poses.
- `model.glb`: Runtime export with skinning and the same named mouth targets. No baked animation.

The head has no mouth recess and no mouth morphs. Under `speech_rig`, `Mouth - dark silhouette` is the opening graphic and `Mouth - teeth and tongue` holds both detail materials in one object. Both follow the head bone. Key the 13 `V_` targets for speech, keeping their total weight at or below 1. All zero is rest. `SMILE`, `SURPRISE`, and `DEADPAN` are additional expression targets.

Earlier versions are preserved. This is the two-mesh version, not the hosted studio default.
