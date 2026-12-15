# Astra handoff: In This Town video research

**Goal:** Review at least 1,000 unique source videos in the rule-led, Roblox-style story format. Use the two links in [the smoke-test seed](../research/in-this-town/seed.csv) as the definition of the genre. Generic Roblox roleplay, compilations, tutorials and unrelated couple skits do not count.

## Inputs and setup

- Download the `In-This-Town-Research-Corpus.xlsx` workbook from the ChatGPT conversation and put it in your working directory. It is the discovery queue, not a completed watch log.
- Clone `RHS059/ai_slop`, then invoke [`$shorts-video-review`](../.agents/skills/shorts-video-review/SKILL.md). Run one coordinator and assign a stable worker name per Astra agent. Install or make available Python 3.10+, FFmpeg and FFprobe; use openpyxl for XLSX. If doing local speech recognition, load an approved local faster-whisper model. Use yt-dlp only for approved public downloads that aren't restricted; no cookies or sign-in workarounds.
- Start with the seed and an authorized local copy of each reference, or its approved public download. Then run a 10-video pilot. Include a low-view and a high-view comparison, assign at least two clips to independent second reviewers, and reconcile disagreements before launching the long run.
- Start on a shared work directory. If running on separate machines, assign shards by the skill’s deterministic sharding rule and collect disjoint results. Workers don't push directly to main. The coordinator integrates verified outputs in batches.

## Commands

From the repository root:

```bash
PY=".agents/skills/shorts-video-review/scripts/review_queue.py"
RUN="$HOME/shorts-research-private/in-this-town"
python "$PY" --work "$RUN" seed research/in-this-town/seed.csv
python "$PY" --work "$RUN" claim --worker astra-01 --id youtube-i867Pzg7hrU
python "$PY" --work "$RUN" prepare --worker astra-01 \
  --id youtube-i867Pzg7hrU --file /path/to/authorized-copy.mp4 \
  --rights "User-supplied research copy"

# Inspect playback.mp4 and audio.wav or use the timed contact sheets.
# Write actual transcript, visual observations and beats using review-record.md.
python "$PY" --work "$RUN" finish --worker astra-01 \
  --id youtube-i867Pzg7hrU --review /path/to/completed-review.json

python "$PY" --work "$RUN" seed In-This-Town-Research-Corpus.xlsx --core-only
python "$PY" --work "$RUN" claim --worker astra-02 --limit 10
python "$PY" --work "$RUN" export --out "$RUN/results.csv"
```

Repeat prepare, review and finish for each claim. If a post cannot be obtained, record the access or permission failure with `block` and pull the next item. Do not replace footage review with a title or caption page. If available, published captions can help identify names, but the transcript must come from the actual audio. For a silent clip, record visual beats and mark no speech. Count completed media reviews, not catalog rows or blocked posts, toward 1,000.

## Where to upload results

This GitHub repository is public. The coordinator should commit originals and permission-cleared material only.

| What | Location |
|---|---|
| Original beat notes and a keep/skip rating | `research/in-this-town/story-beats/<platform>/<video-id>.md` |
| A transcript the uploader owns or has permission or a license to redistribute | `research/in-this-town/transcripts/<platform>/<video-id>.vtt` or `.md` |
| Video URL, evidence state, view snapshot, and public/private transcript status | `research/in-this-town/index.csv` |
| Batch methods, coverage, and actual completed count | `research/in-this-town/batches/<yyyy-mm-dd>-<batch-id>.md` |
| Raw movie files, audio, rendered contact sheets, full transcripts without redistribution rights | Keep in the private run directory. For cross-computer sharing, use a private workspace approved by the user. **Never commit these to this public repo.** |

Use `youtube` and `tiktok` as the platform folders. In the index, point to the original post and keep a local transcript status, not a private file URL or path. If a public transcript already exists, link to it rather than copying it. Do not put private source paths, cookies, tokens or browser profiles in the repo. Set a transcript’s source URL and redistribution basis in its frontmatter or the index before publishing.

For each batch: include exact clip counts, time ranges, known repost/series groupings, number of ratings, and blocked reasons. The coordinator should scan the staged diff for raw media and non-redistributable transcripts before pushing. Public counts go into analytics as point-in-time views, not retention. Compare like-aged posts within the same platform and, when practical, within the same creator. Use the full-watched cohort for narrative conclusions.
