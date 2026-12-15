# Hairless default character · v2

Use this gender-neutral base for new cast and voice-driven shorts. Add hair or change the outfit on a duplicate. The original bald base is still available unchanged.

- `model.blend`: Blender 4.3 source with the style reference packed. It opens in a relaxed A-pose, about 1.60 m tall, feet on Z=0, facing −Y.
- `model.glb`: Three.js-ready skinned export, with 18 bones, morph targets and a discoverable `speech_rig`. The neutral shape is the default.

Select `BASE_RIG` and enter Pose Mode. The color-coded control groups are **Core**, **Arm FK**, and **Leg FK**. Each hand bone has a `fist` slider for a curled mitten. Hands and feet are FK, not IK.

Use **FACE_CTRL → Custom Properties** in Blender:

- `lid.L/R`, `brow_lift.L/R`, `brow_tilt.L/R`, `brow_arch.L/R`, `look_x`, `look_z` are the independent eye, lid and brow controls.
- Set speech weights to zero for rest. The `V_*` channels are continuous morph targets—not swaps—including M/B/P, F/V, TH, L, S/Z, SH, R, EE, EH, AH, AW, OH and OO. When blending, keep the sum at or below 1. Key `SMILE`, `SURPRISE`, or `DEADPAN` for acting beats.
- The controlled parts are a continuous cheek, nose and mouth surface with a recessed oral cavity, plus upper teeth and tongue. The low-poly body silhouette is retained from v1.

In a GLB player, apply speech weights to all meshes carrying those names. `speech_rig` includes the skin and must stay visible in silent shots. The quick dialogue check uses [local Kokoro synthesis](../../viewer/scripts/speech/README.md), with predicted token durations instead of hand alignment.
