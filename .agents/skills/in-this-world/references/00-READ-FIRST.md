# In This World
## Read first · How to make a Short

**Start with the latest request and the existing episode.** The producer coordinates the work. Give each video one owner. Have that owner return a specific artifact, its location, the decision it needs, and the next action. Work only through the stage requested. Keep the existing Drive root, including its folder ID. Older paths, rig names and search results may still say **Oddtown**.

**Quick navigation** · [Story](#1-turn-the-idea-into-a-story) · [Previews](#2-prepare-and-approve-the-set) · [Animation](#3-record-animate-and-render) · [Cover and copy](#4-make-the-cover-and-write-the-copy) · [Files](#5-package-a-cut-someone-can-actually-use) · [Release](#6-publish-only-the-requested-version) · [Results](#7-learn-from-the-release)

### Find the right starting point

| If the request is… | Read first | Deliver | Stop before |
|---|---|---|---|
| “Pitch the sequel.” | Last cut, episode notes, latest retention by beat | A premise a new viewer can follow, a visual hook and a payoff | Building or publishing |
| “Show me every scene.” | Script, shot list and model index | Numbered Drive previews, including the first frame, with one row per shot | Animating unapproved scenes |
| “Make a test run.” | Approved blocking and the requested test limits | A clearly labeled test. For a greybox pass, use plain materials, captions, ground movement and no music | Treating the test as a master |
| “Finish the animation.” | Approved scenes, selected voices and score | Playable cut, captions, poster and review notes | Public release without authorization |
| “Change the covers and descriptions on YouTube.” | Requested post IDs, original text and matching covers | Two field results per existing post. Preserve titles, visibility and settings | Replacing videos or touching TikTok |
| “I'll upload it myself.” | Approved exports and version history | One Drive link to matched video and cover pairs, plus copy as requested | Opening a new upload or scheduling anything |

Read the project’s **AGENTS.md** and **PROJECT-STATE.json**. Match the episode ID in **EPISODE-INDEX.csv**. Open its manifest and the specific inputs needed. For release work, check **04-planning-and-release/RELEASE-LEDGER.csv** and Studio. If this is a new episode, assign an unused ID and create one folder in the appropriate series under **03-episodes**.

### Divide the work

- For a batch, assign one agent per video and run independent episodes in parallel up to the available slots. Queue the rest. Respect requests to work sequentially. Keep one writer per post and one coordinator for shared indexes.
- For a single video, delegate independent jobs such as finding the approved models, testing the opening line and planning shots. Agree on the episode ID, cut version, timeline, output paths and handoff before work starts.
- Send the latest change to affected owners immediately. If the creator takes over an account, stop pending writes there. Keep useful private work intact. Report accepted changes, remaining work and actual blockers without repeating completed checks.

**Example assignment**

> Own Feet Up, preview only. Use the existing plaza, approved R6 child and terrier. Deliver six numbered portrait stills and a shot table in the episode folder. Show what the dog does on bell three. Flag any missing 3D props. Do not animate or post.

**Expected return** — “Six previews are ready. Shot 5 hides the dog’s tail behind the bench. I temporarily hid the near slat for that camera and included a corrected frame. Awaiting scene approval.” Attach a real link when reporting actual work.

### Where to find the supporting work

| Location | Use it for |
|---|---|
| `01-research` and `05-analytics` | Pacing evidence, timestamped notes and retention by beat. Review the relevant measured result before scripting. |
| `02-assets` | Model index, approved turnarounds, worlds, voices, music and effects. |
| `03-episodes` | One stable folder per episode under town, sonic, crossover or other. |
| `04-planning-and-release` | Production standard, episode manifest template and release ledger. |
| `99-archive` | Historical sources for a specific restoration request. |

## 1. Turn the idea into a story

Write a one-line premise and four short answers. What does the child believe? What makes the rule seem ordinary? Which clue changes meaning? What can the audience see without hearing an explanation?

- **First frame to 3 seconds.** Show the unusual object or action immediately. A key with a number ticking down works before the first word. A city establishing shot can wait.
- **Seconds 4–10.** Show a consequence or failed attempt. If the first shot shows a falling spaceship, keep the danger moving while the character acts.
- **Middle.** Use plain child-level vocabulary and natural sentences. A teacher, a mayor and even the dog can demonstrate the same rule three different ways. Give each a distinct action that will matter later.
- **Reveal.** Repeat the setup from a new angle, change what the viewer understands and let the action finish the thought. Leave breathing room for a reaction. Avoid a narrator explaining what the camera already shows.
- **Length.** 40–55 seconds is a useful starting point for a simple story. Time the actual delivery. Extend for a necessary beat and preserve approved longer cuts.

For a sequel, establish its essential rule again in one line. “My dad taught me a secret knock so I’d know it was him.” Cut “also” when it assumes the viewer saw part one. For a second-person adventure, put the viewer inside a specific decision. “You have 27 minutes to save Earth. Who do you call?” Keep the character’s problem central.

### Example of a setup that pays off

| Innocent explanation | What to stage | What the viewer later sees |
|---|---|---|
| Dad whistles because he’s bad at counting. | Show the girl tucked inside a box. Establish Dad far down the street. | A patrol turns away from the box and walks toward the whistle. |
| The dog loves playing chase. | Show him bark and bolt around the corner. | A patrol follows him. Captives pass in the opposite direction. |
| The password is a silly breakfast answer. | Establish the correct response in daylight. | A familiar voice gets it wrong. Hold the eyes in shadow before the figure steps forward. |

**Repair test.** Watch with the audio off. If Dad appears beside the box or the patrol never turns, the distraction does not work. Restore geography with a wide shot and show the change in direction. No extra line of dialogue will fix the blocking.

## 2. Prepare and approve the set

1. Check **02-assets** and the current model index. Reuse the reviewed model, rig, scale, materials and voice source. Look at the actual orthographic images before modifying a face, collar or pose.
2. For a missing asset, use approved references in Google Flow for aligned front, side, back and three-quarter views. Build a real 3D model at the quality of adjacent assets. Check symmetry, silhouette, bevels, joints and texture scale. Keep the old version. Put the new model, previews and usage notes in Drive and any permitted source in the project repository. Update both indexes with the same version and status.
3. Show the whole set and distinct camera locations first, then cast and props. For a new world, include a layout and high-resolution views of each point of interest. For an existing set, show the actual route through it. A single picture of the plaza cannot establish the far end of a chase.
4. In Shorts Studio, stage every shot as a numbered portrait preview. Include time, camera, action, visible clue, sound and the proposed cut. Upload the sheet and individual frames to the episode folder in Drive. Get scene approval before animating. Reuse prior approval for unchanged material.

**Set continuity.** Station Square connects the plaza, downtown streets, raised expressway, waterfront loop and hotel path to the beach. Change time of day in the same world. The Egg Carrier interior sits below it in its own skybox. Use the layout to preserve screen direction. Hide a camera obstruction only for the affected shot and restore it at the cut. Keep a prop visible if it actually conceals someone in the story.

**Look.** Use 3D scenery, crowds and props. Bake ambient occlusion into static surfaces and prop textures. Keep moving hands, doors and briefcase lids free of baked-in contact marks from another pose. Avoid global screen-space occlusion. Use natural night lighting and matte roads. Reserve distant smoke or fog for the attack at night. No daytime haze or striped sun. Use shop-specific lettering, parallax windows, a readable silhouette and restrained rim light.

## 3. Record, animate and render

- Test the first narration sentence early with the approved voice. Once it works, record the rest one sentence at a time with consistent settings. Listen for timing, pronunciation and voice drift. Keep raw clips and the assembled track. Resolve a rejected or missing recording openly. Preserve approved samples.
- Use the existing Sound workflow for a new audible story cue. For an ordinary town story use the approved drumless theme. Use the character theme for solo villain scenes and reserve the combined arrangement for a crossover. Place the transition on the reveal and listen through the cut for music dropping out. Keep related music together in the shared Music folder.
- For an authorized Eggman appearance, cue the saved entrance sample once, on the first visible appearance. A logo or offscreen voice does not trigger it. Keep the laugh separate. Use the approved head placement and existing grin. For the silhouette laugh, let him recline into shadow, retaining the blue lenses and teeth. Use Classic Egg Pawns for contact, Cannon for patrol duty and E04 for the hovercraft.
- Time movement to the approved voice track. Keep R6 hands block-shaped while carrying or knocking. Move the object with the grip. Check planted feet, eyelines, blinks, reaction delays and the actor who is listening. Give the teacher, mayor and dog a reason to move. Use the appropriate approved character rig for each role.
- Render a short test through the most difficult cut. For full production use vertical 1080×1920 at 60 fps unless the approved project has a different specification. Use a deterministic timeline and distribute non-overlapping frame ranges across workers. Keep camera, seed, lighting, simulation state and frame numbering consistent.
- For a 62-second cut at 60 fps, start at zero and include both endpoints. Assign **0–1239**, **1240–2479**, **2480–3719**. Require 3,720 distinct contiguous frames. Check both sides of each join. Render at the correct time offset, with preroll for any stateful effects. Combine in numerical order and mux continuous audio once.
- Review the actual export on a phone-sized screen, first muted for the visual story and then with sound for sync. Check frame zero, subtitle clearance, eye artifacts, intersections, prop contact, joins, the final frame and uninterrupted audio. Save the specific defect, fix and affected frames. Re-render only the affected range when safe.

## Worked example · Feet Up

This hypothetical 62-second Roblox Short starts as a playground game. The last 23 seconds have no narration.

### Start with a request

> Make a story about a kid who thinks the whole town plays the floor is lava. Give her a teacher, a mayor, and a dog who’s better at it than she is. Let me see why they play before she figures it out.

### Write the kid’s version

**0–8 seconds**

“In this world, everybody plays the floor is lava. Even on school days.”

**8–15 seconds**

“When the clock starts ringing, you’ve got till the third ding to get your feet off the ground.”

**15–28 seconds**

“My teacher hangs from the monkey bars. The mayor sits on the fountain and sticks his shoes straight out. Even Pickle knows how to play. He takes my whole bench.”

**28–39 seconds**

“Today I finally beat him to it. I got both feet up by the second ding. Shoes don’t count, right?”

### Preview the shots

Stage one plaza with the monkey bars on the left, the fountain in the middle, and the bench on the right. Use one narrator with a child’s delivery. Show the examples as memories so the audience hears exactly three bells during today’s round.

| Time | Picture and camera | Sound |
|---|---|---|
| 0–8s | Open inches above the bench. Pickle’s paws land on either side of the lens. Pull back to reveal a tiny dog sprawled across all three seats. | Two soft thumps. The drumless theme starts. |
| 8–15s | Tilt from the girl’s red high-tops to the clock. Three little brass bells hang under its face. | Playground chatter under the rule. |
| 15–28s | Three quick, low shots. The teacher tucks her heels up, the mayor lifts his loafers, and Pickle vaults over the girl’s knees. | Bar squeak, fountain splash, happy bark. |
| 28–39s | Wide shot of today’s race. The girl scrambles onto the bench. Pickle squeezes in. Follow her loose left sneaker down to the paving stones. | Bell one at 28s. Bell two at 34s. Music stops when the shoe lands. |
| 39–54s | Bell three. Track a wet black hand sliding out of a drain. Repeat the three low angles. Fingers miss the teacher’s heels, pass beneath the mayor’s soles, then close just as Pickle whips his tail up. | Bell at 40s. Repeat the squeak and splash. Pickle goes quiet. |
| 54–62s | Stay at shoe height. The hand drags the sneaker through the grate. Cut to the girl slowly pulling her socked foot against her chest. | Rubber scrapes iron. One small gulp. |

### Check the reversal

If the hand looks like it’s chasing a shoe, hold each near miss a little longer. The hand should reach for all three players before it finds the sneaker.

### Package the Short

**Description**

Today I finally beat my dog to the bench. #roblox #inthisworld

**Google Flow cover prompt**

Vertical 9:16 polished 3D Roblox portrait. A startled girl in blue overalls leans beside a scruffy terrier on a green park bench. One loose red high-top tumbles toward the lens. Golden afternoon rim light, deep teal sky, soft clock tower behind them. Keep both faces and the shoe inside the central portrait crop. No text, drain, monster, or visible danger.

## 4. Make the cover and write the copy

**Prepare the artwork before the post.** Pick a clean frame of the protagonist and the actual story prop. Use the approved turnaround too if needed. Sketch the composition first. Use Google Flow in still-image mode, with a portrait 9:16 canvas. For multiple videos, each owner makes and checks their own image. Match costume, skin tone, hair, prop markings and setting. Download the original image.

- Fill the central crop with one readable face and one decisive visual clue. Use a color gradient behind the silhouette, contrasting rim light, a distinct foreground and a quiet background. Test a small profile tile and the full portrait. Preserve the first-frame promise. Keep the villain or solution out of a mystery cover.
- Remove captions, watermarks, social UI, irrelevant signage and extra fingers. Allow meaningful text on story props. If the key says 2 on screen, it should say 2 on the cover. Compare the JPEG with the frame side by side.
- **Example input** — A girl hears her dad at the front door. A viewer knows she should knock back.
- **Expected cover** — Close-up of the girl’s raised block hand in front of a teal door, warm light behind frosted glass, a familiar face barely visible. The viewer wonders why she hesitates. Showing the mechanical face gives away the answer.

Write a title of **one to four words** and **one sentence of at most 14 words**. Put only relevant lowercase hashtags after the sentence and end with **#inthisworld**. Count the sentence without the tags. Use the title field separately where available. Leave an existing title alone when the task only changes descriptions and covers.

| Example title | Ready-to-paste description |
|---|---|
| Dad, Keep Counting | Dad promises to count to thirty, so why does he whistle at eight? #roblox #sonic #eggman #inthisworld |
| The Third Knock | Dad always knocks twice, but tonight I’m scared to knock back. #roblox #sonic #eggman #inthisworld |
| The Infinite Key | Every key runs out of uses except mine. #roblox #inthisworld |
| Black Arms Invasion | Would you trust Shadow to save Earth from the Black Arms? #sonic #shadow #eggman #inthisworld |

Keep production notes, rig credits, tool names, assistance language, links and repository details out of story copy. Maintain provenance in the production record. Check license requirements before use. Where public credit is required, arrange a compliant accessible location and record it. A private note alone cannot serve as public attribution. Handle applicable platform disclosures through the appropriate controls. Do not change those controls during a copy-only edit.

## 5. Package a cut someone can actually use

- **Working folder** — Keep the script, numbered shots, character and set versions, editable source, voice lines, mix, preview link, captions, tested export, cover, checks and approval in the existing episode folder. Move superseded working copies into review history. Preserve all approved originals.
- **Handoff folder** — Under the existing project, give each final pair the same number and name, for example `09 - The Third Knock.mp4` and `09 - The Third Knock.jpg`. Put one approved cut and its matching cover per story in the requested delivery folder. Keep variants, caption tracks and review copies separate unless requested. Give the creator the direct link.
- **Version check** — The standard Third Knock is 119 seconds. A 58.75-second alternate edit is a different deliverable. Even a 119-second review copy can have different bytes. Match the manifest hash before choosing. If the transfer tool cannot carry a large file, use a supported Drive file upload for the unchanged original. Check for an existing transfer before retrying.
- **Index** — Record the stable episode ID, version, source and output links, original filename, checksum, duration, frame rate, current stage, approvals and next action. Update the asset index only for real asset changes. Keep private media, manifests and review links in Drive. Commit only permitted reusable sources and public instructions to the existing repository.

### Check the candidate

From the installed skill directory run the included Python checker. For the project checkout, start in `.agents/skills/in-this-world/`. Python 3 suffices for copy. Media inspection also needs ffprobe.

```sh
python3 scripts/check_release.py --title 'Feet Up' \
  --description 'Today I finally beat my dog to the bench. #roblox #inthisworld'
```

Expected output includes `"copy": "passed"`. For a real pair, use the same command with the matching title and description and append `--video "09 - The Third Knock.mp4" --cover "09 - The Third Knock.jpg" --fps 24` with the actual paths. Use 24 only when the approved master calls for it. The default is 60. Omit `--title` for description-only edits. For a media-only handoff omit both copy arguments. The checker reports dimensions, audio, duration, frame rate and hashes. It cannot judge the storytelling, match the art to the scene, confirm rights or grant approval.

| Failure | Action |
|---|---|
| Two sentences, a five-word title or tags after #inthisworld | Rewrite just the failed field. Run the checker again. |
| Static dark outline follows a hand or appears inside a moving briefcase | Disable screen-wide occlusion. Check the material bake, open and closed, in the same light. |
| Audio drops when the antagonist appears | Solo the stems, fix the transition or gain automation, remux once and replay both sides. |
| The approved export and the upload candidate differ | Locate the matching bytes. Keep the candidate private and preserve the approved export. |

## 6. Publish only the requested version

**A handoff, a metadata edit and a release are separate jobs.** Treat the current creator instruction as the scope. Approval for one episode, platform or visibility does not extend to another. Leave paused automations and existing schedules alone. If the creator takes over TikTok, deliver the files and leave TikTok alone.

1. **Match the destination.** Check the channel or account, platform, exact post ID or approved cut, and requested visibility. Look for existing posts, drafts and in-progress uploads. Search the ledger and the live list. Resume an exact match. Do not upload a duplicate.
2. **For an existing post**, open its details by ID. Match the story to the cover. Change only the requested fields. Preserve title, audience, visibility, disclosures and user edits. On YouTube use the thumbnail upload control or the existing thumbnail’s change control when offered. Inspect the staged picture and copy before Save. Never re-upload a video to change a thumbnail.
3. **For a new authorized release**, stage the final video, chosen cover, description and supported caption track together. Confirm settings and run the available music, copyright, restrictions and content checks before public release. For a pending or blocking result, leave the draft intact, report the specific issue and wait for the required decision. Do not dispute, recut or swap audio on your own.
4. **Accept a clear success message once.** For a metadata edit, a saved confirmation covers the saved change. A pending review remains pending. For publication, distinguish upload acceptance from public availability. Record the actual status, URL, ID, time and any outstanding check. Inspect further only for ambiguity, errors, partial saves or a requested playback test.
5. **If a save fails**, preserve staged work and inspect what actually persisted. A combined save can leave the description live and the old cover in place. Retry only the missing field if supported. If verification is pending, record the blocker and retain the correct artwork. Avoid repeatedly hitting Save or performing account verification.

**Hypothetical outcome for an existing Short** — “Feet Up · description saved · cover unchanged · account verification pending · next action is a cover-only change on the existing post when available.” Keep its original ID and the matched JPEG in the private ledger. No new post is needed.

## 7. Learn from the release

When analytics are in scope, compare equivalent ages, typically 24 and 72 hours. Record how many viewers stayed, average seconds viewed, percentage viewed, reach at the key beats and subscribers per thousand views. Label missing or delayed results. Compare a 119-second story by time and beat as well as percentage. Do not treat a replay as a new person.

**Example input** — Viewers stay for the first three seconds but drop during a six-second explanation.

**Next experiment** — Replace the explanation with the child’s first failed attempt. Keep the narrator, score, approximate duration and cover treatment consistent. Compare reach at second ten before attributing the difference to the rewrite.

## Handoff checklist

- [ ] Identify the episode, approved version, assignment and current stopping point.
- [ ] Link the first frame, scene previews and any approval still required.
- [ ] Record the exact video and artwork pair, QA results and remaining exceptions.
- [ ] Include the title and paste-ready description when requested.
- [ ] Report each platform’s actual outcome separately. Keep blocked fields explicit.
- [ ] Save the next action in project state and hand back the shortest useful link.
