---
name: blocky-story-shorts
description: Plan, animate, and verify original vertical blocky-character story shorts using Shorts Studio, Blender GLBs, and Sound for Oddtown. Use when a story premise, timed storyboard, or finished clip is requested.
---

# Blocky story shorts

Use the [Roblox Story Lite reference](https://github.com/erikkos-ai/roblox-story-lite/tree/53b1248ab3dcfab95e33ff5910ec2529acac1afb) for production workflow ideas, not as a runtime dependency. This adapter does not ship its assets, scripts, or voice setup. Keep scripts and characters original unless supplied references are being transformed for an explicitly private test.

1. **Block the story.** Open on a premise the viewer can see immediately. Escalate with distinct examples and end on a reversal or payoff. Record the speaker, action, prop, location, and camera for each beat. Pick the final duration from the timed read.
2. **Cast and stage.** Resolve each actor to a `characters/<id>/` Blender file, GLB, and rig notes. Reuse room, prop, and actor assets. Use the Shorts Studio MCP for the commands it exposes; use the repo’s timeline JSON and Blender for asset changes instead of assuming the MCP can edit or render arbitrary assets.
3. **Record before polishing.** For every new Oddtown Short, follow [the Sound workflow](../../../Oddtown/production/everyday/SOUND.md) and preserve approved voices. Use the local Kokoro v1.0 stock voice pipeline in `viewer/scripts/speech/` only for other projects. Keep separate stems. Base captions and cuts on word timing, and drive the corresponding lip, jaw, and tongue shapes from the generated speech timing. Document whether timing is predicted or independently aligned.
4. **Review the draft.** Make a portrait contact sheet and a sound-on test. Check that the premise is visually legible, props appear on the relevant beat, expressions and silhouette read at phone size, and captions avoid faces and important action. Review each cut and check voice against music and effects.
5. **Export and verify.** Render 9:16 on a fixed frame clock. Verify the actual MP4 dimensions, frame count, duration, audio, and seek/playback. Hosted export currently stays silent; use the local mux for sound-on delivery. Do not publish a draft by default.
