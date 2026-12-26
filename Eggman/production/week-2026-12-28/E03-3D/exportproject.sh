#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=1
mkdir -p scenes
python3 capture.py knuckles --dest scenes/Knuckles.blend
python3 capture.py E03 --start 0 --end 239 --step 1 --dest scenes/Eggman-Paint.blend
python3 capture.py E03 --start 240 --end 503 --step 1 --dest scenes/Knuckles-Emerald.blend
python3 capture.py E03 --start 504 --end 599 --step 1 --dest scenes/Eggman-Winch.blend
