# Oddtown · 21 portrait masters

These are the finished T01–T21 cuts with the drumless theme, dialogue, sound effects and burned-in captions. Each portrait video contains 1080 × 1920 H.264 at 60 fps and 48 kHz stereo AAC. The Three.js renderer drew the original pictures at 540 × 960. Captioning and the Lanczos upscale took place during encoding.

Each episode directory contains a small index and consecutive binary parts of up to 11 MiB each. Joining the parts recovers the exact MP4. The index records each part’s size and SHA-256 checksum together with the checksum of the complete file.

## Restore an episode

In the directory containing this README, run the following command with Python 3.10 or newer.

```sh
python3 restore.py T01
```

This writes `restored/T01.mp4`. The script validates every part and the assembled file before creating the output. It checks any existing file and leaves it in place. A mismatched checksum stops the restore.

## Restore or verify the collection

Use `--out` to select a destination on a filesystem that supports hard links. Omit episode codes to include all 21 masters.

```sh
python3 restore.py --out ./restored
python3 restore.py --verify-only
```

You can also use `sha256sum -c ../SHA256SUMS` inside the default `restored` folder. The [editable studio](../README.md) documents scene authoring, project files, and the separate lossless audio sessions.

## Episodes

| Episode | Title | Duration | Frames |
| --- | --- | ---: | ---: |
| T01 | Tomorrow I Go Missing | 44 s | 2640 |
| T02 | The Ten-Step Tax | 43 s | 2580 |
| T03 | A Chair for One | 43 s | 2580 |
| T04 | Please Stop Liking My Scarf | 43 s | 2580 |
| T05 | A Note from My Sister | 49 s | 2940 |
| T06 | The Window in the Snow | 47 s | 2820 |
| T07 | Grandma’s Last Light | 45 s | 2700 |
| T08 | My Boots Went First | 47 s | 2820 |
| T09 | No Standing | 42 s | 2520 |
| T10 | The Thirteenth Chime | 46 s | 2760 |
| T11 | I Promised to Eat My Hat | 49 s | 2940 |
| T12 | Save Midnight for Dad | 46 s | 2760 |
| T13 | A Year Without Left Turns | 47 s | 2820 |
| T14 | The First Trail | 45 s | 2700 |
| T15 | The Mirror Was Dripping | 44 s | 2640 |
| T16 | The Kitchen in My Pocket | 47 s | 2820 |
| T17 | Something Rang in the Vault | 46 s | 2760 |
| T18 | My Shadow Took Saturday Off | 45 s | 2700 |
| T19 | Where Did Number Four Go? | 41 s | 2460 |
| T20 | One Pancake for the Whole Town | 44 s | 2640 |
| T21 | The Last Christmas Light | 46 s | 2760 |
