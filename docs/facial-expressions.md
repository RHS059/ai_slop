# Facial expressions: swap the mouth, animate the rest

![Facial expression system mockup](../concepts/facial-expression-system.png)

## Design decision

**Use separate mouth meshes. Do not rig a deforming jaw in version 1.** The rounded block head stays rigid. Six shallow mouth pieces share one anchor on the face. Only one is visible at a time. Animate the head, brows, and eyelids independently so the character can react while speaking.

| Part | Control | What moves |
|---|---|---|
| Head | Head bone | Turn, tilt, nod. The entire face follows. |
| Brows | Left and right brow controls | Lift and rotate separately. Use one raised brow for skepticism. |
| Eyes | Look and lid controls | Aim the eyes. Close or narrow the lids to blink or squint. |
| Mouth | Integer `mouth_pose`, 0–5 | Switch one shallow face insert on and all others off. No jaw hinge. |
| Hair | Optional head-mounted mesh | The default head has no hair. Hair does not control the face. |

## Mouth set

| Value | Mesh | Use |
|---|---|---|
| 0 | REST | Default at silence. |
| 1 | CLOSED | Pressed lips for M, B, P; flat reaction hold. |
| 2 | WIDE | Broad vowel. |
| 3 | OPEN | Tall opening, louder stress. |
| 4 | ROUND | O/U shape or a surprised reaction. |
| 5 | SMILE | Expression hold, especially after a line. |

Place all six mouth origins on the same head-local anchor, not on the scene root. Use thin curved surface inserts close to the face, with a dark inner shape for open mouths. Keep outlines readable and avoid layers occupying the same depth. From the side, the insert must not float or cut into the cheek.

## Animation handoff

1. Generate or record the final dialogue WAV. Produce timed mouth cues from the audio, then map cues to the six shapes. A phoneme-to-shape mapping is just a starting point; the animator can adjust it.
2. Set `FACE_CTRL.mouth_pose` with **stepped keyframes**. The new shape starts on the marked frame; it does not blend with the previous shape. Return to REST at silence unless a deliberate expression is held.
3. Each mouth object's viewport and render visibility follows the same selector. A shape is hidden when `mouth_pose` does not equal its value. Do not keep six independent visibility tracks by hand.
4. Key brows, lids, and head on separate controls. For silent reaction shots the animator can override the mouth. For spoken reactions keep the lip track and use brows, lids, and posture for the emotion.

Example at 24 fps: REST on frame 1, CLOSED on 5, OPEN on 7, ROUND on 11, REST on 15. Hold each shape until the next key.

## Expression recipes

- **Deadpan:** lower both lids; keep the brows level and the mouth flat.
- **Surprised:** lift both brows, open the eyes, and switch to ROUND.
- **Delighted:** raise the brows, close the eyes into happy arcs, and switch to SMILE.

## Checks before using the rig in a short

- Check one and only one mouth is visible on each frame, including before the first line, after seeking, and after reopening the scene.
- Review front, three-quarter, and side views. Check for floating inserts, flicker, and clipped shapes.
- Scrub one line with a blink and a brow move. Verify speech and expression move independently.
- Check an Eevee viewport preview with the final rig and listen for contact sounds and vowels at phone size.

**Verified so far:** Blender 4.3.2 set exactly one of six placeholder objects visible in both viewport and render flags at seven test frames. This checks switching only. The [bald base rig](../characters/bald-base/README.md) now has its own pose and GLB round-trip tests. Visual render review is recorded separately.

Reference: [Blender keyframe interpolation](https://docs.blender.org/manual/en/latest/animation/keyframes/introduction.html).
