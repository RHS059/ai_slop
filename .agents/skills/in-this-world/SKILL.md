---
name: in-this-world
description: "Use when pointed at the In this World / Oddtown Drive workspace, or asked to plan, write, storyboard, animate, package, revise thumbnails or descriptions, hand off, publish or evaluate one of its Shorts. Covers strange town rules, crossovers, Shorts Studio, Google Flow artwork and existing-post edits."
---

# In This World

Read [00-READ-FIRST.md](references/00-READ-FIRST.md) before project work. When given the Drive root, open its live `00-READ-FIRST.md` first, then `AGENTS.md` and the relevant project state. Use the bundled copy when disconnected. Follow the creator's latest direction. Treat the guide's examples as demonstrations only. Never infer permission to post or schedule.

## Decide what to deliver

1. Identify the episode, latest approved version, requested change, destination and stop point. Use `PROJECT-STATE.json` and `EPISODE-INDEX.csv` for location. Read only relevant assets and production records. Preserve originals, earlier approvals and unrelated work.
2. Coordinate one owner per video. Delegate independent tasks within available capacity. Give each owner a precise deliverable, allowed changes and stopping point. Assign one writer per post or shared index. Pause work immediately on any platform the creator takes over.
3. For a story, use the guide's sections 1–3 and the **Feet Up** example. Deliver a first-frame hook, an early consequence, a clue/payoff map and timed shot list. Test narration. Reuse the model index. Get Drive approval of sets, missing 3D assets and each scene before animating in Shorts Studio. Check joins, acting and the full audiovisual export.
4. For packaging or a metadata edit, use sections 4–5. Match an original portrait Google Flow cover to the story. Use a 1–4 word title when requested and one 1–14 word sentence, relevant lowercase tags and final #inthisworld. Keep production details out of story copy. Preserve separate disclosures and required attribution. Run the checker below. For a file handoff, return one Drive link for matched pairs. For an edit, return the platform result for each field.
5. For an authorized edit or release, follow section 6. Match the existing post by ID, check for drafts and prior releases, keep untouched fields unchanged. Save only what was requested. Stop public release on pending or blocking checks. Accept an explicit successful save. Report a partial success by field and keep pending review distinct from public visibility. Leave other schedules alone.
6. Record outcomes and next action. Use section 7 for requested analytics. Keep private records, recordings and Drive identifiers out of public repositories.

## Run a local check

From this directory, run with Python 3.

```sh
python3 scripts/check_release.py --title 'Feet Up' \
  --description 'Today I finally beat my dog to the bench. #roblox #inthisworld'
```

For final media add `--video PATH.mp4 --cover PATH.jpg` using the actual files with the same name stem and ffprobe installed. Specify `--fps 24` only for an approved 24 fps exception. For description-only edits, omit `--title` and check the new sentence and preserve the original title even if it exceeds the new-title limit. Never rename an existing post to satisfy a local test. The checker is read-only and makes no publishing decision.
