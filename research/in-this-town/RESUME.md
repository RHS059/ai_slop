# Resume the 5,000-video review

One coordinator owns publication. Reuse the active private run and its claims when available. If it has ended and its private files are unavailable, rebuild from a single immutable GitHub commit. Never seed the entire queue over existing work.

## Recover the open IDs

Use a clean checkout. Alternatively, get the exact 40-character head SHA of the destination branch and fetch these five files at that SHA, preserving their paths.

- [Queue](queue.csv), [index](index.csv) and [checksums](checksums.sha256)
- [Review queue](../../.agents/skills/shorts-video-review/scripts/review_queue.py) and [restart helper](../../.agents/skills/shorts-video-review/scripts/resume_batch.py)

For this smaller snapshot, verify each file against its GitHub blob ID and supply `--base "$SHA"` on both `seed` and `stage`. The checksums cover the two CSVs and each previously published review, so prior notes need not be downloaded again. Read the [review procedure](../../.agents/skills/shorts-video-review/SKILL.md) and [record format](../../.agents/skills/shorts-video-review/references/review-record.md) before starting.

```sh
RUN=$(mktemp -d)
S=.agents/skills/shorts-video-review/scripts
python "$S/resume_batch.py" seed --work "$RUN" --recover
```

Only use `--recover` once the prior team has stopped. It requeues interrupted posts in addition to unattempted ones. Reviewed posts always stay closed. A blocked ID needs new authorized access and explicit `--retry platform-id` on both commands. Keep every ID as text. Use unique worker names and atomic claims on a shared private filesystem.

## Review one clip at a time

1. Claim one ID. Acquire only the current authorized clip. Do not prefetch. Keep all temporary video, audio, sheets and motion extracts inside that job’s dedicated `download`, `evidence` or `inspect` directory. Respect login and other access boundaries. Block inaccessible posts with the actual reason.
2. Inspect the entire clip and its audio, transcribe speech privately, and write timed visual evidence and original story summaries. Check the hook, first turn and final cut. Judge causal logic and payoff independently of popularity. Have a second reviewer check the first batch per worker and one in ten thereafter during review. Use sealed text evidence after cleanup and identify this as a record check.
3. After `review_queue.py --work "$RUN" finish` or `block`, **immediately** run the command below before claiming another post. This verifies a completed review, records private hashes and removes the three scratch directories. Check for leftover media on interruption or failure. Keep only text and receipts. Never move or copy any footage, audio or sheets into Git.

```sh
python "$S/resume_batch.py" cleanup --work "$RUN" --id "$ID"
```

Review flags and compare likely reposts across batches. Record exceptions in a private `$RUN/fit.json` object keyed by full job ID with value `Off-format`, `Duplicate` or `Unconfirmed`. Only distinct, fully reviewed, in-format videos qualify. Keep exclusions and blocked IDs visible. Track replacement needs separately without overwriting any prior post.

## Stage and publish

```sh
python "$S/resume_batch.py" stage --work "$RUN" --out "$RUN/drafts-001"
```

For an existing private run whose coordinator stores deletion receipts separately, add `--receipts "$RECEIPTS"` to `stage` with the verified receipt directory. Stage between completions so each finished job has a cleanup receipt. The helper checks the joined IDs, URLs, evidence, time coverage and receipts, then writes a proposed index, checksums, new story notes and a **private** manifest. A draft alone does not establish a review. Inspect every proposed publication for correct story logic, original wording, correct exclusions and absence of private details. Preserve prior rows and notes. Add a dated batch summary and refresh [progress](PROGRESS.md) from the index. Preserve the historical reports. If editing a new note, regenerate its SHA-256 in the checksum list and recheck every output.

Only publish allowlisted public files. Never stage the run directory, manifest, evidence, transcripts, credentials, logs or media. Recheck the live branch against the manifest’s `expected_sha`. Build blobs and a tree on that base and create one commit with that exact parent. Verify the diff, then update the ref with `expected_sha` and `force=false`. On a mismatch, fetch and validate the new snapshot, merge by exact post ID and rebuild. Verify the live commit and changed blob IDs before reporting progress. The helper never publishes or schedules work.
