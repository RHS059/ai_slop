#!/bin/sh
set -eu
cd "$(dirname "$0")"
mkdir -p review out
export OPENBLAS_NUM_THREADS=1
if [ "${1:-strips}" = profiles ]; then python sculpt.py; fi
g++ -O3 -shared -std=c++17 -fPIC paint.cpp -o paint.so
python stacks.py
bash bake.sh
python verify.py >review/test.log
cat review/test.log
python playback.py movie
python viewer.py
blender -b out/Eggman.blend -t 4 --python-exit-code 1 -P clean.py
