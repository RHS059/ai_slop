# Install the Q1 studio from source

This installer combines the existing [everyday studio](../../everyday), [cast](../cast), [locations](../locations), [T22](../T22) and [T23](../T23). It also includes T24 when the T24 source pack is present. It creates 78 location cards, three editable tours, all 29 actors and an expanded project picker. The installer checks the original 21 timelines and caption files before and after installation.

## Start with a clean build

Run these commands in `Oddtown/production` with the full production checkout. Change `DEST` to an unused path outside the checkout. The native renderer needs Node 24, Python 3.11+, C++17, Mesa EGL and GLES, FFmpeg with libass and libx264, ffprobe and DejaVu Sans. Use a Python virtual environment for the dependencies.

```sh
set -eu
DEST="$HOME/Oddtown-Q1"
python3 everyday/build.py week-2026-12-28 "$DEST"
python3 -m pip install -r "$DEST/requirements.txt"
(
  cd "$DEST"
  npm install
  node start.mjs
  sh engine/build.sh
)
python3 2027-Q1/studio/install.py "$DEST"
cd "$DEST"
python3 -B -m unittest -v test_sound.py
python3 -m http.server 8173 --bind 127.0.0.1
```

If you have a clean, unpacked T01–T21 everyday studio, run `npm install` and `sh engine/build.sh` in that folder, then start at the installer command with `DEST` set to your working copy. The installer changes the destination in place. Keep original files and personal drafts elsewhere. It refuses a second installation over Q1 work. Rebuild from a clean copy after an interrupted installation.

Open [the local workbench](http://127.0.0.1:8173/). Follow [the guide](GUIDE.md) in the installed folder, where its relative links resolve. To repeat the checks, run `node verify-q1.mjs` in that folder. This checks the archive timelines, all project assets, captions, scout images, actor and accessory registries, location controls and workbench menu entries.

## Audio and release

The repository build uses no private audio. Restore approved recordings only in a private working copy. New picture projects open silently. T22 remains a review draft awaiting narration. Follow [the checked Sound workflow](../../everyday/SOUND.md) before producing a new Short. Keep all private sound materials, credentials and local builds out of Git.
