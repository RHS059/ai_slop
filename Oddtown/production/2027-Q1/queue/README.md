# Q1 production handoff

Work from `Oddtown/production/2027-Q1/queue` with Python 3.9 or newer. The ledger is local and read-only. Slots are planning times in America/Chicago. January 2 through March 31 contains 267 Town and 89 Eggman briefs.

```sh
python3 ledger.py status
python3 ledger.py next --days 1
python3 ledger.py show T35
python3 ledger.py next --days 2 --json
python3 -B test_ledger.py
```

1. Start with `status` to see work in progress, review requests and holds. `next` returns unclaimed slots on the earliest day with availability, skipping every reported ID. Check the shared branch before claiming work.
2. Read `show ID`. The outer `status` comes from the report. The calendar’s own status stays in `brief`. Each line of `queue.jsonl` preserves the raw brief. The CLI overlays the 11 Mayor Gilt revisions and keeps T99’s workspace override.
3. Follow the brief’s set order. A `match` is an existing set, `adapt` names a starting point requiring changes and `custom` leaves the base empty for a new build. Town actors use rig IDs. Eggman actors use story names. Suggested props and cast are planning cues. Confirm asset availability and character references before production. Keep shot design, performance and sound specific to each story.
4. Create `reports/ID.json` with the matching ID and state, for example `{"id":"T35","status":"in_progress"}`. Use `pending_review` for a review before a master exists. When all required work is unblocked and verified, follow the E08 report format with `ready_for_review`, basename, bytes, lowercase SHA-256, 60 fps and actual frame count. Change to `complete` only after user approval. Run `check` before handing off. Keep private audio, account details and links outside these reports.

## Blocked episodes

**One blocked component blocks the entire episode.** This includes a required private backup, even when the video itself passes QA. Set the outer status to `blocked`. List every unresolved component once in `blockers`, using short lowercase names with underscores. Keep any verified master metadata for later checks. Leave out the master if none exists. A blocked episode stays out of `next`, `ready_for_review`, `complete` and the combined `finished` count. The `finished` total sums the last two production states. Only `complete` records user approval.

```json
{
  "id": "T35",
  "status": "blocked",
  "blockers": ["captions", "private_audio_backup"]
}
```

Clear a component only after verifying the underlying fix. For a private backup, confirm the required permission, destination, privacy and matching checksum. If anything else is blocked, keep the episode blocked and list the remaining components. When the last issue is resolved, remove the `blockers` field and set the appropriate production state. A successful media check alone never clears a blocker. Keep blocked media private.

**T22 is blocked by narration.** A caption alternate does not resolve the narration. Keep T22 alternates and their master metadata out of the queue report. For any narration block, include `"narration"` in `blockers` and set both `retry` and `replacement` to `false`. The ledger maps older `narration_hold` reports to this same episode-wide block. Never retry or replace blocked Sound takes. Only after explicit user resolution of T22’s narration may its report drop that component and both flags. At that point add `"voice_resolution":"user_confirmed"` and retain it through completion. Any other unresolved component still blocks the episode.

## Check media

From this directory, check local copies of the two first masters with

```sh
python3 ledger.py check --media ../T23/media --media ../../../../Eggman/production/2027-Q1/E08-3D/media
```

Without `--media`, the ledger checks the frozen queue, slot order, distinct titles, hooks, beats, payoffs, camera directions, sound plans and closings, report structure and unique MP4 digests. With each `--media` it also verifies the actual parts, total bytes and combined SHA-256 against the report. Frame counts come from the episode’s own video QA.

For a new reviewed render, set `MASTER` to its source path and `SHA256` to the digest recorded during QA. Use a fresh destination folder under the episode.

```sh
python3 pack.py "$MASTER" ../T25/media --sha256 "$SHA256"
python3 ledger.py check --media ../T25/media
python3 ../T25/media/restore.py --verify-only
```

The packer makes 6,000,000-byte pieces, `manifest.json`, a self-contained restoration utility, instructions and checksums. Running `restore.py` without flags rebuilds the MP4 in the parent directory and preserves any existing file.

## Rebuild only when checking the source calendar

```sh
python3 build.py | cmp - queue.jsonl
```

The defaults read the planning calendar, cast overlay and everyday location catalog from the repository. The optional positional arguments are those three JSON files in that order. `extra-places.json` records 55 generated IDs and labels from the weekly Town builds and location expansion. Install those sets in the studio to use them. Compare changes against the source briefs before updating the frozen digest in `ledger.py`. Routine episode reports need no rebuild.
