#!/usr/bin/env bash
# Build one scene in a fresh directory using local inputs only.
set -euo pipefail
src=$(cd "$(dirname "$0")" && pwd)
shot=${1:-}
case "$shot" in
  01) set -- stage wide 21 01-Angel-Island-Floating-Shrine ;;
  02) set -- stage paint 29 02-Eggman-Paints-the-Crack ;;
  03) set -- stage strap 29 03-Knuckles-Tightens-the-Straps ;;
  04) set -- scale wide 24 04-Angel-Island-Descends ;;
  05) set -- hangar hangar 34 05-Egg-Carrier-Celebration ;;
  06) set -- scale close 19 06-Egg-Carrier-in-Shadow ;;
  *) echo "Usage: bash build.sh 01|02|03|04|05|06" >&2; exit 2;;
esac
kind=$1
mode=$2
samples=${SAMPLES:-$3}
name=$4
threads=${THREADS:-4}
percent=${PERCENT:-100}
inputs=$(realpath -m "${INPUTS:-$src/../inputs}")
mkdir -p "${OUTPUT:-$src/../build}"
dir=$(mktemp -d "${OUTPUT:-$src/../build}/$shot.XXXXXX")
cp "$src/$kind/"* "$dir/"
cd "$dir"
printf 'Working directory: %s\n' "$PWD"
export OPENBLAS_NUM_THREADS=1 OMP_NUM_THREADS=$threads
blender_args=(-b -t "$threads" --factory-startup --disable-autoexec --python-exit-code 1)
case "$kind" in
  stage)
    mkdir -p src/scenes sky
    if [ "$shot" = 02 ]; then rig=Eggman-Paint; else rig=Knuckles-Emerald; fi
    cp "$inputs/$rig.blend" src/scenes/
    g++ -std=c++17 -O3 -fopenmp sky.cpp -o sky/sky
    (cd sky && ./sky 640)
    ;;
  hangar)
    cp "$inputs/Egg-Pawn-Rig-v4.blend" pawn.blend
    ;;
  scale)
    g++ -std=c++17 -O3 -fopenmp -march=native -ffast-math radiance.cpp -o radiance
    ./radiance 1536
    unset SAVE
    if [ "$shot" = 04 ]; then export SAVE=1; fi
    PREFIX=raw- PERCENT="$percent" SAMPLES="$samples" SHOTS="$mode" blender "${blender_args[@]}" -P exterior.py
    mv "raw-$mode.png" "$name.png"
    exit
    ;;
esac
blender "${blender_args[@]}" -P still.py -- "$mode" "$name" "$((1080*percent/100))" "$samples" save
