#!/bin/bash
set -euo pipefail
cd "$(dirname "$0")"
export OPENBLAS_NUM_THREADS=1 PYTHONDONTWRITEBYTECODE=1
mkdir -p layers review out
if [ "${1:-new}" != strips ]; then python build.py; fi
g++ -shared -fPIC -O3 -std=c++17 paint.cpp -o paint.so
python validate.py
python stacks.py
python actor_mesh.py
python verifygrip.py
python matrices.py
python orbit.py
python index.py
blender -b -t 4 --factory-startup --python-exit-code 1 -P "$PWD/blender.py"
blender -b out/Eggman-Props.blend -t 4 --python-exit-code 1 -P "$PWD/verify.py"
python studio.py
