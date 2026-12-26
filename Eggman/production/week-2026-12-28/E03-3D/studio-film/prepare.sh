#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
episode=$(realpath "${EPISODE:-..}")
(cd "$episode" && python3 restore_winch.py && python3 stills/restore.py)
mkdir -p stage/src/scenes hangar/final
function link_input() {
    local source="$1" target="$2/$(basename "$1")"
    test -f "$source"
    if [[ -e "$target" || -L "$target" ]]; then
        [[ "$source" -ef "$target" ]] || { echo "Kept existing $target. Check its source." >&2; exit 1; }
    else
        ln -s "$source" "$target"
    fi
}
for f in "$episode"/stills/scenes/0[123]-*.blend; do link_input "$f" stage; done
for f in "$episode"/stills/scenes/05-*.blend; do link_input "$f" hangar/final; done
link_input "$episode/stills/scenes/E03-Angel-Island-and-Egg-Carrier.blend" scale
for f in Eggman-Paint Eggman-Winch Knuckles-Emerald; do link_input "$episode/scenes/$f.blend" stage/src/scenes; done
(cd town/Town-Source && npm ci && bash engine/build.sh)
(cd scale && g++ -std=c++17 -O3 -fopenmp -march=native -ffast-math radiance.cpp -o radiance && ./radiance 1536)
