# Review record

For each claimed ID, `media.json` contains the media checksum, duration, stream state, and paths. Make a separate JSON file conforming to the fields below, then run `finish`. The validator checks the hash against the reviewed file, required evidence, and time coverage. It cannot prove the reviewer actually watched the footage; check that in the audit.

| Field | Type and rule |
|---|---|
| `id`, `playback_sha256` | Copy both from media.json. |
| `media_reviewed`, `audio_reviewed` | Boolean. Audio must be true if an audio stream exists and was inspected. For clips without a stream, false. |
| `visual_method` | `full playback` or `dense frames + motion checks`. Use the second only when all sheets and ambiguous motion spans were checked. |
| `visual` | Contiguous array of `{"start":0.0,"end":2.4,"seen":"What appears and changes."}`. Cover the whole video, including the final cut. Explicitly say when a change is only inferred. |
| `transcript_status` | `speech`, `no_speech`, `no_audio`, or `unclear`. |
| `transcript`, `language`, `audio_notes` | For speech, ordered array of `{"start":0.1,"end":1.6,"speaker":"narrator","text":"Audible words."}`, plus language. Use brackets for unintelligible sounds. Other statuses take an empty array and audio notes. Never use on-screen words as if someone said them. |
| `rule` | Short paraphrase of the story rule or `No explicit rule`. This is not the title. |
| `beats` | Ordered array of `{"phase":"hook","start":0,"end":3,"summary":"An ordinary town forbids looking at the clock.","evidence":"Narration states the rule; camera shows covered clock faces."}`. Phases: hook, setup, escalation, reveal, payoff, tag, other. Include the ending or say what was left unresolved. |
| `payoff_type` | Short label such as consequence, reversal, callback, cliffhanger, no payoff. |
| `rating`, `rating_reason` | Good if the premise is clear and the reveal, payoff or serial cliffhanger is earned. Bad for weak cause and effect, a missing promised payoff or a confusing rule. Not rated if what happens cannot be verified. Explain why in one sentence. Do not use views as a quality input. |
| `content_flags` | Array of review flags such as language unclear, potential repost, serial episode, burnt-in captions differ, no dialogue. Empty if none. |

Keep full transcripts and raw clips in the authorized working directory. Ship original summaries and evidence links for the analysis workbook. Validate timestamps at the hook, first turn, and final cut. If the recording is silent, describe how the visual cues replace dialogue in the story.
