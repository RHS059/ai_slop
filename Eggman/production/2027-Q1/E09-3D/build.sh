#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
if [[ -e work || -e ../E09-Someone-Knocked-on-Your-Submarine.mp4 ]]; then
    echo "Use a fresh copy of the source with its own output folder." >&2
    exit 1
fi
npm ci
bash engine/build.sh
python3 captions.py
bash reference.sh
bash draw.sh
if [[ $# -gt 0 ]]; then
  python3 finish.py --audio "$1"
  movie=../E09-Someone-Knocked-on-Your-Submarine.mp4
  python3 boundaries.py "$movie"
  python3 inspect_cut.py "$movie"
  bash sheet.sh "$movie"
else
  python3 finish.py
  echo 'Silent captioned picture is in work/picture.mp4. Keep as a draft.'
fi
