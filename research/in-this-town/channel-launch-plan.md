# Oddtown: YouTube Shorts launch plan

**Recommendation:** Launch with original, self-contained animated mysteries in a recurring small town. One impossible rule per episode, one character who has something to lose, and a payoff that happens on screen. Assume English-language, U.S.-first distribution as a starting point, not a measured audience. Do not brand the channel around AI or Roblox; viewers are coming for the story.

## What the repository says

Snapshot: [index.csv](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/index.csv) and [PROGRESS.md](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/PROGRESS.md), pinned to the reviewed dataset. View counts were observed Dec. 15, 2026.

| Measure | Result |
|---|---:|
| Candidates, not reviews | 5,000: 1,075 TikTok, 3,925 YouTube |
| Completed media reviews | 600, all TikTok; 599 rated |
| Qualified for analysis | 554 distinct in-format TikToks, 97 creators |
| Excluded completed posts | 37 duplicates, 8 off-format, 1 unconfirmed |
| Editorial ratings | 511 Good, 43 Bad |
| Qualifying total runtime | 12 h 17 m 50 s |
| Median views | 5,200 overall; 4,700 Good; 25,800 Bad |
| Reach upper tail | 136 ≥100k; 52 ≥1M |
| Creator comparison | Good median higher in 10 of 18 creators with both labels; median Good-to-Bad creator ratio 1.125 |
| Creator + age comparison | Good median higher in 9 of 18 matched cells (17 creators); median ratio 1.012 |
| Median runtime | 75.7 seconds; 295/554 (53.2%) were 60 to <90 seconds |

| Duration | Videos | Median public views |
|---|---:|---:|
| <45s | 20 | 420 |
| 45 to <60s | 57 | 2,300 |
| 60 to <90s | 295 | 8,200 |
| 90 to <120s | 174 | 4,350 |
| ≥120s | 8 | 220,950 |

**Read this correctly.** A Good rating is an editorial judgment, not a reach prediction. The two versions of the same midnight-bus story recorded [681,000](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7715932925140733217.md) and [409](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7716244500061965582.md) views. That is about 1,665× apart, not proof of a distribution cause. Keep posts separate when comparing reach, but count their story once. The 120s+ cohort is too small to call a length winner. No reviewed YouTube videos, retention curves, viewer country, or RPM are available. The sample is access-selected and not controlled for age or distribution. View counts do not establish an optimal length, a growth guarantee, or a monetization forecast.

**How to reproduce.** Filter the pinned index to `review_status=reviewed`, `format_fit=Core`, `rating in {Good,Bad}`. Treat duration and views as numeric; the 554 all have positive view snapshots. Use medians, and count exact half-open runtime bins. For matched creators, join the [queue](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/queue.csv) on index `(platform,video_id)` to queue `(platform,platform_id)`; require both labels, calculate their medians separately per creator, then count positive comparisons and take the median of the 18 ratios. For the age-stratified rerun, subtract the queue’s UTC post date from the view observation date and group by creator plus age: 0–2, 3–7, 8–14, 15–30, 31+ days. Compare medians only where both ratings occur. The 9/18 split is descriptive and the age bands do not control other differences. Keep the excluded review statuses and counts separate from the eligible set. This analysis does not resume queue collection.

## What to borrow, and what to leave

These are purposively selected examples from the timed review notes, not fresh watches or corpus-wide prevalence estimates.

- **Show the rule, then turn it into the solution.** [Two thousand Adrians](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7709892379385416974.md) (20.6M) uses a learned reflex to expose the impostor. [A rare name worth repeating](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7712482559254400286.md) (17.4M) demonstrates the money rule through failed attempts before the audible reversal. The same craft can appear at low reach: [Slippers for the ticket seller](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7713706365776186657.md) (340) returns to an earlier prop for its final joke.
- **A tease is fine after a payoff.** [The first cloud across the line](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7710482587533266189.md) (8M) shows the promised-but-impossible weather change before withholding a larger answer. [Oliver’s last notebook entry](https://github.com/RHS059/ai_slop/blob/1ca42836f370295b2276b057f437b8f4e6cd0251/research/in-this-town/story-beats/tiktok/7713242059687152935.md) (1.4M) withholds both the promised choice and its effect. Close the immediate question in Episode 1; don't cut on the decision.
- **Build a visual signature, not copies.** Reuse the town, cast rig, props and grade. Vary the rule, cause and effect, character dilemma, resolution, animation and blocking. Do not reuse source scripts, recordings, characters or models. Monetization is not assumed; see [YouTube’s originality policy](https://support.google.com/youtube/answer/1311392).

## Channel name and copy

| Candidate | Why it fits |
|---|---|
| **Oddtown Dispatch** | A repeatable series title for reports from the same strange place. |
| Elsewhere County | Room for bigger stories outside one street. |
| Sideways Borough | More city-specific and surreal. |
| Town Out of Order | Comedic and immediately signals the premise. |
| Strange Local | Compact and flexible, though less explicitly a story world. |

**Final display name:** Oddtown. **Registered handle:** `@OddtownDispatch`. The channel was created on Dec. 18; no videos were published at setup. Trademark clearance was not checked.

**Slogan:** One town. Something’s always off.  
**Description:** Original animated stories from a town where the rules don't work like ours. Meet the neighbors, watch one strange rule turn an ordinary day upside down, and see what they do about it.  
**Banner:** ODDTOWN / One town. Something’s always off.

## First Short: Every Lie Moves the Exit

[Production script v1](oddtown-episode-01-script.md) supersedes the dialogue and rough timing in the original beat sketch below.

**72 seconds, 9:16.** At town hall, every lie spoken inside moves the exit one wall clockwise. When her brother gets stuck behind the clerk's rolling shutter, Mara puts that rule to work. The town looks ordinary until the architecture moves.

| Time | On-screen action |
|---|---|
| 00:00–00:04 | A cracked glass nameplate sits beside Mara. “I didn’t touch it.” The exit frame slides one wall clockwise with a bell. Both are readable in the same opening shot. |
| 00:04–00:15 | The clerk answers a question truthfully; the exit does not move. A second lie advances it one more wall. In a short overhead insert, show the four positions and establish that the remaining clockwise position is inside the clerk’s booth. |
| 00:15–00:26 | Mara’s brother stoops inside the booth for his fallen ticket. The closing-time shutter jams shut. We see him safely behind it, with the street visible beyond the exit’s current position. |
| 00:26–00:40 | Mara tries the shutter; it stalls. She looks from the booth's empty exit position to the current frame. Confirm their spatial relationship in one wide shot. |
| 00:40–00:53 | Mara faces the clerk and says, “I absolutely hate my brother.” The known lie moves the exit to the booth. Her brother steps outside. Hold long enough to show him through the street-facing window. |
| 00:53–01:05 | Mara admits she broke the nameplate. The exit stays put. Her brother holds up the ticket from outside: the reason he went into the booth. |
| 01:05–01:12 | Callback: “I definitely know how to pay for that,” Mara says. The bell dings and the door moves back into the lobby. Cut on the clerk's look, not before the action. |

**Production:** Use one hall set with a booth and a street window, three humanoid instances from the original reusable rig, four registered door marks, and five small props: nameplate, ticket, counter, shutter, bell. Use a persistent gold EXIT frame and warm bell cue, neutral municipal green walls, and an unmoving wide camera for the first and rescue moves. Use Kokoro v1 with distinct voices and verify visible closed-mouth consonants in final playback. Record the final cut only after a muted viewing confirms the rule and the release without narration. No borrowed models, lines, voices, or music.

**Shelf packaging:** Primary cover is a door caught between walls, Mara reaching after it, butter-yellow EXIT on dusty teal, red accent only on alarm, intrigue; copy: **THE EXIT MOVED**. Alternate 1: brother behind a shutter, illuminated empty exit outline, warm orange against midnight blue, concern; copy: **HE CAN’T GET OUT**. Alternate 2: Mara and the cracked nameplate, gold arrow toward a shifting frame, plum with cream, comic disbelief; copy: **ONE TINY LITTLE LIE**. All are 9:16, existing story moments, with phone-size readability checks.

### Packaging bench

| Candidate title | Characters |
|---|---:|
| Every Lie Moves the Exit | 24 |
| The Door Moved When She Lied | 28 |
| She Lied to Bring the Exit Back | 31 |
| One Lie, One Wall Over | 22 |
| The Exit Was Here a Second Ago | 30 |
| She Needed the Door to Move Again | 33 |
| The Town Hall Exit Never Stays Put | 34 |
| The Only Way Out Was Another Lie | 32 |
| Her Brother Was Behind the Wrong Wall | 37 |
| A Door That Listens for Lies | 28 |

**Description, first two lines:**  
An original 3D animated short about a town hall where every lie moves the exit.  
Mara has to get her brother out before the clerk shuts the building for the night.

**Backend tags:** animated short, 3d animation, original animated story, animated mystery, short animated film, strange town, town hall mystery, sentient door, moving exit, magical realism, fantasy short, sibling story, visual storytelling, odd town mystery, oddtown dispatch.  
**Hashtags:** #AnimatedShort #AnimatedMystery #OddtownDispatch  
**Chapters:** Beat timings above are planning markers, not final YouTube chapters; this pilot does not need chapters.

## First publishing tests

1. Produce one Short first, not a 90-day animation backlog. Before publishing, ask a few viewers who have not read the script to explain why the door moved and how the brother got out. If either answer is unclear, fix staging before touching the title.
2. Record YouTube Studio's **Stayed to watch**, engaged views and retention after 48 hours and seven days, subject to sufficient data. Mark the first lie, the shutter closing, the rescue, and the tag in the retention curve. Record TikTok separately at comparable age if cross-posted. See [YouTube content metrics](https://support.google.com/youtube/answer/12220281).
3. In the next two originals, test roughly 55–60s and 75–85s with a comparable opening promise and the same visual quality. Track production hours along with attention. Different stories won't isolate a duration effect; use the results to choose what to test again, not to declare an optimum. Don't assume audience location or RPM from public counts.

## Reusable Codex skills

Invoke from the repository root: `$youtube-niche-strategy`, `$youtube-channel-brand`, `$youtube-posting-calendar`, `$youtube-title-thumbnail`, and `$youtube-video-metadata`. These plan and package content; the separate `$shorts-video-review` skill remains the research workflow.
