---
name: shorts-outlier-analysis
description: Find breakout YouTube Shorts in a niche using the last 30 Shorts per channel, compare winning formats with weaker uploads, and turn evidence into original stories or a posting calendar. Use for Oddtown, Roblox town stories, faceless channel research, or requests to replicate the TubeAlfred median method.
---

# Shorts outlier analysis

## Collect a defensible sample

1. Establish the niche, language and date of capture. For Oddtown, start with smaller English channels telling narrated animated stories around a strange rule. Seed discovery with @OddTownParadox, @InThisTown-q5v, @rilohere and @FriendBobN1. Verify current relevance, search for new small creators, and explain the size criterion. Use subscriber counts for context and tie-breaking.
2. Use TubeAlfred if connected, or public YouTube Shorts tabs sorted by Latest, vidIQ or authorized exports. Verify the channel identity and content type. Collect the latest 30 distinct public Shorts per channel in newest-first order. Skip long compilations, live streams, ads, and pinned placements out of order. Include weak and recent uploads. For an explicit all-uploads replication, also run that dataset separately and label it.
3. Preserve title, canonical video URL, channel handle, views, capture date, source link, subscriber snapshot and, when visible, upload date and duration. Convert rounded counts like 1.2M to integers and label their precision. Keep missing dates unknown. Use one consistent snapshot per channel and disclose any gaps, missing uploads, indexing lag or rounding. Never estimate a baseline from popular search results alone.

## Score and check

Prepare a UTF-8 CSV with channel,title,views,url and optional evidence columns. Use integer views, one row per unique Short and newest first for each channel. Run the bundled script from this skill folder.

    python3 scripts/score.py input.csv scored.csv

Divide views by the channel median of the latest 30, including the Short being scored. For 30 values average the 15th and 16th sorted counts. Compare before rounding. Below 1× is below typical, 1× to under 2× typical, 2× to under 5× a winner, and 5× or above a breakout. Count breakouts within the total reaching 2×. Report partial groups separately. If the median is zero, show that limitation and exclude the group from ratio rankings.

Check row counts and one score by hand. Show the median, sample size, 2× and 5× counts, and share of views from the biggest hit. Prefer repeatable results across several small creators. A high multiple alone cannot establish why a video took off. Compare equal-age snapshots such as first seven days where available, otherwise label lifetime views and flag very new posts. Avoid claims about private retention or engagement without first-party data.

## Find ideas and test them

- Compare each top performer to a lower-scoring upload from the same channel, close in age, subject and length. Distinguish observations from title-only hypotheses. Inspect available footage or transcripts before making claims about pacing, narration, animation or editing.
- Tag the whole sample for story premise and presentation. For example, cross future information, impossible places and unfair rules with a narrated scene, a countdown, a visible message or a reveal through action. For each cell show attempts, winners, breakouts and unique channels. Mark unknowns. An empty cell is untested in this sample. A crowded cell without hits is a different result.
- Propose original concepts using the pattern with different plots, wording, characters and payoffs. For Oddtown open with “In this town,” demonstrate the rule immediately, give one character a costly choice, and resolve it visibly. Include a first shot, escalation, earned ending, assets and a measurable hypothesis.
- For a requested weekly plan, check the calendar, user timezone and cadence. Rotate themes across proposed times. Include production feasibility, review checkpoints and backup choices. Separate planning from scheduling and publication.
- Report concise ranked findings with dated sources and direct video links. State what might change the recommendation. For posted Oddtown tests, review comparable 24-hour and seven-day figures for views, engaged views, stayed-to-watch rate, average percentage viewed and subscriber conversion. Record the sample window and revise the next plan on evidence.
