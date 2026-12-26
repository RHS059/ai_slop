# Blender Shorts: Production Plan

**Goal:** Make original 9:16 comedy shorts with one reusable Blender cast. Astra directs the story and animation; Codex builds and maintains the tools; the Dot runs the queue and delivers previews. This plan includes gates for a pilot, not a claim that the pipeline is already built.

## 1. Make one character work before making a cast

Use the [bald base sheet](../concepts/bald-base-character.png) as the source. Keep the rounded block head, mitten hands, and matte color blocks. Use the [hair variants](../concepts/hair-variants.png) only as optional attachments. Follow the [facial expression design](facial-expressions.md) for mouth swapping and independent brows and lids. Build the brows, lids, and mouth as separate controls. Start with three expressions (deadpan, surprised, delighted) and five mouth states (rest, closed, wide, open, round). Make the rig reusable for an original second character with a different silhouette, colors, and voice. Both can be genderless in design; the traits that distinguish them should show at phone size.

Build one modular living room with a couch, doorway, and table. Set three cameras: a two-shot, a speaker close-up, and a listener reaction. Make a short action library: idle, look, shrug, reach, double take, and head tilt. Use simple holds and clear poses. Add custom motion only when a joke needs it.

## 2. Define the handoffs

| Stage | Owner | Output | Check before moving on |
|---|---|---|---|
| Reference research | Scout skill | Timestamped transcript, separate visual notes, post metrics, abstract beat map | Tag gaps in speech recognition. No source dialogue, models, or voices enter the writing packet. |
| Script and editorial | Astra director | Original premise, character goals, two cut lengths, timed beat list | New setup, escalation and ending. Hook is clear in the first shot; each beat changes the situation. |
| Voice | Audio job | One WAV per line, measured durations, full dialogue track | For all new Oddtown Shorts follow [the Sound workflow](../Oddtown/production/everyday/SOUND.md) and keep approved voices. For other projects use Kokoro first and try Chatterbox only if acting sounds flat. Use allowed voices; do not clone the reference creators. |
| Shot planning | Astra director | Shot list with frame ranges, camera, actions, expressions, props and sound cues | Plan against actual WAV lengths. Give reaction beats time; do not cut only when the speaker changes. |
| Blender assembly | Codex tools + Astra animation | Editable Blender scene, camera markers, per-shot preview frames, test log | No missing IDs, visual continuity, clear eyelines, no obvious clipping, and clean silhouettes in 9:16. |
| Independent review | QA pass | Timestamped issues tagged story, motion, audio, or export | Review the first two seconds, first reversal and payoff at phone size. Send only failed work back to its owner. |
| Master and delivery | Dot + export job | Preview, master MP4, captions, and an archive manifest | No black frames, dropped audio, clipped captions, or missing assets. Deliver here; do not publish without direction. |

Astra xHigh is the intended director and animation reviewer when available. Use it where judgment matters: story, performance and final review. Use scripts for reproducible tasks: naming, frame math, rig loading, rendering and audio assembly. Keep third-party connectors optional. An approved reference clip is input for analysis, not approval to download an entire account or copy its material.

## 3. Run the queue

- Run one episode through: **research → script → voice → animatic → Blender → review → master**. The Dot starts jobs and tracks inputs, statuses, and outputs. Do not have agents edit the same scene at the same time.
- Give each episode, line and shot a stable ID. Pin the rig, set, voice profile, and script revision. Keep the source project and WAV tracks. If a line changes, regenerate its audio and affected shots, not the full episode.
- Parallelize safe work: Scout can tag the next batch while audio runs. Once camera layout and asset versions are locked, assemble independent shots in separate files. Use one assembly job for the final edit.
- Stop a job for an unresolved asset, failed render, unclear voice rights, or a paid service. Reuse passing outputs. After one failed repair, report what needs a real decision instead of looping.
- Keep two review points in the pilot: approve the reusable character/rig, then check the rough animatic. When a format passes, batch up to three episodes per run and send a short summary with previews.

## 4. Make the tools small

**Channel Scout**: Accept supplied clips and accessible metadata. Transcribe from the audio, tag speaker/cut/beat, and compare posts within the same channel, format and age range. Include low performers. Public views show relative reach, not retention or why a beat worked. Start with five reference clips to check tagging; expand to 30–50 per channel after a consistent first pass.

**Shorts Director**: Read only the abstract beat map. Generate a new premise, script, and shot plan. A pilot can compare a 35–45 second cut with a 55–65 second cut, but only if the longer version earns the added beat. Do not force one target length across formats.

**Shorts Producer**: Run voice → Blender → captions → export from a versioned manifest. Store fields for episode ID, rig/set revisions, audio paths, FPS, and shots. Each shot needs an ID, start and end frame, camera, action, expression, dialogue IDs, and prop state. Validator rejects missing inputs, gaps in the edit, and reversed frame ranges.

## 5. Test order

The first test is the [1:1 Santa Sahur BBL benchmark](first-test-bbl.md). Complete that private reference comparison before the two original reuse tests below.

1. **Smoke test:** Open the Blender scene, move the head and arms, blink, and switch face shapes. Produce a short Eevee viewport preview on the cloud computer; do not switch to Cycles or another Blender render method without Reid’s approval. If cloud Eevee is unavailable, keep the editable scene, timing and validation moving and report the render blocker separately.
2. **One complete skit:** Two leads, one room, four to six shots. Deliver a 20–30 second pilot to test staging. Review the hook, camera changes, expression timing and final reaction. Export 1080 × 1920 MP4 and separate captions; use a lower resolution for review.
3. **Prove reuse:** Make a second, different skit with the same rig and room. Change one line and one shot without rebuilding the rest. Log time to first preview, render minutes, editable-shot turnaround, repeat errors and any per-clip cost.
4. **Pick a scale target from measured results:** Batch only after a second episode passes with no new character modeling. Start with three originals in review, not an automatic posting schedule. Use retention around the hook, reversal and payoff from Reid’s own releases to choose future lengths.

**Out of scope for the first build:** paid credits, cloud GPUs, a custom website, automatic posting, rewriting competitor transcripts, and a large cast. Flashloop can be a later one-clip baseline if Reid wants it, not a dependency.
