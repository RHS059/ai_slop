# Sound for every new Oddtown Short

Use this workflow for **In This Town** (T) and **Eggman** (E), including episodes made in another editor. Each new Short needs a completed, audible Sound take made for that story. A single effect can carry a beat, such as a latch catching just before the narrator turns the handle. Plan the cue on the shot list, then check its timing against the actual cut.

## Make and verify the takes

1. In ChatGPT use **Sound**. Use `generate_audio` for new effects, ambience and original instrumental music. Request the sound in isolation, with source, timing and perspective. Use tenths of a second. Keep the approved beds below by default.
2. For new supported speech use `extend_audio` with that speaker’s approved `voice_id`, exact transcript and dry delivery. Follow Sound’s voice guide for open roles, audition VoiceCaster and ask before saving any new voice. Keep speakers separate. Preserve established narration. For Dr. Eggman keep the approved **C-original + R8** performance on the voice stem. Check it against the private R8 session notes. Never clone, recast or substitute a voice. If the correct performance is unavailable, hold the release. An existing recording does not count as a new Sound take.
3. Follow Sound’s status and recovery instructions. A pending, blocked, failed or uncertain task cannot satisfy the requirement. Do not substitute local synthesis, generic effects or silence. Keep each completed original WAV and its matching signed DAT together privately. Confirm they came from the same completed Sound result for this episode. Listen to the take. Keep task IDs, voice IDs and continuation data private.
4. Keep the private input directory outside the repository. Prepare dry 48 kHz mono `Voice.flac` and stereo `Effects.flac` at picture length for existing material. Leave space for the Sound takes. Where a bus is supplied entirely by Sound, start it empty at picture length. Do not bake in a cue and then add it again. For E episodes the voice stem must contain the approved Eggman recording.
5. Put each pair beside the stems with a common basename, e.g. `latch.wav` and `latch.dat`. Record hashes from the verified originals with `sha256sum Voice.flac Effects.flac latch.wav latch.dat`. Create the following private `sound.json`, replacing every placeholder with the matching digest. Use the exact episode ID. For E episodes set `voice` to `C-original + R8` only after checking the actual recording.

```json
{
  "id": "T22",
  "provider": "Sound",
  "voice": "approved Town narrator",
  "voice_sha256": "<Voice.flac SHA-256>",
  "effects_sha256": "<Effects.flac SHA-256>",
  "cues": [
    {
      "role": "sfx",
      "tool": "generate_audio",
      "wav": "latch.wav",
      "sha256": "<latch.wav SHA-256>",
      "state_sha256": "<latch.dat SHA-256>",
      "at": 4.2,
      "gain_db": -5
    }
  ]
}
```

Use one entry per placement. Roles are `sfx`, `ambience`, `music` and `speech`. Speech uses `extend_audio`. The other three use `generate_audio`. Optional `at`, `trim` and `duration` are seconds on the picture, offset into the take and amount to use, respectively. Defaults play the complete clip at zero. Use `gain_db` for level. A clip may not run off either end.

## Mix and export

Use this checkout’s `Oddtown/production/everyday` directory or a freshly built studio. Older ZIPs have an earlier mixer. For those projects use the current scripts here with paths to the private inputs and picture. Install Python 3.11+, NumPy, SciPy, FFmpeg and ffprobe. Copy the relevant approved recording to the following local path beside the scripts.

| Series | Default bed | Local file |
| --- | --- | --- |
| In This Town | Drumless theme, 49 seconds, keys, pad and sub | `audio/music.wav` |
| Eggman | Original caper score, 45 seconds | `audio/caper.wav` |

Use the private drumless session and the original Eggman caper WAV from the existing Oddtown music sources. The mixer checks their hashes in `production.json`. Only for an expressly requested alternative, pass `--music PATH` and include its `music_sha256` in the manifest. For new music the first `music` entry must match that exact Sound WAV. For an existing approved alternate bed keep it separate from the Sound cues.

Render a captioned picture. From the scripts directory run the following commands, replacing the episode ID and paths throughout. For Eggman use an E ID such as E08.

```sh
python3 neutral.py T22 /private/T22 /private/T22/mix
python3 sound.py T22 /private/T22 /private/T22/mix /private/T22/picture.mp4 /private/T22/final.mp4
```

The mixer verifies the manifest and hashes, decodes the originals, adds their samples before ducking and mastering, and writes `mix.wav` and `audio-ready.json`. The final command checks the episode, inputs, manifest, mix hash and picture timing. It replaces any preview audio with that mix. Changed inputs require a fresh mix in a new folder. The hashes detect changed files. They cannot authenticate a provider, a voice or a signed DAT offline. Confirm those against the original private results before entering any hashes.

Review the final MP4 with sound on. Check the opening and last syllable, narration clarity, cue sync and audibility, peak levels, captions and ending. Keep the report with the private session. A silent preview, missing take or failed check is a draft. The premiere-week renderers and restoration commands remain for the archived versions only.

Run `python3 -m unittest -v test_sound.py` from the checkout’s scripts directory for local fixture tests. These tests do not contact Sound.
